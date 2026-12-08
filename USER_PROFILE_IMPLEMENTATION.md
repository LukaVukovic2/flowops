# Implementacija Korisničkog Profila

## Pregled

Implementirana je nova funkcionalnost za prikaz i uređivanje korisničkog profila. Svaki prijavljen korisnik može pristupiti svom profilu i ažurirati svoje osobne podatke.

## Funkcionalnosti

### Frontend

#### Nove stranice i komponente

1. **ProfilePage** (`src/pages/profile/ProfilePage.jsx`)
   - Glavna stranica profila
   - Prikazuje korisničke podatke
   - Omogućava prelazak u način uređivanja
   - Dostupna na ruti: `/profile`

2. **ProfileView** (`src/components/profile/ProfileView.jsx`)
   - Komponenta za prikaz profila u read-only modu
   - Prikazuje:
     - Avatar s inicijalima korisnika
     - Ime i prezime
     - Email adresu
     - Ulogu korisnika
     - Status računa (aktivan/neaktivan)
     - Datum kreiranja računa
     - Datum zadnjeg ažuriranja

3. **ProfileEdit** (`src/components/profile/ProfileEdit.jsx`)
   - Forma za uređivanje profila
   - Omogućava ažuriranje:
     - Imena
     - Prezimena
     - Email adrese
   - Validacija podataka na frontendu
   - Prikaz grešaka iz backenda

#### Navigacija

- Dodan link "Moj profil" u Sidebar (na dnu)
- Dodan link "Moj profil" u MobileMenu (na dnu)
- Ikona: User (lucide-react)

#### Prijevodi

Dodani novi ključevi u `src/locales/hr.json`:
- `profile.title` - "Profil korisnika"
- `profile.myProfile` - "Moj profil"
- `profile.viewAndEditProfile` - "Pregledajte i uredite vaše osobne podatke"
- `profile.accountStatus` - "Status računa"
- `profile.memberSince` - "Član od"
- `profile.lastUpdated` - "Zadnje ažurirano"
- `profile.securityInfo` - "Informacije o sigurnosti"
- `profile.securityInfoText` - Tekst o sigurnosti
- `profile.updateSuccess` - "Profil uspješno ažuriran"
- `profile.updateError` - "Greška pri ažuriranju profila"
- `profile.editWarningTitle` - "Napomena o uređivanju profila"
- `profile.editWarningText` - Upozorenje o vidljivosti promjena

### Backend

#### Nova API ruta

**PUT /api/v1/users/:id**
- Ažuriranje korisničkih podataka
- Autentifikacija: obavezna (authMiddleware)
- Autorizacija: 
  - Korisnici mogu ažurirati samo svoje podatke
  - Administratori mogu ažurirati sve korisnike
- Parametri:
  - `first_name` (optional): Ime korisnika
  - `last_name` (optional): Prezime korisnika
  - `email` (optional): Email adresa
- Validacija:
  - Email format
  - Provjera duplikata email adrese
  - Polja ne smiju biti prazna
- Audit log: logira se svaka promjena profila

#### Nove funkcije

1. **Model** (`backend/src/models/user.model.js`)
   - `updateUserProfile(userId, updateData)` - Ažurira osnovne podatke korisnika

2. **Controller** (`backend/src/controllers/users.controller.js`)
   - `updateUserProfile(req, res)` - Handla HTTP zahtjev za ažuriranje profila

3. **Routes** (`backend/src/routes/users.routes.js`)
   - PUT ruta za ažuriranje profila

## Sigurnosne značajke

1. **Autorizacija**
   - Korisnici mogu uređivati samo svoj profil
   - Administratori mogu uređivati sve profile
   - Zaštita od neovlaštenog pristupa (403 Forbidden)

2. **Validacija podataka**
   - Frontend validacija prije slanja
   - Backend validacija prije spremanja u bazu
   - Provjera duplikata email adrese
   - Zaštita od SQL injection (parametrizovani upiti)

3. **Audit logging**
   - Sve promjene profila se logiraju
   - Zapisuje se: tko je promijenio, što je promijeno, kada

4. **Error handling**
   - Detaljni error poruke na frontendu
   - Sigurni error poruke na backendu (ne otkrivaju interne podatke)
   - Graceful degradacija pri greškama

## Kako koristiti

### Pristup profilu

1. Prijavite se u aplikaciju
2. Kliknite na "Moj profil" u sidebar-u ili mobilnom meniju
3. Bit će prikazana stranica s vašim podacima

### Uređivanje profila

1. Na stranici profila kliknite gumb "Uredi"
2. Izmjenite željene podatke (ime, prezime, email)
3. Kliknite "Spremi" za spremanje ili "Odustani" za poništavanje

### Napomene

- Promjene će biti odmah vidljive nakon spremanja
- Email adresa mora biti jedinstvena u sustavu
- Administratori ne mogu promijeniti svoju ulogu kroz profil (samo kroz admin panel)

## Tehnički detalji

### Routing

```javascript
// App.jsx
<Route path="/profile" element={<ProfilePage />} />
```

### API endpoint

```
PUT /api/v1/users/:id
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "first_name": "Novo ime",
  "last_name": "Novo prezime",
  "email": "novi.email@example.com"
}

Response (200):
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "novi.email@example.com",
    "firstName": "Novo ime",
    "lastName": "Novo prezime",
    "role": "Registrirani_Korisnik",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-02T00:00:00.000Z"
  },
  "message": "Profil uspješno ažuriran"
}

Response (400):
{
  "error": {
    "code": "EMAIL_IN_USE",
    "message": "Email adresa je već u upotrebi"
  }
}

Response (403):
{
  "error": {
    "code": "FORBIDDEN",
    "message": "Nemate dozvolu za uređivanje ovog profila"
  }
}
```

### Dependencije

- React Router Dom (navigacija)
- Lucide React (ikone)
- Context API (autentifikacija, prijevodi, notifikacije)
- Axios (API pozivi)

## Testiranje

### Manualno testiranje

1. **Prikaz profila**
   - [ ] Provjeri da se profil pravilno prikazuje
   - [ ] Provjeri da su svi podaci točni
   - [ ] Provjeri da ikone i styling izgledaju dobro

2. **Uređivanje profila**
   - [ ] Provjeri validaciju (prazna polja, neispravan email)
   - [ ] Provjeri spremanje valjanih podataka
   - [ ] Provjeri da se promjene odmah prikazuju
   - [ ] Provjeri "Odustani" gumb

3. **Autorizacija**
   - [ ] Obični korisnik ne može uređivati tuđe profile
   - [ ] Administrator može uređivati sve profile
   - [ ] Neautentificirani korisnici ne mogu pristupiti /profile

4. **Email validacija**
   - [ ] Provjeri da se ne može koristiti već postojeći email
   - [ ] Provjeri da format email mora biti ispravan

5. **Responsivnost**
   - [ ] Desktop prikaz
   - [ ] Tablet prikaz
   - [ ] Mobilni prikaz

## Buduća proširenja

Moguća poboljšanja u budućnosti:

1. **Promjena lozinke**
   - Dodati formu za promjenu lozinke
   - Zahtijevati staru lozinku prije promjene

2. **Avatar upload**
   - Omogućiti upload slike profila
   - Prikazati avatare umjesto inicijalima

3. **Preferrencije**
   - Jezik sučelja
   - Tema (tamna/svijetla)
   - Email notifikacije (enable/disable)

4. **2FA (Two-Factor Authentication)**
   - Dodati podršku za 2FA
   - QR kod za autentifikator aplikacije

5. **Privatnost podataka**
   - Kontrola vidljivosti profila
   - Export osobnih podataka (GDPR)
   - Deaktivacija računa od strane korisnika

## Changelog

### Version 1.0.0 (2024-12-08)

**Novo:**
- Stranica za prikaz profila
- Mogućnost uređivanja imena, prezimena i email adrese
- Link u navigaciji (Sidebar i MobileMenu)
- Backend API endpoint za ažuriranje profila
- Validacija podataka
- Audit logging
- Prijevodi na hrvatski

**Sigurnost:**
- Autorizacija (korisnici mogu uređivati samo svoj profil)
- Email uniqueness provjera
- SQL injection zaštita
- Error handling

**UI/UX:**
- Responsive dizajn
- Ikone i vizualni indikatori
- Upozorenja i info poruke
- Validacione poruke
