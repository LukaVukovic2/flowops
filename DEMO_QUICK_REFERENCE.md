# FlowOps Demo - Quick Reference Card

**Print this page and have it handy during demo!**

---

## 🔐 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| **Administrator** | admin@flowops.hr | FlowOps2024! |
| **Tehničar** | tehnicar@flowops.hr | FlowOps2024! |
| **Registrirani** | ivan.novak@flowops.hr | FlowOps2024! |
| **Registrirani** | petra.babic@flowops.hr | FlowOps2024! |
| **Registrirani** | josip.maric@flowops.hr | FlowOps2024! |

---

## ⏱️ Demo Timing (25 minutes total)

| Section | Time | Key Points |
|---------|------|------------|
| 1. Public & Registration | 4 min | Landing, announcements, register, dashboard |
| 2. Ticket Management | 6 min | Create, filter, assign, comment, resolve |
| 3. Announcement CMS | 5 min | Category, create, publish, view public |
| 4. Workflow Automation | 5 min | View rules, create new, test execution |
| 5. Asset Management | 2.5 min | Inventory, create asset, link to ticket |
| 6. User Admin | 3 min | User management, audit log |
| 7. Dashboard & Services | 2 min | Statistics, external service status |
| 8. Responsive Design | 1.5 min | Mobile view, accessibility |

---

## 🚀 Pre-Demo Checklist

- [ ] Backend running: `http://localhost:3000`
- [ ] Frontend running: `http://localhost:5173`
- [ ] Seed data loaded: `node backend/load-seed-data.js`
- [ ] Browser cache cleared
- [ ] Browser zoom 125-150%
- [ ] Close unnecessary tabs
- [ ] Test login with admin account
- [ ] Have this reference card visible

---

## 🎯 Key Demo Highlights

### Authentication & Authorization
- ✅ 4 user roles with different permissions
- ✅ JWT token-based authentication
- ✅ Secure password hashing (bcrypt)

### Ticket Management
- ✅ Create, assign, update tickets
- ✅ Status workflow (Nova → U radu → Riješena → Zatvorena)
- ✅ Comments and history tracking
- ✅ Role-based access control

### Announcement CMS
- ✅ Category management
- ✅ Draft and publish workflow
- ✅ Public visibility
- ✅ Image support

### Workflow Automation
- ✅ Event-driven and time-based triggers
- ✅ Multiple action types
- ✅ Test/dry-run capability
- ✅ Execution logging

### IT Asset Management
- ✅ Asset inventory tracking
- ✅ Linking with tickets
- ✅ Status lifecycle management

### Administration
- ✅ User management
- ✅ Role assignment
- ✅ Comprehensive audit logging

### Dashboard
- ✅ Real-time statistics
- ✅ External service integration (GitHub Status)
- ✅ Role-based personalization

### Croatian Localization
- ✅ All UI text in Croatian
- ✅ Croatian date format (dd.MM.yyyy)
- ✅ Croatian time format (24-hour HH:mm)

---

## 🛠️ Tech Stack Summary

**Frontend:** React 18+ • Vite • Tailwind CSS • React Router  
**Backend:** Node.js • Express.js • RESTful API  
**Database:** Supabase PostgreSQL  
**Security:** JWT • bcrypt • Rate limiting • Input validation  
**Integration:** GitHub Status API

---

## 🔄 Demo Flow Navigation

### Part 1: Public Interface
```
Home → Objave → Registracija → Dashboard
```

### Part 2: Tickets
```
Login (ivan.novak) → Moji tiketi → Novi tiket → Submit
Logout → Login (tehnicar) → Tiketi → Assign → Comment → Resolve
```

### Part 3: Announcements
```
Login (tehnicar) → Objave → Upravljaj kategorijama → Nova kategorija
Nova objava → Draft → Publish → Logout → View as public
```

### Part 4: Workflows
```
Login (admin) → Workflow pravila → View existing → Novo pravilo
Configure trigger → Add actions → Save → Test
```

### Part 5: Assets
```
Oprema → View inventory → Nova oprema → Save
Tiketi → Link asset to ticket
```

### Part 6: Administration
```
Korisnici → Filter → Edit user → Change role
Audit log → Filter → View details
```

### Part 7: Dashboard
```
Nadzorna ploča → View statistics → External services status
```

### Part 8: Responsive
```
F12 → Device toolbar → Mobile view → Test navigation
```

---

## 💡 Quick Troubleshooting

### Server not responding
- Check if processes running: `Get-Process node`
- Restart servers
- Check port conflicts

### Login fails
- Verify seed data loaded
- Check console for errors
- Use backup account

### Feature not working
- Explain as "known limitation"
- Show documentation instead
- Move to next feature

### Running over time
- Skip optional checklist items
- Speed up form filling
- Shorten narration

---

## 🗣️ Key Talking Points

### Opening
> "FlowOps je sveobuhvatna IT operativna platforma koja centralizira upravljanje IT operacijama, praćenje incidenata, upravljanje imovinom, i automatizaciju workflow-a."

### Highlighting Croatian Localization
> "Posebnu pozornost smo posvetili korisničkom iskustvu - cijelo sučelje je na hrvatskom jeziku, uključujući datume, vremenske oznake, i sve poruke o greškama."

### Showing Workflow Automation
> "Workflow engine omogućava automatizaciju repetitivnih zadataka. Možete definirati pravila koja automatski reagiraju na događaje ili se izvršavaju prema rasporedu."

### Demonstrating Security
> "Platforma koristi višeslojni sigurnosni pristup - bcrypt za hashiranje lozinki, JWT tokene, role-based access control, i detaljni audit log svih akcija."

### Responsive Design
> "Platforma je potpuno responzivna - funkcionira jednako dobro na desktop računalima, tabletima, i mobilnim uređajima."

---

## 📞 Backup Resources

- **Demo Workflow:** DEMO_WORKFLOW.md (full script)
- **Checklist:** demo-rehearsal-checklist.md
- **API Docs:** API.md
- **Database Docs:** docs/DATABASE.md
- **Installation:** docs/INSTALLATION.md

---

## ❓ Common Q&A

**Q: Kako se skalira platforma?**  
A: Stateless JWT omogućava horizontalno skaliranje. Supabase pruža managed database s replication. Frontend je statički i distribuira se preko CDN-a.

**Q: Je li moguća LDAP integracija?**  
A: Da, arhitektura podržava pluggable auth providers.

**Q: Može li se slati email notifikacije?**  
A: Arhitektura je pripremljena za email. Implementacija zahtijeva email service provider (SendGrid, AWS SES).

**Q: Koji su hardware requirements?**  
A: Backend: 2 vCPU, 4GB RAM. Frontend: static hosting. Database: 4GB RAM.

---

## 🎬 Demo Opening Script

> "Dobro došli! Danas ću vam predstaviti FlowOps - IT operativnu platformu koju smo razvili za centralizirano upravljanje IT operacijama."
>
> "FlowOps kombinira više ključnih funkcionalnosti:"
> - ✓ Upravljanje tiketima za IT podršku
> - ✓ CMS sustav za objave i obavijesti
> - ✓ Praćenje IT imovine
> - ✓ Automatizaciju workflow-a
> - ✓ Integraciju s vanjskim servisima
> 
> "Demonstracija će trajati otprilike 25 minuta. Proći ćemo kroz sve ključne funkcionalnosti, prikazati različite korisničke uloge, i pokazati kako platforma rješava stvarne IT operativne izazove."
>
> "Hajdemo početi!"

---

## 🎉 Demo Closing Script

> "To je to! U 25 minuta smo prošli kroz sve ključne funkcionalnosti FlowOps platforme:"
>
> ✅ Sigurna autentifikacija s 4 korisničke uloge  
> ✅ Kompletan sustav za upravljanje tiketima  
> ✅ CMS za objave s draft/publish workflow-om  
> ✅ Napredni workflow automation engine  
> ✅ Praćenje IT imovine  
> ✅ Administracijski alati i audit logging  
> ✅ Real-time dashboard s vanjskom integracijom  
> ✅ Potpuno responzivan dizajn  
> ✅ Kompletno hrvatski jezik
>
> "Platforma je razvijena s naglaskom na sigurnost, korisničko iskustvo, i praktičnu primjenu u stvarnim IT okruženjima."
>
> "Imate li pitanja?"

---

**Keep this card visible during demo for quick reference!**

**Good luck! 🚀**
