# Push Notifications Setup

Firebase Cloud Messaging (FCM) is already integrated in the code. The three config files below must be provided before push notifications will work at runtime. Everything else is already wired up.

---

## 1. Firebase Native Config Files

### Android — `google-services.json`

1. Go to [Firebase Console](https://console.firebase.google.com) → your project → Project Settings → General.
2. Under "Your apps", find or add the Android app (package name: `com.claritydesk` — check `android/app/build.gradle`).
3. Download `google-services.json`.
4. Place it at: `android/app/google-services.json`

### iOS — `GoogleService-Info.plist`

1. Same Firebase Console → Project Settings → General.
2. Find or add the iOS app (bundle ID from `ios/ClarityDesk/Info.plist` → `CFBundleIdentifier`).
3. Download `GoogleService-Info.plist`.
4. Add it to Xcode: drag it into the `ClarityDesk` target group and check "Copy items if needed" and "Add to targets: ClarityDesk".
5. File path: `ios/ClarityDesk/GoogleService-Info.plist`

---

## 2. Backend Firebase Service Account

1. Firebase Console → Project Settings → Service Accounts.
2. Click **Generate new private key** → download the JSON file.
3. Rename it to `firebase-service-account.json`.
4. Place it at: `Backend/ClarityDesk.Notifications/firebase-service-account.json`
5. Ensure the path matches `appsettings.json`:
   ```json
   "Firebase": {
     "ServiceAccountPath": "firebase-service-account.json"
   }
   ```
6. **Never commit this file to git.** Add to `.gitignore`:
   ```
   Backend/ClarityDesk.Notifications/firebase-service-account.json
   ```

---

## 3. Backend API URL (Frontend Config)

Update the URL in `src/config/notificationConfig.ts`:

```ts
export const NOTIFICATION_API_URL = 'https://your-backend.example.com';
```

- **Android emulator**: `http://10.0.2.2:5000`
- **iOS simulator**: `http://localhost:5000`
- **Physical device / production**: your deployed backend URL

---

## 4. Backend Database

Run the migration before starting the backend:

```bash
cd Backend/ClarityDesk.Notifications
dotnet ef database update
```

---

## 5. WordPress Webhook (triggering notifications on new posts)

Call `POST /api/notifications/publish` from your WordPress site (e.g. via a custom plugin or webhook):

```json
{
  "secret": "<value from appsettings.json WordPress:PublishSecret>",
  "type": "post",
  "postId": 123,
  "title": "Post Title",
  "slug": "post-title",
  "excerpt": "Short description...",
  "url": "https://example.com/post-title/"
}
```

Supported `type` values: `post`, `repository`, `daily_tip`

---

## Architecture Summary

| Layer                                     | Status         | Notes                                       |
| ----------------------------------------- | -------------- | ------------------------------------------- |
| `@react-native-firebase/messaging`        | ✅ Installed   |                                             |
| Android `google-services` plugin          | ✅ Configured  |                                             |
| iOS AppDelegate Firebase init             | ✅ Done        |                                             |
| iOS `UIBackgroundModes`                   | ✅ Added       | `remote-notification` + `fetch`             |
| Android `POST_NOTIFICATIONS` permission   | ✅ Added       |                                             |
| Background message handler (`index.js`)   | ✅ Done        | Saves to AsyncStorage                       |
| Foreground message handler                | ✅ Done        | `useNotifications` hook                     |
| Background/quit notification open handler | ✅ Done        | `useNotifications` hook                     |
| Token registration with backend           | ✅ Done        | `NotificationService.registerWithBackend()` |
| Token refresh re-registration             | ✅ Done        | `onTokenRefresh` listener                   |
| Backend subscribe endpoint                | ✅ Done        | `POST /api/notifications/subscribe`         |
| Backend publish endpoint                  | ✅ Done        | `POST /api/notifications/publish`           |
| `google-services.json`                    | ⚠️ **MISSING** | Must add from Firebase Console              |
| `GoogleService-Info.plist`                | ⚠️ **MISSING** | Must add from Firebase Console              |
| `firebase-service-account.json`           | ⚠️ **MISSING** | Must add from Firebase Console              |
