# FlowOps Presentation - Speaker Notes

**Detaljirane bilješke za svaки slajd - što reći i kako to reći**

---

## Slide 1: Naslovnica (0:00 - 0:30)

### Što prikazuje slajd:
- FlowOps naslov
- Podnaslov: "IT Operativna Platforma i Workflow Automatizacija"
- "Prezentacija projekta - 25-minutna demonstracija"

### Što reći:

**Opening (15 sekundi):**
> "Dobro jutro / Dobro došli svima! Hvala što ste tu. Moje ime je [IME] i danas ću vam predstaviti FlowOps - IT operativnu platformu koju smo razvili."

**Setup Expectations (15 sekundi):**
> "Prezentacija će trajati 25 minuta. Prvih 10 minuta ću proći kroz ključne koncepte i arhitekturu, zatim ćemo vidjeti live demonstraciju glavnih funkcionalnosti, i na kraju ostavit ćemo vrijeme za pitanja."

**Transition:**
> "Započnimo!"

[Pritisnite → za sljedeći slajd]

---

## Slide 2: Što je FlowOps? (0:30 - 2:30)

### Što prikazuje slajd:
- Definicija FlowOps-a
- 6 glavnih područja (bullet points)
- Ciljna grupa

### Što reći:

**Problem Statement (30 sekundi):**
> "FlowOps rješava problem fragmentiranih IT operacija. Mnoge organizacije koriste različite alate za ticketing, asset management, obavještavanje - što rezultira neučinkovitošću i gubitkom podataka."

**Solution (45 sekundi):**
> "FlowOps je **sveobuhvatna platforma** koja centralizira sve aspekte IT operacija u jednom mjestu:"

[Pročitaj bullet points, ali dodaj kontekst:]

- **Ticket Management:** "Za praćenje i rješavanje IT incidenata i zahtjeva"
- **Asset Management:** "Evidencija cijele IT opreme organizacije"
- **Interno obavještavanje:** "CMS za objave koje mogu vidjeti svi zaposlenici"
- **Workflow automatizacija:** "Automatizacija repetitivnih zadataka"
- **External monitoring:** "Praćenje statusa vanjskih servisa kao GitHub, AWS"

**Target Audience (30 sekundi):**
> "Ciljna grupa su IT odjeli srednjih i velikih organizacija - oni koji upravljaju s 50+ zaposlenika, imaju veliki volumen IT zahtjeva, i trebaju strukturirano rješenje umjesto razasutih Excel tablica i email-ova."

**Transition:**
> "Pogledajmo što FlowOps nudi kao ključne funkcionalnosti."

---

## Slide 3: Ključne Značajke (2:30 - 4:30)

### Što prikazuje slajd:
- 6 feature cards u grid layoutu
- Svaka kartica ima ikonu, naslov, opis

### Što reći:

**Introduction (15 sekundi):**
> "FlowOps ima 6 glavnih modula, svaki dizajniran za specifični aspekt IT operacija."

**Go through each feature (30 sekundi svaki):**

**🎫 Ticket Management:**
> "Ticket management je srce platforme. Kompletan lifecycle od kreiranja ticketa, dodjeljivanja tehničaru, praćenja statusa, komentiranja, sve do rješavanja i analize. Sve s detaljnom poviješću i SLA praćenjem."

**📢 CMS za Objave:**
> "Interni content management system za obavještavanje zaposlenika. IT odjel može objavljivati vijesti o planiranim održavanjima, sigurnosnim politikama, novim aplikacijama. S kategorijama, draft/publish workflowom, i javnom vidljivošću."

**⚡ Workflow Automation:**
> "Ovo je gdje platforma postaje jako moćna. Napredni automation engine koji može automatski reagirati na događaje - primjerice, automatski dodijeliti tehničara za hitne tickete, poslati notifikacije za tickete koji nisu ažurirani dugo, ili generirati dnevna izvješća."

**🔐 RBAC Security:**
> "Sigurnost na više razina. 4 korisničke uloge s preciznom kontrolom pristupa, JWT autentifikacija, kompletan audit log, i zaštita od najčešćih web ranjivosti."

**💻 Asset Management:**
> "Evidencija cijele IT opreme - od servera, laptopa, do softwarskih licenci. Praćenje kroz cijeli lifecycle, povezivanje s ticketima, warranty tracking."

**📊 Dashboard & Analytics:**
> "Real-time statistike i monitoring. Dashboard prikazuje trenutno stanje svih ticketa, nedavne aktivnosti, i integrira vanjske servise za praćenje statusa."

**Transition:**
> "Sve ove funkcionalnosti su moguće zahvaljujući modernoj tehničkoj arhitekturi koju ćemo sada pogledati."

---

## Slide 4: Tehnička Arhitektura (4:30 - 6:30)

### Što prikazuje slajd:
- Tech stack items (Frontend, Backend, Baza, Auth, Integracije)
- ASCII arhitektura dijagram

### Što reći:

**Introduction (20 sekundi):**
> "FlowOps je izgrađen na modernom, production-ready tech stacku koji je skalabilan i maintainable."

**Frontend (30 sekundi):**
> "Frontend je React 18 aplikacija s najnovijim features - funkcionalnim komponentama, hooks, context API za state management. Koristimo Vite kao build tool koji je znatno brži od starijeg Create React App-a. Tailwind CSS za utility-first styling omogućava brz development i konzistentan dizajn."

**Backend (30 sekundi):**
> "Backend je Node.js s Express framework-om. RESTful API dizajn sa clear endpoint strukturom na /api/v1. JWT middleware za autentifikaciju, RBAC middleware za autorizaciju, i dodatni middleware-i za validaciju, error handling, rate limiting."

**Database (30 sekundi):**
> "Za bazu koristimo Supabase - managed PostgreSQL service. Ovo nam daje enterprise-level database bez potrebe za održavanjem vlastitih servera. Koristimo migrations za verzioniranje schema, što omogućava siguran deployment i rollback."

**Integration Layer (20 sekundi):**
> "Platforma se integrira s vanjskim servisima preko REST API-ja - trenutno GitHub Status API, ali arhitektura omogućava laku integraciju dodatnih servisa."

[Pokaži na dijagram]
> "Ovo je high-level arhitektura: Browser klijent komunicira s React frontendom preko HTTPS-a, React komunicira s Node.js backendom preko REST API-ja, i backend komunicira s Supabase PostgreSQL bazom preko SQL-a."

**Transition:**
> "Važan aspekt svake enterprise platforme je sigurnost i kontrola pristupa. Pogledajmo kako FlowOps implementira korisničke uloge."

---

## Slide 5: Korisničke Uloge (6:30 - 8:30)

### Što prikazuje slajd:
- 4 role cards u grid layoutu
- Svaka s različitom bojom

### Što reći:

**Introduction (20 sekundi):**
> "FlowOps implementira Role-Based Access Control s 4 razine ovlasti. Svaka razina ima postupno veće ovlasti."

**👤 Posjetitelj (30 sekundi):**
> "Najniža razina. Ovo je javni pristup bez potrebe za autentifikacijom. Posjetitelji mogu vidjeti samo objavljene objave. Ovo je korisno za organizacije koje žele javno komunicirati planirana održavanja ili vijesti."

**📝 Registrirani Korisnik (30 sekundi):**
> "Kad se korisnik registrira, automatski dobiva ovu ulogu. Može kreirati svoje tickete za IT podršku, pregledavati svoje tickete, komentirati na svojim ticketima. Ovo je tipična uloga za zaposlenike koji trebaju prijaviti IT probleme."

**🔧 Tehničar (40 sekundi):**
> "Tehničari imaju operativne ovlasti. Mogu vidjeti SVE tickete, ne samo svoje. Mogu ih dodjeljivati sebi ili drugim tehničarima, mijenjati statuse, komentirati. Također mogu kreirati i publicirati objave, i upravljati IT opremom. Ovo je uloga za IT support tim."

**⚙️ Administrator (40 sekundi):**
> "Puna kontrola nad sustavom. Sve ovlasti tehničara plus: upravljanje korisnicima, mijenjanje uloga, kreiranje i konfiguriranje workflow automatizacija, pristup audit logu. Ovo je uloga za IT managera ili system administratora."

**Security Note (20 sekundi):**
> "Važno je napomenuti - svaka uloga je enforcirana na backend API-ju, ne samo na frontendu. Nije moguće zaobići ovlasti manipuliranjem web stranice."

**Transition:**
> "Sada kada razumijemo strukturu platforme, vrijeme je za demonstraciju. Prođimo kroz demo plan."

---

## Slide 6-7: Demo Plan (8:30 - 11:00)

### Što prikazuju slajdovi:
- Slide 6: Demo dijelovi 1-3 (0-13 min)
- Slide 7: Demo dijelovi 4-8 (13-25 min)

### Što reći:

**Introduction (20 sekundi):**
> "Demo je strukturiran u 8 dijelova koji pokrivaju sve glavne funkcionalnosti. Planirano trajanje je 15 minuta, što nam ostavlja vrijeme za detalje i pitanja."

**Quick Overview (Slide 6) (1 minuta):**
> "Prvi dio - Public interface i registracija - gdje pokazujemo landing page, javne objave, i kako se korisnik registrira."
> 
> "Drugi dio - Ticket management - srce platforme. Kreiranje ticketa kao korisnik, zatim login kao tehničar, dodjeljivanje i rješavanje ticketa."
>
> "Treći dio - Announcement CMS - kako tehničari i admini kreiraju i publiciraju interne objave s kategorijama."

[Pritisnite → za Slide 7]

**Quick Overview (Slide 7) (1 minuta):**
> "Četvrti dio - Workflow automation - najnapredniji feature. Kreiranje pravila koja automatski izvršavaju akcije."
>
> "Peti dio - Asset management - evidencija IT opreme i povezivanje s ticketima."
>
> "Šesti dio - User administration - upravljanje korisnicima i pregled audit loga."
>
> "Sedmi dio - Dashboard i external services - real-time statistike i monitoring vanjskih servisa."
>
> "Osmi dio - Responsive design - kako platforma izgleda na mobilnim uređajima."

**Decision Point:**

**Opcija A - Ako imaš LIVE APP spremnu:**
> "Sada ću vam pokazati sve ovo uživo. Preskoči ću detaljne slajdove i ići ću direktno u aplikaciju."

[Preskočite na live demo - koristi DEMO_WORKFLOW.md kao guide]
[Nakon live demo, vrati se na Slide 12 za tehničke detalje]

**Opcija B - Ako NEMA live app ili pure prezentacija:**
> "Prođimo kroz detalje svakog modula kako biste vidjeli što platforma nudi."

[Nastavi na Slide 8]

---

## Slide 8: Workflow Engine (11:00 - 13:30)

### Što prikazuje slajd:
- Feature grid s Triggeri, Akcije, Primjeri

### Što reći:

**Introduction (20 sekundi):**
> "Workflow automation engine je ono što FlowOps izdvaja od običnih ticketing sistema. Ovo je napredna automatizacija IT procesa."

**Triggeri (40 sekundi):**
> "Workflow može biti pokrenut na dva načina:"
>
> "Event-based triggeri - reagiraju na događaje u sustavu. Npr. kad se kreira ticket, kad se promijeni status, kad se dodijeli tehničar. To omogućava automatsko reagiranje na akcije korisnika."
>
> "Time-based triggeri - izvršavaju se prema rasporedu. Koristimo cron expression format - mogu se pokretati jednom dnevno, svaki ponedjeljak, svakih 15 minuta, što god treba."

**Akcije (40 sekundi):**
> "Kad se workflow pokrene, može izvršiti jednu ili više akcija:"
>
> "Pošalji obavijest - email ili in-app notifikaciju korisnicima ili tehničarima."
> "Promijeni status - automatski pomakni ticket kroz statuse."
> "Dodijeli tehničara - round-robin ili least-loaded strategija."
> "Kreiraj objavu - automatski objavi na platformi."
> "Webhook poziv - integriraj s vanjskim sistemima."

**Primjeri (1 minuta):**
> "Pogledajmo realne primjere upotrebe:"
>
> **Auto-eskalacija:** "Ticket s visokim prioritetom se automatski dodjeljuje dostupnom tehničaru čim se kreira. Štedi vrijeme i osigurava brzo reagiranje."
>
> **SLA monitoring:** "Ako je ticket otvoren duže od 48 sati bez ažuriranja, automatski šalje upozorenje manageru i kreira reminder objavu."
>
> **Dnevna izvješća:** "Svaki radni dan u 9 ujutro, automatski generira i šalje izvješće o stanju svih ticketa - koliko otvorenih, koliko u radu, prosječno vrijeme rješavanja."
>
> **External monitoring:** "Prati status GitHub servisa. Ako status padne na 'down', automatski kreira ticket i publicira objavu da korisnici znaju za problem."

**Transition:**
> "Sve ove automatizacije rade u pozadini dok se osigurava maksimalna sigurnost sustava. Pogledajmo kako."

---

## Slide 9: Sigurnost (13:30 - 15:30)

### Što prikazuje slajd:
- Lista sigurnosnih mjera
- Audit log highlight box

### Što reći:

**Introduction (20 sekundi):**
> "Sigurnost je kritična za bilo koju enterprise platformu. FlowOps implementira multi-layer sigurnosni pristup."

**Authentication & Authorization (1 minuta):**
> **JWT tokeni:** "Koristimo JSON Web Tokens za autentifikaciju. Tokeni imaju 24-satni expiry, što znači da se korisnik mora re-autentificirati svaki dan. Ovo balansira sigurnost i user experience."
>
> **Bcrypt hashing:** "Lozinke nikad nisu pohranjene u plain text-u. Koristi se bcrypt algoritam s 12 salt rounds - to znači da čak i da netko ukrade bazu podataka, lozinke su praktički nemoguće dekriptirati."
>
> **RBAC:** "Svaki API endpoint provjerava ulogu korisnika. Frontend prikazuje samo dostupne opcije, ali backend ENFORCIRA pristup. Nemoguće je zaobići ovlasti."

**Common Web Vulnerabilities (1 minuta):**
> **SQL Injection:** "Koristimo parametrizirane upite i ORM koji automatski escapea input. Testirali smo s klasičnim SQL injection payloadima - sve blokirano."
>
> **XSS Prevention:** "Svi user inputi se sanitiziraju prije prikaza. React automatski escapea output, ali imamo dodatne slojeve zaštite."
>
> **Rate Limiting:** "API ima rate limiting koji sprječava brute-force napade. Npr., maksimalno 5 neuspjelih login pokušaja u 15 minuta prije temporary ban-a."

**Audit Logging (40 sekundi):**
[Pokaži na highlight box]
> "Svaka sigurnosno relevantna akcija se logira u audit log:"
> "Timestamp - točno kada se dogodilo"
> "Korisnik - tko je izvršio akciju"
> "Akcija - što je napravljeno"
> "Resurs - na čemu"
> "Detalji - stare i nove vrijednosti"
> "IP adresa i user agent - za forensic analysis"
>
> "Ovo omogućava compliance s sigurnosnim politikama i istragu u slučaju problema."

**Transition:**
> "Sa sigurnošću pod kontrolom, vratimo se na funkcionalnosti. Detaljnije o ticket management sistemu."

---

## Slide 10: Ticket Management Detalji (15:30 - 17:30)

### Što prikazuje slajd:
- 4 feature cards: Statusi, Prioriteti, Značajke, Praćenje

### Što reći:

**Introduction (15 sekundi):**
> "Ticket management je najkorišteniji modul platforme. Pogledajmo detalje."

**Statusi (30 sekundi):**
> "Ticket prolazi kroz životni ciklus od 5 statusa:"
> "Nova - tek kreiran ticket, čeka dodjelu"
> "U radu - tehničar je preuzeo i radi na rješenju"
> "Na čekanju - potreban je input od korisnika ili vanjskog faktora"
> "Riješena - problem je riješen, čeka potvrdu korisnika"
> "Zatvorena - finalni status, arhivirano"

**Prioriteti (25 sekundi):**
> "4 razine prioriteta pomažu tehničarima da organiziraju rad:"
> "Niska, Srednja, Visoka, Hitna. Workflow pravila mogu automatski reagirati na prioritet - npr. hitni ticketi se automatski eskaliraju."

**Značajke (45 sekundi):**
> "Ticket system ima sve što moderno IT helpdesk rješenje treba:"
> 
> "Dodjeljivanje tehničarima - manual ili automatsko putem workflow-a"
> "Komentari - komunikacija između korisnika i tehničara, svi komentari su vremenski označeni"
> "Povezivanje s opremom - kad ticket se odnosi na specifičnu opremu, link omogućava brz pristup informacijama"
> "Attachments - mogućnost uploada screenshots-a, log file-ova"
> "Email notifikacije - putem workflow-a kad se promijeni status"

**Praćenje (45 sekundi):**
> "Kompletan tracking i analytics:"
>
> "Povijest promjena - svaka izmjena statusa, prioriteta, dodjele je zabilježena s timestampom i korisnikom"
> "SLA tracking - možete postaviti SLA ciljeve (npr. riješi u 24h za visoki prioritet) i pratiti compliance"
> "Time to resolution - mjerite prosječno vrijeme rješavanja po tipu problema"
> "Statistike po tehničaru - vidite workload i performance svakog tehničara"
> "Izvještaji - generirajte mjesečne, tjedne ili custom izvještaje"

**Transition:**
> "Dashboard nam daje pregled svega što se događa. Pogledajmo."

---

## Slide 11: Dashboard i Analytics (17:30 - 19:30)

### Što prikazuje slajd:
- 3 stat cards s primjerima brojeva
- Lista dashboard komponenti

### Što reći:

**Introduction (15 sekundi):**
> "Dashboard je prvo što korisnik vidi kad se logira. Personaliziran je ovisno o ulozi."

**Statistics (30 sekundi):**
[Pokaži na stat cards]
> "Real-time statistike direktno iz baze podataka:"
> "45 aktivnih ticketa - trenutno otvorenih ili u radu"
> "12 u radu - koliko ih tehničari trenutno rješavaju"
> "120 riješeno ovaj mjesec - pokazuje produktivnost tima"
>
> "Ove brojke se ažuriraju svaki put kad se kreira ili izmijeni ticket."

**Dashboard Komponente (1 minuta 15 sekundi):**

**Ticket Statistics:** "Breakdown po statusu, prioritetu, tehničaru. Npr. možete vidjeti da imate 8 novih ticketa koji čekaju dodjelu, ili da Ivan ima 15 ticketa u radu dok Petra ima 8."

**Recent Activity:** "Timeline zadnjih 10-20 aktivnosti - tko je kreirao ticket, tko je komentirao, koje statuse su promijenjeni. Daje osjećaj što se trenutno događa u organizaciji."

**Latest Announcements:** "5 najnovijih objava prikazane na dashboardu. Korisnici ne moraju ići na posebnu stranicu da vide nove vijesti."

**External Services Status:** "Real-time monitoring vanjskih servisa. Npr. pokazuje status GitHuba, AWS-a, ili bilo kojeg servisa koji prati vaša organizacija. Ako je nešto down, odmah je vidljivo."

**User Statistics (Admin):** "Administratori vide dodatne statistike - ukupan broj korisnika, breakdown po ulogama, nedavne registracije."

**Performance Metrics:** "Prosječno vrijeme rješavanja ticketa, zadovoljstvo korisnika (ako implementirate rating system), najčešći tipovi problema."

**Transition:**
> "Sve ove funkcionalnosti su moguće zahvaljujući pažljivo dizajniranoj tehničkoj implementaciji. Pogledajmo detalje."

---

## Slide 12: Tehnički Detalji (19:30 - 21:30)

### Što prikazuje slajd:
- Frontend lista tehnologija
- Backend lista tehnologija

### Što reći:

**Introduction (15 sekundi):**
> "Za sve developere u publici, hajde da prođemo kroz tehnički stack u detalje."

**Frontend (1 minuta):**
> **React 18+:** "Najnovija verzija Reacta s funkcionalnim komponentama i hooks. Nema class komponenti, sve je moderne, čiste funkcije."
>
> **Vite:** "Build tool nove generacije. Dev server startuje u manje od sekunde, hot module replacement je instant. Značajno brže od Webpack-a ili Create React App-a."
>
> **React Router v6:** "Client-side routing s novim API-jem. Lazy loading routea za bolji initial load performance."
>
> **Context API:** "Za global state management. Izbjegavamo Redux jer nam nije potrebna ta kompleksnost za ovaj scope projekta."
>
> **Axios:** "HTTP klijent s interceptorima za automatsko dodavanje JWT tokena, centralizirani error handling."
>
> **Tailwind CSS:** "Utility-first CSS framework. Omogućava brz development bez pisanja custom CSS-a. Rezultira u malom bundle sizeu zbog purge-a neiskorištenih stilova."
>
> **date-fns:** "Lightweight alternativa Moment.js-u. Potpuna podrška za hrvatsku lokalizaciju datuma - format dd.MM.yyyy., imena mjeseci na hrvatskom."

**Backend (1 minuta):**
> **Node.js 18+ i Express:** "Stabilan, production-proven stack. Express za routing i middleware."
>
> **RESTful API:** "Clean API dizajn s verzioniranjem /api/v1. Omogućava buduće v2 bez breaking changesa."
>
> **JWT middleware:** "Automatski verificira JWT token na svakom protektiranom endpointu. Ako token je invalid ili expired, vraća 401."
>
> **RBAC middleware:** "Nakon JWT verifikacije, provjerava da li korisnik ima potrebnu ulogu za endpoint. Npr. /api/v1/admin/users zahtijeva Administrator ulogu."
>
> **Express-validator:** "Validacija svih API inputa. Sprječava invalid data od dolaska do baze. Npr. provjerava email format, strength lozinke, required fields."
>
> **Node-cron:** "Za scheduled tasks - izvršavanje time-based workflow pravila."
>
> **Axios:** "Za pozive vanjskim API-jima kao GitHub Status."

**Transition:**
> "Svi ovi komponenti komuniciraju s bazom podataka. Pogledajmo schema."

---

## Slide 13: Database Schema (21:30 - 23:00)

### Što prikazuje slajd:
- Lista 10 glavnih tablica
- Database features highlight

### Što reći:

**Introduction (15 sekundi):**
> "Supabase PostgreSQL baza podataka s 10 glavnih tablica koje čuvaju sve aplikacijske podatke."

**Key Tables (1 minuta 15 sekundi):**

Prođi kroz svaku tablicu, ali brzo:

> **users** - "Korisnički računi. Email, hashed password, uloga, ime, status."
>
> **tickets** - "Srce baze. Naslov, opis, status, prioritet, creator, assignee, timestamps."
>
> **ticket_history** - "Svaka promjena ticketa je novi red. Omogućava puni audit trail i mogućnost 'rewind' funkcionalnosti."
>
> **ticket_comments** - "Komunikacija na ticketima. Author, sadržaj, timestamp."
>
> **announcements** - "Objave s draft/published statusom, kategorijom, autorom."
>
> **announcement_categories** - "Kategorizacija s nazivom i custom bojom."
>
> **assets** - "IT oprema. Tip, status, serial number, lokacija, warranty."
>
> **workflow_rules** - "Definicije automatizacija. Trigger type, config, actions u JSON formatu."
>
> **workflow_executions** - "Log svakog izvršavanja workflow-a. Status, error message, timestamp."
>
> **audit_logs** - "Sigurnosni log. Svaka važna akcija, tko, kada, što, IP adresa."

**Database Features (30 sekundi):**
[Pokaži na highlight box]
> "Schema koristi best practice-se:"
> "Foreign key constraintsi osiguravaju referential integrity - ne možete izbrisati korisnika koji ima tickete."
> "Indexi na često pretraživanim kolonama - email, status, timestamps - za brzo query performance."
> "Check constraintsi enforciraju validne vrijednosti - npr. status mora biti jedan od 5 definiranih."
> "Timestamps svugdje - created_at, updated_at automatski."
> "Soft delete support - deleted_at kolona umjesto hard delete-a gdje je potrebno."

**Transition:**
> "S ovakvom arhitekturom i bazom, platforma je spremna za deployment u production. Pogledajmo kako."

---

## Slide 14: Deployment i Skaliranje (23:00 - 25:00)

### Što prikazuje slajd:
- 4 feature cards: Frontend, Backend, Database, Monitoring deployment
- Hardware requirements

### Što reći:

**Introduction (15 sekundi):**
> "FlowOps je dizajniran za jednostavan deployment i horizontalno skaliranje kako organizacija raste."

**Frontend Deployment (30 sekundi):**
> "Frontend se buildа s `npm run build` koji stvara optimizirane statičke fileove - HTML, CSS, JavaScript."
> "Ovi fileovi se mogu servirati s bilo kojeg CDN-a - Netlify, Vercel, AWS CloudFront + S3."
> "Automatic SSL certificate, global edge caching, instant deploys."
> "Frontend se može deployati potpuno odvojeno od backenda."

**Backend Deployment (30 sekundi):**
> "Backend se može deployati na nekoliko načina:"
> "Docker containerization - cijela aplikacija u containeru, lako za deployment na Kubernetes, AWS ECS, ili bilo koju container platformu."
> "Direktan Node.js deployment na VM-u ili PaaS-u kao Heroku."
> "Horizontalno skaliranje - stateless JWT autentifikacija omogućava pokretanje multiple instanci iza load balancera."
> "Auto-scaling groups mogu automatski dodavati ili uklanjati instance based on load."

**Database (30 sekundi):**
> "Supabase je managed service, što znači da se brine o:"
> "Automatskim backup-ima - daily s point-in-time recovery."
> "Replication za high availability."
> "Connection pooling za bolji performance s multiple backend instancama."
> "Opcija: Self-host PostgreSQL ako preferirate potpunu kontrolu."

**Monitoring (30 sekundi):**
> "Production setup treba monitoring:"
> "Application logs aggregirani u centralni sistem - ELK stack ili CloudWatch."
> "Error tracking - Sentry za catching i notifikacije o errorima."
> "Performance metrics - response times, throughput, database query performance."
> "Uptime monitoring - Pingdom ili UptimeRobot za alerting ako platform padne."
> "Alert system - automatske notifikacije za critical events."

**Hardware Requirements (30 sekundi):**
[Pokaži na requirements text]
> "Za 100+ concurrent users:"
> "Backend instance: 2 vCPU-a, 4GB RAM-a, 20GB storage - ovo je za jednu instancu, možete imati više."
> "Database: PostgreSQL 14+, 4GB RAM minimum."
> "Load balancer ispred backend instanci za distribuciju traffica."
>
> "Ova konfiguracija može handlati several hundred concurrent users. Ako treba više, samo dodajte backend instance - arhitektura to podržava."

**Transition:**
> "I to je FlowOps platforma. Zaključimo."

---

## Slide 15: Zaključak (25:00 - 26:00)

### Što prikazuje slajd:
- "Hvala na pažnji!"
- "FlowOps - Moderna IT Operativna Platforma"
- Checkmarke za key achievements
- "Pitanja?"

### Što reći:

**Summary (30 sekundi):**
> "Zahvaljujem vam na pažnji. U zadnjih 25 minuta prošli smo kroz kompletan FlowOps - IT operativnu platformu koja objedinjuje ticket management, asset management, objavljivanje, workflow automatizaciju, sve s enterprise-level sigurnošću i skalabilnošću."

**Key Takeaways (20 sekundi):**
[Pokaži na checkmarke]
> "Demonstrirali smo svih 8 glavnih funkcionalnosti."
> "Vidjeli smo production-ready arhitekturu koja se može deployati već danas."
> "Sigurnost i skalabilnost su ugrađeni od početka, ne dodani naknadno."
> "I sve je 100% na hrvatskom jeziku - što je rijetkost za IT sustave."

**Call to Action (10 sekundi):**
> "Platforma je funkcionalna, testirana, i spremna za korištenje."
> [Ako je open source] "Kod je dostupan na GitHub-u."
> [Ako tražite feedback] "Jako bih cijenio vaš feedback i sugestije."

**Q&A Opening (5 sekundi):**
> "Sada - imate li pitanja? O čemu god želite - tehničke detalje, implementacija, deployment, buduće mogućnosti - slobodno pitajte."

[Pauziraj i čekaj pitanja]

---

## Q&A Tips

### Kad te pita question:

**1. Slušaj pažljivo cijelo pitanje** - ne prekidaj

**2. Paraphrase za klarifikaciju:**
> "Ako sam dobro razumio, pitate o [paraphrase pitanja]. Je li to točno?"

**3. Odgovori strukturirano:**
- Kratak odgovor prvo (yes/no ili key point)
- Zatim elaboracija ako je potrebno
- Ako ne znaš: "To je odlično pitanje. Trenutno ne znam točan odgovor, ali mogu provjeriti i javiti vam se."

**4. Provjeri je li odgovor zadovoljavajući:**
> "Odgovara li to na vaše pitanje?"

### Česte taktike:

**Za tehničko pitanje koje je previše duboko:**
> "To je detaljno implementacijsko pitanje. Mogu vam pokazati relevantni kod ili poslati dokumentaciju nakon prezentacije."

**Za feature koji ne postoji ali bi mogao:**
> "Trenutno nemamo tu funkcionalnost, ali arhitektura omogućava jednostavnu integraciju. Mogu demonstrirati kako bi se to dodalo."

**Za komparaciju s drugim platformama:**
> "Svaka platforma ima svoje prednosti. FlowOps se fokusira na [naglasi unique value]. Za [drugi tool], mogli bi biti jači u [priznaj gdje su bolji], ali mi nude [naše prednosti]."

---

## Backup Plans

### Ako prekoračiš vrijeme (>25 min):

**Brzo zaključi:**
> "Vidim da smo prekoračili planirano vrijeme. Zaključit ću sada, ali ostanite tu ako imate pitanja - rado ću nastaviti nakon što završimo službeni dio."

### Ako završiš prerano (<20 min):

**Produbi Q&A:**
> "Imamo još nekoliko minuta. Ima li dodatnih pitanja? Mogu detaljnije objasniti bilo koji segment koji vas zanima."

**Ili ponudi live demo:**
> "Ako imate vrijeme, mogu pokazati bilo koji feature uživo u aplikaciji."

### Ako netko postavi hostile pitanje:

**Ostani miran i profesionalan:**
> "Razumijem vašu zabrinutost. [Acknowledge valid point]. Ovako smo to riješili: [explain]."

**Ne biti defenzivan**, priznaj limitacije gdje postoje:
> "Imate pravo, to je trenutno limitacija. Planirano je za budući development. Trenutno, workaround je [X]."

---

**🎯 End of Speaker Notes**

**Remember:**
- Sporo i jasno govorite
- Održavajte entuzijazam
- Pauzirajte za pitanja
- Osmijeh!

**You've got this! 🚀**
