/**
 * OfflineStorageService
 * Downloads documents to device storage and tracks them in AsyncStorage.
 * Saved documents are accessible without an internet connection.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// react-native-fs requires a native rebuild after install.
// Use a lazy require so the app doesn't crash if the module isn't linked yet.
type RNFSModule = typeof import('react-native-fs');
let RNFS: RNFSModule | null = null;
try {
  RNFS = require('react-native-fs') as RNFSModule;
} catch {
  console.warn('[OfflineStorage] react-native-fs not available. Rebuild required after pod install.');
}

const OFFLINE_DOCS_KEY = 'clarity_offline_docs';

export interface SavedDocument {
  id: string;
  title: string;
  category: string;
  source: string;
  date: string;
  remoteUrl: string;
  localPath: string;
  savedAt: string;
  fileSize: number;
}

/** Load the full list of saved documents from AsyncStorage */
export const getSavedDocuments = async (): Promise<SavedDocument[]> => {
  try {
    const raw = await AsyncStorage.getItem(OFFLINE_DOCS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

/** Returns the saved record for a given doc ID, or null if not saved */
export const getSavedDocument = async (
  id: string,
): Promise<SavedDocument | null> => {
  const docs = await getSavedDocuments();
  return docs.find(d => d.id === id) ?? null;
};

export interface DownloadProgress {
  bytesWritten: number;
  contentLength: number;
}

/**
 * Download a document from `remoteUrl` to the device's Documents directory.
 * Calls `onProgress` with byte counts during download.
 * Returns the local file path on success.
 */
export const downloadDocument = async (
  doc: {
    id: string;
    title: string;
    category: string;
    source: string;
    date: string;
  },
  remoteUrl: string,
  onProgress?: (progress: DownloadProgress) => void,
): Promise<string> => {
  if (!RNFS) {
    throw new Error('Offline download is not available yet. Please rebuild the app after installing dependencies.');
  }
  // Derive a safe filename from the remote URL
  const urlPath = remoteUrl.split('?')[0];
  const ext = urlPath.match(/\.(pdf|docx?|xlsx?|pptx?|zip)$/i)?.[0] ?? '.pdf';
  const safeTitle = doc.title
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .substring(0, 60);
  const filename = `${safeTitle}_${doc.id}${ext}`;
  const localPath = `${RNFS.DocumentDirectoryPath}/clarity_offline/${filename}`;

  // Ensure the directory exists
  const dir = `${RNFS.DocumentDirectoryPath}/clarity_offline`;
  const dirExists = await RNFS.exists(dir);
  if (!dirExists) {
    await RNFS.mkdir(dir);
  }

  // Download
  const result = await RNFS.downloadFile({
    fromUrl: remoteUrl,
    toFile: localPath,
    progress: (res: { bytesWritten: number; contentLength: number }) => {
      if (onProgress) {
        onProgress({
          bytesWritten: res.bytesWritten,
          contentLength: res.contentLength,
        });
      }
    },
    progressDivider: 5,
  }).promise;

  if (result.statusCode < 200 || result.statusCode >= 300) {
    throw new Error(`Download failed with status ${result.statusCode}`);
  }

  // Persist the record
  const saved: SavedDocument = {
    id: doc.id,
    title: doc.title,
    category: doc.category,
    source: doc.source,
    date: doc.date,
    remoteUrl,
    localPath,
    savedAt: new Date().toISOString(),
    fileSize: result.bytesWritten,
  };

  const existing = await getSavedDocuments();
  const updated = [...existing.filter(d => d.id !== doc.id), saved];
  await AsyncStorage.setItem(OFFLINE_DOCS_KEY, JSON.stringify(updated));

  return localPath;
};

/** Delete a saved document from device storage and remove its record */
export const deleteSavedDocument = async (id: string): Promise<void> => {
  const docs = await getSavedDocuments();
  const entry = docs.find(d => d.id === id);
  if (entry && RNFS) {
    const fileExists = await RNFS.exists(entry.localPath);
    if (fileExists) {
      await RNFS.unlink(entry.localPath);
    }
  }
  const updated = docs.filter(d => d.id !== id);
  await AsyncStorage.setItem(OFFLINE_DOCS_KEY, JSON.stringify(updated));
};

/** Delete all saved documents from device storage and clear the index */
export const clearAllDocuments = async (): Promise<void> => {
  const docs = await getSavedDocuments();
  if (RNFS) {
    for (const entry of docs) {
      try {
        const fileExists = await RNFS.exists(entry.localPath);
        if (fileExists) {
          await RNFS.unlink(entry.localPath);
        }
      } catch {
        // Best-effort: continue even if a single file delete fails
      }
    }
  }
  await AsyncStorage.removeItem(OFFLINE_DOCS_KEY);
};

/** Returns true when the saved file still exists on disk */
export const savedDocumentExists = async (localPath: string): Promise<boolean> => {
  if (!RNFS) {
    return false;
  }

  try {
    return await RNFS.exists(localPath);
  } catch {
    return false;
  }
};

/** Returns `file://` URI suitable for WebView / Linking from a local path */
export const localPathToUri = (localPath: string): string => {
  if (!localPath) {
    return '';
  }

  return localPath.startsWith('file://') ? localPath : `file://${localPath}`;
};
