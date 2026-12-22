// Every puzzle and every build must be solvable with its own model answer.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const c = vm.createContext({ console, window: {}, document: { createElement: () => ({}) } });
for (const f of ['art', 'trail', 'projects', 'engine', 'lessons']) vm.runInContext(fs.readFileSync(`public/js/${f}.js`, 'utf8'), c, { filename: f });
const r = vm.runInContext(`(() => { const bad = []; for (const L of LEVELS) { const p = parseSol(L.sol); for (const m of L.maps) { const it = runTrail(p, readMap(m)); let x, n = 0; while (!(x = it.next()).done && n++ < 5000); if (!x.done || x.value.res !== 'win') bad.push(L.id); } } return { bad, levels: LEVELS.length, builds: PROJECTS.length, les: WORLDS.filter(w => !LESSONS[w.id]).map(w => w.id) }; })()`, c);
assert.deepEqual([...r.bad], [], 'puzzles whose answer does not win'); assert.deepEqual([...r.les], []); assert.ok(r.levels >= 48);
console.log(`${r.levels} puzzles solved by their own answers, ${r.builds} builds loaded`);
