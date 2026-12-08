# FlowOps Platform - Demo Rehearsal Checklist

**Date:** ${new Date().toLocaleDateString('hr-HR')}  
**Status:** In Progress  
**Purpose:** Verify all features work correctly for 25-minute demonstration

---

## Pre-Demo Setup

### 1. Environment Check
- [ ] Backend server running on `http://localhost:3000`
- [ ] Frontend application running on `http://localhost:5173`
- [ ] Database connection verified
- [ ] Seed data loaded successfully

### 2. Demo Accounts Verified
- [ ] Administrator: `admin@flowops.hr` / `FlowOps2024!`
- [ ] Tehničar: `tehnicar@flowops.hr` / `FlowOps2024!`
- [ ] Registrirani Korisnik: `ivan.novak@flowops.hr` / `FlowOps2024!`
- [ ] Registrirani Korisnik: `petra.babic@flowops.hr` / `FlowOps2024!`
- [ ] Registrirani Korisnik: `josip.maric@flowops.hr` / `FlowOps2024!`

---

## Part 1: Public Interface & Registration (Target: 4 minutes)

### Landing Page ⏱️ 1 min
- [ ] Landing page loads successfully
- [ ] Croatian language displayed correctly
- [ ] Navigation bar visible with correct menu items
- [ ] Design theme (dark navy/charcoal with blue accents) renders correctly

### Public Announcements ⏱️ 1 min
- [ ] Navigate to "Objave" page
- [ ] 5 published announcements visible
- [ ] Announcements in reverse chronological order
- [ ] Category badges display correctly
- [ ] Croatian date formatting (dd.MM.yyyy)
- [ ] Can open and view full announcement content

### User Registration ⏱️ 1.5 min
- [ ] Navigate to "Registracija"
- [ ] Registration form displays
- [ ] Test weak password → Croatian error message shown
- [ ] Test mismatched passwords → Validation error shown
- [ ] Successfully create test account (`demo@flowops.hr`)
- [ ] Auto-login after registration
- [ ] Redirected to dashboard
- [ ] Role "Registrirani korisnik" displayed in header

### Dashboard Overview ⏱️ 1.5 min
- [ ] Dashboard loads within 2 seconds
- [ ] Navigation sidebar visible
- [ ] "Moji tiketi" statistics card shown
- [ ] "Nedavne objave" widget populated
- [ ] "Status vanjskih servisa" card displays GitHub Status
- [ ] User profile section shows correct name and role

**Part 1 Timing:** _____ minutes (Target: 4 minutes)

---

## Part 2: Ticket Management (Target: 6 minutes)

### Create New Ticket ⏱️ 2 min
- [ ] Navigate to "Moji tiketi"
- [ ] Click "Novi tiket" button
- [ ] Ticket form displays correctly
- [ ] Fill form: Title, Description, Priority
- [ ] Asset dropdown visible (if applicable)
- [ ] Submit ticket successfully
- [ ] Redirect to ticket detail page
- [ ] Status automatically set to "Nova"
- [ ] Creator and timestamp recorded correctly

### View and Filter Tickets ⏱️ 1.5 min
- [ ] Return to ticket list
- [ ] Filter by status works correctly
- [ ] Filter by priority works correctly
- [ ] Date range picker functions
- [ ] Search by title/description works
- [ ] Clear filters resets view
- [ ] Sorting by date works
- [ ] Pagination visible (if applicable)

### Technician Workflow ⏱️ 2.5 min
- [ ] Logout from current account
- [ ] Login as Tehničar (`tehnicar@flowops.hr`)
- [ ] Role "Tehničar" displayed correctly
- [ ] Navigate to "Tiketi" (all tickets visible, not just own)
- [ ] Find and open previously created ticket
- [ ] Assign ticket to self (or click "Preuzmi tiket")
- [ ] Status changes to "U radu"
- [ ] Add comment to ticket
- [ ] Comment appears with timestamp and author
- [ ] Change status to "Riješena"
- [ ] View ticket history panel
- [ ] All changes logged with timestamps

**Part 2 Timing:** _____ minutes (Target: 6 minutes)

---

## Part 3: Announcement CMS (Target: 5 minutes)

### Create Category ⏱️ 1 min
- [ ] Navigate to "Objave"
- [ ] Click "Upravljaj kategorijama"
- [ ] Click "Nova kategorija"
- [ ] Create category: Name "Test Kategorija", Color selection
- [ ] Save successfully
- [ ] Category appears in list with colored badge

### Create and Publish Announcement ⏱️ 2.5 min
- [ ] Click "Nova objava"
- [ ] Fill form: Title, Category, Content
- [ ] Content editor allows formatting (if rich text enabled)
- [ ] Optional: Test image upload
- [ ] Click "Spremi kao skicu"
- [ ] Status shows "Nije objavljeno"
- [ ] Click "Objavi" button
- [ ] Status changes to "Objavljeno"
- [ ] Published timestamp recorded

### View as Public ⏱️ 1.5 min
- [ ] Logout from technician account
- [ ] Navigate to public "Objave" page (no login)
- [ ] New announcement visible at top
- [ ] Category badge correct color
- [ ] Croatian date format correct
- [ ] Author name displayed
- [ ] Click to view full content
- [ ] All formatting preserved

**Part 3 Timing:** _____ minutes (Target: 5 minutes)

---

## Part 4: Workflow Automation (Target: 5 minutes)

### Login as Administrator ⏱️ 0.5 min
- [ ] Login as Administrator (`admin@flowops.hr`)
- [ ] Role "Administrator" displayed
- [ ] Additional admin menu items visible:
  - [ ] Korisnici
  - [ ] Workflow pravila
  - [ ] Audit log

### View Existing Workflows ⏱️ 1 min
- [ ] Navigate to "Workflow pravila"
- [ ] 3 workflow rules visible from seed data
- [ ] Each rule shows: Name, Description, Trigger type, Enabled status
- [ ] Last execution timestamp visible
- [ ] Enable/disable toggle functional

### Create New Workflow ⏱️ 2.5 min
- [ ] Click "Novo pravilo"
- [ ] Fill basic info: Name, Description
- [ ] Select trigger type "Vremenski raspored"
- [ ] Configure cron expression
- [ ] Add condition(s) if applicable
- [ ] Add action "Pošalji obavijest"
- [ ] Configure notification template
- [ ] Optionally add second action
- [ ] Save workflow rule
- [ ] Success notification shown

### Test Workflow ⏱️ 1 min
- [ ] Find newly created workflow in list
- [ ] Click "Test" button
- [ ] Test execution modal/panel opens
- [ ] Dry-run results displayed
- [ ] Shows what would happen without executing
- [ ] Execution log visible
- [ ] Close test panel

**Part 4 Timing:** _____ minutes (Target: 5 minutes)

---

## Part 5: IT Asset Management (Target: 2.5 minutes)

### View Asset Inventory ⏱️ 1 min
- [ ] Navigate to "Oprema"
- [ ] Asset list displays
- [ ] 8 assets visible from seed data
- [ ] Columns: Name, Type, Status, Location, Serial Number
- [ ] Status badges color-coded
- [ ] Multiple asset types visible (Hardware, Software, Network)

### Create New Asset ⏱️ 1 min
- [ ] Click "Nova oprema"
- [ ] Fill asset form with all fields
- [ ] Save successfully
- [ ] New asset appears in inventory

### Link Asset to Ticket ⏱️ 0.5 min
- [ ] Navigate to "Tiketi"
- [ ] Open a ticket or create new one
- [ ] "Povezana oprema" dropdown visible
- [ ] Select newly created asset
- [ ] Save ticket
- [ ] Asset information displayed in ticket detail

**Part 5 Timing:** _____ minutes (Target: 2.5 minutes)

---

## Part 6: User & System Administration (Target: 3 minutes)

### User Management ⏱️ 1.5 min
- [ ] Navigate to "Korisnici"
- [ ] User list displays all accounts
- [ ] Columns: Email, Name, Role, Status, Registration date
- [ ] Filter by role works
- [ ] Filter by status works
- [ ] Click to edit a user
- [ ] Change user role
- [ ] Save changes
- [ ] Success notification shown

### Audit Log Review ⏱️ 1.5 min
- [ ] Navigate to "Audit log"
- [ ] Audit entries display in table
- [ ] Columns: Time, User, Action, Resource, Details, IP
- [ ] Croatian timestamps correct
- [ ] Recent actions visible (role change, logins, ticket operations)
- [ ] Filter by date range works
- [ ] Filter by user works
- [ ] Filter by action type works
- [ ] Click entry to view full details

**Part 6 Timing:** _____ minutes (Target: 3 minutes)

---

## Part 7: Dashboard & External Services (Target: 2 minutes)

### Real-Time Statistics ⏱️ 1 min
- [ ] Navigate to "Nadzorna ploča"
- [ ] Statistics cards populated correctly
- [ ] Ticket counts by status accurate
- [ ] Recent activity timeline shown
- [ ] User statistics visible (admin only)
- [ ] Dashboard loads within 2 seconds

### External Service Integration ⏱️ 1 min
- [ ] "Status vanjskih servisa" card visible
- [ ] GitHub Status displayed
- [ ] Status indicator color correct (green/yellow/red)
- [ ] Last checked timestamp in Croatian format
- [ ] Status description shown
- [ ] If multiple services, all visible

**Part 7 Timing:** _____ minutes (Target: 2 minutes)

---

## Part 8: Responsive Design (Target: 1.5 minutes)

### Mobile Responsiveness ⏱️ 1 min
- [ ] Resize browser to mobile width (375px) OR use DevTools device emulation
- [ ] Navigation collapses to hamburger menu
- [ ] Sidebar becomes slide-out drawer
- [ ] Tables/cards adapt to mobile layout
- [ ] Forms stack vertically
- [ ] Buttons are touch-friendly
- [ ] No horizontal scrolling
- [ ] Test navigation through sections in mobile view

### Accessibility ⏱️ 0.5 min
- [ ] Tab through interface with keyboard
- [ ] Focus indicators visible
- [ ] Croatian language attribute in HTML
- [ ] Contrast ratios sufficient for readability

**Part 8 Timing:** _____ minutes (Target: 1.5 minutes)

---

## Overall Timing Summary

| Section | Target Time | Actual Time | Status |
|---------|-------------|-------------|--------|
| Part 1: Public Interface & Registration | 4 min | _____ | ⬜ |
| Part 2: Ticket Management | 6 min | _____ | ⬜ |
| Part 3: Announcement CMS | 5 min | _____ | ⬜ |
| Part 4: Workflow Automation | 5 min | _____ | ⬜ |
| Part 5: Asset Management | 2.5 min | _____ | ⬜ |
| Part 6: User Administration | 3 min | _____ | ⬜ |
| Part 7: Dashboard & Services | 2 min | _____ | ⬜ |
| Part 8: Responsive Design | 1.5 min | _____ | ⬜ |
| **Total** | **25 min** | **_____** | ⬜ |

---

## Issues Found During Rehearsal

### Critical Issues (Must Fix Before Demo)
1. 

### Minor Issues (Nice to Fix)
1. 

### Known Limitations (Document/Explain)
1. 

---

## Demo Preparation Notes

### Browser Setup
- [ ] Clear browser cache
- [ ] Set zoom level to 125-150% for audience visibility
- [ ] Disable browser notifications
- [ ] Close unnecessary tabs

### Backup Plans
- [ ] Backup browser tab with key screens pre-loaded
- [ ] Printed account credentials available
- [ ] Demo workflow guide printed/accessible
- [ ] Screenshot backup of key features

### Presentation Tips Verified
- [ ] Demo flow practiced at least twice
- [ ] Timing adjustments noted
- [ ] Transition points smooth
- [ ] Q&A preparation reviewed

---

## Final Sign-Off

**Rehearsal Completed:** ☐ Yes ☐ No  
**Ready for Demo:** ☐ Yes ☐ No  
**Notes:**

---

## Post-Demo Actions

- [ ] Collect feedback from demo
- [ ] Document any questions asked
- [ ] Note any features that sparked particular interest
- [ ] Record suggestions for improvements
- [ ] Update demo workflow guide based on experience
