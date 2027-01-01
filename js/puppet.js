/* 말랑달콤 다이어리 - js/puppet.js
   🎭 인형극 만들기 창 : 목록 · 장면 · 대사 · 장면 사진
   쓰는 부품 : puppet-data · puppet-play · app · keeptry · doll-body · doll-store · itemshare */

        /* =====================================================================
           화면
           ===================================================================== */
        function psBuild() {
            if (PS.built) return;
            PS.built = true;
            const w = document.createElement('div');
            w.innerHTML = `
            <div class="modal" id="puppetShow">
              <div class="modal-content ps-box">
                <div class="modal-title">🎭 인형극</div>
                <div id="psListPane">
                  <p class="ps-tip">내 인형돌이 배우가 되어 짧은 이야기를 연기해요.<br>장면마다 배경 · 자리 · 대사를 정하면 막이 열리고 공연이 시작돼요!</p>
                  <div class="ps-top-btns">
                    <button type="button" class="btn btn-primary" id="psNewBtn">➕ 새 인형극 만들기</button>
                    ${window.SHARE_ON ? '<button type="button" class="btn" id="psOpenFile" onclick="ishPick()">📂 파일 불러오기</button>' : ''}
                  </div>
                  <div class="ps-list" id="psList"></div>
                </div>
                <div id="psEdit" style="display:none">
                  <div class="ps-meta">
                    <label>제목<input type="text" id="psTitle" maxlength="20" placeholder="예) 로라의 소풍 대작전"></label>
                    <label>만든 사람<span id="psBy" class="ps-by"></span></label>
                  </div>
                  <div class="ps-stagewrap"><div class="ps-stage" id="psStage"></div></div>
                  <div class="ps-scenes" id="psScenes"></div>
                  <div class="ps-tabs" id="psTabs">
                    <button type="button" data-pst="bg">🏞 배경</button>
                    <button type="button" data-pst="cast">🧸 인형돌</button>
                    <button type="button" data-pst="lines">💬 대사</button>
                  </div>
                  <div class="ps-panel" id="psPanel"></div>
                  <div class="ps-btns">
                    <button type="button" class="btn btn-primary" id="psPlayAll">▶ 처음부터 공연 보기</button>
                    <button type="button" class="btn" id="psPlayHere">▶ 이 장면부터</button>
                    <button type="button" class="btn" id="psSave">💾 저장</button>
                    <button type="button" class="btn" id="psShot">📷 장면 사진</button>
                    <button type="button" class="btn" id="psStick">📔 일기에 붙이기</button>
                    ${window.SHARE_ON ? '<button type="button" class="btn" id="psExport" onclick="psShare()">📤 파일로 저장</button>' : ''}
                    <button type="button" class="btn" id="psBack">◀ 목록</button>
                  </div>
                </div>
                <button class="btn ps-close" type="button" onclick="closePuppetShow()">닫기</button><button class="btn" type="button" onclick="dollBack('puppetShow', closePuppetShow)">← ${TXT.dollShop}</button>
              </div>
            </div>
            <div class="ps-play" id="psPlay" hidden>
              <div class="ps-theater">
                <div class="ps-stage ps-pstage" id="psPStage"></div>
                <div class="ps-curtain l" id="psCurL"></div><div class="ps-curtain r" id="psCurR"></div><div class="ps-valance"></div>
                <div class="ps-card" id="psCard"></div>
              </div>
              <div class="ps-pbar">
                <button type="button" id="psPPrev" aria-label="이전">⏮</button>
                <button type="button" id="psPPause" aria-label="멈춤">⏸</button>
                <button type="button" id="psPNext" aria-label="다음">⏭</button>
                <button type="button" id="psPClose" aria-label="닫기">✕ 닫기</button>
              </div>
              <p class="ps-phint">화면을 톡 누르면 다음 대사로 넘어가요<span class="rot"><br>📱 가로로 돌리면 더 크게 볼 수 있어요</span></p>
            </div>`;
            while (w.firstElementChild) document.body.appendChild(w.firstElementChild);
            pzq('psNewBtn').onclick = () => psOpenEdit(null, psNew());
            pzq('psList').addEventListener('click', psListClick);
            pzq('psTitle').addEventListener('input', e => { PS.show.title = dollText(e.target.value, 20); PS.dirty = true; });
            pzq('psTabs').addEventListener('click', e => { const b = e.target.closest('[data-pst]'); if (b) { PS.tab = b.dataset.pst; psRenderStage(); psRenderPanel(); } });
            pzq('psScenes').addEventListener('click', psSceneClick);
            pzq('psPanel').addEventListener('click', psPanelClick);
            pzq('psPanel').addEventListener('input', psPanelInput);
            pzq('psPanel').addEventListener('change', psPanelInput);
            pzq('psStage').addEventListener('pointerdown', psStageDown);
            pzq('psPlayAll').onclick = () => psPlay(0);
            pzq('psPlayHere').onclick = () => psPlay(PS.sc);
            pzq('psSave').onclick = () => psSave(true);
            pzq('psShot').onclick = psShot;
            pzq('psStick').onclick = psStick;
            pzq('psBack').onclick = psBack;
            pzq('psPStage').addEventListener('click', () => psPlayStep(+1, true));
            pzq('psPPrev').onclick = () => psPlayStep(-1, true);
            pzq('psPNext').onclick = () => psPlayStep(+1, true);
            pzq('psPPause').onclick = psPlayPause;
            pzq('psPClose').onclick = psPlayEnd;
        }
        async function openPuppetShow() {
            psBuild();
            ['serviceModal'].forEach(id => { const m = pzq(id); if (m) m.style.display = 'none'; });
            openModal('puppetShow');
            psShowList();
        }
        async function closePuppetShow() {
            if (PS.show && PS.dirty && (await showMsg('고친 인형극이 저장되지 않았어요.<br>저장할까요?', true))) { if (!(await psSave(false))) return; }
            PS.show = null; PS.dirty = false;
            closeModal('puppetShow');
        }
        /* ---------- 📚 목록 ---------- */
        async function psShowList() {
            pzq('psListPane').style.display = ''; pzq('psEdit').style.display = 'none';
            PS.show = null; PS.dirty = false;
            const box = pzq('psList');
            box.innerHTML = '<div class="ps-empty">🎭 무대를 준비하는 중…</div>';
            try { PS.list = await keepTrying(psList, { alive: () => ktShown(box), onTry: n => { box.innerHTML = `<div class="ps-empty">${KT_MSG(n)}</div>`; } }); }
            catch (e) { if (!ktShown(box)) return; box.innerHTML = '<div class="ps-empty">⚠ 인형극을 불러오지 못했어요.<br>인터넷 연결을 확인해 주세요.</div>'; return; }
            if (!PS.list.length) { box.innerHTML = '<div class="ps-empty">아직 만든 인형극이 없어요.<br>➕ 새 인형극 만들기로 첫 공연을 준비해 볼까요?</div>'; return; }
            box.innerHTML = PS.list.map((e, i) => `<div class="ps-item"><span class="ps-item-ico">🎭</span><div class="ps-item-t"><b>${psEsc(e.name)}</b><small>${e.mt ? new Date(typeof e.mt === 'number' ? e.mt : Date.parse(e.mt)).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }) : ''}</small></div>` +
                `<button type="button" class="btn" data-psi="${i}" data-psa="play">▶ 보기</button><button type="button" class="btn" data-psi="${i}" data-psa="edit">✏️</button><button type="button" class="btn" data-psi="${i}" data-psa="del">🗑</button></div>`).join('');
        }
        async function psListClick(e) {
            const b = e.target.closest('[data-psa]'); if (!b) return;
            const ent = PS.list[+b.dataset.psi]; if (!ent) return;
            if (b.dataset.psa === 'del') {
                if (!(await binAsk((ent.name || '인형극') + ' 인형극'))) return;   // 🔢 번호 확인 → 바로 영구 삭제 (도련 11-29)
                try { await psDelete(ent); } catch (x) { showMsg('⚠ 지우지 못했어요.'); }
                psShowList(); return;
            }
            b.disabled = true;
            let show = null;
            try { show = await psRead(ent); } catch (x) { show = null; }
            b.disabled = false;
            if (!show) { showMsg('⚠ 인형극 파일을 읽지 못했어요.'); return; }
            if (b.dataset.psa === 'play') { PS.show = show; PS.id = ent.id; PS.mt = ent.mt; PS.nm = ent.name; PS.dirty = false; psPlay(0, true); return; }
            psOpenEdit(ent, show);
        }
        /* ---------- ✏️ 만들기 ---------- */
        function psOpenEdit(ent, show) {
            PS.show = show; PS.id = ent ? ent.id : null; PS.mt = ent ? ent.mt : null; PS.nm = ent ? ent.name : null; PS.dirty = !ent; PS.sc = 0; PS.sel = -1; PS.tab = show.scenes[0].actors.length ? 'lines' : 'cast';
            pzq('psListPane').style.display = 'none'; pzq('psEdit').style.display = '';
            pzq('psTitle').value = show.title; pzq('psBy').textContent = show.by || '🏛 주민센터에서 닉네임을 정하면 들어가요';
            psRenderEd();
        }
        const psScene = () => PS.show.scenes[PS.sc];
        function psRenderEd() { psRenderStage(); psRenderScenes(); psRenderPanel(); }
        function psBgOf(show, id) { return /^pic\d$/.test(id) ? show.pics[+id.slice(3)] : psBgUrl(id); }
        /* 무대 그리기 (만들기 · 공연 같이) : 인형은 % 자리 · 키는 무대 높이의 55% × 크기 */
        function psStageHtml(show, sc, opt) {
            opt = opt || {};
            const s = show.scenes[sc];
            let h = `<div class="ps-bg" style="background-image:url('${psBgOf(show, s.bg)}')"></div>`;
            s.actors.forEach((a, i) => {
                const c = show.cast[a.c]; if (!c) return;
                const face = opt.speak === i && opt.face ? PS_FACES[opt.face] : null;
                const d = face ? Object.assign({}, c.doll, ['eyes', 'mouth', 'brows'].reduce((o, k) => (face[k] ? Object.assign(o, { [k]: face[k] }) : o), {})) : c.doll;
                h += `<img class="ps-actor${opt.sel === i ? ' sel' : ''}${opt.speak === i ? ' speak' : ''}" data-psa="${i}" alt="${psEsc(psRole(a.c))}" draggable="false" style="left:${a.x}%;top:${a.y}%;height:${(55 * a.s).toFixed(1)}%;z-index:${Math.round(a.y * 10)};${a.f ? '--fx:-1;' : ''}" src="${dollDataUrl(d, { bg: false, crop: true, live: true, hop: opt.speak === i, pfx: 'ps' + i + (opt.tick || '') })}">`;
            });
            return h;
        }
        function psRenderStage() {
            const st = pzq('psStage'), s = psScene();
            st.innerHTML = psStageHtml(PS.show, PS.sc, { sel: PS.sel });
            if (!s.actors.length) st.insertAdjacentHTML('beforeend', '<div class="ps-hint">🧸 인형돌 탭에서 배우를 데려와 주세요</div>');
            else if (PS.tab !== 'lines') st.insertAdjacentHTML('beforeend', '<div class="ps-hint small">👆 인형돌을 끌어서 자리를 옮겨요</div>');
        }
        function psRenderScenes() {
            const n = PS.show.scenes.length;
            pzq('psScenes').innerHTML = PS.show.scenes.map((s, i) => `<button type="button" class="ps-sc${i === PS.sc ? ' on' : ''}" data-pss="${i}"><b>${i + 1}</b><span>${/^pic/.test(s.bg) ? '🖼' : (PS_BG[s.bg] ? PS_BG[s.bg].n.split(' ')[0] : '🏞')}</span><small>${s.lines.length ? '💬' + s.lines.length : ''}</small></button>`).join('') +
                `<button type="button" class="ps-sc add" data-psx="add"${n >= PS_MAX_SCENES ? ' disabled' : ''}>➕<small>장면</small></button>` +
                `<span class="ps-sc-tools"><button type="button" data-psx="copy" title="이 장면 복사"${n >= PS_MAX_SCENES ? ' disabled' : ''}>⧉</button><button type="button" data-psx="left" title="앞으로"${PS.sc ? '' : ' disabled'}>◀</button><button type="button" data-psx="right" title="뒤로"${PS.sc < n - 1 ? '' : ' disabled'}>▶</button><button type="button" data-psx="del" title="이 장면 지우기"${n > 1 ? '' : ' disabled'}>🗑</button></span>`;
        }
        async function psSceneClick(e) {
            const b = e.target.closest('[data-pss],[data-psx]'); if (!b || b.disabled) return;
            const S = PS.show.scenes;
            if (b.dataset.pss != null) { PS.sc = +b.dataset.pss; PS.sel = -1; psRenderEd(); return; }
            const x = b.dataset.psx;
            if (x === 'add') { const prev = psScene(); S.splice(PS.sc + 1, 0, { bg: prev.bg, actors: prev.actors.map(a => Object.assign({}, a)), lines: [] }); PS.sc++; }   // 새 장면 : 배경 · 배우 자리는 이어서, 대사는 새로
            else if (x === 'copy') { S.splice(PS.sc + 1, 0, JSON.parse(JSON.stringify(psScene()))); PS.sc++; }
            else if (x === 'left' || x === 'right') { const j = PS.sc + (x === 'left' ? -1 : 1); [S[PS.sc], S[j]] = [S[j], S[PS.sc]]; PS.sc = j; }
            else if (x === 'del') { if (!(await showMsg(`${PS.sc + 1}번 장면을 지울까요?`, true))) return; S.splice(PS.sc, 1); PS.sc = Math.min(PS.sc, S.length - 1); }
            PS.sel = -1; PS.dirty = true; psRenderEd();
        }
        /* 탭 : 🏞 배경 · 🧸 인형 · 💬 대사 */
        async function psRenderPanel() {
            document.querySelectorAll('#psTabs [data-pst]').forEach(b => b.classList.toggle('on', b.dataset.pst === PS.tab));
            const P = pzq('psPanel'), s = psScene();
            if (PS.tab === 'bg') {
                P.innerHTML = `<div class="ps-bgs">${Object.keys(PS_BG).map(id => `<button type="button" class="ps-bgc${s.bg === id ? ' on' : ''}" data-psbg="${id}"><i style="background-image:url('${PS.bgCache[id] || (PS.bgCache[id] = psBgUrl(id))}')"></i>${PS_BG[id].n}</button>`).join('')}` +
                    PS.show.pics.map((u, i) => u ? `<button type="button" class="ps-bgc${s.bg === 'pic' + i ? ' on' : ''}" data-psbg="pic${i}"><i style="background-image:url('${u}')"></i>🖼 내 사진 ${i + 1}</button>` : '').join('') +
                    `<button type="button" class="ps-bgc add" data-psbg="new"><i>📷</i>내 사진 넣기</button></div><input type="file" id="psPic" accept="image/*" style="display:none">`;
                pzq('psPic').onchange = psAddPic;
                return;
            }
            if (PS.tab === 'cast') {
                const a = PS.sel >= 0 ? s.actors[PS.sel] : null;
                let h = a ? `<div class="ps-actctl"><b>🎬 ${psEsc(psRole(a.c))}</b>
                    <label class="ps-role">배역 <input type="text" data-psk="role" maxlength="10" value="${psEsc(PS.show.cast[a.c].role || '')}" placeholder="예) 공주, 토끼"></label>
                    <div class="dmv-range"><small>작게</small><input type="range" data-psk="s" min="0.4" max="1.8" step="0.05" value="${a.s}"><small>크게</small></div>
                    <div class="ps-actbtns"><button type="button" class="btn" data-psk="flip">↔ 뒤집기</button><button type="button" class="btn" data-psk="front">⬆ 앞으로</button><button type="button" class="btn" data-psk="out">🗑 무대에서 빼기</button></div></div>`
                    : (s.actors.length ? '<p class="ps-note">무대의 인형돌을 누르면 크기 · 방향을 바꿀 수 있어요.</p>' : '');
                h += `<h4 class="ps-h4">내 인형돌 데려오기 <small>(장면마다 ${PS_MAX_ACT}명까지)</small></h4><div class="ps-dolls" id="psDolls"><div class="ps-empty">☁ 인형돌을 불러오는 중…</div></div>`;
                P.innerHTML = h;
                let list = [];
                try { list = await keepTrying(() => listDolls(), { alive: () => ktShown(pzq('psDolls')), onTry: n => { const d = pzq('psDolls'); if (d) d.innerHTML = `<div class="ps-empty">${KT_MSG(n)}</div>`; } }); } catch (e) { if (!pzq('psDolls')) return; pzq('psDolls').innerHTML = '<div class="ps-empty">⚠ 인형돌을 불러오지 못했어요.</div>'; return; }
                if (PS.tab !== 'cast' || !pzq('psDolls')) return;
                const inCast = PS.show.cast.map((c, i) => c ? i : -1).filter(i => i >= 0 && !list.some(e => e.id === PS.show.cast[i].src));
                pzq('psDolls').innerHTML = (list.length || inCast.length) ?
                    list.map((e, i) => `<button type="button" class="ps-doll" data-psd="${i}"><img alt="" src="${dollDataUrl(e.doll, { bg: false, crop: true, pfx: 'pd' + i })}"><small>${psEsc(dollWhen(e.doll, e.time))}</small></button>`).join('') +
                    inCast.map(ci => `<button type="button" class="ps-doll" data-psc="${ci}"><img alt="" src="${dollDataUrl(PS.show.cast[ci].doll, { bg: false, crop: true, pfx: 'pc' + ci })}"><small>${psEsc(psRole(ci))} 🎭</small></button>`).join('')
                    : ('<div class="ps-empty">아직 만든 인형돌이 없어요.<br>먼저 👧 ' + TXT.dollShop + '에서 배우를 만들어 주세요!</div>');
                PS.dollList = list;
                return;
            }
            /* 💬 대사 */
            const who = (w) => `<select data-psl="w">${s.actors.map((a, i) => `<option value="${i}"${w === i ? ' selected' : ''}>${psEsc(psRole(a.c))}</option>`).join('')}<option value="-1"${w === -1 ? ' selected' : ''}>📢 해설</option></select>`;
            const face = (e, dis) => `<select data-psl="e"${dis ? ' disabled' : ''}>${Object.keys(PS_FACES).map(k => `<option value="${k}"${e === k ? ' selected' : ''}>${PS_FACES[k].n}</option>`).join('')}</select>`;
            P.innerHTML = (s.lines.length ? `<div class="ps-lines">${s.lines.map((l, i) => `<div class="ps-ln" data-psli="${i}"><span class="ps-ln-n">${i + 1}</span><div class="ps-ln-m"><div class="ps-ln-sel">${who(l.w)}${face(l.e, l.w < 0)}</div><input type="text" data-psl="t" maxlength="${PS_MAX_TEXT}" value="${psEsc(l.t)}" placeholder="${l.w < 0 ? '해설 : 어느 맑은 날…' : '대사를 써 주세요'}"></div><div class="ps-ln-b"><button type="button" data-psl="up"${i ? '' : ' disabled'}>▲</button><button type="button" data-psl="x">✕</button></div></div>`).join('')}</div>` : '<p class="ps-note">아직 대사가 없어요. 대사가 없는 장면은 공연에서 잠깐 보여 주고 넘어가요.</p>') +
                `<button type="button" class="btn ps-addln" data-psl="add"${s.lines.length >= PS_MAX_LINES ? ' disabled' : ''}>➕ 대사 더하기</button>` +
                (s.actors.length ? '' : '<p class="ps-note">🧸 인형돌을 먼저 무대에 세우면 누가 말할지 고를 수 있어요. (지금은 📢 해설만)</p>');
        }
        async function psPanelClick(e) {
            const s = psScene();
            const bg = e.target.closest('[data-psbg]');
            if (bg) { if (bg.dataset.psbg === 'new') { pzq('psPic').click(); return; } s.bg = bg.dataset.psbg; PS.dirty = true; psRenderStage(); psRenderScenes(); psRenderPanel(); return; }
            const dl = e.target.closest('[data-psd],[data-psc]');
            if (dl) {
                if (s.actors.length >= PS_MAX_ACT) { showMsg(`한 장면에는 ${PS_MAX_ACT}명까지 설 수 있어요.`); return; }
                let ci;
                if (dl.dataset.psc != null) ci = +dl.dataset.psc;
                else {
                    const ent = PS.dollList[+dl.dataset.psd]; if (!ent) return;
                    ci = PS.show.cast.findIndex(c => c && c.src === ent.id);
                    if (ci < 0) {
                        if (PS.show.cast.filter(Boolean).length >= PS_MAX_CAST) { showMsg(`인형극 하나에 배우는 ${PS_MAX_CAST}명까지예요.`); return; }
                        PS.show.cast.push({ doll: dollClone(ent.doll), src: ent.id }); ci = PS.show.cast.length - 1;
                    }
                }
                const n = s.actors.length, xs = [50, 30, 70, 15, 85];
                s.actors.push({ c: ci, x: xs[n] || 50, y: 94, s: 1, f: xs[n] > 50 });
                PS.sel = s.actors.length - 1; PS.dirty = true; psRenderStage(); psRenderPanel(); return;
            }
            const k = e.target.closest('[data-psk]');
            if (k && k.dataset.psk === 'role') return;   // 🎭 배역 칸 = 적는 중 (다시 그리지 않아요)
            if (k && PS.sel >= 0) {
                const a = s.actors[PS.sel]; if (!a) return;
                if (k.dataset.psk === 'flip') a.f = !a.f;
                else if (k.dataset.psk === 'front') a.y = Math.min(100, Math.max(...s.actors.map(x => x.y)) + 0.5);
                else if (k.dataset.psk === 'out') {
                    s.actors.splice(PS.sel, 1);
                    s.lines.forEach(l => { if (l.w === PS.sel) l.w = -1; else if (l.w > PS.sel) l.w--; });   // 뺀 인형의 대사는 해설로
                    PS.sel = -1;
                } else return;
                PS.dirty = true; psRenderStage(); psRenderPanel(); return;
            }
            const l = e.target.closest('[data-psl]'); if (!l || l.tagName === 'SELECT' || l.tagName === 'INPUT') return;
            if (l.dataset.psl === 'add') {
                const last = s.lines[s.lines.length - 1];
                s.lines.push({ w: s.actors.length ? (last && last.w >= 0 ? (last.w + 1) % s.actors.length : 0) : -1, e: '', t: '' });
                PS.dirty = true; psRenderPanel(); psRenderScenes();
                setTimeout(() => { const ins = pzq('psPanel').querySelectorAll('[data-psl="t"]'); if (ins.length) ins[ins.length - 1].focus(); }, 30);
                return;
            }
            const row = l.closest('[data-psli]'); if (!row) return;
            const i = +row.dataset.psli;
            if (l.dataset.psl === 'x') s.lines.splice(i, 1);
            else if (l.dataset.psl === 'up' && i > 0) [s.lines[i - 1], s.lines[i]] = [s.lines[i], s.lines[i - 1]];
            PS.dirty = true; psRenderPanel(); psRenderScenes();
        }
        function psPanelInput(e) {
            const s = psScene();
            const ro = e.target.closest('[data-psk="role"]');                     // 🎭 배역 (도련 12-11)
            if (ro && PS.sel >= 0 && s.actors[PS.sel]) { const c = PS.show.cast[s.actors[PS.sel].c]; if (c) { const v = dollText(ro.value, 10); if (v) c.role = v; else delete c.role; PS.dirty = true; const b = ro.closest('.ps-actctl').querySelector('b'); if (b) b.textContent = '🎬 ' + psRole(s.actors[PS.sel].c); } return; }
            const k = e.target.closest('[data-psk="s"]');
            if (k && PS.sel >= 0 && s.actors[PS.sel]) {
                s.actors[PS.sel].s = parseFloat(k.value); PS.dirty = true;
                const img = pzq('psStage').querySelector(`[data-psa="${PS.sel}"]`); if (img) img.style.height = (55 * s.actors[PS.sel].s).toFixed(1) + '%';
                return;
            }
            const l = e.target.closest('[data-psl]'), row = e.target.closest('[data-psli]'); if (!l || !row) return;
            const ln = s.lines[+row.dataset.psli]; if (!ln) return;
            if (l.dataset.psl === 't') { ln.t = String(l.value).slice(0, PS_MAX_TEXT); PS.dirty = true; return; }
            if (e.type !== 'change') return;
            if (l.dataset.psl === 'w') { ln.w = parseInt(l.value, 10); if (ln.w < 0) ln.e = ''; psRenderPanel(); }
            if (l.dataset.psl === 'e') ln.e = l.value;
            PS.dirty = true;
        }
        /* 👆 무대에서 인형 고르기 · 끌어서 옮기기 */
        function psStageDown(e) {
            const img = e.target.closest('.ps-actor'), s = psScene();
            if (!img) { if (PS.sel >= 0) { PS.sel = -1; psRenderStage(); if (PS.tab === 'cast') psRenderPanel(); } return; }
            e.preventDefault();
            const i = +img.dataset.psa, a = s.actors[i]; if (!a) return;
            if (PS.sel !== i) { PS.sel = i; pzq('psStage').querySelectorAll('.ps-actor').forEach(x => x.classList.toggle('sel', +x.dataset.psa === i)); if (PS.tab !== 'lines') { PS.tab = 'cast'; psRenderPanel(); } }
            const st = pzq('psStage').getBoundingClientRect(), sx = e.clientX, sy = e.clientY, ax = a.x, ay = a.y;
            try { img.setPointerCapture(e.pointerId); } catch (x) {}
            const move = ev => {
                a.x = Math.round(Math.max(4, Math.min(96, ax + (ev.clientX - sx) / st.width * 100)) * 10) / 10;
                a.y = Math.round(Math.max(35, Math.min(100, ay + (ev.clientY - sy) / st.height * 100)) * 10) / 10;
                img.style.left = a.x + '%'; img.style.top = a.y + '%'; img.style.zIndex = Math.round(a.y * 10);
                PS.dirty = true;
            };
            const up = () => { img.removeEventListener('pointermove', move); img.removeEventListener('pointerup', up); img.removeEventListener('pointercancel', up); };
            img.addEventListener('pointermove', move); img.addEventListener('pointerup', up); img.addEventListener('pointercancel', up);
        }
        /* 📷 내 사진 배경 (긴 변 1280px JPG) */
        async function psAddPic(e) {
            const f = e.target.files && e.target.files[0]; e.target.value = '';
            if (!f) return;
            if (PS.show.pics.filter(Boolean).length >= PS_MAX_PICS) { showMsg(`내 사진 배경은 ${PS_MAX_PICS}장까지 넣을 수 있어요.`); return; }
            const url = URL.createObjectURL(f);
            try {
                const im = await loadImgP(url);
                const k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight));
                const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
                c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
                PS.show.pics.push(c.toDataURL('image/jpeg', .82));
                psScene().bg = 'pic' + (PS.show.pics.length - 1); PS.dirty = true; psRenderEd();
            } catch (x) { showMsg('⚠ 사진을 열지 못했어요.'); }
            finally { URL.revokeObjectURL(url); }
        }
        /* ---------- 💾 저장 · 📤 파일 · 📂 불러오기 ---------- */
        async function psSave(msg) {
            if (PS.saving || !PS.show) return false;
            if (!PS.show.title) {
                const t = await psAskTitle(); if (!t) return false;
                PS.show.title = t; pzq('psTitle').value = t;
            }
            PS.saving = true;
            try {
                if (!(await psSaveStore())) return false;
                PS.dirty = false;
                if (msg) showMsg(`💾 '${psEsc(PS.show.title)}' 인형극을 저장했어요!${psDrive() ? `<br><span style="font-size:12px;color:#777;">${PS_FOLDER().join(' / ')} 폴더에 있어요</span>` : '<br><span style="font-size:12px;color:#777;">로그인하지 않아서 이 기기에만 저장했어요.</span>'}`);
                return true;
            } catch (e) { console.error('인형극 저장 오류:', e); showMsg('⚠ 저장하지 못했어요.<br>인터넷 연결을 확인한 뒤 다시 저장해 주세요.'); return false; }
            finally { PS.saving = false; }
        }
        function psAskTitle() {
            return typeof shxAsk === 'function'
                ? shxAsk('🎭 인형극 제목', '', '', true).then(a => a && dollText(a.name, 20))
                : Promise.resolve(prompt('인형극 제목을 정해 주세요') || '').then(t => dollText(t, 20));
        }
        const psShare = () => { if (PS.show) ishSavePlay(psPack(PS.show), psName(PS.show)); };   // 📤 공유 파일 (js/itemshare.js)
        async function psBack() {
            if (PS.dirty && (await showMsg('고친 인형극이 저장되지 않았어요.<br>저장할까요?', true))) { if (!(await psSave(false))) return; }
            psShowList();
        }
        /* ---------- 📷 장면 사진 (1600 × 1000 PNG) ---------- */
        async function psScenePng(show, sc, lineIdx) {
            const W = 1600, H = 1000, c = document.createElement('canvas'); c.width = W; c.height = H;
            const x = c.getContext('2d'), s = show.scenes[sc];
            const bg = await loadImgP(psBgOf(show, s.bg));
            const k = Math.max(W / bg.naturalWidth, H / bg.naturalHeight);
            x.drawImage(bg, (W - bg.naturalWidth * k) / 2, (H - bg.naturalHeight * k) / 2, bg.naturalWidth * k, bg.naturalHeight * k);
            const order = s.actors.map((a, i) => i).sort((p, q) => s.actors[p].y - s.actors[q].y);
            for (const i of order) {
                const a = s.actors[i], cast = show.cast[a.c]; if (!cast) continue;
                const im = await loadImgP(dollDataUrl(cast.doll, { bg: false, crop: true, pfx: 'pp' + i }));
                const h = H * .55 * a.s, w = h * im.naturalWidth / im.naturalHeight, cx = W * a.x / 100, by = H * a.y / 100;
                x.save(); x.translate(cx, 0); if (a.f) x.scale(-1, 1); x.drawImage(im, -w / 2, by - h, w, h); x.restore();
            }
            const ln = lineIdx != null ? s.lines[lineIdx] : null;
            if (ln) {
                x.font = 'bold 44px "Jua", "Gaegu", sans-serif'; x.textBaseline = 'top';
                const words = ln.t.split(''), lines = []; let cur = '';
                words.forEach(ch => { if (x.measureText(cur + ch).width > 620) { lines.push(cur); cur = ch; } else cur += ch; });
                if (cur) lines.push(cur);
                const bw = Math.max(...lines.map(t => x.measureText(t).width)) + 70, bh = lines.length * 56 + 50;
                let bx, byy;
                if (ln.w >= 0 && s.actors[ln.w]) { const a = s.actors[ln.w]; bx = Math.max(20, Math.min(W - bw - 20, W * a.x / 100 - bw / 2)); byy = Math.max(20, H * a.y / 100 - H * .55 * a.s - bh - 30); }
                else { bx = (W - bw) / 2; byy = H - bh - 40; }
                x.fillStyle = ln.w < 0 ? 'rgba(60,40,60,.82)' : '#fff'; x.strokeStyle = '#ff8fae'; x.lineWidth = 6;
                x.beginPath(); x.roundRect(bx, byy, bw, bh, 30); x.fill(); if (ln.w >= 0) x.stroke();
                if (ln.w >= 0 && s.actors[ln.w]) {                              // 말꼬리
                    const tx = Math.max(bx + 40, Math.min(bx + bw - 40, W * s.actors[ln.w].x / 100));
                    x.beginPath(); x.moveTo(tx - 18, byy + bh - 3); x.lineTo(tx, byy + bh + 26); x.lineTo(tx + 18, byy + bh - 3); x.closePath(); x.fill();
                    x.beginPath(); x.moveTo(tx - 18, byy + bh); x.lineTo(tx, byy + bh + 26); x.lineTo(tx + 18, byy + bh); x.stroke();
                }
                x.fillStyle = ln.w < 0 ? '#fff' : '#5a3d4a';
                lines.forEach((t, j) => x.fillText(t, bx + 35, byy + 25 + j * 56));
            }
            return c;
        }
        async function psShot() {
            try { const c = await gaugeDo('📷 장면 사진을 만들고 있어요', '', () => psScenePng(PS.show, PS.sc, psScene().lines.length ? 0 : null)); c.toBlob(b => { if (b) downloadBlob(b, `${psName(PS.show)}_${PS.sc + 1}장면.png`); }, 'image/png'); }   // ⏳ 가운데 게이지 (js/util.js)
            catch (e) { console.warn(e); showMsg('⚠ 사진을 만들지 못했어요.'); }
        }
        async function psStick() {
            if (!isCoverOpen) { showMsg('먼저 다이어리를 열어 주세요!<br><span style="font-size:12px;color:#777;">표지를 넘긴 뒤 다시 붙여 주세요.</span>'); return; }
            try {
                const c = await psScenePng(PS.show, PS.sc, psScene().lines.length ? 0 : null);
                if (window.pgOtherSay && pgOtherSay()) return;                     // ✋ 다른 페이지를 꾸미던 중 = 붙이기 전에 물어요 (js/pagedone.js · 도련 12-18)
                const el = createElementFromData({ type: 'image', content: c.toDataURL('image/jpeg', .88), width: '240px', posX: 50 + (window.dyVisX ? dyVisX() : 0), posY: 60, scale: 1, rotation: 0, zIndex: zIndexCounter }, true);
                document.getElementById('canvasArea').appendChild(el);
                selectElement(el); saveData(false);
                showMsg('📔 장면 사진을 일기에 붙였어요!');
            } catch (e) { console.warn(e); showMsg('⚠ 일기에 붙이지 못했어요.'); }
        }

        window.openPuppetShow = openPuppetShow; window.psShare = psShare;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['puppet'] = true;
