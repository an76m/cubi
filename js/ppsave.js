'use strict';
/* 말랑달콤 다이어리 - js/ppsave.js
   🗄 도안 완성 : 미리보기 · 서랍에 넣기
   쓰는 부품 : padpaint · ppseal · ppdraft · app · ppview · owntake · pplayer */

    /* ================= 🗄️ 서랍에 넣기 ================= */
    async function ppSave() {
        if (ppP.saving) return;
        if (ppP.tour) { ppSay('💡 예시 보기를 먼저 끝내요'); return; }
        commitFloat(); penEnd();
        if (!ppP.dirty && !(ppP.pcs && ppP.pcs.length) && !ppP.layers.some(l => (l.type === 'vec' && l.shapes.length) || (l.type === 'px' && !isBlank(l.cv)))) { /* 💾 임시보관한 뒤(dirty 아님)에도 그린 게 있으면 넣어요 */ if (window.showMsg) showMsg('먼저 그림을 그려 주세요.'); return; }
        if (window.dkTrialNoSave && dkTrialNoSave()) return;
        if (!window.ownTake) { if (window.comingSoon) comingSoon('🗄️ 서랍에 넣기'); return; }
        // ✅ 완료 · 취소는 만든 결과를 보여 준 뒤에 (donePreview · 도련 12-16)
        if (ppP.saving || !ppP.on) return;
        const b = ppQ('ppGo'); ppP.saving = true; b.disabled = true; b.textContent = '👀 미리보기 만드는 중…';   // 도련 12-18 : 미리보기 전 = 저장 중 아니에요
        ppP.lastPick = []; ppP.savedAnim = false;
        let g = ppGauge(`${PV_NM[ppP.kind] || '🎨 도안'} 미리보기 제작 중`); g(12);   // 👀 미리보기를 만드는 동안 = 상품 종류 이름 + 미리보기 제작 중 (도련 12-18 · 이대로 완성 뒤에 = 도안을 저장하고 있어요)
        ppP.gate = async o => { g(-1); b.textContent = '👀 확인 중…'; const yes = await donePreview(o); if (yes) { b.textContent = '💾 저장 중…'; g = ppGauge(); g(80); } return yes; };   // 👀 이렇게 만들어져요 → 이대로 완료 / 더 고치기 await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30)));   // 📊 저장 중 게이지 (도련 11-15 · 다 되면 저절로 닫혀요)
        let ok = false;
        try {
            const c = mkCv(ppP.W, ppP.H), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, ppP.W, ppP.H); ppCompose(x, false);
            g(35);
            let nSeal = 0; if (window.ownAdd) ownAdd.design = '';
            if (ppP.kind === 'seal') { if (!window.ownAdd) throw new Error('ownAdd'); nSeal = await sealSave(); if (!nSeal || nSeal < 0) return; }
            else if (ppP.kind === 'paper') { const t = { k: 'paper', from: 'mine', imgs: [await pageBest(c)] }; if (!(await ppP.gate(t))) return; await ownTake(t); }   // 📄 보이는 그대로 인쇄된 한 장 (js/papermaker.js openPaperSheet · 가로 = PM_W)
            else if (ppP.kind === 'piece') {                                     // 🧩 담은 조각 + 그리던 것 (4개까지) → 봉투 하나 (🖨 뽑으면 늘 4조각 · owndesign.js ownDesignPrint)
                const cur = pieceOne(), L = ppP.pcs.slice();
                if (cur) { if (L.length < 4) L.push(cur); else if (window.showAsk && !(await showAsk('🧩 조각 4개가 가득 찼어요.<br><span style="font-size:12px;color:#777;">지금 그리던 조각은 빠져요 · 그래도 완성할까요?</span>', '완성', '그만'))) return; }
                if (!L.length) { if (window.showMsg) showMsg('먼저 조각을 그려 주세요.'); return; }
                for (const o of L) if (o.cv) { o.u = await pieceBest(o); delete o.cv; delete o.vb; }
                { const t = { k: 'piece', from: 'mine', baked: true, nm: '내가 만든 조각', imgs: L.map(o => o.u), wh: L.map(o => o.wh) }; if (!(await ppP.gate(t))) return; await ownTake(t); }
                nSeal = L.length; ppP.pcs = [];
            }   // 🏷️ 떨어진 그림마다 한 장 · 놓은 자리 그대로 한 시트
            else if (ppP.kind === 'tape') { const t = await tapeOut(); if (!(await ppP.gate(Object.assign({ pv: [t.anim || big2url(c)] }, t)))) return; delete t.anim; await ownTake(t); }   // 🎀 한 롤 (붙인 길이만큼 줄어요) · 📏 폭 · 한 칸 mm 가 그림 안에 (js/tape.js tapeFit)
            else if (ppP.kind === 'tk') { const t = { k: 'tk', from: 'mine', imgs: [await pageBest(c)], x: { pad: 'my', glue: ppP.glue || '', mm: ppP.tkmm.slice() } }; if (!(await ppP.gate(t))) return; await ownTake(t); }   // 🧻 한 묶음(50장) · 📏 실제 크기 mm (js/leafpad.js tkDim)
            else { const t = { k: 'leaf', from: 'mine', imgs: [await pageBest(c)], x: Object.assign({ lf: 'my', two: !!ppP.two }, ppP.spec ? { sz: { n: ppP.spec.n, mm: ppP.spec.mm, r: ppP.spec.r } } : {}) }; if (!(await ppP.gate(t))) return; await ownTake(t); }   // 📐 어느 규격으로 그렸는지 (나중에 쓰려고 적어 둬요)
            ppP.dirty = false; g(85); if (ppP.savedAnim) ppSay('✨ 움직이는 스티커로 저장했어요', 2200);
            if (window.draftDrop) { try { await draftDrop(DRAFT_K[ppP.kind] || ppP.kind); } catch (e) { console.warn('📐 작업 중 파일 지우기', e); } }   // ✅ 완료 = 작업 중 파일은 이제 필요 없어요
            if (window.ownAdd && ownAdd.design && window.ownDzMsg) ownDzMsg('design:' + ownAdd.design, nSeal ? (ppP.kind === 'piece' ? `🧩 조각 ${nSeal}개` : `🏷️ 스티커 ${nSeal}개`) : '');   // 📐 도안 (📱 태블릿 = 책상 프린터 · 📱 폰 = 🖨 지금 바로 뽑기)
            else if (ppP.kind === 'paper' && window.showMsg) showMsg('📄 모조지 한 장을 <b>🗄️ 서랍</b>에 넣었어요!<br><span style="font-size:12px;color:#777;">✂️ 가위로 오려 붙여요.</span>');
            else if (ppP.kind === 'piece' && window.showMsg) showMsg(`🧩 조각 ${nSeal}개를 <b>🗄️ 서랍</b>에 넣었어요!`);
            else if (ppP.kind === 'seal' && window.showMsg) showMsg(`🏷️ 스티커 ${nSeal}개짜리 씰 시트를 <b>🗄️ 서랍</b>에 넣었어요!`);
            else if (window.showMsg) showMsg(`${ppP.kind === 'tk' ? '🧻 떡메 한 묶음을' : ppP.kind === 'tape' ? '🎀 테이프 한 롤을' : '📃 속지를'} <b>🗄️ 서랍</b>에 넣었어요!<br><span style="font-size:12px;color:#777;">다이어리에서 서랍을 열어 꺼내 써요.</span>`);
            g(100); ok = true; await waitMs(350);        // 가득 찬 것을 잠깐 보여 주고
            g(-1);
            if (ppP.o.done) ppP.o.done();
        } catch (e) { g(-1); if (window.showMsg) showMsg('⚠ 서랍에 넣지 못했어요.<br>' + (window.ownErrText ? ownErrText(e) : '')); }
        finally { if (!ok) g(-1); ppP.gate = null; ppP.saving = false; if (b.isConnected) { b.disabled = false; b.textContent = '✅ 도안완성'; } }
    }
    const big2url = c => { try { return c.toDataURL('image/png'); } catch (e) { return ''; } };
    /* 👀 도안완료 미리보기 (도련 12-16 '완성하면 수정이 안 돼 · 스티커 결과를 보여 주고 확인을 받고 완성') : 실제로 서랍에 들어갈 그림 그대로 (다시 굽지 않아요)
         씰 = 시트 위 자리 그대로 + 몇 장 · 조각 = 조각들 · 그 밖 = 한 장 · ✨ 움직여요 / 🖼 멈춘 그림 · 📏 실제 크기 → [✏️ 더 고치기] [✅ 이대로 완료] */
    function donePreview(t) {
        return new Promise(done => {
            const mm = ppP.kind === 'tape' || ppP.kind === 'tk' ? ppP.tkmm.slice() : paperMm(), imgs = t.pv || t.imgs || [];
            const chk = 'background:#fff;background-image:linear-gradient(45deg,#f6eef2 25%,transparent 25%,transparent 75%,#f6eef2 75%),linear-gradient(45deg,#f6eef2 25%,transparent 25%,transparent 75%,#f6eef2 75%);background-size:16px 16px;background-position:0 0,8px 8px';
            let view = '', what = '';
            if (t.k === 'seal' && t.L) { const r = t.L.r; view = `<div class="pp-dpv-sheet" data-pvbg style="width:min(56vh,${Math.round(520 * r)}px,100%);aspect-ratio:${r};${chk}">${imgs.map((u, i) => { const b = t.L.b[i]; return `<img src="${u}" alt="" draggable="false" style="left:${b[0] * 100}%;top:${b[1] * 100}%;width:${b[2] * 100}%;height:${b[3] * 100}%">`; }).join('')}</div>`; what = `스티커 <b>${imgs.length}장</b>이 붙은 시트 한 장 · 떨어져 있는 그림마다 한 장이에요 (번호 = 한 장)`; }   // 🔢 스티커마다 오른쪽 위에 번호 (도련 12-16 · 🪡 떼어 보기는 지웠어요)
            else if (t.k === 'piece') { view = `<div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">${imgs.map(u => `<img src="${u}" alt="" data-pvbg style="max-width:${imgs.length > 2 ? 22 : 40}%;max-height:46vh;${chk};border:2px solid #f3c6d6;border-radius:10px">`).join('')}</div>`; what = `조각 <b>${imgs.length}개</b> (뽑으면 늘 4조각)`; }
            else if (t.k === 'tape') { view = `<div class="pp-dpv-tape" style="background-image:${(imgs[0] && typeof tapeUrl === 'function' ? tapeBg(imgs[0]) : 'none').replace(/"/g, '&quot;')}"></div>`; what = '한 칸 그림이 쭉 이어져서 한 롤이 돼요'; }   // 🎀 테이프 모양 그대로 (오른쪽 테이프 미리보기와 같은 모습 · 도련 12-16)
            else { view = `<img src="${imgs[0] || ''}" alt="" data-pvbg style="display:block;max-width:100%;max-height:56vh;margin:0 auto;${chk};border:2px solid #f3c6d6;border-radius:10px">`; what = '한 장'; }
            /* 🧵 종이 깔고 구경하기 (도련 12-18 '종이 고르기의 종이들로 스티커 배경에 깔아서 구경') : 투명 + PAPERS 8가지 · 미리보기만 (저장하는 그림은 그대로) */
            const pvBg = mk => { if (!mk) return chk; const c = mk.lc || '#f3dcc8', bg = `background-color:${mk.bg};`;
                return mk.g === 'line' ? bg + `background-image:repeating-linear-gradient(to bottom,transparent 0 23px,${c} 23px 24px)` : mk.g === 'grid' ? bg + `background-image:linear-gradient(${c} 1px,transparent 1px),linear-gradient(90deg,${c} 1px,transparent 1px);background-size:18px 18px`
                    : mk.g === 'dot' ? bg + `background-image:radial-gradient(${c} 1.6px,transparent 2px);background-size:16px 16px` : bg + 'background-image:none'; };
            const tiles = t.k === 'tape' ? '' : `<div class="pp-dpv-bgs">${[['', '투명', null]].concat(PAPERS).map(([k, n, mk], i) => `<button type="button" data-pvk="${k}" class="${i ? '' : 'on'}"><i style="${pvBg(mk)}"></i><span>${n}</span></button>`).join('')}</div>`;
            const html = `<div id="ppDonePv" style="text-align:left">${view}${tiles}<div class="pp-dpv-warn">완성한 도안은 수정할 수 없어요 · 생각한 모습이 아니면 더 고쳐요</div></div>`;   // 검은 글 (제목 · 무엇 · 움직임 · 실제 크기) 없앴어요 · 빨간 글 = 가운데 크게 (도련 12-18)
            setTimeout(() => { const box = document.getElementById('ppDonePv'); if (!box) return; box.addEventListener('click', e => { const b = e.target.closest('[data-pvk]'); if (!b) return; box.querySelectorAll('[data-pvk]').forEach(x => x.classList.toggle('on', x === b)); const mk = b.dataset.pvk ? paperMk(b.dataset.pvk) : null, st = pvBg(mk); box.querySelectorAll('[data-pvbg]').forEach(el => { el.style.backgroundImage = ''; el.style.backgroundSize = ''; el.style.backgroundPosition = ''; el.style.cssText += ';' + st; }); }); }, 0);
            const M = document.getElementById('customAlertModal'); if (M) M.classList.add('pp-donepv');   // 넓은 창
            Promise.resolve(window.showAsk ? showAsk(html, '✅ 이대로 완성', '✏️ 더 고치기') : true).then(v => { if (M) M.classList.remove('pp-donepv'); done(!!v); });
        });
    }
    window.ppDonePv = () => ppQ('ppDonePv');
    /* 📊 저장 중 게이지 : 그림판 위에 덮개 + 막대 (g(0~100) = 채우기 · g(-1) = 닫기) */
    const PV_NM = { seal: '🏷️ 씰스티커', piece: '🧩 조각스티커', leaf: '📃 속지', paper: '📄 모조지스티커', tk: '🧻 떡메모지', tape: '🎀 마스킹테이프' };
    function ppGauge(title) {                                                   // 📊 게이지 = 하나 (js/util.js gaugeOpen · 도련 11-23 · 1421)
        const G = gaugeOpen(title || '💾 도안을 저장하고 있어요', '잠시만 기다려 주세요', 'ppSaving');
        return v => { if (v < 0) G.close(); else G.set(v); };
    }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppsave'] = true;
