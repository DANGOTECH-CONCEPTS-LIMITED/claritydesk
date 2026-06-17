# Offline-First Implementation Guide

## Overview

The app now supports **offline-first** functionality, meaning it can work seamlessly even without an internet connection by caching data locally. Users can continue browsing previously loaded content while offline.

## Features

✅ **Automatic Data Caching** - All fetched data is cached locally  
✅ **Offline Access** - View cached content when offline  
✅ **Smart Sync** - Automatically refreshes when back online  
✅ **Cache Age Tracking** - Shows how old cached data is  
✅ **Visual Indicators** - Different colors for offline vs cached data  
✅ **Fallback Strategy** - API → Cache → Mock data

## Setup

### 1. Install AsyncStorage

```bash
npm install @react-native-async-storage/async-storage
```

For iOS, install pods:
```bash
cd ios && pod install && cd ..
```

## Components

### 1. **CacheService** (`src/services/CacheService.ts`)

Handles all caching operations using AsyncStorage.

**Key Functions:**
- `saveToCache(key, data)` - Save data to cache
- `getFromCache(key)` - Retrieve cached data
- `isCacheValid(key, maxAge)` - Check if cache is  still valid
- `clearCache(key)` - Clear specific cache
- `clearAllCaches()` - Clear all cached data
- `getCacheAge(key)` - Get cache age in minutes

**Cache Keys:**
```typescript
CACHE_KEYS.ARTICLES     // Fact-check articles
CACHE_KEYS.EXPLAINERS   // Explainer articles
CACHE_KEYS.DATA_SOJO    // Data Sojo articles
CACHE_KEYS.LAST_SYNC    // Last sync timestamp
```

### 2. **useOfflineFirst Hook** (`src/hooks/useOfflineFirst.ts`)

React hook for offline-first data fetching with automatic caching.

**Usage Example:**

```typescript
import { useOfflineFirst } from './hooks/useOfflineFirst';
import { CACHE_KEYS } from './services/CacheService';

function MyComponent() {
  const { data, loading, isFromCache, refresh } = useOfflineFirst({
    cacheKey: CACHE_KEYS.ARTICLES,
    fetchFn: async () => {
      // Your API call here
      return await fetchDataFromAPI();
    },
  });

  return (
    <View>
      {loading && <Text>Loading...</Text>}
      {isFromCache && <Text>⚠️ Viewing cached data</Text>}
      <Button onPress={refresh} title="Refresh" />
    </View>
  );
}
```

**Hook Returns:**
```typescript
{
  data: T | null;           // The fetched/cached data
  loading: boolean;         // Loading state
  error: Error | null;      // Error if any
  isFromCache: boolean;     // True if data is from cache
  lastUpdated: Date | null; // When data was last updated
  refresh: () => Promise<void>; // Manual refresh function
}
```

### 3. **Enhanced OfflineModal** (`src/components/OfflineModal.tsx`)

Shows different messages based on cache availability.

**Props:**
```typescript
{
  visible: boolean;     // Show/hide modal
  hasCache?: boolean;   // Whether cached data is available
  cacheAge?: number;    // Age of cache in minutes
}
```

**Display Logic:**
- **No Internet + No Cache** → Red banner: "No Internet Connection"
- **No Internet + Has Cache** → Orange banner: "Offline - Showing cached data (2h 30m ago)"

### 4. **Updated HomeService** (`src/services/HomeService.ts`)

Now includes caching support.

**New Method:**
```typescript
await homeService.fetchArticlesWithCache(true);
```

**Fallback Chain:**
1. Try API ✅
2. If fails → Try cache 💾
3. If no cache → Use mock data 📦

## How It Works

### Data Flow

```
┌─────────────┐
│  Component  │
└──────┬──────┘
       │
       ▼
┌─────────────────────┐
│ useOfflineFirst     │
│ Hook                │
└──────┬──────────────┘
       │
       ├──── Online ────► Fetch API ────► Save to Cache ────► Return Data
       │
       └──── Offline ───► Load Cache ────► Return Cached Data
```

### Automatic Sync

When network status changes from offline to online:
- Hook automatically detects the change
- Fetches fresh data from API
- Updates cache
- Re-renders component with fresh data

## Offline Post Detail Viewing

All views in the app now support offline viewing with cached data:

### **Updated Components for Offline Support**

1. **useHome Hook** (`src/hooks/useHome.ts`)
   - Uses `fetchArticlesWithCache(true)` for automatic caching
   - HomeView displays cached articles when offline

2. **FactChecksView** (`src/views/FactChecksView.tsx`)
   - Loads cached articles for offline browsing
   - Filters work on cached data

3. **FactCheckDetailView** (`src/views/FactCheckDetailView.tsx`)
   - Loads article details from cache when offline
   - Full article content available offline
   - Related articles shown from cache

### **What Works Offline**

✅ **Browse Home Feed** - View all cached articles  
✅ **View Fact-Check List** - With category filters  
✅ **Tap Any Article** - Opens full detail view from cache  
✅ **Read Full Content** - Title, excerpt, verdict, description  
✅ **See Related Articles** - From cached data  
✅ **Navigate Between Screens** - Full app navigation works  
✅ **Scroll and Interact** - All UI elements functional  
✅ **Close Modals** - Tip of the Day, search, etc.  

### **Offline User Experience**

```
User browses while online
        ↓
Articles cached automatically
        ↓
User goes offline
        ↓
🔴 Offline banner appears (non-blocking)
        ↓
User can still:
  • Browse article list ✓
  • Tap articles ✓
  • View full details ✓
  • Navigate screens ✓
  • Scroll content ✓
        ↓
User goes online
        ↓
✅ Banner disappears
Data refreshes automatically
```

### **Non-Blocking Offline Banner**

The OfflineModal is now implemented as an absolute positioned banner:
- **Does NOT block user interaction**
- **Allows full scrolling and navigation**
- **Touch events pass through**
- **Shows cache age** when data is available
- **Different colors**:
  - 🔴 Red: No internet, no cache
  - 🟠 Orange: Offline but showing cached data

## Integration Examples

### Example 1: Using in HomeView

```typescript
import { useOfflineFirst } from '../hooks';
import { CACHE_KEYS } from '../services/CacheService';
import { HomeService } from '../services/HomeService';

function HomeView() {
  const homeService = new HomeService();
  
  const { data: articles, loading, isFromCache, cacheAge } = useOfflineFirst({
    cacheKey: CACHE_KEYS.ARTICLES,
    fetchFn: () => homeService.fetchArticlesWithCache(true),
  });

  return (
    <View>
      <OfflineModal 
        visible={isOffline} 
        hasCache={isFromCache}
        cacheAge={cacheAge}
      />
      {/* Rest of your component */}
    </View>
  );
}
```

### Example 2: Manual Cache Management

```typescript
import { CACHE_KEYS, clearCache, getCacheAge } from '../services/CacheService';

// Clear specific cache
await clearCache(CACHE_KEYS.ARTICLES);

// Check cache age
const ageInMinutes = await getCacheAge(CACHE_KEYS.ARTICLES);
console.log(`Cache is ${ageInMinutes} minutes old`);
```

### Example 3: Settings Screen - Clear Cache Button

```typescript
import { clearAllCaches } from '../services/CacheService';

function SettingsView() {
  const handleClearCache = async () => {
    await clearAllCaches();
    Alert.alert('Success', 'All cached data cleared');
  };

  return (
    <Button onPress={handleClearCache} title="Clear All Cache" />
  );
}
```

## Cache Duration

Default cache duration: **24 hours**

You can customize per query:
```typescript
useOfflineFirst({
  cacheKey: CACHE_KEYS.ARTICLES,
  fetchFn: fetchData,
  cacheDuration: 1000 * 60 * 30, // 30 minutes
});
```

## Console Logs

The implementation includes helpful logs to track what's happening:

```
📡 Sending GraphQL request to: https://...
✅ GraphQL response received
💾 Cached data for key: cache_articles
✅ SUCCESS: Using REAL API data
📊 Fetched 13 articles from GraphQL
```

Or when offline:
```
⚡ Offline: Using cached data for cache_articles
📦 Cache found for key: cache_articles (age: 45 minutes)
✅ Using CACHED data (13 articles)
```

## Best Practices

1. **Always provide a cache key** for data you want to persist
2. **Use the hook** for automatic cache management
3. **Show cache indicators** to users so they know they're viewing old data
4. **Provide manual refresh** option for users
5. **Clear cache** when user logs out or changes accounts
6. **Set appropriate cache durations** based on data volatility

## Testing

### Test Offline Mode

1. Load the app with internet connected
2. Navigate through the app to cache data
3. Turn off WiFi/Mobile data
4. **You should still see the cached data**
5. Check the offline banner shows cache age
6. Turn internet back on
7. Data should automatically refresh

### Test Cache Persistence

1. Load app and view content
2. Close the app completely
3. Open app again **WITHOUT internet**
4. **Previously viewed content should still be available**

## Troubleshooting

**Q: Data not caching**  
A: Ensure AsyncStorage is installed and linked properly

**Q: Old data showing when online**  
A: Check if fetchFn is being called. Enable logs to debug.

**Q: Cache not clearing**  
A: Make sure you're using the correct cache key

## Files Created/Modified

**Created:**
- `src/services/CacheService.ts` - Cache management
- `src/hooks/useOfflineFirst.ts` - Offline-first hook
- `docs/OFFLINE_FIRST.md` - This documentation

**Modified:**
- `src/services/HomeService.ts` - Added caching support with `fetchArticlesWithCache()`
- `src/components/OfflineModal.tsx` - Enhanced with cache indicators & non-blocking design
- `src/hooks/useHome.ts` - Updated to use cached data
- `src/views/FactChecksView.tsx` - Updated to use cached data
- `src/views/FactCheckDetailView.tsx` - Updated to load details from cache
- `src/services/index.ts` - Added cache exports
- `src/hooks/index.ts` - Added offline-first hook export

## Complete Offline-First Feature Set

### Core Features Implemented

1. **Automatic Caching**
   - All articles cached when fetched online
   - Transparent to user, happens in background
   - No manual cache management needed

2. **Offline Browsing**
   - View all previously loaded articles
   - Open and read full article details
   - Navigate between screens normally
   - Use all app features except new data fetching

3. **Smart Sync**
   - Detects when connection returns
   - Automatically fetches fresh data
   - Updates cache with latest content
   - No user intervention required

4. **Visual Feedback**
   - Offline banner shows connection status
   - Cache age displayed (e.g., "2h 30m ago")
   - Different colors for different states
   - Non-intrusive, doesn't block interaction

5. **Fallback Strategy**
   - Primary: GraphQL API (real-time data)
   - Secondary: AsyncStorage cache (offline data)
   - Tertiary: Empty array (no dummy data)

### Data Flow Summary

```
📱 App Launch
    ↓
🌐 Online?
    ├─ Yes → Fetch from API → Cache → Display ✅
    │
    └─ No → Load Cache → Display (with indicator) ⚠️
              │
              └─ Cache Available?
                   ├─ Yes → Show cached data 💾
                   └─ No → Empty state 📭
```

## Next Steps

1. **Install AsyncStorage** (if not already done)
2. **Update components** to use `useOfflineFirst` hook
3. **Test offline functionality** thoroughly
4. **Add cache clear option** in Settings
5. **Monitor cache size** and implement cleanup if needed
