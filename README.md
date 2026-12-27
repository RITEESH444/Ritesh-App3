# Quizly — AI Quiz Generator

Quizly is an AI-powered quiz generation web application that helps students create and practice quizzes on different topics. It uses a locally running AI model through Ollama to generate questions, answers, and explanations.

## Live Demo

**[Open Quizly](https://riteesh444.github.io/Ritesh-App3/)**

> The live website hosts the frontend. AI quiz generation currently requires the local Flask backend and Ollama running on your computer.

## Features

- Generate quizzes from custom topics.
- Choose difficulty: Easy, Medium, or Hard.
- Select the number of questions (1–20).
- Choose Multiple Choice Questions (MCQ) or True/False.
- Answer questions one at a time.
- Navigate between previous and next questions.
- View results, scores, and explanations.
- Retry quizzes.
- Track quiz history and performance statistics.
- Save activity in browser Local Storage.
- Responsive interface for desktop and mobile.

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
- Ollama API

**AI Model**
- Qwen 3 (1.7B)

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
- Qwen 3 (1.7B) model

### 1. Clone the repository

```powershell
git clone https://github.com/RITEESH444/Ritesh-App3.git
cd Ritesh-App3
```

### 2. Install Python dependencies

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r backend/requirements.txt
```

### 3. Set up Ollama

Install Ollama from its official website:

https://ollama.com/

Download the required model:

```powershell
ollama pull qwen3:1.7b
```

Keep Ollama running while using AI quiz generation.

### 4. Start the Flask backend

From the project root, run:

```powershell
py .\backend\app.py
```

The backend runs at:

```text
http://127.0.0.1:5000
```

### 5. Open the frontend

Open the `frontend` folder in VS Code and launch `index.html` using the Live Server extension.

The local frontend will typically be available at:

```text
http://127.0.0.1:5500/frontend/index.html
```

Keep Ollama and Flask running while generating quizzes.

## Deployment

The frontend is deployed using GitHub Pages and GitHub Actions.

**Repository:**  
https://github.com/RITEESH444/Ritesh-App3

**Live Website:**  
https://riteesh444.github.io/Ritesh-App3/

The Flask backend and Ollama model are not hosted on GitHub Pages. Therefore, AI generation is available through the local setup rather than the public website.

## Future Improvements

- Publicly accessible AI quiz generation.
- Improved AI answer accuracy and validation.
- Additional question formats.
- Enhanced quiz analytics and progress tracking.

## Author

**Ritesh Yadav**

Computer Science and Engineering (AI & ML)

GitHub: https://github.com/RITEESH444

---

*Built as Project 03 of the Ritesh App portfolio.*
