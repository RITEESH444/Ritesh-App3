
const API_URL = "http://127.0.0.1:5000/api/generate-quiz";
const HISTORY_KEY = "quizly_history";

const quizForm = document.getElementById("quiz-form");
const topicInput = document.getElementById("topic");
const difficultyInput = document.getElementById("difficulty");
const countInput = document.getElementById("count");
const typeInput = document.getElementById("question-type");

const generateButton = document.getElementById("generate-button");
const generateButtonText = document.getElementById("generate-button-text");
const generationError = document.getElementById("generation-error");

const views = document.querySelectorAll(".view");
const navigationButtons = document.querySelectorAll("[data-view]");

const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const questionCounter = document.getElementById("question-counter");
const progressPercentage = document.getElementById("progress-percentage");
const progressFill = document.getElementById("quiz-progress-fill");
const questionNumberBadge = document.getElementById("question-number-badge");
const questionDifficulty = document.getElementById("question-difficulty");
const quizTopicLabel = document.getElementById("quiz-topic-label");

const previousButton = document.getElementById("previous-button");
const nextButton = document.getElementById("next-button");
const submitQuizButton = document.getElementById("submit-quiz-button");

const answerReview = document.getElementById("answer-review");

// CURRENT QUIZ DATA

let currentQuiz = null;
let currentQuestionIndex = 0;
let selectedAnswers = [];
let latestResult = null;


// NAVIGATION

function showView(viewName) {
    views.forEach(view => {
        view.classList.toggle("active", view.id === `${viewName}-view`);
    });

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.view === viewName
        );
    });

    if (viewName === "dashboard") {
        renderDashboard();
    }

    if (viewName === "activity") {
        renderActivity();
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

navigationButtons.forEach(button => {
    button.addEventListener("click", event => {
        event.preventDefault();
        showView(button.dataset.view);
    });
});


// LOCAL STORAGE

function getHistory() {
    try {
        const history = JSON.parse(
            localStorage.getItem(HISTORY_KEY) || "[]"
        );

        return Array.isArray(history) ? history : [];
    } catch {
        return [];
    }
}

function saveHistory(history) {
    localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify(history)
    );
}


// FORMAT DATE

function formatDate(dateValue) {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


// DASHBOARD STATISTICS

function calculateStatistics(history) {
    const totalQuizzes = history.length;

    const totalCorrect = history.reduce(
        (sum, quiz) => sum + (Number(quiz.correct) || 0),
        0
    );

    const totalQuestions = history.reduce(
        (sum, quiz) => sum + (Number(quiz.total) || 0),
        0
    );

    const averageScore = totalQuizzes
        ? Math.round(
            history.reduce(
                (sum, quiz) => sum + (Number(quiz.score) || 0),
                0
            ) / totalQuizzes
        )
        : 0;

    return {
        totalQuizzes,
        totalCorrect,
        totalQuestions,
        averageScore
    };
}


function renderDashboard() {
    const history = getHistory();
    const stats = calculateStatistics(history);

    document.getElementById("total-quizzes").textContent =
        stats.totalQuizzes;

    document.getElementById("average-score").textContent =
        `${stats.averageScore}%`;

    document.getElementById("total-correct").textContent =
        stats.totalCorrect;

    renderHistoryList(
        document.getElementById("dashboard-history"),
        history.slice(0, 3)
    );
}


// ACTIVITY PAGE

function renderActivity() {
    const history = getHistory();
    const stats = calculateStatistics(history);

    document.getElementById("activity-total").textContent =
        stats.totalQuizzes;

    document.getElementById("activity-average").textContent =
        `${stats.averageScore}%`;

    document.getElementById("activity-correct").textContent =
        stats.totalCorrect;

    renderHistoryList(
        document.getElementById("activity-history"),
        history
    );
}


// HISTORY DISPLAY

function renderHistoryList(container, history) {
    container.replaceChildren();

    if (!history.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        const icon = document.createElement("span");
        icon.className = "empty-icon";
        icon.textContent = "✦";

        const heading = document.createElement("h3");
        heading.textContent = "Your learning journey starts here.";

        const description = document.createElement("p");
        description.textContent =
            "Complete a quiz and your activity will appear here.";

        const button = document.createElement("button");
        button.className = "secondary-button";
        button.textContent = "Create a quiz";
        button.addEventListener("click", () => showView("create"));

        empty.append(icon, heading, description, button);
        container.appendChild(empty);

        return;
    }

    history.forEach(quiz => {
        const item = document.createElement("article");
        item.className = "history-item";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = quiz.topic || "Untitled quiz";

        const description = document.createElement("p");
        description.textContent =
            `${quiz.difficulty || "Medium"} · ${quiz.total || 0} questions · ${formatDate(quiz.date)}`;

        const score = document.createElement("div");
        score.className = "history-score";

        const percentage = document.createElement("strong");
        percentage.textContent = `${quiz.score || 0}%`;

        const scoreLabel = document.createElement("span");
        scoreLabel.textContent =
            `${quiz.correct || 0}/${quiz.total || 0} correct`;

        details.append(title, description);
        score.append(percentage, scoreLabel);
        item.append(details, score);

        container.appendChild(item);
    });
}


// GENERATE QUIZ

quizForm.addEventListener("submit", async event => {
    event.preventDefault();

    const topic = topicInput.value.trim();
    const difficulty = difficultyInput.value;
    const count = Number(countInput.value);
    const questionType = typeInput.value;

    if (!topic) {
        showGenerationError("Please enter a topic.");
        return;
    }

    if (!Number.isInteger(count) || count < 1 || count > 20) {
        showGenerationError("Choose between 1 and 20 questions.");
        return;
    }

    generationError.classList.add("hidden");

    generateButton.disabled = true;
    generateButtonText.textContent = "Generating your quiz...";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                topic,
                difficulty,
                count,
                question_type: questionType
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || data.message || "Unable to generate the quiz."
            );
        }

        if (
            !data.questions ||
            !Array.isArray(data.questions) ||
            data.questions.length === 0
        ) {
            throw new Error("The AI returned no questions. Please try again.");
        }

        const questions = data.questions.map(normalizeQuestion);

        currentQuiz = {
            topic: data.topic || topic,
            difficulty: data.difficulty || difficulty,
            questionType,
            questions
        };

        currentQuestionIndex = 0;
        selectedAnswers = new Array(questions.length).fill(null);

        showView("quiz");
        renderQuestion();

    } catch (error) {
        console.error("Quiz generation error:", error);

        showGenerationError(
            error.message.includes("Failed to fetch")
                ? "Cannot connect to the AI server. Make sure Flask and Ollama are running."
                : error.message
        );

    } finally {
        generateButton.disabled = false;
        generateButtonText.textContent = "Generate my quiz";
    }
});


function showGenerationError(message) {
    generationError.textContent = message;
    generationError.classList.remove("hidden");
}


// NORMALIZE AI QUESTION DATA

function normalizeQuestion(question) {
    const questionTitle =
        question.question ||
        question.question_text ||
        question.text ||
        "";

    let options = Array.isArray(question.options)
        ? question.options
        : [];

    if (options.length === 0) {
        options = ["True", "False"];
    }

    options = options.map(option => String(option));

    const answer =
        question.answer ??
        question.correct_answer ??
        question.correct ??
        "";

    let correctAnswer = String(answer).trim();

    // Support numeric answer indexes if returned by the AI.
    if (/^\d+$/.test(correctAnswer)) {
        const answerIndex = Number(correctAnswer);

        if (answerIndex >= 0 && answerIndex < options.length) {
            correctAnswer = options[answerIndex];
        }
    }

    return {
        question: String(questionTitle),
        options,
        answer: correctAnswer,
        explanation: String(
            question.explanation || "No explanation was provided."
        )
    };
}


// RENDER CURRENT QUESTION

function renderQuestion() {
    if (!currentQuiz) return;

    const questions = currentQuiz.questions;
    const question = questions[currentQuestionIndex];

    const total = questions.length;
    const questionNumber = currentQuestionIndex + 1;
    const progress = Math.round((questionNumber / total) * 100);

    quizTopicLabel.textContent =
        currentQuiz.topic.toUpperCase();

    questionCounter.textContent =
        `Question ${questionNumber} of ${total}`;

    progressPercentage.textContent = `${progress}%`;
    progressFill.style.width = `${progress}%`;

    questionNumberBadge.textContent =
        `QUESTION ${String(questionNumber).padStart(2, "0")}`;

    questionDifficulty.textContent =
        currentQuiz.difficulty.toUpperCase();

    questionText.textContent = question.question;

    optionsContainer.replaceChildren();

    question.options.forEach((option, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "option-button";

        if (selectedAnswers[currentQuestionIndex] === index) {
            button.classList.add("selected");
        }

        const letter = document.createElement("span");
        letter.className = "option-letter";
        letter.textContent = String.fromCharCode(65 + index);

        const text = document.createElement("span");
        text.textContent = option;

        button.append(letter, text);

        button.addEventListener("click", () => {
            selectedAnswers[currentQuestionIndex] = index;
            renderQuestion();
        });

        optionsContainer.appendChild(button);
    });

    previousButton.disabled = currentQuestionIndex === 0;

    const isLastQuestion = currentQuestionIndex === total - 1;

    nextButton.classList.toggle("hidden", isLastQuestion);
    submitQuizButton.classList.toggle("hidden", !isLastQuestion);
}


// QUESTION NAVIGATION

previousButton.addEventListener("click", () => {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
    }
});

nextButton.addEventListener("click", () => {
    if (
        currentQuiz &&
        currentQuestionIndex < currentQuiz.questions.length - 1
    ) {
        currentQuestionIndex++;
        renderQuestion();
    }
});


// FINISH QUIZ

submitQuizButton.addEventListener("click", () => {
    if (!currentQuiz) return;

    const unanswered = selectedAnswers.filter(
        answer => answer === null
    ).length;

    if (unanswered > 0) {
        const confirmFinish = window.confirm(
            `You have ${unanswered} unanswered question(s). Finish the quiz anyway?`
        );

        if (!confirmFinish) return;
    }

    finishQuiz();
});


function finishQuiz() {
    const questions = currentQuiz.questions;

    let correct = 0;

    const review = questions.map((question, index) => {
        const selectedIndex = selectedAnswers[index];

        const selectedAnswer =
            selectedIndex === null
                ? "Not answered"
                : question.options[selectedIndex];

        const isCorrect =
            selectedIndex !== null &&
            normalizeAnswer(selectedAnswer) ===
            normalizeAnswer(question.answer);

        if (isCorrect) correct++;

        return {
            question: question.question,
            selectedAnswer,
            correctAnswer: question.answer,
            explanation: question.explanation,
            isCorrect
        };
    });

    const total = questions.length;
    const incorrect = total - correct;
    const score = Math.round((correct / total) * 100);

    latestResult = {
        topic: currentQuiz.topic,
        difficulty: currentQuiz.difficulty,
        total,
        correct,
        incorrect,
        score,
        date: new Date().toISOString(),
        review
    };

    const history = getHistory();

    history.unshift({
        topic: latestResult.topic,
        difficulty: latestResult.difficulty,
        total,
        correct,
        incorrect,
        score,
        date: latestResult.date
    });

    saveHistory(history);

    renderResults();
    showView("result");
}


function normalizeAnswer(value) {
    return String(value)
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
}


// RESULTS SCREEN

function renderResults() {
    if (!latestResult) return;

    const result = latestResult;

    document.getElementById("result-heading").textContent =
        result.score >= 80
            ? "Excellent work!"
            : result.score >= 50
                ? "Good effort!"
                : "Keep practising!";

    document.getElementById("result-subheading").textContent =
        "Here's how you performed in this quiz.";

    document.getElementById("result-topic").textContent =
        result.topic;

    document.getElementById("result-percentage").textContent =
        `${result.score}%`;

    document.getElementById("result-correct").textContent =
        result.correct;

    document.getElementById("result-incorrect").textContent =
        result.incorrect;

    document.getElementById("result-total").textContent =
        result.total;

    const scoreCircle = document.getElementById("score-circle");
    const degrees = result.score * 3.6;

    scoreCircle.style.background =
        `conic-gradient(var(--primary) ${degrees}deg, #e8eee8 ${degrees}deg)`;

    answerReview.replaceChildren();

    result.review.forEach((item, index) => {
        const card = document.createElement("article");
        card.className = "review-card";

        const heading = document.createElement("h3");
        heading.textContent =
            `${index + 1}. ${item.question}`;

        const answer = document.createElement("p");
        answer.className = item.isCorrect
            ? "review-answer"
            : "review-answer incorrect";

        const selectedLabel = document.createElement("strong");
        selectedLabel.textContent = "Your answer: ";

        answer.append(
            selectedLabel,
            document.createTextNode(item.selectedAnswer)
        );

        const correctAnswer = document.createElement("p");
        correctAnswer.className = "review-answer";

        const correctLabel = document.createElement("strong");
        correctLabel.textContent = "Correct answer: ";

        correctAnswer.append(
            correctLabel,
            document.createTextNode(item.correctAnswer)
        );

        const explanation = document.createElement("p");
        explanation.className = "review-explanation";
        explanation.textContent =
            `Explanation: ${item.explanation}`;

        card.append(
            heading,
            answer,
            correctAnswer,
            explanation
        );

        answerReview.appendChild(card);
    });
}


// RETRY QUIZ

document.getElementById("retry-button").addEventListener("click", () => {
    currentQuiz = null;
    selectedAnswers = [];
    currentQuestionIndex = 0;

    showView("create");
});


// EXIT QUIZ

document.getElementById("exit-quiz-button").addEventListener("click", () => {
    const confirmed = window.confirm(
        "Are you sure you want to exit this quiz? Your current answers will not be saved."
    );

    if (!confirmed) return;

    currentQuiz = null;
    selectedAnswers = [];
    currentQuestionIndex = 0;

    showView("dashboard");
});


// CLEAR ACTIVITY HISTORY

document.getElementById("clear-history-button").addEventListener("click", () => {
    const history = getHistory();

    if (!history.length) {
        alert("There is no quiz history to clear.");
        return;
    }

    const confirmed = window.confirm(
        "Are you sure you want to clear all your quiz history?"
    );

    if (!confirmed) return;

    saveHistory([]);
    renderActivity();
    renderDashboard();
});


// INITIALIZE APP

renderDashboard();
showView("dashboard");
