# FlowOps Platform - Korisnički Vodič (User Guide)

## Sadržaj

1. [Uvod](#uvod)
2. [Pristup Platformi](#pristup-platformi)
3. [Korisničke Uloge](#korisnicke-uloge)
4. [Vodič Po Ulogama](#vodic-po-ulogama)
   - [Posjetitelj](#posjetitelj)
   - [Registrirani Korisnik](#registrirani-korisnik)
   - [Tehničar](#tehnicar)
   - [Administrator](#administrator)
5. [Ključne Funkcionalnosti](#kljucne-funkcionalnosti)
6. [Najčešće Korištene Operacije](#najcesce-koristene-operacije)
7. [Rješavanje Problema](#rjesavanje-problema)

---

## Uvod

FlowOps je sveobuhvatna platforma za IT operacije i automatizaciju workflow-a koja omogućuje:

- **Upravljanje Tiketima** - Kreiranje i praćenje IT tiketa
- **CMS za Objave** - Objavljivanje najava i obavijesti
- **Upravljanje IT Imovinom** - Evidencija IT resursa organizacije
- **Workflow Automatizacija** - Automatizacija ponavljajućih IT operacija
- **Status Vanjskih Usluga** - Praćenje statusa vanjskih servisa
- **Nadzorna Ploča** - Pregled svih IT operacija na jednom mjestu

Platforma je potpuno lokalizirana na hrvatski jezik i pruža intuitivno korisničko iskustvo prilagođeno različitim ulogama.

---

## Pristup Platformi

### Registracija Novog Računa

1. Posjetite početnu stranicu FlowOps platforme
2. Kliknite na **"Registrirajte se"** link
3. Ispunite registracijski obrazac:
   - **Ime** - Vaše ime
   - **Prezime** - Vaše prezime
   - **Email adresa** - Morate koristiti valjanu email adresu
   - **Lozinka** - Mora sadržavati:
     - Najmanje 8 znakova
     - Jedno malo slovo (a-z)
     - Jedno veliko slovo (A-Z)
     - Jedan broj (0-9)
   - **Potvrdi lozinku** - Ponovite lozinku
4. Kliknite **"Registriraj se"**
5. Nakon uspješne registracije bit ćete automatski prijavljeni s ulogom **Registrirani Korisnik**

### Prijava

1. Posjetite stranicu za prijavu
2. Unesite svoju **email adresu**
3. Unesite svoju **lozinku**
4. Kliknite **"Prijavi se"**
5. Nakon uspješne prijavebit ćete preusmjereni na nadzornu ploču

### Odjava

- Kliknite na svoj profil u gornjem desnom kutu
- Odaberite **"Odjava"**
- Bit ćete preusmjereni na početnu stranicu

---

## Korisničke Uloge

FlowOps platforma koristi sustav uloga (Role-Based Access Control) s četiri različite uloge:

### 1. Posjetitelj
- **Pristup**: Samo javno dostupne informacije
- **Mogućnosti**: Pregled objavljenih objava
- **Ograničenja**: Ne može kreirati tikete niti pristupiti internim funkcijama

### 2. Registrirani Korisnik
- **Pristup**: Vlastiti tiketi i objavljene objave
- **Mogućnosti**:
  - Kreiranje tiketa za IT probleme
  - Pregled svojih tiketa
  - Dodavanje komentara na vlastite tikete
  - Pregled objavljenih objava
- **Ograničenja**: Ne može vidjeti tuđe tikete niti upravljati sustavom

### 3. Tehničar
- **Pristup**: Dodijeljeni tiketi, upravljanje objavama i imovinom
- **Mogućnosti**:
  - Pregled i rješavanje dodijeljenih tiketa
  - Kreiranje i uređivanje objava
  - Upravljanje IT imovinom
  - Pregled statusa vanjskih usluga
- **Ograničenja**: Ne može upravljati korisnicima ni workflow pravilima

### 4. Administrator
- **Pristup**: Puni pristup svim funkcijama sustava
- **Mogućnosti**:
  - Sve mogućnosti Tehničara
  - Upravljanje korisnicima i ulogama
  - Kreiranje i upravljanje workflow pravilima
  - Pregled logova aktivnosti (audit logs)
  - Upravljanje postavkama sustava

---

## Vodič Po Ulogama

### Posjetitelj

#### Što Možete Raditi

**Pregled Objava**
1. Pristupite sekciji **"Objave"** iz navigacijskog izbornika
2. Pregledajte javno objavljene najave i obavijesti
3. Kliknite na objavu za čitanje cijelog sadržaja
4. Objave su prikazane u obrnutom kronološkom redoslijedu (najnovije prvo)

**Registracija za Više Funkcija**
- Za kreiranje tiketa i pristup dodatnim funkcijama potrebno je registrirati račun

---

### Registrirani Korisnik

#### Nadzorna Ploča

Kada se prijavite, vidjet ćete:
- **Statistiku svojih tiketa** - Broj otvorenih, zatvorenih i ukupnih tiketa
- **Nedavne objave** - Najnovije objavljene najave
- **Brze akcije** - Linkovi za kreiranje novog tiketa

#### Kreiranje Tiketa

1. Kliknite na **"Tiketi"** u navigaciji ili **"Kreiraj tiket"** na nadzornoj ploči
2. Kliknite gumb **"Novi tiket"**
3. Ispunite obrazac:
   - **Naziv tiketa** (obavezno) - Kratak opis problema
   - **Opis problema** (obavezno) - Detaljan opis što se dogodilo
   - **Prioritet** - Odaberite: Niska, Srednja, Visoka, ili Hitna
   - **Povezana imovina** (neobavezno) - Ako se problem odnosi na određenu IT imovinu
4. Kliknite **"Spremi"**
5. Tiket će biti kreiran sa statusom **"Nova"**

#### Pregled Mojih Tiketa

1. Idite na **"Tiketi"** > **"Moji tiketi"**
2. Vidjet ćete popis svih svojih tiketa s:
   - Nazivom tiketa
   - Statusom (Nova, U radu, Na čekanju, Riješena, Zatvorena)
   - Prioritetom
   - Datumom kreiranja
   - Dodijeljenim tehničarom (ako je dodijeljen)

**Filtriranje Tiketa:**
- Filtrirajte po **statusu** koristeći padajući izbornik
- Filtrirajte po **prioritetu**
- Pretražite po nazivu pomoću polja za pretraživanje

#### Dodavanje Komentara na Tiket

1. Kliknite na tiket koji želite komentirati
2. Pomaknite se dolje do sekcije **"Komentari"**
3. Unesite svoj komentar u tekstualno polje
4. Kliknite **"Dodaj komentar"**
5. Komentar će biti vidljiv s vašim imenom i vremenom

#### Praćenje Povijest Tiketa

1. Otvorite detalje tiketa
2. Pregledajte sekciju **"Povijest"**
3. Vidjet ćete kronološki popis svih promjena:
   - Promjene statusa
   - Dodjeljivanja tehničara
   - Dodane komentare
   - Vremensku oznaku svake promjene

---

### Tehničar

Kao Tehničar imate sve mogućnosti Registriranog Korisnika, plus dodatne funkcije za upravljanje tiketima, objavama i imovinom.

#### Upravljanje Tiketima

**Pregled Dodijeljenih Tiketa**
1. Idite na **"Tiketi"**
2. Možete vidjeti:
   - Sve tikete dodijeljene vama
   - Tikete filtrirane po statusu, prioritetu ili kreatoru
3. Kliknite na tiket za pregled detalja

**Promjena Statusa Tiketa**
1. Otvorite detalje tiketa
2. Kliknite na padajući izbornik **"Status tiketa"**
3. Odaberite novi status:
   - **Nova** - Tiket tek primljen
   - **U radu** - Aktivno se rješava
   - **Na čekanju** - Čeka se odgovor korisnika ili vanjska radnja
   - **Riješena** - Problem je riješen
   - **Zatvorena** - Tiket je zatvoren
4. Promjena statusa se automatski bilježi u povijesti

**Rješavanje Tiketa**
1. Preuzmite tiket (ako već nije dodijeljen vama)
2. Promijenite status u **"U radu"**
3. Dodajte komentare s informacijama o postupku rješavanja
4. Kada je riješeno, promijenite status u **"Riješena"**
5. Nakon potvrde korisnika, zatvorite tiket (**"Zatvorena"**)

**Povezivanje Tiketa s IT Imovinom**
1. Prilikom uređivanja tiketa, odaberite **"Povezana imovina"**
2. Odaberite odgovarajući IT resurs iz padajućeg izbornika
3. Ova veza će biti vidljiva i na stranici imovine

#### Upravljanje Objavama (CMS)

**Kreiranje Nove Objave**
1. Idite na **"Objave"**
2. Kliknite **"Nova objava"**
3. Ispunite obrazac:
   - **Naslov objave** (obavezno) - Privlačan naslov
   - **Sadržaj objave** (obavezno) - Puni tekst objave, može sadržavati markdown
   - **Kategorija** (obavezno) - Odaberite kategoriju (Općenito, Održavanje, Prekid, Ažuriranje, Sigurnost, Novosti)
   - **Slika** (neobavezno) - Učitajte sliku (maks. 10MB, formati: JPG, PNG, GIF, WebP)
4. Odaberite:
   - **"Spremi"** - Sprema objavu kao skicu (nevidljiva korisnicima)
   - **"Objavi"** - Odmah objavljuje objavu (vidljiva svim korisnicima)

**Uređivanje Objave**
1. Idite na **"Objave"**
2. Kliknite na objavu koju želite urediti
3. Kliknite gumb **"Uredi"**
4. Izvršite potrebne promjene
5. Kliknite **"Spremi"** ili **"Objavi"**

**Objavljivanje/Povlačenje Objave**
1. Otvorite detalje objave
2. Ako je objava u skici, kliknite **"Objavi"** za objavljivanje
3. Ako je objava objavljena, kliknite **"Poništi objavu"** za povlačenje

**Brisanje Objave**
1. Otvorite detalje objave
2. Kliknite **"Obriši"**
3. Potvrdite brisanje
4. Napomena: Objava se "soft delete"-a, tj. označava kao obrisana ali ostaje u bazi podataka

**Filtriranje Objava**
- Filtrirajte po **kategoriji**
- Filtrirajte po **autoru**
- Pretražujte po naslovu ili sadržaju

#### Upravljanje IT Imovinom

**Dodavanje Nove Imovine**
1. Idite na **"Imovina"**
2. Kliknite **"Nova imovina"**
3. Ispunite obrazac:
   - **Naziv imovine** (obavezno) - Npr. "Dell Server PowerEdge R740"
   - **Tip imovine** (obavezno) - Hardware, Software, Network, ili Peripheral
   - **Status imovine** (obavezno) - Active, Inactive, Maintenance, ili Retired
   - **Serijski broj** (neobavezno)
   - **Model** (neobavezno)
   - **Proizvođač** (neobavezno)
   - **Lokacija** (neobavezno) - Npr. "Ured 201, Zgrada A"
   - **Datum kupnje** (neobavezno)
   - **Istek jamstva** (neobavezno)
   - **Napomene** (neobavezno) - Dodatne informacije
4. Kliknite **"Spremi"**

**Uređivanje Imovine**
1. Idite na **"Imovina"**
2. Kliknite na imovinu koju želite urediti
3. Kliknite **"Uredi"**
4. Izvršite promjene
5. Kliknite **"Spremi"**

**Pregled Povezanih Tiketa**
1. Otvorite detalje imovine
2. Pomaknite se dolje do sekcije **"Povezani tiketi"**
3. Vidjet ćete sve tikete povezane s tom imovinom
4. Kliknite na tiket za pregled detalja

**Filtriranje Imovine**
- Filtrirajte po **tipu** (Hardware, Software, Network, Peripheral)
- Filtrirajte po **statusu** (Active, Inactive, Maintenance, Retired)
- Filtrirajte po **lokaciji**
- Pretražujte po nazivu, serijskom broju ili lokaciji

#### Praćenje Vanjskih Usluga

1. Nadzorna ploča prikazuje status vanjskih usluga (npr. GitHub)
2. Status indikatori:
   - **Zeleno (Operativno)** - Usluga radi normalno
   - **Žuto (Smanjene performanse)** - Usluga radi ali sporije
   - **Narančasto (Djelomični prekid)** - Dio usluge ne radi
   - **Crveno (Veliki prekid)** - Usluga ne radi
3. Prikazano je vrijeme zadnje provjere
4. Status se automatski ažurira svakih 5 minuta

---

### Administrator

Kao Administrator imate sve mogućnosti Tehničara, plus dodatne administrativne funkcije.

#### Upravljanje Korisnicima

**Pregled Svih Korisnika**
1. Idite na **"Korisnici"** u navigaciji
2. Vidjet ćete tablicu svih korisnika s:
   - Imenom i prezimenom
   - Email adresom
   - Ulogom
   - Statusom (Aktivan/Neaktivan)
   - Datumom kreiranja

**Promjena Uloge Korisnika**
1. Kliknite na korisnika u popisu
2. Kliknite **"Promijeni ulogu"**
3. Odaberite novu ulogu:
   - Posjetitelj
   - Registrirani Korisnik
   - Tehničar
   - Administrator
4. Kliknite **"Potvrdi"**
5. Promjena se odmah primjenjuje i bilježi u logovima aktivnosti

**Deaktivacija Korisničkog Računa**
1. Otvorite detalje korisnika
2. Kliknite **"Deaktiviraj"**
3. Potvrdite akciju
4. Korisnik se automatski odjavljuje i ne može se više prijaviti
5. Napomena: Ne možete deaktivirati zadnjeg preostalo Administratora

**Resetiranje Lozinke**
1. Otvorite detalje korisnika
2. Kliknite **"Resetiraj lozinku"**
3. Potvrdite akciju
4. Nova privremena lozinka će biti generirana (obavijestite korisnika)

**Aktivacija Deaktiviranog Računa**
1. Filtrirajte korisnike po statusu "Neaktivan"
2. Kliknite na korisnika
3. Kliknite **"Aktiviraj"**
4. Korisnik može ponovno pristupiti sustavu

#### Upravljanje Workflow Pravilima

Workflow pravila automatiziraju ponavljajuće IT operacije temeljem okidača (triggera) i akcija.

**Kreiranje Novog Workflow Pravila**
1. Idite na **"Workflow pravila"**
2. Kliknite **"Novo pravilo"**
3. Ispunite osnovne informacije:
   - **Naziv pravila** (obavezno) - Opisni naziv
   - **Opis pravila** (neobavezno) - Objašnjenje što pravilo radi
   - **Omogućeno** - Označite ako želite odmah aktivirati

4. **Konfigurirajte Okidač (Trigger):**
   
   Odaberite tip okidača:
   
   - **Tiket kreiran** - Pokreće se kada se kreira novi tiket
     - Konfigurirajte: prioritet, status ili drugi uvjeti
   
   - **Status tiketa promijenjen** - Pokreće se pri promjeni statusa
     - Konfigurirajte: iz kojeg u koji status
   
   - **Vremenski zakazan** - Pokreće se prema rasporedu
     - Konfigurirajte: cron izraz (npr. "0 9 * * *" za svaki dan u 9:00)
   
   - **Status vanjske usluge promijenjen** - Pokreće se pri promjeni statusa vanjske usluge
     - Konfigurirajte: koja usluga i koji status promjene

5. **Dodajte Akcije:**
   
   Kliknite **"Dodaj akciju"** i odaberite tip:
   
   - **Pošalji obavijest** - Šalje email obavijest
     - Konfigurirajte: primatelj, predmet, sadržaj
   
   - **Ažuriraj status tiketa** - Automatski mijenja status tiketa
     - Konfigurirajte: novi status
   
   - **Dodjeli tehničara** - Automatski dodjeljuje tiket tehničaru
     - Konfigurirajte: strategija (najmanje opterećen, round-robin, specifičan tehničar)
   
   - **Kreiraj objavu** - Automatski kreira novu objavu
     - Konfigurirajte: naslov, sadržaj, kategorija

6. Možete dodati više akcija koje će se izvršiti redom
7. Kliknite **"Spremi"**

**Testiranje Workflow Pravila**
1. Otvorite detalje workflow pravila
2. Kliknite **"Testiraj pravilo"**
3. Sustav će simulirati izvršavanje bez stvarnog utjecaja
4. Vidjet ćete rezultat testa i koje bi se akcije izvršile

**Omogućavanje/Onemogućavanje Pravila**
1. Otvorite detalje workflow pravila
2. Promijenite prekidač **"Omogućeno"**
3. Onemogućena pravila se ne izvršavaju

**Pregled Povijest Izvršavanja**
1. Otvorite detalje workflow pravila
2. Pregledajte sekciju **"Povijest izvršavanja"**
3. Vidjet ćete:
   - Datum i vrijeme izvršavanja
   - Status (uspješno/neuspješno)
   - Detalje izvršenja
   - Eventualne greške

**Brisanje Workflow Pravila**
1. Otvorite detalje pravila
2. Kliknite **"Obriši"**
3. Potvrdite akciju
4. Pravilo se trajno briše

**Primjeri Workflow Pravila:**

*Primjer 1: Automatsko dodjeljivanje hitnih tiketa*
- Okidač: Tiket kreiran (prioritet = Hitna)
- Akcija 1: Dodjeli tehničara (strategija: najmanje opterećen)
- Akcija 2: Pošalji obavijest (tehničaru)

*Primjer 2: Obavijest o vanjskom prekidu*
- Okidač: Status vanjske usluge promijenjen (status = Veliki prekid)
- Akcija 1: Kreiraj objavu (kategorija: Prekid)
- Akcija 2: Ažuriraj status tiketa (svi tiketi povezani s uslugom = Na čekanju)

*Primjer 3: Dnevni izvještaj*
- Okidač: Vremenski zakazan (svaki dan u 17:00)
- Akcija 1: Pošalji obavijest (dnevna statistika tiketa)

#### Pregled Logova Aktivnosti (Audit Logs)

1. Idite na **"Logs aktivnosti"** u navigaciji
2. Vidjet ćete kronološki popis svih sigurnosno relevantnih akcija:
   - Pokušaji prijave (uspješni i neuspješni)
   - Promjene uloga korisnika
   - Promjene statusa tiketa
   - Izvršavanja workflow pravila
   - Kreiranje, uređivanje i brisanje resursa

**Filtriranje Logova**
- Filtrirajte po **datumskom rasponu**
- Filtrirajte po **korisniku**
- Filtrirajte po **tipu akcije** (prijava, brisanje, kreiranje, itd.)

**Detalji Loga**
Svaki log sadrži:
- Vremenska oznaka
- Korisnik koji je izvršio akciju
- Tip akcije
- Resurs na koji se akcija odnosi
- Rezultat (uspjeh/neuspjeh)
- IP adresa (ako je dostupna)

---

## Ključne Funkcionalnosti

### Nadzorna Ploča (Dashboard)

Nadzorna ploča pruža brzi pregled IT operacija:

**Za Sve Korisnike:**
- Statistika vaših tiketa
- Nedavne objave
- Brze akcije

**Za Tehničare i Administratore:**
- Ukupna statistika tiketa po statusu
- Status vanjskih usluga
- Statistika IT imovine
- Aktivna workflow pravila
- Nedavna aktivnost sustava

**Auto-osvježavanje:**
- Podaci na nadzornoj ploči se automatski osvježavaju svakih 60 sekundi
- Kliknite gumb **"Osvježi podatke"** za ručno osvježavanje

### Filtriranje i Pretraživanje

Sve glavne sekcije (tiketi, objave, imovina, korisnici) podržavaju:

**Filtriranje:**
- Koristite padajuće izbornike za filtriranje po različitim kriterijima
- Možete kombinirati više filtera
- Kliknite **"Očisti"** za uklanjanje svih filtera

**Pretraživanje:**
- Koristite polje za pretraživanje za traženje po ključnim riječima
- Pretraživanje se automatski primjenjuje dok tipkate (debounced)
- Rezultati se filtriraju u realnom vremenu

**Paginacija:**
- Ako ima više rezultata, koristite kontrole paginacije na dnu stranice
- Možete promijeniti broj stavki po stranici

### Obavijesti (Notifications)

Sustav prikazuje obavijesti za:
- Uspješno izvršene akcije (zelena obavijest)
- Greške i probleme (crvena obavijest)
- Upozorenja (žuta obavijest)
- Informativne poruke (plava obavijest)

Obavijesti se automatski zatvaraju nakon nekoliko sekundi ili ih možete ručno zatvoriti klikom na "X".

### Responzivni Dizajn

Platforma je potpuno responzivna i radi na:

**Desktop računalima (1920x1080+)**
- Puni prikaz svih elemenata
- Bočni navigacijski izbornik
- Tablični prikaz podataka

**Tablet uređajima (768x1024)**
- Prilagođeni layout
- Kompaktniji prikaz
- Skrivanje/prikazivanje bočnog izbornika

**Mobilnim telefonima (375x667+)**
- Mobilni layout sa hamburger izbornikom
- Vertikalno slaganje elemenata
- Touch-friendly kontrole
- Horizontalno pomicanje za tablice

### Formatiranje Datuma i Vremena

Svi datumi i vremena su formatirani prema hrvatskim standardima:

- **Datum:** dd.MM.yyyy (npr. 15.03.2024)
- **Vrijeme:** HH:mm (24-satni format, npr. 14:30)
- **Datum i vrijeme:** dd.MM.yyyy HH:mm (npr. 15.03.2024 14:30)
- **Relativno vrijeme:** "prije X sati", "prije X dana", "upravo sada"

---

## Najčešće Korištene Operacije

### Brzi Vodič: Kreiranje Tiketa (Registrirani Korisnik)

1. Prijavite se → Nadzorna ploča
2. Kliknite **"Kreiraj tiket"** ili **Tiketi** → **"Novi tiket"**
3. Ispunite:
   - Naziv tiketa: "Printer u uredu 205 ne radi"
   - Opis: "Printer HP LaserJet ne ispisuje dokumente. Prikazuje grešku 'Paper Jam' ali nema zaglavljen papir."
   - Prioritet: Srednja
4. Kliknite **"Spremi"**
5. Dobivate potvrdu: "Tiket uspješno kreiran"
6. Tiket je kreiran sa statusom "Nova"

### Brzi Vodič: Rješavanje Tiketa (Tehničar)

1. Prijavite se → **Tiketi**
2. Pronađite dodijeljen tiket (ili preuzmite nedodijeljen)
3. Otvorite detalje tiketa
4. Promijenite status u **"U radu"**
5. Dodajte komentar s informacijama o rješavanju
6. Kada je riješeno, promijenite status u **"Riješena"**
7. Nakon potvrde, zatvorite tiket: **"Zatvorena"**

### Brzi Vodič: Objavljivanje Najave (Tehničar)

1. Prijavite se → **Objave** → **"Nova objava"**
2. Ispunite:
   - Naslov: "Planirano održavanje poslužitelja"
   - Sadržaj: "U subotu 20.04. od 22:00 do 02:00 bit će održavanje glavnih poslužitelja. Moguća su kratkotraj kratkotrajna prekida u dostupnosti usluga."
   - Kategorija: Održavanje
3. Kliknite **"Objavi"** (ili **"Spremi"** za skicu)
4. Objava je sada vidljiva svim korisnicima

### Brzi Vodič: Automatizacija Tiketa (Administrator)

1. Prijavite se → **Workflow pravila** → **"Novo pravilo"**
2. Naziv: "Auto-dodjeljivanje hitnih tiketa"
3. Okidač: Tiket kreiran
   - Uvjet: Prioritet = Hitna
4. Akcija 1: Dodjeli tehničara
   - Strategija: Najmanje opterećen
5. Akcija 2: Pošalji obavijest
   - Primatelj: Dodijeljeni tehničar
6. Omogućeno: DA
7. Kliknite **"Spremi"**
8. Testirajte pravilo klikom na **"Testiraj pravilo"**

### Brzi Vodič: Upravljanje Korisnicima (Administrator)

**Promjena uloge:**
1. **Korisnici** → Odaberite korisnika
2. **"Promijeni ulogu"** → Odaberite novu ulogu
3. **"Potvrdi"**

**Deaktivacija:**
1. **Korisnici** → Odaberite korisnika
2. **"Deaktiviraj"** → **"Potvrdi"**

---

## Rješavanje Problema

### Česta Pitanja i Rješenja

#### Ne mogu se prijaviti

**Problem:** Prikazuje se poruka "Neispravni pristupni podaci"

**Rješenja:**
1. Provjerite jeste li upisali točnu email adresu
2. Provjerite je li Caps Lock uključen (lozinka razlikuje velika i mala slova)
3. Pokušajte resetirati lozinku pomoću "Zaboravili ste lozinku?"
4. Provjerite nije li vaš račun deaktiviran (kontaktirajte administratora)

#### Ne vidim svoj tiket

**Problem:** Tiket koji sam kreirao se ne prikazuje

**Rješenja:**
1. Provjerite jeste li u sekciji "Moji tiketi"
2. Provjerite filtere - možda je filtriran po statusu ili prioritetu
3. Kliknite "Očisti" za uklanjanje svih filtera
4. Osvježite stranicu (F5)

#### Ne mogu učitati sliku u objavu

**Problem:** Prikazuje se greška pri učitavanju slike

**Rješenja:**
1. Provjerite je li slika veća od 10MB - ako je, smanjite je
2. Provjerite format slike - podržani su: JPG, PNG, GIF, WebP
3. Pokušajte s drugom slikom za test
4. Provjerite internetsku vezu

#### Workflow pravilo se ne izvršava

**Problem:** Kreirano pravilo ne reagira na okidače

**Rješenja:**
1. Provjerite je li pravilo **omogućeno** (zeleni prekidač)
2. Provjerite je li okidač pravilno konfiguriran
3. Koristite **"Testiraj pravilo"** za provjeru konfiguracije
4. Provjerite povijest izvršavanja za eventualnu grešku
5. Provjerite logove aktivnosti za detalje

#### Stranica se sporo učitava

**Problem:** Platforma je spora ili se ne učitava

**Rješenja:**
1. Provjerite internetsku vezu
2. Osvježite stranicu (F5)
3. Očistite predmemoriju preglednika (cache)
4. Pokušajte s drugim preglednikom
5. Provjerite status vanjskih usluga - možda je problem na poslužitelju

#### Zaboravio sam lozinku

**Rješenje:**
1. Na stranici za prijavu kliknite **"Zaboravili ste lozinku?"**
2. Unesite svoju email adresu
3. Provjerite email za link za resetiranje
4. Ako ne dobijete email, kontaktirajte administratora za ručno resetiranje

#### Sesija je istekla

**Problem:** Prikazuje se poruka "Sesija je istekla"

**Rješenje:**
- Sesije traju 24 sata
- Prijavite se ponovno
- Vaši podaci su spremljeni i neće biti izgubljeni

### Poruke o Greškama

| Poruka | Značenje | Rješenje |
|--------|----------|----------|
| "Greška u mreži" | Problem s internetskom vezom | Provjerite vezu i pokušajte ponovno |
| "Pristup zabranjen" | Nemate dozvolu za tu akciju | Kontaktirajte administratora za promjenu uloge |
| "Traženi resurs nije pronađen" | Stranica ili podatak ne postoji | Provjerite URL ili se vratite na početnu |
| "Previše zahtjeva" | Prekoračen limit zahtjeva | Pričekajte minutu i pokušajte ponovno |
| "Usluga trenutno nije dostupna" | Poslužitelj je nedostupan | Pokušajte kasnije ili kontaktirajte podršku |

### Kontakt Podrške

Ako niste pronašli rješenje za svoj problem:

1. Provjerite dokumentaciju u **"Pomoć"** izborniku
2. Kontaktirajte svog administratora sustava
3. Za tehničke probleme, administrator može pregledati logove aktivnosti
4. Za hitne probleme, kreirajte tiket s prioritetom "Hitna"

---

## Dodatne Informacije

### Sigurnosne Preporuke

1. **Nikada ne dijelite svoju lozinku** s drugima
2. **Koristite jaku lozinku** koja zadovoljava sve zahtjeve
3. **Odjavite se** kada ne koristite platformu, posebno na dijeljenim računalima
4. **Redovito mijenjajte lozinku** (preporučeno svakih 90 dana)
5. **Provjerite URL** prije unosa pristupnih podataka

### Najbolje Prakse

**Za Registrirane Korisnike:**
- Budite detaljni u opisu problema u tiketima
- Dodajte sve relevantne informacije (lokacija, vrijeme, greška)
- Odgovarajte na komentare tehničara pravovremeno
- Povežite tiket s IT imovinom ako je primjenjivo

**Za Tehničare:**
- Redovito provjeravajte dodijeljene tikete
- Ažurirajte status tiketa kako napredujete
- Dokumentirajte proces rješavanja u komentarima
- Održavajte evidenciju IT imovine ažurnom
- Objavljujte pravovremene najave o održavanju

**Za Administratore:**
- Redovito pregledavajte logove aktivnosti
- Testirajte workflow pravila prije aktivacije
- Održavajte sustav uloga prema potrebama organizacije
- Redovito provjeravajte status vanjskih usluga
- Provodite sigurnosne provjere korisničkih računa

### Tipkovničke Kratice

(Ako su implementirane)
- `Ctrl + /` - Otvori pomoć
- `Ctrl + K` - Fokusiraj pretraživanje
- `Esc` - Zatvori modal
- `Alt + N` - Novi tiket/objava (ovisno o stranici)

---

## Verzija i Ažuriranja

**Verzija dokumenta:** 1.0  
**Datum:** 2024  
**FlowOps Verzija:** 1.0

Za najnovije informacije o ažuriranjima platforme, provjerite sekciju Objave ili kontaktirajte administratora.

---

## Zaključak

FlowOps platforma osmišljena je za pojednostavljenje IT operacija kroz intuitivno sučelje i moćne značajke automatizacije. Pratite ovaj vodič za optimalno korištenje sustava prema svojoj ulozi.

Za dodatna pitanja ili podršku, kontaktirajte svog administratora sustava ili kreirajte tiket s prioritetom koji odgovara hitnosti vašeg upita.

**Uspješno korištenje FlowOps platforme!** 🚀
