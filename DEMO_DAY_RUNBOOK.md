# FlowOps Platform - Demo Day Runbook

**For the demo presenter on demo day**

---

## 📅 Timeline for Demo Day

### T-24 Hours (Day Before Demo)

#### System Verification
```bash
# 1. Verify system readiness
node verify-demo-readiness.js

# 2. If verification fails, troubleshoot
# Start backend if needed:
cd backend
npm run dev

# Start frontend if needed (new terminal):
npm run dev

# 3. Load/refresh seed data
cd backend
node load-seed-data.js

# 4. Re-verify
cd ..
node verify-demo-readiness.js
```

#### Final Rehearsal
- [ ] Open `demo-rehearsal-checklist.md`
- [ ] Walk through entire demo
- [ ] Time each section
- [ ] Note any issues
- [ ] Verify all features work
- [ ] Practice transitions
- [ ] Review Q&A prep

#### Prepare Materials
- [ ] Print DEMO_QUICK_REFERENCE.md
- [ ] Print account credentials
- [ ] Bookmark key resources in browser
- [ ] Prepare backup browser tabs
- [ ] Charge laptop/presentation device
- [ ] Test projector/screen connection

---

### T-2 Hours (Morning of Demo)

#### Environment Setup
```bash
# 1. Start backend server
cd backend
npm run dev
# Keep this terminal open

# 2. Start frontend (new terminal)
cd ..
npm run dev
# Keep this terminal open

# 3. Verify services running
node verify-demo-readiness.js
```

#### Browser Setup
- [ ] Open Chrome/Edge in normal window
- [ ] Clear cache (Ctrl+Shift+Delete)
- [ ] Set zoom to 125% or 150%
- [ ] Close all unnecessary tabs
- [ ] Disable browser notifications
- [ ] Open backup tabs:
  - Dashboard (logged in as admin)
  - Tickets page
  - Announcements page
  - Workflow page

#### Quick System Test
- [ ] Navigate to `http://localhost:5173`
- [ ] Test login: admin@flowops.hr / FlowOps2024!
- [ ] Verify dashboard loads
- [ ] Quick check: create test ticket
- [ ] Verify external service status shows
- [ ] Logout

#### Physical Setup
- [ ] Connect to projector/display
- [ ] Test audio (if applicable)
- [ ] Position laptop for easy typing
- [ ] Have water nearby
- [ ] Set phone to silent
- [ ] Have DEMO_QUICK_REFERENCE.md visible
- [ ] Have backup device ready (optional)

---

### T-30 Minutes (Just Before Demo)

#### Final Checks
```bash
# Quick verification
node verify-demo-readiness.js

# Should show all green checks
```

#### Mental Preparation
- [ ] Review DEMO_QUICK_REFERENCE.md
- [ ] Review opening script
- [ ] Review closing script
- [ ] Take 5 deep breaths
- [ ] Positive mindset: You've got this! 💪

#### Room Setup
- [ ] Check seating arrangement
- [ ] Verify everyone can see screen
- [ ] Test microphone if using one
- [ ] Have whiteboard/flip chart available for questions
- [ ] Set stopwatch/timer for 25 minutes

---

## 🎬 Demo Execution (25 minutes)

### Opening (0:00 - 0:30)
**Script:**
> "Dobro došli! Danas ću vam predstaviti FlowOps - IT operativnu platformu koju smo razvili za centralizirano upravljanje IT operacijama."

**Actions:**
- Welcome audience
- Brief introduction
- Set expectations (25 minutes)
- Begin demo

### Part 1: Public Interface & Registration (0:30 - 4:30)
**Navigate:**
```
http://localhost:5173 → Objave → Registracija → Dashboard
```

**Key Points:**
- Croatian language throughout
- Public announcement access
- User registration with validation
- Role-based dashboard

**Time Check:** ⏱️ Should be at 4:30 mark

### Part 2: Ticket Management (4:30 - 10:30)
**Navigate:**
```
Logout → Login (ivan.novak) → Moji tiketi → Create ticket
Logout → Login (tehnicar) → Tiketi → Assign → Comment → Resolve
```

**Key Points:**
- User creates ticket
- Technician workflow
- Status tracking
- History and comments

**Time Check:** ⏱️ Should be at 10:30 mark

### Part 3: Announcement CMS (10:30 - 15:30)
**Navigate:**
```
Objave → Kategorije → Nova kategorija
Nova objava → Draft → Publish → Public view
```

**Key Points:**
- Category management
- Draft/publish workflow
- Public visibility

**Time Check:** ⏱️ Should be at 15:30 mark

### Part 4: Workflow Automation (15:30 - 20:30)
**Navigate:**
```
Login (admin) → Workflow pravila → View → Create → Test
```

**Key Points:**
- Trigger types
- Action configuration
- Test execution
- Automation benefits

**Time Check:** ⏱️ Should be at 20:30 mark

### Part 5: Asset Management (20:30 - 23:00)
**Navigate:**
```
Oprema → Inventory → Nova oprema → Link to ticket
```

**Key Points:**
- Asset tracking
- Linking with tickets
- Lifecycle management

**Time Check:** ⏱️ Should be at 23:00 mark

### Part 6: User Administration (23:00 - 26:00)
**Note:** This is where you might run over - can be shortened

**Navigate:**
```
Korisnici → Edit → Change role
Audit log → Filter → View
```

**Key Points:**
- User management
- Audit trail
- Security logging

### Part 7 & 8: Dashboard & Responsive (26:00 - 28:00)
**Quick demonstration:**
- Dashboard statistics
- External service integration
- Mobile responsive (F12 → device mode)

**Time Check:** ⏱️ Should be wrapping up

### Closing (28:00 - 29:00)
**Script:**
> "To je to! U 25 minuta smo prošli kroz sve ključne funkcionalnosti FlowOps platforme. Imate li pitanja?"

---

## 🚨 Troubleshooting During Demo

### Issue: Server Not Responding

**Symptoms:**
- Page won't load
- 500 errors
- Connection refused

**Quick Fix:**
1. Stay calm - don't panic
2. Say: "Izgleda da imamo tehnički problem. Koristit ću backup primjer."
3. Use backup browser tab with pre-loaded content
4. Continue narration while showing static content
5. Check terminals for errors if time allows

**Prevention:**
- Have backup tabs pre-loaded
- Test everything 30 minutes before

### Issue: Login Fails

**Symptoms:**
- Wrong password error
- Account not found
- Session expired

**Quick Fix:**
1. Double-check credentials from DEMO_QUICK_REFERENCE.md
2. Try alternative account:
   - Admin: admin@flowops.hr / FlowOps2024!
   - Tehničar: tehnicar@flowops.hr / FlowOps2024!
3. If all fail: Show API documentation and explain authentication architecture

**Prevention:**
- Test all accounts before demo
- Have credentials visible

### Issue: Feature Not Working

**Symptoms:**
- Button doesn't respond
- Form validation errors
- Unexpected behavior

**Quick Fix:**
1. Acknowledge: "Interesantno, ovdje vidimo rubni slučaj."
2. Explain what *should* happen
3. Show documentation or code to illustrate
4. Move to next feature smoothly

**Prevention:**
- Full rehearsal day before
- Know which features are stable vs. demo-only

### Issue: Running Over Time

**Symptoms:**
- Past 10 minutes and only on Part 2
- Audience restless
- More content to cover

**Quick Fix:**
1. Check time discreetly
2. Speed up next sections:
   - Skip category creation (Part 3)
   - Show existing workflow instead of creating (Part 4)
   - Quick asset view only (Part 5)
   - Skip user management, show only audit log (Part 6)
3. Abbreviate responsive demo
4. Strong closing summary

**Prevention:**
- Practice timing
- Know what can be cut

### Issue: Unexpected Question Mid-Demo

**Symptoms:**
- Audience member interrupts
- Question about something not yet covered

**Quick Fix:**
1. Polite response: "Odlično pitanje! Hoćemo to pokriti u [Part X], ali mogu odmah ukratko odgovoriti..."
2. Brief answer (30 seconds max)
3. Continue: "Vratit ćemo se detaljnije na to za nekoliko minuta."
4. Or defer: "Sačuvajmo to pitanje za Q&A na kraju kako ne bismo izgubili nit."

**Prevention:**
- Set expectations at start
- Allocate Q&A time at end

---

## ❓ Q&A Session (Post-Demo)

### Expected Technical Questions

**Q: Kako se platforma skalira?**
**A:** Detailed response in DEMO_WORKFLOW.md, quick summary:
- Stateless JWT authentication → horizontal scaling
- Supabase managed database with replication
- Frontend is static → CDN distribution
- Tested for 100+ concurrent users

**Q: Sigurnost podataka?**
**A:**
- Bcrypt password hashing (12 rounds)
- JWT tokens (24-hour expiry)
- RBAC on all endpoints
- SQL injection prevention
- XSS output sanitization
- Rate limiting
- Comprehensive audit logging

**Q: LDAP/Active Directory integracija?**
**A:**
- Architecture supports pluggable auth providers
- Currently Supabase Auth
- Can be extended with LDAP/AD through auth service layer

**Q: Email notifikacije?**
**A:**
- Architecture prepared for email
- Workflow action types include notifications
- Needs email service provider integration (SendGrid, AWS SES)
- Queue system recommended for async sending

**Q: Real-time updates?**
**A:**
- Currently polling-based
- Can upgrade to:
  - Supabase Realtime subscriptions
  - WebSocket connections
  - Server-Sent Events (SSE)

**Q: Hardware requirements?**
**A:**
- Backend: 2 vCPU, 4GB RAM, 20GB storage
- Frontend: Static hosting (CDN)
- Database: PostgreSQL 14+, 4GB RAM
- For 100+ concurrent: load balancer + multiple instances

**Q: Deployment process?**
**A:**
- Frontend: `npm run build` → static files → CDN
- Backend: Docker or Node.js deployment
- Database: Migrations via scripts
- CI/CD ready (GitHub Actions, GitLab CI)

**Q: Cijena / Licenciranje?**
**A:**
- Open source / academic project (adjust based on actual licensing)
- Supabase costs vary by usage
- Self-hosting option available

### Expected Feature Questions

**Q: Može li workflow engine raditi složenije scenarije?**
**A:**
- Yes! Supports:
  - Chainable actions
  - Conditional logic
  - Multiple trigger types
  - Cron schedule-based
  - External API integration
  - Extensible action types

**Q: SLA management?**
**A:**
- Workflow rules can implement SLA escalation
- Time-based triggers for overdue tickets
- Automatic notifications
- Can be extended with priority queues

**Q: Mobile aplikacija?**
**A:**
- Currently responsive web application
- Works well on mobile browsers
- Native mobile app possible (React Native)
- PWA capabilities can be added

---

## 📝 Post-Demo Checklist

### Immediate (5 minutes after demo)
- [ ] Thank audience
- [ ] Collect business cards/contact info
- [ ] Note all questions asked
- [ ] Note features that generated most interest
- [ ] Save any feedback received

### Same Day
- [ ] Email follow-up to attendees
- [ ] Share demo materials (if appropriate):
  - DEMO_WORKFLOW.md
  - API.md
  - Installation guide
- [ ] Document lessons learned
- [ ] Note improvements for next demo

### Within 24 Hours
- [ ] Update DEMO_WORKFLOW.md with improvements
- [ ] Fix any critical issues discovered
- [ ] Update Q&A section with new questions
- [ ] Debrief with team (if applicable)

---

## 📊 Demo Success Metrics

Track these for post-demo analysis:

- [ ] **Timing:** Did you hit 25 minutes? (+/- 3 min acceptable)
- [ ] **Coverage:** Did you demonstrate all 8 major features?
- [ ] **Engagement:** Did audience ask questions?
- [ ] **Technical:** Did everything work as expected?
- [ ] **Clarity:** Did audience understand the value proposition?
- [ ] **Interest:** Any follow-up requests or inquiries?

---

## 💡 Pro Tips

### Before Demo
1. **Arrive 30 minutes early** - Murphy's Law applies
2. **Test everything twice** - Once yesterday, once today
3. **Hydrate** - Keep water nearby
4. **Breathe** - You know this material!

### During Demo
1. **Slow down** - You'll naturally speak faster
2. **Make eye contact** - Connect with audience
3. **Pause for effect** - Let impressive features sink in
4. **Smile** - Enthusiasm is contagious
5. **If stuck, narrate** - Explain what you're doing

### After Demo
1. **Don't apologize excessively** - Small glitches happen
2. **Focus on what worked** - Build on success
3. **Learn and iterate** - Every demo improves the next
4. **Celebrate** - You did it! 🎉

---

## 🎯 Demo Day Affirmations

Before you start:

> ✅ I have prepared thoroughly  
> ✅ I know this system inside and out  
> ✅ I have rehearsed multiple times  
> ✅ I have backup plans for common issues  
> ✅ I am ready to answer questions  
> ✅ This demo will showcase our excellent work  
> ✅ I've got this! 💪

---

## 📞 Emergency Contacts

**Technical Support:**
- Backup presenter: ___________________
- System admin: ___________________
- Phone: ___________________

**Venue:**
- IT support: ___________________
- Facility contact: ___________________

---

## ✅ Final Checklist

**T-30 minutes:**
- [ ] Servers running and verified
- [ ] Browser configured correctly
- [ ] Backup tabs loaded
- [ ] Physical setup complete
- [ ] DEMO_QUICK_REFERENCE.md visible
- [ ] Water nearby
- [ ] Phone silenced
- [ ] Confident and ready

---

**Good luck! Remember: You know this system better than anyone in the room. Be confident, be clear, and show them what FlowOps can do!**

**🚀 Sretno! Let's show them what we've built! 🚀**
