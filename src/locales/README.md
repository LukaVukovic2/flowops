# Croatian Localization (hr.json)

This directory contains the Croatian translation file for the FlowOps platform.

## File Structure

The `hr.json` file contains Croatian translations organized into the following sections:

### Main Sections

1. **common** - Common UI terms used throughout the application
   - Action buttons (save, cancel, delete, edit, create)
   - Search and filter controls
   - Status indicators (loading, error, success)
   - Pagination controls
   - Date and time labels

2. **auth** - Authentication and authorization
   - Login/logout/register labels
   - Form field labels (email, password)
   - Success and error messages
   - Profile and settings

3. **navigation** - Main navigation menu items
   - Dashboard, Tickets, Announcements
   - Assets, Workflows, Users
   - Admin sections

4. **tickets** - Ticket management system
   - Ticket CRUD operations
   - Status labels (Nova, U radu, Na čekanju, Riješena, Zatvorena)
   - Priority labels (Niska, Srednja, Visoka, Hitna)
   - Comments and history
   - Filter options

5. **announcements** - Announcement CMS
   - Announcement CRUD operations
   - Publishing controls
   - Category management
   - Draft/Published states

6. **assets** - IT Asset management
   - Asset CRUD operations
   - Asset types (Hardware, Software, Network, Peripheral)
   - Asset statuses (Active, Inactive, Maintenance, Retired)
   - Asset details (serial number, location, warranty)

7. **workflows** - Workflow automation
   - Workflow rule management
   - Trigger types (ticket_created, ticket_status_changed, time_scheduled, external_status_changed)
   - Action types (send_notification, update_ticket_status, assign_technician, create_announcement)
   - Execution history

8. **users** - User management
   - User CRUD operations
   - User roles (Posjetitelj, Registrirani korisnik, Tehničar, Administrator)
   - Account status management
   - Password reset

9. **dashboard** - Dashboard and statistics
   - Welcome messages
   - Statistics labels
   - Recent activity
   - Quick actions

10. **validation** - Form validation messages
    - Required field messages
    - Format validation (email, date, URL)
    - Password requirements
    - Length constraints

11. **errors** - Error messages
    - Network errors
    - Server errors
    - HTTP status code messages
    - Operation failures

12. **success** - Success messages
    - CRUD operation confirmations
    - Upload/download confirmations
    - Status change confirmations

13. **confirmations** - Confirmation dialogs
    - Delete confirmations
    - Cancel confirmations
    - Logout confirmations

14. **notifications** - System notifications
    - Ticket notifications
    - Announcement notifications
    - Workflow execution notifications

15. **dates** - Date and time labels
    - Relative time (today, yesterday, tomorrow)
    - Time periods (this week, last month)
    - Date range selectors

16. **external** - External service integration
    - Service status labels
    - Operational states

17. **audit** - Audit logging
    - Activity log labels
    - Action types
    - Filter options

## Usage

The translation file is designed to be used with a custom i18n hook or context provider. Translations can be accessed using nested keys:

```javascript
// Example usage with useTranslation hook
const { t } = useTranslation();

// Accessing nested keys
t('common.save')              // "Spremi"
t('auth.login')               // "Prijava"
t('tickets.statuses.nova')    // "Nova"
t('validation.required')      // "Ovo polje je obavezno"
```

## Requirements Coverage

This translation file satisfies the following requirements:

- **12.1** - All UI text in Croatian
- **12.4** - Validation error messages in Croatian
- **12.5** - Success notifications in Croatian
- **12.6** - Croatian labels for form fields
- **12.7** - Croatian text for buttons and navigation
- **12.8** - Croatian validation errors

## Translation Guidelines

When adding new translations:

1. **Maintain Structure** - Add new keys to the appropriate section
2. **Use Proper Croatian** - Use correct Croatian grammar and diacritics (č, ć, š, ž, đ)
3. **Be Consistent** - Use consistent terminology across similar features
4. **Keep It Natural** - Write translations that sound natural to native Croatian speakers
5. **Test Coverage** - Update the test file when adding new sections

## Testing

The translation file is validated by unit tests in `hr.test.js` which verify:

- File structure and required sections
- Presence of required translation keys
- No empty strings
- Minimum number of translations (200+)
- Croatian language usage

Run tests with:
```bash
npm test -- src/locales/hr.test.js
```

## Statistics

- **Total sections:** 17
- **Total translation keys:** 400+
- **Coverage:** All major features (auth, tickets, announcements, assets, workflows, users)
- **Test coverage:** 33 test cases validating structure and content

## Maintenance

When adding new features:

1. Add translations to the appropriate section in `hr.json`
2. Update tests in `hr.test.js` if adding new sections
3. Update this README if the structure changes
4. Ensure all translations are in Croatian with proper diacritics

## Related Files

- `hr.json` - Main translation file
- `hr.test.js` - Unit tests for translation file
- `../utils/dateFormatter.js` - Croatian date/time formatting utilities
- `../context/TranslationContext.jsx` - Translation context provider (to be implemented)
- `../hooks/useTranslation.js` - Translation hook (to be implemented)
