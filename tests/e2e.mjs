// A teacher, a class learner, a parent and somebody learning alone, each on their own device.
import assert from 'node:assert'; import { studio } from '../tools/session.mjs'; import { wait } from '../tools/browser.mjs';
const s = await studio(), step = m => console.log('ok  ' + m);
try {
  const T = await s.device('selma'); await T.go('teacher-login'); await T.see('Continue with Google'); assert.equal(await T.$('#dm'), null, 'nothing opens without Google'); await T.tap('#gg');
  await T.fill('#sch', 'Test School'); await T.tap('#f button'); await T.fill('#cn', 'Grade 4 A'); await T.fill('#cl', 'Tuli\nHilma'); await T.tap('#nc button'); await T.see('Login cards'); step('teacher signs in with Google and makes a class');
  await wait(1200); const { code, id, pin, fam } = await T.evaluate(() => { const code = Object.keys(S.classes)[0], id = Object.keys(S.learners).find(k => S.learners[k].name === 'Tuli'); return { code, id, pin: S.secrets[id].pin, fam: S.secrets[id].fam }; });
  const [K, P, A] = await Promise.all([s.device('school'), s.device('mum', 420, 860, true), s.device('festus')]);
  await Promise.all([
    (async () => { await K.go('kid-login'); await K.tap('#gg'); await K.fill('#code', code); await K.tap('#f button'); await K.tap('[data-i]', 'Tuli'); for (const i of [...pin].reverse()) await K.tap(`[data-p="${i}"]`); await K.see('Not those animals'); await wait(700); for (const i of pin) await K.tap(`[data-p="${i}"]`); await K.see('Tuli'); await K.waitForFunction(() => location.hash === '#map'); step('class learner: wrong animals refused, right animals open the arena'); })(),
    (async () => { await A.go('kid-login'); await A.tap('#gg'); await A.tap('#solo'); await A.waitForFunction(() => location.hash === '#map'); await A.see('Festus'); const o = await A.evaluate(() => [S.solo, kid().lim, klass().open]); assert.deepEqual(o, [true, 0, 8]); step('anyone can play alone with a Google account'); })(),
  ]);
  const solve = p => p.evaluate(() => { const L = LEVELS[0]; mark(L.id, 3, parseSol(L.sol)); });
  await Promise.all([solve(K), solve(A)]); await T.waitForFunction(id => Object.keys(S.learners[id].pr).length === 1, { timeout: 12000 }, id); step('the teacher sees solved work arrive');
  await P.go('parent-login'); await P.tap('#gg'); await P.fill('#fam', 'AAAA-BBBB-CCCC'); await P.tap('#f button'); await P.see('cannot find that family code'); await P.fill('#fam', fam); await P.tap('#f button'); await P.waitForFunction(() => location.hash === '#parent'); await P.see('Tuli'); step('parent opens one child with the family code');
  await P.evaluate(() => store.saveKid(S.kid, { ch: [{ from: 'Mum', msg: 'Well done!', st: 'oryx', at: Date.now() }] })); await K.waitForFunction(() => (kid().ch || []).length === 1, { timeout: 12000 }); step('a cheer reaches the learner');
  await A.reload({ waitUntil: 'load' }); await A.waitForFunction(() => S.role === 'learner' && Object.keys(kid().pr).length === 1, { timeout: 12000 }); step('work is still there after closing the page');
  await K.tap('#out'); await K.waitForFunction(() => !S.role && location.hash === '#home'); assert.ok(await K.evaluate(() => !!cloud.user())); await T.tap('#out'); await T.waitForFunction(() => !S.role && !cloud.user()); step('leaving: class device keeps Google, teacher is fully signed out');
  for (const h of ['map', 'class', 'parent', 'puzzle-w1-1']) { await T.go(h); await T.see('Continue with Google'); } step('no page opens without signing in');
  await A.evaluate(() => cloud.deleteAccount()); assert.equal(await A.evaluate(() => cloud.user()), null); await A.go('kid-login'); await A.tap('#gg'); await A.tap('#solo'); await A.waitForFunction(() => location.hash === '#map'); assert.equal(await A.evaluate(() => Object.keys(kid().pr).length), 0); step('delete my account removes everything');
  await A.go('puzzle-w1-1'); for (const h of ['trail', 'arena', 'studio', 'ways', 'things', 'build-a1', 'build-a5']) { await A.go(h); await wait(400); } step('every learner page opens');
  assert.deepEqual(s.errors, []); step('no errors in the console');
} catch (e) { console.log('FAILED', e.message, s.errors); process.exitCode = 1; } finally { await s.close(); }
