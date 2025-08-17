/*
 * Register available question packs for Break Room Blitz.
 *
 * Each descriptor includes a unique `packId`, a human friendly title
 * and a `path` that points to a JSON file containing the questions
 * for that pack.  The JSON files live in the original repository and
 * are fetched at runtime from raw.githubusercontent.com.  Using raw
 * GitHub URLs avoids the need to bundle thousands of lines of
 * questions in this codebase.  You can host your own JSON files and
 * update the paths below accordingly.
 */

const PACKS = [
  {
    packId: 'mega-mixed-500',
    title: 'Mega Mixed Pack (500 Questions)',
    path: 'https://raw.githubusercontent.com/creedthoughtstrivia/BreakroomBlitz/main/questions/mega-pack-500.json',
    enabled: true
  },
  {
    packId: 'pack-core-01',
    title: 'Core Pack 01',
    path: 'https://raw.githubusercontent.com/creedthoughtstrivia/BreakroomBlitz/main/packs/pack-core-01.json',
    enabled: true
  },
  {
    packId: 'creed-basics-001',
    title: 'Creed Basics Vol. 1',
    path: 'https://raw.githubusercontent.com/creedthoughtstrivia/BreakroomBlitz/main/questions/creed-basics-001.json',
    enabled: true
  },
  {
    packId: 'creed-pack-001A',
    title: 'Creed Pack 001A',
    path: 'https://raw.githubusercontent.com/creedthoughtstrivia/BreakroomBlitz/main/questions/creed-pack-001A.json',
    enabled: true
  }
];

// Expose globally so config.js can build the QUESTION_SETS list.
window.PACKS = PACKS;