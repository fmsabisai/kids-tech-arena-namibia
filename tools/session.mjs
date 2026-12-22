// Opens Tech Arena against the Firebase emulators with an invented Google account. Used by the tests and the guide pictures.
import { launch, wait } from './browser.mjs'; import { serve } from './serve.mjs';
export async function studio() {
  const site = await serve(), b = await launch(), errors = [];
  const device = async (who, w = 1280, h = 800, mobile = false) => {
    const ctx = await b.createBrowserContext(), p = await ctx.newPage(); await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1.5 });
    p.on('pageerror', e => errors.push(who + ': ' + e.message)); p.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(who + ': ' + m.text()));
    await p.evaluateOnNewDocument(() => { try { localStorage.setItem('ta-quiet', '1'); } catch (e) {} });
    await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]); await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
    p.on('request', r => r.url().endsWith('/js/config.js') ? r.respond({ contentType: 'text/javascript', body: 'window.TECH_ARENA={firebase:{apiKey:"demo",projectId:"demo-tech-arena",appId:"1:1:web:1",authDomain:"localhost",emulator:true}}' }) : r.url().endsWith('/sw.js') ? r.abort() : r.continue());
    // stands in for the Google window, on every load
    await p.evaluateOnNewDocument(n => addEventListener('DOMContentLoaded', () => { CloudStore.prototype.google = async function () { await this.au.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(JSON.stringify({ sub: n, email: n + '@example.com', email_verified: true, name: n[0].toUpperCase() + n.slice(1) + ' Example' }))); }; }), who);
    await p.goto(site.url, { waitUntil: 'networkidle0' });
    p.go = async h => { await p.evaluate(h => go(h), h); await wait(350); };
    p.tap = async (sel, text) => { await p.waitForFunction((s, t) => { const e = [...document.querySelectorAll(s)].find(x => x.offsetParent !== null && !x.disabled && (!t || x.textContent.includes(t))); if (!e) return false; e.click(); return true; }, { timeout: 12000 }, sel, text || ''); await wait(150); };
    p.fill = async (sel, v) => { await p.waitForSelector(sel, { timeout: 12000 }); await p.$eval(sel, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v); };
    p.see = t => p.waitForFunction(t => document.body.innerText.toLowerCase().includes(t.toLowerCase()), { timeout: 12000 }, t);
    return p;
  };
  return { device, errors, url: site.url, close: async () => { await b.close(); site.close(); } };
}
