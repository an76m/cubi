/* 말랑달콤 다이어리 - js/drvpeek.js
   📊 상황판 드라이브 : 이 기기가 만들고 고치고 지운 파일 보기
   쓰는 부품 : drvname · drvsync · drive · drvnet */

        /* 📊 상황판 🗂 드라이브 (도련 11-27 '앱 테스트하면서 드라이브를 실시간으로 봐야 해') : 이 기기가 만들고 · 고치고 · 지운 것 = 그 순간 (요청 0번)
             · 다른 기기 · 드라이브 화면에서 한 것 = 탭을 연 동안만 몇 초마다 changes (drvPeek · 탭을 닫으면 멈춰요) · 이름 = 한글 (기호는 옆에 작게) · js/dash.js VIEW.drv */
        const DRV = { ev: [], nm: new Map(), on: null, tok: null };
        function drvLearn(j) { (function walk(o) { if (Array.isArray(o)) return o.forEach(walk); if (!o || typeof o !== 'object') return; if (o.id && typeof o.name === 'string') DRV.nm.set(o.id, { name: o.nmf || o.name, parent: (o.parents || [])[0] || '', dir: o.mimeType === FOLDER_MIME }); Object.values(o).forEach(v => { if (v && typeof v === 'object') walk(v); }); })(j); }
        function drvNote(op, id, name, who) {
            const k = DRV.nm.get(id) || {}; if (name) DRV.nm.set(id, Object.assign({}, k, { name }));
            DRV.ev.push({ t: Date.now(), op, id: id || '', name: name || k.name || '', p: k.parent || '', who: who || '이 기기' }); if (DRV.ev.length > 400) DRV.ev.shift();
            if (DRV.on) try { DRV.on(); } catch (e) {}
        }
        async function drvWrote(url, opts, res) {
            if (!/googleapis\.com\/(upload\/)?drive\/v3\/files/.test(url)) return;
            let j = null; try { j = await res.clone().json(); } catch (e) {}
            const m = /\/files\/([^/?]+)/.exec(url), id = (m && m[1]) || (j && j.id) || '', b = typeof opts.body === 'string' ? opts.body : '';
            const nm = (/"name":"((?:\\.|[^"\\])*)"/.exec(b) || [])[1], name = nm ? dnDec(JSON.parse('"' + nm + '"')) : '', par = (/"parents":\["([^"]+)"/.exec(b) || [])[1] || '';
            if (name && id) DRV.nm.set(id, { name, parent: par, dir: /google-apps\.folder/.test(b) });
            const op = opts.method === 'DELETE' ? '🔥 지움' : /"trashed":true/.test(b) ? '🗑 휴지통' : /addParents/.test(url) ? '↪ 옮김' : opts.method === 'POST' ? (/google-apps\.folder/.test(b) ? '📁 폴더' : '➕ 만듦') : name ? '🏷 이름' : '✏️ 고침';
            drvNote(op, id, name);
        }
        async function drvPeek() {                                               // 👀 다른 기기 것 (탭을 연 동안만 · 앱의 changes 표시와 따로)
            if (!drive.token || drive.local) return;
            try {
                if (!DRV.tok) { const r = await gfetch('https://www.googleapis.com/drive/v3/changes/startPageToken'); if (r.ok) DRV.tok = (await r.json()).startPageToken; return; }
                const r = await gfetch(`https://www.googleapis.com/drive/v3/changes?pageToken=${encodeURIComponent(DRV.tok)}&pageSize=200&spaces=${CH_SPACES}&fields=*`); if (!r.ok) { DRV.tok = null; return; }
                const j = await r.json(); drvLearn(j);
                (j.changes || []).forEach(c => { if (mineIds.has(c.fileId)) return; const f = c.file || {}; drvNote(c.removed ? '🔥 지움' : f.trashed ? '🗑 휴지통' : '🔄 바뀜', c.fileId, f.nmf || f.name, '다른 곳'); });
                DRV.tok = j.newStartPageToken || j.nextPageToken || DRV.tok;
            } catch (e) {}
        }
        async function drvTree() {                                               // 🌳 앱이 만든 것 전부 (드라이브 화면처럼 · 누를 때만)
            const all = []; let pt = '';
            for (let i = 0; i < 30; i++) {
                const r = await gfetch(`${DRIVE_API}?q=${encodeURIComponent('trashed=false')}&pageSize=1000&fields=${encodeURIComponent('nextPageToken,files(id,name,parents,mimeType,modifiedTime,size)')}${pt ? '&pageToken=' + encodeURIComponent(pt) : ''}`, { fresh: true });
                if (!r.ok) throw new Error('drvTree ' + r.status);
                const j = await r.json(); drvLearn(j); all.push(...(j.files || []).map(f => f.nmf ? Object.assign(f, { name: f.nmf }) : f));   /* 상황판 = 온전한 이름 */ pt = j.nextPageToken; if (!pt) break;
            }
            return all;
        }
        window.DRV = DRV; window.drvPeek = drvPeek; window.drvTree = drvTree;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['drvpeek'] = true;
