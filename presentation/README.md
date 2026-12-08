# FlowOps Presentation Guide

## 📊 O Prezentaciji

Ova prezentacija je dizajnirana za **25-minutnu demonstraciju** FlowOps platforme. Sadrži 15 slajdova koji pokrivaju sve ključne aspekte projekta.

## 🚀 Kako Pokrenuti Prezentaciju

### Opcija 1: Direktno u Browseru (Preporučeno)

1. **Otvorite `index.html` u browseru:**
   ```bash
   # Windows
   start presentation/index.html
   
   # Ili dvostruki klik na datoteku u File Explorer
   ```

2. **Postavite browser u fullscreen:**
   - Pritisnite `F11` za fullscreen mode
   - Ili `Fn + F11` na nekim laptopima

3. **Navigacija:**
   - **Strelice:** Koristite ← → tipke ili kliknite gumbe
   - **Space:** Sljedeći slajd
   - **Escape:** Izlaz iz fullscreen

### Opcija 2: Local Server (Za Testiranje)

```bash
# Ako trebate testirati s lokalnim serverom
cd presentation
npx serve .
# Otvorite http://localhost:3000 u browseru
```

### Opcija 3: Export u PDF

1. **Otvorite prezentaciju u Chrome/Edge**
2. **Print (Ctrl+P)**
3. **Destination: Save as PDF**
4. **Settings:**
   - Layout: Landscape
   - Margins: None
   - Background graphics: Enabled
5. **Save**

## 📋 Struktura Prezentacije (15 slajdova)

| # | Slajd | Trajanje | Sadržaj |
|---|-------|----------|---------|
| 1 | **Naslovnica** | 0:30 | Uvod i predstavljanje |
| 2 | **Što je FlowOps?** | 2:00 | Pregled platforme i ciljna grupa |
| 3 | **Ključne Značajke** | 2:00 | 6 glavnih feature-a |
| 4 | **Tehnička Arhitektura** | 2:00 | Tech stack i arhitektura |
| 5 | **Korisničke Uloge** | 2:00 | 4 role i ovlasti |
| 6 | **Demo Plan - Dio 1** | 1:30 | Prvi dio demo flow-a |
| 7 | **Demo Plan - Dio 2** | 1:30 | Drugi dio demo flow-a |
| 8 | **Workflow Engine** | 2:30 | Automatizacija detalji |
| 9 | **Sigurnost** | 2:00 | Security i compliance |
| 10 | **Ticket Management** | 2:00 | Ticket system detalji |
| 11 | **Dashboard** | 2:00 | Analytics i monitoring |
| 12 | **Tehnički Detalji** | 2:00 | Frontend i backend |
| 13 | **Database Schema** | 1:30 | Baza podataka |
| 14 | **Deployment** | 2:00 | Skaliranje i infrastruktura |
| 15 | **Zaključak** | 1:00 | Hvala i Q&A |

**Ukupno:** ~25 minuta

## 🎯 Kako Koristiti Prezentaciju

### Scenarij 1: Standalone Prezentacija (Bez Live Demo)

**Kada koristiti:** Kad nemate pristup live aplikaciji ili je demonstracija na konferenciji/remote meetingu.

**Kako:**
1. Otvorite prezentaciju u fullscreen
2. Pređite kroz svih 15 slajdova
3. Objašnjavajte svaki slajd detaljno
4. Koristite slajdove 6-7 (Demo Plan) kao guide za objašnjavanje što platforma radi
5. Nakon prezentacije → Q&A session

**Trajanje:** 25-30 minuta (prezentacija + Q&A)

### Scenarij 2: Prezentacija + Live Demo (Preporučeno)

**Kada koristiti:** Kad imate pristup live aplikaciji i možete pokazati stvarne funkcionalnosti.

**Kako:**

#### Korak 1: Priprema (Pre-demo)

1. **Pokrenite aplikaciju:**
   ```bash
   # Terminal 1: Backend
   cd backend
   npm run dev
   
   # Terminal 2: Frontend
   npm run dev
   ```

2. **Otvorite dva browser prozora:**
   - **Prozor 1:** Prezentacija (fullscreen)
   - **Prozor 2:** FlowOps app na http://localhost:5173

3. **Pripremite screenshare (ako remote):**
   - Postavite da možete brzo switchati između prozora
   - Testirajte audio i video prije

#### Korak 2: Prezentacija (10 minuta)

1. **Slajdovi 1-5:** Uvod i pregled (10 min)
   - Prođite kroz prve 5 slajdova
   - Objasnite što je FlowOps, ključne feature, arhitekturu, uloge

2. **Prijelaz na Live Demo:**
   > "Sada ću vam pokazati sve ovo uživo u aplikaciji. Preskočit ćemo detaljne slajdove i ići direktno na demonstraciju."

#### Korak 3: Live Demo (15 minuta)

Pratite **DEMO_WORKFLOW.md** ili **demo-rehearsal-checklist.md**:

1. **Public Interface** (2 min)
2. **Registration & Login** (2 min)
3. **Ticket Management** (3 min)
4. **Announcement CMS** (2 min)
5. **Workflow Automation** (3 min)
6. **Asset Management** (1 min)
7. **Admin Features** (2 min)

#### Korak 4: Zaključak (2 minuta)

Vratite se na prezentaciju:
- **Slajd 15:** Zaključak i hvala
- Otvorite Q&A

### Scenarij 3: Hibridni Pristup (Najbolji)

**Struktura:**
1. **Prezentacija (5 min):** Slajdovi 1-5 (Uvod, pregled, arhitektura)
2. **Live Demo (15 min):** Praktična demonstracija
3. **Prezentacija (3 min):** Slajdovi 12-14 (Tehnički detalji, deployment)
4. **Zaključak (2 min):** Slajd 15 + Q&A

**Prednosti:**
- ✓ Kombinuje teoriju i praksu
- ✓ Održava pažnju publike
- ✓ Pokriva tehničke detalje koje je teško pokazati live
- ✓ Profesionalan closing

## 🎨 Customizacija Prezentacije

### Mijenjanje Sadržaja

Otvorite `index.html` i uredite HTML unutar svake `<div class="slide">`:

```html
<div class="slide">
    <div class="slide-header">
        <div class="slide-title">Vaš Naslov</div>
    </div>
    <div class="slide-content">
        <h2>Vaš Podnaslov</h2>
        <ul>
            <li>Vaša Stavka 1</li>
            <li>Vaša Stavka 2</li>
        </ul>
    </div>
</div>
```

### Mijenjanje Boja

U `<style>` sekciji promijenite CSS varijable:

```css
/* Glavna boja */
background: linear-gradient(135deg, #1e3a5f 0%, #2d5a8c 100%);

/* Feature kartice */
background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);

/* Ili koristite bilo koju hex/rgb boju */
```

### Dodavanje Novih Slajdova

Kopirajte postojeći slajd i modificirajte:

```html
<!-- Copy existing slide structure -->
<div class="slide">
    <!-- Your content -->
</div>
```

**Ne zaboravite:** Ažurirajte `totalSlides` broj ako dodajete/uklanjate slajdove:
```javascript
// Na kraju HTML-a u <script> tagu
const totalSlides = slides.length; // Automatski prebroji
```

## 🖥️ Prikaz na Projektoru

### Preporuke za Prezentiranje

**Rezolucija:**
- Prezentacija je optimizirana za 1920x1080 (Full HD)
- Radi dobro i na 1280x720 i većim rezolucijama
- Responsive za različite aspect ratio-e

**Zoom:**
- U prezentaciji NE treba zoomirati
- Ako publika ne vidi dobro, podesite zoom projektora
- Ili: Browser zoom 110-125% ako je potrebno (Ctrl + +)

**Brightness:**
- Ako je prezentacija preteška ili presvijetla
- Podesite brightness projektora
- Ili: Podesite brightness u CSS-u (line 25):
  ```css
  background: linear-gradient(135deg, #1e3a5f 0%, #2d5a8c 100%);
  /* Svijetlija verzija: */
  background: linear-gradient(135deg, #2d5a8c 0%, #3b82f6 100%);
  ```

### Testirajte Pre-Demo!

**24 sata prije:**
1. Otvorite prezentaciju na projektor/screen koji ćete koristiti
2. Provjerite čitljivost teksta
3. Testirajte boje i kontrast
4. Provjerite navigaciju (tipke, klikovi)

**30 minuta prije:**
1. Ponovno otvorite prezentaciju
2. Prođite kroz prvih nekoliko slajdova
3. Testirajte fullscreen mode
4. Provjerite backup planova (PDF export ako treba)

## 📱 Mobile/Tablet Prezentacija

Prezentacija radi i na tablet/mobile, ali je optimizirana za desktop/projektor:

**Ako morate koristiti tablet:**
- iPad/tablet u landscape mode
- Spojite na projektor preko HDMI/wireless
- Swipe lijevo/desno za navigaciju
- Ili koristite externe tipke (Bluetooth keyboard)

## 🔧 Troubleshooting

### Problem: Slajdovi se ne prikazuju pravilno

**Rješenje:**
- Hard refresh: `Ctrl + Shift + R` ili `Ctrl + F5`
- Provjerite jeste li otvorili ispravan `index.html`
- Pokušajte u drugom browseru (Chrome/Edge preporučeni)

### Problem: Navigacija ne radi

**Rješenje:**
- Provjerite JavaScript je omogućen u browseru
- Otvorite Developer Tools (F12) → Console, provjerite greške
- Kliknite na prezentaciju da bude u fokusu prije tipki

### Problem: PDF export izgleda loše

**Rješenje:**
1. U Chrome Print postavkama omogućite "Background graphics"
2. Postavite margins na "None"
3. Layout na "Landscape"
4. Ako i dalje ne izgleda dobro, screenshot svaki slajd:
   - F11 fullscreen
   - Screenshot tool (Windows: Win + Shift + S)
   - Kompilirajte u PDF s alatom (Acrobat, PowerPoint)

### Problem: Tekst je premali na projektoru

**Rješenje:**
- Browser zoom: `Ctrl + +` (povećaj do 125-150%)
- Ili: Uredi CSS veličine fontova (multiply by 1.2-1.5x)

## 📂 Dodatni Resursi

Uz prezentaciju, imate sljedeće dokumente:

1. **DEMO_WORKFLOW.md** - Detaljan 25-min demo script
2. **demo-rehearsal-checklist.md** - Checklist za provjeru prije demo
3. **DEMO_DAY_RUNBOOK.md** - Kompletna priprema i troubleshooting
4. **DEMO_QUICK_REFERENCE.md** - Brzi reference za demo day

**Preporuka:** Isprintajte DEMO_QUICK_REFERENCE.md i imajte ga uz sebe tijekom prezentacije!

## ✅ Pre-Demo Checklist

**24 sata prije:**
- [ ] Otvorite i pregledajte prezentaciju
- [ ] Provjerite live app radi (ako planirate demo)
- [ ] Testirajte na projektoru/screenu koji ćete koristiti
- [ ] Isprintajte backup materijale
- [ ] Vježbajte timing (25 min)

**30 minuta prije:**
- [ ] Otvorite prezentaciju u browseru
- [ ] Postavite fullscreen (F11)
- [ ] Testirajte navigaciju
- [ ] Pripremite backup prozore (ako live demo)
- [ ] Silentirajte notifikacije
- [ ] Zatvorite nepotrebne aplikacije
- [ ] Punjenje laptopa / backup power

**Odmah prije:**
- [ ] Duboki dah 😊
- [ ] Osmijeh
- [ ] Započnite s povjerenjem

## 🎤 Presentation Tips

### Dobri Savjeti:

1. **Govorite polako** - Publika treba vremena za čitanje slajdova
2. **Pauzirajte između slajdova** - Dajte vrijeme za pitanja
3. **Održavajte kontakt očima** - Ne čitajte samo slajdove
4. **Koristite pokazivač** - Mouse cursor ili laser pointer
5. **Budite entuzijastični** - Vaša energija će prenijeti se na publiku
6. **Pripremite Q&A** - Anticipirajte pitanja (vidi DEMO_WORKFLOW.md Q&A sekciju)

### Izbjegavajte:

1. ❌ Čitanje slajdova rijеč-po-riječ
2. ❌ Prebrzo prelaženje slajdova
3. ❌ Okretanje leđa publici
4. ❌ Ispričavanje za sitnice
5. ❌ Previše tehničkog žargona (objašnjavajte jednostavno)

## 🎯 Zaključak

Ova prezentacija je vaš alat za profesionalnu demonstraciju FlowOps projekta. Kombinira:

- ✅ Vizualni atraktivni dizajn
- ✅ Kompletne informacije
- ✅ Strukturiran flow za 25 minuta
- ✅ Fleksibilnost (standalone ili s live demo)
- ✅ Hrvatski jezik throughout

**Sretno s prezentacijom! 🚀**

Ako imate pitanja ili trebate dodatne izmjene, dokumentacija je tu da pomogne!
