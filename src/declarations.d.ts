declare module '*.svg' {
  import React from 'react';
  import { SvgProps } from 'react-native-svg';
  const content: React.FC<SvgProps>;
  export default content;
}

// Temporary type stubs until @react-native-firebase packages are installed via npm install
declare module '@react-native-firebase/messaging' {
  export interface RemoteMessage {
    messageId?: string;
    notification?: {
      title?: string;
      body?: string;
    };
    data?: Record<string, string>;
  }

  interface AuthorizationStatus {
    NOT_DETERMINED: number;
    DENIED: number;
    AUTHORIZED: number;
    PROVISIONAL: number;
  }

  interface FirebaseMessagingStatics {
    AuthorizationStatus: AuthorizationStatus;
  }

  interface FirebaseMessagingTypes {
    RemoteMessage: RemoteMessage;
  }

  interface Messaging {
    requestPermission(): Promise<number>;
    getToken(): Promise<string>;
    onMessage(listener: (message: RemoteMessage) => Promise<void> | void): () => void;
    onTokenRefresh(listener: (token: string) => void): () => void;
    onNotificationOpenedApp(listener: (message: RemoteMessage) => Promise<void> | void): () => void;
    getInitialNotification(): Promise<RemoteMessage | null>;
    setBackgroundMessageHandler(handler: (message: RemoteMessage) => Promise<void>): void;
  }

  interface MessagingModule extends Messaging, FirebaseMessagingStatics {
    (): Messaging;
  }

  const messaging: MessagingModule;
  export default messaging;
  export { FirebaseMessagingTypes };
}

declare module '@react-native-firebase/app' {
  interface FirebaseApp {
    name: string;
  }
  const firebase: { app(): FirebaseApp };
  export default firebase;
}
