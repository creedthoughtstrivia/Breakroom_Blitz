/*
 * Admin panel logic for Break Room Blitz.
 *
 * Presents a simple login form protected by a passcode defined in
 * config.js (APP.OWNER_PASSCODE).  Once authenticated, the admin can
 * toggle which question packs are enabled and reset solo scores.
 */

(function(){
  'use strict';
  const codeInput = document.getElementById('adminCode');
  const loginBtn = document.getElementById('btnAdminLogin');
  const errorEl = document.getElementById('adminError');
  const loginCard = document.getElementById('loginCard');
  const adminPanel = document.getElementById('adminPanel');
  const packList = document.getElementById('packList');
  const savePacksBtn = document.getElementById('btnSavePacks');
  const resetScoresBtn = document.getElementById('btnResetScores');

  /** Authenticate using the OWNER_PASSCODE from config.js. */
  function login(){
    const code = (codeInput.value || '').trim();
    if (code === APP.OWNER_PASSCODE) {
      errorEl.textContent = '';
      loginCard.classList.add('hidden');
      adminPanel.classList.remove('hidden');
      renderPacks();
    } else {
      errorEl.textContent = 'Invalid passcode.';
    }
  }

  /** Render the list of packs with checkboxes to enable/disable. */
  function renderPacks(){
    packList.innerHTML = '';
    let disabled = [];
    try {
      disabled = JSON.parse(localStorage.getItem('ct_disabled_packs') || '[]');
    } catch {
      disabled = [];
    }
    (window.PACKS || []).forEach(p => {
      const div = document.createElement('div');
      div.style.marginBottom = '6px';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.id = p.packId;
      cb.checked = !disabled.includes(p.packId);
      const label = document.createElement('label');
      label.setAttribute('for', p.packId);
      label.textContent = `${p.title}`;
      div.appendChild(cb);
      div.appendChild(label);
      packList.appendChild(div);
    });
  }

  /** Persist disabled packs based on checkbox state. */
  function savePacks(){
    const disabled = [];
    (window.PACKS || []).forEach(p => {
      const cb = document.getElementById(p.packId);
      if (cb && !cb.checked) disabled.push(p.packId);
    });
    localStorage.setItem('ct_disabled_packs', JSON.stringify(disabled));
    alert('Pack settings saved.  Changes will take effect on next page load.');
  }

  /** Clear the solo score history. */
  function resetScores(){
    if (confirm('Are you sure you want to delete all solo scores?')) {
      localStorage.removeItem('ct_solo_scores');
      alert('Solo scores have been reset.');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    loginBtn.addEventListener('click', login);
    savePacksBtn.addEventListener('click', savePacks);
    resetScoresBtn.addEventListener('click', resetScores);
  });
})();