const byId = id => document.getElementById(id);
const form = byId('topic-form');
const lessonPanel = byId('lesson');
const reviewsPanel = byId('reviews');
const storageKey = 'recall-reviews-v1';
const reviewIntervals = [1, 3, 9, 27, 30];
let reviewFilter = 'all';


let reviews;
try {
  reviews = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (!Array.isArray(reviews)) reviews = [];
} catch {
  reviews = [];
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(label, action, className) {
  const node = element('button', label, className);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

function setStatus(message) {
  byId('status').textContent = message;
  byId('status').classList.toggle('has-message', Boolean(message));
}

function later(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function saveReviews(next) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
    reviews = next;
    renderReviews();
    return true;
  } catch {
    return false;
  }
}

function feedbackButton(text, lesson, question, expected, input, showFeedback, otherButtons = [], mode = 'practice') {
  const submit = button(text, async () => {
    const answer = input.value.trim();
    if (!answer || submit.disabled) return;
    submit.disabled = input.readOnly = true;
    for (const control of otherButtons) control.disabled = true;
    showFeedback('Checking your response…', '');
    try {
      const response = await fetch('/api/check-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: lesson.title, question, expected, answer, mode, language: lesson.language })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      showFeedback(result.verdict, result.feedback);
    } catch (error) {
      showFeedback('Could not check your response', error.message);
    } finally {
      input.readOnly = false;
      submit.disabled = !input.value.trim();
      for (const control of otherButtons) control.disabled = false;
    }
  }, 'primary');
  submit.disabled = true;
  input.addEventListener('input', () => { submit.disabled = !input.value.trim(); });
  return submit;
}

function lessonRecord(lesson, update = {}) {
  const previous = reviews.find(item => item.title === lesson.title && item.reviewQuestion === lesson.reviewQuestion);
  const record = {
    id: crypto.randomUUID(), title: lesson.title,
    reviewQuestion: lesson.reviewQuestion, reviewAnswer: lesson.reviewAnswer,
    due: null, interval: 1,
    ...previous, summary: lesson.explanation, ...update
  };
  const next = previous ? reviews.map(item => item.id === previous.id ? record : item) : [...reviews, record];
  return saveReviews(next);
}

function nextInterval(interval) {
  return reviewIntervals.find(days => days > interval) ?? reviewIntervals.at(-1);
}

function daysUntil(due) {
  const utcDay = timestamp => {
    const date = new Date(timestamp);
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  };
  return Math.max(0, (utcDay(due) - utcDay(Date.now())) / 86400000);
}

function lessonDiagram(nodes, telugu) {
  const diagram = element('figure', '', 'lesson-diagram');
  diagram.append(element('figcaption', telugu ? 'చిత్ర రూపంలో' : 'Visual guide'));
  const steps = element('ol', '', 'diagram-steps');
  for (const node of nodes) {
    const step = element('li');
    step.append(element('strong', node.heading), element('span', node.text));
    steps.append(step);
  }
  diagram.append(steps);
  return diagram;
}

function comparisonTable(rows, telugu) {
  const container = element('div', '', 'comparison');
  const table = element('table');
  table.append(element('caption', telugu ? 'ఆంగ్లంలో 12 సాధారణ క్రియా రూపాలు' : '12 common English tense forms'));
  const header = table.createTHead().insertRow();
  for (const name of telugu ? ['రూపం', 'గతం', 'వర్తమానం', 'భవిష్యత్తు'] : ['Aspect', 'Past', 'Present', 'Future']) {
    const cell = element('th', name);
    cell.scope = 'col';
    header.append(cell);
  }
  const body = table.createTBody();
  for (const [aspect, ...examples] of rows) {
    const row = body.insertRow();
    const heading = element('th', aspect);
    heading.scope = 'row';
    row.append(heading, ...examples.map(example => element('td', example)));
  }
  container.tabIndex = 0;
  container.setAttribute('role', 'region');
  container.setAttribute('aria-label', 'Tense comparison');
  container.append(table);
  return container;
}

function renderLesson(lesson) {
  const telugu = lesson.language === 'te';
  lessonPanel.lang = telugu ? 'te' : 'en';
  const example = element('div', '', 'example');
  example.append(element('h3', telugu ? 'వివరణతో కూడిన ఉదాహరణ' : 'Worked example'), element('p', lesson.example));
  const realWorldExample = element('div', '', 'example example-world');
  realWorldExample.append(element('h3', telugu ? 'రోజువారీ జీవితంలో ఉదాహరణ' : 'Real-world example'), element('p', lesson.realWorldExample));
  const answerInput = element('textarea');
  answerInput.id = 'practice-answer';
  answerInput.rows = 3;
  answerInput.maxLength = 2500;
  answerInput.placeholder = 'Answer in your own words';
  const label = element('label', 'Your answer');
  label.htmlFor = answerInput.id;
  const feedback = element('div', '', 'feedback');
  feedback.setAttribute('aria-live', 'polite');
  feedback.hidden = true;
  const actions = element('div', '', 'actions');
  const saveStatus = element('p', '', 'notice');
  saveStatus.setAttribute('role', 'status');

  const showHint = button('Show hint', () => showFeedback('Hint', lesson.hint));
  const showAnswer = button('Reveal model answer', () => showFeedback('Model answer', lesson.answer));

  function showFeedback(title, text) {
    if (title === 'Correct') lessonRecord(lesson, { practiced: true });
    feedback.hidden = false;
    feedback.replaceChildren(element('strong', title), element('p', text));
  }

  const checkButton = feedbackButton('Check answer', lesson, lesson.question, lesson.answer, answerInput, showFeedback, [showHint, showAnswer]);
  actions.append(checkButton, showHint, showAnswer);

  const previousReview = reviews.find(item => item.title === lesson.title && item.reviewQuestion === lesson.reviewQuestion);
  const saveButton = button('Review tomorrow', () => {
    const saved = lessonRecord(lesson, { due: later(1), interval: 1 });
    saveStatus.textContent = saved ? 'Saved to your review list.' : 'This browser could not save the review.';
    if (saved) saveButton.disabled = true;
  }, 'primary');
  if (Number.isFinite(previousReview?.due)) {
    saveButton.disabled = true;
    saveStatus.textContent = 'Already in your review plan.';
  }

  const examples = element('div', '', 'example-grid');
  examples.append(example, realWorldExample);
  const practice = element('section', '', 'practice');
  practice.append(element('h3', 'Your turn'), element('p', lesson.question), label, answerInput, actions, feedback);
  const reviewActions = element('div', '', 'review-actions');
  reviewActions.append(saveButton, saveStatus);
  const reading = element('div');
  reading.id = 'lesson-reading';
  reading.append(element('p', lesson.explanation, 'lesson-intro'));
  if (lesson.illustration) {
    const image = element('img', '', 'lesson-illustration');
    image.src = lesson.illustration.src;
    image.alt = lesson.illustration.alt;
    image.loading = 'lazy';
    reading.append(image);
  }
  if (lesson.diagram?.length) reading.append(lessonDiagram(lesson.diagram, telugu));
  for (const section of lesson.sections ?? []) {
    const detail = element('section', '', 'lesson-detail');
    detail.append(element('h3', section.heading), element('p', section.text));
    reading.append(detail);
  }
  if (lesson.comparison) reading.append(comparisonTable(lesson.comparison, telugu));
  reading.append(examples);
  const teachBack = element('section', '', 'practice teach-back');
  teachBack.hidden = true;
  const teachBackInput = element('textarea');
  teachBackInput.id = 'teach-back-answer';
  teachBackInput.rows = 5;
  teachBackInput.maxLength = 2500;
  teachBackInput.placeholder = 'Start with the simplest explanation you can give.';
  const teachBackLabel = element('label', 'Your explanation');
  teachBackLabel.htmlFor = teachBackInput.id;
  const teachBackFeedback = element('div', '', 'feedback');
  teachBackFeedback.setAttribute('aria-live', 'polite');
  teachBackFeedback.hidden = true;
  const question = telugu
    ? '“' + lesson.title + '” గురించి మొదటిసారి నేర్చుకుంటున్న వారికి మీ మాటల్లో చెప్పండి. అది ఏమిటి? ఎలా పని చేస్తుంది?'
    : 'Explain “' + lesson.title + '” to someone learning it for the first time. Say what it means and how it works in plain language.';
  const peek = button('Show lesson', () => {
    reading.hidden = !reading.hidden;
    peek.textContent = reading.hidden ? 'Show lesson' : 'Hide lesson';
    peek.setAttribute('aria-expanded', String(!reading.hidden));
  });
  peek.setAttribute('aria-controls', reading.id);
  peek.setAttribute('aria-expanded', 'false');
  const progress = element('ol', '', 'lesson-progress');
  progress.setAttribute('aria-label', 'Feynman lesson progress');
  const steps = ['Learn', 'Teach it back', 'Apply'].map(name => element('li', name));
  progress.append(...steps);

  function showStep(index) {
    steps.forEach((step, position) => {
      if (position === index) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
    reading.hidden = start.hidden = index !== 0;
    teachBack.hidden = index !== 1;
    practice.hidden = reviewActions.hidden = index !== 2;
  }

  const start = button('Teach it back', () => {
    showStep(1);
    peek.textContent = 'Show lesson';
    peek.setAttribute('aria-expanded', 'false');
    teachBackInput.focus();
  }, 'primary teach-back-start');
  const practiceHeading = practice.querySelector('h3');
  practiceHeading.tabIndex = -1;
  const continueButton = button('Skip to practice', () => {
    showStep(2);
    practiceHeading.focus();
  });
  const backToLesson = button('Back to explanation', () => {
    showStep(0);
    start.focus();
  });
  reviewActions.append(backToLesson);
  const reference = [lesson.explanation, ...(lesson.sections ?? []).map(item => item.text)].join('\n\n').slice(0, 6000);
  const revise = button('Revise explanation', () => teachBackInput.focus());
  revise.hidden = true;
  const getFeedback = feedbackButton('Get feedback', lesson, question, reference, teachBackInput, (title, text) => {
    const correct = title === 'Correct';
    const needsRevision = title === 'Partly correct' || title === 'Try again' || title === 'Copied explanation';
    if (correct) lessonRecord(lesson, { explained: true });
    getFeedback.textContent = needsRevision ? 'Check revision' : 'Get feedback';
    continueButton.textContent = correct ? 'Continue to practice' : 'Skip to practice';
    revise.hidden = !needsRevision;
    teachBackFeedback.hidden = false;
    teachBackFeedback.replaceChildren(element('strong', title), element('p', text));
  }, [continueButton], 'teach-back');
  const teachBackActions = element('div', '', 'actions');
  teachBackActions.append(getFeedback, peek, revise, continueButton);
  teachBack.append(element('h3', 'Teach it back'), element('p', question), teachBackLabel, teachBackInput,
    teachBackActions, teachBackFeedback);
  lessonPanel.replaceChildren(element('h2', lesson.title), progress, reading, start, teachBack, practice, reviewActions);
  showStep(0);
  if (!lessonRecord(lesson)) saveStatus.textContent = 'This browser could not save lesson history.';
  lessonPanel.hidden = false;
  lessonPanel.focus();
}

function reviewTimeline(item) {
  const details = element('details', '', 'review-plan');
  details.append(element('summary', 'See recall plan'));
  const timeline = element('ol', '', 'timeline');
  for (const days of reviewIntervals) {
    const step = element('li', days === 30 ? 'Every 30 days' : days + (days === 1 ? ' day' : ' days'));
    if (days === item.interval && Number.isFinite(item.due)) step.setAttribute('aria-current', 'step');
    timeline.append(step);
  }
  details.append(timeline, element('p', 'These are gaps between reviews. If you remember each time, you’ll reach monthly reviews after about 40 days. If you struggle, try again tomorrow. No schedule guarantees permanent recall.', 'notice'));
  return details;
}

function renderReviews() {
  const now = Date.now();
  const scheduled = item => Number.isFinite(item.due);
  const due = item => scheduled(item) && item.due <= now;
  const dueCount = reviews.filter(due).length;
  byId('due-count').textContent = String(dueCount);
  byId('due-count').hidden = dueCount === 0;
  const summary = byId('review-summary');
  summary.replaceChildren();
  for (const [count, label] of [[reviews.length, 'Lessons explored'], [reviews.filter(item => item.explained || item.practiced).length, 'Practiced successfully'], [dueCount, 'Due now']]) {
    const stat = element('div', '', 'review-stat');
    stat.append(element('strong', String(count)), element('span', label));
    summary.append(stat);
  }

  const visible = reviews.filter(item => reviewFilter === 'all' || (reviewFilter === 'due' ? due(item) : scheduled(item) && !due(item)));
  reviewsPanel.replaceChildren();
  if (!visible.length) {
    const message = reviewFilter === 'due' ? 'No lessons due right now.' :
      reviewFilter === 'scheduled' ? 'No upcoming reviews yet.' : 'Open a lesson to start building your library.';
    reviewsPanel.append(element('p', message, 'card'));
    return;
  }
  for (const item of visible.sort((a, b) => (a.due ?? Infinity) - (b.due ?? Infinity))) {
    const card = element('article', '', 'card review-card');
    const status = element('p', '', 'notice');
    status.setAttribute('role', 'status');
    card.append(element('h3', item.title));
    if (item.explained || item.practiced) {
      card.append(element('p', [item.explained && 'Explained in your own words', item.practiced && 'Practice passed'].filter(Boolean).join(' · '), 'review-progress'));
    }
    if (item.rememberedCount) card.append(element('p', item.rememberedCount + (item.rememberedCount === 1 ? ' successful recall' : ' successful recalls'), 'review-progress'));
    if (!scheduled(item)) {
      if (item.summary) card.append(element('p', item.summary));
      card.append(button('Schedule first review', () => {
        if (!saveReviews(reviews.map(review => review.id === item.id ? { ...review, due: later(1), interval: 1 } : review))) {
          status.textContent = 'This browser could not save your review.';
        }
      }, 'primary'), status);
    } else if (!due(item)) {
      const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(item.due);
      const days = daysUntil(item.due);
      card.append(element('p', 'Next review ' + date + ' · ' + (days === 1 ? 'Tomorrow' : 'In ' + days + ' days')));
    } else {
      card.append(element('p', item.reviewQuestion));
      const reveal = button('Show answer', () => {
        const actions = element('div', '', 'actions');
        function schedule(interval, remembered = false) {
          const next = reviews.map(review => review.id === item.id ? {
            ...review, interval, due: later(interval),
            rememberedCount: (review.rememberedCount || 0) + Number(remembered)
          } : review);
          if (!saveReviews(next)) status.textContent = 'This browser could not update the review.';
        }
        actions.append(button('Practice tomorrow', () => schedule(1)), button('I remembered', () => schedule(nextInterval(item.interval), true), 'primary'));
        reveal.replaceWith(element('p', item.reviewAnswer, 'feedback'), actions, status);
        actions.firstElementChild.focus();
      });
      card.append(reveal);
    }
    if (item.summary && scheduled(item)) {
      const recap = element('details');
      recap.append(element('summary', 'What you learned'), element('p', item.summary));
      card.append(recap);
    }
    card.append(reviewTimeline(item));
    reviewsPanel.append(card);
  }
}

for (const filter of byId('review-filters').querySelectorAll('button')) {
  filter.addEventListener('click', () => {
    reviewFilter = filter.dataset.filter;
    for (const item of byId('review-filters').querySelectorAll('button')) {
      item.setAttribute('aria-pressed', String(item === filter));
    }
    renderReviews();
  });
}


function route() {
  const review = location.hash === '#review';
  byId('learn-view').hidden = review;
  byId('review-view').hidden = !review;
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === (review ? '#review' : '#learn')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (review) renderReviews();
}

const startButton = form.querySelector('[type=submit]');
const documentInput = byId('document');
const sourceInput = byId('source');
const partSelect = byId('document-part');
let uploadRequest;
let documentParts = [];

function resetUpload() {
  uploadRequest?.abort();
  uploadRequest = undefined;
  documentParts = [];
  byId('document-parts').hidden = true;
  partSelect.replaceChildren();
  byId('upload-status').textContent = '';
}

documentInput.addEventListener('change', async () => {
  resetUpload();
  const file = documentInput.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    byId('upload-status').textContent = 'Choose a file of 5 MB or less.';
    return;
  }
  const request = new AbortController();
  uploadRequest = request;
  byId('upload-status').textContent = 'Reading your document…';
  try {
    const type = file.name.split('.').pop().toLowerCase();
    const response = await fetch('/api/document?type=' + encodeURIComponent(type), {
      method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: file, signal: request.signal
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    if (request !== uploadRequest) return;
    documentParts = data.parts;
    partSelect.replaceChildren(...documentParts.map((_, index) => {
      const option = element('option', 'Part ' + (index + 1) + ' of ' + documentParts.length);
      option.value = index;
      return option;
    }));
    byId('document-parts').hidden = documentParts.length < 2;
    sourceInput.value = documentParts[0];
    byId('upload-status').textContent = 'Loaded ' + file.name + '. ' +
      (documentParts.length === 1 ? 'Start a lesson to simplify it.' : 'Choose a part to study and start a lesson.');
  } catch (error) {
    if (request === uploadRequest) byId('upload-status').textContent = error.message || 'Could not read this file.';
  } finally {
    if (request === uploadRequest) uploadRequest = undefined;
  }
});

partSelect.addEventListener('change', () => {
  sourceInput.value = documentParts[Number(partSelect.value)] ?? '';
});

let lessonRequest;

async function readLesson(response, onProgress, onPreview) {
  if (!response.headers.get('content-type')?.includes('application/x-ndjson')) {
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not load the lesson.');
    return result;
  }

  let buffer = '';
  for await (const chunk of response.body.pipeThrough(new TextDecoderStream())) {
    buffer += chunk;
    let lineEnd;
    while ((lineEnd = buffer.indexOf('\n')) >= 0) {
      const event = JSON.parse(buffer.slice(0, lineEnd));
      buffer = buffer.slice(lineEnd + 1);
      if (event.error) throw new Error(event.error);
      if (event.lesson) return event.lesson;
      if (event.phase) onProgress(event.phase);
      if (event.preview) onPreview(event.preview);
    }
  }
  throw new Error('The tutor connection closed before the lesson was ready. Please try again.');
}

byId('cancel-lesson').addEventListener('click', () => {
  lessonRequest?.abort('cancelled');
});

async function startLesson(input) {
  lessonRequest?.abort('replaced');
  const request = new AbortController();
  lessonRequest = request;
  const timeout = setTimeout(() => request.abort('timeout'), 250000);
  const started = Date.now();
  const previewPanel = byId('lesson-preview');
  previewPanel.hidden = true;
  previewPanel.replaceChildren();
  byId('lesson-elapsed').textContent = '0s elapsed';
  const timer = setInterval(() => {
    const seconds = Math.floor((Date.now() - started) / 1000);
    byId('lesson-elapsed').textContent = seconds + 's elapsed';
  }, 1000);
  startButton.disabled = true;
  byId('lesson-wait').hidden = false;
  byId('start-label').textContent = 'Preparing lesson…';
  setStatus('Connecting to the tutor…');

  try {
    const response = await fetch('/api/lesson', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
      body: JSON.stringify(input),
      signal: request.signal
    });
    const data = await readLesson(response, phase => {
      if (request !== lessonRequest) return;
      if (phase === 'queued') setStatus('The tutor is finishing another request. Your lesson is queued.');
      if (phase === 'generating') setStatus('Writing your explanation, examples, and practice questions…');
    }, preview => {
      if (request !== lessonRequest) return;
      previewPanel.replaceChildren(element('h2', preview.title), element('p', preview.explanation, 'lesson-intro'),
        element('p', 'మిగిలిన ఉదాహరణలు, అభ్యాస ప్రశ్నలు సిద్ధమవుతున్నాయి…', 'notice'));
      previewPanel.hidden = false;
      setStatus('The opening explanation is ready. The tutor is writing the rest.');
    });
    if (request !== lessonRequest) return;
    setStatus(data.clarification || '');
    if (data.clarification) byId('topic').focus();
    else renderLesson(data);
  } catch (error) {
    if (request === lessonRequest) {
      if (request.signal.reason === 'cancelled') setStatus('Lesson cancelled. You can try another topic.');
      else if (request.signal.aborted) setStatus('This lesson took too long. Try again or open a sample.');
      else if (error instanceof TypeError || error instanceof SyntaxError) setStatus('Recall could not reach the lesson service. Please try again.');
      else setStatus(error.message || 'Could not load the lesson.');
    }
  } finally {
    clearTimeout(timeout);
    clearInterval(timer);
    if (request === lessonRequest) {
      lessonRequest = null;
      startButton.disabled = false;
      byId('lesson-wait').hidden = true;
      previewPanel.hidden = true;
      byId('start-label').textContent = 'Start lesson';
    }
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (lessonRequest) return;
  if (uploadRequest) {
    setStatus('Wait for the document to finish loading.');
    return;
  }
  const input = Object.fromEntries(new FormData(form));
  input.topic = input.topic.trim();
  if (!input.topic && !input.source.trim()) {
    setStatus('Enter a topic or add a document to begin.');
    byId('topic').focus();
    return;
  }
  if (!input.topic) input.topic = 'Simplify the uploaded source';
  startLesson({ topic: input.topic, level: input.level, source: input.source, language: input.language });
});

for (const sample of document.querySelectorAll('.samples button')) {
  sample.addEventListener('click', () => {
    const input = { topic: sample.textContent, level: 'Beginner', source: '', language: byId('language').value };
    byId('topic').value = input.topic;
    byId('level').value = input.level;
    byId('source').value = input.source;
    startLesson(input);
  });
}

fetch('/api/status').then(response => response.json()).then(({ customLessons }) => {
  if (!customLessons) {
    byId('availability').textContent = 'Sample lessons are ready. Custom topics require an AI connection.';
    byId('availability').hidden = false;
  }
}).catch(() => {});

window.addEventListener('hashchange', route);
window.addEventListener('focus', renderReviews);
renderReviews();
route();
