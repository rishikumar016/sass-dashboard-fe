# API Structure

This directory contains all API-related hooks and queries using a modular structure.

## Structure

```
src/api/
├── index.ts              # Main useApi() hook - exports all hooks
├── modules/              # Feature-based modules
│   ├── user.ts          # User-related hooks (queries & mutations)
│   └── auth.ts          # Auth-related hooks (login, logout, register)
└── README.md            # This file
```

## Usage

### Basic Usage

Import the `useApi()` hook and destructure the hooks you need:

```typescript
import { useApi } from '@/api'

function MyComponent() {
  const { useUser, useUpdateUser, useLogin } = useApi()
  
  const { data: user } = useUser()
  const { mutate: updateUser } = useUpdateUser()
  const { mutate: login } = useLogin()
  
  // Use them as needed...
}
```

### Available Hooks

#### User Module (`modules/user.ts`)
- `useUser()` - Get current authenticated user
- `useUsers()` - Get all users
- `useUpdateUser()` - Update any user by ID (invalidates both user list and current user)
- `useUpdateCurrentUser()` - Update current authenticated user

#### Auth Module (`modules/auth.ts`)
- `useLogin()` - Login with email and password
- `useLogout()` - Logout current user
- `useRegister()` - Register a new user

## Adding New Modules

1. Create a new file in `modules/` (e.g., `modules/inventory.ts`)
2. Export a function that creates hooks:

```typescript
// modules/inventory.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AuthenticatedClient } from '@/lib/api-client'

export function createInventoryHooks(queryClient: ReturnType<typeof useQueryClient>) {
  return {
    useInventoryItems: () => {
      return useQuery({
        // ... query configuration
      })
    },
    
    useCreateInventoryItem: () => {
      return useMutation({
        // ... mutation configuration
      })
    },
  }
}
```

3. Import and add to `index.ts`:

```typescript
import { createInventoryHooks } from './modules/inventory'

export function useApi() {
  const queryClient = useQueryClient()

  return {
    ...createUserHooks(queryClient),
    ...createAuthHooks(),
    ...createInventoryHooks(queryClient), // Add new module
  }
}

export { createInventoryHooks } from './modules/inventory'
```

## Benefits

- **Modular**: Each feature has its own file
- **Scalable**: Easy to add new modules
- **Type-safe**: Full TypeScript support
- **Centralized**: Single import point (`useApi()`)
- **Maintainable**: Easy to find and update hooks
- **Automatic Query Invalidation**: Mutations automatically invalidate related queries

## Migration Notes

All old files in `queries/` and `mutations/` directories have been migrated to the new structure:
- ✅ `queries/user-query.ts` → `modules/user.ts`
- ✅ `mutations/login-mutation.ts` → `modules/auth.ts`
- ✅ `mutations/logout-mutation.ts` → `modules/auth.ts`
- ✅ `mutations/register-mutation.ts` → `modules/auth.ts`

