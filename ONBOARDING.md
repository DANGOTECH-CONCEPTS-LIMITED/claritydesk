# ClarityDesk - Developer Onboarding Guide

Welcome to ClarityDesk! This guide will help you understand the project structure and get started quickly.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Install iOS dependencies (macOS only)
cd ios && pod install && cd ..

# Start Metro bundler
npm start

# Run on iOS (in another terminal)
npm run ios

# Run on Android (in another terminal)
npm run android
```

## 📐 Architecture Overview

This project follows the **add-property architecture pattern** - a standardized approach for building React Native features.

### The Pattern Flow

```
Screen (UI only)
  ↓ consumes { data, actions }
Hook (UI state + orchestration)
  ↓ returns { data, actions }
Service (API calls)
  ↓ handles requests/responses
```

### Key Principles

1. **Screens are presentational** - No business logic, only UI rendering
2. **Hooks manage state** - Return structured `{ data, actions }` object
3. **Services handle API** - Pure functions, no React hooks
4. **Type everything** - Strong TypeScript typing throughout

## 📁 Project Structure

```
claritydesk/
├── src/
│   ├── hooks/              # Controller hooks (state + orchestration)
│   │   └── useHome.ts      # Example: Returns { data, actions }
│   ├── views/              # Presentational screens (UI only)
│   │   └── HomeView.tsx    # Example: Consumes { data, actions }
│   ├── services/           # API and external services
│   │   ├── BaseService.ts  # Base service class
│   │   └── HomeService.ts  # Example service
│   ├── types/              # TypeScript type definitions
│   │   └── home.types.ts   # Feature-specific types
│   ├── components/         # Reusable UI components
│   │   ├── Button.tsx
│   │   └── ErrorCard.tsx
│   └── utils/              # Utility functions
├── docs/                   # Documentation
│   ├── architecture-quick-reference.md
│   ├── controller-template.md
│   └── commands.md
├── scripts/                # Development scripts
│   ├── generate-controller.js
│   └── validate-architecture.js
└── App.tsx                 # Root component
```

## 🛠️ Development Commands

### Generate a New Controller

```bash
npm run generate:controller <feature-name>
```

**Example:**
```bash
npm run generate:controller auth
```

This creates all necessary files:
- Types (`src/types/auth.types.ts`)
- Service (`src/services/AuthService.ts`)
- Hook (`src/hooks/useAuth.ts`)
- View (`src/views/AuthView.tsx`)

### Validate Architecture

```bash
npm run validate:architecture
```

Checks that your code follows the architecture pattern and provides a score (0-100%).

## 📝 Creating a New Feature

### Step 1: Generate Files

```bash
npm run generate:controller my-feature
```

### Step 2: Define Types

Edit `src/types/my-feature.types.ts`:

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
  handleNameChange: (value: string) => void;
  handleEmailChange: (value: string) => void;
  handleSubmit: () => Promise<void>;
  dismissError: () => void;
}
```

### Step 3: Implement Service

Edit `src/services/MyFeatureService.ts`:

```typescript
export class MyFeatureService extends BaseService {
  async submitData(data: MyFeatureFormData): Promise<{ success: boolean }> {
    return this.post('/api/endpoint', data);
  }
}
```

### Step 4: Update Hook

Edit `src/hooks/useMyFeature.ts`:
- Add validation logic
- Implement action handlers
- Ensure it returns `{ data, actions }`

### Step 5: Customize View

Edit `src/views/MyFeatureView.tsx`:
- Update UI components
- Ensure it consumes `{ data, actions }` from hook
- Add ErrorCard for error handling

### Step 6: Validate

```bash
npm run validate:architecture
```

## 🎯 Architecture Rules

### ✅ DO

- Use hooks that return `{ data, actions }` structure
- Keep screens presentational (no business logic)
- Validate in hooks (field-level on change, form-level on submit)
- Handle navigation in hooks
- Use `useCallback` for action handlers
- Type everything with TypeScript interfaces
- Use ErrorCard component for errors
- Use KeyboardAvoidingView for forms

### ❌ DON'T

- Don't use `useAsyncTask` - use manual state management
- Don't put business logic in screens
- Don't call services directly from controllers - use hooks
- Don't handle navigation in screens
- Don't skip type definitions
- Don't mix data and actions - keep them separated

## 📚 Key Files to Understand

1. **`src/hooks/useHome.ts`** - Example hook implementation
2. **`src/views/HomeView.tsx`** - Example view implementation
3. **`src/services/HomeService.ts`** - Example service implementation
4. **`docs/architecture-quick-reference.md`** - Quick code snippets
5. **`docs/controller-template.md`** - Complete examples and patterns

## 🔍 Code Examples

### Hook Pattern

```typescript
export function useMyFeature(): { data: MyFeatureData; actions: MyFeatureActions } {
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showErrorCard, setShowErrorCard] = useState(false);

  const handleSubmit = useCallback(async () => {
    setLoading(true);
    try {
      await myService.submitData(formData);
      // Handle success
    } catch (err: any) {
      setError(err.message);
      setShowErrorCard(true);
    } finally {
      setLoading(false);
    }
  }, [formData]);

  return {
    data: { formData, errors, loading, error, showErrorCard },
    actions: { handleSubmit, dismissError },
  };
}
```

### View Pattern

```typescript
export const MyFeatureView: React.FC = () => {
  const { data, actions } = useMyFeature();

  return (
    <SafeAreaView>
      <KeyboardAvoidingView>
        <ScrollView>
          <TextInput
            value={data?.formData.name || ''}
            onChangeText={actions.handleNameChange}
            error={data?.errors.name}
          />
          <Button
            onPress={actions.handleSubmit}
            loading={data.loading}
          />
        </ScrollView>
      </KeyboardAvoidingView>
      {data?.error && (
        <ErrorCard
          message={data.error}
          visible={data.showErrorCard}
          onDismiss={actions.dismissError}
        />
      )}
    </SafeAreaView>
  );
};
```

## 🐛 Common Issues & Solutions

### TypeScript Errors
- Use optional chaining: `data?.formData.name || ''`

### Actions Not Working
- Wrap with `useCallback` and include dependencies

### Validation Not Showing
- Call `validateField` in `handleChange` action

### Error Card Not Showing
- Set both `error` and `showErrorCard` states

## 📖 Documentation

- **Quick Reference**: `docs/architecture-quick-reference.md` - Code snippets and patterns
- **Complete Template**: `docs/controller-template.md` - Full implementation guide
- **Commands**: `docs/commands.md` - All available commands
- **README**: `README.md` - Project overview

## ✅ Checklist for New Features

- [ ] Generated controller files using `npm run generate:controller`
- [ ] Defined types (FormData, Errors, Data, Actions)
- [ ] Implemented service methods
- [ ] Hook returns `{ data, actions }`
- [ ] Screen is presentational only
- [ ] Validation in hook (field-level + form-level)
- [ ] Error handling with ErrorCard
- [ ] KeyboardAvoidingView for forms
- [ ] ScrollView for content
- [ ] Ran `npm run validate:architecture` (aim for 80%+)

## 🎓 Learning Path

1. **Start Here**: Read this file (ONBOARDING.md)
2. **Understand Pattern**: Review `src/hooks/useHome.ts` and `src/views/HomeView.tsx`
3. **Quick Reference**: Keep `docs/architecture-quick-reference.md` open
4. **Deep Dive**: Read `docs/controller-template.md` for complete examples
5. **Practice**: Generate a test controller and experiment

## 💡 Tips

- Always run `npm run validate:architecture` before committing
- Use the generator for new features - it saves time
- Follow the existing patterns - consistency is key
- Ask questions if unsure - the architecture is designed to be clear

## 🤝 Getting Help

- Check `docs/architecture-quick-reference.md` for code snippets
- Review `docs/controller-template.md` for complete examples
- Run `npm run validate:architecture` to check your code
- Look at existing features (`useHome`, `HomeView`) as reference

---

**Happy Coding! 🚀**
