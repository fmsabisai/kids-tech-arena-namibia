// Who may read and write what, checked against firestore.rules in the emulator.
import fs from 'node:fs'; import { initializeTestEnvironment, assertSucceeds as yes, assertFails as no } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, updateDoc, deleteDoc, collection, query, where, getDocs, setLogLevel } from 'firebase/firestore'; setLogLevel('silent');
const env = await initializeTestEnvironment({ projectId: 'demo-rules', firestore: { host: '127.0.0.1', port: 8080, rules: fs.readFileSync('firestore.rules', 'utf8') } });
const as = (uid, p = 'google.com') => env.authenticatedContext(uid, { firebase: { sign_in_provider: p } }).firestore();
const T = as('teach'), X = as('other'), K = as('kid'), P = as('mum'), anon = as('ghost', 'anonymous'), pw = as('old', 'password'), out = env.unauthenticatedContext().firestore();
let n = 0; const t = async p => { await p; n++; };
await t(yes(setDoc(doc(T, 'teachers/teach'), { school: 'S' }))); await t(no(setDoc(doc(T, 'teachers/teach'), { school: 'S', admin: true }))); await t(no(getDoc(doc(X, 'teachers/teach'))));
await t(yes(setDoc(doc(T, 'classes/ABCDEF'), { name: 'G4', teacher: 'teach', roster: [] }))); await t(no(setDoc(doc(X, 'classes/ZZZZZZ'), { teacher: 'teach' })));
const kid = { name: 'Tuli', cls: 'ABCDEF', pr: {}, mins: {}, art: [], ch: [], lim: 40, teacher: 'teach' };
await t(yes(setDoc(doc(T, 'learners/L1'), kid))); await t(yes(setDoc(doc(T, 'secrets/L1'), { key: '1-2-3', fam: 'AAAA', teacher: 'teach' }))); await t(yes(setDoc(doc(T, 'families/AAAA'), { learner: 'L1', teacher: 'teach' })));
for (const d of [anon, pw, out]) { await t(no(getDoc(doc(d, 'classes/ABCDEF')))); await t(no(setDoc(doc(d, 'classes/QQQQQQ'), { teacher: 'ghost' }))); }
await t(yes(getDoc(doc(K, 'classes/ABCDEF')))); await t(no(getDocs(collection(K, 'classes')))); await t(no(getDoc(doc(K, 'learners/L1')))); await t(no(getDoc(doc(K, 'secrets/L1')))); await t(no(getDocs(collection(K, 'families'))));
const claim = (d, u, role, key) => setDoc(doc(d, `claims/${u}_L1`), { uid: u, learner: 'L1', role, key });
await t(no(claim(K, 'kid', 'learner', '3-2-1'))); await t(yes(claim(K, 'kid', 'learner', '1-2-3'))); await t(yes(getDoc(doc(K, 'learners/L1'))));
await t(yes(updateDoc(doc(K, 'learners/L1'), { 'pr.w1l1': { s: 3 } }))); await t(no(updateDoc(doc(K, 'learners/L1'), { lim: 0 }))); await t(no(updateDoc(doc(K, 'learners/L1'), { name: 'X' })));
await t(no(claim(P, 'mum', 'parent', '1-2-3'))); await t(yes(claim(P, 'mum', 'parent', 'AAAA'))); await t(yes(updateDoc(doc(P, 'learners/L1'), { lim: 30 }))); await t(no(updateDoc(doc(P, 'learners/L1'), { lim: 900 }))); await t(no(updateDoc(doc(P, 'learners/L1'), { pr: {} })));
await t(yes(getDocs(query(collection(T, 'learners'), where('teacher', '==', 'teach'))))); await t(no(getDocs(query(collection(X, 'learners'), where('teacher', '==', 'teach'))))); await t(no(updateDoc(doc(X, 'learners/L1'), { name: 'X' }))); await t(no(deleteDoc(doc(X, 'classes/ABCDEF'))));
await t(yes(setDoc(doc(T, 'secrets/L1'), { key: '4-5-6', fam: 'BBBB', teacher: 'teach' }))); await t(no(getDoc(doc(K, 'learners/L1')))); await t(no(getDoc(doc(P, 'learners/L1')))); // new codes lock old devices out
await t(yes(deleteDoc(doc(T, 'learners/L1')))); await t(yes(deleteDoc(doc(T, 'teachers/teach'))));
console.log(n + ' access checks passed'); await env.cleanup(); process.exit(0);
