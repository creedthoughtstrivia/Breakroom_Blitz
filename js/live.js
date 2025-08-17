/*
 * Live host and match logic for Break Room Blitz.
 *
 * This implementation uses the browser BroadcastChannel API to
 * synchronise match state between the host tab and any number of
 * player tabs.  Everything is stored locally via localStorage so
 * matches persist as long as the browser remains open.  There is
 * deliberately no backend dependency, making the game usable
 * offline or on simple static hosts.
 */

(function(){
  'use strict';

  // Utility to select elements
  const $ = (sel) => document.querySelector(sel);

  // DOM elements
  let codeInput, pinInput, setSelect, countInput, timeInput, createBtn;
  let joinNameInput, joinCodeInput, joinBtn;
  let hostControls, playerCountEl, qIndexEl, stateEl, lbEl;
  let btnOpen, btnClose, btnNext, btnEnd;

  // Match state
  let match = null;
  let channel = null;

  /** Key used to look up a match ID by its code. */
  const codeKey = (code) => `ct_matchcode_${code.toUpperCase()}`;

  /** Persist the current match to localStorage. */
  function saveMatch(){
    if (!match) return;
    localStorage.setItem(`ct_match_${match.id}`, JSON.stringify(match));
  }

  /** Send the current match state to all listeners. */
  function broadcastState(){
    if (channel && match) {
      channel.postMessage({ type:'state', match });
    }
  }

  /** Load and normalise questions for the selected pack. */
  async function loadQuestions(packId, count){
    const set = APP.QUESTION_SETS.find(s => s.id === packId);
    if (!set) return [];
    const resp = await fetch(set.path);
    const data = await resp.json();
    let qs = Array.isArray(data.questions) ? data.questions : Array.isArray(data) ? data : [];
    qs = qs.map(q => {
      // normalise
      const n = { ...q };
      if (!n.prompt) n.prompt = q.text || q.question || '';
      if (!n.answers) n.answers = q.choices || q.options || [];
      if (n.correctIndex === undefined && q.answerIndex !== undefined) n.correctIndex = q.answerIndex;
      return n;
    });
    // shuffle questions
    if (APP.DEFAULTS.SHUFFLE_Q) {
      for (let i = qs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [qs[i], qs[j]] = [qs[j], qs[i]];
      }
    }
    // limit and shuffle answers
    return qs.slice(0, count).map(q => {
      let answers = q.answers.slice();
      let correctIdx = q.correctIndex;
      if (APP.DEFAULTS.SHUFFLE_A && answers.length > 1) {
        const map = answers.map((a,i) => ({ a, i }));
        for (let i = map.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [map[i], map[j]] = [map[j], map[i]];
        }
        answers = map.map(x => x.a);
        correctIdx = map.findIndex(x => x.i === q.correctIndex);
      }
      return {
        id: q.id,
        prompt: q.prompt,
        answers,
        correctIndex: correctIdx
      };
    });
  }

  /** Handle incoming messages on the BroadcastChannel. */
  function onMessage(ev){
    const msg = ev.data;
    if (!match) return;
    switch (msg.type) {
      case 'join': {
        const { id, name } = msg.player;
        if (!match.players[id]) {
          match.players[id] = { name, score: 0, answered: false, firsts: 0 };
          saveMatch();
          broadcastState();
          updateUI();
        }
        break;
      }
      case 'answer': {
        const { playerId, qIndex, correct, ms } = msg;
        if (match.state !== 'open' || qIndex !== match.qIndex) break;
        if (!match.answers) match.answers = {};
        if (!match.answers[qIndex]) match.answers[qIndex] = {};
        // ignore duplicate submissions
        if (match.answers[qIndex][playerId]) break;
        match.answers[qIndex][playerId] = { correct, ms };
        // update player's answered flag
        const p = match.players[playerId];
        if (p) {
          p.answered = true;
        }
        // first correct bonus
        if (correct && (!match.firstCorrect || match.firstCorrect.qIndex !== qIndex)) {
          match.firstCorrect = { qIndex, playerId };
        }
        saveMatch();
        break;
      }
    }
  }

  /** Create a new match when host clicks create. */
  async function createMatch(){
    const code = (codeInput.value || 'CREED8').toUpperCase();
    const pin  = (pinInput.value || '000000').trim();
    const packId = setSelect.value || APP.QUESTION_SETS[0].id;
    const count = Math.max(5, Math.min(50, parseInt(countInput.value || '12', 10)));
    const timePerQ = Math.max(5, Math.min(120, parseInt(timeInput.value || '25', 10)));
    const qs = await loadQuestions(packId, count);
    // generate unique match id
    const id = Date.now().toString(36);
    match = {
      id,
      code,
      pin,
      state: 'lobby',
      qIndex: -1,
      questionStartAt: null,
      firstCorrect: null,
      players: {},
      answers: {},
      questions: qs,
      config: {
        base: APP.DEFAULTS.BASE_CORRECT,
        speedMax: APP.DEFAULTS.SPEED_MAX,
        first: APP.DEFAULTS.FIRST_CORRECT,
        timePerQ
      }
    };
    // index by code for lookup
    localStorage.setItem(codeKey(code), id);
    saveMatch();
    // open broadcast channel
    channel = new BroadcastChannel(`ct_match_${id}`);
    channel.onmessage = onMessage;
    // announce initial state
    broadcastState();
    // show host controls
    hostControls.classList.remove('hidden');
    updateUI();
  }

  /** Player joins a match by code.  Opens a new tab with room.html. */
  function joinMatch(){
    const code = (joinCodeInput.value || '').toUpperCase();
    const name = (joinNameInput.value || '').trim() || 'Player';
    const matchId = localStorage.getItem(codeKey(code));
    if (!matchId) {
      alert('Match code not found.');
      return;
    }
    // generate player id
    const pid = Math.random().toString(36).slice(2, 10);
    // open room tab
    const url = `room.html?mid=${encodeURIComponent(matchId)}&pid=${encodeURIComponent(pid)}&name=${encodeURIComponent(name)}`;
    window.open(url, '_blank');
  }

  /** Open current question. */
  function openQuestion(){
    if (!match) return;
    match.state = 'open';
    match.qIndex++;
    match.questionStartAt = Date.now();
    match.firstCorrect = null;
    // reset answered flags
    Object.values(match.players).forEach(p => p.answered = false);
    saveMatch();
    broadcastState();
    updateUI();
  }

  /** Close current question and calculate scores. */
  function closeQuestion(){
    if (!match) return;
    match.state = 'closed';
    const qIdx = match.qIndex;
    const answers = match.answers[qIdx] || {};
    const timeStart = match.questionStartAt || 0;
    Object.entries(match.players).forEach(([pid, p]) => {
      const ans = answers[pid];
      const correct = ans ? ans.correct : false;
      const ms = ans ? ans.ms : 999999;
      const ratio = Math.max(0, Math.min(1, (match.config.timePerQ * 1000 - ms) / (match.config.timePerQ * 1000)));
      const speedPts = correct ? Math.round(match.config.speedMax * ratio) : 0;
      const basePts = correct ? match.config.base : 0;
      const firstBonus = (match.firstCorrect && match.firstCorrect.playerId === pid) ? match.config.first : 0;
      p.score = (p.score || 0) + basePts + speedPts + firstBonus;
    });
    saveMatch();
    broadcastState();
    updateUI();
  }

  /** Advance to next question without opening; resets firstCorrect. */
  function nextQuestion(){
    if (!match) return;
    match.state = 'closed';
    match.firstCorrect = null;
    match.questionStartAt = null;
    saveMatch();
    broadcastState();
    updateUI();
  }

  /** End the match. */
  function endMatch(){
    if (!match) return;
    match.state = 'ended';
    saveMatch();
    broadcastState();
    updateUI();
  }

  /** Update the host UI elements based on current match. */
  function updateUI(){
    if (!match) return;
    playerCountEl.textContent = Object.keys(match.players).length;
    qIndexEl.textContent = match.qIndex;
    stateEl.textContent = match.state;
    // update leaderboard
    const arr = Object.entries(match.players).map(([id, p]) => ({ id, ...p }));
    arr.sort((a,b) => b.score - a.score);
    lbEl.innerHTML = arr.map(p => ` ${escapeHtml(p.name)} — ${p.score}${p.firsts ? ` • ${p.firsts}★` : ''} `).join('') || 'No players yet.';
    // button states
    btnOpen.disabled = !(match.state === 'lobby' || match.state === 'closed') || match.qIndex >= match.questions.length - 1;
    btnClose.disabled = !(match.state === 'open');
    btnNext.disabled = !(match.state === 'closed' && match.qIndex < match.questions.length - 1);
    btnEnd.disabled = (match.state === 'ended');
  }

  /** Escape HTML entities */
  function escapeHtml(str){
    return (str || '').replace(/[&<>'"]/g, c => ({'&':'&','<':'<','>':'>','"':'"','\'':'\''}[c]));
  }

  /** Initialise page elements and events. */
  function init(){
    codeInput = $('#matchCode');
    pinInput  = $('#hostPin');
    setSelect = $('#setLive');
    countInput= $('#countLive');
    timeInput = $('#timePerQ');
    createBtn = $('#btnCreateMatch');
    joinNameInput = $('#nameLive');
    joinCodeInput = $('#codeLive');
    joinBtn    = $('#btnJoinLive');
    hostControls = $('#hostControls');
    playerCountEl = $('#playerCount');
    qIndexEl  = $('#qIdx');
    stateEl   = $('#stateLive');
    lbEl      = $('#lbLive');
    btnOpen   = $('#btnOpenQ');
    btnClose  = $('#btnCloseQ');
    btnNext   = $('#btnNextQ');
    btnEnd    = $('#btnEndQ');
    // populate select
    APP.QUESTION_SETS.forEach(s => {
      const o = document.createElement('option');
      o.value = s.id;
      o.textContent = s.title;
      setSelect.appendChild(o);
    });
    // event listeners
    createBtn.addEventListener('click', createMatch);
    joinBtn.addEventListener('click', joinMatch);
    btnOpen.addEventListener('click', openQuestion);
    btnClose.addEventListener('click', closeQuestion);
    btnNext.addEventListener('click', nextQuestion);
    btnEnd.addEventListener('click', endMatch);
  }

  document.addEventListener('DOMContentLoaded', init);
})();