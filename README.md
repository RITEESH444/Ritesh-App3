# Quizly — AI Quiz Generator

An AI-powered quiz application developed as **Project 03 of the Ritesh App portfolio**. It helps students generate quizzes on different topics, test their knowledge, and track their learning progress through interactive assessments.

## Features

- **Dashboard:** Access quiz generation and learning features.
- **Topic-Based Quiz Generation:** Generate quizzes based on user-provided topics.
- **Difficulty Selection:** Choose Easy, Medium, or Hard difficulty.
- **Question Count:** Generate 1–20 questions per quiz.
- **Multiple Question Types:** Supports Multiple Choice Questions (MCQs) and True/False questions.
- **Local AI Generation:** Generate quizzes using the locally running Qwen3 1.7B model through Ollama.
- **Demo Mode:** Use built-in sample question banks without requiring a local AI setup.
- **Automatic Fallback:** Uses built-in questions when the local AI service is unavailable.
- **Quiz Navigation:** Move between questions using Previous and Next controls.
- **Answer Preservation:** Retain selected answers while navigating through a quiz.
- **Results & Scoring:** View scores and quiz performance after submission.
- **Answer Explanations:** Review explanations for quiz answers.
- **AI Answer Verification:** Uses a second AI pass to check generated answers and explanations.
- **Retry Quiz:** Attempt the quiz again.
- **Quiz History:** View previous quiz attempts.
- **Local Storage:** Save quiz history in the browser.
- **Responsive Design:** Supports desktop and mobile devices.

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript
- Browser Local Storage

**Backend**
- Python
- Flask
- Flask-CORS

**AI Integration**
- Ollama
- Qwen3 1.7B

**Tools:** Visual Studio Code, Git, GitHub

## Run Locally

### Prerequisites

- Python
- Ollama
- Visual Studio Code
- Live Server extension for Visual Studio Code

### Installation & Setup

1. Clone this repository:

```bash
git clone https://github.com/RITEESH444/Ritesh-App3.git
```

2. Open the project folder:

```bash
cd Ritesh-App3
```

3. Create and activate a Python virtual environment:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```

4. Install the required Python dependencies:

```bash
py -m pip install -r backend/requirements.txt
```

5. Download the Qwen3 1.7B model:

```bash
ollama pull qwen3:1.7b
```

6. Start the Flask backend:

```bash
py .\backend\app.py
```

7. Open the `frontend` folder in Visual Studio Code and launch `index.html` using the Live Server extension.

The frontend will typically be available at:

```text
http://127.0.0.1:5500/frontend/index.html
```

The Flask backend runs at:

```text
http://127.0.0.1:5000
```

The local AI functionality requires the Flask backend and Ollama to be running.

## Live Web Application

**Quizly — AI Quiz Generator**

[Open Quizly](https://riteesh444.github.io/Ritesh-App3/)

The public GitHub Pages version runs in Demo Mode using built-in sample question banks. Local AI generation requires the separate local backend and Ollama setup.

## AI Generation & Data Storage

Quizly supports two ways to generate quizzes:

- **Local AI Mode:** Uses the Qwen3 1.7B model through Ollama and the Flask backend to generate topic-based quizzes.
- **Demo Mode:** Uses built-in sample question banks and works without a local AI backend.

The application also performs a second AI pass to check generated answers and explanations. This verification helps improve reliability but does not guarantee that every generated answer is correct.

Quiz history is stored using browser Local Storage on the current browser and device. It is not automatically synchronized across devices.

The GitHub Pages deployment hosts the frontend only. The Flask backend and local AI model must run on the user's computer for Local AI functionality.

## Project Structure

```text
Ritesh-App3/
├── .github/
│   └── workflows/
│       └── static.yml
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   ├── .env.example
│   └── .gitignore
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
└── README.md
```

## Developer

**Ritesh Yadav**

- [GitHub Profile](https://github.com/RITEESH444)
- [Project Repository](https://github.com/RITEESH444/Ritesh-App3)

## Project Status

**Completed**

- Quiz generation: Implemented
- Local AI integration: Implemented
- Demo Mode: Implemented
- Answer verification: Implemented
- Quiz results and explanations: Implemented
- Quiz history and browser storage: Implemented
- Responsive frontend: Implemented
- GitHub repository: Published
- GitHub Pages deployment: Active

---

Part of the **Ritesh App Project Portfolio**.
