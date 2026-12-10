/* 말랑달콤 다이어리 - js/fphone.js
   📞 반짝이 피처폰 메신저 (도련 · 2026-10-14)
   - 📞 전화기 = 🏪 기본상품점 책상소품 종류 '전화기' (도련 12-10 · js/deskdef.js phone) 를 가지고 있어야 떠요 (책상 위 · 📦 보관함 어디든) · 책상 위 전화기 톡 = 펼치기 (js/deskcustom.js)
       📞 · ⏻ 아래 '친구등록' · '차단목록' 단추 (폰 몸통) · 이름 줄 오른쪽 끝 '도움말' (FP_HELP)
   - 페이지 옆에 접힌 폴더폰이 놓여 있어요 → 끌어서 옮기고 (위치는 이 기기에 기억) · 누르면 열려요
   - 구글로 로그인한 회원끼리 · 둘 다 다이어리를 켜 둔 동안만 쓰는 1:1 문자 (부재중 · 기록 없음)
   - 닉네임 : 전화기에서 정해요 → 서버 '회원 목록' R 칸 (겹치면 다른 닉네임 추천)
   - 연락처 = 내 전화기에 등록한 닉네임들 (🔐 설정 / _내정보.json · 구글 드라이브 · 도련 11-06) · 서버는 몰라요
   - 걸기 : 친구를 고르고 📞 → 파이어스토어 '상대 우편함'에 신호를 넣어요 (등록 안 된 닉네임이면 바로 알려 줘요)
     받는 쪽 : 내 우편함을 듣고 있다가 바로 → 내 목록에 건 사람이 있으면 알람 · 진동 · 벨소리 / 없으면 울리지 않고 '전화를 걸 수 없습니다'
     30초 안에 안 받으면 '자리에 없어요' · 받으면 WebRTC 로 두 브라우저가 직접 연결 → 서버는 빠져요
   - 문자 중에 다른 친구가 걸면 또 울려요 → 받으면 대화가 하나 더 (위 이름표로 바꿔요) · 받든 말든 사용자 마음
   - 연결이 잘 안 되면 끊고 포기 · 끊으면 대화는 사라져요 · 친구를 지우면 그 친구와의 대화도 바로 끊겨요
   - 🚫 차단 (도련 12-10) : 친구를 고르면 목록 아래 '🚫 차단' → 차단만 (목록에 🚫 로 남아요) · 차단 + 목록에서 숨기기 를 골라요
       차단한 친구 = 걸 수 없고 · 그 친구가 걸어도 울리지 않아요 (상대에겐 목록에 없는 것처럼 '걸 수 없어요' · 차단한 줄 몰라요) · 하던 대화는 바로 끊겨요 · 다시 등록해도 막혀요
       '🚫 차단 목록' = 숨긴 친구 👀 다시 보이기 · 🔓 차단 풀기 · 차단 기록 = diary_fp_block (🔐 _내정보.json · 연락처처럼 서버는 몰라요)
       👭 광장에서 한 차단도 같은 목록 (window.blkAll · blkAdd · blkDel · js/world.js) · 이름 숨긴 사람 = 'h:…' 열쇠 → '이름 숨긴 다꾸러 (광장)' 로만 보여요 (전화 차단엔 안 쓰여요)
   - 서버 : 파이어스토어 연결은 js/fbase.js (로그인한 회원 모두 · 출입증에 닉네임) · 닉네임 = 🪪 주민증 닉네임 (🏛 주민센터 js/resident.js 에서 한 번 정해요 · 바꿀 수 없어요) → 새 출입증으로 다시 들어가요
            신호 : 파이어스토어 softsweetdiary-phone · inbox/{받는 닉네임 소문자}/sig · users/{닉네임 소문자} (보안 규칙은 파이어베이스 콘솔)
            읽은 신호는 바로 지워요 · 오래된 신호(90초)는 무시하고 지워요 · 하루 무료량을 넘으면 '오늘은 쉬어요'
   ※ 이 파일이 없어도 다이어리는 정상 동작 */

        const FP_CONTACTS = 'diary_fp_contacts', FP_POS = 'malang_fp_pos', FP_BLOCK = 'diary_fp_block';
        const FP_RING = 30000, FP_LINK = 15000, FP_OLD = 90000;
        const FP_ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }];
        const fp = { el: null, open: false, on: false, unsub: null, nick: '', view: 'home', sel: 0, convs: new Map(), cur: '', ring: [], calling: null, busy: false, err: '', toastT: 0, ringT: 0, buzzT: 0, tone: null, nickTry: null };
        const fpq = s => fp.el && fp.el.querySelector(s);
        const fpEsc = htmlEsc;   // 🧰 js/util.js
        const fpUsable = () => typeof fbUsable === 'function' && fbUsable();

        /* ---------- 연락처 (내 전화기의 닉네임 목록) ---------- */
        function fpContacts() { try { const a = JSON.parse(store.getItem(FP_CONTACTS) || '[]'); return Array.isArray(a) ? a.filter(n => typeof n === 'string') : []; } catch (e) { return []; } }
        function fpSaveContacts(a) { store.setItem(FP_CONTACTS, JSON.stringify(a)); }
        const fpHas = n => fpContacts().some(x => x.toLowerCase() === String(n).toLowerCase());
        /* 🚫 차단 (도련 12-10) : { 소문자 닉네임: { n: 닉네임, hide: 목록에서 숨김, at } } */
        function fpBlocks() { try { const o = JSON.parse(store.getItem(FP_BLOCK) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
        function fpSaveBlocks(o) { store.setItem(FP_BLOCK, JSON.stringify(o)); }
        const fpBlk = n => fpBlocks()[String(n).toLowerCase()] || null;
        const fpShown = () => fpContacts().filter(n => !(fpBlk(n) || {}).hide);   // 목록에 보이는 친구 (숨긴 친구 빼고)
        function fpBlockSet(n, hide) {
            const o = fpBlocks(); o[String(n).toLowerCase()] = { n, hide: !!hide, at: Date.now() }; fpSaveBlocks(o);
            const c = fp.convs.get(n) || [...fp.convs.values()].find(x => x.nick.toLowerCase() === String(n).toLowerCase()); if (c) fpEnd(c, '', false);   // 하던 대화는 바로 끊겨요
            fp.ring.filter(r => r.from.toLowerCase() === String(n).toLowerCase()).forEach(r => fpReject(r));
        }
        function fpUnblock(n) { const o = fpBlocks(); delete o[String(n).toLowerCase()]; fpSaveBlocks(o); }
        /* 👭 광장도 같은 차단 목록 (js/world.js · 도련 12-10) : 열쇠 = 소문자 닉네임 · 'h:…' = 광장에서 차단한 이름 숨긴 사람 (서버만 누군지 알아요) */
        window.blkAll = fpBlocks;
        window.blkAdd = (k, e) => { const o = fpBlocks(); k = String(k).toLowerCase(); if (!k) return; o[k] = Object.assign({ n: k, hide: false, at: Date.now() }, o[k] && { hide: o[k].hide }, e); fpSaveBlocks(o); const c = e && e.n && !e.h && (fp.convs.get(e.n) || [...fp.convs.values()].find(x => x.nick.toLowerCase() === k)); if (c) fpEnd(c, '', false); fpRender(); };
        window.blkDel = k => { const o = fpBlocks(); delete o[String(k).toLowerCase()]; fpSaveBlocks(o); fpRender(); };
        function fpUnhide(n) { const o = fpBlocks(), k = String(n).toLowerCase(); if (o[k]) { o[k].hide = false; fpSaveBlocks(o); } }

        /* ---------- 파이어스토어 (신호 우편함 · 연결은 js/fbase.js) ---------- */
        const fpNl = n => String(n).toLowerCase();
        const fpQuota = e => typeof fbQuota === 'function' && fbQuota(e);
        const fpErr = () => fp.err || (typeof FB !== 'undefined' ? FB.err : 'net');
        const FP_QUOTA_MSG = '오늘은 전화가 너무 많아서 쉬어요… 오후 5시쯤 다시 해 주세요';
        function fpStopListen() { if (fp.unsub) { try { fp.unsub(); } catch (e) {} } fp.unsub = null; fp.on = false; }
        /* 내 우편함 듣기 (파이어스토어에 들어가 있고 닉네임이 있을 때) */
        async function fpConnect() {
            fpStopListen();
            fp.nick = FB.nick;
            if (!fbOn() || !fp.nick) return;
            const { F, db } = FB.sdk, me = fpNl(fp.nick);
            await F.setDoc(F.doc(db, 'users', me), { nd: fp.nick, at: F.serverTimestamp() });   // '등록된 닉네임' 표시 (한 번)
            fp.unsub = F.onSnapshot(F.collection(db, 'inbox', me, 'sig'), snap => {
                fp.err = '';
                snap.docChanges().forEach(ch => {
                    if (ch.type !== 'added') return;
                    const s = ch.doc.data(), at = s.at && s.at.toMillis ? s.at.toMillis() : Date.now();
                    F.deleteDoc(ch.doc.ref).catch(() => {});                   // 읽은 신호는 바로 지워요
                    if (Date.now() - at > (s.t === 'call' ? FP_RING : FP_OLD)) return;   // 오래된 신호는 무시
                    fpSignal(s);
                });
            }, e => { console.warn('📞 우편함:', e); fp.on = false; fp.unsub = null; fp.err = fpQuota(e) ? 'quota' : 'net'; fpRender(); });
            fp.on = true; fp.err = '';
        }
        async function fpSend(t, to, id, sdp) {
            if (!fp.on) return { ok: false, error: 'net' };
            const { F, db } = FB.sdk;
            try {
                await F.addDoc(F.collection(db, 'inbox', fpNl(to), 'sig'), { t, from: fp.nick, fl: fpNl(fp.nick), id, sdp: sdp || '', at: F.serverTimestamp() });
                return { ok: true };
            } catch (e) { console.warn('📞 신호:', e); return { ok: false, error: fpQuota(e) ? 'quota' : 'net' }; }
        }
        async function fpKnown(nick) {                                          // 등록된 닉네임인지 (users)
            const { F, db } = FB.sdk;
            try { return (await F.getDoc(F.doc(db, 'users', fpNl(nick)))).exists() ? 'ok' : 'nonick'; }
            catch (e) { return fpQuota(e) ? 'quota' : 'net'; }
        }

        /* ---------- WebRTC ---------- */
        function fpPC() { return new RTCPeerConnection({ iceServers: FP_ICE }); }
        function fpGather(pc) {                                                 // 연결 정보를 한 번에 다 담아 보내요 (신호 2번으로 연결)
            return new Promise(ok => {
                if (pc.iceGatheringState === 'complete') return ok();
                const t = setTimeout(ok, 2500);
                pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } });
            });
        }
        const fpId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        function fpConv(nick) {
            let c = fp.convs.get(nick);
            if (!c) { c = { nick, pc: null, dc: null, msgs: [], state: 'link', unread: 0, linkT: 0 }; fp.convs.set(nick, c); }
            return c;
        }
        function fpWire(c, dc) {
            c.dc = dc;
            dc.onopen = () => { clearTimeout(c.linkT); c.state = 'on'; fpSys(c, '연결됐어요 ♡'); fpRender(); };
            dc.onmessage = e => {
                let m = null; try { m = JSON.parse(e.data); } catch (x) {}
                if (!m) return;
                if (m.t === 'm' && typeof m.x === 'string') {
                    c.msgs.push({ me: false, x: m.x.slice(0, 500) });
                    if (fp.cur !== c.nick || !fp.open || fp.view !== 'chat') { c.unread++; fpBuzz(true); }
                    fpRender();
                }
                if (m.t === 'bye') fpEnd(c, '상대가 끊었어요');
            };
            dc.onclose = () => { if (c.state !== 'end' && fp.convs.get(c.nick) === c) fpEnd(c, '통화가 끝났어요'); };   // 거는 중에 그만둔 연결은 조용히
        }
        function fpWatch(c) {
            c.pc.onconnectionstatechange = () => { if (['failed', 'disconnected'].includes(c.pc.connectionState) && c.state !== 'end' && fp.convs.get(c.nick) === c) fpEnd(c, '연결이 잘 안 돼서 끊었어요'); };
            c.linkT = setTimeout(() => { if (c.state === 'link') fpEnd(c, '연결이 잘 안 돼서 끊었어요'); }, FP_LINK);
        }
        function fpSys(c, x) { c.msgs.push({ sys: true, x }); }
        function fpEnd(c, why, quiet) {
            if (!c || c.state === 'end') return;
            c.state = 'end'; clearTimeout(c.linkT);
            try { if (c.dc && c.dc.readyState === 'open' && !quiet) c.dc.send(JSON.stringify({ t: 'bye' })); } catch (e) {}
            try { c.dc && c.dc.close(); } catch (e) {}
            try { c.pc && c.pc.close(); } catch (e) {}
            fp.convs.delete(c.nick);                                            // 끊으면 대화는 사라져요
            if (fp.cur === c.nick) fp.cur = fp.convs.keys().next().value || '';
            if (!fp.cur && fp.view === 'chat') fp.view = 'home';
            if (why) fpToast(`${c.nick} · ${why}`);
            fpRender();
        }

        /* ---------- 걸기 ---------- */
        async function fpCall(nick) {
            if (!nick || fp.calling) return;
            if (fpBlk(nick)) { fpToast(`🚫 차단한 친구예요 · 차단을 풀면 걸 수 있어요`); return; }
            if (fp.convs.has(nick)) { fp.cur = nick; fp.view = 'chat'; fpRender(); return; }
            if (!fp.on) { fpToast(fpErr() === 'quota' ? FP_QUOTA_MSG : '📶 연결 중이에요. 잠시 후 다시 걸어 주세요'); if (fbOn()) fpConnect().catch(e => { fp.err = fpQuota(e) ? 'quota' : 'net'; }); return; }
            const id = fpId(), pc = fpPC(), c = { nick, pc, dc: null, msgs: [], state: 'link', unread: 0, linkT: 0 };
            fp.calling = { nick, id, pc, c, t0: Date.now() };
            fp.view = 'calling'; fpRender();
            try {
                fpWire(c, pc.createDataChannel('fp'));
                await pc.setLocalDescription(await pc.createOffer());
                await fpGather(pc);
                if (!fp.calling || fp.calling.id !== id) return;
                const known = await fpKnown(nick);
                const r = known === 'ok' ? await fpSend('call', nick, id, pc.localDescription.sdp) : { ok: false, error: known };
                if (!fp.calling || fp.calling.id !== id) return;
                if (!r.ok) {
                    fpStopCalling();
                    fpToast(r.error === 'nonick' ? `'${nick}'은 등록되지 않은 닉네임이에요` : r.error === 'quota' ? FP_QUOTA_MSG : '전화를 걸지 못했어요');
                    return;
                }
                fp.calling.giveUp = setTimeout(() => {                         // 30초 안에 안 받으면
                    if (!fp.calling || fp.calling.id !== id) return;
                    fpSend('cancel', nick, id).catch(() => {});
                    fpStopCalling(); fpToast(`${nick} · 자리에 없어요`);
                }, FP_RING);
            } catch (e) { console.warn(e); fpStopCalling(); fpToast('전화를 걸지 못했어요'); }
        }
        function fpStopCalling(keep) {
            const k = fp.calling; if (!k) return;
            clearTimeout(k.giveUp); fp.calling = null;
            if (!keep) { try { k.pc.close(); } catch (e) {} if (fp.view === 'calling') fp.view = 'home'; }
            fpRender();
        }
        function fpHangCalling() { const k = fp.calling; if (!k) return; fpSend('cancel', k.nick, k.id).catch(() => {}); fpStopCalling(); }

        /* ---------- 받은 신호 ---------- */
        function fpSignal(s) {
            if (!s || !s.from) return;
            const k = fp.calling;
            if (s.t === 'call') {
                if (!fpHas(s.from) || fpBlk(s.from)) { fpSend('nope', s.from, s.id).catch(() => {}); return; }   // 내 목록에 없거나 🚫 차단한 친구면 울리지 않아요 (상대에겐 똑같이 '걸 수 없어요')
                if (fp.convs.has(s.from)) fpEnd(fp.convs.get(s.from), '', true);                // 같은 친구가 다시 걸면 새로
                if (!fp.ring.some(r => r.id === s.id)) { fp.ring.push({ from: s.from, id: s.id, sdp: s.sdp, t0: Date.now() }); fpRingOn(); }
                return;
            }
            if (s.t === 'cancel') { fp.ring = fp.ring.filter(r => r.id !== s.id); if (!fp.ring.length) fpRingOff(); fpRender(); return; }
            if (!k || k.nick.toLowerCase() !== s.from.toLowerCase() || k.id !== s.id) return;
            if (s.t === 'ans') {
                const c = k.c; fpStopCalling(true);
                fp.convs.set(c.nick, c); fp.cur = c.nick; fp.view = 'chat';
                fpSys(c, '연결하는 중…'); fpWatch(c);
                c.pc.setRemoteDescription({ type: 'answer', sdp: s.sdp }).catch(() => fpEnd(c, '연결이 잘 안 돼서 끊었어요'));
                fpRender();
            } else if (s.t === 'rej') { fpStopCalling(); fpToast(`${k.nick} · 전화를 받지 않아요`); }
            else if (s.t === 'nope') { fpStopCalling(); fpToast('전화를 걸 수 없습니다'); }
        }
        async function fpAccept(r) {
            fp.ring = fp.ring.filter(x => x !== r); if (!fp.ring.length) fpRingOff();
            const c = fpConv(r.from); c.pc = fpPC(); c.state = 'link';
            fp.cur = c.nick; fp.view = 'chat'; fpSys(c, '연결하는 중…'); fpRender();
            c.pc.ondatachannel = e => fpWire(c, e.channel);
            fpWatch(c);
            try {
                await c.pc.setRemoteDescription({ type: 'offer', sdp: r.sdp });
                await c.pc.setLocalDescription(await c.pc.createAnswer());
                await fpGather(c.pc);
                const res = await fpSend('ans', r.from, r.id, c.pc.localDescription.sdp);
                if (!res.ok) fpEnd(c, '연결이 잘 안 돼서 끊었어요');
            } catch (e) { console.warn(e); fpEnd(c, '연결이 잘 안 돼서 끊었어요'); }
        }
        function fpReject(r) {
            fp.ring = fp.ring.filter(x => x !== r); if (!fp.ring.length) fpRingOff();
            fpSend('rej', r.from, r.id).catch(() => {});
            fpRender();
        }

        /* ---------- 알람 · 진동 · 벨소리 ---------- */
        function fpRingOn() {
            fp.el.classList.add('ringing');
            if (!fp.ringT) {
                const tick = () => {
                    const now = Date.now();
                    fp.ring = fp.ring.filter(r => now - r.t0 < FP_RING);         // 30초 지나면 그만 울려요
                    if (!fp.ring.length) { fpRingOff(); fpRender(); return; }
                    fpBuzz(); fpTone();
                };
                tick(); fp.ringT = setInterval(tick, 1800);
            }
            fpRender();
        }
        function fpRingOff() { clearInterval(fp.ringT); fp.ringT = 0; if (fp.el) fp.el.classList.remove('ringing'); }
        function fpBuzz(short) {
            buzz(short ? 60 : [300, 120, 300]);
            if (short && fp.el) { rePop(fp.el, 'buzz'); }
        }
        function fpTone() {                                                     // 8비트 벨소리 (소리 설정을 따라요 · js/sound.js)
            const ac = typeof sndFx === 'function' ? sndFx() : null; if (!ac) return;
            const notes = [1046, 1318, 1568, 1318, 1046, 1568], t0 = ac.currentTime + .02;
            notes.forEach((f, i) => {
                const o = ac.createOscillator(), g = ac.createGain();
                o.type = 'square'; o.frequency.value = f;
                g.gain.setValueAtTime(0, t0 + i * .11); g.gain.linearRampToValueAtTime(.05, t0 + i * .11 + .01); g.gain.linearRampToValueAtTime(0, t0 + i * .11 + .1);
                o.connect(g); g.connect(ac.destination); o.start(t0 + i * .11); o.stop(t0 + i * .11 + .11);
            });
        }

        /* ---------- 문자 ---------- */
        function fpSendMsg() {
            const inp = fpq('.fp-in'), c = fp.convs.get(fp.cur);
            const x = inp ? inp.value.trim() : '';
            if (!x || !c || c.state !== 'on' || !c.dc || c.dc.readyState !== 'open') return;
            try { c.dc.send(JSON.stringify({ t: 'm', x: x.slice(0, 500) })); } catch (e) { fpEnd(c, '연결이 잘 안 돼서 끊었어요'); return; }
            c.msgs.push({ me: true, x: x.slice(0, 500) }); inp.value = '';
            fpRender(true);
        }

        /* 🚨 신고 (도련 12-09 · 까닭 고르기 · 보내기 = js/resident.js · 관리센터 🚨 신고 탭) */
        async function fpReport(nick) {
            if (!nick || typeof reportPick !== 'function') return;
            const w = await reportPick(nick); if (!w) return;
            const e = await reportSend({ kind: 'phone', why: w, nick });
            fpToast(e || '🚨 신고했어요 · 말랑달콤이 확인해 볼게요');
        }
        /* ---------- 화면 ---------- */
        function fpToast(x) {
            const t = fpq('.fp-toast'); if (!t) return;
            t.textContent = x; t.hidden = false; clearTimeout(fp.toastT);
            fp.toastT = setTimeout(() => { t.hidden = true; }, 2800);
        }
        function fpScreenHTML() {
            if (!fpUsable()) return `<div class="fp-pad fp-center">📵<br>구글로 로그인하면<br>친구와 문자할 수 있어요</div>`;
            if (!fbOn() && !FB.err) return `<div class="fp-pad fp-center">📶 연결 중…</div>`;
            if (fp.ring.length) {
                const r = fp.ring[0];
                return `<div class="fp-pad fp-center fp-ringv"><div class="fp-big">📞</div><b>${fpEsc(r.from)}</b><div class="fp-dim">전화가 왔어요${fp.ring.length > 1 ? ` (+${fp.ring.length - 1})` : ''}</div>
                    <div class="fp-row"><button type="button" class="fp-btn ok" data-a="accept">받기</button><button type="button" class="fp-btn no" data-a="reject">거절</button></div></div>`;
            }
            if (!fp.nick) return `<div class="fp-pad fp-center">🪪<br>주민센터에서 닉네임을 정하면<br>친구와 전화할 수 있어요<div class="fp-row"><button type="button" class="fp-btn ok" data-a="resident">🏛 주민센터</button></div></div>`;   // 🪪 닉네임 = 주민증 (js/resident.js · 도련 12-09)
            if (fp.view === 'calling' && fp.calling) return `<div class="fp-pad fp-center"><div class="fp-big fp-wave">📞</div><b>${fpEsc(fp.calling.nick)}</b><div class="fp-dim">거는 중<span class="fp-dots"></span></div>
                <div class="fp-row"><button type="button" class="fp-btn no" data-a="hang">끊기</button></div></div>`;
            const tabs = fp.convs.size ? `<div class="fp-tabs">${[...fp.convs.values()].map(c => `<button type="button" class="fp-tab${c.nick === fp.cur && fp.view === 'chat' ? ' on' : ''}" data-a="tab" data-n="${fpEsc(c.nick)}">${fpEsc(c.nick)}${c.unread ? `<i>${c.unread}</i>` : ''}</button>`).join('')}<button type="button" class="fp-tab${fp.view !== 'chat' ? ' on' : ''}" data-a="home">☰</button></div>` : '';
            if (fp.view === 'chat' && fp.convs.has(fp.cur)) {
                const c = fp.convs.get(fp.cur); c.unread = 0;
                return `${tabs}<div class="fp-msgs">${c.msgs.map(m => m.sys ? `<div class="fp-sys">${fpEsc(m.x)}</div>` : `<div class="fp-msg ${m.me ? 'me' : ''}">${fpEsc(m.x)}</div>`).join('')}</div>
                    <div class="fp-row fp-send"><input class="fp-in" maxlength="500" placeholder="${c.state === 'on' ? '문자 쓰기' : '연결하는 중…'}" ${c.state === 'on' ? '' : 'disabled'}><button type="button" class="fp-btn ok" data-a="send" ${c.state === 'on' ? '' : 'disabled'}>➤</button><button type="button" class="fp-mini" data-a="report" title="신고" aria-label="신고">🚨</button></div>`;
            }
            if (fp.view === 'add') return `${tabs}<div class="fp-pad"><div class="fp-title">친구 등록</div><div class="fp-dim">서로 등록해야 전화가 돼요</div>
                <div class="fp-row"><input class="fp-in" maxlength="10" placeholder="친구 닉네임"><button type="button" class="fp-btn ok" data-a="addok">등록</button></div>
                <button type="button" class="fp-link" data-a="home">← 돌아가기</button></div>`;
            if (fp.view === 'block' && fp.blkN) {                                 // 🚫 차단 고르기
                const n = fpEsc(fp.blkN);
                return `${tabs}<div class="fp-pad"><div class="fp-title">🚫 ${n} 차단</div><div class="fp-dim">차단하면 서로 전화 · 문자를 할 수 없어요<br>상대에게는 차단한 걸 알리지 않아요<br>🔓 언제든 '차단 목록'에서 풀 수 있어요</div>
                    <div class="fp-col"><button type="button" class="fp-btn no" data-a="blkok" data-h="0">🚫 차단만 하기<small>목록에 🚫 로 남아요</small></button><button type="button" class="fp-btn no" data-a="blkok" data-h="1">🙈 차단 + 목록에서 숨기기<small>차단 목록에서 다시 보이게 할 수 있어요</small></button></div>
                    <button type="button" class="fp-link" data-a="home">← 돌아가기</button></div>`;
            }
            if (fp.view === 'blist') {                                             // 🚫 차단 목록 : 숨긴 친구 보이기 · 차단 풀기
                const B = Object.values(fpBlocks()).sort((a, b) => b.at - a.at);
                const K = Object.keys(fpBlocks()).sort((a, b) => fpBlocks()[b].at - fpBlocks()[a].at), O = fpBlocks();
                return `${tabs}<div class="fp-pad"><div class="fp-title">🚫 차단 목록${K.length ? ` (${K.length})` : ''}</div><div class="fp-dim">🔓 차단을 풀면 다시 전화 · 문자를 할 수 있어요</div>
                    <div class="fp-list">${K.length ? K.map(k => { const b = O[k]; return `<div class="fp-item fp-blk"><span>${b.h ? '🚫 이름 숨긴 다꾸러 <small>(광장)</small>' : `${b.hide ? '🙈' : '🚫'} ${fpEsc(b.n)}`}</span>${!b.h && b.hide && fpHas(b.n) ? `<button type="button" class="fp-mini" data-a="unhide" data-n="${fpEsc(b.n)}">👀 보이기</button>` : ''}<button type="button" class="fp-mini" data-a="unblk" data-k="${fpEsc(k)}" data-n="${fpEsc(b.n)}">🔓 풀기</button></div>`; }).join('') : `<div class="fp-dim fp-center">차단한 친구가 없어요</div>`}</div>
                    <button type="button" class="fp-link" data-a="home">← 돌아가기</button></div>`;
            }
            const list = fpShown();
            if (fp.sel >= list.length) fp.sel = Math.max(0, list.length - 1);
            const selN = list[fp.sel], selB = selN && fpBlk(selN);
            return `${tabs}<div class="fp-head"><span>♥ ${fpEsc(fp.nick)}</span><button type="button" class="fp-help" data-a="help" title="피처폰 도움말">도움말</button></div>
                <div class="fp-list">${list.length ? list.map((n, i) => `<div class="fp-item${i === fp.sel ? ' on' : ''}${fpBlk(n) ? ' fp-blk' : ''}" data-a="sel" data-i="${i}"><span>${fpBlk(n) ? '🚫 ' : ''}${fpEsc(n)}</span>${fpBlk(n) ? '' : `<button type="button" class="fp-mini call" data-a="call" data-n="${fpEsc(n)}" aria-label="${fpEsc(n)}에게 전화">📞</button>`}<button type="button" class="fp-mini" data-a="del" data-n="${fpEsc(n)}" aria-label="${fpEsc(n)} 지우기">✕</button></div>`).join('') : `<div class="fp-dim fp-center">아직 친구가 없어요</div>`}</div>
                ${selN ? `<div class="fp-row fp-selact">${selB ? `<button type="button" class="fp-btn" data-a="unblk" data-n="${fpEsc(selN)}">🔓 ${fpEsc(selN)} 차단 풀기</button>` : `<button type="button" class="fp-btn" data-a="blk" data-n="${fpEsc(selN)}">🚫 ${fpEsc(selN)} 차단</button>`}</div>` : ''}
                ${fpErr() === 'quota' ? `<div class="fp-dim">💤 ${FP_QUOTA_MSG}</div>` : fpErr() === 'setup' ? `<div class="fp-dim">🔧 전화 서비스 준비 중이에요</div>` : fpErr() || !fp.on ? `<div class="fp-dim">📶 연결이 불안정해요</div>` : ''}`;
        }
        function fpRender(keepFocus) {
            if (!fp.el) return;
            const scr = fpq('.fp-screen'), outer = fpq('.fp-outer-txt');
            const bn = fpq('.fp-bar-nick'); if (bn) bn.textContent = fp.nick ? '♥ ' + fp.nick : '';
            if (outer) outer.textContent = fp.ring.length ? '📞 ' + fp.ring[0].from : [...fp.convs.values()].some(c => c.unread) ? '✉ 새 문자' : fpClock();
            fp.el.classList.toggle('is-open', fp.open);
            if (!scr || !fp.open) return;
            const inp = scr.querySelector('.fp-in'), had = inp && document.activeElement === inp ? inp.value : null;
            scr.querySelector('.fp-body').innerHTML = fpScreenHTML();
            const box = scr.querySelector('.fp-msgs'); if (box) box.scrollTop = box.scrollHeight;
            const ni = scr.querySelector('.fp-in');
            if (ni && had != null && !keepFocus) { ni.value = had; ni.focus(); }
            if (ni && keepFocus) ni.focus();
        }
        const fpClock = () => { const d = new Date(); return `♡ ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
        setInterval(() => { if (fp.el && !fp.open) fpRender(); }, 30000);

        function fpAction(a, b) {
            const list = fpContacts();
            if (a === 'accept') fpAccept(fp.ring[0]);
            else if (a === 'reject') fpReject(fp.ring[0]);
            else if (a === 'hang') fpHangCalling();
            else if (a === 'resident') { if (typeof openResident === 'function') openResident(); }
            else if (a === 'report') fpReport(fp.cur);
            else if (a === 'home') { fp.view = 'home'; fpRender(); }
            else if (a === 'add') { fp.view = 'add'; fpRender(); const i = fpq('.fp-in'); if (i) i.focus(); }
            else if (a === 'addok') {
                const n = (fpq('.fp-in') && fpq('.fp-in').value || '').trim();
                if (!/^[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9_♡♥★☆]{2,10}$/.test(n)) { fpToast('닉네임을 확인해 주세요'); return; }
                if (fp.nick && n.toLowerCase() === fp.nick.toLowerCase()) { fpToast('내 닉네임이에요'); return; }
                if (fpBlk(n)) { fpToast(`🚫 차단한 친구예요 · 차단 목록에서 풀 수 있어요`); return; }
                if (!fpHas(n)) fpSaveContacts(list.concat(n));
                fp.view = 'home'; fp.sel = fpShown().length - 1; fpToast(`${n} 등록했어요`); fpRender();
            }
            else if (a === 'del') {
                const n = b.dataset.n;
                showMsg(`<b>${fpEsc(n)}</b>을(를) 전화기에서 지울까요?<br><span style="font-size:12px;color:#777;">지우면 서로 전화 · 문자를 할 수 없어요.</span>`, true).then(ok => {
                    if (!ok) return;
                    fpSaveContacts(fpContacts().filter(x => x.toLowerCase() !== n.toLowerCase()));
                    const c = fp.convs.get(n); if (c) fpEnd(c, '', false);               // 지우면 바로 끊겨요 (상대에게는 '통화가 끝났어요'만)
                    fpRender();
                });
            }
            else if (a === 'sel') { fp.sel = +b.dataset.i || 0; fpRender(); }
            else if (a === 'blk') { fp.blkN = b.dataset.n; fp.view = 'block'; fpRender(); }
            else if (a === 'blkok') {
                const n = fp.blkN, hide = b.dataset.h === '1'; if (!n) return;
                fpBlockSet(n, hide); fp.view = 'home'; fp.blkN = '';
                fpToast(hide ? `🙈 ${n} 차단하고 숨겼어요 · 🚫 차단 목록에서 풀 수 있어요` : `🚫 ${n} 차단했어요 · 언제든 풀 수 있어요`); fpRender();
            }
            else if (a === 'blist') { fp.view = 'blist'; fpRender(); }
            else if (a === 'help') { if (window.showMsg) showMsg(FP_HELP); }   // 📖 피처폰 도움말 (설정 도움말과 따로 · 도련 12-10)
            else if (a === 'unblk') { const n = b.dataset.n, k = b.dataset.k; if (k) { const o = fpBlocks(); delete o[k]; fpSaveBlocks(o); } else fpUnblock(n); fpToast(`🔓 ${/^h:/.test(k || '') ? '이름 숨긴 다꾸러' : n} 차단을 풀었어요`); if (!Object.keys(fpBlocks()).length && fp.view === 'blist') fp.view = 'home'; fpRender(); }
            else if (a === 'unhide') { const n = b.dataset.n; fpUnhide(n); fpToast(`👀 ${n} 목록에 다시 보여요 (🚫 차단은 그대로)`); fpRender(); }
            else if (a === 'call') fpCall(b.dataset.n);
            else if (a === 'tab') { fp.cur = b.dataset.n; fp.view = 'chat'; fpRender(); }
            else if (a === 'send') fpSendMsg();
        }
        /* 키패드 : 📞 통화 · ⏻ 끊기 · ▲▼ 고르기 · ♥ 확인 */
        const FP_HELP = helpHtml('📞 피처폰', [
            ['📱 아래 단추', [['친구등록 (📞 아래)', '친구 닉네임을 등록해요 (서로 등록해야 전화가 돼요)'], ['차단목록 (⏻ 아래)', '차단한 친구 목록을 열어요']]],
            ['📞 전화 · 문자', [['걸기', '친구를 고르고 📞 또는 ♥'], ['받기', '울리면 받기 → 문자를 주고받아요'], ['끊기', '⏻']]],
            ['🚫 차단하기 (친구를 고르면 아래 🚫 차단)', [['차단만 하기', '목록에 🚫 로 남아요'], ['차단 + 목록에서 숨기기', '목록에서 안 보여요'], ['차단하면', '서로 전화 · 문자를 못 해요 (상대는 몰라요)']]],
            ['🚫 차단목록', [['👀 보이기', '숨긴 친구를 다시 목록에 보여요'], ['🔓 풀기', '차단을 풀어요'], ['이름 숨긴 다꾸러 (광장)', '광장에서 이름을 숨긴 사람을 차단한 거예요']]],
            ['🚨 신고', [['신고', '문자 창의 🚨']]]
        ]);
        function fpKey(k) {
            if (!fp.open) { fpSetOpen(true); return; }
            const list = fpShown();
            if (k === 'call') {
                if (fp.ring.length) return fpAccept(fp.ring[0]);
                if (fp.view === 'chat') return fpSendMsg();
                if (fp.view === 'home' && list[fp.sel]) return fpCall(list[fp.sel]);
            }
            if (k === 'add' || k === 'blist') { if (fp.ring.length || fp.calling) return; fp.view = k; fpRender(); const i = k === 'add' && fpq('.fp-in'); if (i) i.focus(); return; }   // ＋ 친구 등록 · 🚫 차단 목록 = 📞 · ⏻ 아래 단추 (도련 12-10 '화면이 좁아')
            if (k === 'end') {
                if (fp.ring.length) return fpReject(fp.ring[0]);
                if (fp.calling) return fpHangCalling();
                if (fp.view === 'chat' && fp.convs.has(fp.cur)) return fpEnd(fp.convs.get(fp.cur), '통화를 끊었어요');
                if (fp.view !== 'home') { fp.view = 'home'; return fpRender(); }
                return fpSetOpen(false);
            }
            if ((k === 'up' || k === 'down') && fp.view === 'home' && list.length) { fp.sel = (fp.sel + (k === 'up' ? -1 : 1) + list.length) % list.length; fpRender(); }
            if (k === 'ok' && fp.view === 'home' && list[fp.sel]) fpCall(list[fp.sel]);
        }
        function fpSetOpen(o) {
            fp.open = o;
            fpRender(); fpClamp();
        }

        /* ---------- 폰 그림 (SVG · 반짝이 핑크 · 직접 그린 모양) ---------- */
        function fpSvgOpen() {
            const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
            const kp = keys.map((k, i) => { const x = 30 + (i % 3) * 50, y = 312 + Math.floor(i / 3) * 27; return `<rect x="${x}" y="${y}" width="40" height="19" rx="9.5" fill="url(#fpKey)" stroke="#e7a3bd" stroke-width="1"/><text x="${x + 20}" y="${y + 13.5}" text-anchor="middle" font-size="11" fill="#b14a75" font-family="sans-serif">${k}</text>`; }).join('');
            return `<svg class="fp-svg" viewBox="0 0 210 430" aria-hidden="true">
              <defs>
                <linearGradient id="fpBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd3e4"/><stop offset=".5" stop-color="#f7a9c7"/><stop offset="1" stop-color="#ef8fb5"/></linearGradient>
                <linearGradient id="fpKey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6fa"/><stop offset="1" stop-color="#ffd9e8"/></linearGradient>
                <pattern id="fpGlit" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#fff" opacity=".75"/><circle cx="6.5" cy="6" r=".8" fill="#fff" opacity=".5"/></pattern>
                <radialGradient id="fpGem" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#ffb3d1"/><stop offset="1" stop-color="#e2558f"/></radialGradient>
              </defs>
              <rect x="12" y="6" width="186" height="196" rx="30" fill="url(#fpBody)" stroke="#d9789f" stroke-width="2"/>
              <rect x="12" y="6" width="186" height="196" rx="30" fill="url(#fpGlit)"/>
              <rect x="26" y="26" width="158" height="160" rx="14" fill="#5b3446"/>
              <rect x="12" y="206" width="186" height="216" rx="30" fill="url(#fpBody)" stroke="#d9789f" stroke-width="2"/>
              <rect x="12" y="206" width="186" height="216" rx="30" fill="url(#fpGlit)"/>
              <rect x="60" y="196" width="90" height="16" rx="8" fill="#f2b9cf" stroke="#d9789f" stroke-width="1.5"/>
              <path d="M105 14c-3-4-9-3-9 2 0 4 9 9 9 9s9-5 9-9c0-5-6-6-9-2z" fill="url(#fpGem)"/>
              <g class="fp-k" data-k="call"><rect x="22" y="228" width="44" height="26" rx="13" fill="#bff0cf" stroke="#5fbf86" stroke-width="1.5"/><text x="44" y="246" text-anchor="middle" font-size="14">📞</text></g>
              <g class="fp-k" data-k="end"><rect x="144" y="228" width="44" height="26" rx="13" fill="#ffc7d2" stroke="#e0607d" stroke-width="1.5"/><text x="166" y="246" text-anchor="middle" font-size="13" fill="#c2385c" font-family="sans-serif" font-weight="700">⏻</text></g>
              <g class="fp-k" data-k="add"><rect x="20" y="262" width="48" height="19" rx="9.5" fill="#fff3f8" stroke="#e7a3bd" stroke-width="1.2"/><text x="44" y="275.5" text-anchor="middle" font-size="9" fill="#b14a75" font-family="sans-serif" font-weight="700">친구등록</text></g>
              <g class="fp-k" data-k="blist"><rect x="142" y="262" width="48" height="19" rx="9.5" fill="#fff3f8" stroke="#e7a3bd" stroke-width="1.2"/><text x="166" y="275.5" text-anchor="middle" font-size="9" fill="#b14a75" font-family="sans-serif" font-weight="700">차단목록</text></g>
              <circle cx="105" cy="262" r="34" fill="#ffe3ee" stroke="#e7a3bd" stroke-width="1.5"/>
              <g class="fp-k" data-k="up"><path d="M93 240 L105 230 L117 240 Z" fill="#e58fb3"/><rect x="88" y="226" width="34" height="18" fill="transparent"/></g>
              <g class="fp-k" data-k="down"><path d="M93 284 L105 294 L117 284 Z" fill="#e58fb3"/><rect x="88" y="280" width="34" height="18" fill="transparent"/></g>
              <g class="fp-k" data-k="ok"><path d="M105 255c-5-7-15-5-15 3 0 7 15 16 15 16s15-9 15-16c0-8-10-10-15-3z" fill="url(#fpGem)" stroke="#d9608f" stroke-width="1"/></g>
              ${kp}
              <path d="M38 410c-2-3-7-2-7 1 0 3 7 7 7 7s7-4 7-7c0-3-5-4-7-1z M172 410c-2-3-7-2-7 1 0 3 7 7 7 7s7-4 7-7c0-3-5-4-7-1z" fill="url(#fpGem)"/>
              <g class="fp-charm"><path d="M198 220 q8 10 4 24" fill="none" stroke="#c9b6c0" stroke-width="2" stroke-dasharray="3 2"/><path d="M202 252c-5-7-15-5-15 3 0 7 15 16 15 16s15-9 15-16c0-8-10-10-15-3z" fill="url(#fpGem)" stroke="#d9608f" stroke-width="1"/></g>
            </svg>`;
        }
        function fpSvgClosed() {
            return `<svg class="fp-svg" viewBox="0 0 120 170" aria-hidden="true">
              <defs>
                <linearGradient id="fpBodyC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd3e4"/><stop offset=".5" stop-color="#f7a9c7"/><stop offset="1" stop-color="#ef8fb5"/></linearGradient>
                <pattern id="fpGlitC" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#fff" opacity=".75"/><circle cx="6" cy="5.5" r=".7" fill="#fff" opacity=".5"/></pattern>
                <radialGradient id="fpGemC" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#ffb3d1"/><stop offset="1" stop-color="#e2558f"/></radialGradient>
              </defs>
              <rect x="8" y="6" width="100" height="156" rx="24" fill="url(#fpBodyC)" stroke="#d9789f" stroke-width="2"/>
              <rect x="8" y="6" width="100" height="156" rx="24" fill="url(#fpGlitC)"/>
              <rect x="26" y="30" width="64" height="44" rx="9" fill="#5b3446"/>
              <circle cx="58" cy="18" r="5" fill="#5b3446" stroke="#f2b9cf" stroke-width="2"/>
              <path d="M58 100c-5-7-15-5-15 3 0 7 15 16 15 16s15-9 15-16c0-8-10-10-15-3z" fill="url(#fpGemC)" stroke="#d9608f" stroke-width="1"/>
              <g class="fp-charm"><path d="M108 120 q8 8 4 20" fill="none" stroke="#c9b6c0" stroke-width="2" stroke-dasharray="3 2"/><path d="M112 146c-4-5-12-4-12 2 0 5 12 12 12 12s12-7 12-12c0-6-8-7-12-2z" fill="url(#fpGemC)"/></g>
            </svg>`;
        }
        function fpBuild() {
            if (fp.el) return;
            const el = document.createElement('div');
            el.id = 'fpPhone'; el.className = 'fp-phone'; el.hidden = true;
            el.innerHTML = `<div class="fp-closed" role="button" tabindex="0" aria-label="피처폰 열기">${fpSvgClosed()}<div class="fp-outer"><span class="fp-outer-txt"></span></div></div>
                <div class="fp-opened">${fpSvgOpen()}<div class="fp-screen"><div class="fp-bar"><span>📶</span><span class="fp-bar-nick"></span><span>▮▮▮</span></div><div class="fp-body"></div><div class="fp-toast" hidden></div></div>
                <button type="button" class="fp-fold" aria-label="피처폰 접기">⌄</button></div>`;
            document.body.appendChild(el); fp.el = el;
            el.addEventListener('click', e => {
                const k = e.target.closest('.fp-k'); if (k) { fpKey(k.dataset.k); return; }
                const b = e.target.closest('[data-a]'); if (b && !b.disabled) { fpAction(b.dataset.a, b); return; }
                if (e.target.closest('.fp-fold')) { fpSetOpen(false); return; }
                if (!fp.open && !fp.dragged && (e.target === el || e.target.closest('.fp-closed'))) fpSetOpen(true);   // 잡고 누르면 클릭이 폰 전체로 와요 (pointer capture)
            });
            el.addEventListener('keydown', e => {
                if (e.key === 'Enter' && e.target.classList.contains('fp-in')) { e.preventDefault(); if (fp.view === 'chat' || fp.view === 'add') fpAction(fp.view === 'chat' ? 'send' : 'addok'); }
                if (e.key === 'Enter' && e.target.classList.contains('fp-closed')) fpSetOpen(true);
            });
            fpDrag(el);
            fpPlace();
        }
        /* ---------- 끌어서 옮기기 (화면 · 버튼은 빼고 몸통을 잡아요) ---------- */
        function fpDrag(el) {
            let d = null;
            el.addEventListener('pointerdown', e => {
                if (e.button > 0 || e.target.closest('.fp-screen, .fp-k, .fp-fold, button, input')) return;
                const r = el.getBoundingClientRect();
                d = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, x0: e.clientX, y0: e.clientY, moved: false };
                fp.dragged = false;
                try { el.setPointerCapture(e.pointerId); } catch (x) {}
            });
            el.addEventListener('pointermove', e => {
                if (!d || d.id !== e.pointerId) return;
                if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 6) return;
                d.moved = true; fp.dragged = true; e.preventDefault();
                el.style.left = (e.clientX - d.dx) + 'px'; el.style.top = (e.clientY - d.dy) + 'px';
                fpClamp();
            });
            const up = e => {
                if (!d || d.id !== e.pointerId) return;
                if (d.moved) { try { localStorage.setItem(FP_POS, JSON.stringify({ x: parseFloat(el.style.left) / innerWidth, y: parseFloat(el.style.top) / innerHeight })); } catch (x) {} setTimeout(() => { fp.dragged = false; }, 0); }
                d = null;
            };
            el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        }
        function fpPlace() {
            let p = lsGet(FP_POS, null);
            const pg = document.getElementById('diaryWrapper'), r = pg ? pg.getBoundingClientRect() : { right: innerWidth - 20, bottom: innerHeight - 120 };
            const x = p && isFinite(p.x) ? p.x * innerWidth : Math.min(innerWidth - 110, r.right - 60), y = p && isFinite(p.y) ? p.y * innerHeight : Math.min(innerHeight - 260, r.bottom - 300);
            fp.el.style.left = x + 'px'; fp.el.style.top = y + 'px';
            fpClamp();
        }
        function fpClamp() {
            if (!fp.el || fp.el.hidden) return;
            const r = fp.el.getBoundingClientRect();
            const x = Math.max(4, Math.min(innerWidth - r.width - 4, r.left)), y = Math.max(4, Math.min(innerHeight - Math.min(r.height, innerHeight - 8) - 4, r.top));
            fp.el.style.left = x + 'px'; fp.el.style.top = y + 'px';
        }
        addEventListener('resize', () => { if (fp.el) fpPlace(); });

        /* ---------- 켜기 : 로그인 + 📞 전화기 소품을 가지고 있으면 (다이어리를 펼치지 않아도) ---------- */
        /* 파이어스토어에 들어가면 (처음 · 닉네임을 바꿨을 때 · 로그아웃) → 우편함 다시 */
        function fpAuthed() {
            fp.nick = FB.nick; fp.err = ''; fp.retryAt = Date.now() + 60000;   // 우편함이 안 열리면 1분 뒤 다시
            if (!fp.el || fp.el.hidden) return;
            fpConnect().catch(e => { console.warn('📞 우편함:', e); fp.err = fpQuota(e) ? 'quota' : 'net'; }).then(fpRender);
            fpRender();
        }
        window.addEventListener('fbauth', fpAuthed);
        function fpSync() {
            const show = fpUsable() && fpOwned() && (typeof ftOn !== 'function' || ftOn('fphone'));   // 📞 전화기를 가지고 있으면 늘 (다이어리를 펼치지 않은 책상에서도 · 도련 12-10 '톡해도 반응이 없어')
            if (!show) {
                if (fp.el && !fp.el.hidden) { fp.el.hidden = true; fpStopListen(); fp.err = ''; fp.ring = []; fpRingOff(); fp.convs.forEach(c => fpEnd(c, '', false)); fpStopCalling(); }
                return;
            }
            fpBuild();
            if (fp.el.hidden) { fp.el.hidden = false; fpPlace(); fpAuthed(); }
            else if (fbOn() && fp.nick && !fp.on && Date.now() >= (fp.retryAt || 0)) fpAuthed();             // 우편함이 끊겼으면 다시
        }
        setInterval(fpSync, 1500);
        window.fpSync = fpSync;
        /* 📞 전화기 = 🏪 기본상품점 책상소품 (도련 12-10) : 소품 종류 phone (js/deskdef.js) 을 가지고 있어야 떠요 (책상 위 · 📦 보관함 어디든) · 책상 위 전화기 톡 = 펼치기 */
        function fpOwned() { try { return !!(window.deskOwnIds && window.dkCat) && window.deskOwnIds().some(id => ((window.dkCat(id) || {}).can || []).includes('phone')); } catch (e) { return false; } }
        window.fpOpenFromDesk = el => {
            fpSync();
            if (fp.el && !fp.el.hidden) {
                if (el && !lsGet(FP_POS, null)) { const r = el.getBoundingClientRect(); fp.el.style.left = (r.right + 12) + 'px'; fp.el.style.top = (r.bottom - 440) + 'px'; }   // 옮긴 적이 없으면 책상 위 전화기 옆에서 펼쳐요
                return fpSetOpen(true);
            }
            if (!window.showMsg) return;                                      // 안 뜬 까닭에 맞게 (도련 12-10)
            if (typeof ftOn === 'function' && !ftOn('fphone')) return showMsg('📞 전화기는 준비 중이에요');
            if (!fpUsable()) return showMsg('📞 구글로 로그인하면<br>친구와 전화할 수 있어요');
        };

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['fphone'] = true;
