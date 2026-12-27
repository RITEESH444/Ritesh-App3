
const API_URL = "http://127.0.0.1:5000/api/generate-quiz";
const HISTORY_KEY = "quizly_history";
const IS_PUBLIC_DEMO = location.hostname.endsWith("github.io");

const $ = id => document.getElementById(id);

const quizForm = $("quiz-form");
const topicInput = $("topic");
const difficultyInput = $("difficulty");
const countInput = $("count");
const typeInput = $("question-type");

const generateButton = $("generate-button");
const generateButtonText = $("generate-button-text");
const generationError = $("generation-error");

const views = document.querySelectorAll(".view");
const navigationButtons = document.querySelectorAll("[data-view]");

const questionText = $("question-text");
const optionsContainer = $("options-container");
const questionCounter = $("question-counter");
const progressPercentage = $("progress-percentage");
const progressFill = $("quiz-progress-fill");
const questionNumberBadge = $("question-number-badge");
const questionDifficulty = $("question-difficulty");
const quizTopicLabel = $("quiz-topic-label");

const previousButton = $("previous-button");
const nextButton = $("next-button");
const submitQuizButton = $("submit-quiz-button");
const answerReview = $("answer-review");

let currentQuiz = null;
let currentQuestionIndex = 0;
let selectedAnswers = [];
let latestResult = null;
let quizMode = IS_PUBLIC_DEMO ? "demo" : "local";

// QUESTION BANK

function Q(topic, difficulty, question, options, answer, explanation, tf, tfAnswer = "True") {
    return {
        topic,
        difficulty,
        question,
        options,
        answer,
        explanation,
        tf: tf || question,
        tfAnswer
    };
}

const DEMO_QUESTIONS = [

    // PYTHON

    Q("python", "Easy",
        "Which keyword is used to define a function in Python?",
        ["func", "define", "def", "function"],
        "def",
        "Python uses the def keyword to define a function."),

    Q("python", "Easy",
        "Which function displays output in Python?",
        ["display()", "echo()", "print()", "show()"],
        "print()",
        "The print() function displays output."),

    Q("python", "Easy",
        "Which symbol is used for single-line comments in Python?",
        ["//", "#", "/*", "--"],
        "#",
        "Python uses the hash symbol to mark a single-line comment."),

    Q("python", "Easy",
        "Which data type stores True or False values?",
        ["int", "str", "bool", "float"],
        "bool",
        "The bool data type stores Boolean values."),

    Q("python", "Easy",
        "Which keyword is used to import a module?",
        ["include", "using", "import", "module"],
        "import",
        "The import keyword makes modules available to a Python program."),

    Q("python", "Medium",
        "Which Python collection is ordered and mutable?",
        ["Tuple", "List", "String", "Integer"],
        "List",
        "Lists are ordered and mutable collections."),

    Q("python", "Medium",
        "What is the result of len('Python')?",
        ["5", "6", "7", "8"],
        "6",
        "The word Python contains six characters."),

    Q("python", "Medium",
        "Which loop is commonly used to iterate over a sequence?",
        ["repeat", "foreach", "for", "loop"],
        "for",
        "A for loop iterates over items in an iterable."),

    Q("python", "Medium",
        "Which operator performs exponentiation in Python?",
        ["^", "**", "//", "%%"],
        "**",
        "The double-asterisk operator performs exponentiation."),

    Q("python", "Hard",
        "What is the output of list(range(2, 8, 2))?",
        ["[2, 4, 6]", "[2, 4, 6, 8]", "[2, 3, 4, 5, 6, 7]", "[4, 6, 8]"],
        "[2, 4, 6]",
        "The range stops before the specified stop value."),

    Q("python", "Hard",
        "Which keyword handles exceptions in Python?",
        ["catch", "error", "except", "handle"],
        "except",
        "The except block handles exceptions raised inside a try block."),

    // JAVASCRIPT

    Q("javascript", "Easy",
        "Which keyword declares a variable that can be reassigned?",
        ["const", "let", "static", "fixed"],
        "let",
        "The let keyword declares a block-scoped variable that can be reassigned."),

    Q("javascript", "Easy",
        "Which method displays a message in the browser console?",
        ["console.log()", "print()", "echo()", "display()"],
        "console.log()",
        "console.log() writes messages to the browser console."),

    Q("javascript", "Easy",
        "Which symbol is used for single-line comments in JavaScript?",
        ["#", "//", "<!--", "**"],
        "//",
        "JavaScript uses two forward slashes for single-line comments."),

    Q("javascript", "Easy",
        "Which keyword declares a constant variable?",
        ["let", "var", "const", "constant"],
        "const",
        "The const keyword declares a variable that cannot be reassigned."),

    Q("javascript", "Easy",
        "Which method selects an HTML element by its ID?",
        ["getElementById()", "queryAll()", "selectId()", "findElement()"],
        "getElementById()",
        "document.getElementById() selects an element using its ID."),

    Q("javascript", "Medium",
        "Which operator checks both value and type equality?",
        ["=", "==", "===", "!="],
        "===",
        "The strict equality operator checks both value and type."),

    Q("javascript", "Medium",
        "Which array method adds an element to the end?",
        ["shift()", "pop()", "push()", "unshift()"],
        "push()",
        "The push() method adds one or more elements to the end of an array."),

    Q("javascript", "Medium",
        "Which method converts a JSON string into a JavaScript object?",
        ["JSON.stringify()", "JSON.parse()", "JSON.convert()", "JSON.object()"],
        "JSON.parse()",
        "JSON.parse() parses a JSON string into a JavaScript value."),

    Q("javascript", "Medium",
        "Which keyword is used to create an asynchronous function?",
        ["await", "async", "promise", "defer"],
        "async",
        "The async keyword declares an asynchronous function."),

    Q("javascript", "Hard",
        "What does the map() method return?",
        ["The original array only", "A new transformed array", "A number", "A Boolean"],
        "A new transformed array",
        "map() creates a new array by applying a callback to each element."),

    Q("javascript", "Hard",
        "Which method converts a JavaScript object into a JSON string?",
        ["JSON.parse()", "JSON.stringify()", "JSON.object()", "JSON.encode()"],
        "JSON.stringify()",
        "JSON.stringify() converts a JavaScript value into a JSON string."),

    // GENERAL PROGRAMMING

    Q("programming", "Easy",
        "What is the main purpose of a variable?",
        ["Store data", "Print paper", "Connect Wi-Fi", "Design hardware"],
        "Store data",
        "A variable stores a value that a program can use or change."),

    Q("programming", "Easy",
        "Which of the following is a programming language?",
        ["HTML", "Python", "HTTP", "CSS"],
        "Python",
        "Python is a general-purpose programming language."),

    Q("programming", "Easy",
        "Which data structure stores elements in key-value pairs?",
        ["Stack", "Queue", "Dictionary / Map", "Array"],
        "Dictionary / Map",
        "A dictionary or map stores values using unique keys."),

    Q("programming", "Medium",
        "Which data structure follows the LIFO principle?",
        ["Queue", "Stack", "Tree", "Graph"],
        "Stack",
        "A stack follows Last In, First Out."),

    Q("programming", "Medium",
        "Which SQL command retrieves data from a table?",
        ["GET", "SELECT", "OPEN", "UPDATE"],
        "SELECT",
        "SELECT retrieves rows and columns from database tables."),

    Q("programming", "Medium",
        "What does HTTP stand for?",
        ["HyperText Transfer Protocol", "High Transfer Text Program", "Hyperlink Transmission Process", "Host Transfer Terminal Protocol"],
        "HyperText Transfer Protocol",
        "HTTP is a protocol used to transfer web resources."),

    Q("programming", "Hard",
        "What is the time complexity of binary search on a sorted array?",
        ["O(n)", "O(log n)", "O(n²)", "O(1)"],
        "O(log n)",
        "Binary search halves the search range at each step."),

    Q("programming", "Hard",
        "Which ACID property ensures a transaction is all-or-nothing?",
        ["Consistency", "Isolation", "Atomicity", "Durability"],
        "Atomicity",
        "Atomicity means a transaction completes fully or has no effect."),

    // SCIENCE

    Q("science", "Easy",
        "Which planet is known as the Red Planet?",
        ["Venus", "Mars", "Jupiter", "Mercury"],
        "Mars",
        "Mars is commonly known as the Red Planet."),

    Q("science", "Easy",
        "Which organ pumps blood throughout the human body?",
        ["Lungs", "Brain", "Heart", "Kidneys"],
        "Heart",
        "The heart pumps blood through the circulatory system."),

    Q("science", "Easy",
        "What is the chemical formula of water?",
        ["CO2", "O2", "H2O", "NaCl"],
        "H2O",
        "A water molecule contains two hydrogen atoms and one oxygen atom."),

    Q("science", "Medium",
        "Which process allows green plants to make food using light?",
        ["Respiration", "Photosynthesis", "Fermentation", "Transpiration"],
        "Photosynthesis",
        "Photosynthesis uses light energy to produce sugars."),

    Q("science", "Medium",
        "What is the SI unit of force?",
        ["Joule", "Watt", "Newton", "Pascal"],
        "Newton",
        "Force is measured in newtons in the SI system."),

    Q("science", "Medium",
        "Which gas do plants absorb during photosynthesis?",
        ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"],
        "Carbon dioxide",
        "Plants absorb carbon dioxide during photosynthesis."),

    Q("science", "Hard",
        "Which law relates voltage, current, and resistance?",
        ["Newton's law", "Ohm's law", "Faraday's law", "Kepler's law"],
        "Ohm's law",
        "Ohm's law is commonly expressed as V = I × R."),

    Q("science", "Hard",
        "What does the conservation of energy state?",
        ["Energy is created", "Energy is destroyed", "Total energy in an isolated system remains constant", "Energy always becomes mass"],
        "Total energy in an isolated system remains constant",
        "Energy changes form, but the total amount in an isolated system remains constant."),

    // MATHEMATICS

    Q("mathematics", "Easy",
        "What is the value of 12 × 8?",
        ["86", "96", "108", "88"],
        "96",
        "12 multiplied by 8 equals 96."),

    Q("mathematics", "Easy",
        "How many degrees are there in a right angle?",
        ["45°", "90°", "180°", "360°"],
        "90°",
        "A right angle measures 90 degrees."),

    Q("mathematics", "Medium",
        "If x + 7 = 15, what is the value of x?",
        ["6", "7", "8", "9"],
        "8",
        "Subtract 7 from both sides to get x = 8."),

    Q("mathematics", "Medium",
        "What is the sum of the interior angles of a triangle?",
        ["90°", "180°", "270°", "360°"],
        "180°",
        "The interior angles of a triangle add up to 180 degrees in Euclidean geometry."),

    Q("mathematics", "Hard",
        "What is the probability of getting heads in one fair coin toss?",
        ["0", "1/4", "1/2", "1"],
        "1/2",
        "A fair coin has two equally likely outcomes."),

    Q("mathematics", "Hard",
        "What is the derivative of x² with respect to x?",
        ["x", "2x", "x²", "2"],
        "2x",
        "Using the power rule, the derivative of x² is 2x."),

    // GENERAL KNOWLEDGE

    Q("general knowledge", "Easy",
        "What is the capital of India?",
        ["Mumbai", "New Delhi", "Kolkata", "Chennai"],
        "New Delhi",
        "New Delhi is the capital of India."),

    Q("general knowledge", "Easy",
        "Which is the largest ocean on Earth?",
        ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
        "Pacific Ocean",
        "The Pacific Ocean is the largest ocean on Earth."),

    Q("general knowledge", "Medium",
        "Which continent contains the Sahara Desert?",
        ["Asia", "Africa", "Australia", "South America"],
        "Africa",
        "The Sahara Desert is located in North Africa."),

    Q("general knowledge", "Medium",
        "Which star is closest to Earth?",
        ["Sirius", "The Sun", "Polaris", "Alpha Centauri A"],
        "The Sun",
        "The Sun is Earth's nearest star."),

    Q("general knowledge", "Hard",
        "The ancient Olympic Games originated in which country?",
        ["Italy", "Greece", "Egypt", "Turkey"],
        "Greece",
        "The ancient Olympic Games were held in Olympia, Greece."),

    Q("general knowledge", "Medium",
        "What does URL stand for?",
        ["Uniform Resource Locator", "Universal Reading Link", "User Reference Language", "Unified Route List"],
        "Uniform Resource Locator",
        "A URL is the address used to locate a resource on the internet.")
];

// TOPIC MATCHING

function normalizeTopic(topic) {
    return String(topic || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, " ")
        .replace(/\s+/g, " ");
}

function getTopicKey(topic) {
    const value = normalizeTopic(topic);

    const aliases = {
        python: ["python", "python programming", "python basics"],
        javascript: ["javascript", "java script", "js", "javascript programming"],
        programming: ["programming", "coding", "computer science", "cs", "software", "data structures", "dsa", "algorithms"],
        science: ["science", "biology", "physics", "chemistry", "nature"],
        mathematics: ["math", "maths", "mathematics", "algebra", "arithmetic", "geometry"],
        "general knowledge": ["general knowledge", "gk", "geography", "history", "india", "technology", "internet"]
    };

    for (const [key, names] of Object.entries(aliases)) {
        if (names.includes(value)) return key;
    }

    return null;
}

function shuffle(items) {
    const copy = [...items];

    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
}

function makeDemoQuiz(topic, difficulty, count, questionType) {
    const topicKey = getTopicKey(topic);

    if (!topicKey) {
        throw new Error(
            "No sample questions are available for this topic yet. Try Python, JavaScript, Programming, Science, Mathematics, or General Knowledge."
        );
    }

    // Never mix questions from unrelated topics.
    const topicMatches = DEMO_QUESTIONS.filter(item =>
        item &&
        typeof item === "object" &&
        item.topic === topicKey &&
        Array.isArray(item.options) &&
        item.options.length >= 2
    );

    if (topicMatches.length === 0) {
        throw new Error("No sample questions are available for this topic yet.");
    }

    if (topicMatches.length < count) {
        throw new Error(
            `Only ${topicMatches.length} sample questions are available for ${topic}. Please choose ${topicMatches.length} or fewer questions.`
        );
    }

    const preferred = shuffle(
        topicMatches.filter(item => item.difficulty === difficulty)
    );

    const remaining = shuffle(
        topicMatches.filter(item => item.difficulty !== difficulty)
    );

    const selected = [...preferred, ...remaining].slice(0, count);

    const questions = selected.map(item => {
        if (questionType === "TRUE_FALSE") {
            const statement = item.tf || item.question;
            const answer = item.tfAnswer || "True";

            return {
                question: statement,
                options: ["True", "False"],
                answer,
                explanation: item.explanation
            };
        }

        return {
            question: item.question,
            options: [...item.options],
            answer: item.answer,
            explanation: item.explanation
        };
    });

    return {
        topic,
        difficulty,
        questionType,
        mode: "demo",
        questions
    };
}

// INTERFACE ENHANCEMENTS

function injectInterfaceEnhancements() {
    const style = document.createElement("style");

    style.textContent = `
        .demo-notice {
            margin: 18px 0 0;
            padding: 12px 15px;
            border: 1px solid #d8e8dc;
            border-radius: 10px;
            background: #f0f7f0;
            color: #426b54;
            font-size: 11px;
            line-height: 1.6;
        }

        .demo-notice strong {
            color: #285b42;
        }

        .mode-control {
            margin: 0 0 23px;
            padding: 14px 15px;
            border: 1px solid var(--border);
            border-radius: 10px;
            background: #f8faf7;
        }

        .mode-control label {
            display: block;
            margin-bottom: 8px;
            font-size: 11px;
            font-weight: 700;
        }

        .mode-control select {
            width: 100%;
            height: 42px;
            padding: 0 11px;
            border: 1px solid var(--border);
            border-radius: 8px;
            background: #fff;
            color: var(--text);
            font: inherit;
            font-size: 11px;
        }

        .mode-description {
            margin-top: 7px;
            color: var(--muted);
            font-size: 10px;
            line-height: 1.5;
        }

        .mode-tag {
            display: inline-flex;
            align-items: center;
            margin-left: 8px;
            padding: 5px 8px;
            border-radius: 20px;
            background: #eef5ed;
            color: #397451;
            font-size: 8px;
            font-weight: 800;
            letter-spacing: .6px;
            vertical-align: middle;
        }

        .ai-status.demo-status .status-dot {
            background: #d7a94e;
            box-shadow: 0 0 0 4px #faf0db;
        }

        .ai-status.local-status .status-dot {
            background: #57a77a;
        }
    `;

    document.head.appendChild(style);

    const topbar = document.querySelector(".topbar");

    if (topbar && !$("demo-notice")) {
        const notice = document.createElement("div");
        notice.id = "demo-notice";
        notice.className = "demo-notice";
        notice.innerHTML =
            "<strong>Interactive public demo:</strong> Try the full quiz experience with built-in sample questions. No account, installation, or AI server is required.";

        topbar.insertAdjacentElement("afterend", notice);
    }

    const status = document.querySelector(".ai-status");

    if (status) {
        status.classList.toggle("demo-status", IS_PUBLIC_DEMO);
        status.classList.toggle("local-status", !IS_PUBLIC_DEMO);

        status.innerHTML = `
            <span class="status-dot"></span>
            ${IS_PUBLIC_DEMO ? "PUBLIC DEMO MODE" : "LOCAL AI AVAILABLE"}
        `;
    }

    const formSectionHeading = document.querySelector(".form-section-heading");

    if (formSectionHeading && !$("quiz-mode-control")) {
        const wrapper = document.createElement("div");

        wrapper.className = "mode-control";
        wrapper.id = "quiz-mode-control";

        if (IS_PUBLIC_DEMO) {
            wrapper.innerHTML = `
                <label>Quiz generation mode</label>
                <div>
                    <strong>Public Demo</strong>
                    <span class="mode-tag">SAMPLE QUESTIONS</span>
                </div>
                <p class="mode-description">
                    This public website uses a built-in question bank.
                    Live AI generation is available only when running
                    the app locally with Flask and Ollama.
                </p>
            `;
        } else {
            wrapper.innerHTML = `
                <label for="quiz-mode-select">Quiz generation mode</label>
                <select id="quiz-mode-select">
                    <option value="local">Local AI (Flask + Ollama)</option>
                    <option value="demo">Demo (built-in sample questions)</option>
                </select>
                <p class="mode-description" id="mode-description">
                    Generate questions using your local Ollama model.
                </p>
            `;
        }

        formSectionHeading.insertAdjacentElement("beforebegin", wrapper);
    }

    const footnote = document.querySelector(".form-footnote");

    if (footnote) {
        footnote.textContent = IS_PUBLIC_DEMO
            ? "✦ Built-in sample question bank · No AI server required"
            : "✦ Choose Local AI or Demo mode above";
    }

    const createDescription = document.querySelector(
        "#create-view .page-heading > p:last-child"
    );

    if (createDescription) {
        createDescription.textContent = IS_PUBLIC_DEMO
            ? "Choose your preferences and try an interactive quiz using sample questions."
            : "Choose your preferences. Generate a quiz with local AI or try the built-in demo.";
    }

    const heroDescription = document.querySelector(".welcome-description");

    if (heroDescription && IS_PUBLIC_DEMO) {
        heroDescription.textContent =
            "Explore an interactive quiz experience with ready-to-use sample questions.";
    }

    const infoFeatures = document.querySelectorAll(".info-feature");

    if (IS_PUBLIC_DEMO && infoFeatures.length) {
        infoFeatures[0].lastChild.textContent = " Built-in sample questions";
    }
}

function setupModeSelector() {
    const selector = $("quiz-mode-select");

    if (!selector) return;

    selector.value = quizMode;

    selector.addEventListener("change", () => {
        quizMode = selector.value;

        const description = $("mode-description");
        const footnote = document.querySelector(".form-footnote");

        if (description) {
            description.textContent = quizMode === "demo"
                ? "Use the built-in sample question bank. No AI server is needed."
                : "Generate questions using your local Flask server and Ollama model.";
        }

        if (footnote) {
            footnote.textContent = quizMode === "demo"
                ? "✦ Built-in sample question bank · No AI server required"
                : "✦ Powered by your local AI model";
        }

        generationError.classList.add("hidden");
    });
}

// NAVIGATION

function showView(viewName) {
    views.forEach(view => {
        view.classList.toggle("active", view.id === `${viewName}-view`);
    });

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle("active", button.dataset.view === viewName);
    });

    if (viewName === "dashboard") renderDashboard();
    if (viewName === "activity") renderActivity();

    window.scrollTo({ top: 0, behavior: "smooth" });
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
    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (error) {
        console.error("Unable to save quiz history:", error);
        alert("Your browser could not save this quiz history. Check your browser storage settings.");
    }
}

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

function calculateStatistics(history) {
    const totalQuizzes = history.length;

    const totalCorrect = history.reduce(
        (sum, quiz) => sum + (Number(quiz.correct) || 0),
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

    return { totalQuizzes, totalCorrect, averageScore };
}

function renderDashboard() {
    const history = getHistory();
    const stats = calculateStatistics(history);

    $("total-quizzes").textContent = stats.totalQuizzes;
    $("average-score").textContent = `${stats.averageScore}%`;
    $("total-correct").textContent = stats.totalCorrect;

    renderHistoryList($("dashboard-history"), history.slice(0, 3));
}

function renderActivity() {
    const history = getHistory();
    const stats = calculateStatistics(history);

    $("activity-total").textContent = stats.totalQuizzes;
    $("activity-average").textContent = `${stats.averageScore}%`;
    $("activity-correct").textContent = stats.totalCorrect;

    renderHistoryList($("activity-history"), history);
}

function renderHistoryList(container, history) {
    if (!container) return;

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
            `${quiz.difficulty || "Medium"} · ${quiz.total || 0} questions · ${formatDate(quiz.date)} · ${quiz.mode === "demo" ? "Demo" : "Local AI"}`;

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

// QUESTION NORMALIZATION

function normalizeQuestion(question) {
    const questionTitle =
        question.question ||
        question.question_text ||
        question.text ||
        "";

    let options = Array.isArray(question.options)
        ? question.options
        : [];

    if (!options.length) {
        options = ["True", "False"];
    }

    options = options.map(option => String(option));

    const answer =
        question.answer ??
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

    return {
        question: String(questionTitle),
        options,
        answer: correctAnswer,
        explanation: String(
            question.explanation || "No explanation was provided."
        )
    };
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

    generateButtonText.textContent =
        quizMode === "demo"
            ? "Preparing demo quiz..."
            : "Generating your quiz...";

    try {
        if (quizMode === "demo" || IS_PUBLIC_DEMO) {
            const demoQuiz = makeDemoQuiz(
                topic,
                difficulty,
                count,
                questionType
            );

            currentQuiz = {
                ...demoQuiz,
                questions: demoQuiz.questions.map(normalizeQuestion)
            };
        } else {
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

            let data;

            try {
                data = await response.json();
            } catch {
                throw new Error(
                    "The local AI server returned an invalid response."
                );
            }

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    data.message ||
                    "Unable to generate the quiz."
                );
            }

            if (
                !Array.isArray(data.questions) ||
                data.questions.length === 0
            ) {
                throw new Error(
                    "The AI returned no questions. Please try again."
                );
            }

            currentQuiz = {
                topic: data.topic || topic,
                difficulty: data.difficulty || difficulty,
                questionType,
                mode: "local",
                questions: data.questions.map(normalizeQuestion)
            };
        }

        if (
            !currentQuiz.questions.length ||
            currentQuiz.questions.some(question =>
                !question.question ||
                !question.options.length ||
                !question.answer
            )
        ) {
            throw new Error(
                "The quiz contains an invalid question. Please try again."
            );
        }

        currentQuestionIndex = 0;

        selectedAnswers = new Array(
            currentQuiz.questions.length
        ).fill(null);

        showView("quiz");
        renderQuestion();

    } catch (error) {
        console.error("Quiz generation error:", error);

        showGenerationError(
            error.message.includes("Failed to fetch")
                ? "Cannot connect to your local AI server. Start Ollama and Flask, or switch to Demo mode."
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

// RENDER QUESTION

function renderQuestion() {
    if (!currentQuiz) return;

    const questions = currentQuiz.questions;
    const question = questions[currentQuestionIndex];
    const total = questions.length;

    const questionNumber = currentQuestionIndex + 1;
    const progress = Math.round((questionNumber / total) * 100);

    quizTopicLabel.textContent = currentQuiz.topic.toUpperCase();

    quizTopicLabel.title =
        currentQuiz.mode === "demo"
            ? "Built-in demo sample questions"
            : "Generated by your local AI model";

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

    const isLastQuestion =
        currentQuestionIndex === total - 1;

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

submitQuizButton.addEventListener("click", () => {
    if (!currentQuiz) return;

    const unanswered = selectedAnswers.filter(
        answer => answer === null
    ).length;

    if (unanswered > 0) {
        const confirmed = window.confirm(
            `You have ${unanswered} unanswered question(s). Finish the quiz anyway?`
        );

        if (!confirmed) return;
    }

    finishQuiz();
});

// FINISH QUIZ

function normalizeAnswer(value) {
    return String(value)
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
}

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
        mode: currentQuiz.mode,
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
        mode: latestResult.mode,
        total,
        correct,
        incorrect,
        score,
        date: latestResult.date
    });

    saveHistory(history.slice(0, 100));

    renderResults();
    showView("result");
}

// RESULTS SCREEN

function renderResults() {
    if (!latestResult) return;

    const result = latestResult;

    $("result-heading").textContent =
        result.score >= 80
            ? "Excellent work!"
            : result.score >= 50
                ? "Good effort!"
                : "Keep practising!";

    $("result-subheading").textContent =
        result.mode === "demo"
            ? "You completed a demo quiz using built-in sample questions."
            : "Here's how you performed in your locally AI-generated quiz.";

    $("result-topic").textContent = result.topic;
    $("result-percentage").textContent = `${result.score}%`;
    $("result-correct").textContent = result.correct;
    $("result-incorrect").textContent = result.incorrect;
    $("result-total").textContent = result.total;

    const scoreCircle = $("score-circle");
    const degrees = result.score * 3.6;

    scoreCircle.style.background =
        `conic-gradient(var(--primary) ${degrees}deg, #e8eee8 ${degrees}deg)`;

    answerReview.replaceChildren();

    result.review.forEach((item, index) => {
        const card = document.createElement("article");
        card.className = "review-card";

        const heading = document.createElement("h3");
        heading.textContent = `${index + 1}. ${item.question}`;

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

$("retry-button").addEventListener("click", () => {
    currentQuiz = null;
    selectedAnswers = [];
    currentQuestionIndex = 0;

    showView("create");
});

// EXIT QUIZ

$("exit-quiz-button").addEventListener("click", () => {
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

$("clear-history-button").addEventListener("click", () => {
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

// INITIALIZE

injectInterfaceEnhancements();
setupModeSelector();
renderDashboard();
showView("dashboard");
