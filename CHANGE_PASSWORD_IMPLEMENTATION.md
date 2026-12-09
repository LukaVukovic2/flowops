# Change Password Feature Implementation

## Overview
Implementiran je kompletan flow za promjenu lozinke koji omogućuje korisnicima da sigurno promijene svoju lozinku kroz korisničko sučelje.

## Backend Implementation

### API Endpoint
**PUT /api/v1/auth/change-password**

#### Zahtjev (Request Body)
```json
{
  "currentPassword": "string",
  "newPassword": "string",
  "confirmPassword": "string"
}
```

#### Odgovor (Response)
**Uspjeh (200 OK):**
```json
{
  "message": "Lozinka je uspješno promijenjena"
}
```

**Greška (400 Bad Request):**
```json
{
  "error": "Greška validacije",
  "message": "Poruka greške",
  "errors": ["Lista grešaka"]
}
```

**Greška (401 Unauthorized):**
```json
{
  "error": "Neispravna trenutna lozinka",
  "message": "Trenutna lozinka nije ispravna"
}
```

### Sigurnosne značajke

#### Validacija
1. **Trenutna lozinka** - provjerava se da li se podudara s postojećom lozinkom
2. **Nova lozinka** - mora zadovoljiti kompleksnost:
   - Minimalno 8 znakova
   - Jedno malo slovo (a-z)
   - Jedno veliko slovo (A-Z)
   - Jedan broj (0-9)
   - Jedan poseban znak (!@#$%^&*)
3. **Potvrda lozinke** - mora se podudarati s novom lozinkom
4. **Različitost** - nova lozinka mora biti različita od trenutne

#### Rate Limiting
- Endpoint je zaštićen rate limitingom
- Sprječava brute force napade

#### Audit Logging
- Svaka promjena lozinke se logira u audit_logs tablicu
- Zapisuje se: user_id, akcija, timestamp

#### Autentifikacija
- Zahtijeva validan JWT token
- Korisnik može promijeniti samo svoju lozinku

## Frontend Implementation

### Komponente

#### 1. ChangePasswordForm
**Lokacija:** `src/components/profile/ChangePasswordForm.jsx`

**Značajke:**
- Tri input polja (trenutna, nova, potvrda lozinke)
- Toggle za prikaz/sakrivanje lozinke (eye icon)
- Real-time validacija polja
- Error i success poruke
- Loading stanje tijekom spremanja

**Props:**
- `onSuccess: () => void` - callback nakon uspješne promjene
- `onCancel: () => void` - callback za odustajanje

#### 2. ChangePasswordPage
**Lokacija:** `src/pages/profile/ChangePasswordPage.jsx`

**Značajke:**
- Wrapper stranica s navigacijom
- Gumb "Natrag na profil"
- Integriran ChangePasswordForm
- Savjeti za sigurnu lozinku
- Automatska navigacija nakon uspjeha (2s delay)

#### 3. ProfileEdit - Ažurirano
**Lokacija:** `src/components/profile/ProfileEdit.jsx`

**Dodano:**
- Gumb "Promijeni lozinku" na dnu forme
- Link na /change-password rutu

### Routing

**Nova ruta:** `/change-password`

Dodana u `src/App.jsx`:
```jsx
<Route path="/change-password" element={<ChangePasswordPage />} />
```

**Pristup:** Svi autentificirani korisnici

## User Flow

1. **Pristup funkciji:**
   - Korisnik ide na Profil → Uredi profil
   - Klika na "Promijeni lozinku" gumb
   - Otvara se `/change-password` stranica

2. **Promjena lozinke:**
   - Unosi trenutnu lozinku
   - Unosi novu lozinku (s validacijom)
   - Potvrđuje novu lozinku
   - Klika "Promijeni lozinku"

3. **Validacija:**
   - Frontend validira polja prije slanja
   - Backend validira kompleksnost lozinke
   - Prikazuju se sve greške korisniku

4. **Uspjeh:**
   - Prikazuje se success poruka
   - Forma se čisti
   - Nakon 2 sekunde, navigira natrag na profil

## Validation Rules

### Frontend Validacija
- Sva polja obavezna
- Nova lozinka minimalno 8 znakova
- Potvrda se mora podudarati s novom lozinkom
- Nova mora biti različita od trenutne

### Backend Validacija
- Provjera trenutne lozinke (bcrypt)
- Kompleksnost nove lozinke:
  - `validatePasswordComplexity()` iz `utils/password.js`
  - Minimalno 8 znakova
  - Kombinacija velikih, malih slova, brojeva i spec. znakova
- Provjera da nova nije ista kao trenutna

## Security Considerations

1. **Hashing:** bcrypt s salt rounds (cost factor 10)
2. **Rate Limiting:** Zaštita od brute force napada
3. **Audit Trail:** Sve promjene se logiraju
4. **Token Auth:** JWT token obavezan
5. **Same-User Only:** Korisnik može mijenjati samo svoju lozinku
6. **No Password Reset:** Ne omogućava resetiranje ako korisnik ne zna trenutnu lozinku

## Localization

Dodani prijevodi u `src/locales/hr.json`:

### Auth sekcija:
- `changePassword`
- `currentPassword`
- `newPassword`
- `confirmNewPassword`
- `changePasswordSuccess`
- `changePasswordError`
- `passwordMustDiffer`
- `incorrectCurrentPassword`

### Profile sekcija:
- `changePassword`
- `passwordSecurity`
- `passwordSecurityTips`

## Testing Recommendations

### Manual Testing
1. **Happy Path:**
   - Unos ispravne trenutne lozinke
   - Unos validne nove lozinke
   - Uspješna promjena

2. **Validation Errors:**
   - Prazna polja
   - Neispravna trenutna lozinka
   - Slaba nova lozinka
   - Neslaganje potvrde
   - Ista nova i trenutna lozinka

3. **Security:**
   - Pokušaj promjene bez tokena
   - Rate limiting testiranje
   - Audit log provjera

### Automated Testing
```javascript
// Unit tests za backend endpoint
describe('PUT /auth/change-password', () => {
  test('should change password successfully', async () => {
    // Test implementation
  });
  
  test('should reject incorrect current password', async () => {
    // Test implementation
  });
  
  test('should enforce password complexity', async () => {
    // Test implementation
  });
});
```

## Future Enhancements

1. **Password Strength Meter** - vizualni indikator jačine lozinke
2. **Password History** - sprječavanje korištenja prethodnih N lozinki
3. **Email Notification** - obavijest nakon promjene lozinke
4. **Password Expiry** - obvezna promjena nakon X dana
5. **Two-Factor Authentication** - dodatna sigurnost pri promjeni lozinke
6. **Forgot Password Flow** - resetiranje lozinke putem emaila

## Files Modified/Created

### Created:
- `backend/src/routes/auth.routes.js` - dodana ruta za change-password
- `src/components/profile/ChangePasswordForm.jsx`
- `src/pages/profile/ChangePasswordPage.jsx`
- `CHANGE_PASSWORD_IMPLEMENTATION.md`

### Modified:
- `src/App.jsx` - dodana ruta
- `src/components/profile/ProfileEdit.jsx` - dodan gumb
- `src/locales/hr.json` - dodani prijevodi

## Migration Notes

Nije potrebna migracija baze podataka. Koristi se postojeća `users` tablica i `password_hash` kolona.

## API Documentation Update

Dodati u API.md:

```markdown
### Change Password
- **PUT** `/api/v1/auth/change-password`
- **Auth:** Required (JWT)
- **Body:** `{ currentPassword, newPassword, confirmPassword }`
- **Response:** Success message ili validation errors
```

## Deployment Checklist

- [x] Backend endpoint implementiran
- [x] Frontend komponente kreirane
- [x] Routing konfiguriran
- [x] Prijevodi dodani
- [x] Dokumentacija napisana
- [ ] Manual testing izvršen
- [ ] Security review proveden
- [ ] API dokumentacija ažurirana
