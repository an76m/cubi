/* 말랑달콤 다이어리 - js/desk.js
   🪑 책상 그리기 : 소품 놓기 · 앞뒤 · 시계 · 화면 크기에 맞추기
   쓰는 부품 : deskitem · deskmenu · deskown · desktouch · deskedit · deskskin · deskvol */

        /* ⚙️ 설정 📖 다이어리 바탕 칸 그리기 (js/show.js 가 설정을 다시 읽을 때도 → 다른 기기에서 바뀐 소품도 여기서 다시) · 🪑 책상 / ▤ 하단 메뉴 고르기는 영구 삭제 (도련 11-12) */
        function deskModeRender() {
            deskSyncItems();
            if (window.dsUnderPaint) dsUnderPaint();                                // 🪵 책상판 무늬 / 🌈 배경지 (js/deskskin.js)
            if (document.getElementById('deskStage')) deskFnPaint();
        }
        function deskSyncItems() {                                                 // 드라이브 설정을 읽은 뒤 · 다른 기기에서 바뀌었으면 다시 그려요
            if (shopTryOn() || DK.drag || DK.edit || DK.filing || !document.getElementById('deskStage')) return;
            const prev = DK.seen; dkLoad();
            if (DK.seen !== prev) { deskItemsRender(); deskBoxRender(); }
            deskBagsPaint();                                                       // 🛍️ 봉투 · 처음 봉투 안내도 드라이브 것으로
            giftEnsure().then(() => { if (window.schedKick) schedKick(); dkFilesFill(); if (window.gdFilesFill) gdFilesFill(); if (window.mineSoon) mineSoon(); });   // 📦 선물도 실물로
        }

        /* 책상 한 벌의 안쪽 (내 책상 · 🏪 적용해보기 빈 책상이 같은 틀 · js/desktry.js) */
        const deskStageIn = () => `<img class="desk-room" src="img/desk-wide.webp?v=c5a23de2b1" alt="" draggable="false">
                <div class="dk-diary" id="deskDiary" aria-hidden="true"></div>   <!-- 📔 기준점만 (권 그림 = .dk-vol · dkVolsPaint) -->
                <i class="desk-guide h"></i><i class="desk-guide v"></i>
                <div class="desk-tip" id="deskTip"></div>`;
        function deskBuild() {
            const bg = document.getElementById('deskBg'); if (!bg || bg.querySelector('#deskStage')) return;
            dkLoad();
            bg.innerHTML = `<div id="deskStage" class="desk-stage">${deskStageIn()}</div>
                <div class="desk-top-r">${dkMenuHtml('deskTopMenu', '')}${dkMenuHtml('deskMoveMenu', TXT.out, 'deskShopGo')}</div>`;   // 🔽 ▾ 메뉴 둘 = 틀 하나 (dkMenuHtml · 🛠 책상 꾸미기 ▾ · 🚪 이동 ▾)
            const tr = bg.querySelector('.desk-top-r'); if (tr) { document.body.appendChild(tr); Object.keys(DKM).forEach(dkMenuPaint); }
            dkModeXBuild();                                                       // ✕ 다이어리모드 · 스티커정리 · 바인더조립 = 오른쪽 위 ✕ (도련 11-15)   // 🪑 다이어리를 펼쳐도 보이게 (책상 그림 밖 · 맨 위 · 도련 10-31)   /* 🚪 오른쪽 위 이동 → 갈 곳 고르는 창 (index.html #moveModal · 도련 10-31 · 책상만 볼 때) */
            if (window.dsPaint) dsPaint();                                        // 🧱 벽지 · 🪵 책상 (js/deskskin.js)
            deskItemsRender();
            dkyApply();
            deskTipPaint(); deskModeRender();
        }
        /* 책상 위 소품을 목록대로 다시 그려요 */
        function deskItemsRender() {
            if (window.dkMaskWarm) setTimeout(dkMaskWarm, 0);                   // 🧺 앞벽 터치 영역 미리 읽기
            const st = document.getElementById('deskStage'); if (!st) return;
            deskSelect(null);
            st.querySelectorAll('.desk-item').forEach(el => el.remove());
            DK.base = {};
            const at = st.querySelector('.dk-diary');
            dkOnDesk().forEach(o => {
                if (o.kr) return;                                                // 🎀 다이어리에 단 악세사리 = 그 권이 그려요 (js/dykey.js · js/dyacc.js)
                const it = dkCat(o.id); DK.base[o.u] = { x: o.x, y: o.y };
                at.insertAdjacentHTML('beforebegin', deskItemHtml(it, o));
                deskWire(at.previousElementSibling);
                dkArtLoad(o);
            });
            DK.items.forEach(o => { if (o.at !== 'desk') dkArtLoad(o); });          // 📦 보관함의 사진 넣은 소품 그림도
            if (window.dcApplyAll) dcApplyAll();                                  // 💡 불빛 · 🔢 숫자 (js/deskcustom.js)
            dknPaintAll(); dkVolsPaint(); deskZAll(); deskTick(); deskFnPaint(); deskFit(); deskBagsPaint(); if (window.dktPaint) dktPaint(); if (window.dlPaint) dlPaint();   // 💡 전구줄   // 🎀 마테 정리함 롤   // 📔 나머지 다이어리 권
        }

        /* 물건을 올릴 수 있는 면들 (화면에 있는 소품 기준 · 그림 px) */
        function deskSurfs(skip) {
            const out = [];
            document.querySelectorAll('#deskStage .desk-item').forEach(o => {
                if (o === skip) return; const d = dkDef(o); if (!d.surf) return;
                const L = parseFloat(o.style.left), T = parseFloat(o.style.top);
                d.surf.forEach(([y, x0, x1]) => out.push({ el: o, y: T + y, x0: L + x0, x1: L + x1 }));
            });
            return out;
        }
        function deskOn(el, surfs) {                                              // 이 물건이 올라가 있는 면 (조금 어긋나도 OK)
            const L = parseFloat(el.style.left), T = parseFloat(el.style.top), w = parseFloat(el.style.width), h = parseFloat(el.style.height), b = T + h, cx = L + w / 2;
            return (surfs || deskSurfs(el)).find(s => s.el !== el && b >= s.y - 8 && b <= s.y + 14 && cx >= s.x0 && cx <= s.x1) || null;
        }
        /* 앞뒤 : 아래쪽(앞)에 놓인 것이 앞 · 벽에 건 것은 늘 뒤 · 다른 소품 위에 올린 것은 그 소품 바로 앞 */
        /* 앞뒤 (도련 10-29 · 사실적으로) : 모든 소품 + 📔 다이어리 + 앞벽을 한 줄로 세워 차례대로 z
           - 벽에 건 것 < 깔개 < 🗄 가구(js/deskdef.js DESK_KINDS furn · 도련 12-04) < 그 외 소품 · 다이어리 (같은 층끼리는 바닥이 아래일수록 앞 · 가구 · 선반 위에 올린 소품도 소품 층) · 소품 위에 올린 것 = 그 소품 바로 앞 (같은 면 위끼리는 바닥 순서)
           - 담는 소품 안 = 담는 소품 → 안에 든 것(바닥 순서) → 앞벽 → 위에 올린 것 · 다이어리도 똑같이 (늘 맨 앞이 아니에요) */
        function deskZAll() { dkLayers(); }
        /* 🧺 넣을 수 있는 소품 (도련 10-29 · 사실적으로 · 자유롭게) : 소품 정보에 front(앞벽 마스크) + mouth(입구)가 있으면 = '담는 소품'
           - 넣는 것 = 책상 위 모든 소품(벽에 건 것 · 다른 담는 소품은 빼고) + 📔 다이어리 : 바닥 가운데가 입구 안이면 담는 소품과 앞벽 사이
           - 여러 개 = 바닥이 아래인 것이 앞 · 담는 소품을 옮기면 안에 든 것도 같이 · 크기 · 자리는 사용자 마음 (맞춰 주지 않아요)
           - 앞벽 = 같은 그림을 앞벽 마스크로 잘라 한 겹 더 (사진 넣은 그림도 그대로) · 안에 든 게 있을 때만 */
        const dkIsBox = el => { const d = dkDef(el); return !!(d.front && d.mouth) && d.hold !== 'tape'; };   // 🎀 마테 정리함 앞벽은 롤만 가려요 (소품을 담지 않아요)
        function dkBoxAt(x, y, skip) {
            let best = null;
            document.querySelectorAll('#deskStage .desk-item').forEach(el => {
                if (el === skip || !dkIsBox(el)) return;
                const L = parseFloat(el.style.left), T = parseFloat(el.style.top), w = parseFloat(el.style.width), h = parseFloat(el.style.height), [m0, m1, m2] = dkDef(el).mouth;
                if (x >= L + w * m0 / 100 && x <= L + w * m1 / 100 && y >= T + h * m2 / 100 && y <= T + h + 2 && (!best || +el.style.zIndex > +best.style.zIndex)) best = el;
            });
            return best;
        }
        /* 끄는 동안 : 입구 폭 안 · 앞벽 위에서 바구니 바닥보다 조금 아래(6px)까지 = 안에 넣는 것 → 바닥에 닿게 (바닥 밑으로 빠지지 않아요 · 도련 10-29 : 다이어리가 살짝 아래로 놓여 안 들어가던 것) */
        function dkBoxFloor(x, y, skip) {
            let r = null;
            document.querySelectorAll('#deskStage .desk-item').forEach(el => {
                if (el === skip || !dkIsBox(el)) return;
                const L = parseFloat(el.style.left), T = parseFloat(el.style.top), w = parseFloat(el.style.width), h = parseFloat(el.style.height), [m0, m1, m2] = dkDef(el).mouth;
                if (x >= L + w * m0 / 100 && x <= L + w * m1 / 100 && y >= T + h * m2 / 100 && y <= T + h + 6 && (!r || +el.style.zIndex > +r.el.style.zIndex)) r = { el, y: Math.min(y, T + h - 3) };
            });
            return r ? r.y : y;
        }
        const dkItemBox = el => (el.classList.contains('wall') || dkIsBox(el)) ? null : dkBoxAt(parseFloat(el.style.left) + parseFloat(el.style.width) / 2, parseFloat(el.style.top) + parseFloat(el.style.height), el);
        function dkLayers() {
            const stg = document.getElementById('deskStage'); if (!stg) return;
            dkMatFollow(stg);
            const items = [...stg.querySelectorAll('.desk-item, .dk-vol')], dy = null, surfs = deskSurfs(null);   // 📔 다이어리 권도 소품처럼 (안 · 위 · 바닥 순서)
            const bot = el => parseFloat(el.style.top) + parseFloat(el.style.height);
            const par = new Map();                                                // 무엇의 [안 'in' | 위 'on'] 인지
            items.forEach(el => { const b = dkItemBox(el); if (b) { par.set(el, { el: b, k: 'in' }); return; } const on = deskOn(el, surfs); if (on) par.set(el, { el: on.el, k: 'on' }); });
            const st = null;
            const keyMemo = new Map(), bOf = el => el === dy ? st.y : bot(el);
            const lay = el => el.classList.contains('wall') ? -1 : el.classList.contains('flat') ? -.5 : dkKindFurn(dkDef(el).kind) ? 0 : .5;   // 층 : 벽 < 🍭 깔개(flat · 책상 위 모든 것 밑) < 🗄 가구 < 그 외 소품 · 다이어리
            const key = (el, d) => {                                              // 사전 순서로 비교하는 자리 열쇠
                if (keyMemo.has(el)) return keyMemo.get(el);
                const p0 = d < 6 ? par.get(el) : null, p = p0 && !(p0.k === 'on' && lay(el) === .5 && lay(p0.el) < .5) ? p0 : null;   // 🪵 가구 · 선반 위에 올린 소품 = 그 가구 순서를 따르지 않고 소품 층 (도련 12-04 · 위에 걸린 선반의 소품이 아래 선반 뒤로 가던 것)
                const k = p ? key(p.el, d + 1).concat([p.k === 'in' ? 1 : 3, bOf(el)]) : [lay(el), bOf(el)];
                keyMemo.set(el, k); return k;
            };
            const fronts = new Map();                                             // 담는 소품 → 안에 든 게 있나
            par.forEach(p => { if (p.k === 'in') fronts.set(p.el, true); });
            const list = items.map(el => ({ el, k: key(el, 0) }));
            fronts.forEach((v, b) => list.push({ el: b, front: 1, k: key(b, 0).concat([2]) }));
            const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i] === undefined) return -1; if (b[i] === undefined) return 1; if (a[i] !== b[i]) return a[i] - b[i]; } return 0; };
            list.sort((a, b) => cmp(a.k, b.k));
            /* 🗂 손으로 고른 레이어 (lz = 겹친 것 몇 개만큼 앞 + / 뒤 -) : 자동 순서에서 겹친 것들만 세어 옮겨요 (안 겹친 건 앞뒤가 안 보여서) · 층(벽 · 깔개 · 가구 · 소품)은 못 넘어요 */
            const rectOf = o => o.el.getBoundingClientRect();
            const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
            DK.lzDone = new Map();
            list.filter(o => !o.front).forEach(o => {
                const lz = o.el.classList.contains('dk-vol') ? +(dkvPos(o.el.dataset.b).lz || 0) : +((DK.items.find(x => x.u === o.el.dataset.u) || {}).lz || 0); if (!lz) return;
                let i = list.indexOf(o), n = 0; const r = rectOf(o), d = Math.sign(lz); list.splice(i, 1);
                for (let j = d > 0 ? i : i - 1; j >= 0 && j < list.length && n < Math.abs(lz) && list[j].k[0] === o.k[0]; j += d) if (hit(r, rectOf(list[j]))) { n++; i = d > 0 ? j + 1 : j; }   // 같은 층 안에서만 (도련 12-04 · 가구가 '앞으로'로 소품을 덮지 않게 · 소품도 가구 뒤로 안 가요)
                list.splice(i, 0, o); DK.lzDone.set(o.el, n * d);
            });
            const fz = new Map();
            list.forEach((o, i) => { const z = 10 + i * 2; if (o.front) fz.set(o.el, z); else o.el.style.zIndex = DK.pull && DK.pull.has(o.el) ? 8900 : z; });
            const keep = new Set();
            items.forEach(el => {
                if (!dkIsBox(el)) return; const d = dkDef(el), u = el.dataset.u, on = fz.has(el); keep.add(u);
                let f = [...stg.querySelectorAll('.dk-front')].find(x => x.dataset.fu === u);
                if (!f) { f = document.createElement('div'); f.className = 'dk-front'; f.dataset.fu = u; f.innerHTML = `<i class="dk-fm"><img data-art-u="${u}" alt="" draggable="false" crossorigin="anonymous"></i>`; f.style.setProperty('--fm', `url("${new URL(d.front, location.href).href}")`); el.after(f); }   // 마스크 주소는 css 파일 기준이 아니라 이 페이지 기준으로
                const im = f.querySelector('img'), src = el.querySelector(':scope > img').src; if (im.src !== src) im.src = src;
                Object.assign(f.style, { left: el.style.left, top: el.style.top, width: el.style.width, height: el.style.height, zIndex: on ? fz.get(el) : 0, display: on ? '' : 'none' });
                f.querySelectorAll('.dkn-tag').forEach(x => x.remove()); if (on) el.querySelectorAll(':scope > .dkn-tag').forEach(tg => f.appendChild(tg.cloneNode(true)));   // 🏷 기능 라벨이 앞벽에 가리지 않게 한 장 더
            });
            stg.querySelectorAll('.dk-front').forEach(f => { if (!keep.has(f.dataset.fu)) f.remove(); });
            if (dy) dy.classList.toggle('in-box', !!(par.get(dy) && par.get(dy).k === 'in'));
            if (window.rwPut) rwPut();                                            // 🍂 창으로 들어와 놓인 잎 (js/roomwin.js)
            if (window.rdRef) rdRef();                                            // 🪞 반사 (js/roomdark.js)
        }
        function deskLayer(d) {                                                   // 🛠 고른 소품 ⬆ 앞으로 · ⬇ 뒤로 · ↺ 자동
            const el = DK.sel, it = el && DK.items.find(x => x.u === el.dataset.u); if (!it) return;
            if (!d) delete it.lz; else { it.lz = (it.lz || 0) + d; dkLayers(); const got = (DK.lzDone && DK.lzDone.get(el)) || 0; if (got !== it.lz) it.lz = got; if (!it.lz) delete it.lz; }   // 더 갈 데가 없으면 그대로
            dkLayers(); deskTipPaint();
        }
        window.deskLayer = deskLayer;
        function deskItemHtml(it, p) {
            const st = `left:${p.x}px;top:${p.y}px;width:${it.w}px;height:${it.h}px`, cls = 'desk-item' + (it.wall ? ' wall' : '') + (it.flat ? ' flat' : '') + (p.fl && dkFlipOk(it) ? ' dk-fl' : '');   // ↔ 좌우 바꾼 소품 (그림만 · 바늘은 그대로)
            let over = '';
            if (it.clock && it.hands && (it.can || []).includes('clock')) {          // 🕰 바늘 = 상품 바늘.svg (도련 12-10 · 12시를 보는 .hr 시침 · .mn 분침 · .sc 초침 · 가운데 0,0) → 지금 시각으로 돌려요 (deskTick)
                const c = it.clock, d = c.r * 2, hh = d * it.w / it.h;
                over = `<span class="dk-hands" data-src="${htmlEsc(it.hands)}" aria-hidden="true" style="left:${c.cx}%;top:${c.cy}%;width:${d}%;height:${hh}%"></span>`;
            }
            const lt = it.lcdText;                                                   // 🔢 숫자 화면 글씨 = 상품 소품.lcdText { font, size, color, glow } (도련 12-10)
            if (it.lcd && lt && lt.color && +lt.size > 0) { const [l, t, r, b] = it.lcd; over = `<span class="dk-lcd" style="left:${l}%;top:${t}%;width:${r - l}%;height:${b - t}%"><b style="font-family:${htmlEsc(String(lt.font || 'Jua'))}, sans-serif;font-size:${+lt.size}px;color:${htmlEsc(String(lt.color))};text-shadow:${lt.glow ? '0 0 6px ' + htmlEsc(String(lt.glow)) : 'none'}"></b></span>`; }
            if ((it.can || []).includes('pad')) { const [l, t, r, b] = Array.isArray(it.scr) && it.scr.length === 4 ? it.scr : [3.8, 4.7, 96.3, 75.7]; over += `<span class="dk-pad" style="left:${l}%;top:${t}%;width:${r - l}%;height:${b - t}%;--pi:${(it.w * (r - l) / 1000).toFixed(1)}px"><b></b>${(p.app || []).length ? `<span>${p.app.map(k => `<i class="a-${htmlEsc(k)}">${window.tbIcon ? tbIcon(k) : ''}</i>`).join('')}</span>` : ''}</span>`; }   // 💻 컴퓨터 홈 화면 (작게 · 시계 · 설치한 앱 · js/tablet.js)
            return `<div class="${cls}" data-id="${it.id}" data-u="${p.u || it.id}" role="img" aria-label="${it.name}" style="${st}"><img src="${htmlEsc((p.u && DK.art[p.u]) || it.src)}" alt="" draggable="false" crossorigin="anonymous">${over}</div>`;
        }
        /* 🕰 ⏰ 시계는 지금 시각 (1초마다 · 책상이 보일 때만) */
        function deskTick() {
            if (UI.menu()) return;
            const n = new Date(), h = n.getHours(), m = n.getMinutes(), sec = n.getSeconds();
            document.querySelectorAll('#deskStage .dk-hands').forEach(sp => {
                if (sp.dataset.art !== sp.dataset.src) { if (!sp.dataset.ld) { sp.dataset.ld = 1; artInto(sp, sp.dataset.src).then(() => { delete sp.dataset.ld; }); } return; }   // 🎨 바늘 그림을 받은 뒤
                const set = (c, a) => sp.querySelectorAll('.' + c).forEach(e => e.setAttribute('transform', `rotate(${a})`));
                set('hr', (h % 12) * 30 + m * .5); set('mn', m * 6 + sec * .1); set('sc', sec * 6);
            });
            document.querySelectorAll('#deskStage .dk-pad > b').forEach(b => { b.textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); });   // 💻 컴퓨터 시계
            document.querySelectorAll('#deskStage .dk-lcd b').forEach(b => { b.innerHTML = `${h % 12 || 12}<i${sec % 2 ? ' class="off"' : ''}>:</i>${String(m).padStart(2, '0')}<small>${h < 12 ? 'AM' : 'PM'}</small>`; });   // 12시간 (21시 → 9 PM · 도련 10-26)
        }
        setInterval(deskTick, 1000);

        /* 📐 책상 크기 (도련 11-19 · 아이패드에서 양옆 소품이 잘렸어요) : 소품 = 화면 안에 다 들어오게 (contain · 좁은 화면은 조금 작게) · 방 그림 = 화면 꽉 (cover)
           소품 자리는 늘 1920×1080 그림 기준으로 저장 → PC 에서 넓게 놓으면 패드에선 좁혀 보이고 · 패드에서 놓으면 PC 에선 넓게 · 크기는 가로세로 같은 비율
           방 그림은 책상 맨 아래 끝을 화면 맨 아래에 맞춰요 (도련 12-29 '화면 밑에서부터') → 아이패드도 벽 · 책상 · 앞판 비율이 컴퓨터와 같아요 (예전 = 뒤쪽 선 기준으로 키워 앞판이 밀려나고 벽만 넓었어요)
             소품 무대는 책상 뒤쪽 선(DESK_EDGE.back)이 방 그림의 뒤쪽 선과 만나게 같이 올려요 → 책상 위 소품은 책상 위에 · 벽 소품은 벽에 (화면이 옆으로 긴 컴퓨터 창은 위가 안 잘리게 그대로)
           세운 아이패드처럼 아주 좁으면 너무 작아지지 않게 DESK_MIN 까지만 줄이고 · 나머지는 deskKeepIn 이 화면 안쪽으로 당겨 보여 줘요 */
        const DESK_MIN = .62;
        function deskFit() {
            const st = document.getElementById('deskStage'); if (!st) return;
            const W = innerWidth, H = innerHeight, cv = Math.max(W / DESK_W, H / DESK_H), s = Math.max(Math.min(W / DESK_W, H / DESK_H), cv * DESK_MIN);
            const tx = (W - DESK_W * s) / 2, ox = DESK_W / 2, oy = DESK_EDGE.back, ty = Math.max(0, H - (DESK_H - oy) * cv - oy * s);
            const x0 = -tx / s, y0 = -ty / s, x1 = (W - tx) / s, y1 = (H - ty) / s, k = cv / s;
            DK.s = s; DK.ty = ty; DK.bs = cv; st.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`; st.style.setProperty('--dk-inv', (1 / s).toFixed(3));
            st.style.setProperty('--dk-bgk', k.toFixed(4)); st.style.setProperty('--dk-bgo', `${ox}px ${oy}px`);
            deskKeepIn(x0, y0, x1, y1);
            deskTipPlace();
            if (document.documentElement.classList.contains('dk-bgon') && window.dsUnderPaint) dsUnderPaint();   // 🪵 책상판 무늬 크기 = 방 그림 배율
        }
        /* 소품이 화면 밖으로 많이 잘리면 (아주 좁은 창 · 세운 아이패드) 보이는 곳 안쪽으로 당겨 보여 줘요 · 저장한 자리(DK.base)는 그대로 · 넓어지면 제자리 */
        function deskKeepIn(x0, y0, x1, y1) {
            if (DK.drag) return;
            const M = 12, moved = [];
            document.querySelectorAll('#deskStage .desk-item').forEach(el => {
                const b = DK.base[el.dataset.u]; if (!b) return;
                let x = b.x, y = b.y; const w = parseFloat(el.style.width), h = parseFloat(el.style.height);
                {                                                                  // 📐 모든 소품 (도련 11-19 · 예전엔 기능 소품만)
                    const vis = Math.max(0, Math.min(x + w, x1) - Math.max(x, x0)) * Math.max(0, Math.min(y + h, y1) - Math.max(y, y0)) / (w * h);
                    if (vis < .98) { x = Math.max(x0 + M, Math.min(x1 - M - w, x)); y = Math.max(y0 + M, Math.min(y1 - M - h, y)); moved.push(el); }
                }
                el.style.left = x + 'px'; el.style.top = y + 'px';
            });
            DK.pull = new Set(moved);                                            // 당겨 보여 준 소품은 맨 앞 (다른 소품에 가려 못 누르지 않게 · dkLayers)
            deskZAll();
        }

        const deskStart = () => window.PROD_LIST ? PROD_LIST.then(ok => { if (ok) deskBuild(); }) : deskBuild();   // 🚪 처음 기기 = 상품 목록이 오면 (js/prod.js PROD_LIST)
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', deskStart); else deskStart();

        window.deskModeRender = deskModeRender;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['desk'] = true;
