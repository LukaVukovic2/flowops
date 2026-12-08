# AI Chatbot Implementation - External API Integration

## Overview

FlowOps now integrates with **OpenAI's ChatGPT API** to provide an AI-powered self-service support chatbot. This reduces ticket volume by helping users resolve common IT problems before creating tickets.

---

## 🎯 Business Value

**Problem**: Users create tickets for simple, repetitive IT issues (password resets, VPN problems, printer issues).

**Solution**: AI chatbot provides immediate, 24/7 self-service support for common problems.

**Benefits**:
- ✅ Reduced ticket volume (fewer simple/repetitive tickets)
- ✅ Faster user support (instant AI responses)
- ✅ Lower support costs (automation for common issues)
- ✅ Better technician efficiency (focus on complex issues)
- ✅ 24/7 availability (no wait times)

---

## 🔌 External API: OpenAI ChatGPT

### API Details
- **Service**: OpenAI ChatGPT API (GPT-3.5-turbo)
- **Endpoint**: `https://api.openai.com/v1/chat/completions`
- **Authentication**: Bearer token (API key)
- **Request Format**: JSON
- **Response Format**: JSON

### Configuration
```javascript
// backend/src/config/external.js
export const externalConfig = {
  openaiApiKey: process.env.OPENAI_API_KEY,
  openaiModel: 'gpt-3.5-turbo',
  requestTimeoutMs: 30000  // 30 second timeout
};
```

### Environment Variables
```bash
# .env file (NOT committed to git)
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx  # Your OpenAI API key
OPENAI_MODEL=gpt-3.5-turbo
```

---

## 🏗️ Architecture

### Backend Implementation

**1. Service Layer** (`backend/src/services/external.service.js`)
```javascript
class OpenAIService {
  async sendMessage(userMessage, conversationHistory) {
    // Makes HTTP POST request to OpenAI API
    // Includes system prompt: "Ti si AI asistent za IT service desk..."
    // Returns AI response or fallback error message
  }
  
  getFallbackResponse(error) {
    // Handles all error scenarios with Croatian messages
    // Returns user-friendly error based on error type
  }
}

class AIChatManager {
  async chat(userId, message) {
    // Manages conversation history per user
    // Keeps last 10 messages for context
    // Returns AI response
  }
}
```

**2. Controller** (`backend/src/controllers/ai.controller.js`)
```javascript
export async function sendChatMessage(req, res) {
  // POST /api/v1/ai/chat
  // Validates message, sends to OpenAI
  // Returns AI response or error
}
```

**3. Routes** (`backend/src/routes/ai.routes.js`)
```
POST   /api/v1/ai/chat           - Send message to AI
DELETE /api/v1/ai/conversation   - Clear chat history
GET    /api/v1/ai/status         - Check if AI is available
```

### Frontend Implementation

**Chat Widget** (`src/components/ai/AIChatWidget.jsx`)
- Floating button in bottom-right corner
- Full chat interface with message history
- Real-time typing indicators
- Error handling with user-friendly messages
- Auto-scroll to latest message
- Clear conversation button

---

## 📊 Data Flow

### Successful Chat Flow:

```
1. User clicks chat button → Chat widget opens
2. User types: "Kako resetirati lozinku?"
3. Frontend → POST /api/v1/ai/chat
   {
     "message": "Kako resetirati lozinku?"
   }
4. Backend → OpenAI API
   POST https://api.openai.com/v1/chat/completions
   {
     "model": "gpt-3.5-turbo",
     "messages": [
       {"role": "system", "content": "Ti si AI asistent..."},
       {"role": "user", "content": "Kako resetirati lozinku?"}
     ]
   }
5. OpenAI responds with AI message
6. Backend → Frontend
   {
     "success": true,
     "data": {
       "message": "Za resetiranje lozinke:\n1. Idite na...",
       "timestamp": "2024-01-15T10:30:00Z"
     }
   }
7. User sees AI response in chat
```

---

## ✅ Requirements Satisfaction

| Requirement | Implementation | Status |
|------------|----------------|--------|
| **External API integration** | OpenAI ChatGPT API | ✅ |
| **Meaningful role in app** | Self-service support reduces tickets | ✅ |
| **HTTP request & JSON** | POST to OpenAI, parses JSON response | ✅ |
| **Success handling** | Displays AI message in chat | ✅ |
| **Error handling - API down** | Fallback message in Croatian | ✅ |
| **Error handling - timeout** | 30s timeout with error message | ✅ |
| **Error handling - invalid response** | Validates JSON structure | ✅ |
| **Error handling - rate limit** | Detects 429, shows "Prekoračeno ograničenje" | ✅ |
| **API key security** | Stored in `.env`, gitignored | ✅ |
| **Keys not in frontend** | Backend-only integration | ✅ |
| **Timeout** | 30 second timeout configured | ✅ |
| **Used in application** | Visible on all pages for authenticated users | ✅ |

---

## 🛡️ Error Handling (All Scenarios)

### 1. ✅ API Returns Data Successfully
```json
{
  "success": true,
  "data": {
    "message": "Za resetiranje lozinke, slijedite ove korake:\n1. ...",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

### 2. ⏱️ Timeout (30 seconds)
```javascript
error.code === 'ECONNABORTED'
→ "Vrijeme čekanja za odgovor je isteklo. Pokušajte ponovno."
```

### 3. 🌐 Network Error / API Unreachable
```javascript
error.code === 'ENOTFOUND'
→ "AI servis trenutno nije dostupan. Pokušajte kasnije ili otvorite ticket."
```

### 4. 🔑 Authentication Error (Invalid API Key)
```javascript
error.response.status === 401
→ "AI servis nije pravilno konfiguriran. Kontaktirajte administratora."
```

### 5. ⚠️ Rate Limit Exceeded
```javascript
error.response.status === 429
→ "Prekoračeno ograničenje zahtjeva. Pokušajte za nekoliko minuta."
```

### 6. 🔧 Server Error (OpenAI down)
```javascript
error.response.status >= 500
→ "AI servis doživljava tehničke poteškoće. Molimo otvorite ticket."
```

### 7. 📋 Invalid Response Structure
```javascript
if (!choices || choices.length === 0) {
  throw new Error('Invalid API response: no choices returned');
}
→ "Nažalost, trenutno ne mogu odgovoriti. Otvorite ticket."
```

### 8. ⚙️ API Not Configured
```javascript
if (!this.apiKey || this.apiKey === 'your-openai-api-key')
→ "AI asistent nije konfiguriran. Za pomoć otvorite ticket."
```

---

## 🔒 Security Implementation

### 1. API Key Protection
```bash
# .env file (gitignored)
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx

# .env.example (committed to git)
OPENAI_API_KEY=your-openai-api-key-here
```

### 2. Backend-Only Integration
```
❌ Frontend cannot call OpenAI directly
✅ Frontend → Your API → OpenAI API
```

Frontend only knows about `/api/v1/ai/chat`, never sees OpenAI endpoint or API key.

### 3. Authentication Required
```javascript
router.post('/chat', authMiddleware, ...);
```
Only authenticated users can use the chatbot.

### 4. Input Validation
```javascript
body('message')
  .trim()
  .notEmpty()
  .isLength({ max: 1000 })
```
Validates message length, prevents abuse.

---

## 🎨 User Experience

### Chat Widget Features:
- **Floating Button**: Always accessible in bottom-right corner
- **Welcome Message**: Introduces AI capabilities
- **Real-time Chat**: Instant responses
- **Typing Indicator**: Shows "AI razmišlja..."
- **Error Feedback**: Clear error messages in Croatian
- **Conversation Memory**: Remembers last 10 messages
- **Clear Chat**: Reset conversation button
- **Timestamps**: Shows when messages were sent
- **Professional Design**: Matches app's dark theme

### What AI Can Help With:
- Password reset instructions
- VPN connection problems
- Printer troubleshooting
- Email configuration
- Basic network issues
- Software problems (Office, Teams, etc.)

### When to Create Ticket:
If AI can't solve the problem, it suggests:
> "Za ovaj problem preporučujem otvaranje ticketa kako bi vam tehničar mogao detaljnije pomoći."

---

## 📋 Setup Instructions

### 1. Get OpenAI API Key
1. Go to https://platform.openai.com/api-keys
2. Create an account / Sign in
3. Create a new API key
4. Copy the key (starts with `sk-proj-...`)

### 2. Configure Backend
```bash
cd backend
nano .env  # or edit with your editor

# Add this line:
OPENAI_API_KEY=sk-proj-your-actual-key-here
```

### 3. Test the Integration
```bash
# Start backend
cd backend
npm run dev

# In another terminal, test the endpoint:
curl -X POST http://localhost:3000/api/v1/ai/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"message":"Kako resetirati lozinku?"}'
```

### 4. Use in Application
1. Login to FlowOps
2. Click the floating chat button (bottom-right)
3. Type a message: "Kako resetirati lozinku?"
4. AI responds with instructions

---

## 💰 Cost Considerations

### OpenAI Pricing (GPT-3.5-turbo):
- **Input**: $0.50 per 1M tokens (~750k words)
- **Output**: $1.50 per 1M tokens (~750k words)

### Estimated Usage:
- Average message: ~100 tokens
- Average response: ~200 tokens
- **Cost per conversation**: ~$0.0003 (0.03 cents)
- **1000 conversations**: ~$0.30

### Free Tier:
- New OpenAI accounts get $5 free credit
- Good for ~16,000 conversations

---

## 🧪 Testing Error Scenarios

### Test Timeout:
```javascript
// Set very short timeout in external.service.js
requestTimeoutMs: 100  // 100ms

// Try to chat → will timeout
```

### Test Invalid API Key:
```bash
# In .env
OPENAI_API_KEY=invalid-key

# Chat will show: "AI servis nije pravilno konfiguriran"
```

### Test API Unavailable:
```bash
# In external.service.js
this.apiUrl = 'https://fake-invalid-domain.com/api';

# Chat will show: "AI servis trenutno nije dostupan"
```

---

## 📸 Screenshots for Presentation

### 1. Chat Widget Closed
![Floating button in bottom-right corner]

### 2. Chat Widget Open
![Full chat interface with welcome message]

### 3. Successful Conversation
![User asks "Kako resetirati lozinku?", AI provides step-by-step instructions]

### 4. Error Handling
![API error shown with user-friendly Croatian message]

---

## 🎓 Presentation Script

> "FlowOps integrira OpenAI ChatGPT API za pružanje AI-podrške korisnicima. Kada korisnik ima problem, umjesto odmah otvaranja ticketa, može pitati AI asistenta za pomoć.
>
> AI asistent je treniran za IT service desk scenarije i odgovara na hrvatskom jeziku. Može pomoći s uobičajenim problemima poput resetiranja lozinke, VPN problema, i konfiguracije email-a.
>
> [Demo: Show chat widget]
>
> Integracija implementira sva sigurnosna pravila:
> - API ključ pohranjen u .env datoteci koja nije u git repozitoriju
> - Frontend nikada ne vidi OpenAI API ključ
> - Sve komunikacije prolaze kroz naš backend
>
> [Demo: Show error handling]
>
> Sustav rukovodi svim greškama:
> - Ako API ne odgovori → prikazuje fallback poruku
> - Ako je API ključ neispravan → obavještava administratora
> - Ako je dosegnuto ograničenje zahtjeva → predlaže pokušaj kasnije
>
> Ova integracija smanjuje broj ticketa jer korisnici prvo pokušavaju dobiti pomoć od AI-a, što oslobađa tehničare za složenije probleme."

---

## ✅ Files Created/Modified

### New Files:
- `backend/src/controllers/ai.controller.js` - AI chat controller
- `backend/src/routes/ai.routes.js` - AI API routes
- `src/components/ai/AIChatWidget.jsx` - Chat widget component
- `AI_CHATBOT_IMPLEMENTATION.md` - This documentation

### Modified Files:
- `backend/src/services/external.service.js` - Replaced GitHub with OpenAI
- `backend/src/config/external.js` - Updated config for OpenAI
- `backend/src/routes/index.js` - Export ai routes
- `backend/src/app.js` - Register /api/v1/ai routes
- `backend/.env.example` - Added OPENAI_API_KEY
- `src/App.jsx` - Added AIChatWidget

---

## 🎯 Requirement Checklist

- [x] Integrate with at least one external API (OpenAI)
- [x] Meaningful role in service desk app (self-service support)
- [x] Make HTTP request (POST to OpenAI API)
- [x] Parse JSON response (extract AI message)
- [x] Handle success scenario (display AI response)
- [x] Handle API down/no response (network error, timeout)
- [x] Handle invalid response structure (missing fields)
- [x] Set request timeout (30 seconds)
- [x] Avoid unnecessary repeated calls (conversation context)
- [x] Show timestamp of last interaction (message timestamps)
- [x] API keys not in GitHub (.env gitignored)
- [x] Keys not accessible in frontend (backend-only)
- [x] Actually used in application (visible to all authenticated users)

**Status: ✅ ALL REQUIREMENTS MET**
