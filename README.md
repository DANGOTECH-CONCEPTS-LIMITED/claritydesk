# ClarityDesk

A React Native application built with the **add-property architecture pattern** - a clean, consistent, and scalable controller architecture for better code organization, maintainability, and developer experience.

## 📋 Table of Contents

- [Getting Started](#getting-started)
- [App Preview](#-app-preview-how-it-works)
- [For New Developers](#for-new-developers)
- [Architecture Overview](#architecture-overview)
- [Project Structure](#project-structure)
- [The Pattern](#the-pattern)
- [Usage Examples](#usage-examples)
- [Rules & Standards](#rules--standards)
- [Development](#development)
- [Building](#building)

## 🚀 Getting Started

### Prerequisites

- Node.js >= 20
- React Native development environment set up
- iOS: Xcode and CocoaPods
- Android: Android Studio and JDK

### Installation

1. Install dependencies:

```bash
npm install
```

2. For iOS, install CocoaPods dependencies:

```bash
cd ios && pod install && cd ..
```

3. Start Metro bundler:

```bash
npm start
```

4. Run on iOS:

```bash
npm run ios
```

5. Run on Android:

```bash
npm run android
```

## 📱 App Preview (How It Works)

ClarityDesk is a fact-check and civic information app with an offline-first reading experience.

### User Journey

1. **Splash Screen**

- The app starts on a branded splash screen.
- Key datasets are prefetched in the background (articles, elections, documents, menu, social links, team).

2. **Home Tab**

- Shows grouped article sections with featured cards and quick metadata.
- Uses cache-first rendering for fast first paint, then silently refreshes in the background.

3. **View All Articles**

- Opens the Fact Checks grid with category filtering and search.
- Content appears from cache instantly when available.

4. **Article Details**

- Opens full article view with title, metadata, share, and bookmark actions.
- Detail content is enhanced progressively when full post data is fetched.

5. **Other Key Tabs**

- **Documents**: official publications with filtering, search, and preview links.
- **Explainers**: category-focused explanatory stories.
- **Blog**: non-fact-check editorial content.
- **Elections**: election-related announcements and updates.
- **Contact / About / Team**: organizational and outreach information.

### Navigation Model

- Bottom tabs provide primary navigation (Home and major sections).
- Internal back navigation supports moving between list and detail screens.
- Search modals are available on major content screens for quick discovery.

### Offline-First Behavior

- App data is cached locally using AsyncStorage.
- Screens read cached data first, then perform background refresh when online.
- This minimizes loaders and keeps repeat app opens fast.

### Typical Flow

```text
Open app -> Splash prefetch starts -> Enter Home -> Open View All ->
Filter/Search -> Open article detail -> Share/Bookmark -> Navigate to related sections
```

## 👋 For New Developers

**New to the project?** Start here:

1. **Read the Onboarding Guide**: [`ONBOARDING.md`](./ONBOARDING.md) - Complete guide for new developers
2. **Quick Reference**: [`docs/architecture-quick-reference.md`](./docs/architecture-quick-reference.md) - Code snippets and patterns
3. **Generate Your First Feature**: `npm run generate:controller <feature-name>`
4. **Validate Your Code**: `npm run validate:architecture`

The onboarding guide covers everything you need to know to start contributing!

## 🏗️ Architecture Overview

This project follows the **add-property architecture pattern** - a standardized approach that ensures consistency, clarity, and maintainability across all features.

### The Pattern

```
Screen (UI only)
  ↓ consumes { data, actions }
Hook (UI state + orchestration)
  ↓ returns { data, actions }
Service (API calls)
  ↓ handles requests/responses
```

### Key Principles

1. **Clear Separation of Concerns**

   - Screens: UI only, no business logic
   - Hooks: State management and orchestration
   - Services: API calls and external operations

2. **Predictable Structure**

   - Every hook returns `{ data, actions }`
   - Screens always consume the same shape
   - Easy to understand at a glance

3. **Type Safety**

   - Explicit interfaces for FormData, Errors, Data
   - Strong typing throughout the stack
   - Fewer runtime errors

4. **Scalability**
   - Easy to add new fields
   - Simple to extend functionality
   - Clear where to add new logic

## 📁 Project Structure

```
claritydesk/
├── src/
│   ├── hooks/                 # Controller hooks (UI state + orchestration)
│   │   ├── useHome.ts         # Example hook returning { data, actions }
│   │   └── index.ts
│   ├── views/                 # Presentational screens (UI only)
│   │   ├── HomeView.tsx       # Example view consuming { data, actions }
│   │   └── index.ts
│   ├── components/            # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── ErrorCard.tsx
│   │   └── index.ts
│   ├── services/              # API and external services
│   │   ├── BaseService.ts     # Base service class
│   │   └── HomeService.ts     # Example service
│   ├── types/                 # TypeScript type definitions
│   │   ├── index.ts           # Common types
│   │   └── home.types.ts      # Feature-specific types
│   ├── models/                # Data models
│   │   └── index.ts
│   └── utils/                 # Utility functions
│       └── createController.ts
├── android/                   # Android native code
├── ios/                       # iOS native code
├── App.tsx                    # Root component
└── package.json
```

## 🎯 The Pattern

### Screen (UI Only)

Screens are **presentational components** - they only render UI and forward user interactions to actions.

```typescript
// src/views/HomeView.tsx
import { useHome } from '../hooks/useHome';

export const HomeView: React.FC = () => {
  const { data, actions } = useHome();

  return (
    <View>
      <TextInput
        value={data.formData.message}
        onChangeText={actions.handleMessageChange}
      />
      {data.errors.message && <Text>{data.errors.message}</Text>}
      <Button
        title="Submit"
        onPress={actions.handleFetchData}
        loading={data.loading}
      />
    </View>
  );
};
```

**Rules for Screens:**

- ✅ No business logic
- ✅ No API calls
- ✅ No navigation logic (navigation handled in hooks)
- ✅ Only UI rendering
- ✅ Consume `{ data, actions }` from hooks

### Hook (UI State + Orchestration)

Hooks manage UI state and orchestrate business logic. They return a structured `{ data, actions }` object.

```typescript
// src/hooks/useHome.ts
import { useState, useCallback, useRef } from 'react';
import { HomeService } from '../services/HomeService';
import { HomeData, HomeActions } from '../types/home.types';

export function useHome(): { data: HomeData; actions: HomeActions } {
  const [formData, setFormData] = useState({ message: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showErrorCard, setShowErrorCard] = useState(false);

  const homeServiceRef = useRef(new HomeService());

  // Validation
  const validateMessage = useCallback((message: string): string => {
    if (!message.trim()) return 'Message cannot be empty';
    return '';
  }, []);

  // Actions
  const handleMessageChange = useCallback(
    (message: string) => {
      setFormData(prev => ({ ...prev, message }));
      // Field-level validation on change
      const error = validateMessage(message);
      setErrors(prev => ({ ...prev, message: error || undefined }));
    },
    [validateMessage],
  );

  const handleFetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Form-level validation on submit
      const messageError = validateMessage(formData.message);
      if (messageError) {
        setErrors(prev => ({ ...prev, message: messageError }));
        setError('Please fix validation errors');
        setShowErrorCard(true);
        return;
      }

      // Call service
      const result = await homeServiceRef.current.fetchData();
      setFormData(prev => ({ ...prev, message: result.message }));
    } catch (err: any) {
      setError(err.message || 'Failed to fetch data');
      setShowErrorCard(true);
    } finally {
      setLoading(false);
    }
  }, [formData.message, validateMessage]);

  return {
    data: { formData, errors, loading, error, showErrorCard },
    actions: { handleMessageChange, handleFetchData, dismissError },
  };
}
```

**Rules for Hooks:**

- ✅ Return `{ data, actions }` structure
- ✅ Manage UI state (formData, errors, loading, etc.)
- ✅ Handle validation (field-level on change, form-level on submit)
- ✅ Orchestrate service calls
- ✅ Handle navigation logic
- ✅ Thin business logic wrapper

### Service (API Calls)

Services handle API calls and external data operations.

```typescript
// src/services/HomeService.ts
import { BaseService } from './BaseService';

export class HomeService extends BaseService {
  async fetchData(): Promise<{ message: string }> {
    // API call logic
    const response = await fetch('/api/data');
    return response.json();
  }
}
```

**Rules for Services:**

- ✅ Handle API calls only
- ✅ No UI state
- ✅ No business logic
- ✅ Return typed responses

## 💡 Usage Examples

### Example 1: Creating a New Feature

1. **Define Types** (`src/types/myfeature.types.ts`):

```typescript
export interface MyFeatureFormData {
  name: string;
  email: string;
}

export interface MyFeatureErrors {
  name?: string;
  email?: string;
}

export interface MyFeatureData {
  formData: MyFeatureFormData;
  errors: MyFeatureErrors;
  loading: boolean;
  error: string | null;
  showErrorCard: boolean;
}

export interface MyFeatureActions {
  handleNameChange: (name: string) => void;
  handleEmailChange: (email: string) => void;
  handleSubmit: () => Promise<void>;
  dismissError: () => void;
}
```

2. **Create Service** (`src/services/MyFeatureService.ts`):

```typescript
export class MyFeatureService extends BaseService {
  async submitData(data: MyFeatureFormData): Promise<{ success: boolean }> {
    return this.post('/api/submit', data);
  }
}
```

3. **Create Hook** (`src/hooks/useMyFeature.ts`):

```typescript
export function useMyFeature(): {
  data: MyFeatureData;
  actions: MyFeatureActions;
} {
  // State management
  // Validation
  // Actions
  return { data, actions };
}
```

4. **Create View** (`src/views/MyFeatureView.tsx`):

```typescript
export const MyFeatureView: React.FC = () => {
  const { data, actions } = useMyFeature();
  // Render UI
};
```

### Example 2: Form Validation

```typescript
// Field-level validation on change
const handleEmailChange = useCallback((email: string) => {
  setFormData(prev => ({ ...prev, email }));
  const error = validateEmail(email);
  setErrors(prev => ({ ...prev, email: error || undefined }));
}, []);

// Form-level validation on submit
const handleSubmit = useCallback(async () => {
  const emailError = validateEmail(formData.email);
  if (emailError) {
    setErrors(prev => ({ ...prev, email: emailError }));
    setError('Please fix validation errors');
    setShowErrorCard(true);
    return;
  }
  // Proceed with submission
}, [formData]);
```

### Example 3: Error Handling

```typescript
// In hook
const handleSubmit = useCallback(async () => {
  try {
    setLoading(true);
    setError(null);
    setShowErrorCard(false);

    await myService.submitData(formData);
  } catch (err: any) {
    setError(err.message || 'An error occurred');
    setShowErrorCard(true);
  } finally {
    setLoading(false);
  }
}, [formData]);

// In view
{
  data?.error && data?.showErrorCard && (
    <ErrorCard
      message={data.error}
      onDismiss={actions.dismissError}
      visible={data.showErrorCard}
    />
  );
}
```

## 📝 Rules & Standards

### Required for All New Features

1. **Use Hook Pattern**

   - Return `{ data, actions }` structure
   - Manage UI state in hooks
   - Keep screens presentational

2. **Type Everything**

   - FormData interface
   - Errors interface
   - Data interface
   - Actions interface
   - Explicit return types

3. **Validation**

   - Field-level validation on change
   - Form-level validation on submit
   - Show errors in UI

4. **Error Handling**

   - Use ErrorCard component
   - Set both `error` and `showErrorCard`
   - Provide dismiss functionality

5. **Loading States**
   - Manage loading state
   - Disable inputs during loading
   - Show loading indicators

### Code Review Checklist

Before approving any PR with new screens:

- [ ] Hook returns `{ data, actions }` structure
- [ ] Types defined in `types/` directory
- [ ] Screen is presentational only
- [ ] Validation in hook (field-level and form-level)
- [ ] Navigation handled in hook
- [ ] Services handle API calls only
- [ ] Error handling with ErrorCard
- [ ] Loading states managed
- [ ] Keyboard handling present
- [ ] Accessibility compliant

## 🛠️ Development

### Code Style

- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting

### Running Tests

```bash
npm test
```

### Linting

```bash
npm run lint
```

## 📦 Building

### iOS

1. Open `ios/ClarityDesk.xcworkspace` in Xcode
2. Select your target device/simulator
3. Build and run (⌘R)

Or use CLI:

```bash
npm run ios
```

### Android

1. Open Android Studio
2. Open the `android` folder
3. Build and run

Or use CLI:

```bash
npm run android
```

## 🎓 Best Practices

1. **One Hook per Feature**: Keep hooks focused on a single feature
2. **Keep Screens Dumb**: Screens should only display data and forward actions
3. **Use Services for API Calls**: Don't make API calls directly in hooks
4. **Type Everything**: Use TypeScript interfaces for all data structures
5. **Handle Errors**: Always handle errors and update state accordingly
6. **Validate Early**: Validate on change and on submit
7. **Consistent Structure**: Follow the `{ data, actions }` pattern everywhere

## 📚 Additional Resources

- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [React Hooks Documentation](https://react.dev/reference/react)

## 🤝 Contributing

1. Create a feature branch
2. Follow the architecture pattern
3. Define types first
4. Create hook returning `{ data, actions }`
5. Create presentational screen
6. Test thoroughly
7. Submit a pull request

## 📄 License

This project is private and proprietary.

---

**Built with ❤️ using React Native and the add-property architecture pattern**
