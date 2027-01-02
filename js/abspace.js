/* 말랑달콤 다이어리 - js/abspace.js
   🪑 정리 공간 : 상자 자리 · 크기 맞추기 · 매트 · 안내
   쓰는 부품 : basket · abbook · abfloat · absave · book · dytypes · abdesk */

    /* 🪑 정리 공간 (도련 10-29 · 💻 컴퓨터 · 📲 패드) : 창 대신 화면 전체가 정리하는 책상 · 🧺 바구니와 📒 정리북(바인더 · 이형지북)이 펼쳐져 있어요
       · 둘 다 위쪽 손잡이를 끌어 원하는 자리로 (다이어리처럼) → 정리북을 왼쪽 · 바구니를 오른쪽에 두는 것도 마음대로
       · 놓은 자리는 이 기기에 기억해요 (localStorage malang_ab_space · 화면 크기 비율) · 📱 폰은 예전 창 그대로 */
    const ABS_LOCAL = 'malang_ab_space', ABS_DEF = { basket: [.015, 0], 'book-bd': [-1, 0], 'book-rl': [-1, 0] };   // 📒 바인더 · 🤍 이형지북 = 따로 (두 권 · 도련 11-23)
    const abSpace = () => true;                                               // 🪑 정리 공간 = 모든 기기 (📱 폰도 · 도련 11-11 : 예전 폰 창은 길고 깨져요) · 배치만 다르게 ↓
    const abPh = () => UI.phone();                                            // 📱 폰 배치 : 위 = 바인더 · 이형지북 한 쪽 · 아래 = 서랍 시트가 올라와요 (스티커 만들기처럼) · 종이를 위로 끌어 올려요
    const abPile = () => abSpace() && !abPh();                                // 🧺 흩어진 바구니 (💻 📲) · 📱 은 한 줄 (옆으로 넘겨 봐요)
    function abSpaceGet() { const v = lsGet(ABS_LOCAL, null); return Object.assign({}, ABS_DEF, v && typeof v === 'object' ? v : {}); }
    function abSpacePlace() {
        const room = bkBq('absRoom'); if (!room) return;
        if (abPh()) { abPhFit(room); abRelHi(); return; }               // 📱 = 끌어 옮기기 없이 위 · 아래 (css .ab-ph)
        const P = abSpaceGet(), W = room.clientWidth, H = room.clientHeight;
        abSpaceFit(room, W, H);
        abPilePlace();
        abRelHi();                                                         // 🤍 진짜 크기 · 큰 그림
        room.querySelectorAll('.abs-box').forEach(bx => {
            const f = P[bx.dataset.p] || ABS_DEF[bx.dataset.p], x0 = f[0] < 0 ? W - bx.offsetWidth - 24 : f[0] * W;   // 처음 = 바구니 왼쪽 · 정리북 오른쪽 끝
            const x = bx.offsetWidth < W ? Math.max(0, Math.min(x0, W - bx.offsetWidth - 8)) : x0;   // 📚 책 크기가 바뀌어도 (바인더 ↔ 이형지북 · 두 쪽 ↔ 한 쪽) 화면 안에
            absAt(bx, x, f[1] * H, W, H);
            bx.onpointerdown = ev => { if (abGripOf(ev.target)) abSpaceGrab(bx, ev); else abSpaceTop(bx); };   // ✋ 바구니 = 이름표 · 📚 책 = 책 막대 (버튼 빼고 · 도련 11-22)
        });
    }
    /* 🪑 정리 공간 그림 (도련 10-29 · 아웃라인 + 한 색 · 그라데이션 · 그림자 없이)
       · 🧺 바구니 = 🧺 바구니 화면과 같은 상자(.bk-bin) 를 세로로 길게 · 종이가 기울어 수북이 겹쳐 담겨요 · 많으면 안에서 위아래로 넘겨 봐요
       · 📒 바인더 : 표지째 펼친 두 쪽 (가운데 6공 링) · 한 쪽 = 투명 포켓 4개 → 두 쪽씩 넘겨요
       · 🤍 이형지북 : 왼쪽 스프링 · 반짝이는 이형지 한 쪽 · 뒤로 겹친 종이 · 아래 🟩 커팅 매트 = 떼는 자리 (바구니 아래) */
    const ABS_RING = BOOK_RING;                                               // 🔗 링 그림 = 책 엔진 하나 (js/book.js · 🧩 바인더 조립도 같이)
    /* 🤍 이형지북 처음 안내 (도련 10-29) : 종이를 매트에 펼치기 전까지 바구니 → 매트 화살표 + 한 줄 (바구니 판에 붙어 같이 움직여요) */
    const ABS_GUIDE = dragGuide('붙일 스티커 종이를<br>초록 매트로 끌어다 놓아요', 'abx-guide');   // 👉 끌어다 놓기 안내 = js/util.js 하나
    function abSpaceHtml(D, strip, tabsH) {
        const kn = ((bkBq('bkTitle') || {}).textContent || '').replace(/^\S+\s*/, '');
        const bar = `<div class="abs-bar"><button type="button" class="ab-kind" onclick="abKindMenu(this)" aria-haspopup="menu" title="정리할 스티커 바꾸기"><i>${abKic(bkB.kind)}</i>${bkEsc(BK_KINDS[bkB.kind] || kn)}<b aria-hidden="true">▾</b></button>${tabsH}<span class="abs-fill"></span><button type="button" class="btn ab-done" onclick="abDone()"${abDirty() || bkAB.loads.length ? '' : ' disabled'}>이 책 정리완성</button><button type="button" class="abs-x win-x" aria-label="닫기" onclick="abCancel(true)">✕</button></div>`;
        const nIn = bkB.list.filter(e => !(D.mode === 'rl' && e.id === D.pick)).length;   // 매트에 펼친 종이는 빼고 세요
        const grip = (t, n) => `<div class="abs-grip" title="끌어서 옮기기"><i aria-hidden="true">⠿</i><b>${t}</b>${n != null ? `<small>${n}</small>` : ''}</div>`;
        /* 🧺 바구니 */
        const peel = D.mode !== 'rl' ? '' : `<div class="abx-mat">${!D.pick ? '<div class="ab-peelhint">여기에 놓으면<br>스티커 종이가 펼쳐져요<br><small>🪡 핀셋으로 떼어 이형지북에 붙여요</small></div>' : !D.sheet ? '<div class="ab-peelhint">종이를 펼치는 중…</div>' : '<div class="ab-peelzone" id="abPeelZone"></div>'}</div>`;   // 🟩 커팅 매트 = 바구니 오른쪽에 붙어 같이 움직여요 (도련 10-29)
        const ph = abPh(), rise = ph && bkAB.rise; bkAB.rise = false;
        const phHead = !ph ? '' : `<div class="abp-head"><i class="abp-bar" aria-hidden="true"></i><b>🗄️ 서랍 <small>${nIn}장</small></b><span>${D.mode === 'bd' ? '종이를 위로 끌어 포켓에 꽂아요' : D.pick ? '🪡 핀셋으로 떼어 위 이형지북에 붙여요' : '종이를 톡 하면 여기서 펼쳐져요'}</span></div>`;   // 📱 아래 시트 머리
        const basket = `<section class="abs-box abs-basket${rise ? ' rise' : ''}${D.mode === 'rl' && D.pick ? ' picked' : ''}" data-p="basket">${ph ? phHead : grip('🗄️ 서랍', nIn + '장')}`
            + `<div class="abx-row"><div class="bk-bin abx-bin"><div class="ab-strip" id="abStrip">${strip}</div><span class="bk-tag">스티커 ${nIn}장</span></div>${peel}${D.mode === 'rl' && !D.pick && nIn && !ph ? ABS_GUIDE : ''}</div></section>`;
        /* 📒 바인더 · 🤍 이형지북 */
        let book;                                                             // 📚 책 = 책 엔진 (js/book.js · 책상에 띄운 책과 같은 모습 · 도련 11-22 '공통은 통일') · 그리기는 abSpaceBook (자리 크기를 잰 뒤)
        if (D.mode === 'bd') {
            const L = abMine(bkB.album.bd), b = D.bd === '' ? null : L.find(x => x.id === D.bd) || L[0];   // '' = 빈 작업대 (✔ 이 책 완료로 치웠어요)
            if (!b) book = '';                                                  // 🪑 빈 작업대 = 아무것도 안 둬요 (안내 글 · 샵 버튼 없이 · 도련 11-23 · 고르기는 위 ▾)
            else {
                D.bd = b.id;
                book = '<div class="abx-bkhost" id="abBkHost"></div>' + abSpaceTag('bd', b, `${Object.keys(b.p).length} / ${b.n}장`);   // 가득 = 장수로 보여요 (안내 줄 없이 · 도련 11-23)
            }
        } else {
            const L = abMine(bkB.album.rl), r = D.rl === '' ? null : L.find(x => x.id === D.rl) || L[0];
            if (!r) book = '';
            else {
                D.rl = r.id; D.rpg = Math.max(0, Math.min(r.n - 1, D.rpg || 0));
                book = '<div class="abx-bkhost" id="abBkHost"></div>' + abSpaceTag('rl', r, abRelCnt(r));   // 이름표 줄 = 책 아래 (도련 11-22)
            }
        }
        return bar + `<div class="abs-room" id="absRoom">${basket}<section class="abs-box abs-book ${D.mode}" data-p="book-${D.mode}"${book ? '' : ' hidden'}>${book}</section></div>`;
    }
    /* 책 아래 이름표 : 🏷️ 라벨 · 몇 장 (다른 책 고르기 · 불러오기 · 빼기 = 위 종류 ▾ 메뉴 하나로 · 도련 11-23) */
    function abSpaceTag(t, x, cnt) { return `<div class="abx-tag">${abLbDesk(t, x)}<small class="abx-cnt">${cnt}</small></div>`; }
    function abPocketsAt(b, p, byId) {                                         // byId = 그 책 종류의 종이들 (📒 책상에 띄운 책은 종류마다 따로 · 없으면 지금 서랍)
        let h = '';
        for (let i = p * abPer(b); i < Math.min(b.n, (p + 1) * abPer(b)); i++) {
            const e = b.p[i] && (byId || bkB.byId).get(b.p[i]);
            h += e ? `<div class="ab-pk full" data-pk="${i}">${bkCard(e)}</div>` : `<div class="ab-pk" data-pk="${i}"><span>여기에 꽂기</span></div>`;
        }
        return h;
    }
    /* 📒 바인더 보는 쪽 (다이어리처럼 · 도련 10-29) : 왼쪽 · 오른쪽 페이지 스위치 · 둘 다 = 펼친 두 쪽 · 하나만 = 한 쪽씩 (모든 쪽을 차례로 · 고른 쪽부터)
       · 이 기기에 기억 (localStorage malang_ab_side · 기본 둘 다) */
    const ABS_SIDE = 'malang_ab_side';
    function abSideGet() { let v = ''; try { v = localStorage.getItem(ABS_SIDE) || ''; } catch (e) {} return ['lr', 'l', 'r'].includes(v) ? v : 'lr'; }
    /* 📱 폰 크기 맞추기 : 아래 서랍 시트 높이를 뺀 자리에 바인더 · 이형지북 한 쪽이 꽉 차게 (A5 비율) */
    function abPhFit(room) {
        const bk = room.querySelector('.abs-basket'), bo = room.querySelector('.abs-book'); if (!bk || !bo) return;
        const W = room.clientWidth, H = room.clientHeight, mm = abCurMm(), R = mm[0] / mm[1], bd = bo.classList.contains('bd');   // 📏 그 책 규격 비율
        const extra = bd ? 78 : 64, availW = W - 20 - extra, availH = H - bk.offsetHeight - (bd ? 150 : 140);   // 이름표 · 넘기기 줄 · 책 테두리
        let ph = Math.max(150, Math.min(availH, mm[1] * MM_PX)), pw = ph * R;   // 📏 실제 크기 (화면이 작으면 줄여요)
        if (pw > availW) { pw = availW; ph = pw / R; }
        bkAB.sph = Math.round(ph); bo.style.width = ''; abSpaceBook();
    }
    /* 📐 크기 맞추기 : 바구니는 세로로 길게 (책상 높이 가득) · 바인더 · 이형지북은 실제 A5 속지 비율(148 × 210)로 남은 자리를 가득 */
    function abSpaceFit(room, W, H) {
        const bk = room.querySelector('.abs-basket'), bo = room.querySelector('.abs-book'); if (!bk || !bo) return;
        const mat = bk.querySelector('.abx-mat'), bw = Math.round(Math.max(250, Math.min(mat ? 380 : 430, W * (mat ? .24 : .27)))), mw = mat ? Math.round(Math.max(240, Math.min(360, W * .22))) : 0;
        bk.style.width = (bw + (mat ? mw + 12 : 0)) + 'px'; bk.style.setProperty('--bw', bw + 'px'); bk.style.setProperty('--mw', mw + 'px');
        bk.style.setProperty('--bh', Math.max(240, H - 58) + 'px');            // 이름표 · 아래 여백만 빼고 가득 (🟩 매트도 같은 높이로 옆에)
        const mm = abCurMm(), R = mm[0] / mm[1], availW = W - bk.offsetWidth - 56, availH = H - 200;   // 📏 그 책 규격 비율 · 이름표 · 라벨 줄 · 책 막대
        const two = abSideGet() === 'lr', extra = two ? 86 : 78, n = two ? 2 : 1;   // 📖 펼친 두 쪽 / 한 쪽 (책 막대 ◧ ◨ · 바인더 · 이형지북 같이)
        let ph = Math.min(availH, mm[1] * MM_PX), pw = ph * R;   // 📏 실제 크기 (화면이 작으면 줄여요)
        if (n * pw + extra > availW && availW > 300) { pw = (availW - extra) / n; ph = pw / R; }
        bkAB.sph = Math.round(ph); bo.style.width = ''; abSpaceBook();
    }
    /* 📚 정리 공간의 책 = 책 엔진 (js/book.js · 책상에 띄운 책과 같은 모습 · 도련 11-22) : 자리 안(inline) · 펼친 채 (첫 쪽에서 덮지 않아요 stay) · ✕ 없음
         쪽 = 바인더 포켓 (.ab-pk · 끌어 꽂기 · 톡 빼기) · 이형지 (.ab-rel.srt[data-pg] · 떼어 붙이기 · 끌어 옮기기) → 두 쪽이 보이면 놓은 쪽에 붙어요 */
    function abSpaceBook() {                                                  // 📕 책상에서 떠오른 책 (bkAB.shutId · js/absort.js) = 덮인 표지로 두고 · 밀어서 열 때까지 그대로 (다시 그려도 · 도련 01-02)
        const host = bkBq('abBkHost'), D = bkB.desk; if (bkAB.sbook) { bkAB.sbook.destroy(); bkAB.sbook = null; }
        if (!host || !D) return;
        const t = D.mode, x = t === 'bd' ? abBdOf(D.bd) : abRlOf(D.rl); if (!x) return; let made = false; const cov = () => abFltSpec(t, x, null).cover();
        const base = abFltSpec(t, x, null), shut = bkAB.shutId === x.id; host.style.width = ''; host.classList.remove('lock');
        const make = open => bookOpen(host, Object.assign(base, {
            inline: true, open, stay: true, cover: shut ? () => cov().replace(/<\/div>\s*$/, '<span class="bk-hint">◀ 밀어서 열기</span></div>') : cov, onClose: null, ph: () => bkAB.sph || 400, pg: t === 'bd' ? bkB.pg || 0 : D.rpg || 0, hold: t === 'bd' ? '.ab-pk.full' : '',   // 📒 꽂은 종이를 잡아 끌면 쪽은 안 넘어가요
            page: p => t === 'bd' ? `<div class="abx-pg">${abPocketsAt(x, p)}<b class="abx-no">${p + 1}</b></div>`
                : `<div class="ab-rel abx-wax abf-rl srt" data-pg="${p}">${abRelItems(x, p)}<span class="ab-relhint">${D.sheet ? '떼어 낸 스티커를 여기에 놓아요' : ''}</span><b class="abx-no">${p + 1}</b></div>`,
            onPage: (pg, open) => { if (t === 'bd') bkB.pg = pg; else D.rpg = pg; if (made && shut) bkAB.shutId = open ? '' : x.id; abRelHi(); },
            setSide: v => { try { localStorage.setItem(ABS_SIDE, v); } catch (e) {} setTimeout(() => bkView(), 0); },   // 두 쪽 ↔ 한 쪽 = 크기부터 다시
            wire: null
        }));
        if (shut) { const b = make(true); host.style.width = host.offsetWidth + 'px'; b.destroy(); host.classList.add('lock'); }   // 자리 = 펼친 두 쪽 폭 그대로
        bkAB.sbook = make(!shut); made = true;
    }
    const abRelBoxes = () => [...document.querySelectorAll('#absRoom .ab-rel.srt[data-pg]')];   // 🤍 보이는 이형지 쪽 (펼친 두 쪽이면 둘)
    function abRelAt(cx, cy) { return abRelBoxes().find(b => { const r = b.getBoundingClientRect(); return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom; }) || null; }
    const abRelCnt = r => `페이지마다 ${abRelCap(r)}개 · ${r.it.length}개 붙였어요`;
    /* 🧺 톡 = 맨 위로 (겹친 종이 중 그 종이를 올려서 봐요) · 🟩 매트 위인지 (떼는 판이 위에 떠 있어도 자리로 봐요) */
    function abRaise(id) {
        bkB.up = id; const c = document.querySelector(`#abStrip .ab-sc[data-id="${CSS.escape(id)}"]`);
        document.querySelectorAll('#abStrip .ab-sc').forEach(x => x.classList.toggle('up', x === c));
        if (c) { c.style.zIndex = ++bkAB.top; bkSetOrder(bkOrder().map(e => e.id).filter(x => x !== id).concat(id)); bkLaySave(); }
    }
    /* 🧺 정리 공간 바구니 = 🧺 바구니 화면처럼 종이가 흩어져 쌓여요 (같은 자리 기억 bkLay · 위에 쌓인 순서 bkOrder) */
    function abPilePlace() {
        const pile = bkBq('abStrip'); if (!pile || !abPile()) return;
        const L = bkLay(), W = pile.clientWidth, H = pile.clientHeight, cards = [...pile.querySelectorAll('.ab-sc')], byId = new Map(cards.map(c => [c.dataset.id, c]));
        const ord = bkOrder().map(e => e.id).filter(id => byId.has(id));
        ord.forEach((id, z) => {
            const c = byId.get(id), cw = c.offsetWidth || 200, ch = c.offsetHeight || 200;
            const p = L.p[id] || [bkRnd(id, 1), bkRnd(id, 2), (bkRnd(id, 3) - .5) * 30];
            c.style.left = Math.round(p[0] * Math.max(0, W - cw)) + 'px'; c.style.top = Math.round(p[1] * Math.max(0, H - ch)) + 'px';
            c.style.setProperty('--tilt', p[2].toFixed(1) + 'deg'); c.style.zIndex = z + 1;
        });
        bkAB.top = ord.length + 1;
    }
    function abPileSave(c) {
        const pile = bkBq('abStrip'); if (!pile || !c) return;
        const L = bkLay(), W = pile.clientWidth, H = pile.clientHeight, cw = c.offsetWidth, ch = c.offsetHeight, id = c.dataset.id;
        L.p[id] = [Math.max(0, Math.min(1, c.offsetLeft / Math.max(1, W - cw))), Math.max(0, Math.min(1, c.offsetTop / Math.max(1, H - ch))), parseFloat(c.style.getPropertyValue('--tilt')) || 0];
        bkSetOrder(bkOrder().map(e => e.id).filter(x => x !== id).concat(id)); bkLaySave();
        bkB.up = id; document.querySelectorAll('#abStrip .ab-sc').forEach(x => x.classList.toggle('up', x === c));
    }
    function abOnMat(x, y) { const m = document.querySelector('#absRoom .abx-mat'), r = m && m.getBoundingClientRect(); return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }
    window.abSheetDown = (sc, ev) => { if (!sc || ev.button > 0) return; bkAB.drag = { kind: 'sheet', src: sc, id: sc.dataset.id, slot: -1, x0: ev.clientX, y0: ev.clientY, pid: ev.pointerId, on: false, ghost: null }; };   // 떼는 판이 떠 있어도 바구니 종이를 끌어요 (js/stickerpeel.js)
    window.abGripAt = (el, ev) => { const bx = abGripOf(el) && el.closest('.abs-box'); if (bx) abSpaceGrab(bx, ev); };   // 🤍 떼는 판이 떠 있어도 이름표를 끌면 옮겨져요 (js/stickerpeel.js)
    window.pinForce = () => bkB.view === 'desk' && !!bkB.desk && bkB.desk.mode === 'rl' && abPile() && bkVis('basketKindModal');   // 📱 폰은 예전처럼 손가락으로 (핀셋이 화면 구석에 떠 있지 않게 · 11-11)   // 🪡 정리 공간 이형지북 = 핀셋이 저절로 (js/elements.js)
    /* 🤍 이형지북 배율 = 이형지북 한 쪽 폭 ÷ 다이어리 한 쪽 폭 (둘 다 A5 비율) → 다이어리에 붙였을 때와 같은 크기로 보여요 (도련 10-29) */
    function abRelK() { const r = abRelBoxes()[0], dw = abCurMm()[0] * STK_MM;   /* 📏 이형지북 한 쪽 = 그 상품 규격 가로 mm · 스티커 그림 px (1mm = STK_MM) 기준 (도련 11-16) */ return r && dw ? r.clientWidth / dw : .5; }
    /* 큰 그림으로 바꿔 보여요 (목록의 작은 미리보기는 흐려서 · 그 쪽에 보이는 것만 · 한 번 받으면 기억) */
    function abRelHi() {
        if (!window.ownSheetImgs) return;
        [...document.querySelectorAll('#absRoom .ab-rel.srt .ab-it')].map(b => b.dataset.id).filter(id => id && !id.startsWith('tmp') && !bkAB.hi.has(id) && !bkAB.hiBusy.has(id)).slice(0, 24).forEach(id => {
            bkAB.hiBusy.add(id);
            ownSheetImgs(id).then(r => { const u = r && r.imgs && r.imgs[0]; if (!u) return; bkAB.hi.set(id, u); document.querySelectorAll(`#absRoom .ab-rel.srt .ab-it[data-id="${CSS.escape(id)}"] img`).forEach(im => { im.src = u; }); }).catch(() => {}).finally(() => bkAB.hiBusy.delete(id));
        });
    }
    /* ✋ 정리 공간 상자 자리 (도련 11-21 '가로로밖에 안 돼 · 자유롭게') : 위 · 아래 · 옆 어디로든 · 책상 밖으로 반쯤 나가도 돼요 · 손잡이는 늘 책상 안 (다시 잡을 수 있게) */
    const ABS_KEEP = 70;                                                      // 손잡이(상자 위 가운데)가 책상 끝에서 이만큼은 안에 (px)
    function absAt(bx, x, y, W, H) {
        const h = bx.offsetWidth / 2;
        bx.style.left = Math.max(ABS_KEEP - h, Math.min(W - ABS_KEEP - h, x)) + 'px';   // 옆 = 손잡이가 보일 만큼까지
        bx.style.top = Math.max(0, Math.min(H - ABS_KEEP, y)) + 'px';       // 위 = 손잡이가 책상 위 끝까지 · 아래 = 손잡이가 보일 만큼
    }
    function abSpaceTop(bx) { document.querySelectorAll('#absRoom .abs-box').forEach(o => o.classList.toggle('top', o === bx)); }
    const abGripOf = el => !!el && !!el.closest && !el.closest('button') && !!el.closest('.abs-grip, .abs-book .bk-bar');
    function abSpaceGrab(bx, ev) {                                            // ✋ 손잡이를 끌어 옮기기
        if (ev.button > 0) return; ev.preventDefault(); ev.stopPropagation(); abSpaceTop(bx);
        const room = bkBq('absRoom'), R = room.getBoundingClientRect(), l0 = bx.offsetLeft, t0 = bx.offsetTop, x0 = ev.clientX, y0 = ev.clientY;
        bx.classList.add('lift');
        const mv = e => {
            if (e.pointerId !== ev.pointerId) return;
            absAt(bx, l0 + e.clientX - x0, t0 + e.clientY - y0, R.width, R.height);
            if (bkAB.peelOn && window.pelRelayout) pelRelayout();
        };
        const up = e => {
            if (e.pointerId !== ev.pointerId) return;
            removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
            bx.classList.remove('lift');
            const P = abSpaceGet(); P[bx.dataset.p] = [bx.offsetLeft / R.width, bx.offsetTop / R.height];
            try { localStorage.setItem(ABS_LOCAL, JSON.stringify(P)); } catch (x) {}
            if (bkAB.peelOn && window.pelRelayout) pelRelayout();
        };
        addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    }
    addEventListener('resize', () => { if (bkB.view === 'desk' && bkVis('basketKindModal')) abSpacePlace(); });

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['abspace'] = true;
