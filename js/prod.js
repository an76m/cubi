/* 말랑달콤 다이어리 - js/prod.js
   🧁 상품 목록 (도련 11-02 · 상품공방) : 이모지만 빼고 모든 상품은 서버(Cloudflare malang-img)에 있어요 · 코드에는 상품이 없어요
   - index.html 이 바로 앞에서 이 기기에 둔 목록을 넣어요 (없으면 아래 PROD_READY 가 뒤에서) → window.MALANG_PROD = { v, prod: { 종류: [{ id, P, f: { 역할: 지문 이름 }, wh: { 역할: [가로, 세로] }, h: 모습 번호 }] } }
   - 📦 받은 상품 = 받은 그때 모습 (도련 11-16 · js/mine.js 내 실물) : 🪑 소품 · ✏️ 문구는 받는 순간 다꾸러 드라이브에 실물(속성 + 그림)이 생겨요
       → 🔄 서버에서 고치면 가진 다꾸러 것도 새 모습 (도련 12-02) · 서버에서 지워도 가진 다꾸러 것은 그대로 · 바꿔 주려면 나중에 업데이트 기능 · 아직 실물이 없는 종류(스티커 디자인 · 벽지 · 다이어리 …)는 서버 그대로
       prodList(종류) = 서버 + 내 실물 (숨김 포함 · 가진 것 그리기) · prodShelf(종류) = 진열할 것만 (🏪 샵 · 늘 서버) · prodSrv = 서버 그대로
   - P = 상품공방 속성 (이름 · 분류 · 순서 · 숨김 · 신상 · 스토어 · 종류별 값) · 🎁 기본 = 무료 · 💎 스토어 = 유료 (P.스토어 · 무료 샵 · 처음 선물에서 빠져요) · 숨김 상품도 목록에 있어요 (진열만 빼요 prodShelf)
   - 🛟 상품 서버가 잘못돼도 앱은 켜져요 (도련 12-07 '서버가 잘못되어도 가진 것은 이상 없게 · 앱은 사용할 수 있어야') = PROD_OFF (아래) */
const PROD_BASE = 'https://malang-img.pages.dev';
/* 🧁 진짜 목록을 빠르게 (도련 11-17 "기기 것은 가짜 목록 · 버전 확인으로 최신인지") :
     - index.html 이 이 기기에 둔 목록(localStorage malang_prod_last)을 먼저 넣어요 (PROD_FROM 'dev') → 여기서 바로 서버 조각표 prod-i.json (몇 KB · 같으면 304) 를 물어요
       같은 버전 = 그대로 진짜 목록 · 다르면 = 바뀐 조각만 받아 바꾸고 다시 그려요 (prodParts → prodRebuild · 1442) · 조각표가 없는 서버면 prod.js 를 통째로 받아 비교
     - 🛟 못 받으면 (한 번에 3초) 1 · 2 · 4초 쉬고 다시 (모두 4번 · util.js retryN) → 그래도 안 되면 PROD_OFF = 멈추지 않고 켜요 (도련 12-07 · 예전 11-25 '멈춤' 은 없앴어요)
       · 상품 목록 = 이 기기에 둔 목록 그대로 (가진 것이 목록에서 빠져 저장에서 사라지지 않게) · 처음 기기 (둔 목록 없음) = 빈 목록 + 내 실물
       · 가진 것 그림 = 모두 내 실물 (js/mine.js mineDiff 가 가진 것 모두를 돌려줘요 · prodOne 이 이 기기 · 드라이브 그림 묶음 먼저 · 서버에 묻지 않아요)
       · 🏪 기본상품점 · 🎁 처음 선물 · 🗓 스케줄 · 되살리기는 쉬어요 (서버 없이 판단하면 가진 것을 잘못 덮어써요) · 다음에 켤 때 서버가 돌아오면 그대로
     - window.PROD_READY = 확인이 끝나면 (로그인 · 처음 선물은 이것을 기다려요 · js/drive.js loadFromDrive)
     - 처음 기기 = 화면을 먼저 열고 뒤에서 한 장으로 받아요 (도련 12-31 · 예전엔 prod.js 를 다 받을 때까지 화면이 안 열렸어요) */
const PROD_LS = 'malang_prod_last';
const prodGood = p => !!(p && p.prod && typeof p.prod === 'object' && (Object.values(p.prod).some(a => Array.isArray(a) && a.length) || Object.keys(p.c || {}).length));
/* 🗄 목록을 두는 곳 (도련 12-31 '상품이 아주 많아져도') : 작을 때 = localStorage (켜자마자 바로 읽어요) · 글자 LIST_BIG 이 넘거나 자리가 없으면 = 큰 칸 (IndexedDB 'malang-list' · localStorage 엔 { big: 1 } 표시만 · 화면을 먼저 열고 읽어요)
     listKeep(이름, 값) · listBig(이름) → 큰 칸의 값 (없으면 null) · 상품 목록 (여기) · 기본스티커 목록 (js/elements.js) 이 같이 써요 */
const LIST_BIG = 1500000;
const listDb = window.idbKV ? idbKV('malang-list') : null;
function listKeep(k, v) {
    const t = JSON.stringify(v), big = () => { if (!listDb) return; listDb.put(k, v).then(r => { if (r !== undefined) try { localStorage.setItem(k, '{"big":1}'); } catch (e) {} }); };
    if (t.length > LIST_BIG) return big();
    try { if (localStorage.getItem(k) !== t) localStorage.setItem(k, t); } catch (e) { try { localStorage.removeItem(k); } catch (e2) {} big(); }
}
async function listBig(k) { let f = null; try { f = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) {} if (!f || !f.big || !listDb) return null; const v = await Promise.race([listDb.get(k), new Promise(z => setTimeout(z, 3000))]); return v || null; }
window.listKeep = listKeep; window.listBig = listBig;
const prodKeep = p => listKeep(PROD_LS, p);
/* 📚 목록 묶음 (도련 12-31 '목록은 1000개씩') : 한 종류가 1,000개를 넘으면 조각 이름 뒤에 번호 = 'prod:책상소품' · 'prod:책상소품#2' · '#3' … (등록한 순서 · 중간이 빠져도 안 당겨요 = 바뀐 묶음만 받아요)
     묶음 = { n: 자리 번호들 [[처음, 끝] …], L: [줄 …] } · 마지막 묶음의 o = 보이는 차례 (자리 번호들) · 1,000개까지 = 예전처럼 줄 배열 하나
     listJoin({ 조각 이름: 값 }) → { 이름 (번호 뺀): 줄 배열 } */
const listNums = R => (Array.isArray(R) ? R : []).flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i));
function listJoin(parts) {
    const by = {}, out = {};
    Object.keys(parts).forEach(n => { const [b, i] = n.split('#'); (by[b] = by[b] || []).push([+i || 1, parts[n]]); });
    Object.keys(by).forEach(b => {
        const P = by[b].sort((x, y) => x[0] - y[0]).map(x => x[1]); if (P.length === 1 && !(P[0] && P[0].L)) { out[b] = P[0]; return; }
        const at = new Map(); P.forEach(p => { const L = (p && p.L) || []; listNums(p && p.n).forEach((s, i) => { if (L[i] !== undefined) at.set(s, L[i]); }); });
        const o = listNums((P[P.length - 1] || {}).o); out[b] = (o.length ? o : [...at.keys()].sort((x, y) => x - y)).filter(s => at.has(s)).map(s => at.get(s));
    });
    return out;
}
window.listJoin = listJoin;
const prodJoin = p => { const c = p && p.c; if (!c || !Object.keys(c).length) return (p && p.prod) || {}; const J = listJoin(c), o = {}; Object.keys(p.prod || {}).concat(Object.keys(J).map(n => n.slice(5))).forEach(k => { o[k] = J['prod:' + k] || p.prod[k]; }); return o; };   // c = 묶음으로 나뉜 종류의 조각 그대로 (바뀐 묶음만 갈아 끼우게)
const PROD_OFF0 = { v: 0, prod: {}, off: 1 };                                  // 🛟 서버 없이 = 빈 서버 목록 (가진 것 = 내 실물)
if (!prodGood(window.MALANG_PROD)) { window.MALANG_PROD = PROD_OFF0; window.PROD_FROM = 'first'; window.PROD_OFF = '받는 중'; }   // 🚪 처음 기기 · 큰 칸 = 화면 먼저 열고 목록은 뒤에서 (아래 PROD_READY · 도련 12-31) · 받는 동안 = 상품 서버 없을 때와 같이 (빈 목록으로 가진 것을 거르지 않게)
const PROD_OKF = f => typeof f === 'string' && /^[0-9a-f]{16}\.(png|jpg|gif|webp|svg)$/.test(f);
const PROD_OKC = f => typeof f === 'string' && /^[0-9a-f]{16}\.(html|js)$/.test(f);   // 🧊 코드 파일 (🐠 수족관 3D 보기 · 엔진 · 도련 12-03) = 늘 서버에서 (내 실물 · 드라이브로 안 옮겨요 · js/mine.js 는 그림만)
let PROD_RAW = (window.MALANG_PROD && window.MALANG_PROD.prod && typeof window.MALANG_PROD.prod === 'object') ? prodJoin(window.MALANG_PROD) : {};
const prodOne = (x, srv) => {                                                // 서버 줄 하나 → 앱 모양 (srv = 같은 id 서버 것 · 📦 내 실물일 때)
    if (!x || typeof x.id !== 'string' || !x.f || typeof x.f !== 'object') return null;
    const u = {}; Object.keys(x.f).forEach(r => { const f = x.f[r]; if (PROD_OKC(f)) { u[r] = PROD_BASE + '/k/' + f; return; } if (!PROD_OKF(f)) return; u[r] = (!window.PROD_OFF && (srv === undefined || (srv && srv.f && srv.f[r] === f))) ? PROD_BASE + '/k/' + f : ((window.mineUrl && mineUrl(f)) || PROD_BASE + '/k/' + f); });   // 🛟 서버가 없으면 내 실물 그림 먼저   // 📦 같은 그림 = 서버 주소 그대로 · 다르거나 서버에 없으면 내 드라이브 그림
    let P = x.P && typeof x.P === 'object' && !Array.isArray(x.P) ? x.P : {};
    if (srv !== undefined) { const S = (srv && srv.P) || {}; P = Object.assign({}, P, { 숨김: srv ? !!S.숨김 || !!S.스토어 : true, 처음받기: srv ? !!S.처음받기 : false, 순서: srv ? S.순서 : P.순서 }); }   // 📦 진열 · 처음 선물은 늘 서버가 정해요 (서버에 없으면 숨김 = 가진 사람만)
    if (P.스토어) P = Object.assign({}, P, { 숨김: true, 처음받기: false });   // 💎 스토어(유료) 상품 = 아직 무료 샵 · 처음 선물에 안 나와요 (말랑달콤 스토어가 생기면 거기서 · 가진 사람은 그대로)
    return { id: x.id.slice(0, 60), P, u, wh: x.wh && typeof x.wh === 'object' ? x.wh : {}, h: typeof x.h === 'string' ? x.h : '' };
};
/* 🔎 상점 카드 썸네일 (도련 12-31 · 상품공방 판독기 thumbs 가 무거운 상품에만 만들어요) : 서버 줄 t = [그림 이름, 가로, 세로, { 역할 : [x, y, w, h] }] · 여덟 상품이 한 장
   prodThumb(id) → { 역할 : { bg : css 배경 한 줄, svg : 그 자리만 보이는 그림 } } · 없으면 null = 원본 그대로 */
const prodThumb = id => {
    if (!PROD_C.th) { PROD_C.th = new Map(); Object.keys(PROD_RAW).forEach(k => (Array.isArray(PROD_RAW[k]) ? PROD_RAW[k] : []).forEach(x => { if (x && Array.isArray(x.t)) PROD_C.th.set(x.id, x.t); })); }
    return prodThumbOf(PROD_C.th.get(id));
};
const prodThumbOf = t => {                                                   // 줄 t 그대로 (📄 모조지 · 📝 메모지 · 📃 속지 = js/elements.js 목록)
    if (!Array.isArray(t) || !/^[0-9a-f]{16}$/.test(t[0]) || !(+t[1] > 0 && +t[2] > 0) || window.PROD_OFF) return null;
    const u = `${PROD_BASE}/p/${t[0]}.webp`, W = +t[1], H = +t[2], o = {}, pc = v => (v * 100).toFixed(4) + '%';
    Object.keys(t[3] || {}).forEach(r => {
        const [x, y, w, h] = t[3][r].map(Number); if (!(w > 0 && h > 0)) return;
        o[r] = { u, bg: `url("${u}") ${pc(W > w ? x / (W - w) : 0)} ${pc(H > h ? y / (H - h) : 0)} / ${pc(W / w)} ${pc(H / h)} no-repeat`, w, h,
            svg: `<svg class="sh-th" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><svg width="${w}" height="${h}"><image href="${u}" x="${-x}" y="${-y}" width="${W}" height="${H}"/></svg></svg>` };
    });
    return Object.keys(o).length ? o : null;
};
const prodSort = L => L.sort((a, b) => (+a.P.순서 || 0) - (+b.P.순서 || 0));
const PROD_C = { srv: {}, all: {} };
const prodSrv = k => PROD_C.srv[k] || (PROD_C.srv[k] = prodSort((Array.isArray(PROD_RAW[k]) ? PROD_RAW[k] : []).map(x => prodOne(x)).filter(Boolean)));   // 🧁 서버 그대로
/* 📦 prodList = 서버 + 내 실물 (도련 11-16 · js/mine.js) : 내가 받은 상품은 받은 그때 모습 (서버에서 고치거나 지워도 그대로) · 서버와 같으면 서버 것 그대로 */
const prodList = k => {
    if (PROD_C.all[k]) return PROD_C.all[k];
    const S = prodSrv(k), D = window.mineDiff ? mineDiff(k) : null;           // D = 서버에 없는 내 실물만 (서버에 있으면 늘 서버 · 도련 12-02) { id: 서버 줄 모양 }
    if (!D || !Object.keys(D).length) return (PROD_C.all[k] = S);
    const raw = new Map((Array.isArray(PROD_RAW[k]) ? PROD_RAW[k] : []).filter(x => x && typeof x.id === 'string').map(x => [x.id, x]));
    const L = S.map(x => D[x.id] ? prodOne(D[x.id], raw.get(x.id)) || x : x);
    Object.keys(D).forEach(id => { if (!raw.has(id)) { const o = prodOne(D[id], null); if (o) L.push(o); } });
    return (PROD_C.all[k] = prodSort(L));
};
const prodShelf = k => prodSrv(k).filter(x => !x.P.숨김);                    // 🏪 진열할 것만 (늘 서버)
const prodOn = () => !!(window.MALANG_PROD && window.MALANG_PROD.prod);
/* 🔁 내 실물이 바뀌면 목록을 다시 만들어요 : 각 파일이 prodHook(다시 만들기) 로 등록 (읽는 순서대로) */
const PROD_HOOKS = [];
const prodHook = fn => { if (typeof fn === 'function') PROD_HOOKS.push(fn); };
function prodRebuild() { PROD_C.all = {}; PROD_HOOKS.forEach(fn => { try { fn(); } catch (e) { console.warn('🧁 다시 만들기', e); } }); }
const prodRawOf = (k, id) => (Array.isArray(PROD_RAW[k]) ? PROD_RAW[k] : []).find(x => x && x.id === id) || null;   // 서버 줄 그대로 (📦 받을 때 내 실물로)
/* 📦 상품 목록 조각 (도련 11-23 · 1442 '버전이 다른 것만 받기') : 서버(상품공방 포장)는 목록을 조각마다 d/<지문>.json 으로 올리고 · prod-i.json = { v, p: { 조각 이름: 지문 } } (몇 KB)
     조각 이름 = 'prod:종류' (상품 줄) · 'rules' (제작 규칙) · 'kit:images' · 'kit:sheets' · 'kit:종류' (기본스티커 목록 · js/elements.js)
     지문이 같은 조각 = 이 기기 것 그대로 · 다른 조각만 받아요 (d/ 는 내용이 바뀌면 이름이 바뀌어서 브라우저가 한 번 받으면 다시 묻지 않아요)
   prodParts(ix, 이름들, have = { 이름: 지문 } 이 기기 것, old = 이름 → 이 기기 값) → { 이름: 값 } · prodIndex() = 서버 조각표 (확인 때 받은 것 · 없으면 지금 받아요) */
const PROD_GET = (u, ms, how) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); return fetch(u, { cache: how || 'no-store', signal: c.signal }).finally(() => clearTimeout(t)); };
const prodIxGood = ix => !!(ix && ix.v && ix.p && typeof ix.p === 'object' && Object.values(ix.p).every(h => /^[0-9a-f]{16}$/.test(h)));
const prodIxGet = () => PROD_GET(PROD_BASE + '/prod-i.json', 3000, 'no-cache').then(r => r.ok ? r.json() : Promise.reject(new Error(String(r.status)))).then(ix => { if (!prodIxGood(ix)) throw new Error('bad'); return ix; });   // no-cache = 같으면 304 (몇 바이트)
async function prodParts(ix, names, have, old) {
    const out = {};
    await Promise.all(names.map(async n => {
        const h = ix.p[n]; if (!h) return;
        const o = have && have[n] === h ? old(n) : undefined;
        out[n] = o !== undefined ? o : await PROD_GET(PROD_BASE + '/d/' + h + '.json', 8000, 'default').then(r => r.ok ? r.json() : Promise.reject(new Error(String(r.status))));
    }));
    return out;
}
let PROD_IX = null;
const prodPick = (ix, f) => Object.keys(ix.p).filter(f).reduce((o, n) => (o[n] = ix.p[n], o), {});   // 조각표 중 일부
async function prodIndex() { await window.PROD_READY; if (!PROD_IX) PROD_IX = await prodIxGet(); return PROD_IX; }
window.prodParts = prodParts; window.prodIndex = prodIndex;
/* 🔎 버전 확인 · 처음 받기
     · 기기 목록으로 시작 (dev) = 서버 조각표와 견줘 바뀐 조각만
     · 처음 기기 (first) = 화면을 먼저 열고 → 큰 칸에 있으면 그것 · 없으면 서버 조각표 → 상품 조각 모두 한 장 (ix.a · 요청 1번) · 그 한 장이 없으면 조각마다 */
/* 🚪 PROD_LIST = 처음 기기 · 큰 칸일 때만 : 목록이 들어온 때 (true) · 끝내 못 받음 (false) → 책상 · 다이어리는 이때 그려요 (js/desk.js deskBuild · js/app.js onload) · 로그인 화면은 기다리지 않아요 (js/drive.js initDrive) */
let prodListOk = null; if (window.PROD_FROM !== 'dev') window.PROD_LIST = new Promise(z => { prodListOk = z; });
window.PROD_READY = (async function () {
    let cur = window.MALANG_PROD;
    const get = (u, ms) => PROD_GET(u, ms), first = window.PROD_FROM !== 'dev';
    const swap = (p, keep) => { window.MALANG_PROD = cur = p; delete window.PROD_OFF; PROD_RAW = prodJoin(p); PROD_C.srv = {}; PROD_C.all = {}; PROD_C.th = null; if (keep !== false) prodKeep(p); prodRebuild(); if (prodListOk) prodListOk(true); };
    const stop = why => { window.PROD_OFF = why; if (prodListOk) prodListOk(false); PROD_C.srv = {}; PROD_C.all = {}; PROD_C.th = null; prodRebuild(); if (window.mineSoon) setTimeout(() => mineSoon(), 0);   /* 📦 이 기기에 없는 내 실물 그림 = 드라이브 그림 묶음에서 (rescue) */ console.warn('🛟 서버 상품 목록을 확인 못 했어요 (' + why + ') → 이 기기 목록 그대로 · 가진 것 그림 = 내 실물'); return 'off'; };   // 🛟 도련 12-07 : 이 기기 목록 = 상품 자리만 · 그림 = 모두 내 실물
    const full = () => get(PROD_BASE + '/prod.js?v=' + Date.now(), 8000).then(r => r.ok ? r.text() : Promise.reject(new Error(String(r.status)))).then(t => { const p = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); if (!prodGood(p)) throw new Error('bad'); if (prodSig(p) !== prodSig(cur)) { swap(p); return 'new'; } return 'same'; });   // 받은 김에 내용까지 비교
    const prodSig = x => JSON.stringify([String(x.v), prodJoin(x), x.rules === undefined ? null : x.rules]);   // 버전 · 상품 · 규칙 (조각표 i 는 빼고)
    const isP = n => n === 'rules' || n.startsWith('prod:');
    const old = n => n === 'rules' ? (cur.rules === undefined ? null : cur.rules) : (cur.c && n in cur.c) ? cur.c[n] : n.includes('#') ? undefined : (cur.prod || {})[n.slice(5)];   // 규칙이 없던 서버 = null 조각
    const pull = async ix => {                                                   // 📦 바뀐 조각만 (처음 = 한 장)
        const names = Object.keys(ix.p).filter(isP); let got = null;
        if (ix.a && !names.some(n => (cur.i || {})[n])) try { const all = await get2(PROD_BASE + '/d/' + ix.a + '.json'); if (all && names.every(n => n in all)) got = all; } catch (e) {}
        if (!got) got = await prodParts(ix, names, cur.i || {}, old);
        const p = { v: ix.v, prod: {}, rules: got.rules, i: prodPick(ix, isP) }, many = new Set(names.filter(n => n.includes('#')).map(n => n.split('#')[0]));
        names.forEach(n => { if (n === 'rules' || !(n in got)) return; if (many.has(n.split('#')[0])) (p.c = p.c || {})[n] = got[n]; else p.prod[n.slice(5)] = got[n]; });   // 서버 차례 그대로
        if (!prodGood(p)) throw new Error('bad'); swap(p); return 'new';
    };
    const get2 = u => PROD_GET(u, 20000, 'default').then(r => r.ok ? r.json() : Promise.reject(new Error(String(r.status))));
    const no404 = e => !(e && e.message === '404');                       // 404 = 조각표가 없는 서버 (다시 하지 않아요)
    if (first) { const p = await listBig(PROD_LS); await new Promise(z => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', z, { once: true }) : z()); if (prodGood(p)) { window.PROD_FROM = 'dev'; swap(p, false); } }   // 앱 파일이 다 읽힌 뒤에 끼워 넣어요 (prodHook)
    return retryN(() => prodIxGet(), no404).then(ix => { PROD_IX = ix; return String(ix.v) === String(cur.v) ? 'same' : retryN(() => pull(ix)); }, e => e && e.message === '404' ? retryN(full) : Promise.reject(e))   // 🔁 못 받으면 1 · 2 · 4초 쉬고 다시 · 조각표가 없는 서버 = 목록 통째로 받아 비교
        .catch(e => stop(e && e.name === 'AbortError' ? '시간 초과' : String(e && e.message || e)));
})();
/* 🗒️ 내지 = 그 다이어리 상품 폴더 안 그림 1개 (도련 11-28 '폴더 하나 = 온전한 상품 · 속지와 같은 방식') : 내지.svg = 규격 크기 한 장 (작은 한 칸이면 이어 깔기 · 그림 1 = 1mm)
   - 상품 속성 '양쪽' = 그림이 펼침면 크기 → 왼쪽 반 = 왼쪽 쪽 · 오른쪽 반 = 오른쪽 쪽 (없으면 = 반쪽 그림 하나를 양쪽에 같이) · 내지는 늘 양쪽 모두 깔려요 (바탕 종이)
   - 상품 속성 '내지' · '내지구간' 값 = 그 폴더의 파일 이름 하나 ('내지' · 구간 '내지2' …) → leafOf(상품, 값) = 앱 안 내지 값 '상품id:내지'
   - 쪽 = leafCss(값, 'l' | 'r') · 모르는 값 = 속지색만 */
const LEAF_PK = ['날짜형바인더', '날짜형노트', '페이지바인더', '페이지노트', '날짜형내지', '페이지내지'];
function leafSrc(v) {                                                         // 내지 값 → { u 그림 주소, wh [가로, 세로] mm, two 펼침면 그림 }
    const k = String(v || ''), i = k.indexOf(':'); if (i < 0) return null;
    const id = k.slice(0, i), r = k.slice(i + 1);
    for (const K of LEAF_PK) { const x = prodList(K).find(p => p.id === id); if (x) return x.u && x.u[r] && x.wh && x.wh[r] ? { u: x.u[r], wh: x.wh[r], two: !!(x.P && x.P.양쪽) } : null; }
    return null;
}
function leafOf(x, v) { const r = String(v || ''); return x && r && !r.includes('/') && x.u && x.u[r] && x.wh && x.wh[r] ? x.id + ':' + r : ''; }   // 상품 속성 값 → 앱 내지 값 ('' = 그 폴더에 그림이 없어요)
function leafOk(v) { return !!leafSrc(v); }
const leafPage = wh => +wh[0] > 50;                                           // 쪽 크기만 한 그림
function leafCss(id, side) {                                                  // side 'l' · 'r' = 펼침면 그림이면 그 반 (없으면 왼쪽)
    const s = leafSrc(id); if (!s) return 'var(--page-bg)';
    if (s.two) return `url("${s.u}") ${side === 'r' ? '100%' : '0'} 0 / 200% 100% no-repeat, var(--page-bg)`;
    return leafPage(s.wh) ? `url("${s.u}") 0 0 / 100% 100% no-repeat, var(--page-bg)` : `url("${s.u}") 0 0 / calc(${+s.wh[0]} * var(--mm)) calc(${+s.wh[1]} * var(--mm)) repeat, var(--page-bg)`;
}
function leafBg(id, k, side) {                                                // 작은 견본 (샵 카드) : 1mm = k px · 펼침면 그림 = side 반 (없으면 왼쪽)
    const s = leafSrc(id); if (!s) return 'none';
    if (s.two) return `url("${s.u}") ${side === 'r' ? '100%' : '0'} 0 / 200% 100% no-repeat`;
    return leafPage(s.wh) ? `url("${s.u}") 0 0 / 100% 100% no-repeat` : `url("${s.u}") 0 0 / ${(+s.wh[0] * k).toFixed(2)}px ${(+s.wh[1] * k).toFixed(2)}px repeat`;
}
window.leafOk = leafOk; window.leafSrc = leafSrc; window.leafOf = leafOf; window.leafCss = leafCss; window.leafBg = leafBg;
window.prodThumb = prodThumb; window.prodThumbOf = prodThumbOf; window.prodList = prodList; window.prodShelf = prodShelf; window.prodOn = prodOn; window.prodSrv = prodSrv;
window.prodHook = prodHook; window.prodRebuild = prodRebuild; window.prodRawOf = prodRawOf; window.PROD_OKF = PROD_OKF;
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['prod'] = prodOn();   // 🛡 파일을 끝까지 읽었어요 (서버 목록이 없어도 빈 목록 PROD_OFF 로 켜요 · 도련 12-07)
