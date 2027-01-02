/* 말랑달콤 다이어리 - js/drvnet.js
   🔑 구글에 묻기 : 로그인 표 받기 · 요청 한 번 · 실패 이유
   쓰는 부품 : drvname · drive · dash · devsave · drcache · drvpeek · drvsync */

        /* ---------- 로그인 / 토큰 ---------- */
        function requestToken(prompt) {
            return new Promise((resolve, reject) => {
                if (!drive.client) return reject({ type: 'no_client' });
                const timer = setTimeout(() => { pendingToken = null; reject({ type: 'timeout' }); }, prompt === 'none' ? 8000 : 180000);
                pendingToken = {
                    ok: (r) => {
                        clearTimeout(timer); pendingToken = null;
                        if (!google.accounts.oauth2.hasGrantedAllScopes(r, ...DRIVE_SCOPES)) return reject({ type: 'scope' });
                        drive.token = r.access_token;
                        drive.expiresAt = Date.now() + ((r.expires_in || 3600) - 120) * 1000;
                        drive.needAuth = false;
                        try { localStorage.setItem(AUTH_FLAG_KEY, '1'); } catch (e) {}
                        resolve();
                    },
                    err: (e) => { clearTimeout(timer); pendingToken = null; reject(e || {}); }
                };
                drive.client.requestAccessToken({ prompt });
            });
        }
        async function ensureToken() {
            if (drive.local) { const er = new Error('auth'); er.code = 'auth'; throw er; }   // 🏠 이 브라우저 : 구글 계정이 필요한 서버 기능은 로그인해야 해요
            if (drive.token && Date.now() < drive.expiresAt) return;
            try { await requestToken('none'); }
            catch (e) {
                drive.needAuth = true; updateBadge();
                const err = new Error('auth'); err.code = 'auth'; throw err;
            }
        }
        async function gfetch(url, opts = {}) {                              // 🙈 드라이브와 주고받는 문 하나 = 이름 기호 바꾸기 (위 DN · 앱 안은 늘 한글 이름)
            const w = !!(opts && opts.method && opts.method !== 'GET' && !opts.sys);   // sys = 앱 신호 (켜짐 · 장부) · 저장이 아니에요
            if (w && shopTryOn() && !(document.hidden && drive.uploading)) throw shopTryErr();   // 🔒 써 보는 중 = 안 보내요 (js/trylock.js) · 앱을 내리는 순간의 내 것만 보내요
            const o = opts && opts.body ? Object.assign({}, opts, { body: dnBody(opts.body) }) : opts;
            let res; if (w) SHOP_TRY.send++; try { res = await dnRes(await gfetchRaw(dnUrl(url), o), url); } finally { if (w) setTimeout(() => SHOP_TRY.send--, 150); }
            if (res && res.ok && opts && opts.method && opts.method !== 'GET') drvWrote(url, o, res);   // 📊 🗂 이 기기가 바꾼 것 = 상황판에 바로
            return res;
        }

        async function gfetchRaw(url, opts = {}, retried = false) {
            if (drive.madeDirs && drive.madeDirs.size && opts.method && (opts.method === 'DELETE' || /addParents|removeParents/.test(url) || (opts.method === 'PATCH' && !/uploadType=media/.test(url) && /"(trashed|name|parents)"/.test(String(opts.body || ''))))) drive.madeDirs.clear();   // 📁 지우기 · 휴지통 · 이름 · 옮기기 = 방금 만든 폴더 안 기억도 버려요 (다시 찾아요)
            if (drive.local && window.vfsFetch) return vfsFetch(url, opts);        // 🏠 로그인 없이 이 브라우저 : 드라이브 대신 (js/devsave.js)
            const get = !opts.method || opts.method === 'GET';
            if (get && !opts.fresh && window.DRC && DRC.on) { const c = await DRC.serve(url); if (c) return c; }   // ⚡ 이 기기에 둔 것 (js/drcache.js · 바뀐 것은 changes 로 이미 잊었어요)
            await ensureToken();
            const send = () => fetch(url, Object.assign({}, opts, {
                headers: Object.assign({}, opts.headers || {}, { Authorization: 'Bearer ' + drive.token })
            }));
            const res = get && !opts.keepalive ? await retryN(send) : await send();   // 🔁 읽기 = 인터넷이 잠깐 끊겨도 1 · 2 · 4초 쉬고 다시 (도련 11-25 · 쓰기는 두 번 만들어질 수 있어서 flushUpload 가 다시 올려요)
            if (res.status === 401 && !retried) { drive.token = null; return gfetchRaw(url, opts, true); }
            if (res.ok && opts.method && opts.method !== 'GET' && /googleapis\.com\/(upload\/)?drive\/v3\/files/.test(url)) {   // 📱 이 창이 손댄 파일 = 내 것 (checkRemote 가 다른 기기 것과 나눠요)
                const m = /\/files\/([^/?]+)/.exec(url); if (m) mineIds.add(m[1]);
                let nid = '', wj = null; try { wj = await res.clone().json(); } catch (e) {}
                if (!m && wj && wj.id) { mineIds.add(wj.id); nid = wj.id; }
                if (window.DRC) { try { await DRC.wrote(url, opts, nid, wj); } catch (e) {} }   // ⚡ 쓴 파일 · 그 폴더 목록은 기억에서 잊어요 (js/drcache.js)
            } else if (res.ok && get && window.DRC && !drive.local) DRC.keep(url, res.clone()).catch(() => {});   // ⚡ 읽은 그대로 이 기기에 (다음에 켤 때 바뀐 것만 받게)
            /* 너무 자주 요청했거나(429 · 403 rateLimit) 구글이 잠깐 아플 때(5xx) : 1 · 2 · 4 · 8초 쉬고 다시 */
            const tries = opts._tries || 0;
            if (tries < 4 && !opts.keepalive && (res.status === 429 || res.status >= 500 || (res.status === 403 && /rate/i.test(await driveReason(res))))) {
                await waitMs(1000 * 2 ** tries + Math.random() * 400);
                return gfetchRaw(url, Object.assign({}, opts, { _tries: tries + 1 }), retried);
            }
            return res;
        }
        /* 구글이 알려 준 실패 이유 (storageQuotaExceeded · rateLimitExceeded …) */
        async function driveReason(res) {
            try { const j = await res.clone().json(); return (j && j.error && j.error.errors && j.error.errors[0] && j.error.errors[0].reason) || ''; } catch (e) { return ''; }
        }
        /* 실패 응답 → 에러 (404 = 'gone' : 그 사이 지워짐 · 공간 꽉 참 = 'full') */
        async function driveFail(res, what) {
            const er = new Error(what + ' ' + res.status);
            if (res.status === 404) er.code = 'gone';
            else if (res.status === 403 && /quota/i.test(await driveReason(res))) er.code = 'full';
            return er;
        }
        /* 드라이브 검색 글 안의 ' \ 는 앞에 \ 를 붙여요 */
        const qName = n => String(n).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['drvnet'] = true;
