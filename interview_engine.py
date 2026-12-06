"""
interview_engine.py - Interview Question Generator
Uses Groq API with Llama3 to generate smart interview questions
based on the candidate's resume.
"""

import os
from groq import Groq

# -------------------------------------------------------
# Get the Groq API key from environment variable
# -------------------------------------------------------
GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "YOUR_GROQ_API_KEY_HERE")


class InterviewEngine:
    """
    Handles generating interview questions using Groq's Llama3 model.
    It keeps a conversation history so questions flow naturally.
    """

    def __init__(self):
        # Create the Groq client
        self.client = Groq(api_key=GROQ_API_KEY)
        self.model = "llama3-8b-8192"  # Llama3 model via Groq

    def _call_groq(self, messages):
        """
        Helper function: sends messages to Groq and returns the reply text.
        messages = list of {"role": "user"/"assistant"/"system", "content": "..."}
        """
        response = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            temperature=0.7,      # Some creativity but not too random
            max_tokens=500        # Keep responses concise
        )
        # Extract the text from the response
        return response.choices[0].message.content.strip()

    def start_interview(self, resume_text):
        """
        Starts the interview. Reads the resume and asks the first question.
        Returns: { 'question': '...', 'history': [...] }
        """

        # System prompt: tells the AI how to behave
        system_prompt = """You are a professional technical interviewer conducting a job interview.
Your job is to:
1. Ask ONE clear interview question at a time
2. Base questions on the candidate's resume
3. Be professional, encouraging, and clear
4. Ask a mix of: technical questions, behavioral questions, and project-related questions
5. Keep each question concise (2-3 sentences max)

Important: Ask ONLY ONE question per response. Do not ask multiple questions at once."""

        # First message: give the AI the resume and ask it to begin
        user_message = f"""Here is the candidate's resume:

{resume_text}

---
Please start the interview. 
First, give a brief welcome message (1-2 sentences).
Then ask your first interview question based on their background.
Remember: Ask only ONE question."""

        # Build message history
        history = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_message}
        ]

        # Get the first question from Groq
        question = self._call_groq(history)

        # Add AI's response to history
        history.append({"role": "assistant", "content": question})

        return {
            'question': question,
            'history': history
        }

    def next_question(self, resume_text, conversation_history, answer, question_number):
        """
        Given the candidate's latest answer, generates the next question.
        Also provides very brief feedback before the next question.
        Returns: { 'question': '...', 'brief_feedback': '...', 'history': [...] }
        """

        # Add candidate's answer to history
        conversation_history.append({
            "role": "user",
            "content": f"Candidate's answer: {answer}"
        })

        # Ask the AI to acknowledge the answer and ask the next question
        prompt = f"""The candidate just answered your previous question.

Their answer: "{answer}"

Please:
1. Give ONE brief positive acknowledgment (1 sentence only, e.g., "Thank you for sharing that.")
2. Then ask your next interview question (Question #{question_number} of 5)
3. Make the question relevant to their resume and build on the conversation so far

Remember: Only ONE question. Keep it focused."""

        conversation_history.append({
            "role": "user",
            "content": prompt
        })

        # Get next question from Groq
        response = self._call_groq(conversation_history)

        # Add AI's response to history
        conversation_history.append({
            "role": "assistant",
            "content": response
        })

        # Try to split feedback from question (rough split)
        lines = response.strip().split('\n')
        brief_feedback = lines[0] if lines else ""
        question_part = response  # Send full response to frontend

        return {
            'question': question_part,
            'brief_feedback': brief_feedback,
            'history': conversation_history
        }
