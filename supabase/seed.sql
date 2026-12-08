-- =====================================================
-- FlowOps Platform - Croatian Demo Seed Data
-- =====================================================
-- Purpose: Comprehensive seed data for 25-minute demonstration
-- Language: Croatian (HR)
-- Requirements: 19.1-19.10
-- =====================================================

-- Clear existing data (in correct order due to foreign keys)
DELETE FROM workflow_executions;
DELETE FROM workflow_rules;
DELETE FROM ticket_comments;
DELETE FROM ticket_history;
DELETE FROM tickets;
DELETE FROM announcements;
DELETE FROM announcement_categories;
DELETE FROM assets;
DELETE FROM audit_logs;
DELETE FROM external_service_status;
DELETE FROM users;

-- =====================================================
-- 1. USERS (Requirement 19.1)
-- =====================================================
-- Password for all users: "FlowOps2024!"
-- Hashed with bcrypt (12 rounds): $2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5lE3T.kzVAGPa

INSERT INTO users (id, email, password_hash, role, first_name, last_name, is_active, created_at) VALUES
-- Administrator
('11111111-1111-1111-1111-111111111111', 'admin@flowops.hr', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5lE3T.kzVAGPa', 'Administrator', 'Marko', 'Horvat', true, NOW() - INTERVAL '90 days'),

-- Tehničar
('22222222-2222-2222-2222-222222222222', 'tehnicar@flowops.hr', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5lE3T.kzVAGPa', 'Tehničar', 'Ana', 'Kovačić', true, NOW() - INTERVAL '60 days'),

-- Registrirani Korisnici
('33333333-3333-3333-3333-333333333333', 'ivan.novak@flowops.hr', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5lE3T.kzVAGPa', 'Registrirani_Korisnik', 'Ivan', 'Novak', true, NOW() - INTERVAL '45 days'),
('44444444-4444-4444-4444-444444444444', 'petra.babic@flowops.hr', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5lE3T.kzVAGPa', 'Registrirani_Korisnik', 'Petra', 'Babić', true, NOW() - INTERVAL '30 days'),
('55555555-5555-5555-5555-555555555555', 'josip.maric@flowops.hr', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5lE3T.kzVAGPa', 'Registrirani_Korisnik', 'Josip', 'Marić', true, NOW() - INTERVAL '20 days');

-- =====================================================
-- 2. ANNOUNCEMENT CATEGORIES (Requirement 19.3)
-- =====================================================
INSERT INTO announcement_categories (id, name, description, color, created_at) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Održavanje', 'Planirano održavanje sustava', '#3B82F6', NOW() - INTERVAL '85 days'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Sigurnost', 'Sigurnosne obavijesti i upozorenja', '#EF4444', NOW() - INTERVAL '85 days'),
('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Nadogradnje', 'Nove značajke i nadogradnje sustava', '#10B981', NOW() - INTERVAL '85 days'),
('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Obavijesti', 'Opće obavijesti za korisnike', '#8B5CF6', NOW() - INTERVAL '85 days');

-- =====================================================
-- 3. ANNOUNCEMENTS (Requirement 19.3, 19.6)
-- =====================================================
INSERT INTO announcements (id, title, content, author_id, category_id, image_url, is_published, published_at, created_at) VALUES
-- Published announcements
('a1111111-1111-1111-1111-111111111111', 
 'Planirano održavanje sustava - 25. siječnja 2025.', 
 '**Obavijest o održavanju**

Poštovani korisnici,

Obavještavamo vas da će se u subotu, 25. siječnja 2025. godine između 02:00 i 06:00 sati provoditi planirano održavanje sustava FlowOps.

**Što očekivati:**
- Sustav će biti nedostupan otprilike 4 sata
- Svi tiketi i podaci će biti sačuvani
- Nakon održavanja očekujte poboljšanu performansu

**Razlog održavanja:**
- Nadogradnja baze podataka
- Instalacija sigurnosnih zakrpa
- Optimizacija poslužitelja

Zahvaljujemo na razumijevanju!

*FlowOps Tim*', 
 '22222222-2222-2222-2222-222222222222', 
 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 
 NULL, 
 true, 
 NOW() - INTERVAL '5 days',
 NOW() - INTERVAL '7 days'),

('a2222222-2222-2222-2222-222222222222', 
 'Novi sigurnosni protokol - Obavezna promjena lozinke', 
 '**VAŽNO: Sigurnosna obavijest**

U sklopu naših kontinuiranih napora za poboljšanje sigurnosti, uveli smo nove sigurnosne standarde.

**Što morate učiniti:**
1. Promijenite svoju lozinku pri sljedećoj prijavi
2. Koristite jaku lozinku (min. 8 znakova, velika i mala slova, brojevi, posebni znakovi)
3. Ne koristite istu lozinku kao na drugim servisima

**Nova pravila za lozinke:**
- Minimalno 8 znakova
- Mora sadržavati velika i mala slova
- Mora sadržavati barem jedan broj
- Mora sadržavati barem jedan poseban znak

**Rok za promjenu:** 31. siječnja 2025.

Za pomoć kontaktirajte IT podršku.', 
 '11111111-1111-1111-1111-111111111111', 
 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 
 NULL, 
 true, 
 NOW() - INTERVAL '10 days',
 NOW() - INTERVAL '12 days'),

('a3333333-3333-3333-3333-333333333333', 
 'Nova značajka: Praćenje IT imovine', 
 '**Dobrodošli u novi modul za praćenje imovine! 🎉**

S ponosom predstavljamo novu značajku FlowOps platforme - **Modul za upravljanje IT imovinom**.

**Što je novo:**
- Evidencija svih IT resursa (računala, poslužitelji, mrežna oprema, softveri)
- Praćenje statusa i lokacije opreme
- Povezivanje imovine s tiketima
- Pregled jamstava i datuma kupnje
- Filtriranje i pretraživanje imovine

**Kako pristupiti:**
Novi modul dostupan je u glavnom izborniku pod "Imovina". Tehničari i Administratori mogu dodavati i uređivati zapise.

**Dokumentacija:**
Priručnik za korištenje dostupan je u sekciji Pomoć.

Probajte novu značajku i javite nam svoje dojmove!', 
 '22222222-2222-2222-2222-222222222222', 
 'cccccccc-cccc-cccc-cccc-cccccccccccc', 
 NULL, 
 true, 
 NOW() - INTERVAL '20 days',
 NOW() - INTERVAL '22 days'),

('a4444444-4444-4444-4444-444444444444', 
 'Radno vrijeme IT podrške tijekom praznika', 
 '**Radno vrijeme tijekom zimskih praznika**

Obavještavamo vas o izmjenjenom radnom vremenu IT podrške tijekom božićnih i novogodišnjih praznika.

**24. - 26. prosinac:**
- Radno vrijeme: 09:00 - 15:00
- Samo hitni pozivi

**31. prosinac - 2. siječanj:**
- Radno vrijeme: 10:00 - 14:00
- Samo hitni pozivi

**Od 3. siječnja:**
- Standardno radno vrijeme: 07:00 - 19:00

**Kontakt za hitne slučajeve:**
- Email: hitno@flowops.hr
- Telefon: +385 1 234 5678

Sretan Božić i sretna Nova godina želi vam FlowOps tim! 🎄', 
 '11111111-1111-1111-1111-111111111111', 
 'dddddddd-dddd-dddd-dddd-dddddddddddd', 
 NULL, 
 true, 
 NOW() - INTERVAL '35 days',
 NOW() - INTERVAL '37 days'),

('a5555555-5555-5555-5555-555555555555', 
 'Uspješna implementacija automatizacije tiketa', 
 '**Automatizacija radi! ⚡**

Nakon tromjesečnog testiranja, automatizacija tiketa je u potpunosti operativna.

**Rezultati:**
- 40% brže rješavanje hitnih tiketa
- Automatska dodjela tehničarima
- Notifikacije u realnom vremenu
- Smanjeno vrijeme čekanja

**Kako funkcionira:**
- Hitni tiketi automatski se dodjeljuju dostupnom tehničaru
- Korisnici dobivaju email notifikacije o statusu
- Eskalacija tiketa nakon 24h bez odgovora
- Automatsko zatvaranje riješenih tiketa nakon 7 dana

**Statistika (posljednja 3 mjeseca):**
- 327 automatski dodijeljenih tiketa
- Prosječno vrijeme rješavanja: 4.2 sata
- Zadovoljstvo korisnika: 94%

Hvala svima na suradnji prilikom testiranja!', 
 '22222222-2222-2222-2222-222222222222', 
 'cccccccc-cccc-cccc-cccc-cccccccccccc', 
 NULL, 
 true, 
 NOW() - INTERVAL '50 days',
 NOW() - INTERVAL '52 days');

-- =====================================================
-- 4. ASSETS (Requirement 19.4)
-- =====================================================
INSERT INTO assets (id, name, type, status, serial_number, model, manufacturer, location, purchase_date, warranty_expiry, notes, created_at) VALUES
-- Active Hardware
('as111111-1111-1111-1111-111111111111', 
 'Glavni Web Poslužitelj', 
 'Hardware', 
 'Active', 
 'SRV-WEB-001', 
 'PowerEdge R740', 
 'Dell', 
 'Server soba A - Rack 1', 
 '2023-03-15', 
 '2026-03-14', 
 'Primarni web poslužitelj za FlowOps platformu. 32GB RAM, 2TB SSD.', 
 NOW() - INTERVAL '80 days'),

('as222222-2222-2222-2222-222222222222', 
 'Baza podataka poslužitelj', 
 'Hardware', 
 'Active', 
 'SRV-DB-001', 
 'PowerEdge R640', 
 'Dell', 
 'Server soba A - Rack 1', 
 '2023-03-15', 
 '2026-03-14', 
 'PostgreSQL baza podataka. 64GB RAM, 4TB SSD RAID 10.', 
 NOW() - INTERVAL '80 days'),

('as333333-3333-3333-3333-333333333333', 
 'Backup poslužitelj', 
 'Hardware', 
 'Active', 
 'SRV-BAK-001', 
 'PowerEdge T340', 
 'Dell', 
 'Server soba B', 
 '2023-06-20', 
 '2026-06-19', 
 'Dnevni backup sustav. 16GB RAM, 12TB HDD.', 
 NOW() - INTERVAL '70 days'),

-- Network Equipment
('as444444-4444-4444-4444-444444444444', 
 'Core Network Switch', 
 'Network', 
 'Active', 
 'SW-CORE-001', 
 'Catalyst 9300', 
 'Cisco', 
 'Server soba A', 
 '2023-01-10', 
 '2028-01-09', 
 '48-port gigabit switch s 10G uplink portovima.', 
 NOW() - INTERVAL '85 days'),

('as555555-5555-5555-5555-555555555555', 
 'Vatrozid', 
 'Network', 
 'Active', 
 'FW-001', 
 'FortiGate 200E', 
 'Fortinet', 
 'Server soba A', 
 '2023-02-15', 
 '2026-02-14', 
 'Glavni firewall za zaštitu mreže. Aktivan UTM paket.', 
 NOW() - INTERVAL '82 days'),

-- Software
('as666666-6666-6666-6666-666666666666', 
 'Microsoft Office 365', 
 'Software', 
 'Active', 
 'O365-ENT-2024', 
 'Enterprise E3', 
 'Microsoft', 
 'Cloud', 
 '2024-01-01', 
 '2024-12-31', 
 'Godišnja pretplata za 50 korisnika. Obnavlja se automatski.', 
 NOW() - INTERVAL '75 days'),

-- Maintenance Equipment
('as777777-7777-7777-7777-777777777777', 
 'Razvojni poslužitelj', 
 'Hardware', 
 'Maintenance', 
 'SRV-DEV-001', 
 'ProLiant DL380', 
 'HP', 
 'Server soba B', 
 '2022-05-10', 
 '2025-05-09', 
 'Razvojno okruženje. U procesu nadogradnje RAM-a.', 
 NOW() - INTERVAL '65 days'),

-- Retired Equipment
('as888888-8888-8888-8888-888888888888', 
 'Stari web poslužitelj', 
 'Hardware', 
 'Retired', 
 'SRV-WEB-OLD', 
 'PowerEdge R620', 
 'Dell', 
 'Skladište', 
 '2020-01-15', 
 '2023-01-14', 
 'Zamijenjen novim R740. Čuva se za rezervne dijelove.', 
 NOW() - INTERVAL '60 days');

-- =====================================================
-- 5. TICKETS (Requirement 19.2)
-- =====================================================
INSERT INTO tickets (id, title, description, status, priority, creator_id, assignee_id, asset_id, created_at, updated_at) VALUES
-- Nova (New) tickets
('t1111111-1111-1111-1111-111111111111', 
 'Problem s pristupom bazi podataka', 
 'Ne mogu se povezati na produkcijsku bazu podataka. Dobivam grešku "Connection timeout" nakon 30 sekundi. Problem se pojavio jutros oko 09:00.

Probao sam:
- Restart aplikacije
- Provjera mrežne konekcije
- Ping na DB poslužitelj radi

Molim hitnu pomoć jer blokira cijeli razvojni tim.',
 'Nova', 
 'Hitna', 
 '33333333-3333-3333-3333-333333333333', 
 NULL,
 'as222222-2222-2222-2222-222222222222',
 NOW() - INTERVAL '2 hours',
 NOW() - INTERVAL '2 hours'),

('t2222222-2222-2222-2222-222222222222', 
 'Zahtjev za instalaciju novog softvera', 
 'Trebam instalirati Adobe Photoshop 2024 na radnom računalu za potrebe dizajna marketinških materijala.

Računalo: DESK-MKT-003
Lokacija: Kat 2, soba 215

Imam odobrenje voditelja odjela (u prilogu email).', 
 'Nova', 
 'Srednja', 
 '44444444-4444-4444-4444-444444444444', 
 NULL,
 NULL,
 NOW() - INTERVAL '1 day',
 NOW() - INTERVAL '1 day'),

-- U radu (In Progress) tickets
('t3333333-3333-3333-3333-333333333333', 
 'Spor rad sustava za narudžbe', 
 'Sustav za obradu narudžbi postaje jako spor poslije podne. Učitavanje stranice traje 15-20 sekundi umjesto uobičajenih 2-3 sekunde.

Problem se ponavlja zadnjih 5 dana, uvijek između 14:00 i 17:00.

Vrijeme odgovora:
- Ujutro (09:00): ~2 sekunde
- Poslijepodne (15:00): ~18 sekundi

Utječe na produktivnost cijelog odjela prodaje (12 korisnika).', 
 'U radu', 
 'Visoka', 
 '55555555-5555-5555-5555-555555555555', 
 '22222222-2222-2222-2222-222222222222',
 'as111111-1111-1111-1111-111111111111',
 NOW() - INTERVAL '3 days',
 NOW() - INTERVAL '6 hours'),

('t4444444-4444-4444-4444-444444444444', 
 'Nije moguće pristupiti mrežnom disku', 
 'Od jučer ne mogu pristupiti dijeljenom mrežnom disku N:\\ na kojem su svi projektni dokumenti.

Greška: "\\\\fileserver\\projects nije dostupan. Možda nemate dozvolu..."

Ostali mrežni diskovi (O:\\, P:\\) rade normalno.

Hitno trebam pristup za prezentaciju klijentu sutra!', 
 'U radu', 
 'Visoka', 
 '33333333-3333-3333-3333-333333333333', 
 '22222222-2222-2222-2222-222222222222',
 NULL,
 NOW() - INTERVAL '1 day',
 NOW() - INTERVAL '3 hours'),

-- Na čekanju (Waiting) tickets
('t5555555-5555-5555-5555-555555555555', 
 'Zahtjev za nadogradnju RAM memorije', 
 'Radim s velikim CAD crtežima i trenutno 8GB RAM-a nije dovoljno. Program često pada ili se zamrzava.

Trebao bih najmanje 16GB, poželjno 32GB.

Računalo: DESK-ENG-007
Procesor: Intel i7-9700
Trenutno RAM: 8GB DDR4

IT je pregledao zahtjev i potvrdio da je računalo kompatibilno. Čeka se nabava RAM-a.', 
 'Na čekanju', 
 'Srednja', 
 '44444444-4444-4444-4444-444444444444', 
 '22222222-2222-2222-2222-222222222222',
 NULL,
 NOW() - INTERVAL '7 days',
 NOW() - INTERVAL '5 days'),

-- Riješena (Resolved) tickets
('t6666666-6666-6666-6666-666666666666', 
 'Email ne prima poruke od vanjskih adresa', 
 'Nije mi stigao nijedan email od klijenata zadnja 2 dana. Interni emailovi stižu normalno.

Nakon provjere, problem je bio u spam filteru koji je bio prekonfiguiran. IT je prilagodio postavke i testirao.

Svi emailovi sada stižu normalno. Problem riješen.', 
 'Riješena', 
 'Visoka', 
 '55555555-5555-5555-5555-555555555555', 
 '22222222-2222-2222-2222-222222222222',
 NULL,
 NOW() - INTERVAL '10 days',
 NOW() - INTERVAL '8 days'),

('t7777777-7777-7777-7777-777777777777', 
 'Zatražena promjena lozinke', 
 'Zaboravio sam lozinku za pristup sustavu. Trebam reset.

IT je izvršio reset lozinke i poslao privremenu lozinku na službeni email. Uspješno sam se prijavio i postavio novu lozinku.

Tiket se može zatvoriti.', 
 'Riješena', 
 'Niska', 
 '33333333-3333-3333-3333-333333333333', 
 '22222222-2222-2222-2222-222222222222',
 NULL,
 NOW() - INTERVAL '15 days',
 NOW() - INTERVAL '14 days'),

-- Zatvorena (Closed) tickets
('t8888888-8888-8888-8888-888888888888', 
 'Pisač ne ispisuje u boji', 
 'Pisač u sobi 305 ispisuje samo crno-bijelo iako dokument ima boje.

Tehničar je provjerio i ustanovio da je toneru za boju nestalo tinta. Zamijenjen novi toner, pisač radi ispravno.

Korisnik potvrdio da sve radi. Tiket zatvoren.', 
 'Zatvorena', 
 'Niska', 
 '44444444-4444-4444-4444-444444444444', 
 '22222222-2222-2222-2222-222222222222',
 NULL,
 NOW() - INTERVAL '20 days',
 NOW() - INTERVAL '18 days'),

('t9999999-9999-9999-9999-999999999999', 
 'Zahtjev za kreiranje novog korisničkog računa', 
 'Novi zaposlenik počinje raditi 15. siječnja. Potrebno kreirati:
- Email račun: luka.juric@flowops.hr  
- Pristup sustavu narudžbi
- Pristup CRM sustavu
- Mrežni disk dozvole

Ime: Luka Jurić
Pozicija: Prodajni predstavnik
Odjel: Prodaja

Sve postavljeno prema standardnom predlošku za prodajno osoblje. Račun aktivan, kredencijali poslani.', 
 'Zatvorena', 
 'Srednja', 
 '11111111-1111-1111-1111-111111111111', 
 '22222222-2222-2222-2222-222222222222',
 NULL,
 NOW() - INTERVAL '25 days',
 NOW() - INTERVAL '23 days'),

('t0000000-0000-0000-0000-000000000000', 
 'Problem s VPN vezom', 
 'Ne mogu se povezati na VPN za rad od kuće. Dobivam grešku "Authentication failed".

Provjereno s korisnikom - krivo je unosio lozinku (koristio staru). Nakon uputa za korištenje nove lozinke, VPN radi bez problema.

Korisnik potvrđuje da je problem riješen. Zatvoren.', 
 'Zatvorena', 
 'Srednja', 
 '55555555-5555-5555-5555-555555555555', 
 '22222222-2222-2222-2222-222222222222',
 NULL,
 NOW() - INTERVAL '30 days',
 NOW() - INTERVAL '29 days');

-- =====================================================
-- 6. TICKET HISTORY (Requirement 2.6)
-- =====================================================
INSERT INTO ticket_history (ticket_id, user_id, action, old_value, new_value, created_at) VALUES
-- History for ticket in progress
('t3333333-3333-3333-3333-333333333333', '55555555-5555-5555-5555-555555555555', 'created', NULL, 'Nova', NOW() - INTERVAL '3 days'),
('t3333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 'status_changed', 'Nova', 'U radu', NOW() - INTERVAL '2 days 18 hours'),
('t3333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 'assigned', NULL, 'Ana Kovačić', NOW() - INTERVAL '2 days 18 hours'),
('t3333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 'comment_added', NULL, 'Provjeravam performanse baze podataka', NOW() - INTERVAL '6 hours'),

-- History for resolved ticket
('t6666666-6666-6666-6666-666666666666', '55555555-5555-5555-5555-555555555555', 'created', NULL, 'Nova', NOW() - INTERVAL '10 days'),
('t6666666-6666-6666-6666-666666666666', '22222222-2222-2222-2222-222222222222', 'assigned', NULL, 'Ana Kovačić', NOW() - INTERVAL '9 days 20 hours'),
('t6666666-6666-6666-6666-666666666666', '22222222-2222-2222-2222-222222222222', 'status_changed', 'Nova', 'U radu', NOW() - INTERVAL '9 days 20 hours'),
('t6666666-6666-6666-6666-666666666666', '22222222-2222-2222-2222-222222222222', 'status_changed', 'U radu', 'Riješena', NOW() - INTERVAL '8 days'),

-- History for closed ticket
('t8888888-8888-8888-8888-888888888888', '44444444-4444-4444-4444-444444444444', 'created', NULL, 'Nova', NOW() - INTERVAL '20 days'),
('t8888888-8888-8888-8888-888888888888', '22222222-2222-2222-2222-222222222222', 'assigned', NULL, 'Ana Kovačić', NOW() - INTERVAL '19 days 22 hours'),
('t8888888-8888-8888-8888-888888888888', '22222222-2222-2222-2222-222222222222', 'status_changed', 'Nova', 'U radu', NOW() - INTERVAL '19 days 22 hours'),
('t8888888-8888-8888-8888-888888888888', '22222222-2222-2222-2222-222222222222', 'status_changed', 'U radu', 'Riješena', NOW() - INTERVAL '19 days'),
('t8888888-8888-8888-8888-888888888888', '22222222-2222-2222-2222-222222222222', 'status_changed', 'Riješena', 'Zatvorena', NOW() - INTERVAL '18 days');

-- =====================================================
-- 7. TICKET COMMENTS (Requirement 2.7)
-- =====================================================
INSERT INTO ticket_comments (ticket_id, author_id, content, created_at) VALUES
-- Comments on active ticket
('t3333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 
 'Primio sam tiket. Analiziram performanse baze podataka i log fileove poslužitelja.', 
 NOW() - INTERVAL '2 days 18 hours'),
('t3333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 
 'Primijetio sam da se problem pojavljuje kada je broj istovremenih korisnika veći od 50. Optimiziram query upite.', 
 NOW() - INTERVAL '1 day'),
('t3333333-3333-3333-3333-333333333333', '55555555-5555-5555-5555-555555555555', 
 'Hvala na informaciji. Mogu li pomoći s testiranjem kada budete spremni?', 
 NOW() - INTERVAL '20 hours'),
('t3333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 
 'Dodao sam indekse na najčešće korištene tablice. Testirajte performanse sutra u popodnevnim satima i javite rezultate.', 
 NOW() - INTERVAL '6 hours'),

-- Comments on waiting ticket
('t5555555-5555-5555-5555-555555555555', '22222222-2222-2222-2222-222222222222', 
 'Provjerio sam kompatibilnost - vaše računalo podržava do 64GB DDR4 RAM-a. Šaljem zahtjev za nabavu 32GB.', 
 NOW() - INTERVAL '6 days 20 hours'),
('t5555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111', 
 'Nabava je odobrena. Očekivani rok isporuke 3-5 radnih dana.', 
 NOW() - INTERVAL '5 days'),
('t5555555-5555-5555-5555-555555555555', '44444444-4444-4444-4444-444444444444', 
 'Odlično, hvala! Javite kada stigne.', 
 NOW() - INTERVAL '5 days'),

-- Comments on resolved ticket
('t6666666-6666-6666-6666-666666666666', '22222222-2222-2222-2222-222222222222', 
 'Provjerio sam spam filter postavke. Morate biti dodani na whitelist za domene vaših najvažnijih klijenata.', 
 NOW() - INTERVAL '9 days 18 hours'),
('t6666666-6666-6666-6666-666666666666', '55555555-5555-5555-5555-555555555555', 
 'Evo liste domena: @klijent1.hr, @klijent2.com, @partner3.de', 
 NOW() - INTERVAL '9 days'),
('t6666666-6666-6666-6666-666666666666', '22222222-2222-2222-2222-222222222222', 
 'Dodao sam sve domene na whitelist i prilagodio spam filter osjetljivost. Molim testirajte primanje emailova.', 
 NOW() - INTERVAL '8 days 12 hours'),
('t6666666-6666-6666-6666-666666666666', '55555555-5555-5555-5555-555555555555', 
 'Potvr đujem da emailovi sada stižu normalno! Hvala na brzoj intervenciji.', 
 NOW() - INTERVAL '8 days');

-- =====================================================
-- 8. WORKFLOW RULES (Requirement 19.5)
-- =====================================================
INSERT INTO workflow_rules (id, name, description, is_enabled, trigger_type, trigger_config, actions, created_by, created_at) VALUES
('w1111111-1111-1111-1111-111111111111',
 'Automatska dodjela hitnih tiketa',
 'Automatski dodjeljuje hitne tikete tehničaru s najmanje aktivnih tiketa',
 true,
 'ticket_created',
 '{"priority": "Hitna"}',
 '[
   {
     "type": "assign_technician",
     "config": {
       "assignmentStrategy": "least_loaded"
     }
   },
   {
     "type": "send_notification",
     "config": {
       "recipientRole": "Tehničar",
       "messageTemplate": "Novi hitan tiket dodijeljen: {{ticket.title}}"
     }
   }
 ]',
 '11111111-1111-1111-1111-111111111111',
 NOW() - INTERVAL '60 days'),

('w2222222-2222-2222-2222-222222222222',
 'Notifikacija pri rješavanju tiketa',
 'Obavještava kreatora tiketa kada je tiket označen kao riješen',
 true,
 'ticket_status_changed',
 '{"toStatus": "Riješena"}',
 '[
   {
     "type": "send_notification",
     "config": {
       "messageTemplate": "Vaš tiket \"{{ticket.title}}\" je riješen. Molimo potvrdite rješenje."
     }
   }
 ]',
 '11111111-1111-1111-1111-111111111111',
 NOW() - INTERVAL '55 days'),

('w3333333-3333-3333-3333-333333333333',
 'Eskalacija dugotrajnih tiketa',
 'Eskalira tikete koji su duže od 48 sati u statusu "U radu"',
 true,
 'time_scheduled',
 '{"cronExpression": "0 9 * * *"}',
 '[
   {
     "type": "send_notification",
     "config": {
       "recipientRole": "Administrator",
       "messageTemplate": "Tiket {{ticket.id}} u radu duže od 48 sati"
     }
   },
   {
     "type": "update_ticket_status",
     "config": {
       "newStatus": "Na čekanju"
     }
   }
 ]',
 '11111111-1111-1111-1111-111111111111',
 NOW() - INTERVAL '45 days');

-- =====================================================
-- 9. WORKFLOW EXECUTIONS (Requirement 4.5)
-- =====================================================
INSERT INTO workflow_executions (workflow_rule_id, trigger_data, status, error_message, executed_at) VALUES
-- Successful executions
('w1111111-1111-1111-1111-111111111111', 
 '{"ticketId": "t1111111-1111-1111-1111-111111111111", "priority": "Hitna"}', 
 'success', 
 NULL, 
 NOW() - INTERVAL '2 hours'),

('w2222222-2222-2222-2222-222222222222', 
 '{"ticketId": "t6666666-6666-6666-6666-666666666666", "oldStatus": "U radu", "newStatus": "Riješena"}', 
 'success', 
 NULL, 
 NOW() - INTERVAL '8 days'),

('w2222222-2222-2222-2222-222222222222', 
 '{"ticketId": "t7777777-7777-7777-7777-777777777777", "oldStatus": "U radu", "newStatus": "Riješena"}', 
 'success', 
 NULL, 
 NOW() - INTERVAL '14 days'),

('w3333333-3333-3333-3333-333333333333', 
 '{"scheduledTime": "2024-01-15T09:00:00Z"}', 
 'success', 
 NULL, 
 NOW() - INTERVAL '5 days'),

-- Partial execution (some actions failed)
('w1111111-1111-1111-1111-111111111111', 
 '{"ticketId": "t2222222-2222-2222-2222-222222222222", "priority": "Hitna"}', 
 'partial', 
 'Notification send failed - SMTP timeout', 
 NOW() - INTERVAL '10 days');

-- =====================================================
-- 10. AUDIT LOGS (Requirement 16.1, 16.2)
-- =====================================================
INSERT INTO audit_logs (user_id, action_type, resource_type, resource_id, details, ip_address, created_at) VALUES
-- Authentication events
('11111111-1111-1111-1111-111111111111', 'login', 'user', '11111111-1111-1111-1111-111111111111', 
 '{"email": "admin@flowops.hr", "success": true}', '192.168.1.100', NOW() - INTERVAL '2 hours'),
('22222222-2222-2222-2222-222222222222', 'login', 'user', '22222222-2222-2222-2222-222222222222', 
 '{"email": "tehnicar@flowops.hr", "success": true}', '192.168.1.101', NOW() - INTERVAL '3 hours'),
('33333333-3333-3333-3333-333333333333', 'login', 'user', '33333333-3333-3333-3333-333333333333', 
 '{"email": "ivan.novak@flowops.hr", "success": true}', '192.168.1.102', NOW() - INTERVAL '4 hours'),

-- Failed login attempts
(NULL, 'login_failed', 'user', NULL, 
 '{"email": "admin@flowops.hr", "reason": "invalid_password"}', '203.0.113.45', NOW() - INTERVAL '1 day'),
(NULL, 'login_failed', 'user', NULL, 
 '{"email": "unknown@test.com", "reason": "user_not_found"}', '203.0.113.45', NOW() - INTERVAL '1 day'),

-- Role changes
('11111111-1111-1111-1111-111111111111', 'role_changed', 'user', '22222222-2222-2222-2222-222222222222', 
 '{"oldRole": "Registrirani_Korisnik", "newRole": "Tehničar", "changedBy": "admin@flowops.hr"}', 
 '192.168.1.100', NOW() - INTERVAL '60 days'),

-- Ticket operations
('33333333-3333-3333-3333-333333333333', 'ticket_created', 'ticket', 't1111111-1111-1111-1111-111111111111', 
 '{"title": "Problem s pristupom bazi podataka", "priority": "Hitna"}', 
 '192.168.1.102', NOW() - INTERVAL '2 hours'),
('22222222-2222-2222-2222-222222222222', 'ticket_status_changed', 'ticket', 't3333333-3333-3333-3333-333333333333', 
 '{"oldStatus": "Nova", "newStatus": "U radu"}', 
 '192.168.1.101', NOW() - INTERVAL '2 days 18 hours'),
('22222222-2222-2222-2222-222222222222', 'ticket_assigned', 'ticket', 't3333333-3333-3333-3333-333333333333', 
 '{"assignedTo": "Ana Kovačić"}', 
 '192.168.1.101', NOW() - INTERVAL '2 days 18 hours'),

-- Announcement operations
('22222222-2222-2222-2222-222222222222', 'announcement_created', 'announcement', 'a1111111-1111-1111-1111-111111111111', 
 '{"title": "Planirano održavanje sustava - 25. siječnja 2025."}', 
 '192.168.1.101', NOW() - INTERVAL '7 days'),
('22222222-2222-2222-2222-222222222222', 'announcement_published', 'announcement', 'a1111111-1111-1111-1111-111111111111', 
 '{"publishedAt": "' || (NOW() - INTERVAL '5 days')::text || '"}', 
 '192.168.1.101', NOW() - INTERVAL '5 days'),

-- Workflow operations
('11111111-1111-1111-1111-111111111111', 'workflow_created', 'workflow', 'w1111111-1111-1111-1111-111111111111', 
 '{"name": "Automatska dodjela hitnih tiketa"}', 
 '192.168.1.100', NOW() - INTERVAL '60 days'),
('11111111-1111-1111-1111-111111111111', 'workflow_enabled', 'workflow', 'w1111111-1111-1111-1111-111111111111', 
 '{"enabled": true}', 
 '192.168.1.100', NOW() - INTERVAL '60 days'),

-- Asset operations
('22222222-2222-2222-2222-222222222222', 'asset_created', 'asset', 'as111111-1111-1111-1111-111111111111', 
 '{"name": "Glavni Web Poslužitelj", "type": "Hardware"}', 
 '192.168.1.101', NOW() - INTERVAL '80 days'),
('22222222-2222-2222-2222-222222222222', 'asset_status_changed', 'asset', 'as777777-7777-7777-7777-777777777777', 
 '{"oldStatus": "Active", "newStatus": "Maintenance"}', 
 '192.168.1.101', NOW() - INTERVAL '10 days');

-- =====================================================
-- 11. EXTERNAL SERVICE STATUS (Requirement 7.4)
-- =====================================================
INSERT INTO external_service_status (service_name, status, status_data, last_checked_at, cached_until) VALUES
('GitHub Status', 'operational', 
 '{"indicator": "none", "description": "All Systems Operational"}', 
 NOW() - INTERVAL '2 minutes', 
 NOW() + INTERVAL '3 minutes'),
('Cloudflare Status', 'operational', 
 '{"indicator": "none", "description": "All Systems Operational"}', 
 NOW() - INTERVAL '3 minutes', 
 NOW() + INTERVAL '2 minutes');

-- =====================================================
-- Summary
-- =====================================================
-- Demo accounts created:
--   - admin@flowops.hr (Administrator) - Password: FlowOps2024!
--   - tehnicar@flowops.hr (Tehničar) - Password: FlowOps2024!
--   - ivan.novak@flowops.hr (Registrirani_Korisnik) - Password: FlowOps2024!
--   - petra.babic@flowops.hr (Registrirani_Korisnik) - Password: FlowOps2024!
--   - josip.maric@flowops.hr (Registrirani_Korisnik) - Password: FlowOps2024!
--
-- Seed data includes:
--   - 5 users across all roles
--   - 4 announcement categories
--   - 5 published announcements with Croatian content
--   - 8 IT assets (servers, network, software)
--   - 10 tickets in various statuses
--   - Ticket history and comments
--   - 3 workflow automation rules
--   - Workflow execution history
--   - Comprehensive audit logs
--   - External service status cache
--
-- All data uses Croatian language and realistic scenarios
-- suitable for 25-minute demonstration.
-- =====================================================
