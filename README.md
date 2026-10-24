# AI Conversational Wealth Coach

**Live demo: [freechargebiz.vercel.app](https://freechargebiz.vercel.app)**

An AI mentor that helps first-time investors understand their money. Users share a short financial profile, then ask questions in plain language. The coach explains concepts like compounding, diversification and asset allocation in terms of the user's own situation, and draws interactive charts when a picture explains it better.

> **Note on first load:** the backend runs on Render's free tier and sleeps after a period of inactivity. The first reply can take up to a minute, after which responses are fast.

## Walkthrough

![Walkthrough of the AI Wealth Coach](docs/demo.gif)

---

## Why this was built

This project was built as part of my internship interview process with **FreechargeBiz**, a subsidiary of Axis Bank. It started from a product requirements document (PRD) I wrote for the problem below, and was then built end to end as a working prototype.

**The problem.** Retail investing in India has grown fast: demat accounts went from about 40 million in 2020 to over 140 million by 2024 (NSDL and CDSL). But most first-time investors struggle to read dashboards full of ratios, indicators and charts. Many rely on friends or online forums instead, and even after learning ideas like diversification, they find them hard to apply to their own portfolio.

**The idea.** Rather than adding another dashboard, translate financial data into a conversation. A patient, jargon-free mentor reads the user's profile and portfolio, spots patterns (for example "all savings are in cash" or "portfolio is concentrated in one asset"), and turns them into short explanations with relatable examples.

---

## Features

### Personalised onboarding
A six-step optional questionnaire covers age, income, monthly savings, risk tolerance, investment goal, investment horizon, knowledge level, and the current portfolio across stocks, mutual funds, fixed deposits, cash and crypto.

### Conversational AI mentor
- Calm, supportive tone.
- Remembers the conversation within a session.
- Gently corrects misconceptions, such as "FDs always beat inflation".
- Asks clarifying questions when a question is too vague.

### Suggested follow-up questions
After each reply, the coach suggests three short follow-up questions written in the user's voice, such as "How does an SIP work?".

### Interactive charts in the chat
The model returns structured chart data that the frontend renders with Recharts. 

| Chart | Example prompt |
|---|---|
| **Compounding growth** | "What is compounding and how does it work with my savings?" |
| **Portfolio allocation** | "Show me my portfolio allocation" |
| **Investment comparison** | "Compare FD returns vs mutual fund returns over 30 years" |

### Guardrails
- No specific securities, and no buy/sell instructions.
- Off-topic questions (cooking, sports and so on) are politely redirected.
- Resists prompt-injection attempts to change its role.
- Never quotes live prices or rates; points users to NSE, BSE or their broker instead.
- Refers tax and legal questions to a SEBI-registered advisor or a CA.
- Adds an educational-purposes disclaimer to sensitive answers.

### Reliability and abuse protection
- **Cold-start detection:** on page load the site pings the backend. If it is asleep, a modal explains the delay, polls until the server is up, then closes itself.
- **Rate limiting:** a per-user limit of 10 messages a minute, a per-session limit, and a global cap of 60 a minute that protects the model quota.

### Privacy
Profile details and chat history are kept in the browser's `sessionStorage` and disappear when the tab closes. To generate replies, the profile and each message are sent to the backend and on to the model provider (Groq). The backend keeps recent conversation history in memory only and writes nothing to a database or disk. **Reset Session** clears both the browser and server copies.

---

## Try these prompts

1. "I have some debt and I'm not sure if I should invest or pay it off first"
2. "What is compounding and how does it work with my savings?"
3. "Show me my portfolio allocation"
4. "Compare FD returns vs mutual fund returns over 30 years"

---

## Architecture

- **Frontend** (`frontend/`): Next.js 16 (App Router), React 19, Tailwind CSS 4, Recharts, react-markdown. 
- **Backend** (`backend/main.py`): FastAPI. Builds the prompt from the system rules, the user's profile and the chat history. 
- **Model**: `openai/gpt-oss-120b`, served by Groq. 

### API

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Health check (also used to wake the server) |
| `POST` | `/chat` | `{ session_id, profile?, portfolio?, message }` → `{ reply, chart, follow_ups, session_id }` |
| `POST` | `/reset?session_id=…` | Clears a session's history |

---

## Running locally

**Backend** (Python 3.11 to 3.13):

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
echo "GROQ_API_KEY=your_key_here" > .env
uvicorn main:app --reload --port 8000
```

**Frontend** (Node.js 20.9 or later):

```bash
cd frontend
npm install
NEXT_PUBLIC_API_URL=http://localhost:8000 npm run dev
```

Open http://localhost:3000.

### Environment variables

| Variable | Where | Default | Purpose |
|---|---|---|---|
| `GROQ_API_KEY` | backend | (required) | Groq API key |
| `GROQ_MODEL` | backend | `openai/gpt-oss-120b` | Model to use |
| `RATE_LIMIT_PER_MINUTE` | backend | `10` | Per-user and per-session chat limit |
| `GLOBAL_RATE_LIMIT_PER_MINUTE` | backend | `60` | Total chat requests per minute |
| `NEXT_PUBLIC_API_URL` | frontend | Render URL | Backend base URL |

---

## Deployment

- **Frontend:** Vercel, at [freechargebiz.vercel.app](https://freechargebiz.vercel.app)
- **Backend:** Render free tier (`backend/start.sh`)
- **Model:** Groq inference API

---
