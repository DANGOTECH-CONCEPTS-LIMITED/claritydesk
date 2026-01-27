# Quick Start Guide

## Generate a New Controller

```bash
npm run generate:controller <feature-name>
```

**Example:**
```bash
npm run generate:controller auth
```

This creates:
- `src/types/auth.types.ts` - Type definitions
- `src/services/AuthService.ts` - Service layer
- `src/hooks/useAuth.ts` - Controller hook
- `src/views/AuthView.tsx` - View component

## Validate Architecture

```bash
npm run validate:architecture
```

This checks:
- ✅ Hooks return `{ data, actions }`
- ✅ Views are presentational
- ✅ Services are pure functions
- ✅ Types are properly defined
- ✅ Directory structure is correct

## Example Workflow

1. **Generate controller:**
   ```bash
   npm run generate:controller login
   ```

2. **Edit generated files:**
   - Update types with your form fields
   - Add validation logic
   - Implement API calls in service
   - Customize the view

3. **Validate:**
   ```bash
   npm run validate:architecture
   ```

4. **Run the app:**
   ```bash
   npm start
   npm run ios  # or npm run android
   ```

## More Information

- [Commands Documentation](./docs/commands.md) - Detailed command reference
- [Controller Template](./docs/controller-template.md) - Implementation guide
- [README](./README.md) - Architecture overview
