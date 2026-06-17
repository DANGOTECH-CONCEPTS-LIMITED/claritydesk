# ClarityDesk - Project Summary

## 📱 Project Overview

**ClarityDesk** is a React Native application built with a standardized architecture pattern for consistency and scalability.

## 🏗️ Architecture

We use the **add-property architecture pattern**:

```
Screen (UI) → Hook (State) → Service (API)
     ↓
{ data, actions }
```

**Key Principle**: Every hook returns `{ data, actions }` - screens consume this structure.

## 📁 Project Structure

```
src/
├── hooks/        # State management (returns { data, actions })
├── views/         # UI components (presentational only)
├── services/      # API calls
├── types/         # TypeScript definitions
└── components/    # Reusable UI components
```

## 🚀 Quick Start

```bash
npm install
cd ios && pod install && cd ..  # iOS only
npm start
npm run ios  # or npm run android
```

## 🛠️ Key Commands

```bash
# Generate new feature
npm run generate:controller <feature-name>

# Validate architecture
npm run validate:architecture
```

## 📚 Essential Files

1. **`ONBOARDING.md`** - Complete guide for new developers
2. **`docs/architecture-quick-reference.md`** - Code snippets
3. **`src/hooks/useHome.ts`** - Example hook
4. **`src/views/HomeView.tsx`** - Example view

## ✅ Rules

- ✅ Hooks return `{ data, actions }`
- ✅ Screens are presentational (no logic)
- ✅ Services handle API only
- ✅ Type everything
- ❌ No business logic in screens
- ❌ No direct service calls from controllers

## 📖 Documentation

- **ONBOARDING.md** - Start here for complete guide
- **docs/architecture-quick-reference.md** - Quick code reference
- **docs/controller-template.md** - Complete examples
- **README.md** - Full project documentation

---

**For detailed information, see `ONBOARDING.md`**
