# Quizly — AI Quiz Generator

Quizly is an AI-powered quiz generation web application designed to help students learn and practice different subjects. It supports custom quiz topics, multiple question formats, interactive quizzes, performance tracking, and AI-generated questions using a locally running Ollama model.

## Live Demo

**[Open Quizly](https://riteesh444.github.io/Ritesh-App3/)**

The public website provides an interactive Demo Mode with built-in sample questions. Local AI generation requires the Flask backend and Ollama running on your computer.

## Features

### Quiz Generation
- Generate quizzes on different topics.
- Choose difficulty: Easy, Medium, or Hard.
- Select between 1 and 20 questions.
- Choose Multiple Choice Questions (MCQ) or True/False.
- Switch between Local AI and Demo Mode.
- Built-in sample question banks for Demo Mode.

### Interactive Quiz Experience
- Answer questions one at a time.
- Navigate between previous and next questions.
- Preserve selected answers while navigating.
- Retry quizzes.

### Results and Performance
- View final scores and performance statistics.
- Review every question and its explanation.
- Green indicators for correct answers.
- Red indicators for incorrect answers.
- Display the correct answer for each question.

### AI Features
- Local AI question generation using Ollama.
- Second-pass AI answer and explanation verification.
- Structured question validation before displaying generated quizzes.

*AI verification helps reduce incorrect answers but cannot guarantee perfect factual accuracy.*

### History and Storage
- Save completed quiz activity in browser Local Storage.
- View quiz history and performance statistics.
- Clear quiz history when needed.

### Interface
- Clean and responsive user interface.
- Desktop and mobile support.
- Easy navigation between application sections.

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

**AI**
- Ollama
- Qwen3 (1.7B)

**Deployment**
- GitHub
- GitHub Pages
- GitHub Actions

## Project Structure

```text
Ritesh-App3/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   ├── .env.example
│   └── .gitignore
│
└── .github/
    └── workflows/
        └── static.yml
```

## Run Locally

### Prerequisites

- Python
- Git
- Ollama
- Qwen3 (1.7B) model

### 1. Clone the repository

```powershell
git clone https://github.com/RITEESH444/Ritesh-App3.git
cd Ritesh-App3
```

### 2. Create a virtual environment

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 3. Install dependencies

```powershell
py -m pip install -r backend/requirements.txt
```

### 4. Install and configure Ollama

Download Ollama from its official website:

https://ollama.com/

Download the required model:

```powershell
ollama pull qwen3:1.7b
```

Keep Ollama running while using Local AI mode.

### 5. Start the Flask backend

From the project root:

```powershell
py .\backend\app.py
```

The backend will run at:

```text
http://127.0.0.1:5000
```

### 6. Open the frontend

Open `frontend/index.html` using the VS Code Live Server extension.

The local frontend will typically be available at:

```text
http://127.0.0.1:5500/frontend/index.html
```

Keep both Ollama and Flask running when generating AI quizzes.

## Generation Modes

| Mode | Description |
|---|---|
| Public Demo | Uses built-in sample questions on the GitHub Pages website. |
| Demo Mode | Uses built-in sample questions without requiring the AI backend. |
| Local AI | Generates questions using the local Ollama model through Flask. |

**Note:** GitHub Pages hosts only the frontend. It does not host the Flask backend or Ollama model. Consequently, live AI generation is available through the local setup.

## Deployment

Quizly's frontend is deployed through GitHub Pages using GitHub Actions.

**GitHub Repository:**  
https://github.com/RITEESH444/Ritesh-App3

**Live Website:**  
https://riteesh444.github.io/Ritesh-App3/

## Future Improvements

- Publicly accessible AI quiz generation.
- Improved AI accuracy and independent answer validation.
- Additional question formats.
- Enhanced analytics and learning progress tracking.

## Author

**Ritesh Yadav**

Computer Science and Engineering (AI & ML)

GitHub: https://github.com/RITEESH444

---

*Quizly is Project 03 of the Ritesh App portfolio.*