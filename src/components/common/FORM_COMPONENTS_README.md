# Reusable Form Components

This document describes the reusable form components built for the FlowOps Platform.

**Requirements:** 12.6, 15.2  
**Task:** 27.1 Build reusable form components

## Components Overview

All form components are designed to be:
- **Reusable**: Can be used throughout the application
- **Accessible**: Follow WCAG 2.1 AA standards with proper ARIA attributes
- **Validated**: Support error display with validation messages
- **Localized**: Support Croatian labels and messages
- **Consistent**: Share the same design system and styling
- **Responsive**: Work on all screen sizes

## Button Component

A versatile button component with multiple variants and states.

### Variants

- **primary**: Blue background, white text (default)
- **secondary**: Gray background, white text
- **outline**: Transparent background with border
- **danger**: Red background, white text
- **success**: Green background, white text

### Sizes

- **small**: Compact padding (px-3 py-1.5)
- **medium**: Standard padding (px-4 py-2) - default
- **large**: Large padding (px-6 py-3)

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| children | node | required | Button content |
| variant | string | 'primary' | Button style variant |
| size | string | 'medium' | Button size |
| disabled | boolean | false | Disable button |
| loading | boolean | false | Show loading spinner |
| type | string | 'button' | HTML button type |
| onClick | function | - | Click handler |
| className | string | '' | Additional CSS classes |

### Usage Example

```jsx
import { Button } from '@/components/common';

// Primary button
<Button variant="primary" onClick={handleSave}>
  Spremi
</Button>

// Secondary button
<Button variant="secondary" onClick={handleCancel}>
  Otkaži
</Button>

// Outline button
<Button variant="outline" size="small">
  Detalji
</Button>

// Loading state
<Button variant="primary" loading>
  Učitavanje...
</Button>

// Disabled state
<Button variant="primary" disabled>
  Onemogućeno
</Button>
```

## Input Component

A text input field with label, validation, and error display.

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| label | string | - | Input label text |
| name | string | required | Input name attribute |
| type | string | 'text' | HTML input type |
| placeholder | string | - | Placeholder text |
| error | string | - | Error message to display |
| disabled | boolean | false | Disable input |
| required | boolean | false | Show required indicator |
| className | string | '' | Additional CSS classes |
| ref | ref | - | Forward ref support |

### Supported Input Types

- text
- email
- password
- number
- tel
- url
- date
- time

### Usage Example

```jsx
import { Input } from '@/components/common';

// Basic input
<Input
  label="Ime i prezime"
  name="fullName"
  placeholder="Unesite ime i prezime"
/>

// Email input with validation
<Input
  label="Email adresa"
  name="email"
  type="email"
  placeholder="ime@primjer.com"
  error={errors.email}
  required
/>

// Password input
<Input
  label="Lozinka"
  name="password"
  type="password"
  required
/>

// With React Hook Form
<Input
  label="Korisničko ime"
  {...register('username')}
  error={errors.username?.message}
/>
```

## Select Component

A dropdown select field with options, validation, and error display.

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| label | string | - | Select label text |
| name | string | required | Select name attribute |
| options | array | [] | Array of option objects |
| placeholder | string | - | Placeholder option text |
| error | string | - | Error message to display |
| disabled | boolean | false | Disable select |
| required | boolean | false | Show required indicator |
| className | string | '' | Additional CSS classes |
| ref | ref | - | Forward ref support |

### Option Format

Each option in the `options` array should be an object with:
```javascript
{
  value: string,  // Option value
  label: string   // Display text
}
```

### Usage Example

```jsx
import { Select } from '@/components/common';

const statusOptions = [
  { value: 'nova', label: 'Nova' },
  { value: 'u_radu', label: 'U radu' },
  { value: 'rijesena', label: 'Riješena' },
  { value: 'zatvorena', label: 'Zatvorena' },
];

// Basic select
<Select
  label="Status"
  name="status"
  options={statusOptions}
  placeholder="Odaberi status"
/>

// With validation
<Select
  label="Kategorija"
  name="category"
  options={categoryOptions}
  placeholder="Odaberi kategoriju"
  error={errors.category}
  required
/>

// With React Hook Form
<Select
  label="Prioritet"
  {...register('priority')}
  options={priorityOptions}
  error={errors.priority?.message}
/>
```

## Textarea Component

A multi-line text input field with validation and error display.

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| label | string | - | Textarea label text |
| name | string | required | Textarea name attribute |
| placeholder | string | - | Placeholder text |
| error | string | - | Error message to display |
| disabled | boolean | false | Disable textarea |
| required | boolean | false | Show required indicator |
| rows | number | 4 | Number of visible rows |
| className | string | '' | Additional CSS classes |
| ref | ref | - | Forward ref support |

### Usage Example

```jsx
import { Textarea } from '@/components/common';

// Basic textarea
<Textarea
  label="Opis"
  name="description"
  placeholder="Unesite opis..."
  rows={5}
/>

// With validation
<Textarea
  label="Komentar"
  name="comment"
  placeholder="Unesite komentar..."
  error={errors.comment}
  required
/>

// With React Hook Form
<Textarea
  label="Napomena"
  {...register('notes')}
  rows={6}
  error={errors.notes?.message}
/>
```

## Styling and Theming

All form components use Tailwind CSS with the following design system:

### Colors
- **Background**: `bg-gray-800` (dark theme)
- **Border**: `border-gray-700`
- **Text**: `text-gray-100`
- **Placeholder**: `text-gray-500`
- **Focus**: `focus:ring-blue-500`
- **Error**: `border-red-500`, `text-red-500`

### Focus States
All components have visible focus states for keyboard navigation:
- 2px ring in blue (#3B82F6)
- Smooth transition animations

### Error States
When an error is present:
- Border color changes to red
- Error message displayed below field
- `aria-invalid` and `aria-describedby` for accessibility

## Accessibility Features

All form components follow WCAG 2.1 AA standards:

1. **Proper Labels**: All inputs have associated labels
2. **ARIA Attributes**: 
   - `aria-invalid` for error states
   - `aria-describedby` for error messages
   - `role="alert"` for error text
3. **Keyboard Navigation**: All components are fully keyboard accessible
4. **Required Indicators**: Visual asterisk (*) for required fields
5. **Focus Indicators**: Clear focus states for keyboard users
6. **Color Contrast**: Text meets WCAG AA contrast ratios

## Form Validation Integration

These components work seamlessly with form validation libraries:

### React Hook Form Example

```jsx
import { useForm } from 'react-hook-form';
import { Input, Select, Textarea, Button } from '@/components/common';

function TicketForm() {
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = (data) => {
    console.log(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Input
        label="Naslov"
        {...register('title', { required: 'Naslov je obavezan' })}
        error={errors.title?.message}
        required
      />

      <Select
        label="Prioritet"
        {...register('priority', { required: 'Prioritet je obavezan' })}
        options={priorityOptions}
        error={errors.priority?.message}
        required
      />

      <Textarea
        label="Opis"
        {...register('description', { required: 'Opis je obavezan' })}
        error={errors.description?.message}
        required
      />

      <Button type="submit" variant="primary">
        Pošalji
      </Button>
    </form>
  );
}
```

### Zod Schema Validation Example

```jsx
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

const schema = z.object({
  email: z.string().email('Email nije validan'),
  password: z.string().min(8, 'Lozinka mora imati najmanje 8 znakova'),
  category: z.string().min(1, 'Kategorija je obavezna'),
});

function LoginForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema)
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Input
        label="Email"
        type="email"
        {...register('email')}
        error={errors.email?.message}
      />
      {/* ... */}
    </form>
  );
}
```

## Testing

All components have comprehensive test coverage:

- **Button.test.jsx**: 6 tests
- **Input.test.jsx**: 8 tests
- **Select.test.jsx**: 9 tests
- **Textarea.test.jsx**: 10 tests

Run tests with:
```bash
npm test -- src/components/common
```

## Croatian Localization

All components support Croatian labels and messages:

```jsx
// Croatian labels
<Input label="Korisničko ime" />
<Select label="Kategorija" />
<Textarea label="Opis problema" />
<Button>Spremi</Button>

// Croatian error messages
<Input
  label="Email"
  error="Email je obavezan"
/>

<Select
  label="Status"
  error="Status je obavezan"
/>

<Textarea
  label="Komentar"
  error="Komentar je obavezan"
/>
```

## Examples

See `FormComponentsExample.jsx` for a comprehensive demonstration of all form components working together with Croatian labels and validation.

## Export

All components are exported from the common components index:

```jsx
import {
  Button,
  Input,
  Select,
  Textarea
} from '@/components/common';
```

Or import individually:

```jsx
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import Textarea from '@/components/common/Textarea';
```
