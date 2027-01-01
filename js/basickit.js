/* 말랑달콤 다이어리 - js/basickit.js
   📚 기본스티커 목록 · 그림 주소
   쓰는 부품 : prod · elements · dash · keeptry */

        /* 📚 기본스티커 : 그림과 목록은 Cloudflare 그림 보관함(KIT_BASE)에 있어요 (도구/말랑달콤_포장기.html 로 만든 zip 을 올려요)
           - 목록 (상품 조각 kit:… · 1442 · 예전 list.json 과 같은 모양) : images [{ f, c }] 씰 낱장 · sheets [{ c, fs }] 씰 종이 · kits { 종류: [{ c, fs }] · [{ c, f }] }
             f = 그림 파일 이름 (같은 그림은 늘 같은 이름) → 원본 KIT_BASE/k/이름 (🖼️ 도련 11-20 : t/ 작은판 없앴어요 · 샵 진열대 미리보기는 🏷️ 씰 · 🧩 조각만 p/ · 나머지는 어디서나 원본)
           - 다이어리 안에서는 주소로 바꿔서 써요 : images [{ u, c }] · sheets [{ c, us }] · kits [{ c, us }] · [{ c, u }]
           - c = 기본스티커/씰스티커 아래 폴더 이름 = 카테고리 ('' 이면 '기본' 카테고리) · 나머지 종류는 js/stk-basic.js 가 각 창의 기본 칸에 제가 그린 그림과 섞어서 보여요
           - 카테고리만 이름이 보여요 ('1. 캐릭터' 처럼 앞 번호는 순서용 · 화면에는 '캐릭터') · 스티커 이름은 없어요
           - 목록은 앱을 켠 동안 한 번만 받아요 (basicKit) · 🏪 기본상품점이 써요 (js/basket.js · 🎒 유한 스티커 10-25 : 예전 그림 모음 목록 창은 없앴어요) */
        const KIT_BASE = PROD_BASE;                       // ← 🖼️ 그림 보관함 (Cloudflare Pages 주소 · 끝에 / 없이)
        const kitUrl = f => KIT_BASE + '/k/' + f;
        window.elOrig = elOrig;
        /* 📦 그림 뭉치 (도련 12-07 '택배 방법만 고쳐요' · 상품공방 포장 at) : 씰 · 조각 시트 그림 = 뭉치 한 장의 한 자리 → 주소 = 뭉치 주소#sp=x,y,w,h,뭉치가로,뭉치세로
             kitSp(주소) = 자리 (뭉치가 아니면 null) · kitImgHtml(주소, 속성, 모양) = 보여 주기 (뭉치 = 그 자리만 보이는 svg · 잘라 내지 않아요 · 아니면 img)
             kitPlain(주소) = 받을 때 = 그 자리를 잘라 낱장 그림 주소 (blob · 뭉치는 한 번만 받아요 · 아니면 주소 그대로) → 그다음은 기존 기능 그대로 (떼기 · 다꾸 · 드라이브) */
        const kitSp = u => { const m = /^(.*)#sp=(\d+),(\d+),(\d+),(\d+),(\d+),(\d+)$/.exec(u || ''); return m ? { src: m[1], x: +m[2], y: +m[3], w: +m[4], h: +m[5], W: +m[6], H: +m[7] } : null; };
        const kitImgHtml = (u, attrs, style) => {
            const s = kitSp(u); if (!s) return `<img src="${htmlEsc(u || '')}" alt="" draggable="false" ${attrs || ''}${style ? ` style="${style}"` : ''}>`;
            return `<svg class="kit-sp" viewBox="0 0 ${s.w} ${s.h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"${style ? ` style="${style}"` : ''}><svg width="${s.w}" height="${s.h}"><image href="${htmlEsc(s.src)}" x="${-s.x}" y="${-s.y}" width="${s.W}" height="${s.H}" ${attrs || ''}/></svg></svg>`;   // 안쪽 svg = 그 자리 밖은 잘려요 (칸이 네모가 아니어도 옆 그림이 안 비쳐요)
        };
        const KIT_GO = new Map();                                            // 받는 중인 뭉치 (같은 뭉치를 동시에 여러 번 받지 않게 · 다 받으면 지워요)
        async function kitPlain(u) {
            const s = kitSp(u); if (!s) return u;
            let p = KIT_GO.get(s.src); if (!p) { p = fetch(s.src, { cache: 'force-cache' }).then(r => { if (!r.ok) throw new Error('kit ' + r.status); return r.blob(); }); KIT_GO.set(s.src, p); p.finally(() => setTimeout(() => KIT_GO.delete(s.src), 0)).catch(() => {}); }
            const bm = await createImageBitmap(await p, s.x, s.y, s.w, s.h), c = mkCanvas(s.w, s.h); c.getContext('2d').drawImage(bm, 0, 0);
            const b = await new Promise(ok => c.toBlob(ok, 'image/webp', 1)); if (!b) throw new Error('kit crop');
            const o = URL.createObjectURL(b); setTimeout(() => URL.revokeObjectURL(o), 120000); return o;
        }
        window.kitSp = kitSp; window.kitImgHtml = kitImgHtml; window.kitPlain = kitPlain;
        /* 📦 목록 = 상품 조각 (도련 11-23 · 1442 · js/prod.js prodIndex · prodParts) : 'kit:images' · 'kit:sheets' · 'kit:종류' · 지문이 같은 조각은 이 기기 것 그대로 (malang_kit_last) · 바뀐 조각만 받아요
           서버 조각표를 못 받으면 = 이 기기에 둔 목록으로 (없으면 keepTrying 이 다시) · 조각표가 없는 서버(404) = list.json 통째로 */
        const KIT_LS = 'malang_kit_last';
        async function fetchLibraryList() {
            if (!KIT_BASE || !window.prodIndex) throw new Error('setup');
            const kept = (window.listBig && await listBig(KIT_LS)) || lsGet(KIT_LS, null), K = kept && kept.i && kept.d && typeof kept.d === 'object' ? kept : { i: {}, d: {} };
            let ix = null, ixErr = null; try { ix = await prodIndex(); } catch (e) { ixErr = e; }
            if (!ix && ixErr && ixErr.message === '404') {                   // 조각표가 없는 서버 = 목록 한 장(list.json) 통째로
                const res = await fetch(KIT_BASE + '/list.json', { cache: 'no-cache' }); if (!res.ok) throw new Error('server');
                const d0 = await res.json(); if (!d0 || !Array.isArray(d0.images)) throw new Error('server');
                return kitParse(d0);
            }
            let got;
            if (ix) {
                const names = Object.keys(ix.p).filter(n => n.startsWith('kit:'));
                if (!names.includes('kit:images')) throw new Error('server');
                if (ix.k && !Object.keys(K.i).length) {                      // 📦 처음 기기 = 조각 모두 한 장 (요청 1번 · 도련 12-07) → 그다음은 바뀐 조각만
                    try { const all = await PROD_GET(KIT_BASE + '/d/' + ix.k + '.json', 8000, 'default').then(r => r.ok ? r.json() : Promise.reject(new Error(String(r.status)))); if (all && names.every(n => n in all)) got = all; } catch (e) {}
                }
                if (!got) got = await prodParts(ix, names, K.i, n => K.d[n]);
                const i = {}; names.forEach(n => { i[n] = ix.p[n]; });
                if (JSON.stringify(K.i) !== JSON.stringify(i)) { const dd = {}; names.forEach(n => { dd[n] = got[n]; }); listKeep(KIT_LS, { i, d: dd }); }
            } else if (Object.keys(K.d).length) got = K.d;                    // 서버가 안 보여요 = 이 기기에 둔 것
            else throw new Error('server');
            { const o = {}; Object.keys(ix ? ix.p : got).forEach(n => { if (n.startsWith('kit:') && n in got) o[n] = got[n]; }); got = listJoin(o); }   // 📚 1,000개씩 나뉜 종류 = 다시 하나로 (js/prod.js) · 서버 차례 그대로
            const d = { images: got['kit:images'] || [], sheets: got['kit:sheets'] || [], kits: {} };
            Object.keys(got).forEach(n => { if (!['kit:images', 'kit:sheets'].includes(n)) d.kits[n.slice(4)] = got[n]; });   // 서버 차례 그대로
            if (!Array.isArray(d.images)) throw new Error('server');
            return kitParse(d);
        }
        /* 🗺️ 씰 시트 배치 (도련 10-29 · 포장기 L = { r : 가로÷세로, b : [그림마다 [x, y, w, h] 0~1] }) : 그림 순서와 맞춰서 (못 쓰는 그림은 같이 빼요) */
        const KIT_MAX = 150;                                                 // 🏷️ 시트 · 봉투 하나의 그림 수 (도련 11-04 : 30 이면 디저트 씰 73장이 30장만 보였어요)
        function kitLay(x) {
            const L = x && x.L, fs = Array.isArray(x && x.fs) ? x.fs : [];
            if (!L || !(+L.r > 0) || !Array.isArray(L.b) || L.b.length !== fs.length) return {};
            const b = fs.map((f, i) => PROD_OKF(f) ? L.b[i] : null).filter((v, i) => PROD_OKF(fs[i])).slice(0, KIT_MAX);
            return b.every(v => Array.isArray(v) && v.length === 4 && v.every(n => typeof n === 'number' && isFinite(n))) ? { L: { r: +L.r, b } } : {};
        }
        const kitP = P => P && typeof P === 'object' && !Array.isArray(P) ? P : {};   // 🧁 상품 속성 (이름 · 분류 · 순서 · 신상 · 종류별 값 · 상품공방이 넣어요)
        function kitParse(d) {
            {
                const us = (fs, at) => {                                     // 📦 뭉치가 있으면 = 뭉치의 그 자리 (kitSp)
                    const A = Array.isArray(at) && PROD_OKF(at[0]) && +at[1] > 0 && +at[2] > 0 && Array.isArray(at[3]) && at[3].length === (fs || []).length ? at : null;
                    return (Array.isArray(fs) ? fs : []).map((f, i) => [f, i]).filter(([f]) => PROD_OKF(f)).slice(0, KIT_MAX).map(([f, i]) => { const r = A && A[3][i]; return r && r.length === 4 && r.every(n => n >= 0) ? `${kitUrl(A[0])}#sp=${r.map(Math.round).join(',')},${Math.round(A[1])},${Math.round(A[2])}` : kitUrl(f); });
                };
                const pv = a => Array.isArray(a) && /^[0-9a-f]{16}$/.test(a[0]) && a.slice(1).every(n => typeof n === 'number' && n >= 0) ? { u: KIT_BASE + '/p/' + a[0] + '.webp', y: a[1], h: a[2], H: a[3], w: a[4] } : null;   // 🖼️ 묶음 미리보기 (포장기가 8장씩 한 파일에 세로로 · pa = [지문, y, 높이, 전체 높이, 폭] · 기본상품점 카드용)
                const kits = {};
                Object.keys(d.kits && typeof d.kits === 'object' ? d.kits : {}).forEach(k => {
                    kits[k] = (Array.isArray(d.kits[k]) ? d.kits[k] : []).map(x => !x ? null : Array.isArray(x.fs) ? { c: String(x.c || ''), us: us(x.fs, x.at), pv: pv(x.pa), P: kitP(x.P) } : PROD_OKF(x.f) ? Object.assign({ c: String(x.c || ''), u: kitUrl(x.f), P: kitP(x.P) }, Array.isArray(x.t) ? { t: x.t } : null) : null)
                        .filter(x => x && (x.u || (x.us && x.us.length)));
                });
                return {
                    images: d.images.filter(x => x && PROD_OKF(x.f)).map(x => ({ u: kitUrl(x.f), c: String(x.c || '') })),
                    sheets: (Array.isArray(d.sheets) ? d.sheets : []).map(x => x && Object.assign({ c: String(x.c || ''), us: us(x.fs, x.at), pv: pv(x.pa), P: kitP(x.P) }, kitLay(x))).filter(x => x && x.us.length),
                    kits
                };
            }
        }
        window.__kitParse = kitParse;   // 🧪 시험용 (tests/t_atlas.py)
        /* 기본스티커 목록 (앱을 켠 동안 한 번) : { images, sheets, kits }
           실패하면 받을 때까지 5초마다 알아서 다시 해요 (js/keeptry.js keepTrying · 창을 닫아도 뒤에서 계속)
           씰 · 조각 · 모조지스티커 · 테이프 · 메모지 · 떡메 · 속지 창이 모두 이 목록 하나를 같이 기다려요 */
        let basicKitP = null, basicKitTry = 0;
        async function basicKitLoop() {
            basicKitTry = 1;
            try {
                return await keepTrying(fetchLibraryList, {
                    stop: e => e && e.message === 'setup',                     // 서버 주소가 없으면 기다려도 소용없어요
                    onTry: n => { basicKitTry = n; document.dispatchEvent(new CustomEvent('basickit-retry', { detail: { n: n - 1 } })); }
                });
            } catch (e) { basicKitP = null; throw e; }
            finally { basicKitTry = 0; }
        }
        function basicKit(force) {
            if (!basicKitP || (force && !basicKitTry)) basicKitP = basicKitLoop();
            return basicKitP;
        }
        /* (미리 받기는 안 해요 · 겉표지를 열 때 버벅여서 · 도련 10-25 → 기본상품점을 열 때 받아요) */
        window.basicKit = basicKit;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['basickit'] = true;
