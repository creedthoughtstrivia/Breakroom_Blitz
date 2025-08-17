/*
 * Explore page script for Break Room Blitz.
 *
 * This module populates a map of rooms from the Scranton branch of
 * Dunder Mifflin.  Clicking on a tile reveals details and trivia
 * about that room.  The page also hides a fun Easter egg when the
 * user double‑clicks anywhere.
 */

(function(){
  'use strict';
  const roomList = document.getElementById('roomList');
  const detail = document.getElementById('roomDetail');
  const detailTitle = document.getElementById('roomDetailTitle');
  const detailDesc = document.getElementById('roomDetailDesc');
  const detailTrivia = document.getElementById('roomDetailTrivia');
  const closeBtn = document.getElementById('closeDetail');

  // Data describing rooms within the Scranton branch.  Each entry
  // contains a short description and a few trivia bullet points.  Feel
  // free to expand or edit these entries to add more depth.
  const rooms = [
    {
      id: 'breakroom',
      title: 'Break Room',
      desc: 'The casual hang‑out spot where employees heat up leftovers, chat and occasionally get pranked.',
      trivia: [
        'Kevin once famously dropped an entire pot of chilli here.',
        'Michael declared it “pretzel day” to appease the masses.',
        'Stanley does his crossword puzzles here during lunch.'
      ]
    },
    {
      id: 'conference',
      title: 'Conference Room',
      desc: 'Home to mandatory meetings, cringe‑worthy presentations and countless “That’s what she said” moments.',
      trivia: [
        'Michael burned his foot on a George Foreman grill before delivering a presentation here.',
        'Pam ran the world’s shortest art show in this room.',
        'Diversity Day and CPR training both took place here.'
      ]
    },
    {
      id: 'michael',
      title: "Michael's Office",
      desc: 'A sanctuary of self‑aggrandisement, Dundie awards and inspirational posters.',
      trivia: [
        'Michael recorded his “Threat Level Midnight” film here.',
        'World’s Best Boss mugs are stocked (purchased by Michael).',
        'He once staged a fake firing of Pam here as a joke.'
      ]
    },
    {
      id: 'warehouse',
      title: 'Warehouse',
      desc: 'Below the main office, the warehouse crew keeps the paper moving.  Occasional basketball games and forklift mishaps occur here.',
      trivia: [
        'Season 2’s “Basketball” episode pitted office vs. warehouse.',
        'The infamous water spill from the sprinkler system occurred here.',
        'Darryl finds it a safe haven from Michael’s antics.'
      ]
    },
    {
      id: 'annex',
      title: 'Annex',
      desc: 'A quieter area housing HR and accounting.  Often overlooked but full of secrets.',
      trivia: [
        'Toby’s HR desk is tucked away here.',
        'Angela keeps her many cats just down the hall.',
        'Kelly once trapped Ryan here to confront him.'
      ]
    },
    {
      id: 'parking',
      title: 'Parking Lot',
      desc: 'The scene of many showdowns, tailgates and heart‑to‑hearts among coworkers.',
      trivia: [
        'Jim confessed his feelings to Pam here in Season 2.',
        'Dwight launched a fire safety drill that caused chaos in the lot.',
        'Andy punched a hole in a wall and later serenaded Angela here.'
      ]
    }
  ];

  /** Show the details for a specific room. */
  function showDetail(id){
    const room = rooms.find(r => r.id === id);
    if (!room) return;
    detailTitle.textContent = room.title;
    detailDesc.textContent = room.desc;
    detailTrivia.innerHTML = '';
    room.trivia.forEach(item => {
      const li = document.createElement('li');
      li.textContent = item;
      detailTrivia.appendChild(li);
    });
    detail.classList.remove('hidden');
  }

  /** Initialise the map on DOM ready. */
  document.addEventListener('DOMContentLoaded', () => {
    rooms.forEach(r => {
      const tile = document.createElement('div');
      tile.className = 'room-tile';
      tile.textContent = r.title;
      tile.onclick = () => showDetail(r.id);
      roomList.appendChild(tile);
    });
    // Double‑click Easter egg
    document.body.addEventListener('dblclick', () => {
      alert('You found an Easter egg! Bears. Beets. Battlestar Galactica.');
    });
    // Close detail panel
    closeBtn.addEventListener('click', () => {
      detail.classList.add('hidden');
    });
  });
})();