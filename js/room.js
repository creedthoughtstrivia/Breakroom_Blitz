/*
 * Player side logic for live matches in Break Room Blitz.
 *
 * When a player joins a match, the host script will have opened
 * this page in a new tab with query parameters specifying the
 * match ID (mid), the player's unique id (pid) and their
 * display name.  This script connects to the host via a
 * BroadcastChannel and updates the UI in real time as questions
 * are opened, closed and the match ends.  Players submit their
 * answers locally and the host calculates scores based on
 * correctness and speed.
 */

(function(){
  'use strict';

  // Helper for selecting elements
  const $ = (sel) => document.querySelector(sel);

  // Parse query parameters
  const params = new URLSearchParams(window.location.search);
  const matchId = params.get('mid');
  const playerId = params.get('pid');
  const playerName = decodeURIComponent(params.get('name') || 'Player');

  // Validate required params
  if (!matchId || !playerId) {
    alert('Missing match information. Please join the match again from the live lobby.');
    window.location.href = 'live.html';
  }

  // Elements
  const roomMessage = $('#roomMessage');
  const playerListEl = $('#playerList');
  const questionCard = $('#questionCard');
  const qPromptEl = $('#qPrompt');
  const qAnswersEl = $('#qAnswers');
  const qTimerEl = $('#qTimer');
  const scoreCard = $('#scoreCard');
  const scoreListEl = $('#scoreList');
  const stateNoteEl = $('#matchStateNote');

  // Broadcast channel for this match
  const channel = new BroadcastChannel(`ct_match_${matchId}`);
  let match = null;
  let answered = false;
  let startMs = 0;

  // Notify the host that we joined
  channel.postMessage({ type:'join', player: { id: playerId, name: playerName } });

  // Handle incoming match state updates
  channel.onmessage = (ev) => {
    const msg = ev.data;
    if (msg.type === 'state') {
      match = msg.match;
      updateUI();
    }
  };

  /**
   * Render the current state for the player.  Depending on the match
   * state we show either a waiting lobby, the active question with
   * answer buttons or the scoreboard once a question is closed or
   * the match has ended.
   */
  function updateUI(){
    if (!match) return;
    // Update list of players in lobby/info card
    const players = Object.values(match.players || {});
    playerListEl.textContent = players.map(p => p.name).join(', ') || 'None';
    // Determine state
    switch (match.state) {
      case 'lobby':
        roomMessage.textContent = 'Waiting for host to start the match…';
        questionCard.classList.add('hidden');
        scoreCard.classList.add('hidden');
        break;
      case 'open': {
        // Show active question
        const q = match.questions[match.qIndex];
        if (!q) return;
        qPromptEl.textContent = q.prompt;
        qAnswersEl.innerHTML = '';
        // Build answer buttons
        q.answers.forEach((ans, idx) => {
          const btn = document.createElement('div');
          btn.className = 'answer';
          btn.textContent = ans;
          btn.onclick = () => {
            // ignore if already answered
            if (answered) return;
            answered = true;
            const ms = Date.now() - startMs;
            const correct = idx === q.correctIndex;
            // mark selected and correct answer
            const children = Array.from(qAnswersEl.children);
            children.forEach((el, i) => {
              el.style.pointerEvents = 'none';
              if (i === q.correctIndex) el.classList.add('correct');
            });
            if (!correct) btn.classList.add('wrong');
            else btn.classList.add('correct');
            // Send answer to host
            channel.postMessage({ type:'answer', playerId, qIndex: match.qIndex, correct, ms });
            // Inform player
            stateNoteEl.textContent = 'Answer submitted. Waiting for host…';
          };
          qAnswersEl.appendChild(btn);
        });
        answered = false;
        startMs = Date.now();
        questionCard.classList.remove('hidden');
        scoreCard.classList.add('hidden');
        roomMessage.textContent = '';
        break;
      }
      case 'closed':
        // Show interim scoreboard and note that host will move on
        renderScores();
        stateNoteEl.textContent = 'Round completed. Awaiting next question…';
        questionCard.classList.add('hidden');
        scoreCard.classList.remove('hidden');
        break;
      case 'ended':
        // Show final scoreboard
        renderScores();
        stateNoteEl.textContent = 'Match ended. Thanks for playing!';
        questionCard.classList.add('hidden');
        scoreCard.classList.remove('hidden');
        break;
      default:
        roomMessage.textContent = 'Waiting for host…';
        questionCard.classList.add('hidden');
        scoreCard.classList.add('hidden');
        break;
    }
  }

  /** Render the leaderboard within the match for players. */
  function renderScores(){
    if (!match) return;
    const arr = Object.entries(match.players || {}).map(([id, p]) => ({ id, ...p }));
    arr.sort((a,b) => b.score - a.score);
    scoreListEl.innerHTML = arr.map(p => `<span>${escapeHtml(p.name)} — ${p.score}</span>`).join('');
  }

  /** Escape HTML to prevent injection in player names. */
  function escapeHtml(str){
    return (str || '').replace(/[&<>\'\"]/g, function(c){
      switch(c) {
        case '&': return '&amp;';
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '"': return '&quot;';
        case "'": return '&#39;';
        default: return c;
      }
    });
  }
})();