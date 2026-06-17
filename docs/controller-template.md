# Controller Template (Standard Pattern)

This template follows the add-property architecture - the official standard for all features.

## Quick Reference

```
Screen → Controller → Hook → Service
         ↓
    { data, actions }
```

## Complete Example

### 1. Types Definition

```typescript
// features/my-feature/types.ts

export interface MyFormData {
  name: string;
  email: string;
  phone: string;
}

export interface MyErrors {
  name: string;
  email: string;
  phone: string;
}

export interface MyData {
  formData: MyFormData;
  errors: MyErrors;
  loading: boolean;
  error: string | null;
  showErrorCard: boolean;
}
```

### 2. Service Layer

```typescript
// features/my-feature/services/create-item.ts

import api from "../../../services/api";
import { handleApiError } from "../../../utils/handle-api-error";
import { handleApiSuccess } from "../../../utils/handle-api-success";

export const createItemService = async (
  token: string,
  data: {
    name: string;
    email: string;
    phone: string;
  }
) => {
  try {
    const response = await api.post("/items", data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    
    return handleApiSuccess(response);
  } catch (error: any) {
    const message = handleApiError(error);
    console.error("Create item failed:", error.response?.data || error.message);
    throw new Error(message);
  }
};
```

### 3. Hook Layer

```typescript
// features/my-feature/hooks/use-create-item.ts

import { createItemService } from "../services/create-item";

export const useCreateItem = () => {
  const createItem = async (
    token: string,
    data: { name: string; email: string; phone: string }
  ) => {
    return createItemService(token, data);
  };

  return { createItem };
};
```

### 4. Controller Layer

```typescript
// features/my-feature/controllers/use-my-controller.ts

import { useState, useCallback } from "react";
import { useNavigation, NavigationProp } from "@react-navigation/native";
import { createController } from "../../../utils/controller/create-controller";
import { useCreateItem } from "../hooks/use-create-item";
import { validateName, validateEmail, validatePhone } from "../../../utils/validation";
import { MyFormData, MyErrors, MyData } from "../types";
import { MY_FEATURE_ROUTES } from "../navigation/my-feature-routes";
import { MyFeatureParamList } from "../navigation/types";

export const useMyController = (token: string) => {
  const navigation = useNavigation<NavigationProp<MyFeatureParamList>>();
  const { createItem } = useCreateItem();

  // Form state
  const [formData, setFormData] = useState<MyFormData>({
    name: "",
    email: "",
    phone: "",
  });

  // Validation errors
  const [errors, setErrors] = useState<MyErrors>({
    name: "",
    email: "",
    phone: "",
  });

  // Async state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showErrorCard, setShowErrorCard] = useState(false);

  // Validate single field
  const validateField = useCallback((field: keyof MyFormData, value: string) => {
    switch (field) {
      case "name":
        return validateName(value);
      case "email":
        return validateEmail(value);
      case "phone":
        return validatePhone(value);
      default:
        return "";
    }
  }, []);

  // Handle input changes
  const handleChange = useCallback(
    (field: keyof MyFormData, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
    },
    [validateField]
  );

  // Handle form submission
  const handleSubmit = useCallback(async () => {
    // Validate all fields
    const nameError = validateName(formData.name);
    const emailError = validateEmail(formData.email);
    const phoneError = validatePhone(formData.phone);

    setErrors({
      name: nameError,
      email: emailError,
      phone: phoneError,
    });

    if (nameError || emailError || phoneError) return;

    setLoading(true);
    setError(null);
    setShowErrorCard(false);

    try {
      const result = await createItem(token, {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      });

      if (result?.id) {
        navigation.navigate(MY_FEATURE_ROUTES.SUCCESS, {
          token,
          itemId: result.id,
        });
      }
    } catch (err: any) {
      setError(err.message || "Failed to create item");
      setShowErrorCard(true);
    } finally {
      setLoading(false);
    }
  }, [formData, token, createItem, navigation]);

  // Handle back navigation
  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // Return structured controller
  return createController<MyData>(() => ({
    data: {
      formData,
      errors,
      loading,
      error,
      showErrorCard,
    },
    actions: {
      handleChange,
      handleSubmit,
      handleBack,
      setShowErrorCard,
    },
  }));
};
```

### 5. Screen Layer

```typescript
// features/my-feature/screens/my-screen.tsx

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
    scrollContent: {
      flexGrow: 1,
      padding: theme.scaledSpacing.md,
    },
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
          showsVerticalScrollIndicator={false}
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

          <Input
            placeholder="Phone"
            value={data?.formData.phone || ""}
            onChangeText={(text) => actions.handleChange("phone", text)}
            error={data?.errors.phone}
            keyboardType="phone-pad"
          />

          <SpinnerButton
            text="Submit"
            onPress={actions.handleSubmit}
            loading={data?.loading}
            disabled={
              !!data?.errors.name ||
              !!data?.errors.email ||
              !!data?.errors.phone ||
              data?.loading ||
              !data?.formData.name.trim() ||
              !data?.formData.email.trim() ||
              !data?.formData.phone.trim()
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

## Pattern Rules

### ✅ DO

- Use createController for all controllers
- Return { data, actions } structure
- Keep screens presentational - no logic
- Validate in controllers - not in screens
- Handle navigation in controllers
- Use useCallback for action handlers
- Type everything - FormData, Errors, Data interfaces
- Separate field-level and form-level errors
- Use hooks as thin service wrappers
- Handle async state manually (loading, error)

### ❌ DON'T

- Don't use useAsyncTask - use manual state
- Don't return flat destructured values - use structured object
- Don't put business logic in screens
- Don't call services directly from controllers - use hooks
- Don't mix data and actions - keep them separated
- Don't skip type definitions
- Don't handle navigation in screens
- Don't validate in screens

## Common Patterns

### Multiple API Calls

```typescript
const handleSubmit = useCallback(async () => {
  setLoading(true);
  setError(null);

  try {
    // Step 1: Create item
    const item = await createItem(token, formData);
    
    // Step 2: Upload image
    if (imageUri) {
      await uploadImage(token, item.id, imageUri);
    }
    
    // Step 3: Navigate
    navigation.navigate(ROUTES.SUCCESS, { itemId: item.id });
  } catch (err: any) {
    setError(err.message);
    setShowErrorCard(true);
  } finally {
    setLoading(false);
  }
}, [formData, imageUri, token, createItem, uploadImage, navigation]);
```

### Conditional Navigation

```typescript
const handleSubmit = useCallback(async () => {
  setLoading(true);
  
  try {
    const result = await createItem(token, formData);
    
    if (result.requiresApproval) {
      navigation.navigate(ROUTES.PENDING_APPROVAL, { token });
    } else {
      navigation.navigate(ROUTES.SUCCESS, { token, itemId: result.id });
    }
  } catch (err: any) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}, [formData, token, createItem, navigation]);
```

### Dynamic Validation

```typescript
const validateField = useCallback((field: keyof MyFormData, value: any) => {
  switch (field) {
    case "price":
      return formData.hasUnits 
        ? validateAveragePrice(value)
        : validateMonthlyPrice(value);
    case "address":
      return validateAddress(value);
    default:
      return "";
  }
}, [formData.hasUnits]);
```

### Context Integration

```typescript
const { propertyId, setPropertyId, updateOwnership } = usePropertyCreation();

const handleSubmit = useCallback(async () => {
  setLoading(true);
  
  try {
    const result = await createItem(token, formData);
    
    // Update context
    setPropertyId(result.id);
    updateOwnership({ title: formData.name });
    
    navigation.navigate(ROUTES.NEXT, { token });
  } catch (err: any) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}, [formData, token, createItem, setPropertyId, updateOwnership, navigation]);
```

## Testing Pattern

```typescript
// __tests__/use-my-controller.test.ts

import { renderHook, act } from '@testing-library/react-hooks';
import { useMyController } from '../controllers/use-my-controller';

jest.mock('../hooks/use-create-item');

describe('useMyController', () => {
  it('should initialize with empty form', () => {
    const { result } = renderHook(() => useMyController('token'));
    
    expect(result.current.data.formData.name).toBe('');
    expect(result.current.data.loading).toBe(false);
  });

  it('should validate on change', () => {
    const { result } = renderHook(() => useMyController('token'));
    
    act(() => {
      result.current.actions.handleChange('email', 'invalid');
    });
    
    expect(result.current.data.errors.email).toBeTruthy();
  });

  it('should submit successfully', async () => {
    const { result } = renderHook(() => useMyController('token'));
    
    act(() => {
      result.current.actions.handleChange('name', 'John');
      result.current.actions.handleChange('email', 'john@example.com');
    });
    
    await act(async () => {
      await result.current.actions.handleSubmit();
    });
    
    expect(result.current.data.loading).toBe(false);
    expect(result.current.data.error).toBeNull();
  });
});
```

## Checklist

Before submitting a new feature, verify:

- [ ] Controller uses createController
- [ ] Returns { data, actions } structure
- [ ] All types defined in types.ts
- [ ] Screen is presentational only
- [ ] Validation in controller
- [ ] Navigation in controller
- [ ] Hooks are thin service wrappers
- [ ] Services handle API calls only
- [ ] Error handling with ErrorCard
- [ ] Loading states managed
- [ ] Field-level validation
- [ ] Form-level validation
- [ ] Keyboard handling (KeyboardAvoidingView)
- [ ] Scroll behavior (ScrollView)
- [ ] Accessibility (Typography component)

## Migration Guide

### Overview

This section provides detailed before/after examples for migrating from the legacy auth pattern to the unified add-property pattern.

### Migration Scenario 1: Simple Form Controller

#### Before (Auth Pattern)

```typescript
// controllers/use-sign-in-controller.ts
import { useState } from "react";
import { useAsyncTask } from "../../../utils/state/use-async-task";
import { useRequestOtp } from "../hooks/use-request-otp";

export const useSignInController = () => {
  const asyncTask = useAsyncTask<void>();
  const { sendOtp } = useRequestOtp();
  const [identifier, setIdentifier] = useState('');
  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  
  const handleSendOtp = async () => {
    await asyncTask.execute(sendOtp(identifier));
    if (!asyncTask.error) {
      // Navigation logic mixed in
      navigation.navigate('VerifyOtp', { identifier });
    }
  };
  
  // Flat return - unpredictable structure
  return {
    identifier,
    setIdentifier,
    method,
    setMethod,
    loading: asyncTask.loading,
    error: asyncTask.error,
    actions: { handleSendOtp },
  };
};
```

**Problems:**

- ❌ Uses useAsyncTask utility
- ❌ Flat destructured return
- ❌ No validation
- ❌ No type definitions
- ❌ Navigation logic in controller (but not properly structured)
- ❌ No error card state management

#### After (Add-Property Pattern)

```typescript
// types.ts
export interface SignInFormData {
  identifier: string;
  method: 'phone' | 'email';
}

export interface SignInErrors {
  identifier: string;
}

export interface SignInData {
  formData: SignInFormData;
  errors: SignInErrors;
  loading: boolean;
  error: string | null;
  showErrorCard: boolean;
}

// controllers/use-sign-in-controller.ts
import { useState, useCallback } from "react";
import { useNavigation, NavigationProp } from "@react-navigation/native";
import { createController } from "../../../utils/controller/create-controller";
import { useRequestOtp } from "../hooks/use-request-otp";
import { validateIdentifier } from "../../../utils/validation";
import { SignInFormData, SignInErrors, SignInData } from "../types";
import { AUTH_ROUTES } from "../navigation/auth-routes";
import { AuthStackParamList } from "../navigation/types";

export const useSignInController = (token: string) => {
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const { sendOtp } = useRequestOtp();

  // Structured state
  const [formData, setFormData] = useState<SignInFormData>({
    identifier: "",
    method: "phone",
  });

  const [errors, setErrors] = useState<SignInErrors>({
    identifier: "",
  });

  // Manual async state (no useAsyncTask)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showErrorCard, setShowErrorCard] = useState(false);

  // Validation
  const validateField = useCallback((field: keyof SignInFormData, value: string) => {
    if (field === 'identifier') {
      return validateIdentifier(value, formData.method);
    }
    return '';
  }, [formData.method]);

  // Actions
  const handleChange = useCallback(
    (field: keyof SignInFormData, value: any) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      if (field === 'identifier') {
        setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
      }
    },
    [validateField]
  );

  const handleSubmit = useCallback(async () => {
    // Form-level validation
    const identifierError = validateIdentifier(formData.identifier, formData.method);
    setErrors({ identifier: identifierError });
    if (identifierError) return;

    setLoading(true);
    setError(null);
    setShowErrorCard(false);

    try {
      await sendOtp(formData.identifier.trim());
      navigation.navigate(AUTH_ROUTES.VERIFY_OTP, {
        token,
        identifier: formData.identifier.trim(),
      });
    } catch (err: any) {
      setError(err.message || "Failed to send OTP");
      setShowErrorCard(true);
    } finally {
      setLoading(false);
    }
  }, [formData, token, sendOtp, navigation]);

  const handleBack = useCallback(() => navigation.goBack(), [navigation]);

  // Structured return with createController
  return createController<SignInData>(() => ({
    data: { formData, errors, loading, error, showErrorCard },
    actions: { handleChange, handleSubmit, handleBack, setShowErrorCard },
  }));
};
```

**Improvements:**

- ✅ Uses createController factory
- ✅ Structured { data, actions } return
- ✅ Complete type definitions
- ✅ Field-level and form-level validation
- ✅ Manual state management (no useAsyncTask)
- ✅ Proper error handling with ErrorCard state
- ✅ Navigation properly structured

### Migration Scenario 2: Screen Component

#### Before (Auth Pattern)

```typescript
// screens/sign-in-screen.tsx
import React from "react";
import { View, Text } from "react-native";
import Input from "../../../components/atoms/input";
import Button from "../../../components/atoms/button";
import { useSignInController } from "../controllers/use-sign-in-controller";

const SignInScreen: React.FC = () => {
  // Flat destructuring
  const {
    identifier,
    setIdentifier,
    method,
    setMethod,
    loading,
    error,
    actions,
  } = useSignInController();

  return (
    <View>
      <Text>Sign In</Text>
      
      {/* Direct state setters */}
      <Input
        value={identifier}
        onChangeText={setIdentifier}
      />
      
      {/* Error displayed inline */}
      {error && <Text>{error}</Text>}
      
      <Button
        text="Send OTP"
        onPress={actions.handleSendOtp}
        loading={loading}
      />
    </View>
  );
};

export default SignInScreen;
```

**Problems:**

- ❌ Uses native Text component (should use Typography)
- ❌ Flat destructuring from controller
- ❌ No KeyboardAvoidingView
- ❌ No ScrollView
- ❌ No ErrorCard for business errors
- ❌ No proper error handling UI

#### After (Add-Property Pattern)

```typescript
// screens/sign-in-screen.tsx
import React from "react";
import { View, ScrollView, KeyboardAvoidingView } from "react-native";
import TopBar from "../../../components/molecules/top-bar";
import Input from "../../../components/atoms/input";
import SpinnerButton from "../../../components/atoms/spinner-button";
import ErrorCard from "../../../components/atoms/error-card";
import Typography from "../../../components/atoms/typography";
import { useThemedStyles } from "../../../hooks/use-themed-styles";
import { useAuth } from "../../../context/auth-context";
import { useSignInController } from "../controllers/use-sign-in-controller";

const SignInScreen: React.FC = () => {
  const { token } = useAuth();
  // Structured destructuring
  const { data, actions } = useSignInController(token || "");

  const styles = useThemedStyles((theme) => ({
    container: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      padding: theme.scaledSpacing.md,
    },
    title: {
      marginBottom: theme.scaledSpacing.lg,
    },
    keyboardBehavior: theme.keyboardConfig.behavior,
    keyboardVerticalOffset: theme.keyboardConfig.verticalOffset,
  }));

  return (
    <View style={styles.container}>
      <TopBar title="Sign In" onBackPress={actions.handleBack} />

      <KeyboardAvoidingView
        behavior={styles.keyboardBehavior}
        style={{ flex: 1 }}
        keyboardVerticalOffset={styles.keyboardVerticalOffset}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Typography variant="header-2" style={styles.title}>
            Enter your phone or email
          </Typography>

          {/* Access via data. prefix */}
          <Input
            placeholder="Phone or Email"
            value={data?.formData.identifier || ""}
            onChangeText={(text) => actions.handleChange("identifier", text)}
            error={data?.errors.identifier}
            keyboardType={data?.formData.method === 'phone' ? 'phone-pad' : 'email-address'}
          />

          <SpinnerButton
            text="Send OTP"
            onPress={actions.handleSubmit}
            loading={data?.loading}
            disabled={
              !!data?.errors.identifier ||
              data?.loading ||
              !data?.formData.identifier.trim()
            }
          />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ErrorCard for business errors */}
      {data?.error && (
        <ErrorCard
          title="Failed to send OTP"
          message={data?.error}
          visible={data?.showErrorCard}
          onOk={() => actions.setShowErrorCard(false)}
        />
      )}
    </View>
  );
};

export default SignInScreen;
```

**Improvements:**

- ✅ Uses Typography component (not Text)
- ✅ Structured { data, actions } consumption
- ✅ KeyboardAvoidingView for forms
- ✅ ScrollView for content
- ✅ ErrorCard for business errors
- ✅ Proper error handling UI
- ✅ Themed styles
- ✅ Accessibility compliant

### Migration Scenario 3: Complex Controller with Multiple Actions

#### Before (Auth Pattern)

```typescript
// controllers/use-complete-profile-controller.ts
import { useState } from "react";
import { useAsyncTask } from "../../../utils/state/use-async-task";

export const useCompleteProfileController = () => {
  const asyncTask = useAsyncTask<void>();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  
  const handleSubmit = async () => {
    // No validation
    await asyncTask.execute(
      submitProfile({ firstName, lastName, dateOfBirth })
    );
  };
  
  const handleSkip = () => {
    navigation.navigate('Dashboard');
  };
  
  // Flat return with mixed concerns
  return {
    firstName,
    setFirstName,
    lastName,
    setLastName,
    dateOfBirth,
    setDateOfBirth,
    loading: asyncTask.loading,
    error: asyncTask.error,
    handleSubmit,
    handleSkip,
  };
};
```

**Problems:**

- ❌ Multiple individual state setters
- ❌ No validation
- ❌ No type safety
- ❌ Flat return structure
- ❌ Uses useAsyncTask

#### After (Add-Property Pattern)

```typescript
// types.ts
export interface CompleteProfileFormData {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
}

export interface CompleteProfileErrors {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
}

export interface CompleteProfileData {
  formData: CompleteProfileFormData;
  errors: CompleteProfileErrors;
  loading: boolean;
  error: string | null;
  showErrorCard: boolean;
}

// controllers/use-complete-profile-controller.ts
import { useState, useCallback } from "react";
import { useNavigation, NavigationProp } from "@react-navigation/native";
import { createController } from "../../../utils/controller/create-controller";
import { useCompleteProfile } from "../hooks/use-complete-profile";
import { validateName, validateDateOfBirth } from "../../../utils/validation";
import { CompleteProfileFormData, CompleteProfileErrors, CompleteProfileData } from "../types";
import { AUTH_ROUTES } from "../navigation/auth-routes";
import { AuthStackParamList } from "../navigation/types";

export const useCompleteProfileController = (token: string) => {
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const { submitProfile } = useCompleteProfile();

  // Single formData object
  const [formData, setFormData] = useState<CompleteProfileFormData>({
    firstName: "",
    lastName: "",
    dateOfBirth: "",
  });

  const [errors, setErrors] = useState<CompleteProfileErrors>({
    firstName: "",
    lastName: "",
    dateOfBirth: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showErrorCard, setShowErrorCard] = useState(false);

  // Validation
  const validateField = useCallback((field: keyof CompleteProfileFormData, value: string) => {
    switch (field) {
      case "firstName":
      case "lastName":
        return validateName(value);
      case "dateOfBirth":
        return validateDateOfBirth(value);
      default:
        return "";
    }
  }, []);

  // Single handleChange for all fields
  const handleChange = useCallback(
    (field: keyof CompleteProfileFormData, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
    },
    [validateField]
  );

  const handleSubmit = useCallback(async () => {
    // Validate all fields
    const firstNameError = validateName(formData.firstName);
    const lastNameError = validateName(formData.lastName);
    const dateOfBirthError = validateDateOfBirth(formData.dateOfBirth);

    setErrors({
      firstName: firstNameError,
      lastName: lastNameError,
      dateOfBirth: dateOfBirthError,
    });

    if (firstNameError || lastNameError || dateOfBirthError) return;

    setLoading(true);
    setError(null);
    setShowErrorCard(false);

    try {
      await submitProfile(token, {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        dateOfBirth: formData.dateOfBirth,
      });

      navigation.navigate(AUTH_ROUTES.DASHBOARD, { token });
    } catch (err: any) {
      setError(err.message || "Failed to complete profile");
      setShowErrorCard(true);
    } finally {
      setLoading(false);
    }
  }, [formData, token, submitProfile, navigation]);

  const handleSkip = useCallback(() => {
    navigation.navigate(AUTH_ROUTES.DASHBOARD, { token });
  }, [token, navigation]);

  const handleBack = useCallback(() => navigation.goBack(), [navigation]);

  // Structured return
  return createController<CompleteProfileData>(() => ({
    data: { formData, errors, loading, error, showErrorCard },
    actions: { handleChange, handleSubmit, handleSkip, handleBack, setShowErrorCard },
  }));
};
```

**Improvements:**

- ✅ Single formData object (not multiple state variables)
- ✅ Complete validation
- ✅ Full type safety
- ✅ Structured return
- ✅ Manual state management
- ✅ All actions properly memoized with useCallback

## Common Migration Scenarios

### Scenario A: Removing useAsyncTask

**Before:**

```typescript
const asyncTask = useAsyncTask<void>();

const handleSubmit = async () => {
  await asyncTask.execute(apiCall());
};

return {
  loading: asyncTask.loading,
  error: asyncTask.error,
};
```

**After:**

```typescript
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);

const handleSubmit = useCallback(async () => {
  setLoading(true);
  setError(null);
  
  try {
    await apiCall();
  } catch (err: any) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}, []);
```

### Scenario B: Adding Validation

**Before:**

```typescript
const [email, setEmail] = useState('');

const handleSubmit = async () => {
  // No validation
  await submitEmail(email);
};
```

**After:**

```typescript
const [formData, setFormData] = useState({ email: '' });
const [errors, setErrors] = useState({ email: '' });

const validateField = useCallback((field: string, value: string) => {
  if (field === 'email') {
    return validateEmail(value);
  }
  return '';
}, []);

const handleChange = useCallback((field: string, value: string) => {
  setFormData(prev => ({ ...prev, [field]: value }));
  setErrors(prev => ({ ...prev, [field]: validateField(field, value) }));
}, [validateField]);

const handleSubmit = useCallback(async () => {
  const emailError = validateEmail(formData.email);
  setErrors({ email: emailError });
  if (emailError) return;
  
  await submitEmail(formData.email.trim());
}, [formData]);
```

### Scenario C: Restructuring Return

**Before:**

```typescript
return {
  name,
  setName,
  email,
  setEmail,
  loading,
  error,
  actions: { handleSubmit },
};
```

**After:**

```typescript
return createController<MyData>(() => ({
  data: {
    formData: { name, email },
    errors: { name: '', email: '' },
    loading,
    error,
    showErrorCard: false,
  },
  actions: {
    handleChange,
    handleSubmit,
    setShowErrorCard,
  },
}));
```

### Scenario D: Adding Error Card

**Before:**

```typescript
// In controller
const [error, setError] = useState<string | null>(null);

// In screen
{error && <Text>{error}</Text>}
```

**After:**

```typescript
// In controller
const [error, setError] = useState<string | null>(null);
const [showErrorCard, setShowErrorCard] = useState(false);

try {
  await apiCall();
} catch (err: any) {
  setError(err.message);
  setShowErrorCard(true); // Show error card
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

## Edge Cases and Solutions

### Edge Case 1: Dynamic Validation Based on Form State

**Problem:** Validation rules change based on other field values.

**Solution:**

```typescript
const validateField = useCallback((field: keyof MyFormData, value: any) => {
  switch (field) {
    case "price":
      // Validation depends on hasUnits field
      return formData.hasUnits 
        ? validateAveragePrice(value)
        : validateMonthlyPrice(value);
    case "units":
      // Only validate if hasUnits is true
      return formData.hasUnits ? validateUnits(value) : '';
    default:
      return "";
  }
}, [formData.hasUnits]); // Include dependency
```

### Edge Case 2: Multiple Sequential API Calls

**Problem:** Need to call multiple APIs in sequence with proper error handling.

**Solution:**

```typescript
const handleSubmit = useCallback(async () => {
  setLoading(true);
  setError(null);
  setShowErrorCard(false);

  try {
    // Step 1: Create item
    const item = await createItem(token, formData);
    
    // Step 2: Upload image (only if item created)
    if (imageUri) {
      await uploadImage(token, item.id, imageUri);
    }
    
    // Step 3: Update context
    setPropertyId(item.id);
    
    // Step 4: Navigate
    navigation.navigate(ROUTES.SUCCESS, { token, itemId: item.id });
  } catch (err: any) {
    // Single error handler for all steps
    setError(err.message || "Operation failed");
    setShowErrorCard(true);
  } finally {
    setLoading(false);
  }
}, [formData, imageUri, token, createItem, uploadImage, setPropertyId, navigation]);
```

### Edge Case 3: Conditional Navigation

**Problem:** Navigate to different screens based on API response.

**Solution:**

```typescript
const handleSubmit = useCallback(async () => {
  setLoading(true);
  
  try {
    const result = await createItem(token, formData);
    
    if (result.requiresApproval) {
      navigation.navigate(ROUTES.PENDING_APPROVAL, { token });
    } else if (result.needsVerification) {
      navigation.navigate(ROUTES.VERIFY, { token, itemId: result.id });
    } else {
      navigation.navigate(ROUTES.SUCCESS, { token, itemId: result.id });
    }
  } catch (err: any) {
    setError(err.message || "Operation failed");
    setShowErrorCard(true);
  } finally {
    setLoading(false);
  }
}, [formData, token, createItem, navigation]);
```
