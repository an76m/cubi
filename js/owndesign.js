/* 말랑달콤 다이어리 - js/owndesign.js
   📐 내 도안 : 저장 · 목록 · 제작 규칙 · 뽑기
   쓰는 부품 : coll · craft · app · drvname · own · maker · dytypes */

        /* 🖨 제작 규칙 (도련 11-14) : 내가 만든 도안을 프린터로 뽑을 때 · 상품공방 '🖨 제작 규칙' → prod.js MALANG_PROD.rules (없으면 아래 값)
           seal · paper = 한 시트 · piece = 한 봉투 조각 수 · tape = 한 롤 길이 · tk · memo = 한 묶음 장 수 · leaf = 장 수 */
        const OWN_RULES0 = { seal: 1, piece: 4, paper: 1, tape: MK.MM.tapeLen, tapeW: MK.MM.tape, tk: 30, leaf: 30, memo: 30 };   // 📃 속지 = 30장 (도련 11-24 · 상품공방 RULES0 와 같게)   // 🎀 tape = 한 롤 길이 mm · tapeW = 폭 mm (js/maker.js MK.MM)
        const ownTapeQ = mm => Math.round(mm * MM_PX);   // 🎀 롤 길이 mm → 남은 양 (붙인 페이지 px 만큼 줄어요 · 1mm = MM_PX · 도련 11-16)
        window.ownTapeQ = ownTapeQ;
        const ownRules = () => { const r = window.MALANG_PROD && window.MALANG_PROD.rules; const o = Object.assign({}, OWN_RULES0); if (r && typeof r === 'object') Object.keys(o).forEach(k => { if (+r[k] > 0) o[k] = +r[k]; }); return o; };
        window.ownRules = ownRules;
        /* 📐 만든 것 = 도안만 (서랍은 🖨 뽑아야) : 📱 태블릿(책상 프린터) · 📱 폰 ✂️ 작업실 (폰 프린터 · 도련 11-14 '6가지 모두 같은 규칙') */
        const ownDesignOnly = () => !!window.tbDesignOnly || !!(window.UI && UI.phone && UI.phone() && window.craftOn && craftOn());
        window.ownDesignOnly = ownDesignOnly;
        /* 🖨 뽑으면 무엇이 몇 개 (제작 규칙 그대로 · 폰 프린터 · 저장 안내) */
        function ownRuleText(k) {
            const R = ownRules();
            return { seal: `씰 ${R.seal}시트`, piece: `조각 ${R.piece}조각 한 봉투`, paper: `모조지 ${R.paper}시트`, tape: `테이프 한 롤 · ${+(R.tape / 1000).toFixed(1)}m`, tk: `떡메 한 묶음 · ${R.tk}장`, memo: `메모지 한 묶음 · ${R.memo}장`, leaf: `속지 ${R.leaf}장` }[k] || '';
        }
        window.ownRuleText = ownRuleText;
        /* 🖨 도안 하나 뽑기 (폰 프린터 · 저장하고 바로 뽑기 · 책상 프린터와 같은 규칙 : 뽑은 것을 다 쓰거나 버려야 다시) → 새 종이 id · busy · '' */
        async function ownPrintDesign(did) {
            did = String(did || '').replace(/^design:/, '');
            if (!did) return '';
            if (await ownDesignBusy(did)) return 'busy';
            try { return await ownDesignPrint(did); } catch (e) { console.warn('🖨 뽑기', e); return ''; }
        }
        window.ownPrintDesign = ownPrintDesign;
        /* 📐 저장했어요 안내 (r = 'design:<id>') : 📱 태블릿 = 책상 프린터로 · 📱 폰 = 🖨 지금 바로 뽑기 (편리함이 먼저 · 도련 11-14) */
        async function ownDzMsg(r, lead) {
            const id = String(r || '').replace(/^design:/, ''); if (!id || !window.showMsg) return;
            const h = (lead ? lead + ' · ' : '') + '📐 <b>내 도안</b>에 저장했어요!';
            if (window.tbDesignOnly) return;                                     // 🖥 태블릿 = 알림 없이 (도련 11-15 · 영구 삭제 · 저장 중 게이지가 끝나면 그림판이 닫혀요 · 버튼 밑 글 '완료된 도안은 프린터에서 뽑아요')
            let k = ''; try { const d = (await ownDesigns()).find(e => String(e.id) === id); k = d && d.x && d.x.k; } catch (e) {}
            const rt = ownRuleText(k);
            if (!window.showAsk || !(await showAsk(h + `<br><span style="font-size:12px;color:#777;">🖨 뽑으면 🗄️ 서랍에 ${rt || '들어가요'}${rt ? ' 들어가요' : ''}</span>`, '🖨 지금 바로 뽑기', '나중에'))) {
                if (window.craftRefresh) craftRefresh(); return; }
            const sid = await ownPrintDesign(id);
            if (window.craftRefresh) craftRefresh();
            if (!sid || sid === 'busy') { showMsg(sid === 'busy' ? '🖨 이 도안으로 뽑은 것이 서랍에 아직 있어요.' : '⚠ 뽑지 못했어요.<br><span style="font-size:12px;color:#777;">🖨 프린터에서 다시 해 주세요.</span>'); return; }
            if (window.buzz) buzz(10);
            if (await showAsk(`🖨 뽑았어요!<br><span style="font-size:12px;color:#777;">🗄️ 서랍에 ${rt || '들어갔어요'}${rt ? ' 들어갔어요' : ''}</span>`, '📌 바로 꺼내 쓰기', '닫기') && window.craftUseMine) craftUseMine(sid);
        }
        window.ownDzMsg = ownDzMsg;

        /* ---------- 📐 내 도안 (도련 11-09) : 작가는 틀을 가지고 있어요
           - ✂️ 내가 만든 스티커(from 'mine')는 만들 때 도안이 저절로 하나 생겨요 → 말랑달콤 / 도안 / 도안_스티커-시각무작위.json (js/coll.js 모음 · 내-목록N.json)
           - 도안은 쓰는 물건이 아니라 안 사라져요 · 🧺 서랍의 종이만 쓰면 사라져요 (현실 : 원본 파일은 남고 인쇄한 스티커는 쓰면 끝)
           - 📄 한 장 더 찍기 = 도안 그대로 새 종이 한 장 (수량 = 처음 만든 것과 같아요 · OWN_MINE_Q) · 🗑 도안 버리기 = 다시 못 찍어요 (서랍의 종이는 그대로)
           - 📤 공유는 종이만 (받은 사람은 도안이 없어요 · 다 쓰면 끝) · ☁ 구글로 이동 때는 따라가요 (말랑달콤 폴더째)
           - 한 칸 : { id, th, x: { k 종류, nm 이름 } } · 원본 : { v: 1, sheet : ownAdd 에 넣은 종이 (수량 · 쓴 칸 없이), meta : { th } } */
        const ownDesignColl = () => window.collOf && typeof DIRS !== 'undefined' ? collOf(dirPath(DIRS.design), '도안_스티커-') : null;
        async function ownDesignSave(sheet, meta) {
            shopTryStop();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
            const C = ownDesignColl(); if (!C) return '';
            const s = { k: sheet.k || 'seal', from: 'mine', nm: sheet.nm || '', ts: sheet.ts ? 1 : 0, baked: !!sheet.baked, imgs: (sheet.imgs || []).slice(0, 150), wh: sheet.wh || [], x: sheet.x || {} };
            ['L', 'b', 'q0'].forEach(k => { if (sheet[k] != null) s[k] = sheet[k]; });
            const th = (meta && meta.th) || '';
            return collAdd(C, { v: 1, sheet: s, meta: th ? { th } : {} }, th, { k: s.k, nm: s.nm });
        }
        async function ownDesigns(k) {                                           // 그 종류의 도안 (새것부터)
            const C = ownDesignColl(); if (!C) return [];
            return (await collAll(C)).filter(e => e && e.x && (!k || e.x.k === k)).sort(collNewer);
        }
        async function ownDesignPrint(id) { shopTryStop();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
                                                 // 🖨 도안 → 새 종이 (제작 규칙대로) → 새 종이 id
            const C = ownDesignColl(); if (!C) throw new Error('ready');
            const it = await collItem(C, id); if (!it || !it.sheet) throw new Error('gone');
            const R = ownRules(), s = Object.assign({}, it.sheet, { from: 'mine', imgs: (it.sheet.imgs || []).slice() });
            if (s.k === 'piece') {                                               // 🧩 그린 조각 1~n 개 → 늘 한 봉투 R.piece 조각 (1개 = 같은 것 4개 · 2개 = 2개씩 …)
                const src = s.imgs.map((u, i) => [u, (s.wh || [])[i]]).filter(x => x[0]), n = R.piece;
                if (src.length) { const L = Array.from({ length: n }, (_, i) => src[i % src.length]); s.imgs = L.map(x => x[0]); s.wh = L.map(x => x[1] || null); }
            }
            const q = { tape: ownTapeQ(R.tape), tk: R.tk, memo: R.memo, leaf: R.leaf }[s.k]; if (q) s.q0 = q; else delete s.q0;
            s.x = Object.assign({}, s.x || {}, { dz: String(id) });
            return ownAdd(s, Object.assign({}, it.meta || {}, { noDesign: 1, print: 1 }));
        }
        /* 🖨 이 도안으로 뽑은 종이가 서랍에 아직 있나요 (다 쓰거나 🗑 버려야 다시 뽑아요 · 도련 11-14) */
        async function ownDesignBusy(id) {
            let L = []; try { L = await ownList(); } catch (e) { return false; }
            return (L || []).some(e => e && e.x && String(e.x.dz) === String(id) && ownAlive(e) && !O.spent.has(e.id));
        }
        window.ownDesignBusy = ownDesignBusy;
        async function ownDesignDrop(id) { shopTryStop(); const C = ownDesignColl(); if (C) await collRemove(C, id); }   // 📐 도안 버리기 = 바로 영구 삭제 (도련 11-29)
        window.ownDesigns = ownDesigns; window.ownDesignPrint = ownDesignPrint; window.ownDesignDrop = ownDesignDrop;
        /* ---------- 🪑 소품 도안 (도련 12-29 '도안완성 누른 것만 도안 폴더에 · 스티커 도안과 따로') : 소품앱 (js/propmaker.js) ✅ 도안완성 → 말랑달콤 / 도안 / 소품-<시각>.json (소품-목록N.json) · 스티커 도안 (내-) 과 다른 모음 = 프린터 · 폰 작업실에는 안 나와요
           - 한 칸 { id, th, x: { k: 'prop', nm } } · 원본 { v: 2, d: { A 부품, FL 폴더 } } (임시보관과 같은 모양) · 보기 · 다시 열기 · 버리기 = 컴퓨터 📐 내 도안 (js/tablet.js) */
        const propDzColl = () => window.collOf && typeof DIRS !== 'undefined' ? collOf(dirPath(DIRS.design), '도안_소품-') : null;
        window.propDesigns = async () => { const C = propDzColl(); return C ? (await collAll(C)).filter(e => e && e.x && e.x.k === 'prop').sort(collNewer) : []; };
        window.propDesignSave = async (d, th) => { shopTryStop(); const C = propDzColl(); if (!C) throw new Error('ready'); return collAdd(C, { v: 2, d }, th || '', { k: 'prop', nm: '내가 만든 소품' }); };
        window.propDesignItem = async id => { const C = propDzColl(), it = C && await collItem(C, id); return it && it.v === 2 && it.d && Array.isArray(it.d.A) ? it : null; };
        window.propDesignDrop = async id => { shopTryStop(); const C = propDzColl(); if (C) await collRemove(C, id); };

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['owndesign'] = true;
