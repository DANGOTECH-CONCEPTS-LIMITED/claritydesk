# Architecture Quick Reference

## The Pattern
```
Screen (UI only)
  ↓ consumes { data, actions }
Controller (UI state + orchestration)
  ↓ uses createController
  ↓ calls business logic
Hook (thin service wrapper)
  ↓ calls API
Service (API layer)
```

## File Checklist
When creating a new feature screen, you need:
```
features/my-feature/
├── types.ts                    # FormData, Errors, Data interfaces
├── services/
│   └── my-service.ts           # API calls
├── hooks/
│   └── use-my-hook.ts          # Business logic wrapper
├── controllers/
│   └── use-my-controller.ts    # UI state + actions
└── screens/
    └── my-screen.tsx           # UI only
```

## Code Snippets

### 1) Types (`types.ts`)
```typescript
export interface MyFormData {
  name: string;
  email: string;
}

export interface MyErrors {
  name: string;
  email: string;
}

export interface MyData {
  formData: MyFormData;
  errors: MyErrors;
  loading: boolean;
  error: string | null;
  showErrorCard: boolean;
}
```

### 2) Service (`services/my-service.ts`)
```typescript
import api from "../../../services/api";
import { handleApiError } from "../../../utils/handle-api-error";
import { handleApiSuccess } from "../../../utils/handle-api-success";

export const createItemService = async (
  token: string,
  data: { name: string; email: string }
) => {
  try {
    const response = await api.post("/items", data, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return handleApiSuccess(response);
  } catch (error: any) {
    const message = handleApiError(error);
    throw new Error(message);
  }
};
```

### 3) Hook (`hooks/use-my-hook.ts`)
```typescript
import { createItemService } from "../services/my-service";

export const useCreateItem = () => {
  const createItem = async (
    token: string,
    data: { name: string; email: string }
  ) => {
    return createItemService(token, data);
  };

  return { createItem };
};
```

### 4) Controller (`controllers/use-my-controller.ts`)
```typescript
import { useState, useCallback } from "react";
import { useNavigation, NavigationProp } from "@react-navigation/native";
import { createController } from "../../../utils/controller/create-controller";
import { useCreateItem } from "../hooks/use-my-hook";
import { validateName, validateEmail } from "../../../utils/validation";
import { MyFormData, MyErrors, MyData } from "../types";
import { MY_ROUTES } from "../navigation/my-routes";
import { MyParamList } from "../navigation/types";

export const useMyController = (token: string) => {
  const navigation = useNavigation<NavigationProp<MyParamList>>();
  const { createItem } = useCreateItem();

  const [formData, setFormData] = useState<MyFormData>({ name: "", email: "" });
  const [errors, setErrors] = useState<MyErrors>({ name: "", email: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showErrorCard, setShowErrorCard] = useState(false);

  const validateField = useCallback((field: keyof MyFormData, value: string) => {
    switch (field) {
      case "name": return validateName(value);
      case "email": return validateEmail(value);
      default: return "";
    }
  }, []);

  const handleChange = useCallback(
    (field: keyof MyFormData, value: string) => {
      setFormData(prev => ({ ...prev, [field]: value }));
      setErrors(prev => ({ ...prev, [field]: validateField(field, value) }));
    },
    [validateField]
  );

  const handleSubmit = useCallback(async () => {
    const nameError = validateName(formData.name);
    const emailError = validateEmail(formData.email);

    setErrors({ name: nameError, email: emailError });
    if (nameError || emailError) return;

    setLoading(true);
    setError(null);
    setShowErrorCard(false);

    try {
      const result = await createItem(token, {
        name: formData.name.trim(),
        email: formData.email.trim(),
      });

      if (result?.id) {
        navigation.navigate(MY_ROUTES.SUCCESS, { token, itemId: result.id });
      }
    } catch (err: any) {
      setError(err.message || "Failed to create item");
      setShowErrorCard(true);
    } finally {
      setLoading(false);
    }
  }, [formData, token, createItem, navigation]);

  const handleBack = useCallback(() => navigation.goBack(), [navigation]);

  return createController<MyData>(() => ({
    data: { formData, errors, loading, error, showErrorCard },
    actions: { handleChange, handleSubmit, handleBack, setShowErrorCard },
  }));
};
```

### 5) Screen (`screens/my-screen.tsx`)
```typescript
import React from "react";
import { View, ScrollView, KeyboardAvoidingView } from "react-native";
import TopBar from "../../../components/molecules/top-bar";
import Input from "../../../components/atoms/input";
import SpinnerButton from "../../../components/atoms/spinner-button";
import ErrorCard from "../../../components/atoms/error-card";
import { useThemedStyles } from "../../../hooks/use-themed-styles";
import { useAuth } from "../../../context/auth-context";
import { useMyController } from "../controllers/use-my-controller";

const MyScreen: React.FC = () => {
  const { token } = useAuth();
  const { data, actions } = useMyController(token || "");

  const styles = useThemedStyles((theme) => ({
    scrollContent: { flexGrow: 1, padding: theme.scaledSpacing.md },
    keyboardBehavior: theme.keyboardConfig.behavior,
    keyboardVerticalOffset: theme.keyboardConfig.verticalOffset,
  }));

  return (
    <View style={{ flex: 1 }}>
      <TopBar title="My Screen" onBackPress={actions.handleBack} />

      <KeyboardAvoidingView
        behavior={styles.keyboardBehavior}
        style={{ flex: 1 }}
        keyboardVerticalOffset={styles.keyboardVerticalOffset}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Input
            placeholder="Name"
            value={data?.formData.name || ""}
            onChangeText={(text) => actions.handleChange("name", text)}
            error={data?.errors.name}
          />

          <Input
            placeholder="Email"
            value={data?.formData.email || ""}
            onChangeText={(text) => actions.handleChange("email", text)}
            error={data?.errors.email}
            keyboardType="email-address"
          />

          <SpinnerButton
            text="Submit"
            onPress={actions.handleSubmit}
            loading={data?.loading}
            disabled={
              !!data?.errors.name ||
              !!data?.errors.email ||
              data?.loading ||
              !data?.formData.name.trim() ||
              !data?.formData.email.trim()
            }
          />
        </ScrollView>
      </KeyboardAvoidingView>

      {data?.error && (
        <ErrorCard
          title="Failed to submit"
          message={data?.error}
          visible={data?.showErrorCard}
          onOk={() => actions.setShowErrorCard(false)}
        />
      )}
    </View>
  );
};

export default MyScreen;
```

## Common Patterns

### Multiple API Calls
```typescript
const handleSubmit = useCallback(async () => {
  setLoading(true);
  try {
    const item = await createItem(token, formData);
    await uploadImage(token, item.id, imageUri);
    navigation.navigate(ROUTES.SUCCESS, { itemId: item.id });
  } catch (err: any) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}, [formData, imageUri, token, createItem, uploadImage, navigation]);
```

### Conditional Navigation
```typescript
if (result.requiresApproval) {
  navigation.navigate(ROUTES.PENDING, { token });
} else {
  navigation.navigate(ROUTES.SUCCESS, { token, id: result.id });
}
```

### Context Integration
```typescript
const { propertyId, setPropertyId } = usePropertyCreation();

const handleSubmit = useCallback(async () => {
  const result = await createItem(token, formData);
  setPropertyId(result.id); // Update context
  navigation.navigate(ROUTES.NEXT, { token });
}, [formData, token, createItem, setPropertyId, navigation]);
```

### Validation Pattern
```typescript
// In controller
const validateField = useCallback((field: keyof MyFormData, value: string) => {
  switch (field) {
    case "name": return validateName(value);
    case "email": return validateEmail(value);
    case "phone": return validatePhone(value);
    default: return "";
  }
}, []);

// On change - validate single field
const handleChange = useCallback(
  (field: keyof MyFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
  },
  [validateField]
);

// On submit - validate all fields
const handleSubmit = useCallback(async () => {
  const nameError = validateName(formData.name);
  const emailError = validateEmail(formData.email);
  
  setErrors({ name: nameError, email: emailError });
  if (nameError || emailError) return;
  
  // Proceed with submission
}, [formData]);
```

### Error Handling Pattern
```typescript
// In controller
const [error, setError] = useState<string | null>(null);
const [showErrorCard, setShowErrorCard] = useState(false);

try {
  await createItem(token, formData);
} catch (err: any) {
  setError(err.message || "Operation failed");
  setShowErrorCard(true);
}

// In screen
{data?.error && (
  <ErrorCard
    title="Error"
    message={data?.error}
    visible={data?.showErrorCard}
    onOk={() => actions.setShowErrorCard(false)}
  />
)}
```

## Rules Summary
### ✅ DO
- Use createController factory
- Return { data, actions } structure
- Keep screens presentational
- Validate in controllers
- Handle navigation in controllers
- Use useCallback for actions
- Type everything
- Separate field-level and form-level errors

### ❌ DON'T
- Use useAsyncTask (use manual state)
- Return flat destructured values
- Put logic in screens
- Call services directly from controllers
- Mix data and actions
- Skip type definitions
- Handle navigation in screens

## Migration from Old Pattern
**Before (Auth Pattern)**  
```typescript
const { identifier, loading, error, actions } = useMyController();
```

**After (Add-Property Pattern)**  
```typescript
const { data, actions } = useMyController(token);
// Access: data.formData, data.loading, data.error
```

## Quick Migration Steps
1) Create Types (5 min)
```typescript
// types.ts
export interface MyFormData { name: string; }
export interface MyErrors { name: string; }
export interface MyData {
  formData: MyFormData;
  errors: MyErrors;
  loading: boolean;
  error: string | null;
  showErrorCard: boolean;
}
```

2) Update Controller (30 min)
```typescript
// Remove useAsyncTask
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);

// Add formData and errors
const [formData, setFormData] = useState<MyFormData>({ name: "" });
const [errors, setErrors] = useState<MyErrors>({ name: "" });

// Use createController
return createController<MyData>(() => ({
  data: { formData, errors, loading, error, showErrorCard },
  actions: { handleChange, handleSubmit, setShowErrorCard },
}));
```

3) Update Screen (20 min)
```typescript
// Change destructuring
const { data, actions } = useMyController(token || "");

// Update access
value={data?.formData.name || ""}
onChangeText={(text) => actions.handleChange("name", text)}
error={data?.errors.name}

// Add ErrorCard
{data?.error && (
  <ErrorCard
    visible={data?.showErrorCard}
    message={data?.error}
    onOk={() => actions.setShowErrorCard(false)}
  />
)}
```

## Common Migration Issues
- **TypeScript Errors**: Use optional chaining `data?.formData.name`
- **Actions Not Working**: Wrap with useCallback and include dependencies
- **Validation Not Showing**: Call `validateField` in `handleChange`
- **Navigation Not Working**: Check navigation types and route names
- **Error Card Not Showing**: Set both `error` and `showErrorCard` states

