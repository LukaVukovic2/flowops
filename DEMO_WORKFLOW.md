# FlowOps Platform - 25-Minute Demo Workflow Guide

## Overview

This guide provides a structured 25-minute demonstration workflow showcasing all major features of the FlowOps IT Operations and Workflow Automation Platform. The demo is designed for academic presentations and stakeholder demonstrations, featuring realistic Croatian-language scenarios.

**Total Time**: 25 minutes  
**Target Audience**: Stakeholders, evaluators, academic reviewers  
**Prerequisites**: Platform running with seed data loaded

---

## Demo Setup (Pre-Demo - 5 minutes)

### Before Starting

1. **Start the Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   Verify server running at `http://localhost:3000`

2. **Start the Frontend Application**
   ```bash
   cd frontend
   npm run dev
   ```
   Verify app running at `http://localhost:5173`

3. **Load Seed Data** (if not already loaded)
   ```bash
   cd backend
   node scripts/load-seed-data.js
   ```

4. **Prepare Demo Accounts**
   - **Posjetitelj**: Browse without login
   - **Registrirani Korisnik**: `user@flowops.hr` / `User123!`
   - **Tehničar**: `tehnicar@flowops.hr` / `Tech123!`
   - **Administrator**: `admin@flowops.hr` / `Admin123!`

5. **Open Browser Windows**
   - Main demo window (for live demonstration)
   - Reference window (with this guide open)

---

## Part 1: Public Interface & User Registration (4 minutes)

### 1.1 Landing Page and Public Announcements (1 minute)

**Narrative**: "FlowOps je sveobuhvatna IT operativna platforma. Počnimo s javnim sučeljem."

1. Navigate to `http://localhost:5173`
2. **Point out key elements**:
   - Dark navy/charcoal theme with blue accents
   - Croatian language throughout interface
   - Company branding and tagline
   - Navigation bar with "Naslovnica", "Objave", "Prijava", "Registracija"

3. **View Public Announcements**:
   - Click "Objave" in navigation
   - Show list of published announcements in reverse chronological order
   - **Highlight features**:
     - Category badges with color coding
     - Croatian date formatting (dd.mm.yyyy)
     - Author information
     - Announcement images
   - Click one announcement to view full content
   - Point out: "Posjetitelji mogu vidjeti samo objavljene objave"

**Key Points to Mention**:
- Platform je dostupan javnosti za čitanje objava
- Sučelje je potpuno na hrvatskom jeziku
- Moderne SaaS dizajnerske vrijednosti

### 1.2 User Registration (1.5 minutes)

**Narrative**: "Demonstrirajmo kako novi korisnik može stvoriti račun."

1. Click "Registracija" in navigation
2. **Fill registration form**:
   - Email: `demo@flowops.hr`
   - Ime: `Ana`
   - Prezime: `Kovačević`
   - Lozinka: `Demo123!`
   - Potvrda lozinke: `Demo123!`
3. **Show validation**:
   - Try submitting with weak password → Show Croatian error message
   - Try submitting with mismatched passwords → Show validation
   - Submit with valid data
4. **After registration**:
   - Show success notification in Croatian
   - Automatic login and redirect to dashboard
   - Point out user role displayed in header: "Registrirani korisnik"

**Key Points to Mention**:
- Sigurna autentifikacija s JWT tokenima
- Validacija lozinki s bcrypt hashiranjem
- Automatska dodjela uloge "Registrirani korisnik"
- Validation messages in Croatian

### 1.3 Dashboard Overview (1.5 minutes)

**Narrative**: "Ovo je osobna nadzorna ploča korisnika."

**Point out dashboard elements**:
1. **Navigation sidebar** (left):
   - Nadzorna ploča
   - Moji tiketi
   - Objave
   - Profil
   - Odjava

2. **Main dashboard widgets**:
   - **Moji tiketi** card showing:
     - Broj otvorenih tiketa
     - Broj tiketa u radu
     - Broj riješenih tiketa
   - **Nedavne objave** card:
     - 3-5 najnovijih objava s kategorijama
     - Click link to view all
   - **Status vanjskih servisa** card:
     - GitHub Status API integration
     - Real-time status indicators (zeleno/žuto/crveno)
     - Last checked timestamp in Croatian format

3. **User profile section** (top right):
   - User name and role
   - Profile dropdown menu

**Key Points to Mention**:
- Personalizirani prikaz ovisno o ulozi korisnika
- Real-time statistike iz baze podataka
- Integracija s vanjskim servisima (GitHub Status API)
- Responsive dizajn za različite uređaje

---

## Part 2: Ticket Management Workflow (6 minutes)

### 2.1 Creating a New Ticket (2 minutes)

**Narrative**: "Demonstrirajmo kako korisnik prijavljuje IT incident."

1. Click "Moji tiketi" in sidebar
2. Click "Novi tiket" button
3. **Fill ticket form**:
   - Naslov: `Printer u uredu 301 ne radi`
   - Opis: `Mrežni printer HP LaserJet ne odgovara. Pokušao sam ponovno pokretanje, ali problem ostaje. Hitno trebam ispisati dokumente za sastanak.`
   - Prioritet: `Visoka`
   - Povezana oprema: Select `HP LaserJet Pro 301` from dropdown (if asset management implemented)
4. Click "Pošalji tiket"
5. **Show result**:
   - Success notification in Croatian
   - Redirect to ticket detail page
   - Automatic status: "Nova"
   - Creation timestamp in Croatian format
   - User as creator

**Key Points to Mention**:
- Korisnici mogu prijaviti svoje IT incidente
- Automatsko dodjeljivanje statusa "Nova"
- Povezivanje s IT opremom
- Zapis kreatora i vremenske oznake

### 2.2 Viewing and Filtering Tickets (1.5 minutes)

**Narrative**: "Korisnici mogu pregledavati svoje tikete s naprednim filtriranjem."

1. Return to ticket list view
2. **Show filtering options**:
   - Filter po statusu: Select "Nova"
   - Filter po prioritetu: Select "Visoka"
   - Show date range picker
   - Show search by title/description
3. Apply filter → Show updated list
4. Clear filters → Show all tickets
5. **Show sorting**:
   - Sort by creation date (descending by default)
   - Sort by priority
   - Sort by status

**Key Points to Mention**:
- Napredne mogućnosti filtriranja
- Pretraživanje u stvarnom vremenu
- Zadržavanje filtera tijekom sesije
- Pagination za velike liste

### 2.3 Logout and Login as Tehnician (0.5 minutes)

**Narrative**: "Sada ćemo vidjeti kako tehničar upravlja tiketima."

1. Click user profile dropdown
2. Click "Odjava"
3. Login with technician credentials:
   - Email: `tehnicar@flowops.hr`
   - Password: `Tech123!`
4. Show role displayed: "Tehničar"

### 2.4 Technician Ticket Management (2 minutes)

**Narrative**: "Tehničari imaju pristup svim dodijeljenim tiketima i mogu ih ažurirati."

1. Navigate to "Tiketi" (technician sees all tickets)
2. **Show expanded view**:
   - All tickets in system (not just own)
   - Filter options include "Dodijeljeno meni"
3. Find the ticket created earlier (`Printer u uredu 301 ne radi`)
4. Click to view details
5. **Update ticket**:
   - Click "Preuzmi tiket" or "Dodijeli sebi" button
   - Status automatically changes to "U radu"
   - Show assignment timestamp
6. **Add comment**:
   - Write comment: `Provjerio sam mrežne postavke. Problem je u IP adresi printera. Ispravljam sada.`
   - Click "Dodaj komentar"
   - Show comment appears with timestamp and author
7. **Update status**:
   - Change status to "Riješena"
   - Show status change in ticket history
   - Show resolved timestamp

**Show ticket history panel**:
- All changes recorded with timestamps
- User who made each change
- Old and new values

**Key Points to Mention**:
- Role-based pristup kontrola
- Tehničari mogu vidjeti sve tikete
- Praćenje povijesti promjena
- Komentari s autorom i vremenom
- Audit trail svih akcija

---

## Part 3: Announcement Content Management (5 minutes)

### 3.1 Creating Announcement Category (1 minute)

**Narrative**: "Tehničari i administratori mogu upravljati objavama. Prvo ćemo stvoriti kategoriju."

1. Navigate to "Objave" in sidebar
2. Click "Upravljaj kategorijama" button
3. Click "Nova kategorija"
4. **Create category**:
   - Naziv: `Sigurnost`
   - Opis: `Objave vezane uz IT sigurnost i politike`
   - Boja: Select red/orange color `#EF4444`
5. Click "Spremi"
6. Show category appears in list with colored badge

**Key Points to Mention**:
- Kategorizacija objava za lakšu organizaciju
- Customizable colors za vizualnu identifikaciju
- Samo tehničari i administratori mogu upravljati kategorijama

### 3.2 Creating and Publishing Announcement (2.5 minutes)

**Narrative**: "Sada ćemo stvoriti novu objavu o sigurnosnoj politici."

1. Click "Nova objava" button
2. **Fill announcement form**:
   - Naslov: `Nova politika sigurnosti lozinki`
   - Kategorija: Select `Sigurnost`
   - Sadržaj (use rich text editor if available):
     ```
     Poštovani korisnici,

     Obavještavamo vas o novoj politici sigurnosti lozinki koja stupa na snagu 1. veljače 2024.

     Ključne promjene:
     - Lozinka mora sadržavati najmanje 12 znakova
     - Obavezna kombinacija velikih i malih slova, brojeva i posebnih znakova
     - Obvezna promjena lozinke svakih 90 dana
     - Zabranjena ponovna upotreba zadnjih 5 lozinki

     Molimo vas da ažurirate svoje lozinke prema novim zahtjevima.

     Za pitanja kontaktirajte IT podršku.

     S poštovanjem,
     IT Tim FlowOps
     ```
   - Optional: Upload image (if image upload implemented)
3. **Show preview**:
   - Click "Pregled" button
   - Show how announcement will appear
4. **Save as draft**:
   - Click "Spremi kao skicu"
   - Show saved notification
   - Status: "Nije objavljeno"
5. **Publish announcement**:
   - Click "Objavi" button
   - Show published notification
   - Status changes to "Objavljeno"
   - Published timestamp recorded

**Key Points to Mention**:
- Rich text editing capabilities
- Draft saving before publishing
- Image upload support
- Preview functionality
- Publishing workflow

### 3.3 Viewing Published Announcement (1.5 minutes)

**Narrative**: "Sada će svi korisnici vidjeti ovu objavu."

1. **Logout and view as visitor**:
   - Logout from technician account
   - Navigate to public announcements page (without login)
2. **Show announcement**:
   - New announcement appears at top (reverse chronological)
   - Category badge displays with red color
   - Croatian date format: "15.01.2024 09:30"
   - Author name visible
3. Click to view full content
4. **Point out**:
   - Full content displayed
   - Published timestamp
   - Category clearly marked
   - Responsive layout

**Key Points to Mention**:
- Javno dostupne objave za sve posjetitelje
- Reverse chronological ordering
- Category filtering available
- Full content management system (CMS)

---

## Part 4: Workflow Automation (5 minutes)

### 4.1 Login as Administrator (0.5 minutes)

**Narrative**: "Automatizacija workflow-a je dostupna samo administratorima."

1. Click "Prijava" button
2. Login with admin credentials:
   - Email: `admin@flowops.hr`
   - Password: `Admin123!`
3. Show role: "Administrator"
4. Notice additional menu items:
   - Korisnici
   - Workflow pravila
   - Audit log
   - Postavke sustava

### 4.2 Viewing Existing Workflow Rules (1 minute)

**Narrative**: "FlowOps ima napredan workflow engine za automatizaciju repetitivnih zadataka."

1. Navigate to "Workflow pravila" in sidebar
2. **Show list of workflow rules**:
   - Rule name
   - Description
   - Trigger type
   - Is enabled (toggle switch)
   - Last execution timestamp
3. **Point out example rules** (from seed data):
   - "Auto-dodijeli visoki prioritet" - Automatski dodjeljuje tehničara za tikete visokog prioriteta
   - "Dnevno izvješće" - Šalje dnevno izvješće o stanju tiketa
   - "Status vanjskih servisa" - Provjerava status vanjskih servisa i stvara objavu ako ima problema

**Key Points to Mention**:
- Workflow engine za automatizaciju IT operacija
- Multiple trigger types (event-based, time-based)
- Enable/disable workflows without deleting
- Execution history tracking

### 4.3 Creating New Workflow Rule (2.5 minutes)

**Narrative**: "Stvorimo novo pravilo koje automatski obavještava kada je tiket dugo otvoren."

1. Click "Novo pravilo" button
2. **Configure workflow**:
   
   **Basic Information**:
   - Naziv: `Obavijest za stare tikete`
   - Opis: `Automatski šalje obavijest tehničarima za tikete starije od 48 sati bez ažuriranja`
   - Omogućeno: ✓ (checked)

   **Trigger Configuration**:
   - Tip okidača: Select `Vremenski raspored`
   - Cron izraz: `0 9 * * *` (Every day at 9:00 AM)
   - Opis: "Izvršava se svaki dan u 9:00"

   **Conditions** (if supported):
   - Tiket status = "Nova" ILI "U radu"
   - Zadnja izmjena > 48 sati

   **Actions**:
   - **Action 1**: Pošalji obavijest
     - Primatelji: `Tehničari`
     - Predložak poruke: `Postoje tiketi stariji od 48 sati bez ažuriranja. Molimo provjerite i ažurirajte.`
   - **Action 2** (optional): Stvori objavu
     - Naslov: `Podsjetnik: Tiketi čekaju na ažuriranje`
     - Kategorija: `Obavijest`

3. Click "Spremi pravilo"
4. Show success notification

**Key Points to Mention**:
- Flexible trigger configuration (cron expressions)
- Multiple action types
- Condition-based execution
- Template-based notifications

### 4.4 Testing Workflow Rule (1 minute)

**Narrative**: "Možemo testirati workflow pravilo bez aktiviranja."

1. Find newly created workflow rule in list
2. Click "Test" button
3. **Show test execution**:
   - Modal/panel opens showing test run
   - Dry-run execution without actually sending notifications
   - Show what would happen:
     - "Pronađeno 3 tiketa koji odgovaraju uvjetima"
     - "Obavijest bi bila poslana na 5 tehničara"
     - "Objava bi bila stvorena s naslovom: ..."
4. **Show execution log**:
   - Timestamp
   - Trigger evaluated: ✓
   - Conditions met: ✓
   - Actions that would execute
5. Click "Zatvori"

**Key Points to Mention**:
- Test functionality za validaciju pravila
- Dry-run mode ne izvršava stvarne akcije
- Detailed execution logging
- Prevents errors before activation

---

## Part 5: IT Asset Management (2.5 minutes)

### 5.1 Viewing Asset Inventory (1 minute)

**Narrative**: "FlowOps također prati IT opremu organizacije."

1. Navigate to "Oprema" in sidebar
2. **Show asset list**:
   - Table/card view of all assets
   - Columns: Naziv, Tip, Status, Lokacija, Serial Number
   - Status badges (Aktivan/Neaktivan/Održavanje/Umirovljen)
3. **Point out asset types**:
   - Hardware (servers, workstations, laptops)
   - Software (licenses)
   - Network (routers, switches)
   - Peripheral (printers, monitors)

**Key Points to Mention**:
- Centralizirano praćenje IT opreme
- Multiple asset types supported
- Status tracking through lifecycle
- Location tracking

### 5.2 Creating New Asset (1 minute)

**Narrative**: "Dodajmo novi asset u inventar."

1. Click "Nova oprema" button
2. **Fill asset form**:
   - Naziv: `MacBook Pro 16" M2`
   - Tip: `Hardware`
   - Status: `Aktivan`
   - Serial Number: `C02XD1234FVH`
   - Proizvođač: `Apple`
   - Model: `MacBook Pro 16" 2023`
   - Lokacija: `Ured 205`
   - Datum kupnje: `15.12.2023`
   - Garancija ističe: `15.12.2026`
   - Napomene: `Laptop za web development tim`
3. Click "Spremi"
4. Show asset appears in inventory list

**Key Points to Mention**:
- Detailed asset information tracking
- Warranty expiration tracking
- Location management
- Notes field for additional details

### 5.3 Linking Asset to Ticket (0.5 minutes)

**Narrative**: "Oprema može biti povezana s tiketima za kontekst."

1. Navigate back to "Tiketi"
2. Open an existing ticket or create new one
3. Show "Povezana oprema" dropdown in ticket form
4. Select the newly created MacBook asset
5. Show in ticket detail view: Asset information displayed
6. **Benefit**: "Kada tehničar otvori tiket, odmah vidi koju opremu se tiče i može pristupiti detaljima opreme"

---

## Part 6: User & System Administration (3 minutes)

### 6.1 User Management (1.5 minutes)

**Narrative**: "Administratori mogu upravljati svim korisničkim računima."

1. Navigate to "Korisnici" in sidebar
2. **Show user list**:
   - Table with: Email, Ime, Prezime, Uloga, Status, Datum registracije
   - Status indicators (Aktivan/Neaktivan)
   - Role badges with colors
3. **Filter users**:
   - Filter by role: Select "Tehničar"
   - Filter by status: Select "Aktivan"
4. **Edit user**:
   - Click on a user (e.g., `demo@flowops.hr` created earlier)
   - Click "Uredi" button
   - **Show editable fields**:
     - Email (disabled/read-only for security)
     - First name, Last name
     - Role dropdown
     - Active status toggle
5. **Change role**:
   - Change role from "Registrirani korisnik" to "Tehničar"
   - Click "Spremi"
   - Show success notification
   - Show audit log entry created (if viewing audit log)

**Key Points to Mention**:
- Centralized user management
- Role assignment and modification
- Account activation/deactivation
- Audit logging of all changes
- Protection: Cannot delete last administrator

### 6.2 Audit Log Review (1.5 minutes)

**Narrative**: "Svi sigurnosno relevantni događaji se bilježe u audit log."

1. Navigate to "Audit log" in sidebar
2. **Show audit log entries**:
   - Table with: Vrijeme, Korisnik, Akcija, Resurs, Detalji, IP adresa
   - Croatian timestamps with full date and time
3. **Point out recent entries**:
   - User role change just performed
   - User login/logout events
   - Ticket creation and updates
   - Workflow rule creation
   - Announcement publication
4. **Filter audit log**:
   - Filter by date range: Last 7 days
   - Filter by user: Select specific user
   - Filter by action type: Select "ROLE_CHANGED"
5. **Show entry details**:
   - Click on a role change entry
   - Show full details:
     - Timestamp
     - User who performed action
     - Affected user
     - Old role → New role
     - IP address
     - User agent

**Key Points to Mention**:
- Comprehensive audit trail
- Compliance with security requirements
- Retention: 90+ days
- Detailed action logging
- IP address and user agent tracking
- Forensic analysis capability

---

## Part 7: Dashboard & External Services (2 minutes)

### 7.1 Real-Time Dashboard Statistics (1 minute)

**Narrative**: "Vratimo se na nadzornu ploču i pogledajmo statistike u stvarnom vremenu."

1. Navigate to "Nadzorna ploča"
2. **Point out statistics cards**:
   
   **Tiketi po statusu**:
   - Nova: 8
   - U radu: 12
   - Na čekanju: 3
   - Riješena: 45
   - Zatvorena: 120

   **Nedavna aktivnost**:
   - Timeline showing recent actions
   - Ticket updates
   - New announcements
   - Asset changes

   **Statistike korisnika** (admin only):
   - Ukupno korisnika: 47
   - Administratori: 2
   - Tehničari: 8
   - Registrirani korisnici: 37

3. **Demonstrate real-time update** (if possible):
   - Open second browser window/tab
   - Create or update a ticket in second window
   - Show dashboard statistics update in main window (if real-time implemented)
   - Otherwise: Refresh page and show updated counts

**Key Points to Mention**:
- Dashboard osvježava statistike iz trenutnog stanja baze
- Personalizirani prikaz ovisno o ulozi
- Admin vidi statistike cijelog sustava
- Performance: Učitavanje unutar 2 sekunde

### 7.2 External Service Integration (1 minute)

**Narrative**: "FlowOps integrira vanjske servise za praćenje statusa."

1. Locate "Status vanjskih servisa" card on dashboard
2. **Show status indicators**:
   - **GitHub Status**: 
     - Status: Operational (zeleno)
     - Opis: "All systems operational"
     - Zadnja provjera: "15.01.2024 10:45"
   - **(If multiple services)** Show additional services

3. **Explain caching**:
   - "Status se kešira 5 minuta radi performansi"
   - "Automatska provjera svakih 5 minuta"
   - "Ako API nije dostupan, prikazuje se zadnji keširan status"

4. **Show error handling**:
   - If external API fails → Show fallback message in Croatian
   - System continues operating normally

**Key Points to Mention**:
- Integration s GitHub Status API (ili drugim)
- Caching strategy for performance
- Graceful degradation kada API nije dostupan
- Future extensibility for additional services
- Workflow pravila mogu reagirati na promjene statusa

---

## Part 8: Responsive Design & Accessibility (1.5 minutes)

### 8.1 Mobile Responsiveness (1 minute)

**Narrative**: "FlowOps je potpuno responzivan za sve uređaje."

1. **Demonstrate responsive design**:
   - Resize browser window to mobile width (375px)
   - OR: Use browser DevTools device emulation (F12 → Toggle device toolbar)
   - Select iPhone SE or similar mobile device

2. **Show mobile layout**:
   - Navigation collapses to hamburger menu
   - Sidebar becomes slide-out drawer
   - Tables become card layouts or horizontally scrollable
   - Forms stack vertically
   - Touch-friendly button sizes

3. **Navigate through sections**:
   - Open hamburger menu
   - Navigate to Tiketi
   - Show ticket list in mobile view
   - Open a ticket detail
   - Show all functionality accessible on mobile

**Key Points to Mention**:
- Fully responsive design
- Mobile-first approach
- Touch-friendly interactive elements
- No horizontal scrolling
- Optimized for desktop (1920x1080+), tablet (768x1024), mobile (375x667+)

### 8.2 Accessibility Features (0.5 minutes)

**Narrative**: "Pristupačnost je bitan aspekt platforme."

1. **Demonstrate accessibility features**:
   - Keyboard navigation: Tab through interface
   - Focus indicators visible on all interactive elements
   - WCAG 2.1 AA contrast ratios maintained
   - Screen reader friendly markup (if implemented)

2. **Point out**:
   - Croatian language attribute in HTML
   - Semantic HTML structure
   - Alt text for images
   - ARIA labels where needed

**Key Points to Mention**:
- WCAG 2.1 AA compliance target
- Keyboard navigation support
- High contrast for readability
- Semantic markup for assistive technologies

---

## Part 9: Summary & Technical Highlights (1.5 minutes)

### 9.1 Recap Key Features (1 minute)

**Narrative**: "Ukratko, demonstrirali smo sve ključne funkcionalnosti FlowOps platforme."

**List features demonstrated**:

1. ✅ **Autentifikacija i autorizacija**
   - Sigurna registracija i prijava
   - Četiri role: Posjetitelj, Registrirani korisnik, Tehničar, Administrator
   - JWT token autentifikacija

2. ✅ **Upravljanje tiketima**
   - Stvaranje, pregled, ažuriranje tiketa
   - Dodjeljivanje tehničarima
   - Praćenje statusa i povijesti
   - Komentari

3. ✅ **CMS za objave**
   - Kategorizacija objava
   - Draft i publish workflow
   - Javno dostupne objave
   - Image upload podrška

4. ✅ **Workflow automatizacija**
   - Event-driven i time-based triggeri
   - Multiple action types
   - Test functionality
   - Execution logging

5. ✅ **Upravljanje IT opremom**
   - Asset inventory tracking
   - Linking sa tiketima
   - Lifecycle management

6. ✅ **Administracija**
   - User management
   - Role assignment
   - Comprehensive audit logging

7. ✅ **Dashboard i monitoring**
   - Real-time statistike
   - External service integration
   - Personalizirani prikaz

8. ✅ **Responzivni dizajn**
   - Desktop, tablet, mobile optimized
   - Croatian localization throughout

### 9.2 Technical Architecture Highlights (0.5 minutes)

**Quick technical summary**:

**Frontend**:
- React 18+ sa Vite
- Tailwind CSS za styling
- React Router za routing
- Axios za API komunikaciju

**Backend**:
- Node.js + Express.js
- RESTful API dizajn (/api/v1)
- JWT autentifikacija
- Rate limiting i sigurnosne middleware

**Baza podataka**:
- Supabase PostgreSQL
- Migrations za schema versioning
- Referential integrity
- Optimizirani indexi

**Sigurnost**:
- Bcrypt password hashing
- SQL injection zaštita
- XSS prevention
- HTTPS enforcement
- Audit logging

**Integracije**:
- GitHub Status API
- Extensible za dodatne servise

---

## Q&A Period (Remaining time)

**Prepare for common questions**:

### Technical Questions

**Q: Kako se skalira platforma?**
A: Platforma koristi stateless JWT autentifikaciju što omogućava horizontalno skaliranje backend instanci. Supabase PostgreSQL pruža managed database s built-in replication i connection pooling. Frontend je statički generiran i može se distribuirati preko CDN-a.

**Q: Kako se osigurava sigurnost podataka?**
A: Multi-layer sigurnosni pristup:
- Bcrypt hashing lozinki s 12 salt rounds
- JWT tokeni s 24-satnim expiryjem
- Role-based access control na backend API-ju
- SQL injection prevention kroz parameterized queries
- XSS prevention kroz output sanitization
- Rate limiting protiv brute-force napada
- Comprehensive audit logging

**Q: Je li moguća integracija s LDAP/Active Directory?**
A: Da, arhitektura podržava pluggable authentication providers. Trenutno je implementiran Supabase Auth, ali može se zamijeniti ili nadopuniti s LDAP/AD integracijom kroz auth service layer.

**Q: Kako se implementira real-time functionality?**
A: Trenutno se koristi polling za osvježavanje. Platforma može nadograditi na:
- Supabase Realtime subscriptions za database changes
- WebSocket connections za live updates
- Server-Sent Events (SSE) za notifikacije

### Feature Questions

**Q: Može li se workflow engine koristiti za složenije scenarije?**
A: Da, workflow engine podržava:
- Chainable actions
- Conditional logic
- Multiple trigger types
- Schedule-based execution s cron expressions
- Integration s vanjskim API-jima
- Extensible action types

**Q: Kako se rješava eskalacija tiketa?**
A: Workflow pravila mogu automatski eskalirati tikete na temelju:
- Vremena od kreiranja
- Prioriteta
- SLA rules
- Broja ažuriranja
Actions mogu uključivati reassignment, notification, status change.

**Q: Može li platforma slati email notifikacije?**
A: Arhitektura je pripremljena za email notifikacije. Implementacija zahtijeva:
- Email service provider (SendGrid, AWS SES, Postmark)
- Email templates
- Queue system za async sending (opciono)
Trenutni workflow action types uključuju "send_notification" koji može biti proširen s email channelom.

### Deployment Questions

**Q: Koji su hardware requirements za production?**
A: Minimalne preporuke:
- Backend: 2 vCPU, 4GB RAM, 20GB storage
- Frontend: Static hosting (Netlify, Vercel, S3+CloudFront)
- Database: Managed Supabase plan ili self-hosted PostgreSQL 14+ s 4GB RAM
- Za 100+ concurrent users preporuča se load balancing i 2+ backend instances

**Q: Kako se obavlja deployment?**
A: 
- Frontend: Build (`npm run build`) i deploy static files na CDN
- Backend: Dockerized deployment ili direct Node.js deploy
- Database: Migrations se pokreću kroz migration scripts
- CI/CD pipeline može automatizirati process (GitHub Actions, GitLab CI)

**Q: Je li platforma cloud-native?**
A: Da, dizajnirana za cloud deployment:
- Stateless backend za horizontalno skaliranje
- Environment variable configuration
- Health check endpoints
- Structured logging
- Docker support
- Managed database support (Supabase)

---

## Post-Demo Checklist

After completing the demo:

- [ ] Collect feedback and questions
- [ ] Provide access to documentation:
  - README.md files
  - API.md documentation
  - DATABASE.md schema documentation
  - This DEMO_WORKFLOW.md guide
- [ ] Offer hands-on trial access (if appropriate)
- [ ] Discuss customization opportunities
- [ ] Provide technical architecture diagrams
- [ ] Share GitHub repository (if applicable)

---

## Troubleshooting Common Demo Issues

### Issue: Seed data not loading
**Solution**: 
```bash
cd backend
node scripts/load-seed-data.js --force
```

### Issue: External API not responding
**Solution**: Platform continues operating with cached data. Point out graceful degradation.

### Issue: Login fails
**Solution**: Verify backend is running and check console for errors. Use backup demo account credentials.

### Issue: Real-time updates not showing
**Solution**: Refresh the dashboard page to show updated statistics. Explain polling interval if real-time WebSocket not implemented.

### Issue: Mobile view not rendering correctly
**Solution**: Hard refresh (Ctrl+Shift+R) to ensure latest CSS is loaded. Check browser DevTools console for errors.

---

## Demo Tips for Presenters

1. **Practice the flow**: Run through the demo at least twice before presentation
2. **Have backup browser tabs**: Pre-load key screens in case of navigation issues
3. **Zoom browser appropriately**: Ensure text is readable for audience (125-150% zoom)
4. **Slow down**: Allow time for audience to see each feature
5. **Engage the audience**: Ask if anyone has experience with similar platforms
6. **Use realistic scenarios**: The Croatian IT department scenarios make it relatable
7. **Handle questions gracefully**: "Great question, I'll address that in the Q&A" for off-topic questions
8. **Show, don't just tell**: Actually click through the interface rather than just describing
9. **Highlight Croatian localization**: Emphasize the attention to UX details
10. **End with strong summary**: Recap the value proposition and key differentiators

---

## Demo Script Summary (Time Markers)

| Time   | Section                                      | Key Activity                          |
|--------|----------------------------------------------|---------------------------------------|
| 0:00   | Introduction                                 | Welcome and agenda                    |
| 0:30   | Public interface                             | Landing page, public announcements    |
| 2:00   | User registration                            | Create account, show validation       |
| 3:30   | Dashboard overview                           | Personalized dashboard, stats         |
| 4:00   | Create ticket                                | New IT incident, form validation      |
| 6:00   | Filter and view tickets                      | Advanced filtering, sorting           |
| 7:30   | Technician workflow                          | Login as tech, manage tickets         |
| 10:00  | Announcement CMS                             | Create category, create & publish     |
| 15:00  | Workflow automation                          | View rules, create new rule, test     |
| 20:00  | Asset management                             | View inventory, add asset, link       |
| 22:30  | User administration                          | User management, audit log            |
| 25:00  | Dashboard stats & external services          | Real-time stats, API integration      |
| 26:30  | Responsive design                            | Mobile view, accessibility            |
| 28:00  | Summary                                      | Recap features and tech stack         |
| 29:00  | Q&A                                          | Answer questions                      |

---

## Additional Resources

### Documentation Files
- `backend/README.md` - Backend setup and API overview
- `frontend/README.md` - Frontend setup and component architecture
- `DATABASE.md` - Database schema and relationships
- `API.md` - Complete API endpoint documentation
- `INSTALLATION.md` - Deployment and installation guide
- `USER_GUIDE.md` - End-user documentation

### Demo Data
- `backend/scripts/seed-data.sql` - Database seed data
- `backend/scripts/load-seed-data.js` - Seed data loader script

### Contact Information
- GitHub Repository: [Project URL]
- Technical Contact: [Email]
- Documentation: [Wiki/Docs URL]

---

**End of Demo Workflow Guide**

Good luck with your demonstration! 🚀
