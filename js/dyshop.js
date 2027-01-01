/* 말랑달콤 다이어리 - js/dyshop.js
   🏪 기본상품점의 다이어리 코너 : 바인더 커버 · 바인더 내지 · 노트를 늘어놓고 · 받고 · 펼쳐 봐요
   쓰는 부품 : 상품 표 js/skins.js (DY_TYPES) · js/app.js (DY_REFILLS) · 가진 것 목록 js/dyown.js · 책 그림 js/book.js · 🧥 투명커버 js/dycase.js (ckShop · ckTry)
   받으면 : 📓 노트 = 바로 한 권 · 🗂️ 커버 · 📄 내지 = 바인더 조립 재료 (js/dymaker.js) */

        /* 다이어리가 한 권도 없어요 → 알려 주고 true (js/page.js beginCurl) */
        let dyNoneAt = 0;
        function dyNone() {
            if (dkType()) return false;
            if (performance.now() - dyNoneAt > 1500) { dyNoneAt = performance.now(); showAsk('📔 다이어리가 없어요.<br>🏪 기본상품점 → 📔 다이어리에서 받아 주세요.', '🏪 받으러 가기', '나중에').then(ok => { if (ok) dyShopGo(); }); }
            return true;
        }
        function dyShopGo() { if (typeof openShelf !== 'function') return; if (window.SH_SET_CAT) SH_SET_CAT('tool', 'pgn'); openShelf(); if (typeof shOpenKind === 'function') shOpenKind('tool'); }

        /* ---------- 받기 ---------- */
        /* 🧩 바인더 재료 = 봉투 속 (도련 11-11 : 꺼내기 전엔 조립 바구니에 없어요) · m = 재료 */
        function dyMatGot(o) { dymPut(o); window.dyLastGiven = { id: o.id, t: Date.now(), m: 1 }; }
        async function dyMatGive(make) { try { if (!await dymReady()) return 'fail'; } catch (e) { return 'fail'; } dyMatGot(Object.assign({ id: dymNewId() }, make, { from: 'basic' })); return 'ok'; }
        const dyCoverGive = p => dyMatGive({ t: 'cover', pid: p.id, g: p.g, n: p.n, c: p.c, cols: p.cols, cw: 1 });
        const dyRefillGive = r => dyMatGive({ t: 'refill', pid: r.id, n: r.n, g: r.g, pg: r.pg, lv: r.lv });
        function dyNoteGive(p) {                                               // 📓 노트 = 다 만들어진 상품 → 바로 한 권
            const id = dymNewId();
            dyoPut({ id, t: 'note', pid: p.id, g: p.g, n: p.n, b: p.b, c: p.c, cols: p.cols, cw: 1, pg: p.pg, lv: p.lv, from: 'basic' });
            window.dyLastGiven = { id, t: Date.now() };                        // 🛍️ 봉투 카드가 이 권을 기억해요 (꺼낼 때까지 노트 창 · 책상에 없어요)
            if (window.shopBagOn && shopBagOn() && window.dkBagHold) dkBagHold(id);
            return 'ok';
        }

        /* ---------- 진열 ---------- */
        const dyCvName = p => `${p.g}${p.named && !/커버$/.test(p.g) ? ' 커버' : ''}`;
        function dyShopList() {
            return DY_TYPES.filter(p => p.cvOnly && !p.off).map(p => ({        // 🗂️ 바인더 커버
                    cnt: dyCvName(p), desc: `${p.g} · 바인더 커버 · ${p.n} (${p.mm}) · 🧩 바인더 조립에서 같은 크기 내지를 끼워 써요`, look: 'pbinder', pid: p.id, cols: p.cols, n: p.n, cat: 'pgb', give: () => dyCoverGive(p), name: dyCvName(p) }))
                .concat(DY_TYPES.filter(p => p.k === '노트' && !p.off).map(p => ({   // 📓 노트
                    cnt: p.g, desc: `${p.g} · 노트 · ${p.n} (${p.mm}) · ${p.pg}펼침면 · 받을 때마다 새 노트 한 권 (다른 노트 기록과 따로)`, look: 'pnote', pid: p.id, cols: p.cols, n: p.n, cat: 'pgn', give: () => dyNoteGive(p), name: p.g })))
                .concat(DY_REFILLS.filter(r => !r.off && prodList('바인더내지').some(x => x.id === r.id)).map(r => ({   // 📄 바인더 내지
                    cnt: r.g, desc: `📄 바인더 내지 · ${r.pg}펼침면 · ${r.n} (${r.mm}) · 🧩 같은 크기 바인더 커버에 끼워요`, look: 'refill', rid: r.id, lf: r.lf, n: r.n, cat: 'pgr', give: () => dyRefillGive(r), name: r.g })), window.ckShop ? ckShop() : []);   // 🧥 노트투명커버
        }

        /* ---------- 펼쳐보기 ---------- */
        /* 🏪 샵 📖 펼쳐보기 = 가상 틀 (도련 11-27 '가상의 다이어리 틀 안에 디자인 · 페이지 수 · 표지에서 페이지 넘기기만') : 책 엔진 (js/book.js bookTry · 📒 🤍 와 같은 틀 · 처음부터 가운데)
             - 모양은 진짜 다이어리 것을 빌려요 = 묶음 그림 js/skins.js dyParts (링 · 밴드 · 접힘 · 리본) · 그 상품 링.svg (--dy-ring) · 표지.svg · 색 · 내지 무늬 · 규격 mm · 펼침면 수
             - 저장 · 붙이기 · 드라이브 = 이 틀에는 처음부터 없어요 (닫으면 사라져요)
             - 📓 노트 = 표지 + 모든 펼침면 · 🗂️ 바인더 커버 = 커버 + 빈 묶음 (내지는 따로 사요) · 📄 내지 = 펼친 종이만 */
        const dyBindName = b => ((window.MK && MK.BINDS || []).find(v => v[0] === b) || [, ''])[1];   // 묶음 이름 (링 · 실 제본 …)
        function dyTrySpec(x) {
            const lfBg = (lf, p, bg) => `--page-bg:${bg};background:${window.leafCss ? leafCss(lf, p % 2 ? 'r' : 'l') : bg}`;   // 📖 펼침면 그림 = 왼쪽 반 / 오른쪽 반
            const pageOf = (P, bg) => p => `<div class="bnd-pg" style="${htmlEsc(lfBg(P[p][0], p, bg))}"><b class="abx-no">${htmlEsc(P[p][1])}</b></div>`;
            const nums = (pg, lv, lf) => { const P = []; for (let k = 1; k <= pg; k++) { const r = (lv || []).find(v => k >= v[0] && k <= v[1]), f = r ? r[2] : lf; P.push([f, String(k)], [f, '']); } return P; };   // 📖 쪽수 = 펼침면 수
            const hex = v => (String(v || '').match(/#[0-9a-f]{6}/i) || [''])[0];
            const book = L => {
                const ring6 = L.b === 'ring', c1 = hex(L.cover) || L.border;   // 🗂️ 링 바인더 = 🧩 바인더 조립 책상과 같은 묶음 · 색 (BOOK_RINGS · 도련 11-27) · 📓 노트 = 진짜 다이어리 묶음 그림 (dyParts)
                return (window.ckDress || (v => v))({ id: 'try', spread: true, strap: !!L.strap, cvt: window.dyCvt && (!ring6 || (window.ckBnd && ckBnd(L.pid))) ? dyCvt(L.pid) : null, cvr: ring6 && window.ckBnd && ckBnd(L.pid) && ckBnd(L.pid).tr ? .1 : 0, cls: 'bk-dy', frame: L.b, empty: !L.P.length,   // 📖 책상과 같은 틀 (js/book.js bookEdge)   // 🔘 스트랩 = 펼쳐보기도 끈을 풀어야 열려요 (js/book.js · 이 창에서만)
                    mm: MK.mmOf(L.mm), colors: ring6 ? [c1, `color-mix(in srgb, ${c1} 72%, #5a3a46)`] : [c1, L.border], face: window.dyFaceCss ? dyFaceCss(L.pid, 'px') : 'none',
                    pages: Math.max(1, L.P.length), page: L.P.length ? pageOf(L.P, L.page) : () => '<div class="bnd-pg end"></div>', blank: () => '<div class="bnd-pg end"></div>',
                    title: () => htmlEsc(L.nm) + (/커버$/.test(L.nm) ? '' : ` <small>· ${ring6 ? '커버' : '표지'}</small>`), cover: () => `<div class="bk-cover bd"><span class="bk-cvlb">${htmlEsc(L.l1 || L.nm)}</span><small>${htmlEsc(L.l2 || L.n)}</small>${L.strap ? '<i class="bk-strap" aria-hidden="true"></i>' : ''}</div>`,   /* 🔘 스트랩 (도련 11-28) */   /* 🏷 썸네일 정보 = 두 줄 (도련 11-28 '어떤 상품인지 알 수 있게 · 기준 통일') : 아이콘 종류·이름 / 규격 · 펼침면 수 · 묶음 */
                    spine: () => ring6 ? BOOK_RINGS : '',    // 🗂️ 바인더 = 커버가 등까지 감싸 링이 안 보여요 (도련 12-31 · 시안 165)
                    vars: { '--dy-c': L.border, '--primary-accent': L.accent, '--page-bg': L.page } }, L.pid, `${L.g || L.nm} · ${L.n}`);   // 🎨 접힘 · 고무줄 · 책갈피 끈 = 그 책 색 (이 틀에만 · 내 다이어리 색은 그대로)
            };
            if (x.look === 'dycase') return window.ckTry ? ckTry(x) : null;
            if (x.look === 'pbinder' || x.look === 'pnote') {
                const p = DY_TYPES.find(v => v.id === x.pid); if (!p) return null;
                return book({ nm: p.g, n: p.n, l1: x.look === 'pnote' ? `📕 ${p.g}` : `🗂️ ${p.g}${p.named && !/커버$/.test(p.g) ? ' 커버' : ''}`, l2: x.look === 'pnote' ? `${p.n} · ${p.pg}펼침면` : `${p.n} · ${dyBindName(p.b)}${p.strap ? ' · 스트랩' : ''}`, strap: x.look !== 'pnote' && p.strap, b: p.b, mm: p.mm, pid: p.id, g: p.g.replace(/ ?커버$/, ''), cover: p.cols.표지색 || p.c, border: p.cols.테두리색, accent: p.cols.강조색, page: p.cols.속지색, P: x.look === 'pnote' ? nums(p.pg, p.lv, (p.lv[p.lv.length - 1] || [])[2]) : [] });
            }
            if (x.look === 'refill') {                                         // 📄 내지 = 표지 없이 펼친 종이 묶음 (구멍 자리)
                const r = DY_REFILLS.find(v => v.id === x.rid); if (!r) return null;
                const P = nums(r.pg, r.lv, r.lf);
                return { id: 'try', spread: true, cls: 'bk-bd bk-try-dy bk-loose', mm: MK.mmOf(r.mm), colors: ['#fffdfb', '#d9cbd2'], face: 'none', open: true, stay: true, pages: P.length, page: pageOf(P, '#fffdfb'),
                    blank: () => '<div class="bnd-pg end"></div>', title: () => htmlEsc(r.g), cover: () => '', spine: () => '', holes: true };   // 🕳️ 내지만 = 구멍만 (링 없이 · 도련 11-28) · bk-loose = 표지 · 책등 없이 종이만 (다이어리에 끼운 종이와 같은 모습 · 구멍 = 뒤가 비쳐요 · css/anime.css)
            }
            return null;
        }
        window.dyNone = dyNone; window.dyMatGot = dyMatGot; window.dyShopList = dyShopList; window.dyTrySpec = dyTrySpec;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dyshop'] = true;
