
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
import json
import os
import urllib.request
import urllib.error

load_dotenv()

app = Flask(__name__)
CORS(app)

# Ollama configuration
OLLAMA_URL = "http://127.0.0.1:11434/api/generate"
MODEL_NAME = "qwen3:1.7b"


@app.route("/")
def home():
    return jsonify({
        "status": "success",
        "message": "Quizly AI Quiz Generator API is running!"
    })


@app.route("/api/health")
def health():
    return jsonify({
        "status": "healthy"
    })


@app.route("/api/generate-quiz", methods=["POST"])
def generate_quiz():

    data = request.get_json(silent=True) or {}

    topic = str(data.get("topic", "")).strip()
    difficulty = str(data.get("difficulty", "Medium")).strip().capitalize()
    question_type = str(data.get("question_type", "MCQ")).strip().upper()

    try:
        count = int(data.get("count", 5))
    except (ValueError, TypeError):
        return jsonify({"error": "Invalid question count."}), 400

    # Validate input
    if not topic:
        return jsonify({"error": "Please enter a quiz topic."}), 400

    if len(topic) > 150:
        return jsonify({"error": "Topic must be 150 characters or fewer."}), 400

    if difficulty not in ["Easy", "Medium", "Hard"]:
        return jsonify({"error": "Invalid difficulty."}), 400

    if question_type not in ["MCQ", "TRUE_FALSE"]:
        return jsonify({"error": "Invalid question type."}), 400

    if count < 1 or count > 20:
        return jsonify({"error": "Question count must be between 1 and 20."}), 400

    if question_type == "MCQ":
        format_instructions = """
        Each question must have exactly four options.
        The answer must exactly match one of the four options.
        """
    else:
        format_instructions = """
        Each question must have exactly two options: True and False.
        The answer must be either True or False.
        """

    prompt = f"""
    Generate exactly {count} educational quiz questions.

    Topic: {topic}
    Difficulty: {difficulty}
    Question type: {question_type}

    Requirements:
    - Questions must be factually accurate.
    - Avoid repeating questions.
    - Provide a clear correct answer.
    - Provide a short explanation for every answer.
    - Use the requested difficulty level.
    {format_instructions}

    Return ONLY valid JSON in this exact structure:

    {{
        "questions": [
            {{
                "question": "Question text",
                "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
                "answer": "Correct option",
                "explanation": "Explanation of the answer"
            }}
        ]
    }}
    """

    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False,
        "format": "json",
        "options": {
            "temperature": 0.7
        }
    }

    try:
        # Send request to local Ollama
        ollama_request = urllib.request.Request(
            OLLAMA_URL,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST"
        )

        with urllib.request.urlopen(
            ollama_request,
            timeout=240
        ) as response:
            result = json.loads(response.read().decode("utf-8"))

        # Parse AI-generated JSON
        ai_response = json.loads(result["response"])
        questions = ai_response.get("questions", [])

        # Validate generated questions
        if not isinstance(questions, list) or len(questions) != count:
            return jsonify({
                "error": "AI returned an unexpected number of questions. Please try again."
            }), 502

        for question in questions:
            if not isinstance(question, dict):
                return jsonify({"error": "AI returned an invalid question."}), 502

            if not all(
                isinstance(question.get(field), str) and question[field].strip()
                for field in ["question", "answer", "explanation"]
            ):
                return jsonify({"error": "AI returned incomplete question data."}), 502

            options = question.get("options")

            expected_options = 4 if question_type == "MCQ" else 2

            if (
                not isinstance(options, list)
                or len(options) != expected_options
                or not all(isinstance(option, str) and option.strip() for option in options)
            ):
                return jsonify({"error": "AI returned invalid answer options."}), 502

            if question["answer"] not in options:
                return jsonify({"error": "AI returned an invalid correct answer."}), 502

        return jsonify({
            "status": "success",
            "topic": topic,
            "difficulty": difficulty,
            "question_type": question_type,
            "questions": questions
        })

    except urllib.error.URLError:
        return jsonify({
            "error": "Cannot connect to Ollama. Make sure Ollama is running."
        }), 503

    except (json.JSONDecodeError, KeyError, TypeError):
        return jsonify({
            "error": "AI returned an invalid response. Please try again."
        }), 502

    except TimeoutError:
        return jsonify({
            "error": "AI generation timed out. Try fewer questions."
        }), 504

    except Exception:
        app.logger.exception("Quiz generation failed")
        return jsonify({
            "error": "An unexpected error occurred while generating the quiz."
        }), 500


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=int(os.getenv("PORT", 5000)),
        debug=True
    )
