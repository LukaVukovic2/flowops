# Announcement Sorting Update

## Promena

Ažurirao sam sortiranje objava tako da se **uvek prikazuju od novijih prema starijim** na osnovu datuma kreiranja (`created_at`).

## Prethodna logika sortiranja

Backend je sortirao objave prvo po `published_at` (datum objave), zatim po `created_at`:

```javascript
query = query
  .order('published_at', { ascending: false, nullsFirst: false })
  .order('created_at', { ascending: false })
```

**Problem:** Draft objave (koje nemaju `published_at`) su se prikazivale na kraju liste jer `nullsFirst: false`.

## Nova logika sortiranja

Sada se objave sortiraju **samo po datumu kreiranja** (`created_at`), što daje bolji UX:

```javascript
query = query
  .order('created_at', { ascending: false })
```

**Rezultat:** 
- Najnovije objave su uvek prve (bilo draft ili published)
- Korisnici vide kronološki red kreiranja objava
- Jednostavnije i intuitivnije

## Testiranje

Test pokazuje da sortiranje sada radi ispravno:

```
Announcements (sorted newest to oldest):
1. Hitan tiket           - Created: 09.12.2026 14:10:04 (Draft)
2. Redovito održavanje   - Created: 09.12.2026 13:25:31 (Published)
3. tehnicar objava       - Created: 08.12.2026 00:01:19 (Published)
4. nova objava           - Created: 07.12.2026 23:51:24 (Draft)

✓ Announcements are correctly sorted from newest to oldest
```

## Izmenjeni fajlovi

- `backend/src/models/announcement.model.js`
  - Funkcija: `getAnnouncements`
  - Linija: ~170

## Uticaj

Ova promena utiče na:
- `/api/v1/announcements` - Lista svih objava (admin/tehničar)
- `/api/v1/announcements/public` - Javna lista objava
- Frontend stranice: `AnnouncementsPage.jsx` i `PublicAnnouncementsPage.jsx`
