/*
 * Solo leaderboard page script.
 *
 * Reads the list of solo scores from localStorage, sorts them and
 * displays the top entries.  Provides a button to clear all
 * scores.  Dates are shown in the user's locale format.
 */

(function(){
  'use strict';
  const board = document.getElementById('soloBoard');
  const clearBtn = document.getElementById('btnClearScores');

  /** Render the leaderboard from localStorage. */
  function render(){
    let scores = [];
    try {
      scores = JSON.parse(localStorage.getItem('ct_solo_scores') || '[]');
    } catch {
      scores = [];
    }
    // sort by score desc then time asc
    scores.sort((a,b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.durationMs - b.durationMs;
    });
    scores = scores.slice(0, 50);
    board.innerHTML = '';
    if (scores.length === 0) {
      board.textContent = 'No scores recorded yet.';
      return;
    }
    // build table
    const table = document.createElement('table');
    table.style.width = '100%';
    table.style.borderCollapse = 'collapse';
    // header row
    const header = document.createElement('tr');
    ['Rank','Name','Score','Time (s)','Date'].forEach(h => {
      const th = document.createElement('th');
      th.textContent = h;
      th.style.textAlign = 'left';
      th.style.padding = '4px 8px';
      th.style.borderBottom = '1px solid rgba(255,255,255,0.2)';
      header.appendChild(th);
    });
    table.appendChild(header);
    scores.forEach((s,i) => {
      const tr = document.createElement('tr');
      tr.style.background = i % 2 ? 'rgba(255,255,255,0.05)' : 'transparent';
      const cols = [ (i+1).toString(), s.name, s.score.toString(), Math.round(s.durationMs/1000).toString(), new Date(s.at).toLocaleDateString() ];
      cols.forEach(text => {
        const td = document.createElement('td');
        td.textContent = text;
        td.style.padding = '4px 8px';
        tr.appendChild(td);
      });
      table.appendChild(tr);
    });
    board.appendChild(table);
  }

  /** Prompt and clear all scores from storage. */
  function clearScores(){
    if (confirm('Are you sure you want to clear all solo scores?')) {
      localStorage.removeItem('ct_solo_scores');
      render();
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    render();
    if (clearBtn) clearBtn.addEventListener('click', clearScores);
  });
})();