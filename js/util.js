/* 말랑달콤 다이어리 - js/util.js
   🧰 공용 도구 (도련 10-30 : 같은 걸 파일마다 또 만들지 않기 · 새 기능도 여기 것을 써요)
   쓰는 부품 : sound · trylock · app · dash · deskmenu · drive · dystrap
   - htmlEsc(글) : 화면에 넣는 글을 안전하게 (& < > " ')
   - strFp(글) : 글의 짧은 지문 (같은 글 = 같은 지문 · 임시보관이 드라이브 그때 모습과 같은지 볼 때 · 도련 11-22)
   - josa(낱말, 받침 있을 때, 없을 때) : 낱말 + 조사 (예 josa('바구니', '으로', '로') = '바구니로') · josaOf = 조사만
   - lsGet(키, 없을 때) · lsSet(키, 값) : 이 기기 저장(localStorage)에 JSON 으로 (막혀 있어도 멈추지 않아요)
   - 🕘 tzDay · tzNow · tzText (시계 한 곳 · DIARY_TZ) · waitMs · retryN (🔁 1 · 2 · 4초 다시) · clampN · buzz · calmMotion · mkCanvas · tintCanvas · rrPath · loadImgP
   - ✨ rePop (톡 다시) · popFor (잠깐 보이기) · 💬 bubbleAt (말풍선) · ✋ tipPlace (든 도구 끝 = 마우스) · 🔊 scrubSound (떼는 소리) · 💬 hintPop (떼기 화면 안내 한 줄)
   - 🆔 gdPre · gdSuf : 상품 id 앞머리 · 나머지 (문구 종류를 알아요) · idStamp(앞머리) : 받은 책 한 권 id (앞머리-한국 시각 14자리)
   ※ index.html 에서 맨 먼저 (features.js 다음) 읽어요 */
/* 🆔 상품 id = 종류 앞머리-한국 시각 14자리 (예 seal-20261103142015 · 문구는 문구종류가 앞머리 clip-… · pen-… · 도련 11-15 · 상품공방 idNew)
   gdPre = 앞머리 (문구 종류) · gdSuf = 나머지 */
const gdPre = id => String(id == null ? '' : id).split('-')[0];
const gdSuf = id => { id = String(id == null ? '' : id); const p = gdPre(id); return id.length > p.length ? id.slice(p.length + 1) : ''; };
/* 🆔 받은 것 · 만든 것 하나하나 id = 종류 앞머리-한국 시각 14자리 (상품 id 와 같은 규칙 · 도련 11-15 · 예 sbd-20261115231110)
   같은 초에 여럿이면 1초씩 뒤로 (이 기기에서 안 겹쳐요) */
let ID_LAST = 0;
function idStamp(pre) {
    let ms = Math.floor(Date.now() / 1000) * 1000; if (ms <= ID_LAST) ms = ID_LAST + 1000; ID_LAST = ms;
    return `${pre}-${new Date(ms + 9 * 3600e3).toISOString().replace(/\D/g, '').slice(0, 14)}`;
}
/* 🏷 파일명 규칙 하나 (도련 2027-01-01 '파일명은 이거다! 하는 하나의 방법') : 정보_정보-년월일시분초(1/1000)무작위12글자.json
   - 종류가 맨 앞 (순서가 있으면 번호 · 펼침면3 · 목록2) · 정보끼리 _ · 정보 끝 - (이름에 한 번만) · 정보 = 바뀌지 않는 것만 (제목 · 사용자가 쓴 글자는 목록 파일에) · 시각 = 한국 시간 (같은 창에서는 늘 1씩 커져요)
   - 처음 생길 때 한 번 짓고 고칠 때는 그대로 덮어써요 · 새 파일은 늘 fnNew 로
   fnInfo(정보 …) 앞부분 · fnTail() 시각 + 무작위 (29글자) · fnNew(정보 …) 이름 (.json 없이) · fnParse(이름) → { info, ps: [정보 …], tail } */
let FN_LAST = 0;
function fnTail() {
    let ms = Date.now(); if (ms <= FN_LAST) ms = FN_LAST + 1; FN_LAST = ms;
    let r = ''; while (r.length < 12) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 252 && r.length < 12) r += (b % 36).toString(36);
    return new Date(ms + 9 * 3600e3).toISOString().replace(/\D/g, '').slice(0, 17) + r;
}
const fnInfo = (...ps) => ps.map(p => String(p == null ? '' : p).replace(/[^0-9A-Za-z가-힣]/g, '').slice(0, 40)).filter(Boolean).join('_');
const fnNew = (...ps) => fnInfo(...ps) + '-' + fnTail();
const FN_RE = /^([^-]+)-(\d{17}[0-9a-z]{12})(?:\.json)?$/;
function fnParse(n) { const m = FN_RE.exec(String(n || '')); return m ? { info: m[1], ps: m[1].split('_'), tail: m[2] } : null; }
/* 🖼 SVG → data 주소 하나 (도련 11-30 : 꼭 바꿔야 하는 글자만 · % # & " ' 줄바꿈 탭 → %XX · < > 띄어쓰기 · 한글은 그대로 = encodeURIComponent 보다 짧아요 · 앱 전체가 이것 하나) */
const svgData = s => 'data:image/svg+xml;charset=utf-8,' + String(s).replace(/[%#&"'\r\n\t]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'));
/* 🎬 그림 안에 그림 (도련 12-17 · 떡메 · 마테 움직임) : svg 그림을 <image> 로 넣으면 움직임이 멈춰요 (브라우저 규칙) → svg 글을 그대로 안에 넣어요 (id 는 겹치지 않게 앞에 표시) · svg 가 아니면 '' */
function svgText(u) {
    u = String(u || ''); if (!/^data:image\/svg\+xml/i.test(u)) return ''; const i = u.indexOf(','), h = u.slice(0, i), d = u.slice(i + 1);
    try { return /;base64/i.test(h) ? decodeURIComponent(escape(atob(d))) : decodeURIComponent(d); } catch (e) { return ''; }
}
function svgNest(u, w, h, pre) {
    const t = svgText(u), m = t && t.match(/<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/i); if (!m) return '';
    const k = (pre || 'n') + Math.random().toString(36).slice(2, 7) + '_', ids = new Set(); m[2].replace(/\bid="([^"]+)"/g, (_, x) => ids.add(x));
    let body = m[2]; ids.forEach(x => { const e = x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); body = body.replace(new RegExp(`\\bid="${e}"`, 'g'), `id="${k}${x}"`).replace(new RegExp(`url\\(\\s*['"]?#${e}['"]?\\s*\\)`, 'g'), `url(#${k}${x})`).replace(new RegExp(`(href)="#${e}"`, 'g'), `$1="#${k}${x}"`); });
    let a = m[1].replace(/\s(width|height|x|y|preserveAspectRatio)="[^"]*"/g, '');
    if (!/viewBox=/.test(a)) { const W = (m[1].match(/\bwidth="([\d.]+)/) || [])[1], H = (m[1].match(/\bheight="([\d.]+)/) || [])[1]; if (W && H) a += ` viewBox="0 0 ${W} ${H}"`; }
    return `<svg${a} x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none">${body}</svg>`;
}
/* ☁ 서버 부르기 한 곳 (도련 12-11 '서버가 꺼졌을 때 앱이 알아서 다시 · 안 되면 서버 상황을 말해 주기') : 말랑달콤 서버를 부르는 곳은 모두 srvFetch
   실패 (연결 안 됨 · 5xx) = 1초 · 2초 · 4초 뒤 다시 (서버를 올리는 몇 초는 모르고 지나가요) · 4xx = 그대로 돌려줘요 · 인터넷이 끊겼으면 바로 그만
   두 번 들어가면 안 되는 일 (편지 보내기 · 신고) = body 에 rq (srvRq()) → 서버가 같은 rq 는 한 번만 (api.js Store) · 안 되면 srvErrText(e) = 인터넷 / 서버 쉬는 중 구분 */
async function srvFetch(url, opt, o) {
    const waits = [1000, 2000, 4000]; let last = null;
    for (let i = 0; ; i++) {
        try { const r = await fetch(url, opt); if (r.status < 500 || r.status === 501) return r; last = Object.assign(new Error('server ' + r.status), { srv: true }); }
        catch (e) { last = e; if (typeof navigator !== 'undefined' && navigator.onLine === false) { e.offline = true; throw e; } if (e && e.name === 'AbortError') throw e; }
        if (i >= waits.length) break;
        if (o && o.onWait) try { o.onWait(i + 1); } catch (e) {}
        await new Promise(r => setTimeout(r, waits[i]));
    }
    last.srv = true; throw last;
}
const srvRq = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const srvErrText = e => e && e.offline ? '📶 인터넷 연결을 확인해 주세요' : '☁ 말랑달콤 서버가 잠깐 쉬는 중이에요 · 잠시 후 다시 해 주세요';
/* 🏷 화면 이름 한 곳 (도련 12-11 '외출이 23곳 · 한 곳에서 고치면 다 바뀌게') : js = TXT.이름 · index.html = data-txt="이름" (글자) · data-txt-node="이름" (아이콘 옆 이름 글자만) · data-txt-aria="이름" (읽어 주는 이름) → txtFill() 이 채워요
   ⚠ 이름 뒤 조사 (은/는 · 으로/로) = josa(TXT.이름, '은', '는') 로 (이름이 바뀌어도 맞게) · 공원 맵 간판 (img/world · 도구/AI도구/말랑거리) 은 그림이라 따로 다시 구워요 */
const TXT = { out: '외출', dollShop: '인형돌 공방', meet: '모임터' };
function txtFill(root) {
    (root || document).querySelectorAll('[data-txt]').forEach(e => { const v = TXT[e.dataset.txt]; if (v != null) e.textContent = (e.dataset.txtPre || '') + v; });
    (root || document).querySelectorAll('[data-txt-node]').forEach(e => { const v = TXT[e.dataset.txtNode], t = [...e.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (v != null && t) t.textContent = v; });   // 아이콘 · 작은 글 옆 이름 글자만
    (root || document).querySelectorAll('[data-txt-aria]').forEach(e => { const v = TXT[e.dataset.txtAria]; if (v != null) e.setAttribute('aria-label', v); });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => txtFill()); else txtFill();
/* 🛡 남이 만든 그림 주소 (도련 12-23 점검 · 공유 · 받기) : imgOk = 그림 글 모양만 (base64 그림 · 따옴표 없는 svg) · cssUrl = 스타일 url('…') 안에 넣을 때 (따옴표 · 역슬래시 막고 HTML 글자도) */
const imgOk = u => typeof u === 'string' && u.length < 16e6 && (/^data:image\/(png|webp|jpeg|gif);base64,[A-Za-z0-9+/=]+$/.test(u) || (/^data:image\/svg\+xml[;,]/.test(u) && !/["'\\`\r\n]/.test(u)));
const cssUrl = u => String(u == null ? '' : u).replace(/['"\\()\s]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const dayTime = t => { const d = new Date(+t || 0), h = d.getHours(); return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()} ${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`; };   // 📅 2027. 1. 6 오전 5:12
const htmlEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const josaOf = (w, a, b) => { w = String(w == null ? '' : w); const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 ? a : b; };
const josa = (w, a, b) => String(w == null ? '' : w) + josaOf(w, a, b);
const roOf = w => { const c = String(w == null ? '' : w).trim().slice(-1).charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 && c % 28 && c % 28 !== 8 ? '으로' : '로'; };   // 으로/로 (ㄹ 받침 = 로 · 길로 · 공방으로)
/* 🏪 상품점 시연 = 저장 없음 (도련 12-07 '시연만 · 저장되면 안 돼 · 모든 건 메모리 · 닫으면 메모리에서 지워져야') : 시연 창이 하나라도 열려 있으면 (html.shop-try)
     기기 기억(lsSet · prefSet) = 메모리에만 · 스티커 · 도안 만들기 · 버리기 (js/own.js) · 임시보관 (drive.js draftWrite) · 일기 저장 (pagesave.js saveData) · 소품 사진 (deskedit.js dkArtSave) = 안 해요
     시연 창 = 🪑 적용해보기 (desktry.js deskTrial · 소품 · 악세사리 · 벽지 · 책상판) · ✏️ 사용해보기 (gdtry.js) · 📖 펼쳐보기 (book.js bookTry) · 모두 닫히면 메모리를 비워요
     🔒 막는 곳 = js/trylock.js (저장하는 문을 잠가요 · 상품 코드는 아무것도 안 적어도 돼요) */
const SHOP_TRY = window.SHOP_TRY = { on: new Set(), mem: new Map(), st: new Map(), send: 0, desk: false };   // desk = 빈 책상을 쓰는 중 (js/desktry.js)
const SHOP_DESK = /^diary_(?:desk_|own$|type$|books$|cover_own$|refill_own$|case_own$|skin_own$)/;   // 책상 · 다이어리 설정 이름
function shopTryOn() { return SHOP_TRY.on.size > 0; }
function shopTry(name, on) { if (on) SHOP_TRY.on.add(name); else SHOP_TRY.on.delete(name); const o = shopTryOn(); document.documentElement.classList.toggle('shop-try', o); if (!o) { SHOP_TRY.mem.clear(); SHOP_TRY.st.clear(); tryFree(); } }
const shopTryErr = () => Object.assign(new Error('shop-try'), { code: 'try' });   // 🏪 시연 중 저장 = 이 오류 (js/own.js ownErrText 가 알아들어요)
const shopTryStop = () => { if (shopTryOn()) throw shopTryErr(); };            // 저장하는 함수 맨 앞에 한 줄
function lsGet(k, d) { if (SHOP_TRY.on.size && SHOP_TRY.mem.has('ls:' + k)) { const v = SHOP_TRY.mem.get('ls:' + k); return v == null ? d : v; } try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
function lsSet(k, v) { if (SHOP_TRY.on.size) { SHOP_TRY.mem.set('ls:' + k, v); return; } try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

/* 🕘 시계 한 곳 (도련 11-13 · 🌏 해외 서비스 때 여기 한 곳만 고치면 다 같이) : 다이어리의 '오늘 · 하루 한 번' 기준 시간대 = DIARY_TZ
   - 지금 = 🇰🇷 한국 (자정에 하루가 바뀌어요) · 선물 · 캡슐 · 공지 · 기간 상품 · 백업 하루 한 번 … 모두 이것만 써요
   - 다이어리 페이지 날짜(오늘 페이지 · 달력)는 기기 시계 그대로 (그 나라 날짜 · 해외도 맞아요)
   - tzNow() = 그 시간대의 지금 (getUTC… 로 읽어요) · tzDay() = 'YYYY-MM-DD' · tzMD() = 'MM-DD' · tzText(시각, 꼴) = 그 시간대 글자 */
const DIARY_TZ = { name: 'Asia/Seoul', h: 9 };
const tzNow = () => new Date(Date.now() + DIARY_TZ.h * 3600000);
const tzDay = () => tzNow().toISOString().slice(0, 10);
const tzText = (t, o) => new Date(t).toLocaleString('ko-KR', Object.assign({}, o, { timeZone: DIARY_TZ.name }));
const ymd = (d, sep = '-') => { d = d || new Date(); const z = n => String(n).padStart(2, '0'); return d.getFullYear() + sep + z(d.getMonth() + 1) + sep + z(d.getDate()); };   // 📅 기기 날짜 글자 (다이어리 페이지 날짜 · 'YYYY-MM-DD' · sep 로 '.' '. ')

/* 📦 쓸 때 읽는 코드 하나로 (도련 12-05 · 효율 정리 3단계 '가끔 쓰는 방은 들어갈 때') : 처음 켤 때 안 읽고 그 방에 들어갈 때 한 번만 읽어요
   - JS_LAZY = 묶음 이름 → 파일 (js/ 아래 · .js 빼고 · 차례대로) · 파일 주소(?v= 지문) = index.html <template id="keepFiles"> 한 곳 (sw.js 보관 · ai_zip 지문)
   - jsNeed(묶음) → 다 읽으면 끝나는 약속 (같은 묶음은 한 번만 · 못 읽으면 다음에 다시)
   - JS_GO = 들어가는 함수 : 부르면 묶음을 읽고 → 진짜 함수 (진짜가 이 이름을 덮어써요) · 값이 함수면 = 아직 안 읽었을 때 그것만 (닫기 · 고침 확인 = 열린 적 없으니 할 일 없음)
   - 새 방 = JS_LAZY 한 줄 + JS_GO 한 줄 + index.html 은 <script> 대신 keepFiles 에 */
const JS_LAZY = {
    paint: ['xform', 'paperview', 'shapekit', 'glshape', 'envfx', 'envfxmore', 'nodefx', 'stackfx', 'mocore', 'glmotion', 'stackmo', 'padpaint', 'pplayer', 'ppcolor', 'ppshape', 'ppblock', 'pplag', 'ppcurve', 'pphandle', 'ppui', 'ppview', 'ppbrush', 'ppvec', 'pptouch', 'ppfx', 'ppstack', 'pphist', 'ppprops', 'ppbake', 'ppseal', 'ppsize', 'ppsave', 'ppdraft', 'ppmemo', 'padtourview', 'padtour'],      // 🎨 그림판 (🧻 paperview = 종이 보기 · 모션과 한 벌 · 🧩🌀 cssblocks · svgblocks = 숨긴 CSS · SVG 레이어 · 앱 열 때 안 불러요 12-23) · 🪜 징검다리 창 (12-17) · 🕹 xform = 조절 틀 하나 (모션도 같이 · 12-20) · 💠 shapekit = 도형 엔진 (12-20) · 🎓 따라 보기
    prop: ['shapekit', 'print3d', 'propmaker'],                                                         // 🪑 소품 앱 (컴퓨터 · js/tablet.js wsProp · 도련 12-28)
    nodemake: ['nodemake'],                                                      // 🧩 부품 만들기 창 (＋ 부품 만들기를 누를 때)
    trace: ['paint_render', 'trace1', 'trace_line'],                             // 🌀 트레이싱 엔진 (그림판 안에서)
    envfx: ['envfx', 'envfxmore', 'nodefx', 'stackfx', 'mocore', 'glmotion', 'stackmo'],   /* 🎬 mocore · glmotion · stackmo = 필터 모션 부품 (예전 모션 코드 그대로) */                                                          // 🪞 필터 엔진만 (js/fxlive.js · 필터 스티커가 보일 때)
    puppet: ['puppet-data', 'puppet', 'puppet-play'],                                                          // 🎭 인형극
    charmove: ['glrun', 'char-move', 'char-parts', 'char-room'],                                            // 🪄 캐릭터 움직이기
    glshape: ['shapekit', 'nodefx', 'glshape'],                                            // ⚡ 모양 스티커 (js/fxlive.js · 레시피 스티커가 보일 때)
    fortune: ['fortune'],                                                        // 🔮 포춘카드
    tojeong: ['lib/korean-lunar-calendar.min', 'tojeong'],                       // ☀️ 토정비결 (음력)
    dream: ['dream-data', 'dream'],                                              // 🌙 꿈해몽 (상징 사전)
    namematch: ['namematch'],                                                    // 🦉 이름 궁합
    dollbase: ['doll-base-edit-html', 'doll-base-edit']                          // 🧸 내 기본몸 편집기 (상품공방과 같은 편집기 · 도련 12-13)
};
const JS_GO = {
    paint: { ppOpen: null, ppClose: () => {}, ppDirty: () => false, ppDiscard: () => {}, ppSaveDraft: () => true },
    prop: { propOpen: null, propStop: () => {}, propDirty: () => false, propEmpty: () => true, propSaveDraft: () => true },
    puppet: { openPuppetShow: null }, charmove: { openCharMove: null, cmvDress: null },
    fortune: { openFortuneCard: null }, tojeong: { openTojeong: null }, dream: { openDream: null }, namematch: { openNameMatch: null }, dollbase: { dollBaseEditOpen: null }
};
const JS_ONCE = {}, JS_FILE = {};
const jsSrc = n => { const t = document.getElementById('keepFiles'), s = t && t.content.querySelector(`script[src^="js/${n}.js?"]`); return s ? s.getAttribute('src') : 'js/' + n + '.js'; };
function jsNeed(g) {
    if (!JS_LAZY[g]) return Promise.reject(new Error('jsNeed ' + g));
    if (!JS_ONCE[g]) JS_LAZY[g].forEach(n => { if (JS_FILE[n]) return; const l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = jsSrc(n); document.head.appendChild(l); });   // ⚡ 한꺼번에 받아 두고 차례대로 켜요 (도련 2027-01-01 · 파일이 많아도 안 느리게)
    return JS_ONCE[g] || (JS_ONCE[g] = JS_LAZY[g].reduce((q, n) => q.then(() => JS_FILE[n] || (JS_FILE[n] = new Promise((ok, no) => {   // 같은 파일은 묶음이 달라도 한 번만 (두 번 읽으면 셰이더 판이 두 벌 생겨요 · 12-26)
        const s = document.createElement('script'); s.src = jsSrc(n); s.onload = ok; s.onerror = () => { delete JS_ONCE[g]; delete JS_FILE[n]; no(new Error('📦 못 읽었어요 ' + n)); }; document.head.appendChild(s);
    }))), Promise.resolve()));
}
Object.keys(JS_GO).forEach(g => Object.keys(JS_GO[g]).forEach(name => {
    const idle = JS_GO[g][name], stub = function (...a) {
        if (idle && !JS_ONCE[g]) return idle(...a);
        return jsNeed(g).then(() => window[name] !== stub ? window[name](...a) : undefined, e => { console.warn(e); if (window.showWarn) showWarn('인터넷 연결을 확인해 주세요<br><small>필요한 화면을 불러오지 못했어요</small>'); });
    };
    window[name] = stub;
}));

/* 🧰 자잘한 공용 도구 (도련 11-13 · 파일마다 같은 걸 만들지 않기 · 파일 안 옛 이름은 이것을 가리키기만 해요) */
const waitMs = ms => new Promise(r => setTimeout(r, ms));                      // ⏳ 기다리기
/* 🔁 다시 해 보기 (도련 11-25 · 공통) : fn 이 실패하면 1 · 2 · 4초 쉬고 다시 (모두 4번 · sw.js retry 와 같은 간격) · 마지막 실패는 그대로 던져요 · again(e) = 다시 해 볼 실패인지 (없으면 모두) */
const RETRY_WAIT = [1000, 2000, 4000];
async function retryN(fn, again) { for (let i = 0; ; i++) { try { return await fn(i); } catch (e) { if (i >= RETRY_WAIT.length || (again && !again(e))) throw e; await waitMs(RETRY_WAIT[i]); } } }
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));                        // 범위 안으로
function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }   // 📳 떨림 (안 되는 기기는 그냥 지나가요)
const calmMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;   // ✨ 움직임 줄이기 켰나요
/* 📊 저장 게이지 = 하나 (도련 11-23 · 1421 '공통 기능은 하나로' · ✅ 다이어리 완료 js/pagedone.js · 🎨 도안완료 js/padpaint.js · 🚪 내 방 나가기 js/roomexit.js · css/style.css .mg-*)
     gaugeBar() = 막대 글 (분홍 빗금 · 흐르기) · gaugeSet(상자, 0~100) = 채우기 · gaugeOpen(제목, 작은 글, id) = 덮개 + 상자 → { el, set(p, 제목), close() } */
const gaugeBar = () => '<span class="mg-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></span>';
function gaugeSet(root, p) {
    const b = root && (root.classList.contains('mg-bar') ? root : root.querySelector('.mg-bar')); if (!b) return;
    p = Math.round(Math.max(0, Math.min(100, +p || 0))); b.firstElementChild.style.width = p + '%'; b.setAttribute('aria-valuenow', p);
}
function gaugeOpen(title, sub, id) {
    if (id) { const o = document.getElementById(id); if (o) o.remove(); }
    const el = document.createElement('div'); el.className = 'mg-gauge'; if (id) el.id = id;
    el.innerHTML = `<div class="mg-gbox"><b></b>${gaugeBar()}<small></small></div>`;
    el.querySelector('b').textContent = title || ''; el.querySelector('small').textContent = sub || '';
    document.body.appendChild(el);
    return { el, set: (p, t) => { if (t != null) el.querySelector('b').textContent = t; gaugeSet(el, p); }, close: () => el.remove() };
}
/* ⏳ 기다리는 곳 게이지 = 하나 (도련 11-30 '사용자가 기다려야 하는 모든 곳 · 화면 가운데') : 0.3초 넘게 걸릴 때만 떠요 (금방 끝나면 안 보여요)
   gaugeWait(제목, 작은 글) → { set(p, 제목), close() } · p 를 모르면 = 천천히 차올라요 (90% 까지) · p (0~100) 를 주면 그 값 · 닫을 때 100% 를 잠깐 보여 줘요
   gaugeDo(제목, 작은 글, job(set)) = job 이 끝나면 (실패해도) 닫아요 → job 의 결과 */
function gaugeWait(title, sub, lock) {
    let G = null, p = 0, real = false, off = false, tick = 0, unlock = null;
    const show = () => { if (off || G) return; G = gaugeOpen(title, sub || '잠깐만 기다려 주세요'); G.set(p); tick = setInterval(() => { if (!real && G) { p += (90 - p) * .05; G.set(p); } }, 200); };
    const tm = setTimeout(show, 300);
    const hide = () => { off = true; clearTimeout(tm); clearInterval(tick); if (G) { const g = G; G = null; g.set(100); setTimeout(() => g.close(), 220); } };
    /* 🔒 lock (도련 12-07 '받는 동안 화면 고정 · 하나 끝나고 다음 일') = 누른 순간부터 끝날 때까지 터치 · 클릭 · 키가 아무 데도 안 가요 (묻는 창 #customAlertModal 만 돼요)
         lock.ms (기본 20초) 넘게 걸리거나 인터넷이 끊기면 = 게이지를 닫고 화면을 풀고 📶 연결 안내 (하던 일은 뒤에서 마저 · 먹통이 되지 않게) */
    if (lock) {
        const EV = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'touchstart', 'touchend', 'keydown'];
        const stop = e => { if (e.target && e.target.closest && e.target.closest('#customAlertModal')) return; e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
        EV.forEach(t => addEventListener(t, stop, { capture: true, passive: false }));
        let lim = 0; const arm = () => { lim = setTimeout(() => { const a = document.getElementById('customAlertModal'); if (a && a.style.display === 'flex') arm(); else fail(); }, lock.ms || 20000); };   // 묻는 창에 답하는 동안은 기다려요
        const fail = () => { if (!unlock) return; unlock(); hide(); if (window.showWarn) showWarn('📶 인터넷이 느리거나 끊겼어요.<br>연결을 확인해 주세요.<br><span style="font-size:12px;color:#888;">받던 것은 연결되면 마저 받아요</span>'); };
        unlock = () => { EV.forEach(t => removeEventListener(t, stop, true)); clearTimeout(lim); removeEventListener('offline', fail); unlock = null; };
        arm(); addEventListener('offline', fail);
    }
    return {
        set(v, t) { if (t != null) title = t; if (v != null) { real = true; p = v; } if (G) G.set(p, t); },
        close() { if (unlock) unlock(); hide(); }
    };
}
async function gaugeDo(title, sub, job) { const g = gaugeWait(title, sub); try { return await job(g.set); } finally { g.close(); } }
function mkCanvas(w, h, up) { const c = document.createElement('canvas'), f = up ? Math.ceil : Math.round; c.width = Math.max(1, f(w)); c.height = Math.max(1, f(h)); return c; }   // 🖼 빈 그림판 (up = 올림)
function tintCanvas(src, fill) { const c = mkCanvas(src.width, src.height), d = c.getContext('2d'); d.drawImage(src, 0, 0); d.globalCompositeOperation = 'source-in'; d.fillStyle = fill; d.fillRect(0, 0, c.width, c.height); return c; }   // 🎨 그림 모양대로 한 색
function rrPath(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }   // ▢ 둥근 네모 길
/* ⚡ 그래픽 장치 열기 하나로 (도련 2027-01-02 · 🌙 방 불 roomdark · 펼친 다이어리 bookdark · 📌 뱃지 pinfx 가 같이) : 화면을 꽉 채우는 네모 하나에 그리는 셰이더
   FS = 글 하나 또는 { 이름: 글 } · o = { name 오류 때 이름, alpha 비치는 그림판, vs 꼭짓점 글 (기본 = v 0~1), lost 장치가 끊겼을 때, lazy 처음 쓸 때 하나씩 준비 (켤 때 안 멈칫하게) } → { g, cv, P: { 이름: { P, u(이름) } }, u 하나일 때 } · 못 열면 null */
function glOpen(FS, o) {
    const cv = document.createElement('canvas'), g = cv.getContext('webgl2', { alpha: !!o.alpha, antialias: false }); if (!g) return null;
    const one = typeof FS === 'string', X = { g, cv, P: {} }, all = one ? { main: FS } : FS, vs = o.vs || '#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}';
    const mk = k => {
        const P = g.createProgram(), u = {};
        for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, all[k]]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) console.error('⚡', o.name, k, g.getShaderInfoLog(h)); g.attachShader(P, h); }
        g.bindAttribLocation(P, 0, 'p'); g.linkProgram(P); return { P, u: n => n in u ? u[n] : (u[n] = g.getUniformLocation(P, n)) };
    };
    for (const k in all) if (o.lazy) Object.defineProperty(X.P, k, { configurable: true, get() { const v = mk(k); Object.defineProperty(X.P, k, { value: v }); return v; } }); else X.P[k] = mk(k);
    if (one) { g.useProgram(X.P.main.P); X.u = X.P.main.u; }
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    cv.addEventListener('webglcontextlost', () => o.lost(X)); return X;
}
function glTex(g, src, pre, mip) {                                          // 그래픽 그림 한 장 : src = 그림 · 그림판 또는 [폭, 높이, 값] · pre = 비침을 미리 곱하기 · mip = 작은 그림들도 (흐릴 때)
    const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pre);
    if (Array.isArray(src)) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, src[0], src[1], 0, g.RGBA, g.UNSIGNED_BYTE, src[2] || null); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
    if (mip) g.generateMipmap(g.TEXTURE_2D); return t;
}
const loadImgP = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });   // 🖼 그림 불러오기 (실패 = 거절)
const loadImgOk = src => new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });   // 🖼 그림 불러오기 (실패 = null · 도련 12-02 공통으로 모음)
function snapShow(w) { w.style.transition = 'none'; w.classList.remove('hide'); void w.offsetWidth; w.style.transition = ''; }   // ⚡ 움직임 없이 바로 보이기 · 숨기기 (기계 창 공통 · 12-02)
function snapHide(w) { w.style.transition = 'none'; w.classList.add('hide'); void w.offsetWidth; w.style.transition = ''; }
/* 🔘 스트랩 (끈 똑딱이 · 📔 겉표지 js/dystrap.js · 📚 책 엔진 js/book.js 가 같이 · 도련 12-02 공통으로 모음) : 이 기기 malang_strap { key: 0 = 풀림 } · 처음 = 잠김 */
const STRAP_LS = 'malang_strap';
const strapIsOpen = key => { const m = lsGet(STRAP_LS, {}); return !!m && typeof m === 'object' && m[key] === 0; };
function strapPut(key, open) { const m0 = lsGet(STRAP_LS, {}), m = m0 && typeof m0 === 'object' ? m0 : {}; if (open) m[key] = 0; else delete m[key]; lsSet(STRAP_LS, m); }
function strapDrag(e, band, host, done) {                                // 끈 끌기 : 오른쪽 = 풀기 · 왼쪽 = 잠그기 · host = open · drag · snap 붙는 것 · done(열림) = 바뀌었을 때만
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const o0 = host.classList.contains('open'), w = band.getBoundingClientRect().width || 70, x0 = e.clientX; let r = o0 ? 180 : 0;
    try { band.setPointerCapture(e.pointerId); } catch (er) {}
    host.classList.add('drag');
    const F = band._flex, x9 = F ? (o0 ? 166 : -138) - (e.clientX - F.cv.getBoundingClientRect().left) / F.unit() + 170 : 0; let off = o0;   // 🧥 커버 끈 = 말랑한 띠 (js/dycase.js ckFlex) : 조금 당기면 버티다 → 똑 떨어지고 → 끝이 손가락을 따라오며 펴져요
    const flex = ev => { const dx = ev.clientX - x0; if (!off) { if (dx < 12) { F.tug(clampN(dx / 12, 0, 1)); return; } off = true; if (window.strapSnd) strapSnd(); } F.tip((ev.clientX - F.cv.getBoundingClientRect().left) / F.unit() - 170 + x9); };
    const mv = ev => { if (ev.pointerId !== e.pointerId) return; if (F) { flex(ev); r = F.to * 180; return; } r = clampN((o0 ? 180 : 0) + (ev.clientX - x0) / w * 180, 0, 180); host.style.setProperty('--sr', r.toFixed(1) + 'deg'); };
    const up = ev => {
        if (ev.pointerId !== e.pointerId) return;
        band.removeEventListener('pointermove', mv); band.removeEventListener('pointerup', up); band.removeEventListener('pointercancel', up);
        host.classList.remove('drag'); host.style.removeProperty('--sr');
        if (F) { const open = o0 ? r > 110 : off && r > 12; F.go(open); if (open !== o0) { host.classList.toggle('open', open); done(open, true); } return; }   // 소리 = 떨어질 때 · 채워질 때 (ckFlex)
        const open = r > 90; if (open === o0) return;
        host.classList.toggle('open', open); rePop(host, 'snap'); done(open);
    };
    band.addEventListener('pointermove', mv); band.addEventListener('pointerup', up); band.addEventListener('pointercancel', up);
}
function strapNudgeFx(book, strap) { if (book) { rePop(book, 'cv-nudge'); clearTimeout(book._nt); book._nt = setTimeout(() => book.classList.remove('cv-nudge'), 450); } if (strap) { const F = strap._flex || (strap.querySelector('.cv-band') || {})._flex; if (F) F.nudge(); else rePop(strap, 'hint'); } }   // 잠긴 채 열면 = 들썩 + 끈 반짝

/* 🔊 떼는 소리 하나 (도련 11-13 · 🏷️ 씰 · 🧩 조각봉투 · 🍡 떡메가 같이 써요) : 사각사각 이어지는 잡음 · 돌려주는 함수(v) = 크기 (0 = 조용)
   o = { hz: 소리 높이, q, hit: 굵은 알갱이 비율, lo: 나머지 알갱이 크기 } · 소리 설정을 따라요 (js/sound.js sndFx · sndOut) */
function scrubSound(o) {
    let g = null;
    return v => {
        if (!g && !v) return;
        const ac = typeof sndFx === 'function' ? sndFx() : null;
        if (!ac) { if (g) g.gain.value = 0; return; }
        if (!g) {
            const buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = buf.getChannelData(0);
            for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < o.hit ? 1 : o.lo);
            const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
            const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = o.hz; bp.Q.value = o.q;
            g = ac.createGain(); g.gain.value = 0; src.connect(bp).connect(g).connect(sndOut()); src.start();
        }
        g.gain.setTargetAtTime(v, ac.currentTime, .03);
    };
}
/* ✋ 손에 든 도구 = 끝(tip)이 마우스 자리에 (도련 11-13 · 🪑 공중에 뜬 문구 · ✏️ 다이어리 위 문구 같이) : el 의 left · top 을 정해요
   tip = 그림 왼쪽 위에서 끝까지 [x, y] · deg = 그림이 돌아간 각도 (돌아간 만큼 끝 자리도 돌려서 맞춰요) */
function tipPlace(el, x, y, tip, deg) {
    const a = (deg || 0) * Math.PI / 180, t = tip || [0, 0], ox = t[0] * Math.cos(a) - t[1] * Math.sin(a), oy = t[0] * Math.sin(a) + t[1] * Math.cos(a);
    el.style.left = (x - ox) + 'px'; el.style.top = (y - oy) + 'px';
}
/* ✨ 톡 다시 (CSS 움직임을 처음부터 다시 · 깜박 · 톡 튀기) */
function rePop(el, cls = 'pop') { if (!el) return el; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); return el; }
/* ✨ 잠깐 보이기 (말풍선 · 알림이 같이 써요) : cls 를 다시 붙여 톡 튀게 → ms 뒤에 빼요 (다시 부르면 시간은 처음부터) */
function popFor(el, ms, cls = 'on') { rePop(el, cls); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove(cls), ms); return el; }
/* 💬 말풍선 하나 (도련 11-13 · 🪡 핀셋 · 🕳️ 펀칭기 · 🪑 책상 문구가 같이 써요 · 모양은 각자 클래스 그대로)
   id = 말풍선 자리 (없으면 만들어요) · cls = 모양 · (x, y) = 가리킬 곳 · 화면 밖으로 안 나가게
   o = { min: 반너비 최소 (말 길이를 재요) · half: 반너비 고정 · dy: 위로 띄우기 · top: 맨 위 한계 (함수면 말풍선을 받아요) · ms: 떠 있는 시간 · noTop: 높이는 그대로 } */
function bubbleAt(id, cls, t, x, y, o) {
    o = o || {}; let b = document.getElementById(id);
    if (!b) { b = document.createElement('div'); b.id = id; b.className = cls; document.body.appendChild(b); }
    b.textContent = t;
    const hw = o.half != null ? o.half : Math.max(o.min || 0, b.offsetWidth / 2 + 8), top = typeof o.top === 'function' ? o.top(b) : (o.top || 0);
    b.style.left = Math.max(hw, Math.min(innerWidth - hw, x)) + 'px'; if (!o.noTop) b.style.top = Math.max(top, y - (o.dy || 0)) + 'px';
    return popFor(b, o.ms || 1600);
}
/* 💬 안내 한 줄 톡 (떼기 화면들 · 같은 글이면 그대로) : e = 글 자리 · S = 그 화면 상태 (S.hint 에 지금 글) */
function hintPop(e, S, h) { if (!e || S.hint === h) return; S.hint = h; e.innerHTML = h; rePop(e); }

/* 🖼 장소 그림 = 화면을 꽉 채워요 (도련 10-31 · 기본상품점처럼 · 남는 곳 · 흐린 배경 없이) : 넘치는 쪽은 잘라요
   focus = [왼, 오른, 위, 아래] 꼭 보여야 하는 곳 (그림 px) → 잘리는 자리를 그쪽으로 밀어요 · 화면이 focus 보다 좁으면 focus 가운데
   돌려주는 것 { s: 배율, x, y: 그림 왼쪽 위의 화면 자리 } */
function coverFit(W, H, focus) {
    const s = Math.max(innerWidth / W, innerHeight / H), vw = innerWidth / s, vh = innerHeight / s;
    const pick = (len, v, a, b) => { let o = (len - v) / 2; if (a != null) { if (b - a <= v) o = Math.min(Math.max(o, b - v), a); else o = (a + b - v) / 2; } return Math.max(0, Math.min(len - v, o)); };
    const f = focus || [];
    return { s, x: -pick(W, vw, f[0], f[1]) * s, y: -pick(H, vh, f[2], f[3]) * s };
}
/* 🏘️ 장소로 들어가는 연출 하나 (도련 11-10 · 땜질 말고 한 곳 · 예전엔 장소마다 같은 코드를 따로 가졌어요)
   길 → 그 자리로 빨려 들어가며 빛 (📅 달력 · 🎁 캡슐기계 · 💌 우체통 · 📸 포토부스) · 문 → 문 안으로 (🔮 타로카페 · 🕹️ 오락실) · 방은 뒤에서 미리 열어 둬요
   o = { id, cls (바깥 클래스 · 첫 이름 + '-in' = 안쪽 · 연출 = 각 css), step ('go' 길 · 'enter' 문), wait (그림을 보여 주는 ms), snd (소리 함수 이름),
         sign: { cls, text } (문 위 글자), land / port = { img, W, H, focus: [x0, x1, y0, y1] (늘 보일 곳), at: [x, y] (들어갈 곳), sign: [x, y, 글자 크기] } }
   💻 📲 = land (가로 그림) · 📱 = port (세로 그림 · js/uimode.js UI.pick) · ✨ 움직임 줄이기면 안 해요
   ⏳ 여는 함수는 먼저 await placeReady(o) (그림이 준비된 뒤에 = 단색 없이 그림째로 한꺼번에 · 도련 11-23)
/* 🖼 그림 준비되면 (도련 11-23 · 연출 화면 공용 : 단색 바탕이 먼저 보이지 않게 그림이 다 그려질 준비가 된 뒤에 화면을 띄워요)
   picReady(src, max) = 그 그림을 받아 그릴 준비까지 (한 번 받은 그림은 기억 · 실패하면 다음에 다시) · 늦으면 max ms (기본 1초) 에서 그냥 넘어가요 (멈춘 것처럼 보이지 않게)
   그림 파일은 index.html 🖼 keepFiles 목록에 있어야 기기 보관함에 남아요 (sw.js) */
const PIC_OK = new Map();
function picReady(src, max) {
    if (!src) return Promise.resolve();
    let p = PIC_OK.get(src);
    if (!p) {
        const im = new Image(); im.src = src;
        p = (im.decode ? im.decode() : new Promise((ok, no) => { im.onload = ok; im.onerror = no; })).catch(() => { PIC_OK.delete(src); });
        PIC_OK.set(src, p);
    }
    return Promise.race([p, waitMs(max == null ? 1000 : max)]);
}
window.picReady = picReady;
/* 👉 끌어다 놓기 안내 = 하나 (도련 11-24 · 1453 · 1455 · 🤍 이형지북 종이 → 🟩 매트 · 🧩 바인더 조립 표지 → 작업대) : 위 = 바구니에서 넘어가는 굽은 화살표 (끝이 아래) · 그 아래 = 말풍선 (살랑 · 눌리지 않아요)
     dragGuide(글, 자리 클래스) → html · 모양 = css/anime.css .drag-guide · 자리 (left · top) 는 부르는 쪽 클래스로 */
function dragGuide(txt, cls) {
    const P = 'M14 84C34 22 118 6 158 58';
    return `<div class="drag-guide ${cls || ''}" aria-hidden="true"><svg viewBox="0 0 190 104"><path d="${P}" fill="none" stroke="#8d6f7f" stroke-width="17" stroke-linecap="round"/><path d="${P}" fill="none" stroke="#ff8fb4" stroke-width="11" stroke-linecap="round"/><path d="M140 54L178 56L160 96Z" fill="#ff8fb4" stroke="#8d6f7f" stroke-width="3" stroke-linejoin="round"/></svg><b>${txt}</b></div>`;
}
window.dragGuide = dragGuide;
/* placeReady(o) = 장소 여는 함수 맨 앞에서 (placeGo 와 같은 o) : 그 장소 첫 그림이 준비될 때까지 기다려요 · 기다리는 중에 또 누르면 false (두 번 열리지 않게) */
const placeWait = {};
async function placeReady(o) {
    if (placeWait[o.id]) return false;
    if (calmMotion()) return true;
    placeWait[o.id] = true;
    try { await picReady(UI.pick(o.land, o.port).img); } finally { placeWait[o.id] = false; }
    return true;
}
window.placeReady = placeReady;
const placeBusy = {};
function placeGo(o) {
    if (placeBusy[o.id] || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let d = document.getElementById(o.id);
    if (!d) {
        d = document.createElement('div'); d.id = o.id; d.className = o.cls;
        d.innerHTML = `<div class="${o.cls.split(' ')[0]}-in"><img alt="" draggable="false">${o.sign ? `<div class="${o.sign.cls}">${o.sign.text}</div>` : ''}</div>`;
        document.body.appendChild(d);
    }
    placeBusy[o.id] = true;
    const v = UI.pick(o.land, o.port), im = d.querySelector('img'), inn = d.firstElementChild, step = o.step || 'go';
    if (im.getAttribute('src') !== v.img) im.setAttribute('src', v.img);
    const { s, x, y } = coverFit(v.W, v.H, v.focus);
    Object.assign(im.style, { width: v.W * s + 'px', height: v.H * s + 'px', left: x + 'px', top: y + 'px' });
    const ox = x + v.at[0] * s, oy = y + v.at[1] * s;
    inn.style.transformOrigin = `${ox}px ${oy}px`; inn.style.setProperty('--lx', ox + 'px'); inn.style.setProperty('--ly', oy + 'px');   // 빛도 그 자리에서 번져요
    if (o.sign && v.sign) Object.assign(inn.lastElementChild.style, { left: x + v.sign[0] * s + 'px', top: y + v.sign[1] * s + 'px', fontSize: v.sign[2] * s + 'px' });
    d.classList.remove(step, 'leave'); d.classList.add('on');
    const go = () => {
        if (o.snd && window[o.snd]) window[o.snd]();
        d.classList.add(step);
        setTimeout(() => { d.classList.add('leave'); setTimeout(() => { d.classList.remove('on', step, 'leave'); placeBusy[o.id] = false; }, 400); }, 1700);
    };
    const start = () => setTimeout(go, o.wait || 750);
    if (im.complete) start(); else im.addEventListener('load', start, { once: true });
}
window.placeGo = placeGo;
/* 🌫 부드러운 화면 전환만 (도련 12-19 · 1918 : 길 그림 연출을 끈 장소 = 길 그림 없이 화면 전환 → 장소) : 장소 여는 함수 맨 앞에서 const done = await placeVeil(id, 색)
     화면이 그 색 빛으로 스르르 덮이면 (.32초) 돌아와요 → 장소를 열고 done() = 빛이 걷히며 장소가 보여요 · 기다리는 중에 또 누르면 false · ✨ 움직임 줄이기 = 바로 (빈 함수) */
const placeVeilBusy = {};
async function placeVeil(id, col) {
    if (calmMotion()) return () => {};
    if (placeVeilBusy[id]) return false;
    placeVeilBusy[id] = true;
    let d = document.getElementById('placeVeil');
    if (!d) { d = document.createElement('div'); d.id = 'placeVeil'; d.className = 'place-veil'; document.body.appendChild(d); }
    d.style.setProperty('--pv', col || '#fbe3ee'); d.classList.remove('out'); d.classList.add('on');
    await waitMs(320);
    return () => { d.classList.add('out'); setTimeout(() => { d.classList.remove('on', 'out'); placeVeilBusy[id] = false; }, 560); };
}
window.placeVeil = placeVeil;
/* 🏘️ 장소 틀 공용 (도련 11-10 · 📅 달력 · 🔮 타로 · 💌 우체통 · 🕹️ 오락실 · 📸 포토부스 · 🎁 캡슐기계) : 장소 파일은 placeAdd 로 자기 값만 알려 줘요
   - 들어갈 때 placeIn('cal-on', 'tarot-on') = 이동 · 카페 창을 닫고 body 표시 (cal-on = 장소에 있어요 · 이동 창 · 책상 버튼 숨김) · 나올 때 placeOut(같은 것)
   - 화면 크기가 바뀌면 지금 장소의 fit · Esc = 장소가 먼저 쓰지 않으면 🚪 내 방(다이어리)으로 (예전엔 장소마다 따로 가졌어요)
   p = { on: () => 지금 이 장소, fit, close, esc: () => true = Esc 를 장소가 썼어요 (안쪽 창 닫기 · 그 장소는 Esc 안 받기) } */
const PLACES = [];
function placeAdd(p) { PLACES.push(p); }
function placeIn(...cls) { if (typeof closeModal === 'function') { closeModal('serviceModal'); closeModal('moveModal'); } if (cls.length) document.body.classList.add(...cls); }
function placeOut(...cls) { document.body.classList.remove(...cls); }
addEventListener('resize', () => PLACES.forEach(p => { if (p.on()) p.fit(); }));
document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || document.querySelector('.modal[style*="flex"]')) return;
    const p = PLACES.find(x => x.on()); if (!p || (p.esc && p.esc())) return;
    if (window.deskGoRoom) deskGoRoom(); else p.close();
});
window.placeAdd = placeAdd; window.placeIn = placeIn; window.placeOut = placeOut;
function fnv32(t, h0) { t = String(t == null ? '' : t); let h = h0 == null ? 2166136261 : h0; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h; }   // 🔢 FNV-1a 한 곳 (12-02 · 부르는 곳마다 >>> 0 · 모양은 그대로)
function strFp(t) { t = t == null ? '' : String(t); const h = fnv32(t); return t.length + ':' + (h >>> 0).toString(36); }   // FNV-1a

/* 🫧 memIdb(이름) = 메모리 IndexedDB 흉내 (도련 12-02 '로그인 없이 다꾸하기 = 다꾸는 하지만 앱을 끄면 다 날아가요 · 기기 저장 코드는 지우지 말고 브라우저 저장만 막아줘')
   - 진짜 IndexedDB 와 같은 모양 : db.transaction(이름, 모드) → objectStore → get · put · delete · getAll · getAllKeys · count · clear (요청 = onsuccess · 거래 = oncomplete)
   - 로그인 없이 쓰는 동안 (dvNoSave()) : 🏠 다꾸 원본 (devsave.js dvDb) · 📚 보낼 함 (coll.js collDb · 사본은 로그인 없이면 원래 안 만들어요) · 💾 다이어리 임시저장 (pagedone.js) · 🎨 그림판 임시보관 (draft.js ppdb) · 📄 내 종이 (ownuse.js ownPdb) · ⏳ 못 올린 것 (pend.js pendDb) 이 진짜 대신 이걸 받아요
   - 이 창에만 · 새로고침 · 앱을 끄면 사라져요 (빠른 로딩 사본 = 상품 그림 · 목록 등은 그대로 브라우저에) */
const MEM_IDB = new Map();
function memIdb(name) {
    if (!MEM_IDB.has(name)) MEM_IDB.set(name, new Map());
    const S = MEM_IDB.get(name), st = n => { if (!S.has(n)) S.set(n, Object.assign(new Map(), { ai: 0 })); return S.get(n); };   // ai = 자동 번호 (add · autoIncrement)
    const nk = k => (typeof k === 'string' ? 's' + k : 'j' + JSON.stringify(k)), cp = v => { try { return v && typeof v === 'object' ? structuredClone(v) : v; } catch (e) { return v; } };
    return {
        name, objectStoreNames: { contains: () => true, length: S.size, [Symbol.iterator]: () => S.keys() }, close() {}, createObjectStore: n => st(n),
        transaction(names, mode) {
            const t = { mode, oncomplete: null, onerror: null, onabort: null }; let live = 0, done = false;
            const fin = () => { if (done || live) return; done = true; setTimeout(() => t.oncomplete && t.oncomplete({ target: t }), 0); };
            const req = f => { const q = { result: undefined, readyState: 'pending', transaction: t }; live++; queueMicrotask(() => { try { q.result = f(); } catch (e) { q.error = e; } q.readyState = 'done'; if (q.error) { q.onerror && q.onerror({ target: q }); } else q.onsuccess && q.onsuccess({ target: q }); live--; queueMicrotask(fin); }); return q; };
            t.objectStore = n => { const m = st(n); return {
                get: k => req(() => { const e = m.get(nk(k)); return e ? cp(e[1]) : undefined; }),
                put: (v, k) => req(() => { if (tryDbShut(name, n, 'put')) return k; if (k === undefined) k = ++m.ai; m.set(nk(k), [k, cp(v)]); return k; }), add: (v, k) => req(() => { if (tryDbShut(name, n, 'add')) return k; if (k === undefined) k = ++m.ai; m.set(nk(k), [k, cp(v)]); return k; }),
                openCursor: () => { const L = [...m.values()]; let i = 0; const q = { result: null, transaction: t }; live++;   // 차례로 (c.continue)
                    const step = () => queueMicrotask(() => { const e = L[i++]; q.result = e ? { key: e[0], primaryKey: e[0], value: cp(e[1]), continue: step } : null; q.onsuccess && q.onsuccess({ target: q }); if (!e) { live--; queueMicrotask(fin); } }); step(); return q; },
                delete: k => req(() => { if (!tryDbShut(name, n, 'delete')) m.delete(nk(k)); }), clear: () => req(() => { if (!tryDbShut(name, n, 'clear')) m.clear(); }), count: () => req(() => m.size),
                getAll: () => req(() => [...m.values()].map(e => cp(e[1]))), getAllKeys: () => req(() => [...m.values()].map(e => e[0])) }; };
            queueMicrotask(fin); return t;
        }
    };
}
window.memIdb = memIdb;
/* 🗃 이 기기 작은 보관함 (도련 12-07 · 기기에만 기억 · 드라이브 요청 없음) : idbKV(이름) → { get(키), put(키, 값) } (값 = Blob · 글자 · 객체 · IndexedDB 그대로 · 못 열면 조용히 없음)
     · 🏷️ 서버 없을 때 씰 미리보기 (js/basket.js bkSeeCards) · 새로 기기 기억이 필요하면 이것을 써요 */
function idbKV(name) {
    let P = null;
    const db = () => P || (P = new Promise(ok => { try { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => r.result.createObjectStore('v'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch (e) { ok(null); } }));
    const go = (mode, fn) => db().then(d => d ? new Promise(ok => { try { const q = fn(d.transaction('v', mode).objectStore('v')); q.onsuccess = () => ok(q.result); q.onerror = () => ok(undefined); } catch (e) { ok(undefined); } }) : undefined);
    return { get: k => go('readonly', s => s.get(k)), put: (k, v) => go('readwrite', s => s.put(v, k)) };
}
window.idbKV = idbKV;


/* 📖 도움말 틀 하나 (도련 12-10 '이야기처럼 이어 쓰지 말고 · 닉네임 보이기 - 설명 · 닉네임 숨기기 - 설명 · 모든 도움말은 이렇게') : 묶음 제목 + 한 줄에 하나 '이름 - 설명'
   helpHtml('제목', [['묶음 제목', [['이름', '설명'], …]], …]) → showMsg 에 넣어요 (인형돌 설정 js/world.js · 피처폰 js/fphone.js) · 모양 = css/style.css .hp-* */
function helpHtml(title, groups) {
    return `<div class="hp-box"><div class="hp-t">${title}</div>${groups.map(([h, rows]) => `<div class="hp-g"><b>${h}</b>${rows.map(([k, v]) => `<div class="hp-r"><span>${k}</span><i>-</i><em>${v}</em></div>`).join('')}</div>`).join('')}</div>`;
}

/* 📱 이 기기 번호 (다섯 글자 · 이 브라우저에만) · 📷 화면 안 카메라를 쓸 기기인지 (폰 · 패드 · 아이패드는 맥처럼 보여서 터치로) · 🕐 '오후 3:05' · ☁ 구글로 들어와 있는지 */
const devId = () => { try { let d = localStorage.getItem('malang_dev_id'); if (!d) { d = Math.random().toString(36).slice(2, 7); localStorage.setItem('malang_dev_id', d); } return d; } catch (e) { return 'x'; } };
const camOk = () => window.__bthCam || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) || matchMedia('(pointer: coarse)').matches;
const hmText = t => new Date(t).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' });
const gLogged = () => typeof drive !== 'undefined' && drive.ready && !drive.guest && !!drive.token;
/* 📐 자리값 [왼, 위, 오른, 아래] % (상품 속성 · 도련 12-10 기계 그림 = 상품 폴더) : rect4 = 숫자 넷이 맞나요 · rectCss = 그 자리 style */
const rect4 = a => Array.isArray(a) && a.length === 4 && a.every(v => v !== '' && v != null && isFinite(+v));
const rectCss = a => `left:${+a[0]}%;top:${+a[1]}%;width:${a[2] - a[0]}%;height:${a[3] - a[1]}%`;

/* 🎨 상품 그림 넣기 (도련 12-10 '깃 = 기능 · 디자인은 상품공방' · 📞 폰 · 🏷️ 라벨기 · 🖨️ 프린터 · 📷 디카 크게 뜬 모습)
   .svg = 글을 받아 그대로 넣어요 (앱 글꼴 · 불빛 같은 상태 class 가 그림 안까지) · 그 밖 = 그림 한 장 · true = 넣었어요 · artAr = 세로 ÷ 가로 */
const ART_SVG = new Map();
function svgClean(t) {
    const s = new DOMParser().parseFromString(t, 'image/svg+xml').documentElement;
    if (!s || s.nodeName.toLowerCase() !== 'svg') return '';
    s.querySelectorAll('script, foreignObject').forEach(e => e.remove());
    [s, ...s.querySelectorAll('*')].forEach(e => [...e.attributes].forEach(a => { if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) e.removeAttribute(a.name); }));
    s.setAttribute('data-an', '1');                                       // 🎬 상품 그림 그대로 (js/anime.js 가 바꾸지 않아요 · 문구처럼)
    return s.outerHTML;
}
async function artInto(box, url) {
    if (!box || !url) return false;
    if (box.dataset.art === url) return true;
    if (/\.svg([?#]|$)/i.test(url)) {
        let t = ART_SVG.get(url);
        if (!t) { try { const r = await fetch(url); if (!r.ok) return false; t = svgClean(await r.text()); } catch (e) { return false; } if (!t) return false; ART_SVG.set(url, t); }
        box.innerHTML = t;
    } else {
        const im = new Image(); im.alt = ''; im.draggable = false; im.crossOrigin = 'anonymous'; im.src = url;
        try { await im.decode(); } catch (e) { return false; }
        box.innerHTML = ''; box.appendChild(im);
    }
    box.dataset.art = url; return true;
}
function artAr(box) {
    const s = box && box.querySelector(':scope > svg'), im = box && box.querySelector(':scope > img');
    if (s) { const v = s.viewBox && s.viewBox.baseVal; if (v && v.width) return v.height / v.width; const w = parseFloat(s.getAttribute('width')), h = parseFloat(s.getAttribute('height')); return w && h ? h / w : 0; }
    return im && im.naturalWidth ? im.naturalHeight / im.naturalWidth : 0;
}
/* 🎞 움직임 1초 15장 (도련 12-19 '모션 15장으로 하자 · css svg 도 15로 일단 맞춰 보자') : CSS · SVG 움직임을 장면으로 끊어서 모션과 같은 느낌으로
     SVG (SMIL) = 숫자 · 색 값을 1초 15번 뽑아서 calcMode="discrete" 로 · 길 따라 (animateMotion) = keyPoints 로 · 이미 끊어진 것 · set · 글자 값은 그대로
     CSS = 돌기 · 크기 · 옮기기 · 진하기만 쓰는 @keyframes 를 브라우저가 계산한 값으로 15번 뽑아서 step-end 로 · 다른 성질이 섞이면 그대로 (부드럽게)
     ANIM_FPS 하나만 바꾸면 모두 같이 바뀌어요 (모션 칸 FPS 도 같은 값) */
const ANIM_FPS = 15;
const ANIM_MAX = 2;   /* ⏱ 움직이는 도안 길이 = 0 ~ 2초까지만 (도련 12-19 '모션 css svg 모두 시간 2초까지가 최대') : 모션 전체 길이 · CSS · SVG 움직임 한 번 시간 */
function animFps(t, raw) {
    t = String(t || ''); if (!/animation|<animate/.test(t)) return t;
    try { t = smilFps(t); } catch (e) { console.warn('🎞 smil', e); }
    try { t = cssFps(t, raw); } catch (e) { console.warn('🎞 css', e); }
    return t;
}
const fpsN = d => Math.max(1, Math.round(d * ANIM_FPS));
const fpsDur = s => { const m = /^\s*([\d.]+)\s*(ms|s)?\s*$/.exec(String(s || '')); if (!m) return 0; return +m[1] / (m[2] === 'ms' ? 1000 : 1); };
const fpsR = x => +(+x).toFixed(4);
function fpsBez(s, x) {                                                        // keySplines 한 칸 (x1 y1 x2 y2) → 진행 x 의 값
    const [a, b, c, d] = s; if (a === b && c === d) return x;
    const f = (t, p, q) => 3 * (1 - t) * (1 - t) * t * p + 3 * (1 - t) * t * t * q + t * t * t; let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 30; i++) { t = (lo + hi) / 2; if (f(t, a, c) < x) lo = t; else hi = t; }
    return f(t, b, d);
}
let fpsCx = null;
function fpsCol(v) {                                                           // 색 → [r, g, b, a] · 못 읽으면 null
    v = String(v).trim(); if (!/^(#|rgb|hsl|[a-z]+$)/i.test(v) || /^(none|inherit|currentColor|transparent)$/i.test(v)) return null;
    if (!fpsCx) fpsCx = document.createElement('canvas').getContext('2d');
    fpsCx.fillStyle = '#010203'; fpsCx.fillStyle = v; const o = fpsCx.fillStyle; if (o === '#010203' && !/^#010203$/i.test(v)) return null;
    let m = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(o); if (m) return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16), 1];
    m = /^rgba?\(([^)]+)\)$/.exec(o); if (!m) return null; const p = m[1].split(',').map(Number); return [p[0], p[1], p[2], p[3] == null ? 1 : p[3]];
}
function smilFps(t) {
    return t.replace(/<(animate|animateTransform|animateMotion)\b([^>]*?)(\/?)>/g, (all, tag, at, sl) => {
        const A = {}; at.replace(/([\w:-]+)="([^"]*)"/g, (_, k, v) => { A[k] = v; return _; });
        const mo = tag === 'animateMotion', cm = A.calcMode || (mo ? 'paced' : 'linear'), d = fpsDur(A.dur);
        if (cm === 'discrete' || !d || A.by != null) return all;
        let V; if (mo) V = (A.keyPoints || '0;1').split(';').map(s => s.trim()).filter(Boolean); else if (A.values != null) V = A.values.split(';').map(s => s.trim()).filter(s => s !== ''); else if (A.from != null && A.to != null) V = [A.from, A.to]; else return all;
        if (V.length < 2) return all;
        const KT = A.keyTimes ? A.keyTimes.split(';').map(Number) : V.map((_, i) => i / (V.length - 1)); if (KT.length !== V.length || KT.some(x => !isFinite(x))) return all;
        const SP = cm === 'spline' && A.keySplines ? A.keySplines.split(';').map(s => s.trim().split(/[\s,]+/).map(Number)) : null; if (SP && (SP.length !== V.length - 1 || SP.some(s => s.length !== 4 || s.some(x => !isFinite(x))))) return all;
        if (!mo && cm === 'paced') return all;
        const col = !mo && /^(fill|stroke|stop-color|flood-color|lighting-color|color)$/.test(A.attributeName || '');
        const P = V.map(v => col ? fpsCol(v) : String(v).trim().split(/[\s,]+/).map(Number)); if (P.some(p => !p || !p.length || p.some(x => !isFinite(x))) || P.some(p => p.length !== P[0].length)) return all;
        const N = fpsN(d), out = [], kt = [];
        for (let k = 0; k <= N; k++) {
            const u = k / N; let i = 0; while (i < KT.length - 2 && u > KT[i + 1]) i++;
            let f = KT[i + 1] > KT[i] ? Math.min(1, Math.max(0, (u - KT[i]) / (KT[i + 1] - KT[i]))) : 1; if (SP) f = fpsBez(SP[i], f);
            const v = P[i].map((a, j) => a + (P[i + 1][j] - a) * f);
            out.push(col ? (v[3] < 1 ? `rgba(${v.slice(0, 3).map(Math.round).join(',')},${fpsR(v[3])})` : `rgb(${v.slice(0, 3).map(Math.round).join(',')})`) : v.map(fpsR).join(' ')); kt.push(fpsR(u));
        }
        const rest = at.replace(/\s(values|from|to|keyTimes|keySplines|calcMode|keyPoints)="[^"]*"/g, '');
        return `<${tag}${rest} ${mo ? 'keyPoints' : 'values'}="${out.join(';')}" keyTimes="${kt.join(';')}" calcMode="discrete"${sl}>`;
    });
}
function cssFps(t, raw) {
    const KF = {}; t.replace(/@keyframes\s+([\w-]+)\s*\{((?:\s*[^{}]+\{[^{}]*\})*)\s*\}/g, (all, nm, body) => {
        const fr = []; let ok = true; body.replace(/([^{}]+)\{([^{}]*)\}/g, (_, sel, decl) => {
            const pr = {}; decl.split(';').forEach(x => { const i = x.indexOf(':'); if (i < 0) return; const k = x.slice(0, i).trim(), v = x.slice(i + 1).trim(); if (!k) return; if (k === 'transform' || k === 'opacity') pr[k] = v; else if (k === 'animation-timing-function') pr.easing = v; else ok = false; });
            sel.split(',').forEach(s => { s = s.trim(); const o = s === 'from' ? 0 : s === 'to' ? 1 : /^[\d.]+%$/.test(s) ? parseFloat(s) / 100 : NaN; if (!isFinite(o)) ok = false; else fr.push(Object.assign({ offset: o }, pr)); }); return _; });
        if (ok && fr.length && !KF[nm]) KF[nm] = fr.sort((a, b) => a.offset - b.offset); return all; });
    if (!Object.keys(KF).length) return t;
    const made = {}, add = []; let el = null, seq = 0;
    const EZ = /^(linear|ease|ease-in|ease-out|ease-in-out|step-start|step-end|cubic-bezier\([^)]*\)|steps\([^)]*\))$/;
    const conv = item => {
        const tk = item.trim().match(/[\w.-]+\([^)]*\)|[^\s]+/g) || []; const nm = tk.find(x => KF[x]); if (!nm) return item;
        const ez = tk.find(x => EZ.test(x)) || 'ease'; if (/^step/.test(ez)) return item;
        const d = fpsDur(tk.find(x => /^[\d.]+m?s$/.test(x))); if (!d) return item;
        const key = nm + '|' + d + '|' + ez; let nn = made[key];
        if (!nn) {
            if (!el) { el = document.createElement('div'); el.style.cssText = 'position:fixed;left:-99px;top:0;width:10px;height:10px;pointer-events:none;visibility:hidden'; document.body.appendChild(el); }
            const fr = KF[nm], props = ['transform', 'opacity'].filter(p => fr.some(f => f[p] != null)), N = fpsN(d);
            const an = el.animate(fr.map(f => Object.assign({ easing: ez }, f)), { duration: 1000, fill: 'both' }); an.pause();
            let s = ''; for (let k = 0; k <= N; k++) { an.currentTime = Math.min(1000, 1000 * k / N); const cs = getComputedStyle(el); s += `${fpsR(100 * k / N)}%{${props.map(p => `${p}:${cs[p]}`).join(';')}}`; }
            an.cancel(); nn = made[key] = nm + 'q' + (seq++); add.push(`@keyframes ${nn}{${s}}`);
        }
        return tk.map(x => x === nm ? nn : x === ez ? 'step-end' : x).join(' ') + (tk.includes(ez) ? '' : ' step-end');
    };
    try {
        t = t.replace(/(animation\s*:\s*)([^;"}]+)/g, (all, h, v) => { if (/^\s*none/.test(v)) return all; let dp = 0, cur = '', L = []; for (const ch of v) { if (ch === '(') dp++; if (ch === ')') dp--; if (ch === ',' && !dp) { L.push(cur); cur = ''; } else cur += ch; } L.push(cur); return h + L.map(conv).join(','); });
    } finally { if (el) el.remove(); }
    if (!add.length) return t;
    if (raw) return t + add.join('');
    const i = t.indexOf('</style>'); return i < 0 ? t : t.slice(0, i) + add.join('') + t.slice(i);
}
