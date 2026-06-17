# Development Commands

This document describes the available commands for working with the ClarityDesk project.

## Controller Generation

Generate a new controller following the add-property architecture pattern.

### Usage

```bash
npm run generate:controller <feature-name>
```

### Examples

```bash
# Generate a controller for authentication feature
npm run generate:controller auth

# Generate a controller for user profile feature
npm run generate:controller user-profile

# Generate a controller for settings feature
npm run generate:controller settings
```

### What It Creates

The generator creates the following files:

1. **Types** (`src/types/<feature-name>.types.ts`)
   - FormData interface
   - Errors interface
   - Data interface
   - Actions interface

2. **Service** (`src/services/<FeatureName>Service.ts`)
   - Service class extending BaseService
   - Template methods for API calls

3. **Hook** (`src/hooks/use<FeatureName>.ts`)
   - Controller hook with state management
   - Validation functions
   - Action handlers
   - Returns `{ data, actions }` structure

4. **View** (`src/views/<FeatureName>View.tsx`)
   - Presentational component
   - Consumes `{ data, actions }` from hook
   - Includes ErrorCard and form handling

### Generated File Structure

```
src/
├── types/
│   └── <feature-name>.types.ts
├── services/
│   └── <FeatureName>Service.ts
├── hooks/
│   └── use<FeatureName>.ts
└── views/
    └── <FeatureName>View.tsx
```

### Next Steps After Generation

1. **Update Types**: Add your form fields to `FormData` interface
2. **Implement Validation**: Add validation logic in the hook
3. **Update Service**: Replace template API calls with actual endpoints
4. **Customize View**: Adjust the UI to match your design requirements
5. **Add Navigation**: Implement navigation logic in the hook's `handleSubmit`

### Example Workflow

```bash
# 1. Generate the controller
npm run generate:controller login

# 2. Edit the types file
# src/types/login.types.ts - Add email and password fields

# 3. Update the hook
# src/hooks/useLogin.ts - Add validation and API integration

# 4. Customize the view
# src/views/LoginView.tsx - Adjust styling and layout

# 5. Validate the architecture
npm run validate:architecture
```

## Architecture Validation

Validate that your code follows the add-property architecture pattern.

### Usage

```bash
npm run validate:architecture
```

### What It Checks

The validator performs the following checks:

#### Hook Validation
- ✅ Hook returns `{ data, actions }` structure
- ✅ Uses manual state management (not `useAsyncTask`)
- ✅ Action handlers use `useCallback`
- ✅ Includes `formData`, `loading`, and `error` states
- ⚠️  Recommends `showErrorCard` state for ErrorCard component

#### View Validation
- ✅ View consumes `{ data, actions }` from hook
- ✅ No business logic in views (no `useState`, `useEffect`, API calls)
- ✅ Uses ErrorCard component for errors
- ⚠️  Recommends KeyboardAvoidingView for forms
- ⚠️  Recommends ScrollView for form content

#### Service Validation
- ✅ Service extends BaseService
- ✅ No React hooks in services (services are pure functions)

#### Type Validation
- ✅ Includes FormData, Errors, Data, and Actions interfaces
- ⚠️  Recommends `showErrorCard` in Data interface

#### Directory Structure
- ✅ Required directories exist (`hooks`, `views`, `services`, `types`, `components`)

### Output

The validator provides:
- ✅ **Success messages** for passed checks
- ⚠️  **Warnings** for recommendations (non-blocking)
- ❌ **Errors** for violations (blocking, exits with code 1)

### Example Output

```
🔍 Validating Architecture...

Checking 2 hook file(s)...
✅ src/hooks/useHome.ts - All checks passed
⚠️  WARNING: src/hooks/useAuth.ts
   Action handler should use useCallback: handleLogin

Checking 3 view file(s)...
✅ src/views/HomeView.tsx - All checks passed
⚠️  WARNING: src/views/SettingsView.tsx
   Forms with TextInput should use KeyboardAvoidingView

Checking 2 service file(s)...
✅ src/services/HomeService.ts - All checks passed

📊 Validation Summary

✅ Successes: All directory checks passed
⚠️  Warnings: 2

⚠️  Please review the warnings above.
```

### Integration with CI/CD

You can integrate the validator into your CI/CD pipeline:

```yaml
# .github/workflows/ci.yml
- name: Validate Architecture
  run: npm run validate:architecture
```

## Other Commands

### Development

```bash
# Start Metro bundler
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

### Code Quality

```bash
# Run ESLint
npm run lint

# Run tests
npm test
```

## Troubleshooting

### Generator Issues

**Problem**: Script fails with "Feature name is required"
```bash
# Solution: Provide a feature name
npm run generate:controller my-feature
```

**Problem**: Files already exist
```bash
# Solution: The generator will skip existing files
# Delete the files if you want to regenerate them
```

### Validator Issues

**Problem**: Validator reports false positives
```bash
# Solution: Review the warning/error message
# Some patterns may be legitimate (e.g., comments)
# The validator checks for common anti-patterns
```

**Problem**: Validator exits with code 1
```bash
# Solution: Fix the errors reported
# Errors are blocking and must be resolved
# Warnings are non-blocking but should be reviewed
```

## Best Practices

1. **Always validate after generation**: Run `npm run validate:architecture` after creating new controllers
2. **Validate before commits**: Add validation to your pre-commit hooks
3. **Review warnings**: While warnings don't block, they indicate areas for improvement
4. **Follow the template**: Use the generated files as a starting point, but customize as needed
5. **Keep types updated**: Update type definitions when adding new fields or actions

## Related Documentation

- [Controller Template](./controller-template.md) - Detailed implementation guide
- [README](../README.md) - Project overview and architecture
- [Architecture Decision Record](./architecture-decision-record.md) - Architecture rationale
