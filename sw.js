/* 말랑달콤 다이어리 - sw.js (서비스 워커 · 도련 11-08 : 앱을 열 때만 새 버전 · 쓰는 동안엔 아무것도 안 바꿔요)
   ▶ 앱을 열 때 (첫 화면 열기 = navigate 요청 하나만 살펴봐요)
     1) version.txt (사이트 맨 위 · 숫자 한 줄 · 예 20261009-1238) 를 늘 새로 물어봐요 (몇십 바이트)
     2) 기기 보관함(코드 보관함 = 'malang-code-<버전>')이 그 버전과 같으면 → 깃허브에 묻지 않고 보관함에서 바로 열어요 (코드 126개를 다시 묻지 않아요)
        다르거나 없으면 → 깃허브에서 새 첫 화면을 받아 열고 · 조금 뒤 뒤에서 새 보관함을 만들어요 (다 받은 뒤에만 바꾸고 · 하나라도 못 받으면 안 바꿔요)
     3) 보관함에서 열었어도 뒤에서 첫 화면이 바뀌었는지 한 번 더 물어봐요 (같으면 304 · 몇 바이트) (version.txt 를 빼먹고 올려도 다음 열 때 새것 · 갇히지 않게)
   ▶ 📄 파일 주소의 ?v= = 그 파일 내용의 지문 (도구/버전찍기/ai_stamp.py · 1442) : 새 버전이어도 지문이 같은 파일은 이 기기 것을 그대로 (새 보관함에 옮겨 담아요) · 바뀐 파일만 깃허브에서
   ▶ 쓰는 동안 : 아무것도 확인하지 않아요 · 보관함 안의 파일(?v= 붙은 코드 · 그림)만 꺼내 줘요 · 일기 · 드라이브 · 스티커 그림은 보관하지 않아요 (늘 원래대로)
   ▶ 🚨 비상구 : version.txt 에 'off' 라고 쓰면 모든 기기가 보관함을 지우고 예전처럼 깃허브에서 바로 열어요 · 설정의 '브라우저 저장 지우기'도 보관함 · 서비스 워커를 지워요
   ▶ 인터넷이 느려도 version.txt 답을 끝까지 기다려요 (도련 11-12 · 예전 2.5초에서 그만두면 폰에서 옛 버전이 열렸어요)
   ▶ 첫 화면(index.html)은 늘 '?t=지금' 을 붙여 받아요 (도련 11-12 : 깃허브 앞의 중간 서버가 첫 화면을 10분까지 들고 있어서 · 올린 직후에도 새것)
   ▶ 🛑 못 받으면 (도련 11-25) : version.txt · 새 첫 화면을 1 · 2 · 4초 쉬고 다시 (모두 4번) → 그래도 안 되면 멈춤 화면 '인터넷 연결을 확인해 주세요 [🔄 다시 시도]' · 예전 버전 보관함으로 열지 않아요 (예전 코드로 저장하면 데이터가 꼬일 수 있어요) · version.txt 가 없다는 답(404) = 깃허브 첫 화면 그대로
   ▶ 🔄 업데이트 기록 = 열 때 (보관함 · 깃허브 · 멈춤) · 새 보관함 만들기 (됨 · 못 받은 파일) 한 줄씩 → 상황판 '🔄 업데이트 점검' (도련 12-07)
   ▶ 📊 깃허브에 보낸 요청 = gh() 로 세요 (도련 11-25 · 이번 열기 · 날마다 · 'malang-dash' 보관함 · js/dash.js 상황판이 물어봐요)
   ※ 이 파일은 꼭 index.html 과 같은 폴더(맨 위)에 있어야 해요 */

const CODE = 'malang-code-';                                     // 보관함 이름 = CODE + 버전
const OK_KEY = '__ok__';                                        // 다 받은 보관함 표시
const VER_RE = /<meta name="app-version" content="([^"]+)"/;
const STOP_HTML = what => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>말랑달콤 다이어리</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#ffe6f0;font-family:sans-serif;color:#7a4a5a;text-align:center">
<div style="background:#fff;border:2px solid #ffb6c1;border-radius:20px;padding:28px 24px;max-width:300px">
<div style="font-size:42px">📔</div><h2 style="margin:10px 0;color:#ff6b81">인터넷 연결을 확인해 주세요</h2>
<p style="line-height:1.6;margin:0 0 16px">${what}에 연결하지 못해서<br>다이어리를 열지 않고 멈췄어요.</p>
<button onclick="location.reload()" style="border:0;border-radius:12px;background:#ff8fab;color:#fff;font-size:16px;padding:10px 22px">🔄 다시 시도</button>
</div></body></html>`;   // 🛑 멈춤 화면 (도련 11-25 · 몇 번 다시 해 봐도 안 되면 · 예전 버전으로 열지 않아요)
const stopPage = what => new Response(STOP_HTML(what), { headers: HTML_H });
const TRY_WAIT = [1000, 2000, 4000];                             // 🔁 다시 해 보기 = 1 · 2 · 4초 쉬고 (모두 4번 · js/util.js retryN 과 같은 간격)
async function retry(fn) { for (let i = 0; ; i++) { try { return await fn(); } catch (e) { if (i >= TRY_WAIT.length) throw e; await new Promise(r => setTimeout(r, TRY_WAIT[i])); } } }
const HTML_H = { 'Content-Type': 'text/html; charset=utf-8' };
/* 📊 깃허브에 보낸 요청 세기 (도련 11-25 · js/dash.js 상황판 '🐙 깃허브') : 이번 열기 (첫 화면을 열 때 처음부터) · 날마다 (14일) · 'malang-dash' 보관함에 한 줄 (워커가 잠들어도 남게) */
const DASH_KEY = '/__dash__';
let dash = null, dashT = 0;
const dayKST = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
async function dashLoad() { if (dash) return dash; try { const r = await (await caches.open('malang-dash')).match(DASH_KEY); dash = r ? await r.json() : null; } catch (e) { } return (dash = dash && dash.day ? dash : { sess: 0, day: {} }); }
function dashSave() { clearTimeout(dashT); dashT = setTimeout(() => { const ks = Object.keys(dash.day).sort(); while (ks.length > 14) delete dash.day[ks.shift()]; caches.open('malang-dash').then(c => c.put(DASH_KEY, new Response(JSON.stringify(dash)))).catch(() => {}); }, 1000); }
async function gh(req, opt) { try { await dashLoad(); dash.sess++; const d = dayKST(); dash.day[d] = (dash.day[d] || 0) + 1; dashSave(); } catch (e) { } return fetch(req, opt); }   // 🐙 깃허브로 가는 fetch 는 모두 이것으로
/* 🔄 업데이트 기록 (도련 12-07 '롤백이 전달이 안 돼요 · 원인을 찾게') : 열 때마다 · 보관함 만들 때마다 한 줄 (최근 20 · 'malang-dash' 보관함 /__upd__) · js/dash.js 상황판 '🔄 업데이트 점검'이 물어봐요 */
const UPD_KEY = '/__upd__';
async function updLog(o) { try { const c = await caches.open('malang-dash'), r = await c.match(UPD_KEY), L = r ? await r.json() : []; L.push(Object.assign({ t: new Date().toISOString() }, o)); while (L.length > 20) L.shift(); await c.put(UPD_KEY, new Response(JSON.stringify(L))); } catch (e) { } }
async function updRead() { try { const r = await (await caches.open('malang-dash')).match(UPD_KEY); return r ? await r.json() : []; } catch (e) { return []; } }
self.addEventListener('message', e => {
    if (e.data && e.data.dash && e.ports[0]) dashLoad().then(d => e.ports[0].postMessage(d)).catch(() => {});
    if (e.data && e.data.upd && e.ports[0]) updRead().then(L => e.ports[0].postMessage({ log: L, building, sw: SW_V })).catch(() => {});
});
const SW_V = '1664';                                              // 🔄 이 워커 판 (고치면 올려요 · 상황판에 보여요)
const BASE = new URL('./', self.location).href;                 // 사이트 맨 위
const INDEX_KEY = BASE + 'index.html';
const checkIndex = () => gh(INDEX_KEY, { cache: 'no-cache' });   // 🛟 안전망 = 바뀌었는지만 (같으면 304 · 몇 바이트 · 1442 : 예전엔 열 때마다 첫 화면 100KB 를 통째로) · 깃허브 중간 서버 때문에 늦어도 10분
const freshIndex = () => gh(INDEX_KEY + '?t=' + Date.now(), { cache: 'no-store' });   // 첫 화면은 늘 깃허브 원본에서 (도련 11-12 : 기기 보관 · 중간 서버(CDN) 10분 보관을 모두 건너뛰어요)

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.delete('malang-kit-v1').then(() => self.clients.claim()).then(() => {   // 예전 그림 보관함(10-25) 치우기
    e.waitUntil(askVersion().then(v => v === 'off' ? offAll() : readyVersion().then(h => h ? null : freshIndex().then(x => x.ok ? x.text() : '').then(t => t && build(t)))).catch(() => {}));   // 처음 설치 = 다음에 열 때 바로 보관함에서 열리게 지금 만들어 둬요
})));

async function askVersion() {                                    // version.txt : 못 물으면 1 · 2 · 4초 쉬고 다시 (도련 11-25) · null = 끝내 못 물었어요 (인터넷) · '' = 답은 왔는데 버전이 없어요 (깃허브에 version.txt 가 없음 → 깃허브 첫 화면 그대로)
    try { return await retry(async () => { const r = await gh(BASE + 'version.txt?t=' + Date.now(), { cache: 'no-store' }); if (r.status >= 500) throw new Error(String(r.status)); if (!r.ok) return ''; const t = (await r.text()).trim(); return t.length < 40 ? t : ''; }); } catch (e) { return null; }
}
async function codeCaches() { return (await caches.keys()).filter(k => k.startsWith(CODE)); }
async function readyVersion() {                                  // 다 받은 보관함 중 가장 새 것의 버전
    let best = '';
    for (const k of await codeCaches()) { const c = await caches.open(k); if (await c.match(OK_KEY)) { const v = k.slice(CODE.length); if (!best || newer(v, best)) best = v; } }
    return best;
}
function newer(a, b) { const p = s => s.split('-').map(n => parseInt(n, 10) || 0); const [a1, a2] = p(a), [b1, b2] = p(b); return a1 !== b1 ? a1 > b1 : a2 > b2; }
async function cachedIndex(v) { const c = await caches.open(CODE + v); return c.match(INDEX_KEY); }
const isApp = u => { const url = new URL(u); return url.origin === self.location.origin && (url.href.split(/[?#]/)[0] === BASE || url.href.split(/[?#]/)[0] === INDEX_KEY); };

/* 📦 새 보관함 만들기 : 첫 화면 글에 적힌 ?v= 파일 모두 (같은 사이트만) · 다 받아야만 '다 받음' 표시 → 다른 버전 보관함 지우기 */
let building = '';
async function build(html) {
    const m = VER_RE.exec(html), v = m && m[1]; if (!v || building === v) return;
    const name = CODE + v, c0 = await caches.open(name);
    if (await c0.match(OK_KEY)) { await sweep(v); return; }
    building = v;
    try {
        await new Promise(r => setTimeout(r, 6000));               // 첫 화면이 파일을 다 받은 뒤에 (브라우저가 막 받은 것을 그대로 써서 두 번 받지 않게)
        const urls = [...new Set([...html.matchAll(/(?:src|href)="([^"]+\?v=[^"]+)"/g)].map(x => new URL(x[1].replace(/&amp;/g, '&'), BASE).href).filter(u => u.startsWith(self.location.origin)))];
        const got = [];
        for (let i = 0; i < urls.length; i += 6) {                   // 6개씩
            const part = await Promise.all(urls.slice(i, i + 6).map(async u => { const old = (await oldCopy(u, name)) || FRESH.get(u); if (old) return [u, old];   // 📄 같은 주소 = 같은 내용 (?v= 파일 지문 · 1442) = 이 기기에 있는 것 그대로 · 바뀐 파일만 받아요
                let r = await gh(u); if (!r.ok) r = await gh(u, { cache: 'reload' }); if (!r.ok) throw new Error('miss ' + u); return [u, r]; }));   // 브라우저가 기억한 '없음'이면 깃허브에 다시
            got.push(...part);
        }
        const c = await caches.open(name);
        for (const [u, r] of got) await c.put(u, r);
        await c.put(INDEX_KEY, new Response(html, { headers: HTML_H }));
        await c.put(OK_KEY, new Response(v));                       // ✔ 다 받았어요 (이 표시가 있어야 이 보관함을 써요)
        await sweep(v); FRESH.clear();
        updLog({ k: 'build', v, ok: 1, n: got.length });
    } catch (e) { await caches.delete(name); updLog({ k: 'build', v, ok: 0, err: String(e && e.message || e).slice(0, 160) }); }   // 하나라도 못 받으면 = 이 보관함은 버려요 (다음에 열 때 다시)
    finally { building = ''; }
}
const FRESH = new Map();                                          // 📄 이 창이 방금 깃허브에서 받은 ?v= 파일 (새 보관함에 그대로 · 다 만들면 비워요)
async function oldCopy(u, skip) {                                  // 다 받은 다른 보관함에 같은 주소가 있으면 그것
    for (const k of await codeCaches()) { if (k === skip) continue; const c = await caches.open(k); if (!(await c.match(OK_KEY))) continue; const r = await c.match(u); if (r) return r; }
    return null;
}
async function sweep(keep) { for (const k of await codeCaches()) if (k !== CODE + keep) await caches.delete(k); }
async function offAll() { for (const k of await codeCaches()) await caches.delete(k); }

self.addEventListener('fetch', e => {
    const req = e.request; if (req.method !== 'GET') return;
    if (req.mode === 'navigate') { e.respondWith(openPage(e)); return; }
    const u = new URL(req.url);
    if (u.origin !== self.location.origin || !u.searchParams.has('v')) return;   // 보관함에 있을 수 있는 것 = 같은 사이트의 ?v= 파일만 (나머지는 브라우저가 그대로)
    e.respondWith(caches.match(req.url).then(r => r || gh(req).then(res => { if (res.ok && res.type === 'basic' && FRESH.size < 400) FRESH.set(req.url, res.clone()); return res; })));   // 📄 방금 받은 것 = 새 보관함 만들 때 다시 받지 않게 (1442)
});

async function openPage(e) {
    const req = e.request;
    if (!isApp(req.url)) return gh(req).catch(() => stopPage('말랑달콤'));   // 다른 쪽 (녹화 · 안내 페이지 …) = 예전 그대로
    try { await dashLoad(); dash.sess = 0; } catch (e) { }                // 📊 이번 열기 = 여기부터 세요
    const want = await askVersion();
    if (want === null) { updLog({ k: 'open', want: null, how: 'stop' }); return stopPage('앱 업데이트 확인'); }           // 🛑 버전을 끝내 못 물었어요 = 보관함(예전 버전)으로 열지 않고 멈춰요 (도련 11-25 · 예전 코드로 저장하면 데이터가 꼬일 수 있어요)
    if (want === 'off') { updLog({ k: 'open', want, how: 'off' }); await offAll(); return gh(req, { cache: 'no-cache' }).catch(() => stopPage('말랑달콤')); }   // 🚨 비상구
    const have = await readyVersion();
    if (have && want === have) {                                     // 같은 버전 → 보관함
        const r = await cachedIndex(have);
        if (r) {
            updLog({ k: 'open', want, have, how: 'cache' });
            e.waitUntil(checkIndex().then(x => x.ok ? x.text() : '').then(t => { const m = VER_RE.exec(t); if (m && m[1] !== have) return build(t); }).catch(() => {}));   // 🛟 첫 화면이 바뀌었으면 다음 열 때 새것
            return r;
        }
    }
    try {                                                            // 새 버전 (또는 보관함 없음 · version.txt 가 없음) = 깃허브에서 바로 · 못 받으면 1 · 2 · 4초 쉬고 다시
        const r = await retry(async () => { const x = await freshIndex(); if (x.status >= 500) throw new Error(String(x.status)); return x; });
        if (!r.ok) { updLog({ k: 'open', want, have, how: 'fresh', st: r.status }); return r; }
        const html = await r.text(), hm = VER_RE.exec(html);
        updLog({ k: 'open', want, have, how: 'fresh', page: hm && hm[1] });
        e.waitUntil(build(html));
        return new Response(html, { status: r.status, headers: HTML_H });
    } catch (err) { updLog({ k: 'open', want, have, how: 'stop', err: String(err && err.message || err).slice(0, 120) }); return stopPage('앱 업데이트'); }                  // 🛑 예전 버전으로 열지 않아요 (도련 11-25)
}
