# ✅ Gemini API Setup - BESPLATNO!

## 🎯 Zašto Gemini?

- ✅ **100% BESPLATNO** (do 1500 requestova dnevno)
- ✅ Brži od ChatGPT
- ✅ Podržava 32k tokena (duži razgovori)
- ✅ Od Googlea - pouzdan i brz

---

## 🔑 Kako dobiti Gemini API ključ (5 minuta):

### 1. Idi na Google AI Studio:
```
https://aistudio.google.com/app/apikey
```

### 2. Klikni **"Get API Key"** ili **"Create API Key"**

### 3. Odaberi:
- "Create API key in new project" (preporučeno)
- Ili odaberi postojeći Google Cloud projekt

### 4. Kopiraj API ključ:
- Počinje s: `AIza...`
- **VAŽNO:** Odmah kopiraj, kasnije ga nećeš moći vidjeti!

---

## 📝 Dodaj u projekt:

### 1. Otvori `backend/.env` file

### 2. Dodaj ovu liniju (zamijeni PASTE-YOUR-GEMINI-API-KEY-HERE):

```bash
# External APIs - Google Gemini (FREE!)
GEMINI_API_KEY=AIzaxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
GEMINI_MODEL=gemini-1.5-flash
```

### 3. Spremi file (Ctrl+S)

### 4. Restart backend:
```bash
# U backend terminalu:
# Ctrl + C (stop)
npm run dev
```

---

## ✅ Testiranje:

1. **Login** u FlowOps
2. **Klikni chat button** (dolje desno)
3. **Napiši:** "Kako resetirati lozinku?"
4. **Gemini odgovara!** 🎉

---

## 🔍 Troubleshooting:

### Error: "Gemini API key not configured"
- Provjeri da li si dodao ključ u `backend/.env`
- Provjeri da nema razmaka oko `=`
- Restart backend

### Error: 403 Forbidden
- API ključ nije valjan
- Generiraj novi ključ na https://aistudio.google.com/app/apikey

### Error: 429 Too Many Requests
- Dostignut dnevni limit (1500 requestova)
- Čekaj 24h ili napravi novi projekt

---

## 📊 Gemini Limits (FREE tier):

| Limit | Vrijednost |
|-------|-----------|
| Requests per minute | 15 |
| Requests per day | 1,500 |
| Tokens per minute | 1 million |
| Input tokens | FREE |
| Output tokens | FREE |

**Zaključak:** Praktički beskonačno za tvoj projekt! 🚀

---

## 🆚 Gemini vs OpenAI:

| Feature | Gemini 1.5 Flash | GPT-4o-mini |
|---------|-----------------|-------------|
| **Cijena** | **BESPLATAN** | $0.15 / 1M tokens |
| **Brzina** | 2-3s | 3-5s |
| **Context** | 32k tokens | 128k tokens |
| **Kvaliteta** | Odlična | Izvrsna |
| **Dnevni limit** | 1500 req | Nema (dok plaćaš) |

---

## 🎓 Za prezentaciju:

Reci:
> "Za AI chatbot koristimo Google Gemini API koji je potpuno besplatan i omogućava 1500 poziva dnevno, što je više nego dovoljno za IT service desk. API je brz, pouzdan i podržava dulje razgovore od 32k tokena."

---

Gotovo! Sad imaš **besplatnog AI asistenta** u svom projektu! 🎉
