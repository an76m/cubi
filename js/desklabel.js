/* 말랑달콤 다이어리 - js/desklabel.js
   🏷 이름표 (소품 · 📔 다이어리 · 칸 이름표 · 이름표 창)
   쓰는 부품 : deskvol · deskbag · deskitem · deskown · app · desk · deskfn
   📂 js/desk.js 에서 나눴어요 (도련 12-05 · 효율 정리 2단계 · 내용은 그대로) · desk.js 바로 뒤에 읽어요 (index.html) · 책상 공통(DK · dkCat · dkDef …)은 desk.js */

        /* 🏷 소품 이름표 (도련 10-30 : 연결한 소품을 까먹지 않게 · 다이어리 라벨처럼) : 글씨 · 아이콘 · 둘 다 · 라벨 바탕 · 아웃라인 · 글꼴 · 색 · 자리 · 크기
           it.tag = { on, m: 'ti' | 't' | 'i', t: 직접 쓴 글(없으면 연결한 종류 이름), ic: 아이콘(없으면 종류 아이콘), f, c, bx, bg, ol, oc, x, y, s } · 🛠 꾸미기 → 고른 소품 칩 '🏷 이름표' */
        const DKN0 = { on: false, m: 'ti', t: '', ic: '', f: 'sys', c: '#8a2f58', bx: true, bg: '#fffaf3', ol: false, oc: '#ffffff', x: .5, y: .45, s: 1, v: 0 };   // 처음 자리 = 소품 가운데 (위에 올린 소품 · 기능 이름표에 가리지 않게)
        const DKN_IC = ['⭐', '🌸', '🎀', '💖', '🍓', '🧸', '✂️', '📎', '🖍️', '📒', '🗂️', '🌈'];
        /* 이름표 처음 값 : 기능이 붙은 소품은 예전 기능 이름표처럼 (켜짐 · 아래쪽) → 고치면 그때부터 내 이름표 (도련 10-30 : 이미 붙어 있던 이름표도 이 창으로) */
        const dknOf = o => Object.assign({}, DKN0, (o && o.tag) || {});         // 🏷 처음엔 꺼져 있고 글은 비어 있어요 (도련 10-30 : 정해진 이름이 저절로 붙지 않게 · 내가 적은 것만)
        const dknAuto = () => ({ t: '', ic: '🏷️' });
        const dknWordTag = k => ({ on: true, m: 't', t: (dkWin(k) || [])[1] || '' });   // 🏷 처음 붙는 이름표 = 아이콘 말고 글 (문구함 · 펜꽂이 · 씰스티커 … · 도련 11-03 · 🛠 꾸미기에서 바꿀 수 있어요)                             // 비워 두면 = 글 없음 · 아이콘만 기본 🏷️
        /* 🏷 이름표 하나 만들기 = 소품 · 📔 다이어리 모두 이것 하나 (도련 10-30 : 이름표를 바꾸면 한 번에 다 바뀌게) · 모양은 css .dkn-tag
           g = { on, m, t, ic, f, c, bx, bg, ol, oc, x, y, s, v } · a = 비워 둘 때 { t, ic } · cls = 더 붙일 class */
        function dknBuild(g, a, cls) {
            const b = document.createElement('span'); b.className = 'dkn-tag' + (cls ? ' ' + cls : '') + (g.bx ? '' : ' clear') + (g.ol ? ' ol' : '') + (g.v ? ' v' : '');
            const fo = (typeof fontList !== 'undefined' ? fontList : []).find(x => x.id === g.f);
            Object.assign(b.style, { left: (g.x * 100) + '%', top: (g.y * 100) + '%', color: g.c, background: g.bx ? g.bg : 'transparent', fontFamily: fo ? fo.css : '' });
            b.style.setProperty('--fs', g.s); b.style.setProperty('--oc', g.oc);
            b.innerHTML = (g.m !== 't' ? `<i class="dkn-ic">${g.ic ? String(g.ic).replace(/[&<>"]/g, '') : a.ic}</i>` : '') + (g.m !== 'i' && (g.t || a.t) ? `<span class="dkn-t">${g.v ? [...String(g.t || a.t)].map(ch => ch === ' ' ? '<i class="dkn-sp"></i>' : htmlEsc(ch) + '<br>').join('') : htmlEsc(String(g.t || a.t))}</span>` : '');   // 세로쓰기 = 한 글자씩 아래로 (글자 사이 빈칸이 넘치던 것 막기)
            if (!g.t && g.m !== 'i') b.classList.add('ph');
            return b;
        }
        function dknPaintAll() {
            document.querySelectorAll('#deskStage .desk-item > .dkn-tag').forEach(x => x.remove());   // 📔 다이어리 이름표는 그대로
            document.querySelectorAll('#deskStage .desk-item').forEach(el => {
                const o = DK.items.find(x => x.u === el.dataset.u);
                (dkHomes()[el.dataset.u] || []).forEach(e => {                    // 👆 칸 이름표
                    const T = e.r && e.tag && dknTarget(el.dataset.u + '|' + e.k); if (!T || !T.g.on) return;
                    const b = dknBuild(T.g, T.a, 'dkz-tag'); b.classList.remove('ph'); if (b.firstChild) el.appendChild(b);
                });
                const g = dknOf(o); if (!o || !o.tag || !g.on) return;
                const b = dknBuild(g, dknAuto(o)); b.classList.remove('ph'); if (b.firstChild) el.appendChild(b);
            });
            if (typeof dkLayers === 'function') dkLayers();                       // 앞벽 위에도 한 장 (바구니 안에 든 게 있을 때)
        }
        /* 🏷 이름표 창 (소품 · 📔 다이어리 같이 · 도련 10-30) : set = 바꾸는 함수 이름 · close = 닫는 코드 · a = 비워 둘 때 글 · 아이콘 */
        function dknHtml(g, set, close, sub, a) {
            const fl = typeof fontList !== 'undefined' ? fontList : [], q = v => String(v).replace(/"/g, '&quot;');
            const sw = (arr, cur, k) => `<div class="nc-wrap">` + arr.map(c => `<button type="button" class="nc-sw${c === cur ? ' on' : ''}" style="--c:${c}" onclick="${set}('${k}','${c}')" aria-label="${c}"></button>`).join('') + dknCc(arr, cur, k, set) + '</div>';
            const ck = (k, on, t) => `<label class="nc-ck"><input type="checkbox" ${on ? 'checked' : ''} onchange="${set}('${k}', this.checked)">${t}</label>`;
            const icMy = g.ic && !DKN_IC.includes(g.ic) ? `<span class="dkn-my"><button type="button" class="nc-ic on" onclick="${set}('ic','${q(g.ic)}')">${q(g.ic)}</button><button type="button" class="dkn-my-x" onclick="${set}('ic','')" aria-label="이모지 빼기" title="빼기">✕</button></span>` : '';   // 😀 모든 이모지에서 고른 것 · ✕ = 빼기 (기본 아이콘으로)
            const seg = [['ti', '아이콘 + 글씨'], ['t', '글씨만'], ['i', '아이콘만']].map(([v, n]) => `<button type="button" class="${g.m === v ? 'on' : ''}" onclick="${set}('m','${v}')">${n}</button>`).join('');
            return `<div class="note-card" style="--nw:440px"><div class="note-msg"><div class="al-r"><span class="al-ic">🏷️</span><div><div class="al-t">이름표</div><div class="al-s">${sub}</div></div>${ck('on', g.on, '붙이기')}</div></div>`   // 기본 창 모양 (css/note.css · 도련 01-01 시안 193)
                + (g.on ? `<div class="note-body"><div class="nc-seg">${seg}</div>`
                + (g.m !== 'i' ? `<div class="nc-row"><input class="nc-in" maxlength="20" placeholder="${q(a.t || '이름을 적어요')}" value="${q(g.t)}" oninput="${set}('t', this.value, 1)"><select class="nc-in" aria-label="글꼴" onchange="${set}('f', this.value)">${fl.map(f => `<option value="${f.id}"${f.id === g.f ? ' selected' : ''}>${f.name.replace(/ \(Local\)$/, '')}</option>`).join('')}</select></div>` : '')
                + (g.m !== 't' ? `<div class="nc-row top"><span>아이콘</span><div class="nc-wrap"><button type="button" class="nc-ic tx${!g.ic ? ' on' : ''}" onclick="${set}('ic','')">기본 ${a.ic.length < 9 ? a.ic : ''}</button>${DKN_IC.map(c => `<button type="button" class="nc-ic${g.ic === c ? ' on' : ''}" onclick="${set}('ic','${c}')">${c}</button>`).join('')}${icMy}<button type="button" class="nc-ic tx" onclick="dknEmoOpen('${set}','${q(g.ic)}')">모든 이모지</button></div></div>` : '')
                + `<div class="nc-row"><span>글 색</span>${sw(DKY_TC, g.c, 'c')}</div>`
                + (g.bx ? `<div class="nc-row"><span>바탕</span>${sw(DKY_BC, g.bg, 'bg')}</div>` : '') + (g.ol ? `<div class="nc-row"><span>테두리</span>${sw(DKY_OC, g.oc, 'oc')}</div>` : '')
                + `<div class="nc-row" style="gap:20px">${ck('bx', g.bx, '바탕 넣기')}${ck('ol', g.ol, '테두리')}${ck('v', g.v, '세로쓰기')}</div>`
                + `<div class="nc-row"><span>가로</span><input type="range" min="0" max="1" step="0.01" value="${g.x}" oninput="${set}('x', this.value, 1)" aria-label="가로 자리"><span style="width:auto">세로</span><input type="range" min="0" max="1" step="0.01" value="${g.y}" oninput="${set}('y', this.value, 1)" aria-label="세로 자리"></div>`
                + `<div class="nc-row"><span>크기</span><input type="range" min="0.4" max="3" step="0.05" value="${g.s}" oninput="${set}('s', this.value, 1)" aria-label="크기"></div></div>` : '')
                + `<div class="note-btns"><button type="button" class="btn note-main" onclick="${close}">다 됐어요</button></div></div>`;
        }
        /* 이름표 창 그리기 : 고치는 것의 반대쪽에 떠요 (가리지 않게) · 내려 둔 자리 그대로 */
        function dknShow(pn, html, el) {
            const y = (pn.querySelector('.note-body') || {}).scrollTop || 0, r = el && el.getBoundingClientRect();
            pn.innerHTML = html; if (r) pn.classList.toggle('l', r.left + r.width / 2 > innerWidth / 2);
            pn.hidden = false; const b = pn.querySelector('.note-body'); if (b) b.scrollTop = y;
        }
        /* 🎨 내 마음대로 색 (도련 10-30) : 준비된 색 뒤 동그라미 하나 = 색 고르기 창 · 고른 색이 준비된 색에 없으면 이 동그라미가 그 색으로 골라져 있어요
           끄는 동안(oninput)은 이름표만 바로 바꾸고 창은 다시 그리지 않아요 (다시 그리면 색 고르기 창이 닫혀요) */
        function dknCc(arr, cur, k, set) {
            const my = !!cur && !arr.includes(cur), hex = /^#[0-9a-f]{6}$/i.test(cur || '') ? cur : '#ffffff';
            return `<label class="nc-sw dkn-cc${my ? ' on' : ''}" style="--c:${my ? hex : '#fff'}" title="내 마음대로 색"><input type="color" value="${hex}" oninput="this.parentNode.style.setProperty('--c',this.value);this.parentNode.classList.add('my');${set}('${k}',this.value,1)" onchange="${set}('${k}',this.value)"></label>`;
        }
        /* 😀 모든 이모지 (도련 10-30) : 아이콘 줄 = 샘플 몇 개 그대로 + '😀 모든 이모지' → 따로 뜨는 창에서 골라요 (고르면 창이 닫혀요)
           이모지는 새로 만들지 않고 🏪 기본상품점 이모지 칸과 같은 것 그대로 (js/basket.js shEmoCats · 묶음도 같아요) · ⌨️ 키보드 이모지를 붙여 넣어도 돼요 (최대 3개) */
        const DKN_EMO = { c: 0, cats: null, set: '', cur: '' };
        const DKN_EMO_RX = /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20E3/u;
        function dknEmoClose() { const w = document.getElementById('dknEmoWin'); if (w) w.hidden = true; }
        async function dknEmoOpen(set, cur) {
            DKN_EMO.set = set; DKN_EMO.cur = cur || '';
            let w = document.getElementById('dknEmoWin');
            if (!w) {
                w = document.createElement('div'); w.id = 'dknEmoWin'; w.className = 'dkn-emo-bk'; document.body.appendChild(w);
                w.addEventListener('pointerdown', e => e.stopPropagation());
                w.addEventListener('click', e => { e.stopPropagation(); if (e.target === w) dknEmoClose(); });   // 창 밖 누르면 닫혀요
            }
            w.hidden = false;
            if (!DKN_EMO.cats) { w.innerHTML = '<div class="note-card is-raw"><div class="note-msg">이모지를 꺼내는 중…</div></div>'; DKN_EMO.cats = window.shEmoCats ? await shEmoCats() : []; if (w.hidden) return; }
            dknEmoPaint();
        }
        function dknEmoPaint() {
            const w = document.getElementById('dknEmoWin'), C = DKN_EMO.cats || []; if (!w) return;
            if (DKN_EMO.c >= C.length) DKN_EMO.c = 0;
            const tabs = C.map(([n], i) => `<button type="button" class="nc-ic tx${i === DKN_EMO.c ? ' on' : ''}" onclick="dknEmoCat(${i})">${n}</button>`).join('');
            const cells = C.length ? C[DKN_EMO.c][1].map(e => `<button type="button" data-e="${e}"${e === DKN_EMO.cur ? ' class="on"' : ''}>${e}</button>`).join('') : '<small class="dkn-emo-none">이모지를 못 꺼냈어요</small>';
            w.innerHTML = `<div class="note-card" style="--nw:440px"><div class="note-msg"><div class="al-r"><span class="al-ic">😀</span><div><div class="al-t">모든 이모지</div><div class="al-s">마음에 드는 것을 눌러요</div></div></div></div><div class="note-body dkn-emo-win">`
                + `<div class="dkn-emo-tabs">${tabs}</div><div class="dkn-emo-grid" onclick="dknEmoPick(event)">${cells}</div>`
                + `<input class="nc-in" placeholder="키보드 이모지를 붙여 넣어도 돼요" oninput="dknEmoPaste(this)"></div><div class="note-btns"><button type="button" class="btn" onclick="dknEmoClose()">닫기</button></div></div>`;
        }
        function dknEmoCat(i) { DKN_EMO.c = i; dknEmoPaint(); }
        function dknEmoPick(ev) { const b = ev.target.closest('button[data-e]'); if (!b) return; dknEmoClose(); window[DKN_EMO.set]('ic', b.dataset.e); }
        function dknEmoPaste(inp) {
            const v = inp.value, seg = typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter().segment(v)].map(x => x.segment) : [...v];
            const em = seg.filter(ch => DKN_EMO_RX.test(ch)).slice(0, 3).join('');
            if (em) { dknEmoClose(); window[DKN_EMO.set]('ic', em); }
        }
        window.dknEmoOpen = dknEmoOpen; window.dknEmoClose = dknEmoClose; window.dknEmoCat = dknEmoCat; window.dknEmoPick = dknEmoPick; window.dknEmoPaste = dknEmoPaste;
        /* 이름표 대상 : 'u' = 소품 이름표 (o.tag) · 'u|종류' = 👆 칸 이름표 (diary_desk_home 칸의 tag · 처음 자리 = 칸 가운데) */
        function dknTarget(id) {
            const [u, k] = String(id || '').split('|'), o = u && DK.items.find(x => x.u === u); if (!o) return null;
            if (!k) return { o, g: dknOf(o), a: dknAuto(o), sub: dkName(o), put: g => { o.tag = g; if (!DK.edit) dkSave(); } };
            const e = (dkHomes()[u] || []).find(x => x.k === k && x.r); if (!e) return null;
            return { o, g: Object.assign({}, DKN0, { on: true, x: (e.r[0] + e.r[2]) / 200, y: (e.r[1] + e.r[3]) / 200 }, e.tag || {}), a: { t: '', ic: (dkWin(k) || [])[3] }, sub: `${dkName(o)} · 👆 ${(dkWin(k) || [])[1]} 칸`,
                put: g => { const H = dkHomes(), e2 = (H[u] || []).find(x => x.k === k && x.r); if (e2) { e2.tag = g; dkHomesSet(H); } } };
        }
        function dknPanel(show) {
            let pn = document.getElementById('dknPanel');
            const id = show === true ? (DK.sel && DK.sel.dataset.u) || (pn && pn.dataset.u) : show, T = id && dknTarget(id);   // 고른 소품이 바뀌어도 창은 그 소품 그대로 (체크하면 창이 닫히던 것 · 도련 10-30)
            if (!show || !T) { if (pn) pn.hidden = true; dknEmoClose(); return; }   // 🛠 꾸미기 · 상품을 넣으며 '붙이기'를 골랐을 때 (그때는 바로 저장)
            if (!pn) { pn = document.createElement('div'); pn.id = 'dknPanel'; pn.className = 'dky-lbp note-side'; document.body.appendChild(pn); pn.addEventListener('pointerdown', e => e.stopPropagation()); pn.addEventListener('click', e => e.stopPropagation()); }
            pn.dataset.u = id;
            if (show === true && !T.g.on) { T.g.on = true; T.put(T.g); dknPaintAll(); }   // 🏷 이름표를 누르면 = 붙이기 켠 채로 열려요 (도련 11-25 · 끄면 떼어져요)
            dknShow(pn, dknHtml(T.g, 'dknSet', 'dknPanel(false)', htmlEsc(T.sub), T.a), dkElOf(String(id).split('|')[0]));
        }
        function dknSet(k, v, live) {
            const pn = document.getElementById('dknPanel'), T = pn && dknTarget(pn.dataset.u); if (!T) return;
            const g = T.g;
            if (k === 'x' || k === 'y' || k === 's') g[k] = +v; else if (k === 'v') g.v = v ? 1 : 0; else if (k === 'on' || k === 'bx' || k === 'ol') g[k] = !!v; else if (k === 't') g.t = String(v).slice(0, 20); else if (k === 'ic') g.ic = String(v).slice(0, 40); else g[k] = v;
            T.put(g);                                                             // 소품 이름표 : 평소에는 바로 저장 · 🛠 꾸미기는 ✔ 완료 때 / 칸 이름표 : 바로 (🛠 취소하면 처음대로)
            dknPaintAll(); if (!live) dknPanel(pn.dataset.u);
        }
        window.dknPanel = dknPanel; window.dknSet = dknSet;
