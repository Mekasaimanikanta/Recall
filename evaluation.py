"""
evaluation.py - Interview Evaluation Engine
After all questions are answered, this module analyzes the full interview
and generates a detailed report with scores and recommendations.
"""

import os
import json
from groq import Groq

# Get the API key
GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "YOUR_GROQ_API_KEY_HERE")


class EvaluationEngine:
    """
    Analyzes the complete interview conversation and generates
    a structured evaluation report with scores.
    """

    def __init__(self):
        self.client = Groq(api_key=GROQ_API_KEY)
        self.model = "llama3-8b-8192"

    def generate_report(self, resume_text, conversation_history, answers):
        """
        Generates the final interview evaluation report.

        Scoring Breakdown:
        - Technical Knowledge:   30%
        - Problem Solving:       25%
        - Communication Skills:  20%
        - Project Understanding: 15%
        - Confidence:            10%

        Returns a dictionary with scores, strengths, weaknesses, recommendation.
        """

        # Combine all answers into a readable format
        answers_text = "\n".join([
            f"Answer {i+1}: {ans}" for i, ans in enumerate(answers)
        ])

        # Build the evaluation prompt
        evaluation_prompt = f"""You are an expert interview evaluator. 
Analyze this complete job interview and provide a detailed evaluation.

=== CANDIDATE RESUME ===
{resume_text[:1000]}  

=== CANDIDATE'S ANSWERS ===
{answers_text}

=== YOUR TASK ===
Evaluate the candidate on these 5 criteria and return a JSON response ONLY.
No extra text, just the JSON object below:

{{
  "scores": {{
    "technical_knowledge": <score 0-100>,
    "problem_solving": <score 0-100>,
    "communication_skills": <score 0-100>,
    "project_understanding": <score 0-100>,
    "confidence": <score 0-100>
  }},
  "weighted_score": <overall score 0-100, using weights: technical=30%, problem_solving=25%, communication=20%, project=15%, confidence=10%>,
  "strengths": [
    "<strength 1>",
    "<strength 2>",
    "<strength 3>"
  ],
  "weaknesses": [
    "<area for improvement 1>",
    "<area for improvement 2>"
  ],
  "detailed_feedback": "<2-3 sentences of overall feedback>",
  "recommendation": "<one of: Strongly Recommend | Recommend | Consider | Do Not Recommend>",
  "recommendation_reason": "<1-2 sentences explaining why>"
}}

Be fair, honest, and constructive. Base evaluation ONLY on the answers provided."""

        # Call Groq API
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert HR evaluator. Always respond with valid JSON only. No markdown, no explanation."
                },
                {
                    "role": "user",
                    "content": evaluation_prompt
                }
            ],
            temperature=0.3,   # Low temperature = more consistent scoring
            max_tokens=1000
        )

        raw_response = response.choices[0].message.content.strip()

        # Parse the JSON response
        try:
            # Remove markdown code blocks if present
            if "```json" in raw_response:
                raw_response = raw_response.split("```json")[1].split("```")[0].strip()
            elif "```" in raw_response:
                raw_response = raw_response.split("```")[1].split("```")[0].strip()

            report = json.loads(raw_response)

            # Add the weights info for display
            report['score_weights'] = {
                'technical_knowledge': '30%',
                'problem_solving': '25%',
                'communication_skills': '20%',
                'project_understanding': '15%',
                'confidence': '10%'
            }

            return report

        except json.JSONDecodeError:
            # If JSON parsing fails, return a fallback report
            return self._fallback_report(raw_response)

    def _fallback_report(self, raw_text):
        """
        If JSON parsing fails, return a basic structured report.
        """
        return {
            "scores": {
                "technical_knowledge": 70,
                "problem_solving": 70,
                "communication_skills": 70,
                "project_understanding": 70,
                "confidence": 70
            },
            "weighted_score": 70,
            "strengths": [
                "Completed the interview process",
                "Provided responses to all questions"
            ],
            "weaknesses": [
                "Could not fully evaluate due to a parsing error"
            ],
            "detailed_feedback": raw_text[:500] if raw_text else "Evaluation completed.",
            "recommendation": "Consider",
            "recommendation_reason": "Please review the detailed feedback above.",
            "score_weights": {
                'technical_knowledge': '30%',
                'problem_solving': '25%',
                'communication_skills': '20%',
                'project_understanding': '15%',
                'confidence': '10%'
            }
        }
