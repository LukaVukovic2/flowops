# Frontend Error Handling Implementation

## Overview

This document describes the comprehensive error handling system implemented in the FlowOps frontend application, satisfying requirements 20.1, 20.2, 20.5, 20.6, and 20.7.

## Architecture

The error handling system consists of several layers:

1. **API Interceptor** - Handles HTTP errors at the network level
2. **Error Handler Utility** - Processes and formats errors
3. **Error Hooks** - React hooks for component-level error management
4. **Error Components** - UI components for displaying errors
5. **Error Boundary** - Catches React component errors

## Components

### 1. Error Handler Utility (`src/utils/errorHandler.js`)

Central utility for processing API errors with the following functions:

#### `getErrorMessage(error, t)`
Extracts user-friendly Croatian error messages from API errors. Never exposes technical details or stack traces to users (Requirement 20.7).

```javascript
import { getErrorMessage } from '../utils/errorHandler';

const errorMessage = getErrorMessage(error, t);
// Returns: "Greška u mreži. Provjerite vezu."
```

#### `getFieldErrors(error)`
Extracts field-specific validation errors for forms (Requirement 20.1).

```javascript
const fieldErrors = getFieldErrors(error);
// Returns: { email: "Email adresa je obavezna", password: "Lozinka je prekratka" }
```

#### `handleApiError(error, context, t)`
Complete error handling with logging and message extraction.

```javascript
const errorMessage = handleApiError(error, 'UserManagementPage.createUser', t);
```

#### Type Checking Functions
- `isNetworkError(error)` - Connection/network errors (Requirement 20.2)
- `isAuthError(error)` - 401 authentication errors
- `isForbiddenError(error)` - 403 forbidden errors
- `isValidationError(error)` - 400 validation errors
- `isServerError(error)` - 5xx server errors

### 2. useErrorHandler Hook (`src/hooks/useErrorHandler.js`)

React hook for managing error state in components.

```javascript
import { useErrorHandler } from '../hooks/useErrorHandler';

const MyComponent = () => {
  const { 
    error,              // Current error message
    fieldErrors,        // Field-specific errors
    isNetworkError,     // Boolean: is this a network error?
    hasError,           // Boolean: are there any errors?
    handleError,        // Function to handle an error
    clearError,         // Function to clear all errors
    getFieldError,      // Function to get specific field error
  } = useErrorHandler({ 
    showNotification: true,  // Show notifications automatically
    context: 'MyComponent'   // Context for error logging
  });

  const loadData = async () => {
    try {
      const data = await apiCall();
    } catch (err) {
      handleError(err);  // Automatically processes and displays error
    }
  };

  return (
    <div>
      {error && <ErrorState error={error} onRetry={loadData} />}
    </div>
  );
};
```

### 3. useApiCall Hook (`src/hooks/useApiCall.js`)

Higher-level hook that combines API calls with error handling.

```javascript
import { useApiCall } from '../hooks/useApiCall';

const MyComponent = () => {
  const { data, loading, error, fieldErrors, execute } = useApiCall(
    apiFunction,
    {
      showSuccessNotification: true,
      successMessage: 'Operacija uspješna',
      showErrorNotification: true,  // Default
    }
  );

  useEffect(() => {
    execute();
  }, []);

  return (
    <div>
      {loading && <LoadingSkeleton />}
      {error && <ErrorState error={error} />}
      {data && <DataDisplay data={data} />}
    </div>
  );
};
```

### 4. ErrorState Component (`src/components/common/ErrorState.jsx`)

Visual component for displaying error states with retry functionality (Requirement 20.5).

```javascript
import { ErrorState } from '../components/common';

<ErrorState
  error="Greška pri učitavanju podataka"
  onRetry={loadData}           // Optional retry callback
  isNetworkError={true}         // Show network-specific UI
  title="Povezivanje nije uspjelo" // Optional custom title
/>
```

Features:
- Different styling for network vs. application errors
- Retry button when `onRetry` is provided
- Refresh page button for network errors
- Never exposes technical details (Requirement 20.7)

### 5. FormFieldError Component (`src/components/common/FormFieldError.jsx`)

Displays field-specific validation errors (Requirement 20.1).

```javascript
import { FormFieldError } from '../components/common';

<FormFieldError
  error="Email adresa je obavezna"
  fieldName="email"
/>
```

### 6. ErrorBoundary Component (`src/components/common/ErrorBoundary.jsx`)

Catches React component errors and prevents application crashes (Requirement 15.7).

```javascript
import { ErrorBoundary } from '../components/common';

<ErrorBoundary>
  <YourApp />
</ErrorBoundary>
```

Features:
- Catches all React errors in children
- Displays user-friendly fallback UI in Croatian
- Shows technical details only in development mode
- Reset and home navigation buttons

## Error Types and Handling

### Network Errors (Requirement 20.2)

When the server is unreachable:

```javascript
if (isNetworkError(error)) {
  showError(t('errors.network'));
  // "Greška u mreži. Provjerite vezu."
}
```

Displays:
- Network-specific error message
- Orange/yellow color scheme
- WiFi off icon
- Retry and refresh options

### Validation Errors (Requirement 20.1)

Field-specific validation errors from API:

```javascript
const fieldErrors = getFieldErrors(error);
// { email: "Email adresa nije ispravna", password: "Lozinka prekratka" }

// Display in form
<Input
  name="email"
  error={fieldErrors.email}
/>
```

### Authentication Errors

Handled automatically by API interceptor:
- Clears auth token
- Dispatches `auth:token-expired` event
- Redirects to login page

### Server Errors (Requirement 20.7)

Generic messages that don't expose internals:

```javascript
// Server returns 500 error
handleError(error);
// User sees: "Greška na poslužitelju"
// Technical details logged only in development
```

## Usage Patterns

### Pattern 1: Page-Level Error Handling

```javascript
import { useErrorHandler } from '../hooks/useErrorHandler';
import { ErrorState } from '../components/common';

const MyPage = () => {
  const { error, isNetworkError, handleError, clearError } = useErrorHandler({
    context: 'MyPage'
  });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      clearError();
      const result = await apiCall();
      setData(result);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div>
      {error && (
        <ErrorState
          error={error}
          onRetry={loadData}
          isNetworkError={isNetworkError}
        />
      )}
      {loading && <LoadingSkeleton />}
      {data && <DataDisplay data={data} />}
    </div>
  );
};
```

### Pattern 2: Form Submission Error Handling

```javascript
import { useErrorHandler } from '../hooks/useErrorHandler';
import { FormFieldError } from '../components/common';

const MyForm = () => {
  const { 
    fieldErrors, 
    handleError, 
    clearError, 
    getFieldError 
  } = useErrorHandler({ showNotification: false });

  const onSubmit = async (formData) => {
    try {
      clearError();
      await submitData(formData);
      showSuccess('Podaci spremljeni');
    } catch (err) {
      handleError(err);
      // Field errors automatically extracted and stored
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div>
        <Input name="email" />
        <FormFieldError error={getFieldError('email')} fieldName="email" />
      </div>
      
      <div>
        <Input name="password" />
        <FormFieldError error={getFieldError('password')} fieldName="password" />
      </div>

      <Button type="submit">Spremi</Button>
    </form>
  );
};
```

### Pattern 3: Using useApiCall Hook

```javascript
import { useApiCall } from '../hooks/useApiCall';

const MyComponent = () => {
  const { 
    data, 
    loading, 
    error, 
    execute 
  } = useApiCall(getUsers, {
    showSuccessNotification: false,
    showErrorNotification: true,
  });

  useEffect(() => {
    execute();
  }, []);

  if (loading) return <LoadingSkeleton />;
  if (error) return <ErrorState error={error} onRetry={execute} />;
  
  return <UserList users={data} />;
};
```

### Pattern 4: Inline Error Display

```javascript
const MyComponent = () => {
  const [error, setError] = useState(null);

  const handleAction = async () => {
    try {
      await apiCall();
      showSuccess('Uspjeh');
    } catch (err) {
      const errorMessage = handleApiError(err, 'MyComponent.handleAction', t);
      setError(errorMessage);
    }
  };

  return (
    <div>
      {error && (
        <div className="bg-red-900/20 border border-red-700 rounded p-4 text-red-400">
          {error}
        </div>
      )}
      <Button onClick={handleAction}>Action</Button>
    </div>
  );
};
```

## API Interceptor

The Axios instance automatically handles:

1. **Token Injection** - Adds JWT to all requests
2. **Token Expiry** - Detects 401 and clears auth state
3. **Global Errors** - Provides consistent error structure

```javascript
// src/services/api.js
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth and dispatch event
      localStorage.removeItem('authToken');
      window.dispatchEvent(new CustomEvent('auth:token-expired'));
    }
    return Promise.reject(error);
  }
);
```

## Error Messages (Croatian)

All error messages are in Croatian (`src/locales/hr.json`):

```json
{
  "errors": {
    "generic": "Došlo je do greške",
    "network": "Greška u mreži. Provjerite vezu.",
    "server": "Greška na poslužitelju",
    "notFound": "Traženi resurs nije pronađen",
    "unauthorized": "Niste autorizirani za ovu akciju",
    "forbidden": "Pristup zabranjen",
    "badRequest": "Neispravan zahtjev",
    "timeout": "Zahtjev je istekao",
    "conflict": "Konflikt podataka",
    "tooManyRequests": "Previše zahtjeva. Pokušajte kasnije.",
    "serviceUnavailable": "Usluga trenutno nije dostupna",
    "connectionLost": "Izgubljena veza",
    "tryAgain": "Pokušajte ponovno"
  }
}
```

## Requirements Satisfaction

### Requirement 20.1: Field-Specific Validation Errors
✅ `getFieldErrors()` extracts field errors  
✅ `FormFieldError` component displays them  
✅ `useErrorHandler` manages field error state  

### Requirement 20.2: Network Error Handling
✅ `isNetworkError()` detects network errors  
✅ Special UI styling for network errors  
✅ Croatian error message: "Greška u mreži. Provjerite vezu."  

### Requirement 20.5: Consistent Error Display
✅ `ErrorState` component provides consistent UI  
✅ Allows users to dismiss errors  
✅ Never exposes stack traces or technical details  

### Requirement 20.6: Server Error Handling
✅ Generic error messages for 5xx errors  
✅ Distinguishes 4xx client errors from 5xx server errors  
✅ Logs details in development, hides from users  

### Requirement 20.7: No Technical Details Exposure
✅ All user-facing messages are user-friendly  
✅ Technical details only in development console  
✅ Stack traces never shown to users  
✅ Error codes mapped to Croatian messages  

## Testing

### Manual Testing Checklist

- [ ] Network error when offline
- [ ] 401 error redirects to login
- [ ] 403 error shows "Pristup zabranjen"
- [ ] 404 error shows "Nije pronađeno"
- [ ] 500 error shows generic server error
- [ ] Validation errors display on correct fields
- [ ] Retry button works on ErrorState
- [ ] ErrorBoundary catches React errors
- [ ] All errors display in Croatian
- [ ] No stack traces visible to users

### Example Test

```javascript
// Test network error handling
it('displays network error message', async () => {
  // Mock network error
  global.fetch = jest.fn(() => Promise.reject(new Error('Network error')));

  const { findByText } = render(<MyComponent />);
  
  const errorMessage = await findByText('Greška u mreži. Provjerite vezu.');
  expect(errorMessage).toBeInTheDocument();
});
```

## Best Practices

1. **Always use centralized error handling** - Don't extract error messages manually
2. **Clear errors when appropriate** - Call `clearError()` before new operations
3. **Provide retry functionality** - Pass `onRetry` to ErrorState when possible
4. **Use field errors for forms** - Display validation errors next to fields
5. **Never expose technical details** - Use `handleApiError()` for user messages
6. **Log contextually** - Pass context string to identify error source
7. **Test error states** - Manually test network, validation, and server errors

## Migration Guide

To update existing code to use the new error handling:

### Before
```javascript
try {
  const data = await apiCall();
} catch (err) {
  setError(err.response?.data?.message || 'Greška');
  console.error('Error:', err);
}
```

### After
```javascript
try {
  const data = await apiCall();
} catch (err) {
  handleError(err);  // Uses centralized handler
}
```

## Summary

The error handling system provides:
- ✅ Consistent error display across the application
- ✅ User-friendly Croatian error messages
- ✅ Field-specific validation errors
- ✅ Network error detection and handling
- ✅ No exposure of technical details
- ✅ Retry functionality
- ✅ React error boundaries
- ✅ Centralized error processing
