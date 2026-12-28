
/* =========================================================
   QUIZLY — AI QUIZ GENERATOR
   Local AI + Manual Demo Mode
   ========================================================= */

const API_URL = "http://127.0.0.1:5000/api";
const HISTORY_KEY = "quizly_history";

let currentQuestions = [];
let currentAnswers = [];
let currentQuestionIndex = 0;
let currentQuizTopic = "";
let currentQuizDifficulty = "Medium";
let currentQuestionType = "MCQ";
let currentQuizSource = "AI";
let quizStartTime = null;
let lastQuizSettings = null;

const $ = selector => document.querySelector(selector);

/* -------------------- HELPERS -------------------- */

function normalizeAnswer(value) {
    return String(value ?? "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function normalizeQuestion(question) {
    if (!question || typeof question !== "object") {
        throw new Error("Invalid question received.");
    }

    const questionTitle =
        question.question ||
        question.question_text ||
        question.text ||
        "";

    let options = Array.isArray(question.options)
        ? question.options.map(option => String(option).trim())
        : [];

    if (!options.length) {
        options = ["True", "False"];
    }

    const answer = question.answer ??
        question.correct_answer ??
        question.correct ??
        "";

    let correctAnswer = String(answer).trim();

    if (/^\d+$/.test(correctAnswer)) {
        const answerIndex = Number(correctAnswer);

        if (answerIndex >= 0 && answerIndex < options.length) {
            correctAnswer = options[answerIndex];
        }
    }

    if (!String(questionTitle).trim()) {
        throw new Error("A generated question has no question text.");
    }

    if (options.length < 2 || options.some(option => !option)) {
        throw new Error("A generated question has invalid answer options.");
    }

    if (!options.some(option =>
        normalizeAnswer(option) === normalizeAnswer(correctAnswer)
    )) {
        throw new Error("A generated question has an answer that does not match its options.");
    }

    return {
        question: String(questionTitle).trim(),
        options,
        answer: correctAnswer,
        explanation: String(
            question.explanation || "No explanation was provided."
        ),
        difficulty: question.difficulty || null
    };
}

/* -------------------- LOCAL STORAGE -------------------- */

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
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

function saveQuizResult(result) {
    const history = getHistory();
    history.unshift(result);
    saveHistory(history.slice(0, 100));
}

/* -------------------- NAVIGATION -------------------- */

function showView(viewName) {
    document.querySelectorAll(".view").forEach(view => {
        view.classList.remove("active");
    });

    const target = document.getElementById(`${viewName}-view`);

    if (target) {
        target.classList.add("active");
    }

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.view === viewName
        );
    });

    if (viewName === "dashboard") updateDashboard();
    if (viewName === "activity") updateActivity();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("click", event => {
    const navigationButton = event.target.closest("[data-view]");

    if (!navigationButton) return;

    event.preventDefault();
    showView(navigationButton.dataset.view);
});

/* -------------------- DEMO QUESTION BANK -------------------- */

const demoMCQ = [
    {
        question: "Which of the following is used to store data temporarily while a computer is running?",
        options: ["RAM", "ROM", "Hard Disk", "DVD"],
        answer: "RAM",
        explanation: "RAM stores data temporarily for quick access while programs are running."
    },
    {
        question: "Which number system uses only 0 and 1?",
        options: ["Decimal", "Binary", "Octal", "Hexadecimal"],
        answer: "Binary",
        explanation: "The binary number system uses two digits: 0 and 1."
    },
    {
        question: "What does CPU stand for?",
        options: [
            "Central Processing Unit",
            "Computer Personal Unit",
            "Central Program Utility",
            "Control Processing User"
        ],
        answer: "Central Processing Unit",
        explanation: "CPU stands for Central Processing Unit."
    },
    {
        question: "Which data structure follows the FIFO principle?",
        options: ["Stack", "Queue", "Tree", "Graph"],
        answer: "Queue",
        explanation: "FIFO means First In, First Out. A queue follows this principle."
    },
    {
        question: "Which language is commonly used for web page structure?",
        options: ["HTML", "Python", "SQL", "C"],
        answer: "HTML",
        explanation: "HTML defines the structure and content of web pages."
    },
    {
        question: "Which of these is an operating system?",
        options: ["Windows", "Google Chrome", "HTML", "MySQL"],
        answer: "Windows",
        explanation: "Windows is an operating system."
    },
    {
        question: "What is the main purpose of a database?",
        options: [
            "To store and organize data",
            "To cool the processor",
            "To display graphics",
            "To increase screen brightness"
        ],
        answer: "To store and organize data",
        explanation: "Databases store, organize, and help retrieve information."
    },
    {
        question: "Which protocol is commonly used to access secure websites?",
        options: ["HTTP", "HTTPS", "FTP", "SMTP"],
        answer: "HTTPS",
        explanation: "HTTPS uses encryption to secure communication with websites."
    },
    {
        question: "Which of these is a programming language?",
        options: ["Python", "Windows", "Google", "Bluetooth"],
        answer: "Python",
        explanation: "Python is a general-purpose programming language."
    },
    {
        question: "What does URL stand for?",
        options: [
            "Uniform Resource Locator",
            "Universal Record Link",
            "User Reference Location",
            "Unified Resource Language"
        ],
        answer: "Uniform Resource Locator",
        explanation: "A URL identifies the address of a resource on the internet."
    },
    {
        question: "Which device connects multiple devices in a computer network?",
        options: ["Switch", "Keyboard", "Monitor", "Printer"],
        answer: "Switch",
        explanation: "A network switch connects devices within a local network."
    },
    {
        question: "Which of these is an example of an input device?",
        options: ["Keyboard", "Monitor", "Speaker", "Projector"],
        answer: "Keyboard",
        explanation: "A keyboard sends data and commands to a computer."
    },
    {
        question: "Which symbol is commonly used for comments in Python?",
        options: ["#", "//", "/*", "<!--"],
        answer: "#",
        explanation: "Python uses the hash symbol (#) for single-line comments."
    },
    {
        question: "Which of these is a relational database management system?",
        options: ["MySQL", "HTML", "CSS", "Linux"],
        answer: "MySQL",
        explanation: "MySQL is a relational database management system."
    },
    {
        question: "What is the smallest unit of digital information?",
        options: ["Bit", "Byte", "Kilobyte", "Megabyte"],
        answer: "Bit",
        explanation: "A bit is the smallest basic unit of digital information."
    },
    {
        question: "Which of these is used to style web pages?",
        options: ["CSS", "SQL", "Python", "FTP"],
        answer: "CSS",
        explanation: "CSS controls the visual presentation of web pages."
    },
    {
        question: "What does AI stand for?",
        options: [
            "Artificial Intelligence",
            "Automated Internet",
            "Advanced Interface",
            "Applied Information"
        ],
        answer: "Artificial Intelligence",
        explanation: "AI stands for Artificial Intelligence."
    },
    {
        question: "Which sorting algorithm repeatedly compares adjacent elements?",
        options: ["Bubble Sort", "Binary Search", "Merge Search", "Hashing"],
        answer: "Bubble Sort",
        explanation: "Bubble Sort repeatedly compares adjacent elements and swaps them when needed."
    },
    {
        question: "Which of these is a cloud storage service?",
        options: ["Google Drive", "Notepad", "Calculator", "Paint"],
        answer: "Google Drive",
        explanation: "Google Drive is a cloud-based file storage service."
    },
    {
        question: "What is the purpose of an algorithm?",
        options: [
            "To provide steps to solve a problem",
            "To increase computer weight",
            "To decorate a webpage",
            "To store electricity"
        ],
        answer: "To provide steps to solve a problem",
        explanation: "An algorithm is a sequence of steps used to solve a problem."
    }
];

const demoTF = [
    {
        question: "A computer's CPU is responsible for processing instructions.",
        options: ["True", "False"],
        answer: "True",
        explanation: "The CPU executes instructions and performs processing operations."
    },
    {
        question: "HTML is primarily used to style web pages.",
        options: ["True", "False"],
        answer: "False",
        explanation: "HTML provides structure. CSS is primarily used for styling."
    },
    {
        question: "Binary numbers use only two digits.",
        options: ["True", "False"],
        answer: "True",
        explanation: "Binary uses 0 and 1."
    },
    {
        question: "RAM normally retains all its data after power is switched off.",
        options: ["True", "False"],
        answer: "False",
        explanation: "RAM is volatile memory and normally loses its stored data when power is removed."
    },
    {
        question: "Python is a programming language.",
        options: ["True", "False"],
        answer: "True",
        explanation: "Python is a widely used programming language."
    },
    {
        question: "A queue follows the LIFO principle.",
        options: ["True", "False"],
        answer: "False",
        explanation: "A queue follows FIFO. A stack follows LIFO."
    },
    {
        question: "HTTPS helps secure communication between a browser and a website.",
        options: ["True", "False"],
        answer: "True",
        explanation: "HTTPS encrypts communication using TLS."
    },
    {
        question: "CSS is used to define the structure of a database.",
        options: ["True", "False"],
        answer: "False",
        explanation: "CSS styles web pages and does not define database structure."
    },
    {
        question: "A byte usually contains eight bits.",
        options: ["True", "False"],
        answer: "True",
        explanation: "One byte consists of eight bits."
    },
    {
        question: "An algorithm is a sequence of steps for solving a problem.",
        options: ["True", "False"],
        answer: "True",
        explanation: "Algorithms describe a logical sequence of steps."
    },
    {
        question: "A database can be used to organize information.",
        options: ["True", "False"],
        answer: "True",
        explanation: "Databases organize and manage structured information."
    },
    {
        question: "A keyboard is an output device.",
        options: ["True", "False"],
        answer: "False",
        explanation: "A keyboard is an input device."
    },
    {
        question: "The internet and the World Wide Web mean exactly the same thing.",
        options: ["True", "False"],
        answer: "False",
        explanation: "The Web is a service that operates over the internet."
    },
    {
        question: "JavaScript can be used to add interactivity to web pages.",
        options: ["True", "False"],
        answer: "True",
        explanation: "JavaScript can handle events and update webpage content."
    },
    {
        question: "A switch can connect devices in a local area network.",
        options: ["True", "False"],
        answer: "True",
        explanation: "Network switches connect devices within a LAN."
    },
    {
        question: "ROM is generally non-volatile memory.",
        options: ["True", "False"],
        answer: "True",
        explanation: "ROM retains its contents without continuous power."
    },
    {
        question: "A browser is used to access websites.",
        options: ["True", "False"],
        answer: "True",
        explanation: "Web browsers retrieve and display web pages."
    },
    {
        question: "An operating system manages computer hardware and software resources.",
        options: ["True", "False"],
        answer: "True",
        explanation: "An operating system manages hardware, applications, memory, and processes."
    },
    {
        question: "A bit contains eight bytes.",
        options: ["True", "False"],
        answer: "False",
        explanation: "A byte contains eight bits."
    },
    {
        question: "Artificial Intelligence can be used for pattern recognition.",
        options: ["True", "False"],
        answer: "True",
        explanation: "AI techniques are commonly used to identify patterns in data."
    }
];

function generateDemoQuestions(topic, count, type) {
    const bank = type === "TRUE_FALSE" ? demoTF : demoMCQ;

    const shuffled = [...bank].sort(() => Math.random() - 0.5);

    return shuffled
        .slice(0, Math.min(count, bank.length))
        .map(question => ({
            ...question,
            difficulty: currentQuizDifficulty
        }));
}

/* -------------------- MODE SELECTOR -------------------- */

function updateModeDescription() {
    const mode = $("#generation-mode")?.value || "ai";
    const note = $("#generation-mode-note");
    const status = $("#engine-status-text");

    if (note) {
        note.textContent = mode === "demo"
            ? "Demo Mode uses built-in sample questions. No AI server is needed."
            : "Local AI uses your Ollama model running on your computer.";
    }

    if (status) {
        status.textContent = mode === "demo"
            ? "DEMO MODE AVAILABLE"
            : "LOCAL AI SELECTED";
    }
}

$("#generation-mode")?.addEventListener(
    "change",
    updateModeDescription
);

/* -------------------- AI GENERATION -------------------- */

async function requestAIQuestions(settings) {
    const controller = new AbortController();

    const timeout = setTimeout(
        () => controller.abort(),
        240000
    );

    try {
        const response = await fetch(`${API_URL}/generate-quiz`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                topic: settings.topic,
                difficulty: settings.difficulty,
                question_type: settings.questionType,
                count: settings.count
            }),
            signal: controller.signal
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                data.error ||
                data.message ||
                `AI server error (${response.status}).`
            );
        }

        if (!Array.isArray(data.questions) || !data.questions.length) {
            throw new Error("The AI did not return any questions.");
        }

        return data.questions.map(normalizeQuestion);
    } finally {
        clearTimeout(timeout);
    }
}

/* -------------------- GENERATION UI -------------------- */

function setGenerating(isGenerating) {
    const button = $("#generate-button");
    const buttonText = $("#generate-button-text");

    if (button) {
        button.disabled = isGenerating;
    }

    if (buttonText) {
        buttonText.textContent = isGenerating
            ? "Generating..."
            : "Generate my quiz";
    }
}

function showGenerationError(message) {
    const errorBox = $("#generation-error");

    if (!errorBox) return;

    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
}

function hideGenerationError() {
    const errorBox = $("#generation-error");

    if (errorBox) {
        errorBox.textContent = "";
        errorBox.classList.add("hidden");
    }
}

/* -------------------- MAIN GENERATION HANDLER -------------------- */

async function handleQuizGeneration(event) {
    event.preventDefault();

    hideGenerationError();

    const topic = $("#topic")?.value.trim();
    const difficulty = $("#difficulty")?.value || "Medium";
    const count = Number($("#count")?.value || 5);
    const questionType = $("#question-type")?.value || "MCQ";
    const selectedMode = $("#generation-mode")?.value || "ai";

    if (!topic) {
        showGenerationError("Please enter a quiz topic.");
        return;
    }

    if (![5, 10, 15, 20].includes(count)) {
        showGenerationError("Please select a valid question count.");
        return;
    }

    if (!["MCQ", "TRUE_FALSE"].includes(questionType)) {
        showGenerationError("Please select a valid question type.");
        return;
    }

    lastQuizSettings = {
        topic,
        difficulty,
        count,
        questionType,
        mode: selectedMode
    };

    setGenerating(true);

    let questions = [];
    let source = "AI";

    const isPublicWebsite =
        window.location.hostname.endsWith("github.io");

    try {
        if (selectedMode === "demo") {
            questions = generateDemoQuestions(
                topic,
                count,
                questionType
            );

            source = "Demo";

        } else if (isPublicWebsite) {
            questions = generateDemoQuestions(
                topic,
                count,
                questionType
            );

            source = "Demo";

            showGenerationError(
                "Local AI is only available on your computer. Demo questions are being used on GitHub Pages."
            );

        } else {
            try {
                questions = await requestAIQuestions(lastQuizSettings);
                source = "AI";

            } catch (error) {
                console.warn("Local AI unavailable:", error);

                questions = generateDemoQuestions(
                    topic,
                    count,
                    questionType
                );

                source = "Demo";

                showGenerationError(
                    `Local AI unavailable: ${error.message} Demo questions are being used instead.`
                );
            }
        }

        if (!questions.length) {
            throw new Error("Unable to prepare quiz questions.");
        }

        currentQuestions = questions;
        currentAnswers = new Array(questions.length).fill(null);
        currentQuestionIndex = 0;
        currentQuizTopic = topic;
        currentQuizDifficulty = difficulty;
        currentQuestionType = questionType;
        currentQuizSource = source;
        quizStartTime = Date.now();

        renderQuestion();
        showView("quiz");

    } catch (error) {
        console.error(error);

        showGenerationError(
            error.message || "Unable to generate the quiz. Please try again."
        );

    } finally {
        setGenerating(false);
    }
}

$("#quiz-form")?.addEventListener(
    "submit",
    handleQuizGeneration
);

/* -------------------- QUIZ SCREEN -------------------- */

function renderQuestion() {
    const question = currentQuestions[currentQuestionIndex];

    if (!question) return;

    const total = currentQuestions.length;
    const current = currentQuestionIndex + 1;
    const percentage = Math.round((current / total) * 100);

    $("#quiz-topic-label").textContent = currentQuizTopic;
    $("#question-counter").textContent =
        `Question ${current} of ${total}`;

    $("#progress-percentage").textContent = `${percentage}%`;
    $("#quiz-progress-fill").style.width = `${percentage}%`;

    $("#question-number-badge").textContent =
        `QUESTION ${String(current).padStart(2, "0")}`;

    $("#question-difficulty").textContent =
        (question.difficulty || currentQuizDifficulty).toUpperCase();

    $("#question-text").textContent = question.question;

    const optionsContainer = $("#options-container");
    optionsContainer.innerHTML = "";

    question.options.forEach((option, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "option-button";

        if (
            currentAnswers[currentQuestionIndex] !== null &&
            normalizeAnswer(currentAnswers[currentQuestionIndex]) === normalizeAnswer(option)
        ) {
            button.classList.add("selected");
        }

        const letter = String.fromCharCode(65 + index);

        button.innerHTML = `
            <span class="option-letter">${letter}</span>
            <span>${escapeHTML(option)}</span>
        `;

        button.addEventListener("click", () => {
            currentAnswers[currentQuestionIndex] = option;
            renderQuestion();
        });

        optionsContainer.appendChild(button);
    });

    $("#previous-button").disabled = currentQuestionIndex === 0;

    const isLastQuestion = currentQuestionIndex === total - 1;

    $("#next-button").classList.toggle("hidden", isLastQuestion);

    $("#submit-quiz-button").classList.toggle(
        "hidden",
        !isLastQuestion
    );
}

$("#previous-button")?.addEventListener("click", () => {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
    }
});

$("#next-button")?.addEventListener("click", () => {
    if (currentQuestionIndex < currentQuestions.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
    }
});

/* -------------------- FINISH QUIZ -------------------- */

function finishQuiz() {
    const total = currentQuestions.length;

    const correct = currentQuestions.filter((question, index) =>
        normalizeAnswer(currentAnswers[index]) === normalizeAnswer(question.answer)
    ).length;

    const incorrect = total - correct;
    const percentage = total
        ? Math.round((correct / total) * 100)
        : 0;

    const duration = quizStartTime
        ? Math.max(0, Math.round((Date.now() - quizStartTime) / 1000))
        : 0;

    const result = {
        id: Date.now(),
        topic: currentQuizTopic,
        difficulty: currentQuizDifficulty,
        questionType: currentQuestionType,
        source: currentQuizSource,
        date: new Date().toISOString(),
        total,
        correct,
        incorrect,
        percentage,
        duration,
        questions: currentQuestions.map((question, index) => ({
            ...question,
            userAnswer: currentAnswers[index]
        }))
    };

    saveQuizResult(result);
    renderResults(result);
    showView("result");
}

$("#submit-quiz-button")?.addEventListener(
    "click",
    finishQuiz
);

$("#exit-quiz-button")?.addEventListener("click", () => {
    const confirmed = window.confirm(
        "Are you sure you want to exit this quiz? Your current answers will not be saved."
    );

    if (confirmed) {
        showView("dashboard");
    }
});

/* -------------------- RESULTS -------------------- */

function renderResults(result) {
    $("#result-heading").textContent =
        result.percentage >= 80 ? "Excellent Work!" :
        result.percentage >= 60 ? "Good Job!" :
        result.percentage >= 40 ? "Keep Practicing!" :
        "Keep Learning!";

    const sourceLabel = result.source === "AI"
        ? "Generated by Local AI (Ollama)"
        : "Generated using Demo Mode";

    $("#result-subheading").textContent =
        `You completed your ${result.topic} quiz. ${sourceLabel}.`;

    $("#score-circle").style.setProperty(
        "--score",
        `${result.percentage}%`
    );

    $("#result-percentage").textContent = `${result.percentage}%`;
    $("#result-topic").textContent = result.topic;
    $("#result-correct").textContent = result.correct;
    $("#result-incorrect").textContent = result.incorrect;
    $("#result-total").textContent = result.total;

    const reviewContainer = $("#answer-review");
    reviewContainer.innerHTML = "";

    result.questions.forEach((question, index) => {
        const isCorrect =
            question.userAnswer !== null &&
            normalizeAnswer(question.userAnswer) ===
            normalizeAnswer(question.answer);

        const card = document.createElement("div");

        card.className = `review-card ${
            isCorrect ? "correct-review" : "incorrect-review"
        }`;

        card.style.borderLeft = isCorrect
            ? "5px solid #16a34a"
            : "5px solid #dc2626";

        card.style.paddingLeft = "16px";

        const userAnswer = question.userAnswer === null
            ? "Not answered"
            : question.userAnswer;

        const statusLabel = isCorrect
            ? "✓ Correct"
            : "✕ Incorrect";

        const userAnswerColor = isCorrect
            ? "#16a34a"
            : "#dc2626";

        card.innerHTML = `
            <div style="
                display:flex;
                align-items:center;
                justify-content:space-between;
                gap:12px;
                margin-bottom:12px;
                flex-wrap:wrap;
            ">
                <h3>Q${index + 1}. ${escapeHTML(question.question)}</h3>

                <span style="
                    color:${userAnswerColor};
                    font-weight:700;
                    white-space:nowrap;
                ">
                    ${statusLabel}
                </span>
            </div>

            <p class="review-answer" style="
                color:${userAnswerColor};
                font-weight:600;
            ">
                Your answer: ${escapeHTML(userAnswer)}
            </p>

            <p class="review-answer" style="
                color:#16a34a;
                font-weight:600;
            ">
                Correct answer: ${escapeHTML(question.answer)}
            </p>

            <p class="review-explanation">
                ${escapeHTML(question.explanation)}
            </p>
        `;

        reviewContainer.appendChild(card);
    });
}

/* -------------------- RETRY QUIZ -------------------- */

$("#retry-button")?.addEventListener("click", () => {
    if (!lastQuizSettings) {
        showView("create");
        return;
    }

    $("#topic").value = lastQuizSettings.topic;
    $("#difficulty").value = lastQuizSettings.difficulty;
    $("#count").value = String(lastQuizSettings.count);
    $("#question-type").value = lastQuizSettings.questionType;

    if ($("#generation-mode")) {
        $("#generation-mode").value = lastQuizSettings.mode || "ai";
    }

    updateModeDescription();

    showView("create");
    $("#quiz-form").requestSubmit();
});

/* -------------------- HISTORY DISPLAY -------------------- */

function formatDate(dateString) {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "Unknown date";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function createHistoryItem(result) {
    const item = document.createElement("div");
    item.className = "history-item";

    const sourceLabel = result.source === "AI"
        ? "Local AI"
        : "Demo";

    item.innerHTML = `
        <div>
            <h3>${escapeHTML(result.topic)}</h3>
            <p>${formatDate(result.date)} · ${Number(result.total) || 0} questions · ${sourceLabel}</p>
        </div>

        <div class="history-score">
            <strong>${Number(result.percentage) || 0}%</strong>
            <span>${Number(result.correct) || 0}/${Number(result.total) || 0} correct</span>
        </div>
    `;

    return item;
}

function renderHistory(container, history) {
    if (!container) return;

    container.innerHTML = "";

    if (!history.length) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No quiz history yet.</p>
                <p>Create your first quiz to see your progress here.</p>
            </div>
        `;
        return;
    }

    history.forEach(result => {
        container.appendChild(createHistoryItem(result));
    });
}

/* -------------------- STATISTICS -------------------- */

function calculateStatistics(history) {
    const totalQuizzes = history.length;

    const totalCorrect = history.reduce(
        (sum, result) => sum + (Number(result.correct) || 0),
        0
    );

    const averageScore = totalQuizzes
        ? Math.round(
            history.reduce(
                (sum, result) => sum + (Number(result.percentage) || 0),
                0
            ) / totalQuizzes
        )
        : 0;

    return {
        totalQuizzes,
        totalCorrect,
        averageScore
    };
}

function updateDashboard() {
    const history = getHistory();
    const stats = calculateStatistics(history);

    $("#total-quizzes").textContent = stats.totalQuizzes;
    $("#average-score").textContent = `${stats.averageScore}%`;
    $("#total-correct").textContent = stats.totalCorrect;

    renderHistory(
        $("#dashboard-history"),
        history.slice(0, 5)
    );
}

function updateActivity() {
    const history = getHistory();
    const stats = calculateStatistics(history);

    $("#activity-total").textContent = stats.totalQuizzes;
    $("#activity-average").textContent = `${stats.averageScore}%`;
    $("#activity-correct").textContent = stats.totalCorrect;

    renderHistory($("#activity-history"), history);
}

/* -------------------- CLEAR HISTORY -------------------- */

$("#clear-history-button")?.addEventListener("click", () => {
    const history = getHistory();

    if (!history.length) return;

    const confirmed = window.confirm(
        "Are you sure you want to clear all quiz history?"
    );

    if (!confirmed) return;

    saveHistory([]);
    updateActivity();
    updateDashboard();
});

/* -------------------- INITIALIZATION -------------------- */

function initializeQuizly() {
    updateDashboard();
    updateModeDescription();

    console.log("Quizly initialized successfully.");
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeQuizly,
        { once: true }
    );
} else {
    initializeQuizly();
}
