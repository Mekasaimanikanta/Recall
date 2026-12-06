"""
app.py - Main Flask Application
This is the entry point for the backend server.
It handles all API routes for the interview chatbot.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json

# Import our custom modules
from interview_engine import InterviewEngine
from evaluation import EvaluationEngine
from resume_parser import ResumeParser

# Create the Flask app
app = Flask(__name__)

# Enable CORS so the frontend (HTML page) can talk to this server
CORS(app)

# Store interview sessions in memory (one session per browser tab)
# In production, you'd use a database instead
sessions = {}

# -------------------------------------------------------
# ROUTE 1: Upload Resume
# -------------------------------------------------------
@app.route('/upload-resume', methods=['POST'])
def upload_resume():
    """
    Accepts a resume file (PDF or TXT) from the frontend.
    Parses the text and stores it in the session.
    """
    try:
        # Check if a file was actually sent
        if 'resume' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400

        file = request.files['resume']
        session_id = request.form.get('session_id', 'default')

        # Parse the resume text from the uploaded file
        parser = ResumeParser()
        resume_text = parser.parse(file)

        if not resume_text:
            return jsonify({'error': 'Could not read resume content'}), 400

        # Store resume text in session
        if session_id not in sessions:
            sessions[session_id] = {}
        sessions[session_id]['resume_text'] = resume_text
        sessions[session_id]['interview_started'] = False

        return jsonify({
            'success': True,
            'message': 'Resume uploaded successfully!',
            'preview': resume_text[:300] + '...' if len(resume_text) > 300 else resume_text
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# -------------------------------------------------------
# ROUTE 2: Start Interview
# -------------------------------------------------------
@app.route('/start-interview', methods=['POST'])
def start_interview():
    """
    Starts the interview session.
    Generates the first question based on the uploaded resume.
    """
    try:
        data = request.get_json()
        session_id = data.get('session_id', 'default')

        # Make sure resume was uploaded first
        if session_id not in sessions or 'resume_text' not in sessions[session_id]:
            return jsonify({'error': 'Please upload a resume first'}), 400

        resume_text = sessions[session_id]['resume_text']

        # Create the interview engine and generate first question
        engine = InterviewEngine()
        result = engine.start_interview(resume_text)

        # Save conversation history for this session
        sessions[session_id]['interview_started'] = True
        sessions[session_id]['conversation_history'] = result['history']
        sessions[session_id]['question_count'] = 1
        sessions[session_id]['answers'] = []

        return jsonify({
            'success': True,
            'question': result['question'],
            'question_number': 1
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# -------------------------------------------------------
# ROUTE 3: Submit Answer
# -------------------------------------------------------
@app.route('/submit-answer', methods=['POST'])
def submit_answer():
    """
    Accepts the candidate's answer.
    Evaluates it and either asks the next question or ends the interview.
    """
    try:
        data = request.get_json()
        session_id = data.get('session_id', 'default')
        answer = data.get('answer', '').strip()

        # Validate session
        if session_id not in sessions or not sessions[session_id].get('interview_started'):
            return jsonify({'error': 'Interview not started'}), 400

        if not answer:
            return jsonify({'error': 'Please provide an answer'}), 400

        session = sessions[session_id]
        engine = InterviewEngine()

        # Save the answer
        session['answers'].append(answer)
        question_count = session['question_count']

        # After 5 questions, end the interview and generate report
        MAX_QUESTIONS = 5
        if question_count >= MAX_QUESTIONS:
            # Generate final evaluation report
            evaluator = EvaluationEngine()
            report = evaluator.generate_report(
                resume_text=session['resume_text'],
                conversation_history=session['conversation_history'],
                answers=session['answers']
            )
            # Mark session as complete
            session['interview_started'] = False
            return jsonify({
                'success': True,
                'finished': True,
                'report': report
            })
        else:
            # Generate next question
            result = engine.next_question(
                resume_text=session['resume_text'],
                conversation_history=session['conversation_history'],
                answer=answer,
                question_number=question_count + 1
            )
            # Update session
            session['conversation_history'] = result['history']
            session['question_count'] += 1

            return jsonify({
                'success': True,
                'finished': False,
                'question': result['question'],
                'question_number': session['question_count'],
                'feedback': result.get('brief_feedback', '')
            })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# -------------------------------------------------------
# ROUTE 4: Health Check
# -------------------------------------------------------
@app.route('/health', methods=['GET'])
def health():
    """Simple check to confirm server is running."""
    return jsonify({'status': 'Server is running!'})


# -------------------------------------------------------
# Run the server
# -------------------------------------------------------
if __name__ == '__main__':
    print("=" * 50)
    print("  AI Interview Chatbot Server Starting...")
    print("  Open: http://localhost:5000")
    print("=" * 50)
    app.run(debug=True, port=5000)
