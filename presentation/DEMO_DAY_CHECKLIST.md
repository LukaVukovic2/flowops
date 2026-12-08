# FlowOps Demo Day - Ultimate Checklist

**📋 Print this page and check off as you go!**

---

## 📅 24 Hours Before Demo

### Presentation Preparation
- [ ] Open `presentation/index.html` in browser
- [ ] Go through all 15 slides
- [ ] Practice presentation flow (target: 23-25 min)
- [ ] Test navigation (arrow keys, spacebar)
- [ ] Export to PDF as backup (Ctrl+P → Save as PDF)
- [ ] Print `QUICK_REFERENCE.md` (have during demo)
- [ ] Print this checklist

### Live App Testing (If Doing Live Demo)
- [ ] Start backend: `cd backend && npm run dev`
- [ ] Start frontend: `npm run dev`
- [ ] Run verification: `node verify-demo-readiness.js`
- [ ] Test all demo accounts:
  - [ ] admin@flowops.hr / FlowOps2024!
  - [ ] tehnicar@flowops.hr / FlowOps2024!
  - [ ] ivan.novak@flowops.hr / FlowOps2024!
- [ ] Walk through demo flow from `DEMO_WORKFLOW.md`
- [ ] Time yourself (should be ~15 min for live demo portion)
- [ ] Note any issues and fix them
- [ ] Reload seed data if needed: `cd backend && node load-seed-data.js`

### Materials Preparation
- [ ] Charge laptop fully
- [ ] Charge backup battery (if have one)
- [ ] Prepare presentation clicker (if have one)
- [ ] Have phone charger as backup
- [ ] Water bottle
- [ ] Printed materials:
  - [ ] QUICK_REFERENCE.md
  - [ ] DEMO_DAY_CHECKLIST.md (this!)
  - [ ] Business cards (if applicable)

### Projector/Display Testing
- [ ] Test connection to projector/display
- [ ] Check resolution (1920x1080 recommended)
- [ ] Test fullscreen mode (F11)
- [ ] Adjust brightness if needed
- [ ] Check text readability from back of room
- [ ] Test audio (if using)

---

## ⏰ 2 Hours Before Demo

### Environment Setup
- [ ] Connect laptop to power
- [ ] Connect to projector/display
- [ ] Test display is working
- [ ] Set display mode:
  - [ ] Duplicate (recommended) - see what audience sees
  - [ ] OR Extended - presentation on main, notes on laptop

### Start Services (If Live Demo)
```bash
# Terminal 1: Backend
cd backend
npm run dev
# Keep this terminal open

# Terminal 2: Frontend
npm run dev  
# Keep this terminal open

# Terminal 3: Verification
node verify-demo-readiness.js
# Should show all green checks
```

- [ ] Backend running on http://localhost:3000
- [ ] Frontend running on http://localhost:5173
- [ ] Verification passed ✓

### Browser Setup
- [ ] Open presentation in Chrome/Edge
  - [ ] Navigate to `presentation/index.html`
  - [ ] Press F11 for fullscreen
  - [ ] Test navigation (→ ← Space)
- [ ] Open backup browser tabs (if live demo):
  - [ ] Tab 1: http://localhost:5173 (FlowOps app)
  - [ ] Tab 2: Dashboard (logged in as admin)
  - [ ] Tab 3: Tickets page
- [ ] Clear browser cache (Ctrl+Shift+Delete)
- [ ] Set browser zoom to 100% (Ctrl+0)
- [ ] Disable browser notifications
- [ ] Close all other tabs
- [ ] Bookmark bar hidden (Ctrl+Shift+B)

### Desktop Preparation
- [ ] Close all unnecessary applications
- [ ] Turn off all notifications:
  - [ ] Windows notifications (Win+N → Focus Assist ON)
  - [ ] Email client closed
  - [ ] Slack/Teams closed
  - [ ] Skype/Discord closed
- [ ] Set phone to Silent/Airplane mode
- [ ] Hide desktop icons (if visible during presentation)
- [ ] Background: simple/professional image

### Physical Setup
- [ ] Position laptop for easy viewing/typing
- [ ] Water bottle within reach
- [ ] QUICK_REFERENCE.md visible to you (not audience)
- [ ] This checklist visible
- [ ] Mouse/trackpad working properly
- [ ] Keyboard working (test arrow keys)
- [ ] Room temperature comfortable
- [ ] Lighting good (not too bright/dark)

---

## ⏱️ 30 Minutes Before Demo

### Final System Check
```bash
# Quick verification
node verify-demo-readiness.js

# Should output:
# ✓ Backend server running
# ✓ Frontend server running  
# ✓ Database accessible
# ✓ Seed data loaded
# ✓ All demo accounts working
```

- [ ] All checks passed ✓
- [ ] If any failures, troubleshoot immediately

### Final Presentation Check
- [ ] Presentation open and on Slide 1
- [ ] Fullscreen mode (F11)
- [ ] Navigation working (test → ← keys)
- [ ] Slide counter showing "1 / 15"
- [ ] Previous/Next buttons working

### Final Live App Check (If Using)
- [ ] Navigate to http://localhost:5173
- [ ] Public page loads ✓
- [ ] Login as admin works ✓
- [ ] Dashboard displays ✓
- [ ] Can create test ticket ✓
- [ ] Can navigate all pages ✓
- [ ] Logout works ✓

### Mental Preparation
- [ ] Review opening script (see below)
- [ ] Review closing script (see below)
- [ ] Review key talking points
- [ ] 5 deep breaths
- [ ] Positive mindset: "I've got this!" ✓
- [ ] Smile 😊

---

## 🎬 Showtime - Right Before You Start

### Final 60 Seconds
- [ ] Presentation on Slide 1 (Title slide)
- [ ] Fullscreen (F11)
- [ ] QUICK_REFERENCE visible to you
- [ ] Water nearby
- [ ] Phone silent ✓
- [ ] Audience settled
- [ ] Ready to begin ✓

### Opening Script (Memorize This)
```
"Dobro jutro / Dobro došli svima!

Hvala što ste ovdje. Moje ime je [IME], i danas ću vam 
predstaviti FlowOps - IT operativnu platformu za 
centralizirano upravljanje IT operacijama.

Prezentacija će trajati 25 minuta. Prvih 10 minuta 
proći ćemo kroz ključne koncepte i arhitekturu, zatim 
ćemo vidjeti live demonstraciju, i na kraju vrijeme za 
pitanja.

Započnimo!"
```

---

## ⏱️ During Presentation - Time Checkpoints

**Use this to track if you're on schedule:**

| Time | Should be at... | Action if Behind |
|------|-----------------|------------------|
| **2 min** | Slide 2 (What is FlowOps) | Speed up intro |
| **5 min** | Slide 4 (Architecture) | On track ✓ |
| **10 min** | Slide 7 OR in live demo | Skip slide 6 if needed |
| **15 min** | Slide 10 OR finishing live demo | Speed up demo |
| **20 min** | Slide 13 (Database) | Skip slides 12-13 |
| **24 min** | Slide 15 (Conclusion) | Good timing! |
| **25 min** | Q&A | Perfect! |

**If running over time (>12 min at 10-min checkpoint):**
- Skip: Workflow details (Slide 8)
- Skip: Technical details (Slides 12-13)
- Shorten: Live demo (do only ticket management)

---

## 🚀 Presentation Flow Checklist

### Slides 1-5: Introduction (Target: 10 min)
- [ ] Slide 1: Title & welcome (0:30)
- [ ] Slide 2: What is FlowOps (2:00)
- [ ] Slide 3: Key Features (2:00)
- [ ] Slide 4: Architecture (2:00)
- [ ] Slide 5: User Roles (2:00)

**Decision Point: Live Demo or Continue Slides?**

### Option A: Live Demo (Target: 15 min)
- [ ] Switch to http://localhost:5173
- [ ] Part 1: Public interface (1 min)
- [ ] Part 2: Registration & Login (2 min)
- [ ] Part 3: Ticket Management (4 min)
- [ ] Part 4: Announcement CMS (2 min)
- [ ] Part 5: Workflow Automation (3 min)
- [ ] Part 6: Assets & Admin (2 min)
- [ ] Part 7: Dashboard (1 min)

### Option B: Continue Slides
- [ ] Slide 6-7: Demo Plan (3:00)
- [ ] Slide 8: Workflow Engine (2:30)
- [ ] Slide 9: Security (2:00)
- [ ] Slide 10: Ticket Management (2:00)
- [ ] Slide 11: Dashboard (2:00)
- [ ] Slide 12: Technical Details (2:00)
- [ ] Slide 13: Database (1:30)
- [ ] Slide 14: Deployment (2:00)

### Closing (Target: 2 min)
- [ ] Switch back to presentation if did live demo
- [ ] Slide 15: Conclusion
- [ ] Thank audience
- [ ] Open for Q&A

### Closing Script (Memorize This)
```
"To je FlowOps platforma.

U zadnjih 25 minuta prošli smo kroz svih 8 glavnih 
funkcionalnosti - od ticket managementa, objavljivanja, 
workflow automatizacije, do asset managementa i 
administrativnih mogućnosti.

Platforma je production-ready, sigurna, skalabilna, 
i potpuno na hrvatskom jeziku.

Hvala vam na pažnji.

Imate li pitanja?"
```

---

## ❓ Q&A Session Checklist

### When Someone Asks a Question:
- [ ] Listen to complete question (don't interrupt)
- [ ] Paraphrase for clarification: "Ako sam dobro razumio, pitate o..."
- [ ] Answer structured:
  1. Short answer first (yes/no or key point)
  2. Elaboration if needed
  3. Example if applicable
- [ ] Check: "Odgovara li to na vaše pitanje?"

### Common Questions - Quick Answers:
Refer to QUICK_REFERENCE.md "Često Postavljana Pitanja" section

### If You Don't Know the Answer:
```
"To je odlično pitanje. Trenutno nemam točan odgovor, 
ali mogu provjeriti i javiti vam se nakon prezentacije."
```

### If Question is Too Technical:
```
"To je detaljno implementacijsko pitanje. Mogu vam 
pokazati relevantni kod ili poslati dokumentaciju."
```

---

## 🚨 Emergency Troubleshooting

### Presentation Not Displaying
- [ ] Hard refresh: Ctrl+Shift+R
- [ ] Check different browser
- [ ] Fallback: Open PDF backup
- [ ] Last resort: Narrate from memory using QUICK_REFERENCE

### Live App Not Working
- [ ] Check terminals - both running?
- [ ] Try refreshing browser (Ctrl+F5)
- [ ] Check http://localhost:3000/health
- [ ] Fallback: Use slides 6-7 to explain features
- [ ] Continue with presentation slides

### Login Fails
- [ ] Check credentials in QUICK_REFERENCE
- [ ] Try different account
- [ ] Clear cookies and try again
- [ ] Fallback: Show already logged-in backup tab

### Projector Issues
- [ ] Check cable connection
- [ ] Try Win+P to change display mode
- [ ] Restart laptop if needed
- [ ] Fallback: Presentation on laptop screen, talk louder

### Running Over Time
- [ ] Skip: Slides 12-13 (Technical details, Database)
- [ ] Speed up: Live demo (show only 2-3 features)
- [ ] Strong close: Jump to Slide 15

---

## ✅ Post-Demo Checklist

### Immediate (During Q&A)
- [ ] Answer all questions thoughtfully
- [ ] Note questions you couldn't answer (follow up later)
- [ ] Collect feedback
- [ ] Exchange contact info if requested

### After Demo (Same Day)
- [ ] Save any changes you made
- [ ] Document what went well
- [ ] Document what could improve
- [ ] Note timing (were you over/under?)
- [ ] Update demo materials based on experience
- [ ] Send thank you / follow-up emails

### Within 24 Hours
- [ ] Follow up on unanswered questions
- [ ] Send materials to interested parties
- [ ] Update DEMO_WORKFLOW.md with improvements
- [ ] Team debrief (if applicable)
- [ ] Celebrate! 🎉 You did it!

---

## 🎯 Success Metrics

**Your presentation was successful if:**
- [ ] Completed within 22-28 minutes (±3 min is fine)
- [ ] Covered all major features
- [ ] Audience engaged (asked questions)
- [ ] No major technical failures
- [ ] Clear communication of value proposition
- [ ] Positive feedback or interest expressed

**Remember:** 
- Small glitches are normal ✓
- Perfect is the enemy of good ✓
- Your enthusiasm matters more than perfection ✓

---

## 💪 Confidence Boosters

**Before you start, repeat these:**

✅ I have prepared thoroughly  
✅ I know this material inside and out  
✅ I have practiced multiple times  
✅ I have backup plans ready  
✅ The audience wants me to succeed  
✅ Small mistakes don't matter  
✅ I'm here to share something valuable  
✅ I've got this! 🚀

---

## 📞 Emergency Contacts (Fill These In)

**Technical Support:**
- Backup presenter: _______________________
- Phone: _______________________

**Venue:**
- IT support: _______________________
- Facility contact: _______________________

---

## ✨ Final Reminders

**During Presentation:**
- 🗣️ Speak slowly and clearly
- 👁️ Make eye contact
- 😊 Smile and show enthusiasm
- ⏸️ Pause between slides
- 💧 Drink water when needed

**Energy Management:**
- Start strong ⚡
- Build momentum 📈
- Finish confident 💪

---

**🎊 YOU'RE READY! GO SHOW THEM WHAT YOU'VE BUILT! 🎊**

---

**Demo Date:** ___________________  
**Time:** ___________________  
**Location:** ___________________  
**Audience:** ___________________  

**Signed:** ___________________ **Date:** ___________________

---

**Note:** Bring this checklist to your demo and physically check off items. It helps reduce anxiety and ensures nothing is forgotten!

**🚀 Sretno! You've got this! 🚀**
