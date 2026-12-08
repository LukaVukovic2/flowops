# Manual End-to-End Testing Checklist - FlowOps Platform

**Task:** 40.1 End-to-end testing  
**Purpose:** Validate complete user workflows and system integration  
**Requirements:** 13.1-13.10, 19.7

## Prerequisites

Before starting manual E2E testing:

- [ ] Backend server running (`cd backend && npm start`)
- [ ] Frontend development server running (`npm run dev`)
- [ ] Database migrations applied
- [ ] Seed data loaded (optional but recommended)
- [ ] Test browsers/devices available:
  - [ ] Desktop browser (Chrome/Firefox)
  - [ ] Mobile device or browser DevTools (375px width)
  - [ ] Tablet or browser DevTools (768px width)

## Test Scenarios

### Scenario 1: Complete User Registration and Login Flow

**Objective:** Validate user authentication from registration through login

#### Test Steps:

1. **User Registration**
   - [ ] Navigate to `http://localhost:5173/register` (or configured port)
   - [ ] Observe page renders with Croatian labels
   - [ ] Fill registration form:
     - Email: `test.korisnik.{timestamp}@example.com`
     - Password: `TestLozinka123!`
     - First Name: `Ivan`
     - Last Name: `Testni`
   - [ ] Click "Registriraj se" button
   - [ ] **Verify:** Success notification appears in Croatian
   - [ ] **Verify:** Redirected to dashboard
   - [ ] **Verify:** User menu shows "Ivan Testni"

2. **Logout**
   - [ ] Click user menu
   - [ ] Click "Odjava" button
   - [ ] **Verify:** Redirected to login page
   - [ ] **Verify:** Cannot access `/dashboard` without authentication

3. **Login with Valid Credentials**
   - [ ] Navigate to `http://localhost:5173/login`
   - [ ] Enter email and password from registration
   - [ ] Click "Prijavi se" button
   - [ ] **Verify:** Login successful
   - [ ] **Verify:** Dashboard loads within 2 seconds
   - [ ] **Verify:** Welcome message displays in Croatian

4. **Login with Invalid Credentials**
   - [ ] Logout again
   - [ ] Attempt login with wrong password
   - [ ] **Verify:** Error message in Croatian: "Neispravni kredencijali"
   - [ ] **Verify:** User remains on login page

5. **Password Validation**
   - [ ] Navigate to registration page
   - [ ] Try password: `123` (too weak)
   - [ ] **Verify:** Validation error in Croatian about password requirements
   - [ ] Try password: `TestLozinka123!` (valid)
   - [ ] **Verify:** Validation passes

**Expected Results:**
- ✅ Registration creates account with role "Registrirani_Korisnik"
- ✅ JWT token generated and stored in localStorage
- ✅ Login succeeds with correct credentials
- ✅ Login fails with wrong credentials showing Croatian error
- ✅ Password validation enforces complexity
- ✅ All UI text displays in Croatian

---

### Scenario 2: Ticket Creation, Assignment, and Status Change Workflow

**Objective:** Validate complete ticket lifecycle from creation to resolution

#### Test Steps:

1. **Create Ticket as Registrirani_Korisnik**
   - [ ] Login as test user created in Scenario 1
   - [ ] Navigate to "Tiketi" in sidebar
   - [ ] Click "Novi tiket" button
   - [ ] Fill form:
     - Title: `Printer ne radi u uredu 301`
     - Description: `Pisač HP LaserJet ne reagira. Molim provjeru mrežne konekcije.`
     - Priority: `Visoka`
   - [ ] Click "Pošalji" button
   - [ ] **Verify:** Success notification appears
   - [ ] **Verify:** Redirected to ticket detail page
   - [ ] **Verify:** Ticket status shows "Nova"
   - [ ] **Verify:** Created timestamp in Croatian format (dd.MM.yyyy HH:mm)

2. **View Own Tickets**
   - [ ] Navigate to tickets list
   - [ ] **Verify:** Created ticket appears in list
   - [ ] **Verify:** Status badge shows "Nova" in appropriate color
   - [ ] **Verify:** Only own tickets visible (not other users' tickets)

3. **Add Comment to Ticket**
   - [ ] Click on created ticket
   - [ ] Scroll to comments section
   - [ ] Enter comment: `Dodatna informacija: pisač pokazuje crveno svjetlo.`
   - [ ] Click "Dodaj komentar" button
   - [ ] **Verify:** Comment appears immediately
   - [ ] **Verify:** Comment shows author name "Ivan Testni"
   - [ ] **Verify:** Comment timestamp in Croatian format

4. **Attempt to Modify Another User's Ticket**
   - [ ] Note current ticket ID
   - [ ] Create another user account (repeat Scenario 1)
   - [ ] Login as second user
   - [ ] Try to navigate to first user's ticket (direct URL)
   - [ ] **Verify:** Access denied (403) or ticket not visible

5. **Change Ticket Status as Tehničar**
   - [ ] Login as Tehničar user (create if needed, role must be "Tehničar")
   - [ ] Navigate to tickets assigned to Tehničar or all tickets
   - [ ] Find the test ticket
   - [ ] Click "Promijeni status" button
   - [ ] Select status "U radu"
   - [ ] **Verify:** Status updates successfully
   - [ ] **Verify:** Status badge changes color
   - [ ] **Verify:** Success notification in Croatian

6. **View Ticket History**
   - [ ] In ticket detail view, locate history section
   - [ ] **Verify:** History entry shows status change from "Nova" to "U radu"
   - [ ] **Verify:** History shows Tehničar name who made change
   - [ ] **Verify:** Timestamp in Croatian format
   - [ ] **Verify:** Old and new values displayed clearly

7. **Filter Tickets by Status**
   - [ ] Navigate to tickets list
   - [ ] Click status filter dropdown
   - [ ] Select "U radu"
   - [ ] **Verify:** Only tickets with status "U radu" displayed
   - [ ] Select "Sve" (All)
   - [ ] **Verify:** All tickets displayed again

**Expected Results:**
- ✅ Ticket creation succeeds with correct defaults
- ✅ Status always starts as "Nova"
- ✅ Comments tracked with author and timestamp
- ✅ Registrirani_Korisnik can only view/modify own tickets
- ✅ Tehničar can modify assigned tickets
- ✅ All status changes recorded in history
- ✅ History shows who made changes and when
- ✅ Filtering works correctly
- ✅ All text and dates in Croatian

---

### Scenario 3: Announcement Creation and Publishing Workflow

**Objective:** Validate announcement CMS with role-based visibility

#### Test Steps:

1. **Attempt Announcement Creation as Registrirani_Korisnik**
   - [ ] Login as Registrirani_Korisnik
   - [ ] Try to navigate to `/announcements/new` (direct URL)
   - [ ] **Verify:** Access denied (403) or redirected
   - [ ] **Verify:** "Nove obavijesti" button not visible in UI

2. **Create Unpublished Announcement as Tehničar**
   - [ ] Login as Tehničar
   - [ ] Navigate to "Obavijesti" in sidebar
   - [ ] Click "Nova obavijest" button
   - [ ] Fill form:
     - Title: `Planirana održavanja poslužitelja`
     - Content: `U subotu 15.03. od 22:00 do 02:00 planirano je održavanje glavnog poslužitelja. Sustav neće biti dostupan tijekom tog perioda.`
     - Category: `Obavijesti` (or create new category)
     - Published: **UNCHECK** (leave unpublished)
   - [ ] Click "Spremi" button
   - [ ] **Verify:** Announcement saved successfully
   - [ ] **Verify:** "Objavljeno" status shows "Ne"

3. **Verify Unpublished Announcement Not Visible to Non-Tehničar**
   - [ ] Logout
   - [ ] Login as Registrirani_Korisnik
   - [ ] Navigate to announcements list
   - [ ] **Verify:** Unpublished announcement NOT visible in list
   - [ ] Try direct URL to announcement
   - [ ] **Verify:** Access denied or 404

4. **Publish Announcement**
   - [ ] Login as Tehničar
   - [ ] Navigate to announcements list or detail
   - [ ] Find unpublished announcement
   - [ ] Click "Objavi" button
   - [ ] **Verify:** Published_at timestamp set
   - [ ] **Verify:** Status changes to "Objavljeno: Da"
   - [ ] **Verify:** Success notification

5. **Verify Published Announcement Visible to All Users**
   - [ ] Logout
   - [ ] Login as Registrirani_Korisnik
   - [ ] Navigate to announcements
   - [ ] **Verify:** Published announcement NOW visible
   - [ ] Click on announcement
   - [ ] **Verify:** Full content displays correctly
   - [ ] **Verify:** Author name shows (Tehničar who created it)
   - [ ] **Verify:** Published date in Croatian format

6. **Test Announcement Ordering**
   - [ ] Create 2-3 more announcements with different dates
   - [ ] Navigate to announcements list
   - [ ] **Verify:** Announcements sorted by published_at DESC (newest first)
   - [ ] **Verify:** Most recent at top of list

7. **Filter Announcements by Category**
   - [ ] Ensure multiple announcement categories exist
   - [ ] Navigate to announcements list
   - [ ] Click category filter dropdown
   - [ ] Select specific category
   - [ ] **Verify:** Only announcements in that category displayed
   - [ ] **Verify:** Filter badge shows active filter

8. **Edit Announcement (Tehničar)**
   - [ ] Login as Tehničar (author of announcement)
   - [ ] Navigate to announcement detail
   - [ ] Click "Uredi" button
   - [ ] Modify title or content
   - [ ] Save changes
   - [ ] **Verify:** Changes saved successfully
   - [ ] **Verify:** Updated content displays correctly

9. **Delete Announcement (Soft Delete)**
   - [ ] As Tehničar or Administrator
   - [ ] Navigate to announcement detail
   - [ ] Click "Obriši" button
   - [ ] Confirm deletion in modal
   - [ ] **Verify:** Announcement no longer visible in list
   - [ ] **Verify:** Database record has deleted_at timestamp (check via API or database)

**Expected Results:**
- ✅ Non-Tehničar cannot create announcements
- ✅ Unpublished announcements hidden from non-Tehničar
- ✅ Published announcements visible to all users
- ✅ Announcements sorted by date descending
- ✅ Category filtering works correctly
- ✅ Tehničar can edit own announcements
- ✅ Soft delete preserves data with deleted_at timestamp
- ✅ All UI text in Croatian

---

### Scenario 4: Workflow Automation with Real Triggers

**Objective:** Validate workflow engine triggers and actions

**Note:** Requires Administrator role

#### Test Steps:

1. **Create Workflow Rule**
   - [ ] Login as Administrator
   - [ ] Navigate to "Radni tokovi" in sidebar
   - [ ] Click "Novi radni tok" button
   - [ ] Fill form:
     - Name: `Auto-dodijeli tehničara na nove tikete`
     - Description: `Automatski dodjeljuje najslabije opterećenog tehničara kada se tiket postavi na 'U radu'`
     - Trigger Type: `ticket_status_changed`
     - Trigger Config:
       ```json
       {
         "status_to": "U radu"
       }
       ```
     - Action Type: `assign_technician`
     - Action Config:
       ```json
       {
         "strategy": "least_loaded"
       }
       ```
     - Enabled: **CHECK**
   - [ ] Click "Spremi" button
   - [ ] **Verify:** Workflow created successfully
   - [ ] **Verify:** Appears in workflows list with "Omogućeno" status

2. **Test Workflow Execution**
   - [ ] Create new ticket as Registrirani_Korisnik
   - [ ] As Tehničar or Administrator, change ticket status to "U radu"
   - [ ] Wait up to 60 seconds
   - [ ] **Verify:** Ticket automatically assigned to a Tehničar
   - [ ] Navigate to workflow execution history
   - [ ] **Verify:** Execution logged with timestamp
   - [ ] **Verify:** Execution status shows "success"
   - [ ] **Verify:** Actions performed list shows technician assignment

3. **Test Workflow Toggle**
   - [ ] Navigate to workflows list
   - [ ] Find the workflow created in step 1
   - [ ] Click toggle to disable
   - [ ] **Verify:** Status changes to "Onemogućeno"
   - [ ] Create another test ticket
   - [ ] Change status to "U radu"
   - [ ] **Verify:** Ticket NOT automatically assigned (workflow disabled)

4. **Test Circular Dependency Prevention**
   - [ ] Create workflow A:
     - Trigger: `ticket_status_changed` from "Nova" to "U radu"
     - Action: Change status to "Na čekanju"
   - [ ] Attempt to create workflow B:
     - Trigger: `ticket_status_changed` from "Na čekanju" to "U radu"
     - Action: Change status to "Nova"
   - [ ] **Verify:** System detects circular dependency
   - [ ] **Verify:** Error message in Croatian explaining circular dependency

5. **Test Workflow Dry Run**
   - [ ] Navigate to workflow detail
   - [ ] Click "Testiraj" button
   - [ ] Provide test data (e.g., sample ticket)
   - [ ] **Verify:** Execution simulated without actual changes
   - [ ] **Verify:** Test results show what WOULD happen
   - [ ] **Verify:** No actual data modified

**Expected Results:**
- ✅ Workflow creation succeeds with valid config
- ✅ Trigger detected when condition met
- ✅ Actions execute within 60 seconds
- ✅ Execution logged with full details
- ✅ Workflow can be enabled/disabled
- ✅ Circular dependencies prevented
- ✅ Dry run allows testing without side effects
- ✅ All workflow management UI in Croatian

---

### Scenario 5: Mobile Responsive Layout Testing

**Objective:** Validate responsive design across device sizes

#### Test Steps:

**Part A: Mobile Device Testing (375x667 minimum)**

1. **Open on Mobile Device or Browser DevTools**
   - [ ] Open Chrome DevTools (F12)
   - [ ] Click device toolbar (Ctrl+Shift+M)
   - [ ] Select "iPhone SE" or set custom 375x667
   - [ ] Refresh page

2. **Test Navigation**
   - [ ] **Verify:** Hamburger menu icon visible (three horizontal lines)
   - [ ] **Verify:** Regular sidebar hidden
   - [ ] Click hamburger menu
   - [ ] **Verify:** Navigation menu slides in from left or expands
   - [ ] **Verify:** All navigation links accessible
   - [ ] Click outside menu
   - [ ] **Verify:** Menu closes

3. **Test Login Page**
   - [ ] Navigate to login page
   - [ ] **Verify:** Form fields stack vertically
   - [ ] **Verify:** Input fields width 100% of container
   - [ ] **Verify:** Submit button full width
   - [ ] **Verify:** Button height >= 44px (touch-friendly)
   - [ ] **Verify:** No horizontal scrolling

4. **Test Ticket Creation Form**
   - [ ] Login and navigate to new ticket form
   - [ ] **Verify:** All form fields stack vertically
   - [ ] **Verify:** Labels above inputs (not side-by-side)
   - [ ] **Verify:** Textarea expands full width
   - [ ] **Verify:** Dropdown select full width
   - [ ] **Verify:** Submit button full width and >= 44px tall

5. **Test Ticket List View**
   - [ ] Navigate to tickets list
   - [ ] **Verify:** Ticket cards stack vertically (one per row)
   - [ ] **Verify:** Card content readable without zooming
   - [ ] **Verify:** Status badges appropriately sized
   - [ ] **Verify:** Touch targets for links >= 44x44px

6. **Test Dashboard**
   - [ ] Navigate to dashboard
   - [ ] **Verify:** Statistics cards stack vertically
   - [ ] **Verify:** Charts/graphs scale to mobile width
   - [ ] **Verify:** Text remains readable
   - [ ] **Verify:** No content cut off

7. **Test Horizontal Scrolling**
   - [ ] Visit every page in application
   - [ ] **Verify:** NO horizontal scrollbar appears on any page
   - [ ] **Verify:** All content fits within 375px width

**Part B: Tablet Testing (768x1024)**

1. **Switch to Tablet View**
   - [ ] In DevTools, select "iPad Mini" or set custom 768x1024
   - [ ] Refresh page

2. **Test Layout Transition**
   - [ ] **Verify:** Regular sidebar visible (not hamburger menu)
   - [ ] **Verify:** Form fields may show 2 columns where appropriate
   - [ ] **Verify:** Ticket cards show 2 per row or single column
   - [ ] **Verify:** Dashboard uses available space efficiently

3. **Test Touch Interactions**
   - [ ] **Verify:** All buttons and links >= 44x44px
   - [ ] **Verify:** Spacing between touch targets adequate (8px minimum)

**Part C: Desktop Testing (1920x1080)**

1. **Switch to Desktop View**
   - [ ] Exit device mode or set custom 1920x1080
   - [ ] Refresh page

2. **Test Full Layout**
   - [ ] **Verify:** Sidebar visible on left
   - [ ] **Verify:** Main content area utilizes space well
   - [ ] **Verify:** Forms use appropriate max-width (not stretched full screen)
   - [ ] **Verify:** Ticket cards show 3-4 per row
   - [ ] **Verify:** Dashboard statistics in grid layout (2-4 columns)

3. **Test Breakpoint Transitions**
   - [ ] Slowly resize browser window from 1920px down to 375px
   - [ ] **Verify:** Layout transitions smoothly at each breakpoint
   - [ ] **Verify:** No sudden jumps or broken layouts
   - [ ] **Verify:** Content remains accessible at all widths

**Expected Results:**
- ✅ Mobile menu appears below 768px width
- ✅ Form fields stack vertically on mobile
- ✅ All touch targets >= 44x44 pixels
- ✅ No horizontal scrolling at any width
- ✅ Text readable without zooming
- ✅ Layout transitions smoothly at breakpoints
- ✅ Content accessible on all device sizes

---

### Scenario 6: Error Handling and User Feedback

**Objective:** Validate error messages and user feedback mechanisms

#### Test Steps:

1. **Network Error Handling**
   - [ ] Open DevTools Network tab
   - [ ] Enable "Offline" mode
   - [ ] Try to login
   - [ ] **Verify:** Error message in Croatian: "Greška s mrežom" or similar
   - [ ] **Verify:** Error is dismissible
   - [ ] Disable offline mode

2. **Validation Errors**
   - [ ] Navigate to ticket creation form
   - [ ] Leave title empty
   - [ ] Try to submit
   - [ ] **Verify:** Validation error in Croatian under title field
   - [ ] **Verify:** Error specifies field is required: "Naslov je obavezan"
   - [ ] Fill title with valid text
   - [ ] **Verify:** Validation error clears

3. **Server Error Handling**
   - [ ] Simulate server error (stop backend or use DevTools to fail requests)
   - [ ] Try any action (e.g., load tickets)
   - [ ] **Verify:** Generic error message in Croatian
   - [ ] **Verify:** NO technical details exposed (no stack traces, SQL queries, etc.)
   - [ ] **Verify:** Error message: "Došlo je do greške. Pokušajte ponovno." or similar

4. **Success Notifications**
   - [ ] Create a new ticket
   - [ ] **Verify:** Green success notification appears
   - [ ] **Verify:** Message in Croatian: "Tiket uspješno stvoren" or similar
   - [ ] **Verify:** Notification auto-dismisses after 3-5 seconds
   - [ ] **Verify:** Can manually dismiss by clicking X

5. **Loading States**
   - [ ] Navigate to dashboard (simulate slow network in DevTools if needed)
   - [ ] **Verify:** Loading skeletons appear while data fetching
   - [ ] **Verify:** Loading text in Croatian: "Učitavam..." or similar
   - [ ] **Verify:** Loading indicators don't block entire UI
   - [ ] **Verify:** Data replaces loading state smoothly

6. **Unauthorized Access Errors**
   - [ ] As Registrirani_Korisnik, try to access `/workflows` directly
   - [ ] **Verify:** Redirected or 403 error
   - [ ] **Verify:** Error message in Croatian: "Nemate dozvolu za pristup"

**Expected Results:**
- ✅ All error messages in Croatian
- ✅ Field-specific validation errors
- ✅ Network errors handled gracefully
- ✅ Server errors don't expose technical details
- ✅ Success notifications provide feedback
- ✅ Loading states improve perceived performance
- ✅ Unauthorized access blocked with appropriate messaging

---

## Summary Checklist

**After completing all scenarios, verify:**

- [ ] All user workflows complete successfully
- [ ] All UI text displays in Croatian
- [ ] All dates formatted as dd.MM.yyyy HH:mm (Croatian locale)
- [ ] Role-based access control enforced everywhere
- [ ] Error messages in Croatian, never exposing technical details
- [ ] Success feedback for all actions
- [ ] Mobile layout works on 375px width
- [ ] Tablet layout works on 768px width
- [ ] Desktop layout works on 1920px width
- [ ] No horizontal scrolling on any screen size
- [ ] All touch targets >= 44x44 pixels on mobile
- [ ] Ticket lifecycle complete (create, comment, status change, history)
- [ ] Announcement lifecycle complete (create, publish, visibility)
- [ ] Workflow automation functional (if Administrator available)
- [ ] Dashboard loads within 2 seconds
- [ ] External service status displays correctly

## Test Results

**Date Tested:** _______________  
**Tested By:** _______________  
**Environment:** _______________

**Overall Result:** [ ] PASS / [ ] FAIL / [ ] PARTIAL

**Issues Found:**
1. _________________________________
2. _________________________________
3. _________________________________

**Notes:**
_____________________________________________
_____________________________________________
_____________________________________________

---

**Task Status:** Ready for execution  
**Next Steps:** Execute manual tests and document results
