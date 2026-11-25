# 🚀 Deploying LearnNova Backend on Render

LearnNova backend (FastAPI) ko Render.com par host karne ke 2 aasan tareeqe hain:

---

## Method 1: Automatic Blueprint (Sabse Aasan)

1. Apne GitHub repository ko push karein (jisme `render.yaml` aur `backend/requirements.txt` included hai).
2. [Render Dashboard](https://dashboard.render.com/) par jayein.
3. **New +** button par click karein aur **Blueprint** select karein.
4. Apna GitHub repo (`nahilist/learnnova`) connect karein.
5. Render automatically `render.yaml` read kar lega aur backend service configure kar dega.
6. Environment variables fill karein:
   - `GROQ_API_KEY`: Aapki Groq Cloud API key (`gsk_...`)
   - `DEEPSEEK_API_KEY`: Aapki DeepSeek API key (agar use kar rahe hain)
   - `BACKEND_SECRET`: Next.js aur FastAPI ke beech shared HMAC secret (e.g., `learnnova-secure-backend-shared-secret-dev` ya custom random 32-character string).
7. **Apply** par click karein. Backend deploy ho jayega!

---

## Method 2: Manual Web Service Setup (Render Dashboard)

Agar aap manually setup karna chahte hain:

1. [Render Dashboard](https://dashboard.render.com/) -> **New +** -> **Web Service**.
2. **Build and deploy from a Git repository** choose karein aur apna repo connect karein.
3. Form mein ye values enter karein:

| Field | Value |
| :--- | :--- |
| **Name** | `learnnova-backend` (ya aapki marzi ka naam) |
| **Region** | Singapore (`Singapore (Southeast Asia)`) ya Frankfurt / Oregon |
| **Branch** | `main` (ya aapki active feature branch) |
| **Root Directory** | `backend` *(⚠️ Bahut zaroori hai!)* |
| **Runtime** | `Python 3` |
| **Build Command** | `pip install --upgrade pip && pip install -r requirements.txt` |
| **Start Command** | `uvicorn app.main:app --host 0.0.0.0 --port $PORT --workers 2` |
| **Instance Type** | `Free` |

4. **Advanced Settings** -> **Health Check Path**:
   - `/api/health`

5. **Environment Variables** (Add Environment Variable click karein):

| Key | Value | Description |
| :--- | :--- | :--- |
| `ENVIRONMENT` | `production` | Production mode |
| `HOST` | `0.0.0.0` | Bind host |
| `BACKEND_SECRET` | `learnnova-secure-backend-shared-secret-dev` | Next.js HMAC signature secret |
| `GROQ_API_KEY` | `gsk_...` | Groq API Key |
| `GROQ_BASE_URL` | `https://api.groq.com/openai/v1` | Groq endpoint |
| `GROQ_MODEL` | `openai/gpt-oss-120b` | Groq model |
| `DEEPSEEK_API_KEY` | `sk-...` | DeepSeek API Key (Optional) |
| `DEEPSEEK_BASE_URL` | `https://api.deepseek.com` | DeepSeek endpoint |
| `DEEPSEEK_MODEL` | `deepseek-chat` | DeepSeek model |
| `CORS_ORIGINS` | `http://localhost:3000,https://learnnova-taupe.vercel.app` | Allowed CORS URLs |

6. **Create Web Service** par click karein.

---

## 🔗 Render Backend ko Next.js Frontend (Vercel) se Connect Kaise Karein

Jab Render par backend deploy ho jaye, aapko ek URL milega:
👉 Example: `https://learnnova-backend.onrender.com`

Ab Vercel Dashboard par:
1. Apne Frontend Project (`learnnova`) -> **Settings** -> **Environment Variables** mein jayein.
2. Ye 2 variables update / add karein:
   - `BACKEND_URL` = `https://<your-service-name>.onrender.com`
   - `NEXT_PUBLIC_API_URL` = `https://<your-service-name>.onrender.com`
   - `BACKEND_SECRET` = (Same secret jo Render par set kiya hai)
3. Vercel project ko **Redeploy** karein.

Ab aapka frontend seedha Render par hosted Python backend se connect ho jayega!
