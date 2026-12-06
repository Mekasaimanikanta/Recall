# 🤖 AI Interview Chatbot

A fully functional AI-powered mock interview chatbot built with:
- **Frontend**: HTML + CSS + JavaScript
- **Backend**: Python (Flask)
- **AI Model**: Groq API using Llama3

---

## 📁 Project Structure

```
ai-interview-chatbot/
│
├── backend/
│   ├── app.py               ← Flask server (main entry point)
│   ├── interview_engine.py  ← Generates interview questions via Groq
│   ├── evaluation.py        ← Scores and evaluates the interview
│   ├── resume_parser.py     ← Reads PDF or TXT resume files
│   └── requirements.txt     ← Python dependencies
│
├── frontend/
│   ├── index.html           ← Main web page
│   ├── style.css            ← All styling
│   └── script.js            ← All frontend logic
│
└── README.md                ← This file
```

---

## 🚀 Step-by-Step Setup Guide

### STEP 1 — Install Python

1. Go to https://www.python.org/downloads/
2. Download **Python 3.10 or newer**
3. During installation, check ✅ **"Add Python to PATH"**
4. Click Install Now
5. Verify: Open terminal and type `python --version`

---

### STEP 2 — Install VS Code

1. Go to https://code.visualstudio.com/
2. Download and install for your OS
3. Open VS Code
4. Install the **Python extension** (search in Extensions panel)

---

### STEP 3 — Get Your Groq API Key (FREE)

1. Go to https://console.groq.com/
2. Sign up for a free account
3. Click **API Keys** in the left menu
4. Click **Create API Key**
5. Copy the key — it looks like: `gsk_xxxxxxxxxxxxxxxxxxxx`

---

### STEP 4 — Open the Project in VS Code

1. Open VS Code
2. Click **File → Open Folder**
3. Select the `ai-interview-chatbot` folder
4. You should see all files in the Explorer panel on the left

---

### STEP 5 — Install Python Dependencies

1. Open the terminal in VS Code: **Terminal → New Terminal**
2. Navigate to the backend folder:
   ```
   cd backend
   ```
3. Install all required packages:
   ```
   pip install -r requirements.txt
   ```
4. Wait for installation to complete (takes 1-2 minutes)

---

### STEP 6 — Add Your Groq API Key

**Option A: Environment Variable (Recommended)**

On **Windows** (in terminal):
```
set GROQ_API_KEY=your_api_key_here
```

On **Mac/Linux** (in terminal):
```
export GROQ_API_KEY=your_api_key_here
```

**Option B: Edit the code directly** (simple but less secure)

Open `backend/interview_engine.py` and find this line:
```python
GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "YOUR_GROQ_API_KEY_HERE")
```
Replace `YOUR_GROQ_API_KEY_HERE` with your actual key.

Do the same in `backend/evaluation.py`.

---

### STEP 7 — Run the Flask Server

In the VS Code terminal (make sure you're in the `backend` folder):

```
python app.py
```

You should see output like:
```
==================================================
  AI Interview Chatbot Server Starting...
  Open: http://localhost:5000
==================================================
 * Running on http://127.0.0.1:5000
```

✅ **Keep this terminal open while using the app!**

---

### STEP 8 — Open the Web Page

**Option A (Simple — open HTML directly)**

1. In VS Code, open `frontend/index.html`
2. Right-click the file → **Open with Live Server**
   - If you don't have Live Server, install it from VS Code extensions
3. Your browser opens automatically

**Option B (Open file directly in browser)**

1. Open your file browser (Explorer/Finder)
2. Navigate to the `frontend` folder
3. Double-click `index.html`
4. It opens in your default browser

---

### STEP 9 — Use the Chatbot

1. **Upload Resume** — Click "Choose File", select your PDF or TXT resume
2. **Click "Upload Resume"** — Wait for "✓ Resume uploaded!"
3. **Click "Start Interview"** — The AI reads your resume and asks the first question
4. **Type your answer** in the input box and press **Enter**
5. The AI evaluates your answer and asks the next question
6. After **5 questions**, a detailed evaluation report appears!

---

## 📊 Evaluation Criteria

| Criterion              | Weight |
|------------------------|--------|
| Technical Knowledge    | 30%    |
| Problem Solving        | 25%    |
| Communication Skills   | 20%    |
| Project Understanding  | 15%    |
| Confidence             | 10%    |

---

## 🛠️ Troubleshooting

**"Module not found" error**
→ Run `pip install -r requirements.txt` again

**"CORS error" in browser**
→ Make sure Flask server is running on port 5000

**"Invalid API key" error**
→ Double-check your Groq API key is set correctly

**PDF not parsing**
→ Make sure `PyPDF2` is installed: `pip install PyPDF2`

**Can't connect to server**
→ Make sure Flask is running. Look for `* Running on http://127.0.0.1:5000`

---

## 💡 Tips for Best Results

- Upload a detailed resume with skills, projects, and experience
- Give complete, thoughtful answers (3-5 sentences)
- Mention specific technologies, tools, and experiences
- The AI adjusts questions based on your resume and answers

---

## 📦 Dependencies

| Package       | Purpose                        |
|---------------|-------------------------------|
| flask         | Web server framework           |
| flask-cors    | Allow frontend to call backend |
| groq          | Groq API client for Llama3     |
| PyPDF2        | Read PDF resume files          |
| python-dotenv | Load env variables from .env   |
