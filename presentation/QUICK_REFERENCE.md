# FlowOps Presentation - Quick Reference Card

**📋 Isprintaj ovu stranicu i imaj je uz sebe tijekom prezentacije!**

---

## 🎯 Prezentacija: 15 Slajdova, ~25 minuta

### Navigacija Prezentacije
- **→** ili **Space**: Sljedeći slajd
- **←**: Prethodni slajd
- **F11**: Fullscreen toggle
- **Ctrl + +/-**: Zoom in/out

---

## 🔑 Demo Pristupni Podaci

| Uloga | Email | Password |
|-------|-------|----------|
| **Admin** | admin@flowops.hr | FlowOps2024! |
| **Tehničar** | tehnicar@flowops.hr | FlowOps2024! |
| **Korisnik** | ivan.novak@flowops.hr | FlowOps2024! |

---

## 📊 Struktura Prezentacije

| # | Slajd | Vrijeme | Ključne Točke |
|---|-------|---------|---------------|
| 1 | Naslovnica | 0:30 | Dobrodošlica, uvod |
| 2 | Što je FlowOps? | 2:00 | 6 glavnih područja, ciljna grupa |
| 3 | Ključne značajke | 2:00 | Ticket, CMS, Workflow, RBAC, Asset, Dashboard |
| 4 | Arhitektura | 2:00 | React+Vite, Node+Express, Supabase |
| 5 | Korisničke uloge | 2:00 | 4 role: Posjetitelj → Registrirani → Tehničar → Admin |
| 6-7 | Demo plan | 3:00 | 8 dijelova demo-a, timingovi |
| 8 | Workflow engine | 2:30 | Triggeri, akcije, primjeri |
| 9 | Sigurnost | 2:00 | JWT, RBAC, Audit log, zaštite |
| 10 | Ticket system | 2:00 | Statusi, prioriteti, tracking |
| 11 | Dashboard | 2:00 | Real-time stats, analytics |
| 12 | Tech detalji | 2:00 | Frontend/backend stack |
| 13 | Database | 1:30 | 10 tablica, schema |
| 14 | Deployment | 2:00 | Skaliranje, infrastructure |
| 15 | Zaključak | 1:00 | Hvala, Q&A |

**⏱️ TOTAL: ~25 minuta**

---

## 🎬 Live Demo Flow (Ako demonstriraš uživo)

### ✅ Pre-Demo Setup (5 minuta prije)
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend  
npm run dev
```
✓ Otvori http://localhost:5173
✓ Testiraj login
✓ Clear browser cache

---

### 🚀 Demo Dijelovi (15 minuta)

| # | Feature | Vrijeme | Akcija |
|---|---------|---------|--------|
| 1 | Public & Registracija | 2 min | Landing → Objave → Registracija |
| 2 | Ticket Management | 3 min | Kreiraj ticket → Login tehničar → Dodijeli → Riješi |
| 3 | Announcement CMS | 2 min | Kategorija → Nova objava → Publish |
| 4 | Workflow Automation | 3 min | Pregled → Kreiraj rule → Test |
| 5 | Asset Management | 1 min | Inventar → Dodaj opremu → Link s ticketom |
| 6 | Admin Features | 2 min | Korisnici → Promijeni ulogu → Audit log |
| 7 | Dashboard | 1 min | Statistike → External services |
| 8 | Responsive | 1 min | F12 → Mobile view |

**⏱️ Targetiraj 2-3 minute po dijelu, maksimum 15 minuta ukupno**

---

## 💡 Ključne Poruke Za Svaki Slajd

### Slajd 2: Što je FlowOps?
> "FlowOps je sveobuhvatna IT operativna platforma koja centralizira upravljanje ticketima, opremom, objavama i automatizacijom workflow-a."

**Highlight:** Ciljna grupa = IT odjeli srednjih i velikih organizacija

### Slajd 3: Ključne Značajke
> "6 glavnih modula: Ticket management, CMS, Workflow automation, RBAC security, Asset management, Dashboard"

**Highlight:** Sve integrirano u jednu platformu

### Slajd 4: Arhitektura
> "Modern tech stack: React 18 s Vite, Node.js Express backend, Supabase PostgreSQL, JWT autentifikacija"

**Highlight:** Production-ready, scalable architecture

### Slajd 5: Korisničke Uloge
> "4 razine ovlasti: Posjetitelj (javni pristup), Registrirani korisnik (ticketing), Tehničar (operacije), Administrator (puna kontrola)"

**Highlight:** Precizna RBAC kontrola pristupa

### Slajd 8: Workflow Engine
> "Napredna automatizacija s event-based i time-based triggerima. Primjer: Auto-eskalacija ticketa, SLA monitoring, dnevna izvješća"

**Highlight:** Štedi vrijeme i smanjuje repetitivne zadatke

### Slajd 9: Sigurnost
> "Multi-layer sigurnost: JWT tokeni, bcrypt hashing, SQL injection zaštita, XSS prevention, rate limiting, kompletan audit log"

**Highlight:** Enterprise-level sigurnost

### Slajd 14: Deployment
> "Horizontalno skalabilna arhitektura, Docker containerization, CDN distribucija frontenda, managed database"

**Highlight:** Spreman za production deployment

---

## ❓ Često Postavljana Pitanja - Brzi Odgovori

### Q: Koliko korisnika platforma može podržati?
**A:** Testirano za 100+ concurrent users. S horizontalnim skaliranjem backend instanci može više.

### Q: Je li moguća integracija s Active Directory/LDAP?
**A:** Da, arhitektura podržava pluggable auth providers. Trenutno Supabase Auth, ali može se proširiti.

### Q: Može li platforma slati email notifikacije?
**A:** Arhitektura je pripremljena. Treba dodati email service provider (SendGrid, AWS SES) i konfigurirati u workflow actions.

### Q: Što je s mobile aplikacijom?
**A:** Trenutno responsive web app koja odlično radi na mobilnim browserima. Native app moguća (React Native).

### Q: Cijena Supabase?
**A:** Free tier za development. Produkcija: od $25/mj za managed PostgreSQL. Self-hosting opcija dostupna.

### Q: Koliko vremena traje deployment?
**A:** Frontend build ~3 min, backend deploy ~5 min. S CI/CD pipeline automatski.

### Q: Real-time updates?
**A:** Trenutno polling. Može se nadograditi na Supabase Realtime ili WebSocket.

---

## 🚨 Troubleshooting During Presentation

### Prezentacija se ne učitava
- Hard refresh: **Ctrl + Shift + R**
- Otvori u Chrome/Edge
- Backup: PDF export prezentacije

### Live demo app ne radi
- Provjeri terminale (backend/frontend)
- Backup plan: Narrate kroz slajdove 6-7 (Demo Plan)
- Prikaži screenshots ako ima

### Login ne radi
- Dvostruko provjeri credentials (vidi tablicu gore)
- Provjeri backend radi: http://localhost:3000/api/v1/health
- Logout/clear cookies i pokušaj ponovno

### Projektor prikazuje čudne boje
- Podesi brightness projektora
- Ili: Browser zoom
- Backup: PDF printout

### Prekorači vrijeme (>25 min)
- **Preskoči:** Detalje workflow-a, responsive demo
- **Skrati:** Asset management, tehnički detalji
- **Obavezno pokaži:** Ticket management, dashboard

---

## ⏱️ Time Check Points

| Minute | Trebao bi biti na... |
|--------|----------------------|
| 2:00 | Slajd 2 (Što je FlowOps) |
| 5:00 | Slajd 4 (Arhitektura) |
| 10:00 | Slajd 7 (Demo Plan 2) ili u live demo |
| 15:00 | Slajd 10 (Ticket Management) ili završavaš live demo |
| 20:00 | Slajd 13 (Database) |
| 24:00 | Slajd 15 (Zaključak) |
| 25:00 | Q&A |

**Ako kasniš:** Preskoči slajdove 12-13, direktno na 14-15

---

## 🎯 Closing Script (Slajd 15)

> "To je FlowOps platforma. U 25 minuta prošli smo kroz svih 8 glavnih funkcionalnosti - od ticket managementa, CMS-a za objave, workflow automatizacije, do asset managementa i administrativnih mogućnosti. Platforma je production-ready, sigurna, skalabilna i 100% na hrvatskom jeziku. Hvala vam na pažnji. Imate li pitanja?"

**Zatim:** Otvori za Q&A

---

## ✅ Final Checklist

**Prije nego počneš:**
- [ ] Prezentacija otvorena u fullscreen (F11)
- [ ] Backup browser tab (live app) spreman
- [ ] Credentials karta vidljiva
- [ ] Voda uz ruku
- [ ] Mobitel na silent
- [ ] Duboki dah
- [ ] Osmijeh

**Tijekom prezentacije:**
- [ ] Sporo govori - publika treba vrijeme za čitanje
- [ ] Pauziraj između slajdova
- [ ] Održavaj kontakt očima
- [ ] Pokaži entuzijazam
- [ ] Prati vrijeme

**Nakon prezentacije:**
- [ ] Hvala publici
- [ ] Q&A session
- [ ] Prikupi feedback
- [ ] Razmjena kontakata

---

## 📞 Emergency Contact

**Ako nešto pođe jako po zlu:**
- Ostani smiren
- Koristi PDF backup prezentacije
- Narrate features bez live demo
- Fokusiraj se na ključne poruke

---

**🚀 You got this! Uspjeh! 🚀**

---

**Zadnje ažuriranje:** ${new Date().toLocaleDateString('hr-HR')}
