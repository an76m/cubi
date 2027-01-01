/* 말랑달콤 다이어리 - js/char-room.js
   🖥 캐릭터 만들기 창 : 그림 열기 · 칠하기 · 조각 편집 · 내보내기
   쓰는 부품 : char-parts · char-move · app · doll-panel · pagesave · settings · dyview */

        /* =====================================================================
           🪄 캐릭터 움직이기 창
           ===================================================================== */
        const CMV = { built: false, pl: null, pad: null, tool: 'sway', brush: 7, show: true, undo: [], painting: false, last: null, dirty: false, mode: 'paint', pp: null, ppDirty: false };
        function cmvBuild() {
            if (CMV.built) return;
            CMV.built = true;
            const wrap = document.createElement('div');
            wrap.innerHTML = `
            <div class="modal" id="charMove">
              <div class="modal-content cmv-box">
                <div class="modal-title">🪄 캐릭터 움직이기</div>
                <div class="dmv-tabs" id="cmvModes">
                  <button type="button" class="dmv-tab" data-cmvmode="paint">🖌 칠해서 움직이기</button>
                  <button type="button" class="dmv-tab" data-cmvmode="parts">🧩 조각으로 입체</button>
                </div>
                <div id="cmvPaint">
                <div id="cmvStart">
                  <p class="cmv-tip">내 기기에 있는 캐릭터 그림을 불러와요.<br>배경이 투명한 <b>PNG</b>가 가장 예뻐요. 그림은 서버에 올라가지 않아요.</p>
                  <button class="btn btn-primary" type="button" id="cmvLoad" style="width:100%;justify-content:center;">📂 캐릭터 그림 불러오기</button>
                </div>
                <input type="file" id="cmvFile" accept="image/*" style="display:none">
                <div id="cmvEdit" style="display:none">
                  <div class="cmv-main">
                    <div class="cmv-stage" id="cmvStage"><canvas id="cmvView"></canvas><canvas id="cmvOv"></canvas></div>
                    <div class="cmv-ctl">
                      <div class="cmv-grp"><h4>붓</h4><div class="cmv-chips" id="cmvTools"></div><p class="cmv-note" id="cmvNote"></p></div>
                      <div class="cmv-grp"><h4>붓 크기</h4><div class="cmv-range"><small>작게</small><input type="range" id="cmvBrush" min="3" max="20" step="1"><small>크게</small></div></div>
                      <div class="cmv-grp"><h4>온몸 움직임</h4><div class="cmv-chips"><label class="cmv-chip"><input type="checkbox" id="cmvBr"> 🌬 숨쉬기</label><label class="cmv-chip"><input type="checkbox" id="cmvBo"> 🐰 통통</label></div></div>
                      <div class="cmv-grp"><h4>속도</h4><div class="cmv-range"><small>느리게</small><input type="range" id="cmvSp" min="0.5" max="2" step="0.1"><small>빠르게</small></div></div>
                      <div class="cmv-grp"><h4>세기</h4><div class="cmv-range"><small>살짝</small><input type="range" id="cmvAm" min="0.4" max="1.8" step="0.1"><small>크게</small></div></div>
                      <div class="cmv-grp cmv-row"><label class="cmv-chip"><input type="checkbox" id="cmvShow"> 🎨 칠한 곳 보이기</label><button type="button" class="cmv-chip" id="cmvUndo">↩ 되돌리기</button><button type="button" class="cmv-chip" id="cmvClear">🧹 모두 지우기</button></div>
                    </div>
                  </div>
                  <div class="cmv-btns">
                    <button class="btn btn-primary" type="button" id="cmvAttach">📔 일기에 붙이기</button>
                    <button class="btn" type="button" id="cmvPng">📷 지금 모습 저장</button>
                    <button class="btn" type="button" id="cmvOther">📂 다른 그림</button>
                  </div>
                </div>
                </div>
                <div id="cpPane" style="display:none">
                  <div id="cpStart">
                    <p class="cmv-tip">얼굴 · 눈 · 눈동자 · 입 · 앞머리 · 뒷머리 · 몸을 <b>따로 그린 투명 PNG 여러 장</b>을 한꺼번에 골라 주세요.<br>모두 <b>같은 크기 · 같은 위치</b>로 저장한 그림이어야 해요 (그림 앱의 레이어를 한 장씩 내보내기).</p>
                    <button class="btn btn-primary" type="button" id="cpLoad" style="width:100%;justify-content:center;">📂 조각 그림 여러 장 불러오기</button>
                    <button class="btn" type="button" id="cpSample" style="width:100%;justify-content:center;margin-top:8px;">🧸 연습용 캐릭터로 해 보기</button>
                    <p class="cmv-note">파일 이름에 '눈 · 눈동자 · 입 · 앞머리 · 뒷머리 · 얼굴 · 몸'(또는 eye · pupil · mouth · hair_front · hair_back · face · body)이 들어 있으면 역할을 알아서 맞춰요.</p>
                  </div>
                  <input type="file" id="cpFile" accept="image/png,image/webp,image/*" multiple style="display:none">
                  <div id="cpEdit" style="display:none">
                    <div class="cmv-main">
                      <div class="cp-stagewrap"><div class="cmv-stage cp-stage" id="cpStage"><canvas id="cpView"></canvas></div></div>
                      <div class="cmv-ctl">
                        <p class="cmv-note cp-how">👆 그림을 만지면 그쪽을 쳐다보고 콩 뛰어요.</p>
                        <div class="cmv-grp"><h4>자동 움직임</h4><div class="cmv-chips" id="cpFlags"></div></div>
                        <div class="cmv-grp"><h4>속도</h4><div class="cmv-range"><small>느리게</small><input type="range" id="cpSp" min="0.5" max="2" step="0.1"><small>빠르게</small></div></div>
                        <div class="cmv-grp"><h4>세기</h4><div class="cmv-range"><small>살짝</small><input type="range" id="cpAm" min="0.4" max="1.8" step="0.1"><small>크게</small></div></div>
                        <div class="cmv-grp"><h4>🎚 직접 움직여 보기 <small id="cpManNote"></small></h4><div id="cpParams"></div>
                          <button type="button" class="cmv-chip" id="cpAuto" style="margin-top:4px">▶ 다시 자동으로</button></div>
                        <div class="cmv-grp"><h4>🧩 조각 <small id="cpCount"></small></h4>
                          <p class="cmv-note" style="margin:0 0 6px">위에 있을수록 앞에 그려져요. 역할을 맞게 골라 주고, 깊이로 입체감을 맞춰요 (＋ 앞으로 · − 뒤로).</p>
                          <div id="cpParts"></div></div>
                      </div>
                    </div>
                    <div class="cmv-btns">
                      <button class="btn btn-primary" type="button" id="cpAttach">📔 일기에 붙이기</button>
                      <button class="btn" type="button" id="cpPng">📷 지금 모습 저장</button>
                      <button class="btn" type="button" id="cpOther">📂 다른 조각들</button>
                    </div>
                  </div>
                </div>
                <button class="btn cmv-close" type="button" onclick="closeCharMove()">닫기</button><button class="btn" type="button" onclick="dollBack('charMove', closeCharMove)">← ${TXT.dollShop}</button>
              </div>
            </div>`;
            document.body.appendChild(wrap.firstElementChild);
            const $ = id => document.getElementById(id);
            $('cmvTools').innerHTML = CMV_TOOLS.map(([id, l]) => `<button type="button" class="cmv-chip" data-cmvt="${id}">${l}</button>`).join('');
            $('cmvTools').addEventListener('click', e => { const b = e.target.closest('[data-cmvt]'); if (b) cmvTool(b.dataset.cmvt); });
            $('cmvLoad').onclick = $('cmvOther').onclick = () => $('cmvFile').click();
            $('cmvFile').onchange = e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) cmvOpenFile(f); };
            $('cmvBrush').oninput = e => { CMV.brush = +e.target.value; };
            $('cmvBr').onchange = e => { if (CMV.pl) CMV.pl.br = e.target.checked; };
            $('cmvBo').onchange = e => { if (CMV.pl) CMV.pl.bo = e.target.checked; };
            $('cmvSp').oninput = e => { if (CMV.pl) CMV.pl.sp = +e.target.value; };
            $('cmvAm').oninput = e => { if (CMV.pl) CMV.pl.am = +e.target.value; };
            $('cmvShow').onchange = e => { CMV.show = e.target.checked; cmvOverlay(); };
            $('cmvUndo').onclick = cmvUndo;
            $('cmvClear').onclick = () => { if (!CMV.pl) return; cmvSnap(); CMV.pl.mask.fill(0); cmvMaskChanged(); };
            $('cmvAttach').onclick = cmvAttach;
            $('cmvPng').onclick = cmvSavePng;
            /* 🧩 조각으로 입체 */
            $('cmvModes').addEventListener('click', e => { const b = e.target.closest('[data-cmvmode]'); if (b) cmvMode(b.dataset.cmvmode); });
            $('cpLoad').onclick = $('cpOther').onclick = () => $('cpFile').click();
            $('cpFile').onchange = e => { const fs = [...(e.target.files || [])]; e.target.value = ''; if (fs.length) cpOpenFiles(fs); };
            $('cpSample').onclick = () => cpStart(cpSampleSrcs());
            $('cpFlags').innerHTML = CP_FLAGS.map(([id, bit, l]) => `<label class="cmv-chip"><input type="checkbox" data-cpf="${bit}"> ${l}</label>`).join('');
            $('cpFlags').addEventListener('change', e => { const c = e.target.closest('[data-cpf]'); if (!c || !CMV.pp) return; CMV.pp.f = c.checked ? CMV.pp.f | +c.dataset.cpf : CMV.pp.f & ~+c.dataset.cpf; CMV.ppDirty = true; });
            $('cpSp').oninput = e => { if (CMV.pp) { CMV.pp.sp = +e.target.value; CMV.ppDirty = true; } };
            $('cpAm').oninput = e => { if (CMV.pp) { CMV.pp.am = +e.target.value; CMV.ppDirty = true; } };
            $('cpParams').innerHTML = CP_PARAMS.map(([id, l, lo, hi]) => `<div class="dmv-sl"><label>${l}</label><input type="range" data-cpp="${id}" min="${lo}" max="${hi}" step="0.01"><output data-cpo="${id}"></output></div>`).join('');
            $('cpParams').addEventListener('input', e => {
                const r = e.target.closest('[data-cpp]'); if (!r || !CMV.pp) return;
                if (!CMV.pp.man) CMV.pp.man = Object.fromEntries(CP_PARAMS.map(([id, , , , df]) => [id, df]));
                CMV.pp.man[r.dataset.cpp] = parseFloat(r.value); cpSyncParams();
            });
            $('cpAuto').onclick = () => { if (CMV.pp) { CMV.pp.man = null; cpSyncParams(); } };
            $('cpParts').addEventListener('click', cpPartClick);
            $('cpParts').addEventListener('change', cpPartInput);
            $('cpParts').addEventListener('input', cpPartInput);
            $('cpAttach').onclick = cpAttach;
            $('cpPng').onclick = () => { const v = $('cpView'); if (CMV.pp && v) v.toBlob(b => { if (b) downloadBlob(b, `캐릭터_${dollStamp()}.png`); }, 'image/png'); };
            const cpv = $('cpView');
            cpv.addEventListener('pointerdown', e => { if (!CMV.pp) return; const p = cpPt(e); cpLookAt(CMV.pp, p[0], p[1]); CMV.pp.pokeAt = performance.now(); });
            cpv.addEventListener('pointermove', e => { if (!CMV.pp || (e.pointerType !== 'mouse' && !e.buttons)) return; const p = cpPt(e); cpLookAt(CMV.pp, p[0], p[1]); });
            const ov = $('cmvOv');
            ov.addEventListener('pointerdown', cmvDown); ov.addEventListener('pointermove', cmvMove);
            ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => ov.addEventListener(n, cmvUp));
        }
        function openCharMove() {
            cmvBuild();
            ['serviceModal'].forEach(id => { const m = document.getElementById(id); if (m) m.style.display = 'none'; });
            if (!cmvGL()) { showMsg('⚠ 이 기기(브라우저)에서는 움직이는 그림을 쓸 수 없어요.<br><span style="font-size:12px;color:#777;">크롬 · 사파리 같은 최신 브라우저에서 열어 주세요.</span>'); return; }
            openModal('charMove');
            if (!CMV.pl) { document.getElementById('cmvStart').style.display = ''; document.getElementById('cmvEdit').style.display = 'none'; }
            if (!CMV.pp) { document.getElementById('cpStart').style.display = ''; document.getElementById('cpEdit').style.display = 'none'; }
            cmvMode(CMV.mode);
        }
        function cmvMode(m) {
            CMV.mode = m;
            document.querySelectorAll('#cmvModes [data-cmvmode]').forEach(b => b.classList.toggle('on', b.dataset.cmvmode === m));
            document.getElementById('cmvPaint').style.display = m === 'paint' ? '' : 'none';
            document.getElementById('cpPane').style.display = m === 'parts' ? '' : 'none';
            glrKick();
        }
        async function closeCharMove() {
            if (((CMV.pl && CMV.dirty) || (CMV.pp && CMV.ppDirty)) && !(await showMsg('만들어 둔 움직임이 사라져요.<br>그래도 닫을까요?<br><span style="font-size:12px;color:#777;">📔 일기에 붙이면 움직임이 그대로 저장돼요.</span>', true))) return;
            if (CMV.pl) cmvFree(CMV.pl);
            if (CMV.pp) cmvFree(CMV.pp);
            CMV.pl = null; CMV.pad = null; CMV.undo = []; CMV.dirty = false; CMV.pp = null; CMV.ppDirty = false;
            closeModal('charMove');
        }
        /* ---------- 그림 불러오기 : 투명한 가장자리는 잘라내고, 휘어도 안 잘리게 여백을 둘러요 ---------- */
        async function cmvOpenFile(file) {
            if (!/^image\//.test(file.type)) { showMsg('이미지 파일(PNG · JPG)을 골라 주세요.'); return; }
            let im;
            const url = URL.createObjectURL(file);
            try { im = await loadImgP(url); } catch (e) { URL.revokeObjectURL(url); showMsg('⚠ 그림을 열지 못했어요.<br>다른 파일로 해 주세요.'); return; }
            URL.revokeObjectURL(url);
            const nw = im.naturalWidth || 512, nh = im.naturalHeight || 512;
            const k = Math.min(1, CMV_MAX / Math.max(nw, nh));
            let cw = Math.max(1, Math.round(nw * k)), ch = Math.max(1, Math.round(nh * k));
            const t = document.createElement('canvas'); t.width = cw; t.height = ch;
            const tx = t.getContext('2d', { willReadFrequently: true }); tx.drawImage(im, 0, 0, cw, ch);
            let bx = 0, by = 0, bw = cw, bh = ch;
            try {                                                            // 투명한 가장자리 자르기
                const d = tx.getImageData(0, 0, cw, ch).data;
                let x0 = cw, y0 = ch, x1 = -1, y1 = -1;
                for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
                if (x1 >= x0 && y1 >= y0 && (x1 - x0 + 1) * (y1 - y0 + 1) < cw * ch * .98) { bx = x0; by = y0; bw = x1 - x0 + 1; bh = y1 - y0 + 1; }
            } catch (e) {}
            const pad = Math.round(Math.max(bw, bh) * CMV_PAD);
            const W = bw + pad * 2, H = bh + pad * 2;
            const pc = document.createElement('canvas'); pc.width = W; pc.height = H;
            pc.getContext('2d').drawImage(t, bx, by, bw, bh, pad, pad, bw, bh);
            if (CMV.pl) cmvFree(CMV.pl);
            CMV.pad = pc;
            const pl = CMV.pl = cmvNew(pc, W, H, { b: 1, v: 1, a: 1 });
            pl.ctx = document.getElementById('cmvView').getContext('2d');
            const view = document.getElementById('cmvView'); view.width = W; view.height = H;
            const ov = document.getElementById('cmvOv'); ov.width = pl.mw; ov.height = pl.mh;
            document.getElementById('cmvStage').style.setProperty('--cmv-ar', (W / H).toFixed(4));
            CMV.undo = []; CMV.show = true; CMV.tool = 'sway'; CMV.dirty = false;
            document.getElementById('cmvBr').checked = true; document.getElementById('cmvBo').checked = false;
            document.getElementById('cmvSp').value = 1; document.getElementById('cmvAm').value = 1;
            document.getElementById('cmvBrush').value = CMV.brush; document.getElementById('cmvShow').checked = true;
            document.getElementById('cmvStart').style.display = 'none'; document.getElementById('cmvEdit').style.display = '';
            cmvTool('sway'); cmvOverlay();
            cmvRun(pl);
        }
        /* ---------- 칠하기 ---------- */
        function cmvTool(id) {
            CMV.tool = id;
            document.querySelectorAll('#cmvTools [data-cmvt]').forEach(b => b.classList.toggle('on', b.dataset.cmvt === id));
            document.getElementById('cmvNote').textContent = (CMV_TOOLS.find(x => x[0] === id) || [])[2] || '';
            document.getElementById('cmvOv').style.cursor = id === 'poke' ? 'pointer' : 'crosshair';
        }
        function cmvSnap() { CMV.undo.push(CMV.pl.mask.slice()); if (CMV.undo.length > 20) CMV.undo.shift(); }
        function cmvUndo() { if (!CMV.pl || !CMV.undo.length) return; CMV.pl.mask.set(CMV.undo.pop()); cmvMaskChanged(); }
        function cmvMaskChanged() { cmvScan(CMV.pl); CMV.pl.dirty = true; CMV.dirty = CMV.pl.mask.some(v => v > 0); cmvOverlay(); }
        function cmvPt(e) {
            const r = e.currentTarget.getBoundingClientRect();
            return [(e.clientX - r.left) / r.width * CMV.pl.mw, (e.clientY - r.top) / r.height * CMV.pl.mh];
        }
        function cmvStamp(x, y) {
            const pl = CMV.pl, R = CMV.brush, m = pl.mask, er = CMV.tool === 'erase', ch = CMV_CH[CMV.tool];
            for (let yy = Math.max(0, Math.floor(y - R)); yy <= Math.min(pl.mh - 1, Math.ceil(y + R)); yy++) {
                for (let xx = Math.max(0, Math.floor(x - R)); xx <= Math.min(pl.mw - 1, Math.ceil(x + R)); xx++) {
                    const dist = Math.hypot(xx + .5 - x, yy + .5 - y); if (dist > R) continue;
                    const a = Math.min(255, (1 - dist / R) * 1.8 * 255) | 0, i = (yy * pl.mw + xx) * 3;
                    for (let c = 0; c < 3; c++) {
                        if (er || c !== ch) m[i + c] = Math.max(0, m[i + c] - a);          // 한 곳에는 한 가지 움직임만
                        else m[i + c] = Math.max(m[i + c], a);
                    }
                }
            }
        }
        function cmvDown(e) {
            if (!CMV.pl) return;
            e.preventDefault();
            if (CMV.tool === 'poke') { CMV.pl.pokeAt = performance.now(); return; }
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {}
            cmvSnap();
            CMV.painting = true; CMV.last = cmvPt(e);
            cmvStamp(CMV.last[0], CMV.last[1]); cmvMaskChanged();
        }
        function cmvMove(e) {
            if (!CMV.painting || !CMV.pl) return;
            e.preventDefault();
            const p = cmvPt(e), l = CMV.last, d = Math.hypot(p[0] - l[0], p[1] - l[1]), n = Math.max(1, Math.ceil(d / Math.max(1, CMV.brush * .4)));
            for (let i = 1; i <= n; i++) cmvStamp(l[0] + (p[0] - l[0]) * i / n, l[1] + (p[1] - l[1]) * i / n);
            CMV.last = p; cmvMaskChanged();
        }
        function cmvUp() { CMV.painting = false; }
        function cmvOverlay() {                                             // 칠한 곳을 색으로 겹쳐 보여요
            const ov = document.getElementById('cmvOv'); if (!ov || !CMV.pl) return;
            const pl = CMV.pl, x = ov.getContext('2d');
            ov.width = pl.mw; ov.height = pl.mh;
            if (!CMV.show) return;
            const id = x.createImageData(pl.mw, pl.mh);
            for (let i = 0; i < pl.mw * pl.mh; i++) {
                let best = 0, bv = 0;
                for (let c = 0; c < 3; c++) if (pl.mask[i * 3 + c] > bv) { bv = pl.mask[i * 3 + c]; best = c; }
                if (bv > 12) { id.data[i * 4] = CMV_COL[best][0]; id.data[i * 4 + 1] = CMV_COL[best][1]; id.data[i * 4 + 2] = CMV_COL[best][2]; id.data[i * 4 + 3] = bv * .5; }
            }
            x.putImageData(id, 0, 0);
        }
        /* ---------- 🧩 조각 편집 ---------- */
        async function cpOpenFiles(files) {
            const imgs = files.filter(f => /^image\//.test(f.type));
            if (!imgs.length) { showMsg('이미지 파일(PNG)을 골라 주세요.'); return; }
            if (imgs.length > CP_MAX) showMsg(`조각은 ${CP_MAX}장까지 쓸 수 있어요.<br>앞의 ${CP_MAX}장만 불러올게요.`);
            const srcs = [];
            for (const f of imgs.slice(0, CP_MAX)) {
                const url = URL.createObjectURL(f);
                try { srcs.push({ im: await loadImgP(url), name: f.name }); } catch (e) {}
                URL.revokeObjectURL(url);
            }
            if (!srcs.length) { showMsg('⚠ 그림을 열지 못했어요.<br>다른 파일로 해 주세요.'); return; }
            if (!cpStart(srcs)) return;
            if (srcs.length === 1) showMsg('조각이 한 장뿐이에요.<br><span style="font-size:12px;color:#777;">한 장짜리 그림은 🖌 칠해서 움직이기가 더 잘 어울려요. 입체로 움직이려면 부위별로 나눈 그림 여러 장이 필요해요.</span>');
        }
        function cpStart(srcs) {
            const mk = cpMake(srcs);
            if (!mk) { showMsg('그림이 모두 투명해서 쓸 수 있는 조각이 없어요.'); return false; }
            if (CMV.pp) cmvFree(CMV.pp);
            const pl = CMV.pp = cpNew(mk.W, mk.H, { f: 7, v: 1, a: 1 });
            pl.parts = mk.parts; cpGeo(pl);
            const v = document.getElementById('cpView'); v.width = mk.W; v.height = mk.H;
            pl.ctx = v.getContext('2d');
            document.getElementById('cpStage').style.setProperty('--cmv-ar', (mk.W / mk.H).toFixed(4));
            document.getElementById('cpStart').style.display = 'none'; document.getElementById('cpEdit').style.display = '';
            document.getElementById('cpSp').value = 1; document.getElementById('cpAm').value = 1;
            document.querySelectorAll('#cpFlags [data-cpf]').forEach(c => { c.checked = !!(pl.f & +c.dataset.cpf); });
            CMV.ppDirty = true;
            cpSyncParams(); cpRenderParts();
            cmvRun(pl);
            return true;
        }
        function cpPt(e) { const r = e.currentTarget.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * CMV.pp.w, (e.clientY - r.top) / r.height * CMV.pp.h]; }
        function cpSyncParams() {
            const pl = CMV.pp; if (!pl) return;
            const m = pl.man || Object.fromEntries(CP_PARAMS.map(([id, , , , df]) => [id, df]));
            CP_PARAMS.forEach(([id]) => {
                const r = document.querySelector(`#cpParams [data-cpp="${id}"]`); if (r && !pl.man) r.value = m[id];
                const o = document.querySelector(`#cpParams [data-cpo="${id}"]`); if (o) o.textContent = (+m[id]).toFixed(2);
            });
            document.getElementById('cpManNote').textContent = pl.man ? '— 지금은 손으로 움직이는 중' : '— 만지면 자동 움직임이 멈춰요';
            document.getElementById('cpAuto').style.display = pl.man ? '' : 'none';
        }
        function cpRenderParts() {
            const pl = CMV.pp; if (!pl) return;
            document.getElementById('cpCount').textContent = `${pl.parts.length}장`;
            const opts = CP_ROLES.map(r => `<option value="${r[0]}">${r[1]}</option>`).join('');
            const box = document.getElementById('cpParts'); box.innerHTML = '';
            pl.parts.slice().reverse().forEach(P => {
                const i = pl.parts.indexOf(P), row = document.createElement('div');
                row.className = 'cp-part'; row.dataset.cpi = i;
                const th = document.createElement('canvas'); const k = 40 / Math.max(P.w, P.h); th.width = Math.max(1, Math.round(P.w * k)); th.height = Math.max(1, Math.round(P.h * k));
                th.getContext('2d').drawImage(P.cv, 0, 0, th.width, th.height); th.className = 'cp-thumb'; th.dataset.cph = 1;
                row.appendChild(th);
                const mid = document.createElement('div'); mid.className = 'cp-pmid';
                mid.innerHTML = `<div class="cp-pname" data-cph="1"></div><select data-cpr="1">${opts}</select><div class="cmv-range"><small>뒤</small><input type="range" data-cpd="1" min="-1" max="1" step="0.05"><small>앞</small></div>`;
                mid.querySelector('.cp-pname').textContent = P.name || '조각';
                mid.querySelector('select').value = P.role; mid.querySelector('input').value = P.d;
                row.appendChild(mid);
                const bt = document.createElement('div'); bt.className = 'cp-pbtn';
                bt.innerHTML = '<button type="button" data-cpm="1" title="앞으로">▲</button><button type="button" data-cpm="-1" title="뒤로">▼</button><button type="button" data-cpx="1" title="빼기">✕</button>';
                row.appendChild(bt);
                box.appendChild(row);
            });
        }
        function cpRow(e) { const r = e.target.closest('[data-cpi]'); return r && CMV.pp ? CMV.pp.parts[+r.dataset.cpi] : null; }
        async function cpPartClick(e) {
            const P = cpRow(e), pl = CMV.pp; if (!P) return;
            if (e.target.closest('[data-cph]')) { pl.hi = { P, until: performance.now() + 1400 }; return; }     // 어느 조각인지 반짝 보여주기
            const mv = e.target.closest('[data-cpm]');
            if (mv) {
                const i = pl.parts.indexOf(P), j = i + +mv.dataset.cpm;
                if (j < 0 || j >= pl.parts.length) return;
                pl.parts[i] = pl.parts[j]; pl.parts[j] = P; CMV.ppDirty = true; cpRenderParts(); pl.hi = { P, until: performance.now() + 900 }; return;
            }
            if (e.target.closest('[data-cpx]')) {
                if (pl.parts.length <= 1) { showMsg('조각이 하나는 있어야 해요.'); return; }
                if (!(await showMsg(`'${P.name}' 조각을 뺄까요?`, true))) return;
                cmvFree(pl); pl.parts.splice(pl.parts.indexOf(P), 1); cpGeo(pl); cmvRun(pl);
                CMV.ppDirty = true; cpRenderParts();
            }
        }
        function cpPartInput(e) {
            const P = cpRow(e), pl = CMV.pp; if (!P) return;
            if (e.target.matches('[data-cpr]') && e.type === 'change') { P.role = e.target.value; P.d = CP_ROLE[P.role].d; cpGeo(pl); cpRenderParts(); pl.hi = { P, until: performance.now() + 900 }; }
            else if (e.target.matches('[data-cpd]')) P.d = parseFloat(e.target.value);
            else return;
            CMV.ppDirty = true;
        }
        async function cpAttach() {
            const pl = CMV.pp; if (!pl) return;
            if (!isCoverOpen) { showMsg('먼저 다이어리를 열어 주세요!<br><span style="font-size:12px;color:#777;">표지를 넘긴 뒤 다시 붙여 주세요.</span>'); return; }
            if (window.pgOtherSay && pgOtherSay()) return;                     // ✋ 다른 페이지를 꾸미던 중 = 붙이기 전에 물어요 (js/pagedone.js · 도련 12-18)
            const el = createElementFromData({ type: 'image', content: cpSnapshot(pl).toDataURL('image/png'), cm: cpParams(pl), ts: 1, width: '170px', posX: 80 + (window.dyVisX ? dyVisX() : 0), posY: 60, scale: 1, rotation: 0, zIndex: zIndexCounter }, true);
            document.getElementById('canvasArea').appendChild(el);
            selectElement(el);
            saveData(false);
            CMV.ppDirty = false;
            closeCharMove();
        }
        /* ---------- 내보내기 ---------- */
        function cmvParams(pl) { return { m: cmvPack(pl), b: pl.br ? 1 : 0, j: pl.bo ? 1 : 0, v: Math.round(pl.sp * 10) / 10, a: Math.round(pl.am * 10) / 10 }; }
        async function cmvAttach() {
            const pl = CMV.pl; if (!pl) return;
            if (!isCoverOpen) { showMsg('먼저 다이어리를 열어 주세요!<br><span style="font-size:12px;color:#777;">표지를 넘긴 뒤 다시 붙여 주세요.</span>'); return; }
            const el = createElementFromData({ type: 'image', content: CMV.pad.toDataURL('image/png'), cm: cmvParams(pl), ts: 1, width: '170px', posX: 80 + (window.dyVisX ? dyVisX() : 0), posY: 60, scale: 1, rotation: 0, zIndex: zIndexCounter }, true);
            document.getElementById('canvasArea').appendChild(el);
            selectElement(el);
            saveData(false);
            CMV.dirty = false;
            closeCharMove();
        }
        function cmvSavePng() {
            const v = document.getElementById('cmvView');
            if (!CMV.pl || !v) return;
            v.toBlob(b => { if (b) downloadBlob(b, `캐릭터_${dollStamp()}.png`); }, 'image/png');
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['char-room'] = true;
