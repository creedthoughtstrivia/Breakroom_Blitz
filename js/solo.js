/*
 * Solo play logic for Break Room Blitz.
 *
 * This module loads a selected question pack, normalises the question
 * schema, shuffles questions/answers if configured and walks the
 * player through a series of multiple choice questions.  Results are
 * stored in localStorage and summarised on screen at the end.  No
 * external dependencies are required.
 */

(function(){
  'use strict';

  // Helper aliases to cut down on typing
  const $ = (sel) => document.querySelector(sel);

  // Elements
  let nameInput, countInput, setSelect, startBtn;
  let configCard, quizCard, resultCard;
  let qBox, quizMeta, btnNext, timerSpan;
  let resultSummary, leaderboardDiv, copyBtn;

  // State
  let state = {
    pack: null,
    questions: [],
    order: [],
    qIndex: -1,
    correct: 0,
    startMs: 0,
    name: 'Player'
  };

  /** Normalise a raw question object into a consistent schema.  The
   *  original packs use different keys such as `text`, `choices`
   *  or `answerIndex`.  This function ensures every question has a
   *  `prompt`, `answers` and `correctIndex` property.  Extra fields are
   *  preserved as‑is.
   */
  function normaliseQuestion(q){
    const n = { ...q };
    if (!n.prompt) n.prompt = q.text || q.question || '';
    if (!n.answers) n.answers = q.choices || q.options || [];
    if (n.correctIndex === undefined && q.answerIndex !== undefined) {
      n.correctIndex = q.answerIndex;
    }
    // Some packs include `timeLimitSeconds` – convert to our field
    if (!n.timeLimitSec && n.timeLimitSeconds) n.timeLimitSec = n.timeLimitSeconds;
    // Default values
    if (!n.type) n.type = 'single';
    return n;
  }

  /** Shuffle an array in place using the Fisher–Yates algorithm. */
  function shuffle(arr){
    for (let i = arr.length - 1; i > 0; i--){
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /** Render the current question. */
  function renderQuestion(){
    const q = state.order[state.qIndex];
    if (!q) return;
    quizMeta.textContent = `Question ${state.qIndex + 1} / ${state.order.length}`;
    qBox.innerHTML = '';
    const promptEl = document.createElement('h3');
    promptEl.textContent = q.prompt;
    qBox.appendChild(promptEl);
    q.answers.forEach((ans, idx) => {
      const btn = document.createElement('div');
      btn.className = 'answer';
      btn.textContent = ans;
      btn.onclick = () => {
        // disable all choices
        [...qBox.querySelectorAll('.answer')].forEach(el => {
          el.style.pointerEvents = 'none';
        });
        // evaluate
        if (idx === q.correctIndex) {
          state.correct++;
          btn.classList.add('correct');
        } else {
          btn.classList.add('wrong');
          // highlight correct
          const corrBtn = qBox.querySelectorAll('.answer')[q.correctIndex];
          if (corrBtn) corrBtn.classList.add('correct');
        }
        btnNext.disabled = false;
        btnNext.classList.remove('hidden');
      };
      qBox.appendChild(btn);
    });
    // Hide next button until answered
    btnNext.disabled = true;
    btnNext.classList.add('hidden');
  }

  /** Advance to the next question or finish the quiz. */
  function next(){
    state.qIndex++;
    if (state.qIndex >= state.order.length) return finish();
    renderQuestion();
  }

  /** Finish the quiz and show results. */
  function finish(){
    quizCard.classList.add('hidden');
    resultCard.classList.remove('hidden');
    const secs = Math.round((Date.now() - state.startMs) / 1000);
    resultSummary.textContent = `${state.name}, you scored ${state.correct}/${state.order.length} in ${secs}s.`;
    // Persist to local leaderboard
    try {
      const list = JSON.parse(localStorage.getItem('ct_solo_scores') || '[]');
      list.push({ name: state.name, score: state.correct, durationMs: secs * 1000, at: Date.now() });
      localStorage.setItem('ct_solo_scores', JSON.stringify(list));
    } catch (e) {}
    renderLeaderboard();
  }

  /** Render the top scores from localStorage. */
  function renderLeaderboard(){
    leaderboardDiv.innerHTML = '';
    let scores = [];
    try {
      scores = JSON.parse(localStorage.getItem('ct_solo_scores') || '[]');
    } catch (e) {}
    scores.sort((a,b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.durationMs - b.durationMs;
    });
    scores = scores.slice(0, 10);
    if (scores.length === 0) {
      leaderboardDiv.textContent = 'No scores yet.';
      return;
    }
    const ol = document.createElement('ol');
    scores.forEach(entry => {
      const li = document.createElement('li');
      li.textContent = `${entry.name}: ${entry.score} pts`;
      ol.appendChild(li);
    });
    leaderboardDiv.appendChild(ol);
  }

  /** Copy results summary to clipboard. */
  function copySummary(){
    const text = resultSummary.textContent;
    navigator.clipboard.writeText(text).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Summary'; }, 2000);
    });
  }

  /** Start a new quiz.  Fetch the pack, normalise and shuffle. */
  async function startQuiz(){
    // Reset state
    state.qIndex = -1;
    state.correct = 0;
    // Determine pack and fetch questions
    const setId = setSelect.value || APP.QUESTION_SETS[0]?.id;
    const set = APP.QUESTION_SETS.find(s => s.id === setId);
    if (!set) {
      alert('No question sets available.');
      return;
    }
    state.name = (nameInput.value || '').trim() || 'Player';
    const count = Math.max(1, Math.min(100, parseInt(countInput.value || '12', 10)));
    try {
      const resp = await fetch(set.path);
      const data = await resp.json();
      let qs = Array.isArray(data.questions) ? data.questions : Array.isArray(data) ? data : [];
      qs = qs.map(normaliseQuestion);
      if (APP.DEFAULTS.SHUFFLE_Q) qs = shuffle(qs);
      // Prepare order and shuffle answers per question if configured
      state.order = qs.slice(0, count).map(q => {
        let answers = q.answers.slice();
        let correctIdx = q.correctIndex;
        if (APP.DEFAULTS.SHUFFLE_A && answers.length > 1) {
          // Shuffle and track new index
          const map = answers.map((a,i) => ({ a, i }));
          shuffle(map);
          answers = map.map(x => x.a);
          correctIdx = map.findIndex(x => x.i === q.correctIndex);
        }
        return {
          id: q.id,
          prompt: q.prompt,
          answers,
          correctIndex: correctIdx,
          explanation: q.explanation || null
        };
      });
    } catch (e) {
      console.error('Failed to load pack', e);
      alert('Failed to load questions. Please try again later.');
      return;
    }
    // Hide config and show quiz
    configCard.classList.add('hidden');
    quizCard.classList.remove('hidden');
    state.startMs = Date.now();
    next();
  }

  /** Initialise the UI after DOM content has loaded. */
  function init(){
    // Bind elements
    nameInput = $('#nameSolo');
    countInput = $('#countSolo');
    setSelect  = $('#setSolo');
    startBtn   = $('#btnStartSolo');
    configCard = $('#configCard');
    quizCard   = $('#quizCard');
    resultCard = $('#resultCard');
    qBox       = $('#questionBox');
    quizMeta   = $('#quizMeta');
    btnNext    = $('#btnNext');
    resultSummary = $('#resultSummary');
    leaderboardDiv= $('#soloLeaderboard');
    copyBtn    = $('#btnCopySummary');

    // Populate question set select; hide if only one pack
    if (APP.QUESTION_SETS.length <= 1) {
      if (setSelect && setSelect.parentElement) setSelect.parentElement.style.display = 'none';
    } else {
      APP.QUESTION_SETS.forEach(s => {
        const o = document.createElement('option');
        o.value = s.id;
        o.textContent = s.title;
        setSelect.appendChild(o);
      });
    }
    // Event handlers
    startBtn.addEventListener('click', startQuiz);
    btnNext.addEventListener('click', next);
    copyBtn.addEventListener('click', copySummary);

    // Preload leaderboard
    renderLeaderboard();
  }

  document.addEventListener('DOMContentLoaded', init);
})();