/**
 * script.js — AI Interview Chatbot Frontend Logic
 *
 * Handles:
 * - Resume file upload
 * - Starting the interview
 * - Sending answers and showing AI responses
 * - Displaying the final evaluation report
 */

// ============================================================
// CONFIG — Backend server URL
// ============================================================
const API_BASE = "http://localhost:5000";

// ============================================================
// STATE — Track the current session
// ============================================================
let state = {
  sessionId: generateSessionId(),  // Unique ID for this browser session
  resumeUploaded: false,            // Has resume been uploaded?
  interviewStarted: false,          // Has interview begun?
  questionNumber: 0,                // Current question number
  maxQuestions: 5,                  // Total questions to ask
  waitingForResponse: false         // Prevent double-sends
};

// ============================================================
// DOM ELEMENTS — Get references to HTML elements
// ============================================================
const elements = {
  sessionDisplay:  document.getElementById('session-display'),
  resumeInput:     document.getElementById('resume-input'),
  uploadZone:      document.getElementById('upload-zone'),
  fileName:        document.getElementById('file-name'),
  btnUpload:       document.getElementById('btn-upload'),
  resumeStatus:    document.getElementById('resume-status'),
  btnStart:        document.getElementById('btn-start'),
  progressSection: document.getElementById('progress-section'),
  progressBar:     document.getElementById('progress-bar'),
  progressText:    document.getElementById('progress-text'),
  chatMessages:    document.getElementById('chat-messages'),
  welcomeScreen:   document.getElementById('welcome-screen'),
  answerInput:     document.getElementById('answer-input'),
  btnSend:         document.getElementById('btn-send'),
  inputHint:       document.getElementById('input-hint'),
  statusDot:       document.getElementById('status-dot'),
  reportModal:     document.getElementById('report-modal'),
  reportContent:   document.getElementById('report-content'),
  modalClose:      document.getElementById('modal-close'),
};

// ============================================================
// INIT — Run when page loads
// ============================================================
function init() {
  // Show the session ID
  elements.sessionDisplay.textContent = state.sessionId;

  // Set up all event listeners
  elements.resumeInput.addEventListener('change', onFileSelected);
  elements.btnUpload.addEventListener('click', uploadResume);
  elements.btnStart.addEventListener('click', startInterview);
  elements.btnSend.addEventListener('click', submitAnswer);
  elements.modalClose.addEventListener('click', () => {
    elements.reportModal.style.display = 'none';
  });

  // Send answer with Enter key (Shift+Enter = new line)
  elements.answerInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitAnswer();
    }
  });

  // Drag and drop for resume upload
  elements.uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    elements.uploadZone.classList.add('drag-over');
  });
  elements.uploadZone.addEventListener('dragleave', () => {
    elements.uploadZone.classList.remove('drag-over');
  });
  elements.uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    elements.uploadZone.classList.remove('drag-over');
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      elements.resumeInput.files = files; // Assign dropped file
      onFileSelected();
    }
  });
}

// ============================================================
// STEP 1: File Selected (before upload)
// ============================================================
function onFileSelected() {
  const file = elements.resumeInput.files[0];
  if (!file) return;

  // Show the file name
  elements.fileName.textContent = file.name;

  // Enable the upload button
  elements.btnUpload.disabled = false;
  elements.resumeStatus.textContent = '';
}

// ============================================================
// STEP 2: Upload Resume to Backend
// ============================================================
async function uploadResume() {
  const file = elements.resumeInput.files[0];
  if (!file) {
    alert('Please select a file first.');
    return;
  }

  // Show loading state
  elements.btnUpload.disabled = true;
  elements.btnUpload.textContent = 'Uploading...';
  elements.resumeStatus.textContent = '';

  try {
    // Create form data to send the file
    const formData = new FormData();
    formData.append('resume', file);
    formData.append('session_id', state.sessionId);

    // Send to backend
    const response = await fetch(`${API_BASE}/upload-resume`, {
      method: 'POST',
      body: formData
    });

    const data = await response.json();

    if (data.success) {
      // Success!
      state.resumeUploaded = true;
      elements.resumeStatus.textContent = '✓ Resume uploaded!';
      elements.resumeStatus.style.color = '#4ade80';
      elements.btnStart.disabled = false;
      elements.btnUpload.textContent = 'Re-upload';
      elements.btnUpload.disabled = false;
    } else {
      throw new Error(data.error || 'Upload failed');
    }

  } catch (error) {
    elements.resumeStatus.textContent = '✗ Error: ' + error.message;
    elements.resumeStatus.style.color = '#f87171';
    elements.btnUpload.disabled = false;
    elements.btnUpload.textContent = 'Upload Resume';
  }
}

// ============================================================
// STEP 3: Start Interview
// ============================================================
async function startInterview() {
  if (!state.resumeUploaded) {
    alert('Please upload your resume first.');
    return;
  }

  // Update UI
  elements.btnStart.disabled = true;
  elements.btnStart.textContent = 'Starting...';
  elements.statusDot.classList.add('live');
  elements.welcomeScreen.style.display = 'none';
  elements.progressSection.style.display = 'block';

  // Show typing indicator while waiting
  showTypingIndicator();

  try {
    const response = await fetch(`${API_BASE}/start-interview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: state.sessionId })
    });

    const data = await response.json();
    removeTypingIndicator();

    if (data.success) {
      state.interviewStarted = true;
      state.questionNumber = 1;

      // Enable the input box so candidate can type
      enableInput();
      updateProgress(1);

      // Display AI's first question
      addMessage('ai', data.question);

      elements.btnStart.textContent = '▶ Started';

    } else {
      throw new Error(data.error || 'Could not start interview');
    }

  } catch (error) {
    removeTypingIndicator();
    addMessage('system', '⚠️ Error: ' + error.message);
    elements.btnStart.disabled = false;
    elements.btnStart.textContent = '▶ Start Interview';
  }
}

// ============================================================
// STEP 4: Submit Answer
// ============================================================
async function submitAnswer() {
  // Get the answer text
  const answer = elements.answerInput.value.trim();

  // Validation
  if (!answer) return;
  if (state.waitingForResponse) return;
  if (!state.interviewStarted) return;

  // Show the candidate's answer in chat
  addMessage('user', answer);

  // Clear input and disable while waiting
  elements.answerInput.value = '';
  state.waitingForResponse = true;
  disableInput('AI is thinking...');
  showTypingIndicator();

  try {
    const response = await fetch(`${API_BASE}/submit-answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_id: state.sessionId,
        answer: answer
      })
    });

    const data = await response.json();
    removeTypingIndicator();
    state.waitingForResponse = false;

    if (data.success) {
      if (data.finished) {
        // ---- INTERVIEW COMPLETE ----
        addMessage('ai', '🎉 Thank you for completing the interview! Generating your evaluation report...');
        disableInput('Interview complete');
        elements.statusDot.classList.remove('live');

        // Short delay for effect, then show report
        setTimeout(() => {
          showReport(data.report);
        }, 1500);

      } else {
        // ---- NEXT QUESTION ----
        state.questionNumber = data.question_number;
        updateProgress(state.questionNumber);
        enableInput();
        addMessage('ai', data.question);
      }

    } else {
      throw new Error(data.error || 'Server error');
    }

  } catch (error) {
    removeTypingIndicator();
    state.waitingForResponse = false;
    addMessage('system', '⚠️ Error: ' + error.message);
    enableInput();
  }
}

// ============================================================
// UI HELPERS
// ============================================================

/** Adds a chat message bubble to the chat window */
function addMessage(role, text) {
  const messageDiv = document.createElement('div');
  messageDiv.classList.add('message', role === 'user' ? 'user' : 'ai');

  const avatar = document.createElement('div');
  avatar.classList.add('msg-avatar');
  avatar.textContent = role === 'user' ? '👤' : '🤖';

  const bubble = document.createElement('div');
  bubble.classList.add('msg-bubble');
  bubble.textContent = text;

  messageDiv.appendChild(avatar);
  messageDiv.appendChild(bubble);
  elements.chatMessages.appendChild(messageDiv);

  // Scroll to the latest message
  scrollToBottom();
}

/** Shows the animated typing indicator (three bouncing dots) */
function showTypingIndicator() {
  const indicator = document.createElement('div');
  indicator.classList.add('message', 'ai');
  indicator.id = 'typing-indicator';

  const avatar = document.createElement('div');
  avatar.classList.add('msg-avatar');
  avatar.textContent = '🤖';

  const bubble = document.createElement('div');
  bubble.classList.add('msg-bubble');

  const typing = document.createElement('div');
  typing.classList.add('typing-indicator');
  typing.innerHTML = `
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
  `;

  bubble.appendChild(typing);
  indicator.appendChild(avatar);
  indicator.appendChild(bubble);
  elements.chatMessages.appendChild(indicator);
  scrollToBottom();
}

/** Removes the typing indicator */
function removeTypingIndicator() {
  const indicator = document.getElementById('typing-indicator');
  if (indicator) indicator.remove();
}

/** Enables the answer input and send button */
function enableInput() {
  elements.answerInput.disabled = false;
  elements.btnSend.disabled = false;
  elements.inputHint.textContent = 'Press Enter to send. Shift+Enter for new line.';
  elements.answerInput.focus();
}

/** Disables the answer input with a custom hint message */
function disableInput(hint = '') {
  elements.answerInput.disabled = true;
  elements.btnSend.disabled = true;
  if (hint) elements.inputHint.textContent = hint;
}

/** Updates the progress bar and text */
function updateProgress(questionNum) {
  const pct = (questionNum / state.maxQuestions) * 100;
  elements.progressBar.style.width = pct + '%';
  elements.progressText.textContent = `Question ${questionNum} of ${state.maxQuestions}`;
}

/** Scrolls the chat to the very bottom */
function scrollToBottom() {
  elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
}

// ============================================================
// REPORT MODAL — Show final evaluation
// ============================================================
function showReport(report) {
  // Determine color class for recommendation badge
  let recClass = 'rec-yellow';
  const rec = (report.recommendation || '').toLowerCase();
  if (rec.includes('strongly') || rec === 'recommend') {
    recClass = 'rec-green';
  } else if (rec.includes('not') || rec.includes('do not')) {
    recClass = 'rec-red';
  }

  // Score weights display names
  const scoreLabels = {
    technical_knowledge:   'Technical Knowledge (30%)',
    problem_solving:       'Problem Solving (25%)',
    communication_skills:  'Communication Skills (20%)',
    project_understanding: 'Project Understanding (15%)',
    confidence:            'Confidence (10%)'
  };

  // Build score bars HTML
  let scoreBarsHTML = '';
  if (report.scores) {
    for (const [key, label] of Object.entries(scoreLabels)) {
      const score = report.scores[key] || 0;
      scoreBarsHTML += `
        <div class="score-row">
          <span class="score-row-label">${label}</span>
          <div class="score-row-bar">
            <div class="score-row-fill" style="width:${score}%"></div>
          </div>
          <span class="score-row-num">${score}</span>
        </div>
      `;
    }
  }

  // Build strengths list
  let strengthsHTML = '';
  if (report.strengths && report.strengths.length > 0) {
    report.strengths.forEach(s => {
      strengthsHTML += `<li><span class="sw-icon">✅</span>${s}</li>`;
    });
  }

  // Build weaknesses list
  let weaknessesHTML = '';
  if (report.weaknesses && report.weaknesses.length > 0) {
    report.weaknesses.forEach(w => {
      weaknessesHTML += `<li><span class="sw-icon">📌</span>${w}</li>`;
    });
  }

  // Build the full report HTML
  const reportHTML = `
    <!-- Overall Score + Recommendation -->
    <div class="report-overall">
      <div class="report-score">${report.weighted_score || 0}</div>
      <div class="report-score-label">Overall Score / 100</div>
      <div class="report-recommendation ${recClass}">
        ${report.recommendation || 'Evaluation Complete'}
      </div>
    </div>

    <!-- Score Breakdown -->
    <div class="report-section">
      <h3>Score Breakdown</h3>
      ${scoreBarsHTML}
    </div>

    <!-- Strengths -->
    <div class="report-section">
      <h3>Strengths</h3>
      <ul class="sw-list">${strengthsHTML}</ul>
    </div>

    <!-- Weaknesses -->
    <div class="report-section">
      <h3>Areas for Improvement</h3>
      <ul class="sw-list">${weaknessesHTML}</ul>
    </div>

    <!-- Detailed Feedback -->
    <div class="report-section">
      <h3>Detailed Feedback</h3>
      <div class="feedback-box">${report.detailed_feedback || 'No feedback available.'}</div>
    </div>

    <!-- Recommendation Reason -->
    <div class="report-section">
      <h3>Recommendation</h3>
      <div class="feedback-box">${report.recommendation_reason || ''}</div>
    </div>
  `;

  // Inject into modal and show it
  elements.reportContent.innerHTML = reportHTML;
  elements.reportModal.style.display = 'flex';
}

// ============================================================
// UTILITY — Generate a random session ID
// ============================================================
function generateSessionId() {
  // Creates something like: "sess_a3f7b2"
  return 'sess_' + Math.random().toString(36).substring(2, 8);
}

// ============================================================
// START
// ============================================================
init();
