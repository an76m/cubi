/* 말랑달콤 다이어리 - js/tempsave.js
   💾 임시보관 공통 (도련 11-15) : 📔 다이어리 · 🎨 태블릿 그림판 앱 6개 (📱 폰 그림판도) 가 같이 써요
   - 임시보관 = 이 기기 브라우저 저장공간(IndexedDB) · 구글 드라이브는 ✅ 완료 때만 · 🎨 그림판만 = 닫을 때 드라이브에도 한 번 (다른 기기에서 이어서 · 도련 12-27 · js/drive.js draftPushAll)
   - ⏱ 자동 임시보관 = TS.ms 마다 (바뀐 게 있을 때만) + 앱을 내릴 때 · 💾 임시보관 버튼 = 지금 바로 · 둘 다 같은 '저장'
   - ✕ 닫기 = 물어봐요 [💾 임시보관] [그냥 닫기] (tsCloseAsk)
       💾 임시보관 = 지금 모습을 이 기기에 저장하고 닫기 (다시 열면 이어서)
       그냥 닫기 = 마지막 저장(수동 · 자동) 뒤에 한 것은 버리고 닫기 (새 창 = 아무것도 안 남아요 · 쓴 스티커 · 종이도 저장한 때로 돌아가요)
       버튼 말고 물음 창이 닫히면 = 그대로 (닫지 않아요)
   - 화면마다 : tsAuto({ dirty, save }) 로 자동 저장을 맡기고 · 닫을 때 tsClose({ title, dirty, save, drop }) 하나로 물어보고 처리해요
   ※ util.js 다음 · 다이어리 · 그림판 코드보다 먼저 읽어요 */
const TS = { ms: 20000, hide: true };   /* 🌡 20초 (도련 12-18 · 예전 60초 · 앱이 갑자기 꺼지면 잃는 시간을 줄여요 · 그림판 한 번 저장 ≈ 30ms · 드라이브 요청은 그대로 = 시각만 바뀌면 안 올려요) */                                        // ⏱ 자동 임시보관 간격 (여기 한 곳만 고치면 세 곳 모두) · hide = 앱을 내릴 때도
const TS_ASK = '💾 임시보관 = 이 기기에만 저장하고 닫아요';
const tsOne = () => dwOn() ? '🎨 미완성 도안은 임시보관돼요<br>다른 기기에서도 이어서 그릴 수 있어요' : '🎨 미완성 도안은 이 기기에 임시보관되며 다시 돌아오면 이어서 작업가능';   // 그림판 닫기 물음 (도련 12-18 · 12-27)   // 나머지 설명은 뺐어요 (도련 11-22)
function tsAuto(o) {                                                         // o = { dirty: () => 바뀐 게 있나, save: () => 이 기기에 저장 }
    const run = () => { try { if (o.dirty()) o.save(); } catch (e) { console.warn('💾 자동 임시보관', e); } };
    setInterval(run, TS.ms);
    if (TS.hide) { document.addEventListener('visibilitychange', () => { if (document.hidden) run(); }); addEventListener('pagehide', run); }
    return run;
}
async function tsCloseAsk(title) {                                           // → 'save' · 'drop' · '' (물음 창이 그냥 닫혔어요 = 닫지 않기)
    if (typeof showAsk !== 'function') return 'save';
    const a = await showAsk(`${title}<br><span style="font-size:12px;color:#777;">${TS_ASK}</span>`, '💾 임시보관', '그냥 닫기');
    return a === true ? 'save' : a === false ? 'drop' : '';
}
async function tsClose(o) {                                                  // o = { title, dirty, save (→ false = 못 했어요) } → true = 닫아도 돼요
    if (!(await o.dirty())) return true;
    /* 🎨 그림판 닫기 (도련 12-18 '팝업창을 새롭게 · 메세지 = 미완성 된 도안은 이 기기에서만 이어서 작업가능 · 버튼 = 닫기 · 홈 · ✕ · 전원 어디를 눌러도')
       버튼 하나 [확인] (12-18 다시 · 예전 [닫기]) = 이 기기에 저장하고 닫아요 (예전 [💾 임시보관] [그냥 닫기 = 버리기] 물음 · 버리는 길은 없어요) · 버튼 없이 창이 닫히면 = 닫지 않아요 */
    if (typeof showMsg === 'function') {
        const b = document.getElementById('customAlertConfirmBtn'), ob = b ? b.innerHTML : '';
        if (b) b.innerHTML = '확인';
        let r; try { r = await showMsg(o.title || tsOne()); } finally { if (b) b.innerHTML = ob; }
        if (r !== true) return false;
    }
    let ok = true; try { ok = (await o.save()) !== false; } catch (e) { ok = false; }
    if (ok) return true;
    return typeof showAsk === 'function' ? !!(await showAsk('⚠ 이 기기에 저장하지 못했어요.<br><span style="font-size:12px;color:#777;">나가면 마지막으로 저장한 뒤에 한 것은 사라져요</span>', '나가기', '계속하기')) : true;
}
const tsHm = t => new Date(t).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' });
const tsAt = t => `📱 이 기기에 임시보관${t ? ' · ' + tsHm(t) : ''}`;        // 상태 한 줄 (다이어리 막대)
function tsSaved(t, note) {                                                 // 💾 버튼을 눌렀어요 = 언제 · 어디에 저장했는지 알려 줘요 (다이어리)
    if (window.showMsg) showMsg(`💾 이 기기에 임시보관했어요 (${tsHm(t || Date.now())})<br><span style="font-size:12px;color:#777;">다른 기기에서는 보이지 않아요${note ? '<br>' + note : ''}</span>`);
}

/* 📍 다른 기기 임시보관 알림 (도련 12-18 '피씨에서 임시보관하고 패드를 켰을 때 작업하던 게 안 보이면 당황해요 · 날짜 시각 · 어느 기기에 있고 그 기기에서만 된다고 알려 줘요')
   - 다꾸 'dy:페이지' · 인형돌 'dl' = 이 기기에만 · 🎨 그림판 'pp:종류' = [고친 때, 드라이브에 올린 때] (도련 12-27 다른 기기에서 이어서 · dwPick) → 드라이브 설정 칸 'diary_draft_where' 에 "어느 기기 · 무엇 · 언제" 글만 적어요 (그림 · 내용은 안 올려요)
   - 적는 때 = 임시보관이 생기거나 없어질 때 바로 (앱이 켜져 있을 때라 잘 올라가요 · 평소 설정 올리기에 같이 = 요청이 따로 늘지 않아요)
       · 시각만 바뀌면 (자동 저장) = 적지 않고 기억만 → 화면을 끄거나 닫을 때 (drive.js saveOnScreenOff → dwBeforeOff) 한 번에 · 못 가면 다음에 (설정 보관 · 다시 올리기 그대로)
       · 앱을 켤 때 · 다시 돌아올 때 = 이 기기에 실제로 있는 것과 맞춰요 (dwSync · 다를 때만 적어요 · 브라우저 기록을 지웠으면 여기서 없어져요)
   - 30일이 지난 것은 저절로 지워요 · 로그인 없이 · 게스트 = 안 해요 (드라이브가 없어요)
   - 알림 = 그 화면을 열 때 한 번만 (dwTell) · "~에 있었어요 · 그 기기에서만 이어서" (도련 12-23 '지웠다면 없을 수 있어요' 글 뺌) · 다른 기기 것 가져오기 = 그림판만 (dwPick) */
const DW = { K: 'diary_draft_where', DAY: 86400000, KEEP: 30, pend: {}, prov: {}, told: new Set() };
const dwOn = () => typeof drive !== 'undefined' && drive.ready && !drive.guest && !drive.local && typeof store !== 'undefined';
const dwDev = () => { try { let d = localStorage.getItem('malang_dev_id'); if (!d) { d = Math.random().toString(36).slice(2, 7); localStorage.setItem('malang_dev_id', d); } return d; } catch (e) { return 'x'; } };   // drive.js 문제 기록과 같은 기기 번호
function dwName() {                                                           // 🏷️ 기기 이름 = 앱이 알아서 (임시보관은 브라우저마다 따로라 브라우저까지)
    const u = navigator.userAgent || '', touch = (navigator.maxTouchPoints || 0) > 1;
    const dev = /iPad/.test(u) || (/Macintosh/.test(u) && touch) ? '아이패드' : /iPhone|iPod/.test(u) ? '아이폰' : /Android/.test(u) ? (/Mobile/.test(u) ? '안드로이드 폰' : '안드로이드 태블릿')
        : /Windows/.test(u) ? '윈도우 PC' : /CrOS/.test(u) ? '크롬북' : /Mac/.test(u) ? '맥' : '다른 컴퓨터';
    const br = /Edg\//.test(u) ? '엣지' : /Whale/.test(u) ? '웨일' : /SamsungBrowser/.test(u) ? '삼성 인터넷' : /Firefox|FxiOS/.test(u) ? '파이어폭스' : /Chrome|CriOS/.test(u) ? '크롬' : /Safari/.test(u) ? '사파리' : '';
    return br && !/^(아이패드|아이폰)$/.test(dev) ? dev + ' · ' + br : dev;   // 📱 아이패드 · 아이폰 = 기기 이름만 (사파리 · 홈 화면 앱이 대부분)
}
function dwAll() { try { const o = JSON.parse(store.getItem(DW.K) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
const dwAt = v => Array.isArray(v) ? +v[0] || 0 : +v || 0;                      // 값 = 시각 · 또는 [시각, 개수]
function dwWrite(mut) {                                                         // 내 칸 고치기 → 30일 지난 것 정리 → 바뀌었으면 설정에 (드라이브는 평소처럼 1분 안에 · 화면 끌 때 바로)
    if (!dwOn()) return;
    const all = dwAll(), id = dwDev(), was = JSON.stringify(all), old = Date.now() - DW.KEEP * DW.DAY;
    const me = all[id] && typeof all[id] === 'object' ? all[id] : { p: {} }; me.p = me.p && typeof me.p === 'object' ? me.p : {};
    mut(me.p); me.n = dwName();
    all[id] = me;
    Object.keys(all).forEach(d => { const e = all[d]; if (!e || typeof e !== 'object' || !e.p) { delete all[d]; return; } Object.keys(e.p).forEach(k => { if (dwAt(e.p[k]) < old) delete e.p[k]; }); if (!Object.keys(e.p).length) delete all[d]; });
    const now = JSON.stringify(all); if (now === was) return;
    if (all[id]) all[id].t = Date.now();
    if (Object.keys(all).length) store.setItem(DW.K, JSON.stringify(all)); else store.removeItem(DW.K);
}
function dwSet(k, at, n) {                                                     // 📍 k 임시보관이 생겼어요 (at = 시각 · 0 = 없어졌어요) · n = 개수 (인형돌)
    if (!dwOn()) return;
    const cur = (dwAll()[dwDev()] || { p: {} }).p || {}, v = cur[k];
    const same = at ? v != null && (n == null || (Array.isArray(v) && v[1] === n)) : v == null;
    if (same) { if (at && Math.abs(dwAt(v) - at) > 60000) DW.pend[k] = n == null ? at : [at, n]; return; }   // 시각만 = 기억만 (화면 끌 때 적어요)
    delete DW.pend[k];
    dwWrite(p => { if (at) p[k] = n == null ? at : [at, n]; else delete p[k]; });
}
function dwBeforeOff() {                                                       // 📴 화면을 끄거나 닫기 직전 (drive.js) = 기억해 둔 시각을 적어요
    if (!dwOn() || !Object.keys(DW.pend).length) return;
    const P = DW.pend; DW.pend = {};
    dwWrite(p => Object.keys(P).forEach(k => { if (p[k] != null) p[k] = P[k]; }));
}
function dwProv(part, fn) { DW.prov[part] = fn; if (dwOn()) dwSync(part); }       // 이 기기에 실제로 있는 것 알려 주는 곳 (그림판 · 다꾸 · 인형돌이 각자)
async function dwSync(only) {                                                  // 🔁 이 기기 칸 = 실제로 있는 것과 같게 (다를 때만 적어요)
    if (!dwOn()) return;
    for (const part of Object.keys(DW.prov)) {
        if (only && part !== only) continue;
        let L = null; try { L = await DW.prov[part](); } catch (e) { continue; }
        if (!Array.isArray(L) || !dwOn()) continue;
        const want = {}; L.forEach(([k, at, n]) => { if (k && at) want[k] = n == null ? at : [at, n]; });
        const cur = (dwAll()[dwDev()] || { p: {} }).p || {}, mine = Object.keys(cur).filter(k => k === part || k.startsWith(part + ':'));
        const same = mine.length === Object.keys(want).length && mine.every(k => k in want && JSON.stringify(cur[k]) === JSON.stringify(want[k]));
        if (same) continue;
        dwWrite(p => { mine.forEach(k => delete p[k]); Object.assign(p, want); });
    }
}
function dwOthers(pre) {                                                        // 📍 다른 기기의 임시보관 (pre = 'pp:씰' · 'dy:' · 'dl') → [{ n, at, k, c }] 최근 것부터
    if (!dwOn()) return [];
    const all = dwAll(), me = dwDev(), my = dwName(), old = Date.now() - DW.KEEP * DW.DAY, out = [];
    Object.keys(all).forEach(d => { if (d === me) return; const e = all[d]; if (!e || !e.p) return;
        Object.keys(e.p).forEach(k => { if (k !== pre && !k.startsWith(pre)) return; const at = dwAt(e.p[k]); if (at < old) return;
            out.push({ d, n: (e.n === my ? '다른 ' : '') + (e.n || '다른 기기'), at, k, c: Array.isArray(e.p[k]) ? e.p[k][1] : 0 }); }); });
    return out.sort((a, b) => b.at - a.at);
}
const dwWhen = t => { const d = new Date(t); return isNaN(d) ? '' : `${d.getMonth() + 1}월 ${d.getDate()}일 ${tsHm(t)}`; };
const DW_TAIL = '<br><span style="font-size:12px;color:#777;">그 기기에서만 이어서 할 수 있어요</span>';
function dwLine(o, what) { return `📍 <b>${o.n}</b>에 ${dwWhen(o.at)} ${what}${/[가-힣]$/.test(what) && (what.charCodeAt(what.length - 1) - 0xAC00) % 28 ? '이' : '가'} 있었어요`; }
function dwTell(pre, what) {                                                    // 💬 그 화면을 열 때 한 번만 (같은 기기 · 같은 것 · 같은 시각 = 다시 안 알려요)
    const o = dwOthers(pre)[0]; if (!o) return false;
    const id = o.n + '|' + o.k + '|' + o.at; if (DW.told.has(id)) return false; DW.told.add(id);
    if (window.showMsg) showMsg(dwLine(o, typeof what === 'function' ? what(o) : what) + DW_TAIL);
    return true;
}
/* 🎨 그림판 = 다른 기기에서 그리던 것 이어서 (도련 12-27 '요청은 최소로 하면서 다른 곳에서 작업할 수 있게') : 그림판을 열 때 (js/tablet.js · js/phonepaint.js) → 이어서 그릴 임시보관 (없으면 null = 새로)
   - 이 기기에 없고 다른 기기 것이 드라이브에 있으면 = [✏️ 이어서] (그때 한 번 받아요) [새로 그리기]
   - 둘 다 있고 다른 기기 것이 새것 = 언제 · 어느 기기인지 보여 주고 골라요 · 한 번 고른 것은 다시 묻지 않아요 (이 기기 기억)
   - 다른 기기에서 도안완성한 작업이면 = 여기 남은 같은 모습은 조용히 지워요 ('diary_draft_done' = 종류 → 끝낸 모습의 올린 때) */
const DW_DN = 'diary_draft_done', dwDn = () => { try { const o = JSON.parse(store.getItem(DW_DN) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };
function dwDone(k, up) { if (!dwOn() || !up) return; const o = dwDn(); if (+o[k] >= up) return; o[k] = up; store.setItem(DW_DN, JSON.stringify(o)); }
async function dwPick(k, what) {
    const SK = 'malang_pp_seen|' + k, seen = () => { try { return +localStorage.getItem(SK) || 0; } catch (e) { return 0; } }, see = v => { try { localStorage.setItem(SK, String(v)); } catch (e) {} };
    let r = null; try { r = window.draftHas ? await draftHas(k) : null; } catch (e) { console.warn('📐 작업 중 파일', e); }
    const dn = dwOn() ? +dwDn()[k] || 0 : 0; if (r && r.up && r.at === r.up && r.up <= dn) { await draftDrop(k); r = null; }
    const mine = async () => { if (!r) return null; let d = null; try { d = await draftRead(k); } catch (e) { console.warn('📐 작업 중 파일 읽기', e); } if (!d && window.showMsg) showMsg('⚠ 임시보관한 작업을 열지 못했어요.<br>새로 시작해요.'); return d; };
    const A = dwOthers('pp:' + k).filter(o => !o.c || o.c > dn), o = A.filter(q => q.c).sort((a, b) => b.c - a.c)[0];
    if (!o || (r && o.c <= Math.max(r.up || 0, seen()))) { if (!r && !o && A[0]) dwTell('pp:' + k, what); return mine(); }
    const go = async () => { const g = window.gaugeWait ? gaugeWait('📥 그리던 도안을 받고 있어요') : null; try { const d = await draftPull(k); if (d) return d; if (window.showMsg) showMsg('📍 그 기기에서 이미 완성했거나 지운 작업이에요'); } catch (e) { console.warn('📥 임시보관 받기', e); if (window.showMsg) showMsg('⚠ 그리던 도안을 받지 못했어요.<br>인터넷을 확인한 뒤 다시 열어 주세요.'); } finally { if (g) g.close(); } return mine(); };
    if (!r) return await showAsk(dwLine({ n: o.n, at: o.c }, '그리던 ' + what), '✏️ 이어서', '새로 그리기') ? go() : null;
    const own = await showAsk(`그리던 ${what}이 두 기기에 있어요<br><b>이 기기</b> · ${dwWhen(r.at)}<br><b>${o.n}</b> · ${dwWhen(o.c)}<br><span style="font-size:12px;color:#777;">어느 것을 이어서 할까요?</span>`, '이 기기 것', '다른 기기 것'); if (own) { see(o.c); return mine(); } return go();
}
window.dwPick = dwPick; window.dwDone = dwDone;
/* 📔 다이어리 페이지 가져오기 (도련 12-18 '다이어리는 페이지 · 날짜가 창이라 다른 기기에서도 쓸 수 있어 · 다른 기기 임시보관본을 지울지 말지 결정') :
   다른 기기가 꾸미던 페이지에 손대면 → [그 기기 것 지우고 여기서 새로] = 'diary_draft_take' 에 "이 페이지는 ○○가 가져갔어요" + 그 기기 칸에서 그 페이지를 빼요
   그 기기는 다음에 켜거나 돌아올 때 (pagedone.js takeCheck) 꾸미던 것을 지우고 알려 줘요 → 표시를 지워요 · 30일 지난 표시는 저절로 */
const DW_TK = 'diary_draft_take';
function dwTakeAll() { try { const o = JSON.parse(store.getItem(DW_TK) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
function dwTakePut(T) { const old = Date.now() - DW.KEEP * DW.DAY; Object.keys(T).forEach(k => { if (!T[k] || +T[k].at < old) delete T[k]; }); if (Object.keys(T).length) store.setItem(DW_TK, JSON.stringify(T)); else store.removeItem(DW_TK); }
function dwTake(key, victim) {                                                  // 📍 이 페이지 = 내가 가져가요 (victim = 그 기기 번호)
    if (!dwOn() || !victim) return;
    const T = dwTakeAll(); T[key] = { d: victim, n: dwName(), at: Date.now() }; dwTakePut(T);
    const all = dwAll(), e = all[victim]; if (e && e.p && e.p['dy:' + key] != null) { delete e.p['dy:' + key]; if (!Object.keys(e.p).length) delete all[victim]; store.setItem(DW.K, JSON.stringify(all)); }
}
function dwTaken() { if (!dwOn()) return []; const me = dwDev(), T = dwTakeAll(); return Object.keys(T).filter(k => T[k] && T[k].d === me).map(k => ({ k, n: T[k].n || '다른 기기', at: +T[k].at || 0 })); }   // 내 페이지를 가져간 것
function dwTakeDone(key) { if (!dwOn()) return; const T = dwTakeAll(); if (!(key in T)) return; delete T[key]; dwTakePut(T); }
window.dwTake = dwTake; window.dwTaken = dwTaken; window.dwTakeDone = dwTakeDone;
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(() => dwSync(), 6000); });   // 돌아오면 = 다른 기기 것과 엇갈렸으면 내 칸 다시 (바뀐 게 없으면 요청 0)
window.dwSet = dwSet; window.dwSync = dwSync; window.dwProv = dwProv; window.dwOthers = dwOthers; window.dwTell = dwTell; window.dwLine = dwLine; window.dwWhen = dwWhen; window.dwBeforeOff = dwBeforeOff; window.dwName = dwName; window.DW_TAIL = DW_TAIL;
window.TS = TS; window.tsSaved = tsSaved; window.tsAuto = tsAuto; window.tsCloseAsk = tsCloseAsk; window.tsClose = tsClose; window.tsAt = tsAt; window.tsHm = tsHm;
