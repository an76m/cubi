/* 말랑달콤 다이어리 - js/onedev.js
   🔌 한 번에 한 기기 : 켜짐 표시 · 꺼짐 표시 · 처음 선물 맡기
   쓰는 부품 : pend · app · diag · drive · drvsync · dash · drvname */

        /* 🔌 한 번에 한 기기만 (도련 11-22 '동시에 켜면 한쪽 기기를 끄게 · 그 뒤로 드라이브에 저장 · 요청은 가능한 안 쓰게')
             켤 때 = 숨은 칸(appDataFolder)에 '열림' 표시 1번 쓰기 (이 기기 파일 하나 · 번호는 이 기기에 기억 · 요청 1번)
             → 먼저 켜 둔 기기는 돌아올 때 이미 하는 '바뀐 것 묻기'(changes) 에서 나보다 나중 표시를 보면 = 멈춰요 (요청 0번 더)
             멈춘 기기 = 안 올려요 · 못 올린 것은 버려요 (☁ 드라이브가 1순위) · 안내를 닫으면 = 이 기기에서 다시 열기 (그러면 다른 기기가 멈춰요)
             같은 브라우저 다른 탭도 같아요 (탭마다 '이 창이 쓴 것'이 달라서) · 🏠 로그인 없이 쓰기는 이 브라우저 하나라 안 해요
           🔌 꺼도 '켜져 있어요'가 뜨던 것 고침 (도련 12-13) : 앱을 그냥 닫거나 (밀어서 닫기 · 폰이 정리) 로그인 표가 끝나 '꺼짐'을 못 남긴 표시
             · 화면을 내리면 = 꺼짐 (visibilitychange · 폰은 창 닫기보다 잘 가요) · 다시 올리면 = 켜짐 (지금 쓰는 기기가 이겨요)
             · 쓰는 동안 30분마다 = 살아 있어요 (hb '1' · 다른 기기는 이걸 '나중에 켰어요'로 보지 않아요 · 요청 1번)
             · 1시간 넘게 안 고쳐진 켜짐 표시 = 꺼진 셈 (경고 안 해요) · 이 기기가 예전에 만든 표시 (dev 같음) = 꺼짐으로 정리 */
        const OPEN_NAME = '_열림.json', OPEN_LS = 'malang_open_id', OPEN_BEAT = 30 * 60000, OPEN_STALE = 60 * 60000;   // 💓 살아 있어요 30분마다 · ⏳ 1시간 = 꺼진 셈
        let openAt = 0, openBeatAt = 0;
        const openKey = () => OPEN_LS + ':' + pendWho();
        const openMine = () => { try { return localStorage.getItem(openKey()) || ''; } catch (e) { return ''; } };
        /* 🎁 처음 선물 맡기 (도련 12-02 : 두 기기가 동시에 처음 열면 선물이 두 번) : 앱 숨은 칸(appDataFolder)에 '_처음선물.json' (이 기기 번호) 을 남기고
           1.5초 뒤 다시 봐서 가장 먼저 만든 기기만 줘요 · 2분 지난 표시는 없는 셈 (그 기기가 중간에 꺼졌어요) · 계정마다 평생 한 번 (요청 3번) · 못 닿으면 = 맡아요 (예전처럼) */
        async function driveGiftClaim() {
            if (drive.local || !drive.ready || drive.guest) return true;
            const NAME = '_처음선물.json', me = diagDev;
            const list = async () => { const r = await gfetch(`https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${encodeURIComponent(`name='${NAME}' and trashed=false`)}&fields=files(id,createdTime,appProperties)&pageSize=20`); return r.ok ? ((await r.json()).files || []) : null; };
            try {
                let L = await list(); if (!L) return true;
                const live = x => Date.now() - Date.parse(x.createdTime || 0) < 120000;
                if (L.some(x => live(x) && (x.appProperties || {}).dev !== me)) return false;   // 다른 기기가 맡았어요
                if (!L.some(x => live(x))) {
                    const b = 'diary_boundary_' + Math.random().toString(36).slice(2), meta = { name: NAME, mimeType: 'application/json', parents: ['appDataFolder'], appProperties: { dev: me } };
                    const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n{}\r\n--${b}--`;
                    await gfetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', { sys: 1, method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body });
                    await waitMs(1500); L = (await list()) || L;
                }
                const w = L.filter(live).sort((a, c) => (a.createdTime || '').localeCompare(c.createdTime || '') || a.id.localeCompare(c.id))[0];
                return !w || (w.appProperties || {}).dev === me;
            } catch (e) { return true; }
        }
        window.driveGiftClaim = driveGiftClaim;
        async function openMark() {
            if (drive.local || !drive.ready || drive.guest) return;
            const lk = openKey(), body = JSON.stringify({ at: Date.now() }), ON = { appProperties: { on: '1', hb: '0', pend: '0', dev: diagDev, beat: String(Date.now()) } };   // 🔌 켜짐 = on '1' (끌 때 '0' · openOff) · hb '0' = 새로 켰어요 · dev = 이 기기
            const part = meta => { const b = 'diary_boundary_' + Math.random().toString(36).slice(2); return { b, body: `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${body}\r\n--${b}--` }; };
            const id = openMine(); openOffSent = false; openSlept = false;
            try {
                let r = null;
                if (id) { const m = part(ON); r = await gfetch(`https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=multipart&fields=id,modifiedTime`, { sys: 1, method: 'PATCH', headers: { 'Content-Type': 'multipart/related; boundary=' + m.b }, body: m.body }); }
                if (!r || !r.ok) {                                              // 처음 · 지워졌어요 = 새로
                    const m = part(Object.assign({ name: OPEN_NAME, mimeType: 'application/json', parents: ['appDataFolder'] }, ON));
                    r = await gfetch(`https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime`, { sys: 1, method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + m.b }, body: m.body });
                    if (!r.ok) return;
                }
                const j = await r.json(); try { localStorage.setItem(lk, j.id); } catch (e) {}
                openAt = Date.parse(j.modifiedTime || '') || 0;                  // 구글 시각 (기기 시계는 안 믿어요)
                openBeatAt = Date.now();
                openTell(j.id);
            } catch (e) { console.warn('🔌 열림 표시', e); }
        }
        /* 📱 다른 기기가 켜져 있어요 = 꺼 달라고 한 번만 권해요 (도련 11-23 · 끄고 안 끄고는 사용자 · 앱은 알려 주기만)
             · 켤 때 장부를 찾으며 같이 본 표시 (drive.openSeen · 요청 0번 더) · on '1' = 켜짐 · 표시 하나(그 기기 · 그 시각)는 이 기기에서 한 번만 (✕ 로 닫아도 · localStorage · 드라이브엔 안 써요)
             · 배터리가 나가 '꺼짐'을 못 남긴 기기도 = 한 번만 뜨고 끝 · 그 기기가 다시 켜지면(시각이 바뀌면) 그때 또
             · 사용자가 안 꺼도 괜찮아요 = 지금 안전장치 그대로 (나중에 켠 이 기기가 이기고 · 먼저 켠 기기는 저장을 멈춰요) */
        const OPEN_TOLD = 'malang_open_told';
        /* 🔌 정말 켜져 있나 (도련 12-22 '확실히 껐는데도 나와 · 피씨 · 아이패드 반대도') : 드라이브 표시는 앱이 갑자기 꺼지면 '켜짐'으로 남아요 → 화면에 떠 있는 동안 서버와 이어 두고 (도구/말랑달콤서버 plaza.js /on · 끊기면 서버가 바로 알아요)
             경고하기 전에 물어봐요 : 이어진 다른 기기가 없으면 = 안 떠요 · 서버에 못 닿으면 (6초) = 예전처럼 드라이브 표시로 · 못 올린 게 있는 기기 (pend) 는 꺼져 있어도 알려요 */
        const LV = { ws: null, n: null, ping: 0, wait: [], wx: 0 };                  // wx = 오늘 날씨를 받았어요 (켤 때 한 번만 물어요)
        function liveOff() { clearInterval(LV.ping); const w = LV.ws; LV.ws = null; LV.n = null; if (w) { w.onclose = w.onmessage = w.onerror = null; try { w.close(); } catch (e) {} } LV.wait.splice(0).forEach(f => f(null)); }
        function liveOn() {
            if (LV.ws || document.hidden || openSlept || drive.local || !drive.ready || drive.guest || drive.stopped || !drive.token || typeof MALANG_SERVER === 'undefined') return;
            try {
                const w = LV.ws = new WebSocket(MALANG_SERVER.replace(/^http/, 'ws') + '/plaza/on?dev=' + encodeURIComponent(diagDev) + (LV.wx ? '&wx=0' : '') + '&tok=' + encodeURIComponent(drive.token));
                w.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } if (m.t === 'on') { if (window.rwSky) rwSky(m.w); LV.wx = 1; LV.n = +m.n || 0;   /* 🌦 오늘 우리 지역 날씨 (js/roomwin.js) */ LV.wait.splice(0).forEach(f => f(LV.n)); clearInterval(LV.ping); LV.ping = setInterval(() => { try { w.send('ping'); } catch (er) {} }, 25000); } };
                w.onclose = w.onerror = () => { if (LV.ws === w) liveOff(); };
            } catch (e) { LV.ws = null; }
        }
        const liveAsk = () => new Promise(ok => { liveOn(); if (LV.n != null) return ok(LV.n); if (!LV.ws) return ok(null); LV.wait.push(ok); setTimeout(() => ok(null), 6000); });   // → 다른 켜진 기기 수 · null = 못 물어봤어요
        setInterval(() => { if (openAt) liveOn(); }, 60000);                   // 끊겼으면 1분마다 다시
        async function openTell(mine) {
            const seen = drive.openSeen || []; drive.openSeen = null;
            const old = seen.filter(f => f.id !== mine && (f.appProperties || {}).on === '1' && (f.appProperties || {}).dev === diagDev);   // 🧹 이 기기가 예전에 만든 표시 (캐시를 지워 번호를 잊었어요) = 꺼짐으로
            old.forEach(f => gfetch(`${DRIVE_API}/${f.id}?fields=id`, { sys: 1, method: 'PATCH', headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify({ appProperties: { on: '0' } }) }).catch(() => {}));
            const live = await liveAsk(), pend1 = f => (f.appProperties || {}).pend === '1';
            const on = seen.filter(f => f.id !== mine && (live !== 0 || pend1(f)) && !old.includes(f) && (f.appProperties || {}).on === '1' && ((f.appProperties || {}).pend === '1' || Date.now() - Math.max(Date.parse(f.modifiedTime || 0) || 0, +(f.appProperties || {}).beat || 0) < OPEN_STALE));   // 💾 pend '1' = 그 기기에 못 올린 게 있어요 = 오래돼도 알려요   // ⏳ 1시간 넘게 안 고쳐진 표시 = 꺼진 셈
            if (!on.length) return;
            let told = []; try { told = JSON.parse(localStorage.getItem(OPEN_TOLD) || '[]'); } catch (e) {} if (!Array.isArray(told)) told = [];
            const keys = on.map(f => f.id + '@' + (f.modifiedTime || '')), fresh = keys.filter(k => !told.includes(k));
            if (!fresh.length) return;
            lsSet(OPEN_TOLD, told.filter(k => on.some(f => k.startsWith(f.id + '@'))).concat(fresh).slice(-20));   // 띄우기 전에 적어요 (✕ 로 닫아도 한 번)
            diag('otheron', { n: fresh.length });
            setTimeout(() => { if (window.showWarn) showWarn('경고! 다른 기기에서도 말랑달콤이 켜져 있어요.<br>지금 이 기기에서 쓰면, 저쪽 기기에서 아직 저장 안 한 것은 <b class="dk-warnw">사라져요.</b><br><span style="font-size:13px;color:#8a5a66;">저쪽 기기에서 🌙 잠들기로 먼저 꺼 주세요</span>'); }, 1500);   // 🚨 경광등 (도련 11-23)
        }
        /* 🔌 끌 때 = 내 표시를 '꺼짐'으로 (요청 1번 · 도련 11-23) : 💗 내 방 나가기 (js/roomexit.js) · 창을 닫을 때 (pagehide · keepalive = 닫혀도 대개 가요)
             · 표시 글자만 바꿔요 (on '0') · 다른 기기는 이 바뀜을 '나중에 켰어요'로 보지 않아요 (changesForeign) */
        let openOffSent = false, openSlept = false;   // openSlept = 💗 잠들기로 껐어요 (화면을 다시 올려도 켜짐으로 안 바꿔요)
        function openOff(keep) {
            if (!keep) openSlept = true;
            liveOff();
            if (openOffSent || drive.local || !drive.ready || drive.guest || !drive.token) return Promise.resolve();
            const id = openMine(); if (!id) return Promise.resolve();
            openOffSent = true;
            try {
                return fetch(`${DRIVE_API}/${id}?fields=id`, { method: 'PATCH', keepalive: !!keep, headers: { Authorization: 'Bearer ' + drive.token, 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify({ appProperties: { on: '0' } }) }).then(() => {}, () => {});
            } catch (e) { return Promise.resolve(); }
        }
        /* 💾 다 올린 뒤에만 꺼짐 (도련 12-16 '관건은 저장이 되느냐 · 알아서 보완') : 화면을 내리면 (절전 · 잠금 · 앱 전환) 저장부터 (saveOnScreenOff)
             → 다 올라가면 = 꺼짐 (다른 기기 경고 없음) · 못 올렸으면 = 켜짐 그대로 + pend '1' (못 올린 게 있어요 · 1시간이 지나도 다른 기기가 경고해요)
             · 기다리는 동안 화면을 다시 올리면 그만 · 폰이 앱을 얼려 기다림이 멈추면 = 켜짐 그대로 (안전한 쪽) */
        const unsaved = () => !!(drive.dirty || drive.uploading || drive.error);
        let offWait = 0, pendMarked = false;
        function openPendClear() {                                           // 💾 나중에 다 올렸어요 = 못 올린 표시 지우기
            if (!pendMarked || drive.dirty || drive.uploading || drive.error) return; const id = openMine(); if (!id) return; pendMarked = false;
            gfetch(`${DRIVE_API}/${id}?fields=id`, { sys: 1, method: 'PATCH', headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify({ appProperties: { hb: '1', pend: '0' } }) }).catch(() => { pendMarked = true; });
        }
        window.openPendClear = openPendClear;
        function openOffWhenSaved() {
            const my = ++offWait, t0 = Date.now();
            const tick = () => {
                if (my !== offWait || !document.hidden || openOffSent || drive.stopped) return;
                if (!(drive.dirty || drive.uploading)) { if (!drive.error) { openOff(true); return; } }
                else if (Date.now() - t0 < 20000) { setTimeout(tick, 300); return; }
                const id = openMine(); if (!id || !drive.token) return;   // 못 올렸어요 = 켜짐 그대로 · 못 올린 게 있다고 적어요 (인터넷이 되면)
                try { fetch(`${DRIVE_API}/${id}?fields=id`, { method: 'PATCH', keepalive: true, headers: { Authorization: 'Bearer ' + drive.token, 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify({ appProperties: { on: '1', hb: '1', pend: '1', beat: String(Date.now()) } }) }).then(r => { if (r.ok) pendMarked = true; }).catch(() => {}); } catch (e) { }   // hb '1' = 새로 켠 게 아니에요 (다른 기기가 멈추지 않게)
            };
            try { saveOnScreenOff(); } catch (e) {} tick();   // ⚡ 바로 (아이패드는 화면을 내리면 곧 멈춰서 0.3초도 못 기다려요 · 12-22)
        }
        window.addEventListener('pagehide', () => { if (!unsaved()) openOff(true); liveOff(); });   // 창을 닫을 때도 = 다 올렸을 때만 꺼짐
        document.addEventListener('visibilitychange', () => {                // 📱 화면을 내리면 = (다 올린 뒤) 꺼짐 · 올리면 = 켜짐 (12-13 · 12-16)
            if (drive.local || !drive.ready || drive.guest || drive.stopped || drive.reopening) return;
            if (document.hidden) { liveOff(); openOffWhenSaved(); return; }
            offWait++; liveOn();
            if (openOffSent && !openSlept) Promise.resolve(checkRemote(true)).finally(() => { if (!document.hidden && openOffSent && !openSlept && !drive.stopped && !drive.reopening && !drive.otherOpen) openMark(); });   // 다른 기기가 그새 켰는지 먼저 (그러면 이 기기가 멈추고 새로 열어요) → 아니면 켜짐
        });
        function openBeat() {                                                 // 💓 쓰는 동안 30분마다 = 살아 있어요 (표시 글자만 · hb '1' = 다른 기기가 멈추지 않아요)
            if (document.hidden || openOffSent || drive.local || !drive.ready || drive.guest || drive.stopped || !openAt || Date.now() - openBeatAt < OPEN_BEAT) return;
            const id = openMine(); if (!id) return;
            openBeatAt = Date.now();
            gfetch(`${DRIVE_API}/${id}?fields=id`, { sys: 1, method: 'PATCH', headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify({ appProperties: { on: '1', hb: '1', beat: String(Date.now()) } }) }).catch(() => {});   // 글자만 바꾸면 구글 시각은 그대로라 = beat 에 시각
        }
        setInterval(openBeat, 60000); window.openBeat = openBeat;
        window.addEventListener('pageshow', e => { if (e.persisted && openOffSent && !openSlept) openMark(); });   // 되돌아온 창 (뒤로 가기 보관) = 다시 켜짐
        let openStopped = false;
        async function openStop() {
            if (openStopped) return; openStopped = true;
            try { if (!turn) saveData(false); } catch (e) {}                   // 쓰던 글도 메모리에
            try { savePending(); } catch (e) {}                                 // 🛟 못 올린 것은 버리지 않고 이 기기에 보관 (도련 12-02) → 다시 열 때 칸마다 맞춰 올려요 (recoverPendingBackup · 다른 기기가 고친 칸은 드라이브 것)
            drive.stopped = true; clearTimeout(uploadTimer); clearTimeout(pendTimer);
            drive.dirtyKeys.clear(); drive.base.clear();
            if (window.showMsg) await showMsg('📱 다른 기기에서 말랑달콤을 열었어요.<br>한 번에 한 기기에서만 쓸 수 있어요.<br><span style="font-size:12px;color:#777;">이 기기는 저장을 멈췄어요 · 확인을 누르면 이 기기에서 다시 열어요</span>');
            driveReopen('');
        }
        window.openMark = openMark; window.openOff = openOff;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['onedev'] = true;
