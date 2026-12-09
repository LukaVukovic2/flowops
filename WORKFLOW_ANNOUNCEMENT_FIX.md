# Workflow Announcement Creation - Bug Fix

## Problem

Workflow pravilo koje je trebalo automatski kreirati objavu (announcement) kada se kreira hitan tiket nije funkcionisalo. Akcija "Kreiraj objavu" je prijavljivala grešku:

```
null value in column "author_id" of relation "announcements" violates not-null constraint
```

## Uzrok

U `backend/src/services/workflowExecutor.js`, funkcija `executeCreateAnnouncement` je pokušavala da kreira objavu sa:

```javascript
createdBy: 'workflow-system'
```

Međutim:
1. Parametar se zvao `createdBy` umesto `authorId` (što očekuje `announcementModel.createAnnouncement`)
2. Vrednost `'workflow-system'` nije validna UUID vrednost koju baza zahteva
3. `isPublished` parametar se prosleđivao direktno, ali model ne podržava to - uvek kreira draft objavu

## Rešenje

### 1. Admin korisnik je uvek kreator objave

```javascript
// Find first admin user to be the author of the announcement
const admins = await userModel.getUsers({ role: 'Administrator', limit: 1 });
if (!admins.users || admins.users.length === 0) {
  throw new Error('No administrator user found to create announcement');
}

const authorId = admins.users[0].id;
```

**Važno:** Objavu uvek kreira admin korisnik, bez obzira ko je kreirao tiket.

### 2. Sadržaj i naslov iz workflow konfiguracije

```javascript
// Create announcement with title and content from workflow config (not from ticket)
const announcement = await announcementModel.createAnnouncement({
  title: announcementTitle,        // From workflow config
  content: announcementContent,    // From workflow config
  authorId: authorId,
  categoryId: categoryId || null
});
```

**Važno:** Naslov i sadržaj objave dolaze iz workflow konfiguracije (polja "Naslov obavijesti" i "Sadržaj obavijesti"), ne iz tiketa.

### 3. Implementirana auto-publish funkcionalnost

```javascript
// Auto-publish if requested
if (autoPublish) {
  await announcementModel.publishAnnouncement(announcement.id);
}
```

## Testiranje

Test je potvrdio da sada workflow:

1. ✅ Admin je kreator objave (ne ticket creator)
2. ✅ Naslov objave odgovara polju "Naslov obavijesti" iz workflow konfiguracije
3. ✅ Sadržaj objave odgovara polju "Sadržaj obavijesti" iz workflow konfiguracije
4. ✅ Auto-publish funkcioniše kada je checkbox "Automatski objavi obavijest" označen

### Primer rezultata testa

```
📢 Created Announcement:
- Title: "Hitan tiket"
- Content: "Neka se netko brzo to riješi."
- Author: Admin Admin (admin@admin.com)
- Author Role: Administrator

✅ Verification:
✓ Author is Administrator
✓ Author is the admin user
✓ Title matches workflow config
✓ Content matches workflow config
✓ Ticket creator is different from announcement author (as expected)
```

## Izmenjeni fajlovi

- `backend/src/services/workflowExecutor.js`
  - Funkcija: `executeCreateAnnouncement`
  - Linije: ~305-345

## Važne napomene

- **Objavu uvek kreira admin korisnik**, bez obzira ko je kreirao tiket
- **Sadržaj i naslov objave se uzimaju iz workflow pravila**, ne iz tiketa
- Ako nema admin korisnika u sistemu, workflow će izbaciti grešku
- Auto-publish opcija sada pravilno funkcioniše

