/* 말랑달콤 다이어리 - js/deskwatch.js
   👀 책상 소품 지킴이 (도련 12-18 '달력을 책상에 놓았는데 어느 순간 없어져 있어요 · 로그인했을 때 있던 소품이 없어졌으면 앱이 알아서 메세지와 이유 · 복사해서 AI 에게')
   - 이 기기에 '지난번 책상 위 소품' 을 적어 둬요 (localStorage malang_desk_last|계정 · 드라이브 요청 없음) : 책상 자리를 저장할 때마다 (js/desk.js dkItemsPut → dkjNote)
   - 로그인하면 (js/drive.js postLoginTasks → dkjCheck) 지금 책상과 비교 → 빠진 소품이 있으면 메세지 창 + 이유 + [복사]
   - 🧾 자리에서 빠질 때마다 배치.json 'diary_desk_gone' 에 한 줄 { u: { id, t, n: 기기 이름, d: 기기 번호, w: 왜(직접 한 일), to: box · gone, who: 부른 곳, v } } (같은 파일이라 요청이 늘지 않아요 · 30일 지나면 지워요)
       · 직접 한 일 (📦 보관함에 넣기 · 🚛 버리기 · ⊘ 모두 넣기 · 🛠 꾸미기 완료) = w 가 있어요 → 다른 기기에서 직접 치운 건 알리지 않아요
       · w 가 없으면 = 앱이 저장하다 빠뜨린 것 → 어느 기기든 알려요 (부른 곳 함수 이름을 같이)
   - 상품 정보를 못 찾아 빠진 소품 = js/desk.js dkjDrop (DK.dropLog) */
const DKJ = { LS: 'malang_desk_last', GONE: 'diary_desk_gone', GONE_L: 'malang_desk_gone', KEEP: 30 * 864e5, ready: false, busy: false };
const dkjKey = () => DKJ.LS + '|' + (typeof pendWho === 'function' ? pendWho() : '');
const dkjDev = () => (window.diagDev || '');
const dkjVer = () => (window.diagVer ? diagVer() : '');
const dkjDesk = L => { const o = {}; (Array.isArray(L) ? L : []).forEach(x => { if (x && typeof x.u === 'string' && x.at !== 'box') o[x.u] = typeof x.id === 'string' ? x.id : ''; }); return o; };
const dkjSnapPut = it => { if (DKJ.ready) lsSet(dkjKey(), { t: Date.now(), v: dkjVer(), it }); };
function dkjGoneGet() {
    const G = typeof prefGet === 'function' ? prefGet(DKJ.GONE, DKJ.GONE_L) : null;
    return G && typeof G === 'object' && !Array.isArray(G) ? G : {};
}
const dkjWho = () => String(new Error().stack || '').split('\n').slice(1).map(l => (/at (?:async )?([\w$.]+) /.exec(l) || [])[1]).filter(n => n && !/^(dkjWho|dkjNote|window\.dkjNote|dkItemsPut|dkSave|Array\.|Object\.|Promise|new |eval|async$)/.test(n)).slice(0, 3).join('<');   // 누가 저장했는지 (함수 이름 셋)
/* 💾 책상 자리를 저장할 때 (js/desk.js dkItemsPut) : 전에 저장한 자리 → 이번 자리에서 빠진 소품 = 한 줄 */
window.dkjNote = L => {
    try {
        const why = DK.why || ''; DK.why = '';
        const old = prefGet(DK_POS_KEY, DK_POS_LOCAL), now = dkjDesk(L);
        const was = old && typeof old === 'object' && !Array.isArray(old) ? old : {};
        const G0 = dkjGoneGet(), G = {}, cut = Date.now() - DKJ.KEEP;
        Object.keys(G0).forEach(u => { const g = G0[u]; if (g && typeof g === 'object' && +g.t > cut && !(u in now)) G[u] = g; });   // 30일 지난 것 · 다시 책상에 온 것은 지워요
        const who = why ? '' : dkjWho();
        Object.keys(was).filter(u => !(u in now)).forEach(u => {
            const x = (Array.isArray(L) ? L : []).find(o => o && o.u === u), d = DK.dropLog && DK.dropLog.get(u);
            const g = { id: (was[u] && typeof was[u].id === 'string' && was[u].id) || (x && x.id) || '', t: Date.now(), n: window.dwName ? dwName() : '', d: dkjDev(), w: why || (d ? d.w : ''), to: x ? 'box' : 'gone', v: dkjVer() };
            if (!why) g.who = who;
            G[u] = g;
            if (window.diag) diag('deskGone', Object.assign({ u }, g));
        });
        if (JSON.stringify(G) !== JSON.stringify(G0)) prefSet(DKJ.GONE, DKJ.GONE_L, G);
        const odd = why ? [] : Object.keys(was).filter(u => !(u in now));                      // 직접 치운 게 아닌데 빠졌어요
        const S = DKJ.ready && odd.length ? lsGet(dkjKey(), null) : null, keep = {};
        if (S && S.it) odd.forEach(u => { if (u in S.it) keep[u] = S.it[u]; });               // 지난번 기록에는 남겨 둬요 (지금 못 알려도 다음 로그인에 알려요)
        dkjSnapPut(Object.assign(keep, now));
        if (odd.length && DKJ.ready) setTimeout(() => dkjCheck(), 1500);                        // 🔔 쓰는 중에 빠졌어도 바로 알려요
    } catch (e) { console.warn('👀 책상 소품 기록', e); }
};
const dkjTime = t => { try { const d = new Date(+t); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; } catch (e) { return ''; } };
const dkjName = id => { const c = id && typeof dkCat === 'function' ? dkCat(id) : null; return c && c.name && !c.ghost ? c.name : (id || '이름 모를 소품'); };
/* 🔎 왜 없어졌는지 (사람 말 한 줄) */
function dkjWhy(r) {
    const g = r.g, d = r.d;
    if (d && d.w === '상품정보없음') return `상품 목록에서 이 소품(${r.id || '?'})을 찾지 못해서 책상에서 뺐어요${d.off ? ' · 상품 서버를 못 읽은 때였어요' : ''}`;
    if (d && d.w === '자리에무엇인지없음') return '책상 자리 기록에 무슨 소품인지(id)가 없어서 뺐어요';
    if (g && g.w === '상품정보없음') return `${g.n || '어느 기기'}에서 ${dkjTime(g.t)}에 상품 목록에서 이 소품을 찾지 못해 책상에서 뺐어요`;
    if (g && g.w) return `${g.n || '어느 기기'}에서 ${dkjTime(g.t)}에 '${g.w}' 했어요`;
    if (g) return `${g.n || '어느 기기'}에서 ${dkjTime(g.t)}에 저장할 때 빠졌어요 (직접 치운 게 아니에요 · 부른 곳 ${g.who || '?'})`;
    if (r.posLost) return '책상 자리 파일(배치.json)이 없어서 모두 보관함으로 갔어요';
    return '이유를 찾지 못했어요 (저장 기록 없이 사라졌어요)';
}
const dkjWhere = r => r.inOwn === true ? (r.onDesk ? '지금 책상에 있어요' : '지금 🧺 보관함에 있어요') : r.inOwn === false ? '⚠ 가진 소품 목록에서도 없어요' : '가진 소품 목록을 읽지 못해 어디 있는지 몰라요';
async function dkjCopy(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) { }
    try { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;left:-9999px;top:0;'; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } catch (e) { return false; }
}
/* 🔑 로그인 뒤 한 번 (js/drive.js postLoginTasks) : 지난번 책상 ↔ 지금 책상 */
async function dkjCheck() {
    if (DKJ.busy || typeof DK === 'undefined') return; DKJ.busy = true;
    try {
        if (window.PROD_READY) await Promise.resolve(window.PROD_READY).catch(() => { });
        const S = lsGet(dkjKey(), null), cur = dkjDesk(DK.items);
        const miss = S && S.it && typeof S.it === 'object' ? Object.keys(S.it).filter(u => !(u in cur)) : [];
        if (!miss.length) return;
        const G = dkjGoneGet(), me = dkjDev();
        const rows = miss.map(u => ({ u, id: S.it[u], g: G[u] && typeof G[u] === 'object' ? G[u] : null, d: DK.dropLog ? DK.dropLog.get(u) : null }))
            .filter(r => !(r.g && r.g.w && r.g.w !== '상품정보없음' && r.g.d !== me && !r.d));   // 다른 기기에서 직접 치운 것 = 알리지 않아요
        if (!rows.length) return;
        const posLost = !!DK.posLost;
        if (DK.partial && typeof deskOwnReady === 'function') await deskOwnReady().catch(() => false);   // 💤 가진 소품 목록 (보관함에 있는지) = 빠진 게 있을 때만 읽어요
        const own = typeof prefGet === 'function' ? prefGet(DK_OWN_KEY, DK_OWN_LOCAL) : null;
        rows.forEach(r => {
            const o = Array.isArray(own) ? own.find(x => x && x.u === r.u) : null;
            r.inOwn = Array.isArray(own) ? !!o : null; r.onDesk = !!dkjDesk(DK.items)[r.u]; r.posLost = posLost;
            if (!r.id && o && o.id) r.id = o.id;
            r.why = dkjWhy(r); r.where = dkjWhere(r);
        });
        const left = rows.filter(r => !r.onDesk);
        if (!left.length) return;
        if (window.diag) diag('deskMiss', { n: left.length, it: left.map(r => `${r.id}:${r.why}`).join(' | ').slice(0, 300) });
        const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        const html = `👀 지난번 책상에 있던 소품이 없어졌어요<br><div style="text-align:left;font-size:13px;margin-top:8px;line-height:1.5;">`
            + left.map(r => `• <b>${esc(dkjName(r.id))}</b><br><span style="color:#777;">${esc(r.why)}<br>${esc(r.where)}</span>`).join('<br>')
            + `</div><small>복사를 누르면 AI 에게 줄 내용이 복사돼요</small>`;
        const text = ['[책상 소품이 없어졌어요] 말랑달콤 다이어리', `앱 버전 ${dkjVer()} · 기기 ${me} ${window.dwName ? dwName() : ''} · 지금 ${new Date().toISOString()}`,
            `지난번 책상 기록 ${S.t ? new Date(+S.t).toISOString() : '?'} (그때 앱 ${S.v || '?'}) · 상품 목록 v ${window.MALANG_PROD ? window.MALANG_PROD.v : '?'}${window.PROD_OFF ? ' · 상품 서버 못 읽음 ' + window.PROD_OFF : ''} · 목록 읽음 ${DK.partial ? '아니요' : '예'} · 자리 파일 없음 ${posLost ? '예' : '아니요'}`,
            ...left.map(r => `- ${dkjName(r.id)} (id ${r.id || '?'} · u ${r.u}) : ${r.why} / ${r.where}${r.g ? ' / 빠진 기록 ' + JSON.stringify(r.g) : ''}${r.d ? ' / 뺀 기록 ' + JSON.stringify(r.d) : ''}`)].join('\n');
        if (await showAsk(html, '복사', '닫기')) { const ok = await dkjCopy(text); if (window.showMsg) showMsg(ok ? '✅ 복사했어요<br><small>AI 에게 붙여 넣어 주세요</small>' : '복사하지 못했어요'); }
    } catch (e) { console.warn('👀 책상 소품 확인', e); }
    finally { DKJ.ready = true; DKJ.busy = false; try { dkjSnapPut(dkjDesk(DK.items)); } catch (e) { } }
}
window.dkjCheck = dkjCheck;
