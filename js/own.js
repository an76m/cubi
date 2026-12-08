/* 말랑달콤 다이어리 - js/own.js
   🎒 유한 스티커 공통 시스템 (도련 10-25 · 모든 스티커 종류가 같이 써요)
   - 스티커는 '내 것'(소장 종이)이어야만 붙일 수 있어요 → 🏪 기본상품점에서 받거나 · ✂️ 직접 만들거나 · (나중에) 🛍️ 사거나
   - 종이 한 장 = 파일 하나 (씰 종이 한 장 · 나중에 테이프 한 롤 · 떡메 한 묶음 …) · 받을 때마다 새 종이 (같은 스티커도 따로 · 고유 id)
   - 한 칸을 떼어 페이지에 붙이고 일기가 저장되는 순간 그 칸은 영원히 사라져요
       · 그 칸의 그림을 지운 새 파일을 만들고 옛 파일은 완전 삭제 (구글 드라이브 휴지통 · 옛 버전 기록에도 안 남아요)
       · 마지막 칸을 쓰면 종이 파일도 완전 삭제 → 🧺 바구니에서 사라져요
   - 다른 기기에서 이미 쓴 칸이면 : 붙이려던 스티커를 페이지에서 빼고 알려 줘요 (늘 드라이브의 지금 모습을 다시 읽고 고쳐요)
   - 저장 (도련 10-26 · 폴더 한 줄 확정 · 11-05 목록도 종류마다) : 말랑달콤 / 씰 · 조각 · 모조지 · 마테 · 떡메 · 메모지 · 속지 /
                       _목록1.json · _목록2.json … (그 종류 바구니 목록 · 올리는 크기 55KB씩 글자만 · 1349) + _목록N_썸네일.json (그림 정보) · _스티커첩.json (그 종류 바인더 · 이형지북) · _목록_백업.json · _스티커첩_백업.json · <id>.json (종이 한 장씩)
       · 목록을 종류마다 나눈 까닭 (도련 11-05) : 스티커가 몇 년 쌓여도 한 칸 쓸 때 그 종류 목록만 읽고 써요 (한 파일이면 1,000장 = 약 1MB 를 매번) · 깨져도 그 종류만
       · 종류는 받을 때 정해지고 바뀌지 않아요 → 파일이 폴더 사이를 옮겨 다니지 않아요 · 바구니 · 바인더 · 이형지도 종류마다라 목록 사이를 옮길 일이 없어요
       · 목록 · 스티커첩 · 백업은 이름이 _ 로 시작 → 종이 파일(무작위 영문 · 숫자 이름)과 섞이지 않아요 (되살리기 · 백업에서 빼기)
       · 받은 곳(기본 · 만든 것 · 선물 …)도 폴더로 나누지 않아요 (종이 파일 안 from)
       · 예전 '스티커목록' 폴더(목록.json 하나)는 안 써요 (개발 중이라 옮기는 코드 없음) · 공유하기는 같은 종류 폴더에 내-/받은- 이름으로 (js/coll.js stkColl · 보류)
       · 🛟 백업 : 종류마다 그날 그 종류 목록을 처음 잘 읽었을 때 3초 뒤 하루 한 번 _백업 으로 복사 → 그 종류 목록이 없어지거나 깨지면 백업 + 그 폴더의 종이 파일로 되살려요 (ownRescue)
       · 화면 쪽은 종류를 알려 줘요 : ownOpen(force, 종류) · ownList(force, 종류) · ownPeek(종류) · ownAlbumGet(force, 종류) (종류를 안 주면 모든 종류) · O.idx · O.album = 읽어 둔 종류를 합친 모습
       · 모두 암호화(AES-GCM · 계정마다 다른 열쇠) → 드라이브에서 열어 봐도 그림이 아니고, 다른 계정으로 옮겨도 못 열어요
       · ☁ 구글로 이동할 때는 종이까지 100% 그대로 옮겨요 (js/devsave.js dvLogin · 도련 11-09 · 백업 zip 은 없앴어요)
       · 말랑달콤 폴더를 지우면 모두 사라지고 되돌릴 수 없어요 (진짜 문구를 불태운 것과 같아요 · 도련)
   - 📁 로그인 없이 폴더에 저장 = 드라이브와 똑같이 (js/devsave.js vfsFetch) · 👀 구경만 = 이 창을 닫으면 사라져요 (일기처럼)
   - 줄어드는 방식 (도련 10-25) : 칸 = 🏷️ 씰(😀 이모지 포함) · 🧩 조각 (뗀 칸만 비어요)
                               수량 = 🎀 테이프 (붙인 길이만큼 · 한 롤 = 상품 롤길이 px (내가 만든 것 OWN_MINE_Q)) · 🧻 떡메 · 📝 메모지 (한 장씩 · 한 묶음 50장) · 📃 속지 (깔면 끝)
                               종이 = 📄 모조지 (오린 자리만 비고 남은 종이는 계속 · 거의 다 오리면 끝)
   - 목록 한 칸 : { id, f : 종이 파일 id, k : 종류, n : 칸 수, u : [쓴 칸 번호] · q0 · q : 처음 · 남은 수량, at : 받은 때, from : 'basic' 무료(기본상품점 · 처음받기) · 'gift' 선물(캡슐 …) · 'mine' 내가 만든 · 'share' 공유로 받은 · 'paid' 산 것 (도련 11-09 · 상품 분류 다섯) · start : 1 = 처음받기 · via = 선물 종류 · rel : 1 = 이형지에서 떼어 낸 종이 (분류는 원래 종이 것),
                   nm : 이름, us : [기본스티커 그림 주소] (바구니 미리보기) · th : 작은 그림 · ts : 🔤 글씨스티커 }
   - 종이 파일 : { v, id, k, from, nm, ts, baked : 하얀 테두리를 이미 둘렀는지, imgs : [그림 data · 쓴 칸은 null], wh : [[가로, 세로]], gh : [쓴 칸의 모양 실루엣 PNG · 11-09], q0 · q, x : 종류마다 정보 }
   ※ 파일 불러오는 순서 : drive → coll → … → own → basket (index.html) */

        const OWN_SALT = 'malang-own|v1|softsweetdiary';
        const OWN_KIND = { seal: '씰', piece: '조각', paper: '모조지', tape: '마테', tk: '떡메', memo: '메모지', leaf: '속지' };   // 종이 파일이 사는 종류 폴더 (말랑달콤 바로 아래)
        const ownKindPath = k => dirPath(OWN_KIND[k] || '기타');
        const OWN_KS = Object.keys(OWN_KIND);
        /* 📋 종류마다 목록 (도련 11-05) : 그 종류 폴더 안에 · _ 로 시작해서 종이 파일(무작위 이름)과 섞이지 않아요 */
        /* 📚 목록 나눠 담기 (도련 11-20 · 저장 정리 1단계 · 03 저장지도) : 종류 폴더 / _목록1.json · _목록2.json … = 올리는 크기 55KB씩 (js/drive.js chunkPlace · 도련 11-21) · 글자만 (가진 것 · 남은 수 · 쓴 칸)
             + _목록1_썸네일.json … = 그 파일 줄들의 그림 정보 (th 줄인 그림 · us 상품 그림 주소 · L 시트 배치) = 받을 때 · 만들 때만 바뀌어요 (스티커를 써도 안 바뀌어요)
             · 화면 · 코드는 예전처럼 줄 하나에 다 (읽을 때 합치고 · 쓸 때 나눠요) · 한 번 들어간 줄은 처음 파일에 그대로 · 새 줄 = 마지막 파일 (가득 차면 다음 번호)
             · 저장 = 바뀐 파일만 · 다 빠진 뒤쪽 파일은 지워요 · 🚛 영구삭제 칸 = _목록1.json · 찾기 = 'name contains _목록' 한 번 (스티커첩 파일과 같이) */
        const OWN_SIDE = ['th', 'us', 'L'];
        const ownIdxName = n => '_목록' + n + '.json', ownThName = n => '_목록' + n + '_썸네일.json';
        const ownChunkOf = nm => { let m = /^_목록(\d+)\.json$/.exec(nm || ''); if (m) return { t: 'L', n: +m[1] }; m = /^_목록(\d+)_썸네일\.json$/.exec(nm || ''); return m ? { t: 'T', n: +m[1] } : null; };
        /* 📒 스티커첩도 나눠 담기 (도련 11-20 · 저장 정리) : _스티커첩1.json · _스티커첩2.json … = 책(📒 바인더 + 🤍 이형지북) 올리는 크기 55KB씩 (chunkPlace) · 한 번 든 책은 처음 파일 그대로 · 새 책 = 마지막 파일 · 저장 = 바뀐 파일만 · g (종류 표시) = _스티커첩1 */
        const ownAlbName = n => '_스티커첩' + n + '.json';
        const ownAlbPre = fs => { const A = [], seen = new Set(); (fs || []).forEach(x => { const m = /^_스티커첩(\d+)\.json$/.exec((x && x.name) || ''); if (m && +m[1] > 0 && !seen.has(+m[1])) { seen.add(+m[1]); A.push([+m[1], x.id]); } }); A.sort((a, b) => a[0] - b[0]); return A.length ? { A } : null; };
        const ownPre = fs => { const P = { L: [], T: [] }, seen = new Set(); (fs || []).forEach(x => { const c = ownChunkOf(x && x.name); if (c && c.n > 0 && !seen.has(c.t + c.n)) { seen.add(c.t + c.n); P[c.t].push([c.n, x.id]); } }); P.L.sort((a, b) => a[0] - b[0]); P.T.sort((a, b) => a[0] - b[0]); return P.L.length ? P : null; };   // 🛟 백업 파일은 없앴어요 (도련 11-17 · 깨짐 = 올릴 때 구글 지문 md5 확인)
        const OWN_PEND = 'malang_own_pend', OWN_FRESH = 15000;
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
        const OWN_MINE_Q = new Proxy({}, { get: (t, k) => ({ tape: ownTapeQ(ownRules().tape), tk: ownRules().tk, memo: ownRules().memo, leaf: ownRules().leaf })[k] });       // ✂️ 내가 만든 것만 (상품이 아니라 앱 규칙 · 🧁 상품은 상품공방 값 q0 = 롤길이 · 묶음장수 · 도련 11-02)            // 🎀 한 롤 길이(px · 한 번에 170 쯤 → 열 번 남짓) · 🧻 📝 한 묶음 장 수 (실제 떡메 50 · 100매 중 · 도련 10-25) · 📃 한 장
        const ownHas = e => e.q0 ? e.q > 0 : e.u.length < e.n;                  // 아직 남았어요
        const ownAlive = e => !e.bin && ownHas(e);                                 // 🗑 버린 종이(bin = 버린 때)는 바구니 · 만든 것 어디에도 안 보여요 (js/bin.js · 30일 뒤 영구 삭제)
        const O = { kw: '', key: null, kd: {}, idx: null, album: null, noR: new Set(), mem: null, q: Promise.resolve(), subs: new Set(), replayed: '', spent: new Set() };   // spent = 이 창에서 다 쓴 종이 (도련 11-09 · 꺼내 둔 스티커창이 바구니의 옛 목록을 보고 다시 그리지 않게 · basket.js dsEntry)   // kd = 종류마다 (ownK) · idx · album = 모든 종류를 합친 모습 (ownMerge)

        /* ---------- 어디에 (드라이브 · 이 브라우저 = 'drive' / 구경만 = 'mem' / 아직 = '') ---------- */
        const ownMode = () => typeof drive === 'undefined' ? '' : drive.guest ? 'mem' : drive.ready ? 'drive' : '';
        const ownWho = () => ownMode() === 'mem' ? 'guest' : ((typeof COLL !== 'undefined' && COLL.who) || 'me');
        function ownReset() {
            const w = ownWho();
            if (O.kw === w) return;
            O.kw = w; O.key = null; O.kd = {}; O.idx = null; O.album = null;
            if (ownMode() === 'mem') O.mem = { idx: {}, files: new Map(), alb: {}, gone: {} };   // 종류마다
        }

        /* ---------- 🔐 암호화 (계정마다 다른 열쇠 · 압축 → AES-GCM) ---------- */
        const ownEnc = s => new TextEncoder().encode(s), ownDec = b => new TextDecoder().decode(b);
        async function ownKey() {
            ownReset();
            if (O.key) return O.key;
            const raw = await crypto.subtle.digest('SHA-256', ownEnc(OWN_SALT + '|' + O.kw));
            O.key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
            return O.key;
        }
        const OWN_KEYS = new Map();                                          // 계정을 정해서 열 때 (🔐 배치.json 은 로그인하는 중에 열어요 · 아직 구경 모드일 때도 그 계정 열쇠로)
        async function ownKeyOf(who) {
            if (!who) return ownKey();
            if (!OWN_KEYS.has(who)) OWN_KEYS.set(who, crypto.subtle.digest('SHA-256', ownEnc(OWN_SALT + '|' + who)).then(raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt'])));
            return OWN_KEYS.get(who);
        }
        const ownZip = async (b, how) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(how)).arrayBuffer());
        const ownB64 = u8 => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).slice(String(r.result).indexOf(',') + 1)); r.onerror = no; r.readAsDataURL(new Blob([u8])); });
        function ownUnB64(s) { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; }
        async function ownLock(obj, who) {
            let b = ownEnc(JSON.stringify(obj)), z = 0;
            if (window.CompressionStream) { b = await ownZip(b, new CompressionStream('gzip')); z = 1; }
            const iv = crypto.getRandomValues(new Uint8Array(12));
            const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await ownKeyOf(who), b));
            const out = new Uint8Array(13 + ct.length); out[0] = z; out.set(iv, 1); out.set(ct, 13);
            return JSON.stringify({ v: 1, d: await ownB64(out) });
        }
        /* 🔐 드라이브에 저장되는 모든 json (도련 11-11) : 글 그대로 통째로 잠가요 = {"mlk":1,"d":…} (ownLock 과 같은 열쇠 · 같은 방식 · 모양만 달라요)
             js/drive.js driveUpsert 가 올릴 때 잠그고 · readFileText 가 읽을 때 열어요 → 부르는 쪽은 예전처럼 글을 주고받아요 */
        async function ownSealText(text, who) {
            let b = ownEnc(String(text)), z = 0;
            if (window.CompressionStream) { b = await ownZip(b, new CompressionStream('gzip')); z = 1; }
            const iv = crypto.getRandomValues(new Uint8Array(12));
            const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await ownKeyOf(who), b));
            const out = new Uint8Array(13 + ct.length); out[0] = z; out.set(iv, 1); out.set(ct, 13);
            return JSON.stringify({ mlk: 1, d: await ownB64(out) });
        }
        async function ownOpenText(text, who) {
            let o; try { o = JSON.parse(text); } catch (e) { o = null; }
            if (!o || o.mlk !== 1 || typeof o.d !== 'string') { const er = new Error('corrupt'); er.code = er.type = 'corrupt'; throw er; }
            const u = ownUnB64(o.d);
            let b;
            try { b = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(1, 13) }, await ownKeyOf(who), u.slice(13))); }
            catch (e) { const er = new Error('locked'); er.code = er.type = 'corrupt'; throw er; }   // 다른 계정 열쇠 · 깨진 파일 → 절대 덮어쓰지 않아요
            if (u[0]) b = await ownZip(b, new DecompressionStream('gzip'));
            return ownDec(b);
        }
        window.ownSealText = ownSealText; window.ownOpenText = ownOpenText;
        async function ownUnlock(text, who) {
            let o; try { o = JSON.parse(text); } catch (e) { o = null; }
            if (!o || typeof o.d !== 'string') { const er = new Error('corrupt'); er.code = 'corrupt'; throw er; }
            const u = ownUnB64(o.d);
            let b;
            try { b = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(1, 13) }, await ownKeyOf(who), u.slice(13))); }
            catch (e) { const er = new Error('locked'); er.code = 'corrupt'; throw er; }   // 다른 계정 열쇠 · 깨진 파일 → 절대 덮어쓰지 않아요
            if (u[0]) b = await ownZip(b, new DecompressionStream('gzip'));
            return JSON.parse(ownDec(b));
        }

        /* ---------- 저장소 (드라이브 · 이 브라우저는 js/drive.js 함수 그대로 · 구경만은 메모리) ---------- */
        const ownRid = () => Date.now().toString(36) + crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
        /* 📁 종류 폴더 찾기 (말랑달콤 / 씰 · 마테 …) : 찾은 폴더는 drive.folderIds 가 기억해요 · 없는 종류 폴더는 잠깐(15초) 다시 찾지 않아요 (책상이 모든 종류 스티커첩을 볼 때 요청이 늘지 않게) */
        const OWN_MISS = new Map();
        const ownDirKey = k => ownKindPath(k).join('/');
        async function ownKindDir(k, create) {
            const key = ownDirKey(k);
            if (drive.folderIds.has(key)) return drive.folderIds.get(key);
            const mk = O.kw + '|' + k, t = OWN_MISS.get(mk);
            if (!create && t && performance.now() - t < OWN_FRESH) return null;
            const id = await getFolder(ownKindPath(k), create);
            if (id) OWN_MISS.delete(mk); else OWN_MISS.set(mk, performance.now());
            return id;
        }
        /* ⚡ 여러 종류 폴더를 요청 한 번으로 찾아요 (말랑달콤 바로 아래 · 이름 여러 개) · 못 하면 그냥 하나씩 찾게 둬요 */
        async function ownKindDirs(ks) {
            if (ownMode() !== 'drive') return;
            const now = performance.now();
            const need = ks.filter(k => !drive.folderIds.has(ownDirKey(k)) && !(OWN_MISS.get(O.kw + '|' + k) && now - OWN_MISS.get(O.kw + '|' + k) < OWN_FRESH));
            if (need.length < 2) return;
            try {
                const top = await getFolder([TOP_FOLDER_NAME], false);
                const fs = top ? await driveList(`'${top}' in parents and trashed=false and mimeType='${FOLDER_MIME}' and (${need.map(k => `name='${qName(OWN_KIND[k])}'`).join(' or ')})`, 'id,name') : [];
                need.forEach(k => {
                    const hit = fs.find(f => f.name === OWN_KIND[k]);                 // 먼저 만든 폴더 (driveList = 만든 순서)
                    if (hit) { drive.folderIds.set(ownDirKey(k), hit.id); drive.alive.set(hit.id, Date.now()); OWN_MISS.delete(O.kw + '|' + k); }
                    else OWN_MISS.set(O.kw + '|' + k, performance.now());
                });
            } catch (e) { console.warn('📁 종류 폴더 한 번에 찾기', e); }
        }
        /* 종류마다 기억 (O.kd[종류]) : live = 남은 종이 목록 · at = 읽은 때 · f = 목록 파일 · txt = 잘 읽힌 목록 글 · alb = 스티커첩 · albF · albTxt */
        const ownGoneClean = v => { const seen = new Set(); return (Array.isArray(v) ? v : []).filter(x => x && typeof x.u === 'string' && !seen.has(x.u) && seen.add(x.u)); };
        const ownK = k => O.kd[k] || (O.kd[k] = { live: null, at: 0, f: null, txt: '', alb: null, albF: null, albTxt: '' });
        const ownKs = ks => (ks == null ? OWN_KS : (Array.isArray(ks) ? ks : [ks])).filter(k => OWN_KIND[k]);
        const ownAlbEmpty = () => ({ bd: [], rl: [], g: {} });
        const ownAlbJoin = parts => { const o = ownAlbEmpty(); parts.forEach(a => { if (!a) return; o.bd.push(...(a.bd || [])); o.rl.push(...(a.rl || [])); Object.assign(o.g, a.g || {}); }); return o; };
        const ownAlbPart = (a, k) => ({ bd: (a.bd || []).filter(b => b.k === k), rl: (a.rl || []).filter(r => r.k === k), g: a.g && a.g[k] ? { [k]: 1 } : {} });
        const ownPick = ks => [].concat(...ks.map(k => (O.kd[k] && O.kd[k].live) || []));
        const ownAlbPick = ks => ownAlbJoin(ks.map(k => O.kd[k] && O.kd[k].alb));
        function ownMerge() {                                                     // 모든 종류를 합친 모습 (O.idx · O.album) = 화면 · ownQtyLeft · ownPeek 가 써요
            const L = OWN_KS.filter(k => O.kd[k] && O.kd[k].live), A = OWN_KS.filter(k => O.kd[k] && O.kd[k].alb);
            O.idx = L.length ? ownPick(L) : null;
            O.album = A.length ? ownAlbPick(A) : null;
            if (window.dkSeeSoon) dkSeeSoon();                                  // 🔍 투명 서랍 칸도 다시 (스티커를 옮기면 옛 칸에 잔재가 남지 않게 · 도련 12-07 · js/deskdrawer.js)
        }
        /* 🧾 아직 드라이브에 다 못 지운 칸 · 수량(ownPendGet)을 얹은 모습 (도련 11-09 · 구글은 한 장 지우는 데 몇 초 걸려요)
           → 9개를 빨리 붙이면 1개 지운 목록이 먼저 와서 '8개 남음'으로 되살아나 보이던 것 · 얹어서 보면 늘 이 화면에서 쓴 만큼 */
        function ownPendFix(e) {
            const P = ownPendGet().filter(p => p.s === e.id); if (!P.length) return e;
            const x = Object.assign({}, e, { u: (e.u || []).slice() });
            P.forEach(p => { if (p.p) { if (p.th) x.th = p.th; if (p.left <= OWN_PAPER_END) { x.q0 = 1; x.q = 0; } } else if (p.q) x.q = Math.max(0, (x.q || 0) - p.q); else if (!x.u.includes(p.k)) x.u.push(p.k); });   // p.p = 📄 모조지 (완료 전 · 남은 종이 그림은 이 기기 ownPaperDb)
            return x;
        }
        function ownSetKind(k, list) {
            const d = ownK(k), L = list.map(ownPendFix);
            L.forEach(e => { if (!ownHas(e)) O.spent.add(e.id); });                 // 다 쓴 종이 = 기억 (basket.js dsEntry)
            d.live = L.filter(ownAlive); d.at = performance.now(); ownMerge();
        }
        function ownKindOf(id) {                                                  // 종이 id → 종류 (읽어 둔 목록에서)
            for (const k of OWN_KS) { const d = O.kd[k]; if (d && d.live && d.live.some(e => e.id === id)) return k; }
            return '';
        }
        async function ownFindKind(id) {                                          // 모르면 모든 종류 목록을 읽어 찾아요 (드물어요)
            const k = ownKindOf(id); if (k) return k;
            await ownKindDirs(OWN_KS);
            for (const kk of OWN_KS) { const list = await ownIdxRead(kk); ownSetKind(kk, list); if (list.some(e => e.id === id)) return kk; }
            return '';
        }

        const ownIdxClean = (arr, k) => (Array.isArray(arr) ? arr : []).filter(e => e && /^[\w-]{4,40}$/.test(e.id || '') && (e.f || (e.ref && typeof e.ref.s === 'string' && Number.isInteger(e.ref.c)))).map(e => Object.assign(e, { k: e.k || k, u: Array.isArray(e.u) ? e.u.filter(Number.isInteger) : [] }, e.q0 ? { q: Math.max(0, +e.q || 0) } : {}, Array.isArray(e.m) ? { m: e.m.filter(Number.isInteger) } : {}));   // 🤍 ref = 이형지북 스티커 (파일 없음)
        /* 🗑 기억해 둔 파일 번호가 휴지통 · 지워짐 (폴더를 지웠거나 · 같은 이름 폴더 합치기) = 구글 changes 가 알려 줘요 (도련 11-17 · 예전 = 번호마다 드라이브에 살아 있나 물었어요 ownLive)
           → js/drive.js 가 켤 때 · 돌아올 때 ownForgetIds(번호들) · 바뀐 것 기억이 끊겼으면 (처음 · 지움) ownForgetAllIds = 폴더에서 다시 찾아요 */
        window.ownForgetIds = ids => {
            if (!ids || !ids.size) return;
            try { const all = JSON.parse(localStorage.getItem(OWN_FILES_LS) || '{}') || {}; let ch = false; Object.values(all).forEach(o => { if (o && typeof o === 'object') Object.keys(o).forEach(k => { const v = o[k]; if (v && (ids.has(v.i) || ids.has(v.a) || [].concat(v.L || [], v.T || [], v.A || []).some(x => x && ids.has(x[1])))) { delete o[k]; ch = true; } }); }); if (ch) localStorage.setItem(OWN_FILES_LS, JSON.stringify(all)); } catch (e) {}
            const hit = M => !!M && [...M.values()].some(x => ids.has(x.id));   // 📚 나눈 목록 파일 중 하나라도
            Object.values(O.kd || {}).forEach(d => { if ((d.f && ids.has(d.f.id)) || hit(d.Lf) || hit(d.Tf)) { d.f = null; d.Lf = d.Tf = d.cn = null; d.cache = null; d.live = null; d.at = 0; } if ((d.albF && ids.has(d.albF.id)) || hit(d.Af)) { d.albF = null; d.Af = d.acn = null; d.alb = null; } });
        };
        window.ownForgetAllIds = () => { try { localStorage.removeItem(OWN_FILES_LS); } catch (e) {} };
        window.ownFresh = () => { window.ownForgetAllIds(); try { const o = JSON.parse(localStorage.getItem(OWN_PEND) || '{}') || {}; delete o[ownWho()]; localStorage.setItem(OWN_PEND, JSON.stringify(o)); } catch (e) {} O.kw = null; O.kd = {}; };   // 🆕 처음 상태 (js/drive.js freshStart · 1366)
        async function ownIdxRead(k, pre) {                                      // pre : 이미 찾은 목록 파일들 { L: [[번호, id]], T: [[번호, id]] } (ownOpenKind · null = 없음)
            ownReset();
            if (ownMode() === 'mem') { ownK(k).gone = (O.mem.gone[k] || []).slice(); return (O.mem.idx[k] || []).map(e => Object.assign({}, e, { u: e.u.slice() })); }
            const d = ownK(k);
            if (OWN_HELD.idx.has(k)) return JSON.parse(JSON.stringify(OWN_HELD.idx.get(k)));   // ⏸ 아직 안 쓴 것이 진짜 (모아 두는 중)
            if (pre === undefined && d.cache) return JSON.parse(d.cache);         // 📱 한 기기 기준 (도련 11-17) : 이 창에서 읽거나 쓴 목록 그대로 (매번 드라이브에서 새로 받지 않아요 · 다른 기기 것은 돌아올 때 drive.js checkRemote)
            const find = async () => { const dir = await ownKindDir(k, false); return dir ? ownPre(await driveList(`'${dir}' in parents and trashed=false and mimeType!='${FOLDER_MIME}' and name contains '_목록'`, 'id,name,modifiedTime')) : null; };
            let P = pre;
            if (P === undefined) { const m = ownFilesGet(k); P = m && Array.isArray(m.L) && m.L.length ? { L: m.L, T: m.T || [] } : await find(); }   // ⚡ 아는 번호면 찾지 않고 바로 (휴지통 · 지워진 번호는 changes 로 이미 잊었어요 ownForgetIds)
            const known = P => { d.Lf = new Map((P ? P.L : []).map(([n, id]) => [n, { id, b: '' }])); d.Tf = new Map((P ? P.T || [] : []).map(([n, id]) => [n, { id, b: '' }])); };   // 아는 파일 번호 = 되살려 쓸 때도 그 파일에 (같은 이름 파일이 둘 생기지 않게)
            d.cn = new Map(); d.tm = null; d.f = null; known(P);
            if (!P) return ownRescue(k, 'missing');
            const one = async ([n, id]) => { const t = await readFileText(id); if (!t.trim()) throw Object.assign(new Error('empty'), { code: 'corrupt' }); const o = await ownUnlock(t), b = JSON.stringify(o); return { n, id, o, b, r: chunkRatio(chunkBytes(b), t.length) }; };   // r = 📏 줄어드는 비율 (js/drive.js chunkRatio)
            const readAll = async P => {                                         // 동시에 읽어요 (그림 파일이 깨졌으면 그림만 없이)
                const T = await Promise.all((P.T || []).map(x => one(x).catch(e => { if (e && e.code === 'gone') return null; if (window.diag) diag('ownThumbBad', { k, n: x[0] }); return null; })));
                d.tm = {}; T.forEach(x => { if (x && x.o && x.o.m && typeof x.o.m === 'object') { Object.assign(d.tm, x.o.m); d.Tf.set(x.n, { id: x.id, b: x.b }); } });
                return Promise.all(P.L.map(one));
            };
            let R;
            try { R = await readAll(P); } catch (e) {
                if (e && e.code === 'gone') {                                     // 기억한 번호가 없어졌으면 다시 찾아요 (빈 목록으로 덮어쓰지 않게)
                    P = await find(); known(P); if (!P) return ownRescue(k, 'missing');
                    try { R = await readAll(P); } catch (e2) { if (e2 && e2.code === 'gone') return ownRescue(k, 'missing'); const r = await ownRescue(k, 'corrupt'); if (r) return r; throw e2; }
                } else { const r = await ownRescue(k, 'corrupt'); if (r) return r; throw e; }
            }
            const first = R[0];
            d.gone = ownGoneClean(window.ledgerMix ? ledgerMix('own:' + k, first.o.gone) : first.o.gone);   // 🚛 영구삭제 칸 (그 종류 _목록1.json · 도련 11-11) + 📒 장부 한 벌 (예전 파일로 바꿔치기해도 · js/drive.js)
            const gs = new Set(d.gone.map(x => x.u)), TM = d.tm || {}, L0 = [];
            R.forEach(x => {
                d.Lf.set(x.n, { id: x.id, b: x.b, r: x.r });
                ownIdxClean(x.o && x.o.list, k).forEach(e => { if (gs.has(e.id) || d.cn.has(e.id)) return; d.cn.set(e.id, x.n); const t = TM[e.id]; if (t) OWN_SIDE.forEach(q => { if (t[q] != null && e[q] == null) e[q] = t[q]; }); L0.push(e); });
            });
            d.f = { id: first.id }; d.n = L0.length;
            d.cache = JSON.stringify(L0);
            return L0;
        }
        /* 🛟 목록 되살리기 (도련 10-26 · 11-05 종류마다) : 그 종류 목록 파일이 없어졌거나 깨졌을 때만
           - 그 종류 폴더의 백업 목록(받은 때 · 바구니 미리보기 · 이름)을 바탕으로, 그 폴더에 실제로 남은 종이 파일을 모두 읽어 맞춰요 (_ 로 시작하는 목록 · 스티커첩 · 백업 파일은 빼요)
           - 백업 뒤에 받은 종이도 폴더에 있으니 다시 들어가요 · 다 써서 지운 종이는 폴더에 없으니 안 들어가요 · 쓴 칸 · 남은 수량은 종이 파일 그대로
           - 같은 종이 파일이 둘이면(옛 파일을 못 지운 채) 나중 것만 · 다른 계정 파일이라 하나도 못 풀면 되살리지 않아요 (null → 'corrupt')
           - 바인더 · 이형지 자리는 그 종류 스티커첩(또는 그 백업)이 기억해요
           - 목록이 없고 백업도 없으면 처음 쓰는 종류 → [] (한 번 보고 나면 다시 찾지 않아요) · 목록이 깨졌으면 백업이 없어도 종이 파일로 되살려요 */
        /* 종이 파일 하나 → 목록 한 칸 (되살리기 ownRescue · 🗓 빠진 종이 점검 ownOrphanHeal 이 같이 써요) · b = 예전 목록 칸 (있으면 그 표시 그대로) */
        async function ownEntOf(x, s, k, b) {
            const id = s.id, sx = s.x || {};
                const e = b ? Object.assign({}, b) : { id, at: Date.parse(x.createdTime) || Date.now(), from: s.from || 'basic', nm: s.nm || '' };
                e.f = x.id; e.k = s.k || e.k || k; e.n = s.imgs.length || 1;
                e.u = s.imgs.map((v, j) => v == null ? j : -1).filter(j => j >= 0); delete e.m;   // 🤍 이형지북 스티커는 되살리지 못해요 → 그 칸은 시트로 돌아와요
                if (s.q0) { e.q0 = s.q0; e.q = Math.max(0, +s.q || 0); }
                if (!b) {
                    if (s.ts) e.ts = 1;
                    if (s.b) e.b = s.b;
                    if (s.start) e.start = 1; if (s.via) e.via = s.via; if (s.rel) e.rel = 1;   // 🛟 종이 파일에서 되살릴 때 표시도 (도련 11-09)
                    if (sx.pad || sx.lf || sx.pp || sx.glue || sx.bg) e.x = { pad: sx.pad, lf: sx.lf, pp: sx.pp, glue: sx.glue, bg: sx.bg, w: sx.w, h: sx.h, tc: sx.tc };   // w · h · tc = 그림 메모지 크기 · 글자색
                    if (e.k === 'tape') e.th = s.imgs.find(Boolean) || '';            // 🎀 테이프 = 테이프 그림 그대로 (받을 때처럼 · 정사각형 미리보기면 책상 롤이 하얗게 보여요 · 11-11)
                    else if (e.k === 'tk' && sx.pad === 'my') e.th = s.imgs[0] || '';
                    else if (!(e.k === 'memo' && sx.pp && sx.pp !== 'img')) e.th = await ownThumb(s.imgs).catch(() => '');
                } else if (e.k === 'tape') { const u = s.imgs.find(Boolean); if (u && /^data:image\/svg/.test(u)) e.th = u; }   // 🎀 (11-11)
                else if (e.th && !e.us && e.k !== 'tk' && e.k !== 'memo') e.th = await ownThumb(s.imgs).catch(() => e.th);   // 뗀 자리가 비게
            return e;
        }
        /* 🗓 빠진 종이 점검 (도련 12-02 · js/sched.js) : 받기 중간에 끊기면 종이 파일은 생겼는데 목록에 못 들어가요 (ownAddMany = 종이 먼저 → 목록)
           → 그 종류 폴더의 종이 중 목록에 없는 것 (만든 지 3분 넘음 · 영구삭제 아님) = 목록 끝에 더해요 · 종류마다 하루 한 번 · 목록이 있을 때만 (없으면 ownRescue) */
        async function ownOrphanHeal(k) {
            const dir = await ownKindDir(k, false); if (!dir) return 0;
            const list = await ownIdxRead(k); if (!Array.isArray(list)) return 0;
            const files = (await driveList(`'${dir}' in parents and trashed=false and mimeType!='${FOLDER_MIME}'`, 'id,name,createdTime', true)).filter(x => /^[a-z0-9]+\.json$/i.test(x.name));
            const knownF = new Set(list.map(e => e.f)), knownI = new Set(list.map(e => e.id));
            const goneS = new Set((ownK(k).gone || []).map(x => x.u));
            const cand = files.filter(x => !knownF.has(x.id) && Date.now() - Date.parse(x.createdTime || 0) > 3 * 60 * 1000);
            if (!cand.length) return 0;
            const add = [];
            for (const x of cand) {
                let s; try { s = await ownUnlock(await readFileText(x.id)); } catch (e) { continue; }
                if (!s || !Array.isArray(s.imgs) || !/^[\w-]{4,40}$/.test(s.id || '') || knownI.has(s.id) || goneS.has(s.id) || (s.k && s.k !== k)) continue;
                const e = await ownEntOf(x, s, k, null); if (ownHas(e)) { add.push(e); knownI.add(s.id); }
            }
            if (!add.length) return 0;
            return ownSerial(async () => {
                const L = await ownIdxRead(k), have = new Set(L.map(e => e.id)), out = L.concat(add.filter(e => !have.has(e.id)));
                await ownIdxWrite(k, out); ownSetKind(k, out); ownTell();
                if (window.diag) diag('orphanHeal', { k, n: add.length });
                return add.length;
            });
        }
        window.ownOrphanHeal = ownOrphanHeal;
        /* 🏷 받는 중 표시 (도련 12-02 · 드라이브 요청 0) : 받기 시작 = 이 기기에 종류를 적고 · 목록까지 쓰면 지워요 → 남아 있으면 = 끊겼어요 → 그 종류만 점검 */
        const OWN_TAKING = 'diary_own_taking', OWN_TAKING_L = 'malang_own_taking';   // ☁ 드라이브 설정 (도련 12-02 : 다른 기기에서도 끊긴 받기를 이어서 점검 · 설정은 원래 묶어 올려서 요청 0)
        const takingGet = () => { const v = typeof prefGet === 'function' ? prefGet(OWN_TAKING, OWN_TAKING_L) : null; return v && Array.isArray(v.ks) ? v : null; };
        const takingSet = v => { if (typeof prefSet === 'function') prefSet(OWN_TAKING, OWN_TAKING_L, v && v.ks.length ? v : null); };
        function takingAdd(ks) { if (ownMode() !== 'drive' || (window.dvNoSave && dvNoSave())) return; const v = takingGet() || { who: O.kw || '', ks: [], at: 0 }; if (v.who !== (O.kw || '')) return; v.ks = [...new Set(v.ks.concat(ks))]; v.at = Date.now(); takingSet(v); }
        function takingDone(ks) { const v = takingGet(); if (!v || v.who !== (O.kw || '')) return; v.ks = v.ks.filter(k => !ks.includes(k)); takingSet(v); }
        if (window.schedTask) schedTask('빠진 종이', async () => {               // 🔧 끊긴 받기가 있을 때만 (평소 = 드라이브 요청 0)
            const v = takingGet(); if (!v || !v.ks.length) return true;
            if (ownMode() !== 'drive' || (window.dvNoSave && dvNoSave()) || v.who !== (O.kw || '')) return true;
            if (Date.now() - v.at < 210000) return false;                     // 방금 끊긴 것 = 종이가 3분 지나야 점검해요 (받는 중인 것과 섞이지 않게) → 조금 뒤 다시
            for (const k of v.ks.slice()) { try { await ownOrphanHeal(k); takingDone([k]); } catch (e) { console.warn('🗓 빠진 종이', k, e); return false; } }
            return true;
        });
        async function ownRescue(k, why) {
            const nk = O.kw + '|' + k;
            const none = () => { if (why === 'missing') { O.noR.add(nk); if (window.diag) diag('noList', { k }); return []; } return null; };   // 🧾 목록 없음 = 빈 목록으로 (처음 쓰는 종류)
            if (why === 'missing' && O.noR.has(nk)) return [];
            const dir = await ownKindDir(k, false); if (!dir) return none();
            let base = [], bkOk = false;
            const d0 = ownK(k), bkReal = false, tb0 = d0.tBase;                  // 🛟 백업 파일 없음 (도련 11-17) = 휴지통 목록 · 종이 파일로                                                  // 이 폴더의 진짜 백업이 있는지 (휴지통 목록은 빼고 · 아래 '방금 만든 종이뿐' 기다림에 써요 · 11-11)
            if (Array.isArray(d0.tBase)) { const tb = ownIdxClean(d0.tBase, k); tb.forEach(e => { if (!base.some(b => b.id === e.id)) base.push(e); }); if (tb.length) bkOk = true; d0.tBase = null; }   // 🗑 휴지통에 들어간 목록도 바탕으로 (받은 때 · 이름 · 바구니 미리보기)
            /* 백업도 없으면 : 그 폴더에 종이 파일이 있을 때만 종이로 되살려요 (예전엔 '처음 쓰는 종류'로 보고 빈 목록 → 종이는 남았는데 안 보이던 것 · 도련 11-06) */
            const files = (await driveList(`'${dir}' in parents and trashed=false and mimeType!='${FOLDER_MIME}'`, 'id,name,modifiedTime,createdTime')).filter(x => /^[a-z0-9]+\.json$/i.test(x.name));   // 내 종이만 (_ 목록 · 스티커첩 · 백업 · 공유하기 내-/받은- 파일은 빼요)
            if (!bkOk && !files.length) return none();                          // 종이도 없으면 = 정말 처음 쓰는 종류
            if (!bkReal && why === 'missing' && !files.some(x => Date.now() - Date.parse(x.createdTime || 0) > 10 * 60 * 1000)) { d0.tBase = tb0; if (window.diag) diag('rescueWait', { k, papers: files.length }); return none(); }   // 방금 만든 종이뿐 = 첫 종이를 받는 중 (목록이 곧 생겨요 · 10분 넘은 종이가 있을 때만 되살려요)
            if (window.ledgerMix) d0.gone = ownGoneClean(ledgerMix('own:' + k, d0.gone || []));   // 📒 장부의 영구삭제도
            const goneS = new Set((d0.gone || []).map(x => x.u)); base = base.filter(e => !goneS.has(e.id));   // 🚛 영구삭제 번호는 되살리지 않아요
            const got = new Map(); let i = 0;
            await Promise.all(Array.from({ length: 4 }, async () => {
                while (i < files.length) {
                    const x = files[i++];
                    let s; try { s = await ownUnlock(await readFileText(x.id)); } catch (e) { continue; }
                    if (!s || !Array.isArray(s.imgs) || !/^[\w-]{4,40}$/.test(s.id || '')) continue;
                    const was = got.get(s.id);
                    if (goneS.has(s.id)) continue;                                // 🚛 (못 지운 종이 파일이 남았어도)
                    if (!was || String(x.modifiedTime) > String(was.x.modifiedTime)) got.set(s.id, { x, s });
                }
            }));
            if (!bkOk && !got.size) return none();
            const list = [];
            for (const [id, { x, s }] of got) {
                const e = await ownEntOf(x, s, k, base.find(e => e.id === id));
                if (ownHas(e)) list.push(e);                                      // 🗑 버린 종이도 그대로 (백업의 bin 표시째)
            }
            list.sort((p, q) => (p.at || 0) - (q.at || 0));
            { const TM = ownK(k).tm || {}; list.forEach(e => { const t = TM[e.id]; if (t) OWN_SIDE.forEach(q => { if (t[q] != null) e[q] = t[q]; }); }); }   // 🖼 썸네일 파일이 남았으면 그림 정보도 그대로 (📚 나눈 목록)
            if (window.diag) diag('rescue', { k, why, n: list.length, papers: files.length, base: base.length });   // 🧾
            await ownIdxWrite(k, list);
            O.noR.delete(nk); ownRescueSay();
            return list;
        }
        let ownSaidT = 0;
        function ownRescueSay() {
            clearTimeout(ownSaidT);
            ownSaidT = setTimeout(() => { if (typeof showMsg === 'function') showMsg('🛟 스티커 목록 파일이 없어졌거나 깨져서 <b>백업으로 되살렸어요.</b><br><span style="font-size:12px;color:#777;">스티커는 그대로예요. 바인더 · 이형지 자리는 백업한 날로 돌아갔을 수 있어요.</span>'); }, 300);
        }
        /* ⏸ 모아 두었다가 한 번에 (도련 11-22 · js/drive.js driveHold · 📒 스티커 정리 공간에 있는 동안) : 목록 · 스티커첩을 드라이브에 바로 쓰지 않고
             이 창에만 (목록 = d.cache · 스티커첩 = OWN_HELD) → 나갈 때(driveHold(false)) · 앱을 내릴 때 한 번에 · 종이 파일(시트)은 그대로 바로 */
        const OWN_HELD = { idx: new Map(), alb: new Map(), q: false };
        const ownHeldNow = () => ownMode() !== 'mem' && !!window.driveHeld && driveHeld();
        function ownHeldLater() {
            if (OWN_HELD.q) return; OWN_HELD.q = true;
            driveLater(() => { OWN_HELD.q = false; ownSerial(async () => {
                const I = [...OWN_HELD.idx], A = [...OWN_HELD.alb]; OWN_HELD.idx.clear(); OWN_HELD.alb.clear();
                for (const [k, list] of I) await ownIdxPut(k, list).catch(e => { console.warn('⏸ 목록', k, e); OWN_HELD.idx.set(k, list); });
                for (const [k, a] of A) await ownAlbPut(k, a).catch(e => { console.warn('⏸ 스티커첩', k, e); OWN_HELD.alb.set(k, a); });
                if (OWN_HELD.idx.size || OWN_HELD.alb.size) ownHeldLater();     // 못 쓴 것 = 다음에 다시
            }); });
        }
        async function ownIdxWrite(k, list) {
            if (ownHeldNow()) { const d = ownK(k); d.cache = JSON.stringify(list); d.n = list.length; OWN_HELD.idx.set(k, JSON.parse(d.cache)); ownHeldLater(); return; }
            return ownIdxPut(k, list);
        }
        async function ownIdxPut(k, list) {
            if (ownMode() === 'mem') { O.mem.idx[k] = list.map(e => Object.assign({}, e, { u: e.u.slice() })); O.mem.gone[k] = (ownK(k).gone || []).slice(); return; }
            const d = ownK(k), dir = await ownKindDir(k, true), cn = d.cn || (d.cn = new Map()), Lf = d.Lf || (d.Lf = new Map()), Tf = d.Tf || (d.Tf = new Map());
            const split = rows => { const m = {}, lines = rows.map(e => { const o = Object.assign({}, e), t = {}; OWN_SIDE.forEach(q => { if (o[q] != null && o[q] !== '') t[q] = o[q]; delete o[q]; }); if (Object.keys(t).length) m[e.id] = t; return o; }); return { lines, m }; };   // 줄 = 글자만 · 그림 정보 = 썸네일 파일
            const listObj = (n, rows) => rows.length || n === 1 ? Object.assign({ v: 2, k, n, list: split(rows).lines }, n === 1 && d.gone && d.gone.length ? { gone: d.gone } : {}) : null;   // 🚛 영구삭제 칸도 _목록1.json 에 (영원히)
            const lock = async (M, n, obj) => { const b = JSON.stringify(obj), cur = M.get(n); if (cur && cur.b === b) return null; return { b, raw: chunkBytes(b), up: await ownLock(obj) }; };   // 바뀐 파일만 잠가 봐요
            const { by, sealed } = await chunkFit(over => chunkPlace(list, e => e.id, cn, [...Lf.keys()], e => { const o = Object.assign({}, e); OWN_SIDE.forEach(q => { delete o[q]; }); return chunkBytes(JSON.stringify(o)); }, chunkLim(Lf, over)),
                (n, rows) => lock(Lf, n, listObj(n, rows)), cn);                  // 📚 나눠 담기 공통 (js/drive.js · 📏 비율 · 빗나가면 다시)
            const put = async (M, n, name, obj, x) => {                           // 바뀐 파일만 · obj 없음 = 다 빠진 파일 지우기 · x = 이미 잠근 것
                const cur = M.get(n);
                if (!obj) { if (cur) { try { await driveKill(cur.id); } catch (e) { console.warn('📚 빈 목록 파일 지우기', name, e); } M.delete(n); } return; }
                if (x === undefined) x = await lock(M, n, obj); if (!x) return;
                const b = x.b, body = x.up; let saved;
                try { saved = await driveUpsert(dir, name, cur && cur.id, body); }
                catch (e) { if (!(e && e.code === 'gone')) throw e; saved = await driveUpsert(dir, name, null, body); }
                M.set(n, { id: saved.id, b, r: chunkRatio(chunkBytes(b), body.length) });
            };
            const ns = [...new Set([1, ...by.keys(), ...Lf.keys(), ...Tf.keys()])].sort((a, b) => a - b);
            for (const n of ns) {
                const rows = by.get(n) || [], m = split(rows).m;
                await put(Lf, n, ownIdxName(n), listObj(n, rows), by.has(n) ? sealed.get(n) : undefined);
                await put(Tf, n, ownThName(n), Object.keys(m).length ? { v: 1, k, n, m } : null);
            }
            d.f = Lf.get(1) ? { id: Lf.get(1).id } : null; ownFilesNow(k); d.cache = JSON.stringify(list);
            if (window.diag && d.n != null && list.length < d.n - 1) diag('shrink', { k, from: d.n, to: list.length });   // 🧾 목록이 한꺼번에 줄었어요 (다 쓴 종이 하나씩은 괜찮아요)
            d.n = list.length;
        }
        async function ownFileNew(sheet) {
            const body = await ownLock(sheet);
            if (ownMode() === 'mem') { const id = 'm' + ownRid(); O.mem.files.set(id, body); return id; }
            const dir = () => ownKindDir(sheet.k || 'seal', true);   // 종류 폴더 (말랑달콤 / 씰 …)
            let saved;
            try { saved = await driveUpsert(await dir(), ownRid() + '.json', null, body); }
            catch (e) { if (!(e && e.code === 'gone')) throw e; drive.folderIds.delete(ownDirKey(sheet.k || 'seal')); saved = await driveUpsert(await dir(), ownRid() + '.json', null, body); }
            ownFileKeep(saved.id, sheet);
            return saved.id;
        }
        /* 📄 종이 파일은 고치지 않아요 (바뀌면 새 파일 + 옛 파일 지우기) → 한 번 읽거나 만든 종이는 이 창에 기억 (도련 11-17 · 마테를 누를 때마다 받지 않게) */
        const OWN_FC = new Map();
        window.ownForgetDir = (pathKey, fid) => {                              // 🔔 다른 기기가 이 종류 폴더 파일을 바꿨어요 (drive.js refreshChanged) → 다음에 쓸 때 새로 읽어요
            const ks = OWN_KS.filter(k => ownDirKey(k) === pathKey); if (!ks.length) return false;
            OWN_FC.delete(fid);
            ks.forEach(k => { const d = ownK(k); d.cache = null; d.live = null; d.at = 0; d.alb = null; ownFilesSet(k, null); });   // 📚 다른 기기가 목록 파일을 새로 나눴을 수도 → 다음엔 폴더에서 다시 찾아요
            if (typeof ownMerge === 'function') try { ownMerge(); } catch (e) { }
            return true;
        };
        function ownFileKeep(fid, sheet) { try { OWN_FC.set(fid, JSON.stringify(sheet)); if (OWN_FC.size > 300) OWN_FC.delete(OWN_FC.keys().next().value); } catch (e) { } }
        async function ownFileRead(fid) {
            if (ownMode() === 'mem') { const t = O.mem.files.get(fid); if (t == null) { const er = new Error('gone'); er.code = 'gone'; throw er; } return ownUnlock(t); }
            if (OWN_FC.has(fid)) return JSON.parse(OWN_FC.get(fid));
            const s = await ownUnlock(await readFileText(fid));
            ownFileKeep(fid, s);
            return s;
        }
        /* 🔥 완전 삭제 : 휴지통 · 옛 버전 기록에도 남지 않아요 (DELETE) */
        async function ownFileKill(fid) {
            if (!fid) return;
            if (window.diag && ownMode() !== 'mem') diag('kill', { id: fid });   // 🧾 완전 삭제 (js/drive.js diag)
            if (ownMode() === 'mem') { O.mem.files.delete(fid); return; }
            OWN_FC.delete(fid);
            const res = await gfetch(`${DRIVE_API}/${fid}`, { method: 'DELETE' });
            if (!res.ok && res.status !== 404) throw await driveFail(res, 'delete');
        }
        /* 🤍 이형지북 스티커 = 그림 파일을 따로 만들지 않아요 (도련 11-21 '스티커 하나 붙일 때마다 파일이 생겨요 · 비효율' · 그림은 원래 시트에 그대로 · 어디 있는지만 적어요)
             · 목록 한 줄 { id, n: 1, rel: 1, ref: { s: 원래 시트 id, c: 칸 } } (f 없음) · 이형지북 자리 = _스티커첩 it { s: 그 줄 id } (예전과 같아요)
             · 원래 시트 줄 m = [이형지북에 가 있는 칸] (u 에도 들어 있어요 = 바구니 · 정리 책상에선 빈 칸) · 그 칸 그림은 시트 파일에 그대로
             · 다이어리에 붙여 다 쓰면 그때 시트에서 그 칸 그림을 지워요 (ownRefSpend) · 시트는 m 이 남아 있으면 다 써도 목록에 남아요 (바구니엔 안 보여요) */
        const ownMoved = e => Array.isArray(e && e.m) ? e.m : [];
        const ownUsedOf = (s, e) => [...new Set(s.imgs.map((v, i) => v == null ? i : -1).filter(i => i >= 0).concat(ownMoved(e)))].sort((a, b) => a - b);   // 빈 칸 = 쓴 칸 + 이형지북에 가 있는 칸
        const ownMask = (s, e) => { const m = ownMoved(e); return m.length ? s.imgs.map((v, i) => m.includes(i) ? null : v) : s.imgs; };   // 보이는 그림 (이형지북에 가 있는 칸은 비워요)
        const ownEnd = e => e.u.length >= e.n && !ownMoved(e).length;            // 다 썼고 이형지북에 가 있는 칸도 없어요 = 종이째 사라져요
        const ownGoneErr = () => Object.assign(new Error('gone'), { code: 'gone' });
        async function ownEntSheet(e, list) {                                   // 줄 → 종이 (🤍 이형지북 스티커 = 원래 시트의 그 칸으로 만든 한 칸짜리)
            if (!e.ref) return ownFileRead(e.f);
            const src = list.find(x => x.id === e.ref.s); if (!src) throw ownGoneErr();
            const s = await ownFileRead(src.f), c = e.ref.c, img = s.imgs[c]; if (img == null) throw ownGoneErr();
            return Object.assign({ v: 1, id: e.id, k: e.k, from: e.from || s.from || 'basic', rel: 1, nm: s.nm || '', ts: s.ts ? 1 : 0, baked: !!s.baked, imgs: [img], wh: [(s.wh || [])[c] || [0, 0]], x: {} }, s.b ? { b: s.b } : {});
        }
        async function ownRefSpend(list, e, kills) {                            // 🤍 이형지북 스티커를 다 썼어요 (또는 버렸어요) → 원래 시트에서 그 칸을 진짜로 지워요
            const src = e.ref && list.find(x => x.id === e.ref.s); if (!src) return;
            const c = e.ref.c; src.m = ownMoved(src).filter(i => i !== c); if (!src.m.length) delete src.m;
            let s; try { s = await ownFileRead(src.f); } catch (er) { if (er && er.code === 'gone') return; throw er; }
            await ownGhostCell(s, c);
            src.u = ownUsedOf(s, src);
            if (ownEnd(src)) { list.splice(list.indexOf(src), 1); O.spent.add(src.id); kills.push(src.f); }
            else { const old = src.f; src.f = await ownFileNew(s); kills.push(old); }
        }

        /* ---------- 차례대로 (한 기기 안에서 겹치지 않게) ---------- */
        function ownSerial(fn) { const p = O.q.then(fn, fn); O.q = p.catch(() => {}); return p; }
        /* 🎀 테이프 무늬 고치기 (11-11 · 도련 : 책상 마테 롤이 어느 순간 하얗게) : 예전 되살리기(ownRescue)가 테이프 th 를 정사각형 미리보기로 바꿔 저장했어요
           → 테이프 th 가 테이프 그림(svg)이 아니면 그 종이 파일의 그림으로 되돌려 목록에 저장 (계정마다 한 번 · js/desktape.js 가 불러요) */
        let ownTapeFixed = '';
        async function ownTapeFix() {
            const key = O.kw + '|' + ownMode(); if (!O.kw || ownTapeFixed === key) return 0; ownTapeFixed = key;
            return ownSerial(async () => {
                await ownKindDirs(['tape']);
                const list = await ownIdxRead('tape'); if (!Array.isArray(list)) return 0;
                let n = 0;
                for (const e of list) {
                    if (e.k !== 'tape' || !e.f || /^data:image\/svg/.test(e.th || '') || !ownAlive(e)) continue;
                    let sh; try { sh = await ownFileRead(e.f); } catch (er) { continue; }
                    const u = sh && Array.isArray(sh.imgs) && sh.imgs.find(Boolean);
                    if (u && /^data:image\/svg/.test(u) && u !== e.th) { e.th = u; n++; }
                }
                if (!n) return 0;
                await ownIdxWrite('tape', list); ownIdxApply('tape', list);
                if (window.diag) diag('tapeTh', { n });                               // 🧾 몇 롤을 고쳤는지
                setTimeout(ownTell, 0);
                return n;
            }).catch(e => { ownTapeFixed = ''; console.warn('🎀 테이프 무늬 고치기', e); return 0; });
        }
        function ownTell() { O.subs.forEach(fn => { try { fn(); } catch (e) {} }); }
        function ownOnChange(fn) { O.subs.add(fn); return () => O.subs.delete(fn); }
        function ownReady() {
            const m = ownMode();
            if (!m) { const er = new Error('ready'); er.code = 'ready'; throw er; }
            if (!window.crypto || !crypto.subtle) { const er = new Error('crypto'); er.code = 'crypto'; throw er; }
            ownReset();
        }

        /* ---------- 📋 바구니 목록 (새것 먼저 · 쓰는 중인 칸은 이 기기에서 바로 빠져 보여요) ----------
           ks = 읽을 종류 (한 종류 · 여러 종류 · 없으면 모든 종류) · 결과 = 그 종류들의 남은 종이 */
        async function ownList(force, ks) {
            ownReady(); ks = ownKs(ks);
            const fresh = k => O.kd[k] && O.kd[k].live && performance.now() - O.kd[k].at < OWN_FRESH;
            if (!force && ks.every(fresh)) return ownPick(ks);
            return ownSerial(async () => {
                await ownKindDirs(ks);
                await Promise.all(ks.map(async k => ownIdxApply(k, await ownIdxRead(k))));
                return ownPick(ks);
            });
        }
        function ownIdxApply(k, list) {                                          // 이 기기에서 쓰는 중인 칸 · 수량을 빼고 기억해요 (ownSetKind 가 얹어요)
            const pend = ownPendGet();
            ownSetKind(k, list);
            if (pend.some(p => !p.h) && O.replayed !== O.kw) { O.replayed = O.kw; setTimeout(ownReplay, 0); }   // 지난번에 다 못 지운 칸 이어서
            return O.kd[k].live;
        }
        /* ⚡ 목록 · 스티커첩 파일 번호를 기억해요 (계정 · 종류마다 · 도련 10-25) : 다음에 열 때 폴더 찾기 · 파일 찾기 없이 바로 읽어요
           다른 기기가 바꾼 것 · 지운 것은 구글 changes 로 (js/drive.js · 도련 11-17 · 예전 '뒤에서 한 번 더 찾아보기' 없앰) */
        const OWN_FILES_LS = 'malang_own_files4';                           // 4 : 종류마다 (11-05 · 예전 번호를 쓰지 않게)
        const ownFilesGet = k => { try { const o = (JSON.parse(localStorage.getItem(OWN_FILES_LS) || '{}') || {})[O.kw]; return (o && o[k]) || null; } catch (e) { return null; } };
        function ownFilesSet(k, v) { try { const all = JSON.parse(localStorage.getItem(OWN_FILES_LS) || '{}') || {}; const o = all[O.kw] && typeof all[O.kw] === 'object' ? all[O.kw] : (all[O.kw] = {}); o[k] = v; localStorage.setItem(OWN_FILES_LS, JSON.stringify(all)); } catch (e) {} }
        const ownFilesNow = k => { const d = ownK(k), ids = M => M ? [...M].sort((a, b) => a[0] - b[0]).map(([n, x]) => [n, x.id]) : []; ownFilesSet(k, { i: d.f ? d.f.id : '', a: d.albF ? d.albF.id : '', L: ids(d.Lf), T: ids(d.Tf), A: ids(d.Af) }); };   // 📚 나눈 목록 파일 번호들
        /* ⚡ 바구니 열기 : 그 종류의 목록 파일 · 스티커첩 파일을 동시에 읽어요 · ks = 열 종류 (없으면 모든 종류 · 🍽 오늘 쓸 스티커처럼) */
        async function ownOpen(force, ks) {
            ownReady(); ks = ownKs(ks);
            const fresh = k => { const d = O.kd[k]; return d && d.live && d.alb && performance.now() - d.at < OWN_FRESH; };
            const kept = k => { const d = O.kd[k]; return d && d.live && d.alb; };   // 🗄️ force 'keep' = 서랍 열기 (도련 11-17 : 열 때마다 드라이브 요청 X) · 이 창에서 읽은 목록 · 스티커첩이 있으면 그대로 (시간 상관없이 · 📱 한 기기 기준 · 다른 기기 것은 돌아올 때 drive.js checkRemote → ownForgetDir 가 비워요) · 못 올린 쓰기는 alb = null 로 비워 다시 읽어요
            if (force === 'keep') { if (ks.every(kept)) return { list: ownPick(ks), album: ownAlbPick(ks) }; force = true; }
            if (!force && ks.every(fresh)) return { list: ownPick(ks), album: ownAlbPick(ks) };
            return ownSerial(async () => {
                await ownKindDirs(ks);
                await Promise.all(ks.map(ownOpenKind));
                return { list: ownPick(ks), album: ownAlbPick(ks) };
            });
        }
        async function ownOpenKind(k) {
            const d = ownK(k);
            const mem = ownMode() !== 'mem' ? ownFilesGet(k) : null;
            if (mem && Array.isArray(mem.L) && mem.L.length) {                     // ⚡ 기억한 번호로 바로 (둘 다 동시에)
                const hasA = Array.isArray(mem.A) && mem.A.length;
                const [list, alb] = await Promise.all([ownIdxRead(k, { L: mem.L, T: mem.T || [] }), ownAlbRead(k, hasA ? { A: mem.A } : null)]).catch(() => [null, null]);   // 🗑 휴지통 · 지워진 번호는 changes 로 이미 잊었어요 (js/drive.js ownForgetIds · 예전 살아 있나 묻기 · 뒤에서 폴더 다시 보기 ownFilesCheck 는 없앴어요 · 도련 11-17)
                if (list && d.f && (!hasA || d.albF)) {
                    d.alb = ownAlbumClean(alb, null); ownIdxApply(k, list); if (window.mineSoon) mineSoon();   /* 📦 불러온 📒 🤍 책도 실물로 (js/mine.js) */
                    return;
                }
            }
            let pi, pa;                                                          // 목록 · 스티커첩 파일을 한 번에 찾아요
            if (ownMode() !== 'mem') {
                const dir = await ownKindDir(k, false);
                if (!dir) { pi = pa = null; }
                else {
                    const fs = await driveList(`'${dir}' in parents and trashed=false and mimeType!='${FOLDER_MIME}' and (name contains '_목록' or name contains '_스티커첩')`, 'id,name,modifiedTime,size');   // 📚 나눈 목록 · 썸네일 · 스티커첩 = 한 번에
                    pi = ownPre(fs); pa = ownAlbPre(fs);
                }
            }
            const [list, alb] = await Promise.all([ownIdxRead(k, pi), ownAlbRead(k, pa)]);   // 동시에 읽어요
            d.alb = ownAlbumClean(alb, null); ownIdxApply(k, list); if (window.mineSoon) mineSoon();   /* 📦 불러온 📒 🤍 책도 실물로 (js/mine.js) */
            if (ownMode() !== 'mem') ownFilesNow(k);
        }
        const ownLeft = e => e.q0 ? e.q : e.n - e.u.length;
        const ownQtyLeft = id => { const e = O.idx && O.idx.find(x => x.id === id); return e ? (e.q0 ? e.q : ownLeft(e)) : 0; };

        /* ---------- ➕ 새 종이 넣기 (받기 · 만들기 · 나중에 사기) ----------
           sheet : { k, from, nm, ts, baked, imgs, wh } · meta : { us (kit 그림 주소) · th (작은 그림) } → id */
        /* 📦 여러 장을 한 번에 (도련 11-04 · 처음 선물 테이프 10롤 = 하나씩이면 드라이브 30번 · 10초 넘게) : 종이 파일은 동시에 만들고 · 종류마다 목록은 한 번만 읽고 써요 → [id …] */
        async function ownAddMany(items) {
            if (window.shopTryOn && shopTryOn()) throw shopTryErr();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
            ownReady();
            const built = items.map(([sheet, meta]) => ownBuild(sheet, meta));
            return ownSerial(async () => {
                const one = b => ownFileNew(b.full).catch(e => { console.warn('📦 종이 만들기', e); return ''; });
                const ks = [...new Set(built.map(b => b.ent.k))];
                takingAdd(ks);                                                    // 🏷 받는 중 (끊기면 다음에 그 종류만 점검)
                const firsts = ks.map(k => built.find(b => b.ent.k === k));             // 종류마다 첫 장 = 종류 폴더를 만들어요 (동시에 만들면 폴더가 둘 생겨요)
                const f0 = await Promise.all(firsts.map(one));
                firsts.forEach((b, i) => { b.ent.f = f0[i]; });
                await Promise.all(built.filter(b => !firsts.includes(b)).map(async b => { b.ent.f = await one(b); }));
                const ok = built.filter(b => !!b.ent.f);
                const done = new Set();
                try {
                    for (const k of ks) {
                        const mine = ok.filter(b => b.ent.k === k); if (!mine.length) continue;
                        const list = await ownIdxRead(k), have = new Set(mine.map(b => b.ent.id));
                        const out = list.filter(x => !have.has(x.id)).concat(mine.map(b => b.ent));
                        await ownIdxWrite(k, out);
                        ownSetKind(k, out); done.add(k);
                    }
                } catch (e) { takingDone([...done]); ok.filter(b => !done.has(b.ent.k)).forEach(b => ownFileKill(b.ent.f).catch(() => {})); if (done.size) ownTell(); throw e; }   // 목록에 못 넣은 종류의 종이 파일만 치워요
                takingDone(ks);
                ownTell();
                return built.map(b => b.ent.f ? b.id : null);
            });
        }
        async function ownTakeMany(ds) {                                         // ownTake 여러 장 (같은 모양)
            if (window.shopTryOn && shopTryOn()) throw shopTryErr();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
            const items = [];
            for (const d of ds) {
                const imgs = (d.imgs || []).slice(), th = d.th || (d.us || d.noTh ? '' : await ownThumb(imgs.filter(Boolean), d.thSize));
                items.push([{ k: d.k, from: d.from || 'basic', start: d.start, via: d.via, by: d.by, nm: d.nm, ts: d.ts, baked: d.baked, imgs, wh: d.wh || (d.k === 'seal' || d.k === 'piece' ? await ownSizes(imgs) : []), x: d.x, q0: d.q0, b: d.b, L: d.L }, Object.assign({}, d.us ? { us: d.us } : {}, th ? { th } : {})]);
            }
            return ownAddMany(items);
        }
        function ownBuild(sheet, meta) {                                         // 종이 · 목록 한 칸 만들기 (저장 전)
            const id = ownRid(), imgs = sheet.imgs.slice(0, 150);   // 시트 하나 = 그림 150장까지 (elements.js KIT_MAX 와 같게 · 도련 11-04)
            const full = { v: 1, id, k: sheet.k || 'seal', from: sheet.from || 'basic', nm: sheet.nm || '', ts: sheet.ts ? 1 : 0, baked: !!sheet.baked, imgs, wh: sheet.wh || [], x: sheet.x || {} };
            const L = sheet.L && Array.isArray(sheet.L.b) && sheet.L.b.length === imgs.length ? Object.assign({ r: +sheet.L.r, b: sheet.L.b.map(v => v.map(n => Math.round(n * 1e5) / 1e5)) }, +sheet.L.hm > 0 ? { hm: +sheet.L.hm } : {}) : null;   // 🗺️ 시트 배치 그대로 (도련 10-29)
            if (L) full.L = L;
            const ent = { id, f: '', k: full.k, n: imgs.length, u: [], at: Date.now(), from: full.from, nm: full.nm };
            const q0 = sheet.q0 || (full.from === 'mine' ? OWN_MINE_Q[full.k] : 0);
            if (q0) { full.q0 = full.q = q0; ent.q0 = ent.q = q0; }
            if (full.ts) ent.ts = 1;
            if (sheet.start) full.start = ent.start = 1;                          // 🎁 처음받기 (도련 11-09 · 분류는 basic)
            if (sheet.via) full.via = ent.via = String(sheet.via);
            if (sheet.by) full.by = ent.by = String(sheet.by).slice(0, 40);      // 📥 공유로 준 사람 (닉네임)                // 🎁 선물 종류 (capsule · season · event · person · all)
            if (sheet.b) full.b = sheet.b;                                        // 🛟 되살릴 때 들어갈 바구니 (😀 이모지)
            if (meta && meta.us) ent.us = meta.us.slice(0, 150);
            if (L) ent.L = L;                                                     // 바구니 카드도 배치 그대로
            if (meta && meta.th) ent.th = meta.th;
            if (sheet.b) ent.b = sheet.b;                                         // 들어갈 바구니 (😀 이모지는 씰이지만 이모지 바구니로)
            if (sheet.x && (sheet.x.pad || sheet.x.lf || sheet.x.pp || sheet.x.glue || sheet.x.bg || sheet.x.dz)) ent.x = { pad: sheet.x.pad, lf: sheet.x.lf, pp: sheet.x.pp, glue: sheet.x.glue, bg: sheet.x.bg, w: sheet.x.w, h: sheet.x.h, tc: sheet.x.tc, dz: sheet.x.dz };   // dz = 🖨 뽑은 도안 id (다 쓰거나 버려야 다시)
            return { id, full, ent };
        }
        async function ownAdd(sheet, meta) {
            if (window.shopTryOn && shopTryOn()) throw shopTryErr();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
            ownReady();
            if (sheet && sheet.from === 'mine' && ownDesignOnly() && !(meta && (meta.noDesign || meta.print))) {   // 📱 폰 작업실도 같은 규칙 (도련 11-14 · ownDesignOnly)   // 📱 태블릿에서 만든 것 = 📐 도안만 (서랍은 🖨 프린터에서 · 도련 11-14)
                const did = await ownDesignSave(sheet, meta); ownAdd.design = did; ownTell(); return 'design:' + did;
            }
            const { id, full, ent } = ownBuild(sheet, meta);
            return ownSerial(async () => {
                takingAdd([ent.k]);                                               // 🏷 받는 중 (끊기면 다음에 그 종류만 점검)
                ent.f = await ownFileNew(full);
                try {
                    const list = await ownIdxRead(ent.k);                         // 다른 기기가 고친 목록 위에 더해요 (그 종류 목록만)
                    const at = list.findIndex(x => x.id === ent.id);              // 🛟 되살리면서 이미 들어갔으면 바꿔 끼워요
                    if (at >= 0) list.splice(at, 1);
                    list.push(ent);
                    await ownIdxWrite(ent.k, list);
                    ownSetKind(ent.k, list);
                } catch (e) { ownFileKill(ent.f).catch(() => {}); throw e; }   // 목록에 못 넣었으면 종이 파일도 치워요 (🏷 받는 중 표시는 남겨 둬요 = 다음에 점검)
                takingDone([ent.k]);
                ownTell();
                if (sheet.from === 'mine' && !(meta && meta.noDesign)) ownDesignSave(sheet, meta).then(() => ownTell(), e => console.warn('📐 도안', e));   // ✂️ 만든 것 = 도안도 저절로 (도련 11-09)
                return id;
            });
        }

        /* ---------- 📐 내 도안 (도련 11-09) : 작가는 틀을 가지고 있어요
           - ✂️ 내가 만든 스티커(from 'mine')는 만들 때 도안이 저절로 하나 생겨요 → 말랑달콤 / 도안 / 내-<시각>.json (js/coll.js 모음 · 내-목록N.json)
           - 도안은 쓰는 물건이 아니라 안 사라져요 · 🧺 서랍의 종이만 쓰면 사라져요 (현실 : 원본 파일은 남고 인쇄한 스티커는 쓰면 끝)
           - 📄 한 장 더 찍기 = 도안 그대로 새 종이 한 장 (수량 = 처음 만든 것과 같아요 · OWN_MINE_Q) · 🗑 도안 버리기 = 다시 못 찍어요 (서랍의 종이는 그대로)
           - 📤 공유는 종이만 (받은 사람은 도안이 없어요 · 다 쓰면 끝) · ☁ 구글로 이동 때는 따라가요 (말랑달콤 폴더째)
           - 한 칸 : { id, th, x: { k 종류, nm 이름 } } · 원본 : { v: 1, sheet : ownAdd 에 넣은 종이 (수량 · 쓴 칸 없이), meta : { th } } */
        const ownDesignColl = () => window.collOf && typeof DIRS !== 'undefined' ? collOf(dirPath(DIRS.design), '내-') : null;
        async function ownDesignSave(sheet, meta) {
            if (window.shopTryOn && shopTryOn()) throw shopTryErr();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
            const C = ownDesignColl(); if (!C) return '';
            const s = { k: sheet.k || 'seal', from: 'mine', nm: sheet.nm || '', ts: sheet.ts ? 1 : 0, baked: !!sheet.baked, imgs: (sheet.imgs || []).slice(0, 150), wh: sheet.wh || [], x: sheet.x || {} };
            ['L', 'b', 'q0'].forEach(k => { if (sheet[k] != null) s[k] = sheet[k]; });
            const th = (meta && meta.th) || '';
            return collAdd(C, { v: 1, sheet: s, meta: th ? { th } : {} }, th, { k: s.k, nm: s.nm });
        }
        async function ownDesigns(k) {                                           // 그 종류의 도안 (새것부터)
            const C = ownDesignColl(); if (!C) return [];
            return (await collAll(C)).filter(e => e && e.x && (!k || e.x.k === k)).sort((a, b) => (+b.id || 0) - (+a.id || 0));
        }
        async function ownDesignPrint(id) { if (window.shopTryOn && shopTryOn()) throw shopTryErr();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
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
        async function ownDesignDrop(id) { if (window.shopTryOn && shopTryOn()) throw shopTryErr(); const C = ownDesignColl(); if (C) await collRemove(C, id); }   // 📐 도안 버리기 = 바로 영구 삭제 (도련 11-29)
        window.ownDesigns = ownDesigns; window.ownDesignPrint = ownDesignPrint; window.ownDesignDrop = ownDesignDrop;

        /* ---------- 📂 종이 한 장 열기 : 늘 드라이브의 지금 모습 (다른 기기에서 쓴 칸은 비어 있어요) ---------- */
        async function ownSheet(id, moved) {                                    // moved = 🤍 칸이 모두 이형지북에 가 있는 시트도 (↩ 제자리로 돌려놓을 때 · basket.js abRelBack)
            ownReady();
            return ownSerial(async () => {
                const k = await ownFindKind(id); if (!k) { ownTell(); return null; }
                const list = await ownIdxRead(k);
                ownSetKind(k, list);
                const e = list.find(x => x.id === id);
                if (!e || !(ownAlive(e) || (moved && !e.bin && ownMoved(e).length))) { ownTell(); return null; }
                let s;
                try { s = await ownEntSheet(e, list); } catch (er) { if (er && er.code === 'gone') { ownTell(); return null; } throw er; }
                for (const c of ownMoved(e)) await ownGhostCell(s, c);             // 🤍 이형지북에 가 있는 칸은 빈 칸으로 · 뗀 자리는 그림 모양 (도련 11-23 · 네모 아니게)
                for (const p of ownPendGet()) { if (p.s !== id) continue; if (p.q) s.q = Math.max(0, (s.q || 0) - p.q); else await ownGhostCell(s, p.k); }   // 이 기기에서 쓰는 중인 칸 · 수량
                const pp = ownPendGet().find(p => p.p && p.s === id);               // 📄 완료 전에 오린 모조지 = 이 기기의 남은 종이로
                if (pp) { const r = await ownPaperGet(id); if (r && r.img) { s.imgs = [r.img]; s.x = Object.assign({}, s.x, { grained: 1 }, r.a0 && !(s.x && s.x.a0) ? { a0: r.a0 } : {}); } if (pp.left <= OWN_PAPER_END) return null; }
                if (s.q0 && s.q <= 0) return null;
                return { e, s };
            });
        }

        /* ---------- ✂️ 한 칸 쓰기 (페이지에 붙고 저장된 순간) ----------
           el : 붙은 페이지 요소 (다른 기기에서 이미 쓴 칸이면 페이지에서 빼요) */
        /* 📄 완료 전 모조지 = 남은 종이 그림을 이 기기(IndexedDB)에 · 종이마다 마지막 것 하나 (도련 11-14) */
        let ownPdbP = null;
        const ownPdb = () => (window.dvNoSave && dvNoSave()) ? Promise.resolve(memIdb('mallang-ownpaper')) : ownPdbP || (ownPdbP = new Promise(ok => { try { const r = indexedDB.open('mallang-ownpaper', 1); r.onupgradeneeded = () => r.result.createObjectStore('d'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch (e) { ok(null); } }));   // 🫧 로그인 없이 = 메모리 (도련 12-02)
        async function ownPdTx(mode, fn) { const d = await ownPdb(); if (!d) throw new Error('idb'); return new Promise((ok, no) => { try { const t = d.transaction('d', mode), r = fn(t.objectStore('d')); t.oncomplete = () => ok(r ? r.result : true); t.onerror = t.onabort = () => no(t.error); } catch (e) { no(e); } }); }
        const ownPdKey = id => (O.kw || ownWho()) + '|' + id;
        const OWN_PC = new Map();                                                // 📄 남은 종이 그림 (이 기기 · 방금 것 기억 = 임시보관 때 기다리지 않고 바로 담아요)
        const ownPaperPut = (id, r) => { const v = Object.assign({ at: Date.now() }, r); OWN_PC.set(id, v); return ownPdTx('readwrite', st => st.put(v, ownPdKey(id))); };
        const ownPaperGet = id => ownPdTx('readonly', st => st.get(ownPdKey(id))).then(r => { if (r && !OWN_PC.has(id)) OWN_PC.set(id, r); return r; }).catch(() => null);
        const ownPaperDel = id => { OWN_PC.delete(id); return ownPdTx('readwrite', st => st.delete(ownPdKey(id))); };
        function ownPendGet() { try { const o = JSON.parse(localStorage.getItem(OWN_PEND) || '{}'); return Array.isArray(o[O.kw || ownWho()]) ? o[O.kw || ownWho()] : []; } catch (e) { return []; } }
        function ownPendSet(arr) {
            if (ownMode() === 'mem') return;                                    // 👀 구경만은 남기지 않아요
            try { const o = JSON.parse(localStorage.getItem(OWN_PEND) || '{}'); if (arr.length) o[O.kw] = arr; else delete o[O.kw]; localStorage.setItem(OWN_PEND, JSON.stringify(o)); } catch (e) {}
        }
        function ownUse(id, k, el) { return ownOp(id, { k }, el); }                     // 칸 하나
        function ownQty(id, q, el) { return ownOp(id, { q: Math.max(1, Math.round(q)) }, el); }   // 수량 (테이프 길이 · 떡메 · 메모지 · 속지)
        function ownPaper(id, img, th, left, el, a0) { return ownOp(id, { img, th, left, a0 }, el); }   // 📄 모조지 : 남은 종이 그림으로 바꾸기 (left : 남은 비율)
        function ownOp(id, op, el) {
            ownReset();
            if (window.pgDoneNow && pgDoneNow()) { if (window.pgBlock) pgBlock(); return Promise.resolve(false); }   // ✅ 완료한 페이지 = 더 못 붙여요 (js/pagedone.js)
            if (window.dgDone) dgDone();                                             // 🩷 처음 붙였으면 다꾸하는 법 메모는 끝 (js/dkguide.js)
            const hk = window.pgHoldKey ? pgHoldKey() : '';                     // 📄 모조지도 (도련 11-14 : 남은 종이 그림은 이 기기 IndexedDB 에)   // ✅ 완료 전 다이어리 페이지 = 쓴 칸은 이 기기에만 적어 두고 ✅ 완료할 때 한꺼번에 (ownCommit · 도련 11-14 : 드라이브 요청 줄이기)
            if (op.img == null) {                                                 // 칸 · 수량은 끊겨도 다음에 이어서 지워요 (이 기기에 기억)
                const pend = ownPendGet();
                const kk = ownKindOf(id);                                          // 종류도 기억해요 (이어서 지울 때 그 종류 목록만 읽게)
                if (op.q) pend.push(Object.assign({ s: id, q: op.q, t: Date.now(), n: ownRid(), kk }, hk ? { h: hk } : {}));
                else if (!pend.some(p => p.s === id && p.k === op.k)) pend.push(Object.assign({ s: id, k: op.k, t: Date.now(), kk }, hk ? { h: hk } : {}));
                ownPendSet(pend); op.n = op.q ? pend[pend.length - 1].n : '';
            } else if (hk) {                                                      // 📄 모조지 완료 전 : 마지막 남은 종이만 기억 (그림 = 이 기기 · 표시 = 이 기기 목록)
                const pend = ownPendGet().filter(p => !(p.p && p.s === id && p.h === hk));
                pend.push({ s: id, p: 1, h: hk, kk: ownKindOf(id), t: Date.now(), th: op.th || '', left: op.left, a0: op.a0 || 0 });
                ownPendSet(pend);
                ownPaperPut(id, { h: hk, img: op.img, th: op.th || '', left: op.left, a0: op.a0 || 0 }).catch(e => console.warn('📄 모조지 이 기기 보관', e));
            }
            if (O.idx) {                                                          // 이 기기에서는 바로 빠져 보여요
                const e = O.idx.find(x => x.id === id);
                if (e) { if (op.q) e.q = Math.max(0, e.q - op.q); else if (op.img != null) { if (op.th) e.th = op.th; if (op.left <= OWN_PAPER_END) { e.q0 = 1; e.q = 0; } } else if (!e.u.includes(op.k)) e.u.push(op.k); if (!ownHas(e)) O.spent.add(id); }
                OWN_KS.forEach(k => { const d = O.kd[k]; if (d && d.live) d.live = d.live.filter(ownAlive); }); ownMerge(); ownTell();
            }
            if (hk) return Promise.resolve(true);                                // ✅ 완료 전 = 드라이브는 아직 그대로 (이 기기 화면에서만 빠져 보여요)
            const kk = ownKindOf(id);
            return ownSerial(() => ownSpend(id, op, el, kk));
        }
        /* ✅ 다이어리 페이지 완료 (도련 11-14 · js/pagedone.js) : 그 페이지에서 쓴 칸 · 수량(h = 페이지 키)을 종이마다 한 번에 드라이브에
           - 종류마다 목록 1번 읽기 + 종이마다 1번 읽고 1번 새로 쓰기 + 옛 종이 지우기 + 목록 1번 쓰기 (한 장씩 할 때보다 요청이 아주 적어요)
           - 실패하면 throw : 그 칸들은 이 기기에 그대로 남아요 (ownUnhold 로 풀면 ownReplay 가 인터넷이 되면 이어서 지워요)
           - 다른 기기에서 이미 쓴 칸 · 다 쓴 묶음 = 그 스티커를 페이지에서 조용히 빼고 완료해요 (도련 11-22 '스티커는 1번 쓰면 살아나면 안 돼 · 알려 주지 마') */
        const ownHeld = hk => ownPendGet().filter(p => p.h === hk);
        async function ownCommit(hk, prog) {
            const ops = ownHeld(hk); if (!ops.length) { if (prog) prog(1); return true; }
            return ownSerial(async () => {
                const byK = new Map();
                for (const p of ops) { let k = p.kk && OWN_KIND[p.kk] ? p.kk : await ownFindKind(p.s); if (!k) continue; if (!byK.has(k)) byK.set(k, []); byK.get(k).push(p); }
                const N = [...byK.values()].reduce((a, L) => a + new Set(L.map(p => p.s)).size, 0) || 1, done = [], dead = new Set(); let n = 0;   // dead = 이미 쓴 칸 'id:칸' · 'id:*' 종이째
                for (const [k, L] of byK) {
                    const list = await ownIdxRead(k), kills = [];
                    const bySheet = new Map(); L.forEach(p => { if (!bySheet.has(p.s)) bySheet.set(p.s, []); bySheet.get(p.s).push(p); });
                    for (const [id, P] of bySheet) {
                        const e = list.find(x => x.id === id);
                        let s = null; if (e) { try { s = await ownEntSheet(e, list); } catch (er) { if (!(er && er.code === 'gone')) throw er; } }
                        if (!e || !s) { O.spent.add(id); dead.add(id + ':*'); n++; if (prog) prog(n / N); continue; }
                        let end = false, slot = false;
                        for (const p of P) {
                            if (p.p) { const r = await ownPaperGet(id); if (r && r.img) { s.imgs = [r.img]; if (r.th) e.th = r.th; s.x = Object.assign({}, s.x, { grained: 1 }, r.a0 && !(s.x && s.x.a0) ? { a0: r.a0 } : {}); end = r.left <= OWN_PAPER_END; } continue; }   // 📄 모조지 = 남은 종이 그림으로
                            if (p.q) { s.q = Math.max(0, (s.q || 0) - p.q); e.q = s.q; end = s.q <= 0; }
                            else if (s.imgs[p.k] != null) { await ownGhostCell(s, p.k); slot = true; }
                            else if (p.k != null) dead.add(id + ':' + p.k);                   // 📱 다른 기기에서 이미 쓴 칸
                        }
                        if (slot) { e.u = ownUsedOf(s, e); end = ownEnd(e); }
                        if (end) { list.splice(list.indexOf(e), 1); O.spent.add(id); kills.push(e.f); if (e.ref) await ownRefSpend(list, e, kills); }   // 🤍 이형지북 스티커 = 원래 시트 그 칸도
                        else { if (slot && e.th && !e.us) e.th = await ownThumb(ownMask(s, e), 0, s.gh); const old = e.f; e.f = await ownFileNew(s); kills.push(old); }
                        n++; if (prog) prog(n / N);
                    }
                    await ownIdxWrite(k, list);
                    for (const f of kills) await ownFileKill(f).catch(er => console.warn('옛 종이 파일을 지우지 못했어요 (다음에 다시) :', er));
                    done.push([k, list]);
                }
                for (const p of ops) if (p.p) await ownPaperDel(p.s).catch(() => {});
                if (dead.size) ownDeadOut(hk, dead);                               // 🚫 한 번 쓴 스티커는 두 번 안 붙어요 (조용히 페이지에서 빼요)
                ownPendSet(ownPendGet().filter(p => p.h !== hk));                 // 먼저 지우고 목록을 얹어야 두 번 빠져 보이지 않아요
                done.forEach(([k, list]) => ownSetKind(k, list)); ownTell();
                return true;
            });
        }
        function ownDeadOut(hk, dead) {                                          // 그 페이지에서 이미 쓴 칸의 스티커 빼기 (저장된 글 + 화면)
            const hit = ow => { const i = String(ow || '').lastIndexOf(':'); return i > 0 && (dead.has(ow) || dead.has(ow.slice(0, i) + ':*')); };
            try { const d = JSON.parse(store.getItem(hk) || 'null'); if (d && Array.isArray(d.i)) { const n = d.i.length; d.i = d.i.filter(it => !hit(it && it.ow)); if (d.i.length !== n) store.putLoaded(hk, JSON.stringify(d)); } } catch (e) {}
            document.querySelectorAll('#canvasArea [data-own]').forEach(el => { if (hit(el.dataset.own)) el.remove(); });
        }
        function ownUnhold(hk) { ownPendSet(ownPendGet().map(p => { if (p.h === hk) { const q = Object.assign({}, p); delete q.h; return q; } return p; })); }   // 완료했는데 못 올렸어요 → 보통 '이어서 지우기'로 (인터넷이 되면 ownReplay)
        function ownDropHeld(keys) { const K = new Set(keys); ownPendGet().forEach(p => { if (p.p && p.h && K.has(p.h)) ownPaperDel(p.s).catch(() => {}); }); ownPendSet(ownPendGet().filter(p => !(p.h && K.has(p.h)))); O.spent = new Set(); O.kd = {}; O.idx = null; O.album = null; ownTell(); }   // 목록은 다음에 볼 때 다시 읽어요   // 🆕 처음부터 = 쓴 칸이 시트로 돌아가요
        /* 💾 그냥 닫기 = 마지막 임시보관 때로 (도련 11-15 · js/tempsave.js · js/pagedone.js) : 그 페이지에서 쓴 칸 · 수량 · 📄 모조지 종이를 저장한 때 모습으로
           ownHeldSnap(페이지) = 지금 쓴 것 + 모조지 남은 종이 그림 (임시보관할 때 같이 담아요) · ownHeldTrim(페이지, 담아 둔 것) = 그 뒤에 쓴 것은 시트로 돌려요 */
        const ownOpId = p => p.p ? 'p|' + p.s : p.q ? 'q|' + p.n : 'k|' + p.s + '|' + p.k;
        function ownHeldSnap(hk) {                                               // 바로 (기다리지 않아요 · 앱을 내릴 때도 담기게) · 종이 그림 = 방금 것
            const ops = ownHeld(hk).map(p => Object.assign({}, p)), papers = {};
            for (const p of ops) if (p.p && OWN_PC.has(p.s)) papers[p.s] = OWN_PC.get(p.s);
            return { ops, papers };
        }
        async function ownHeldTrim(hk, snap) {
            const keep = new Map(((snap && snap.ops) || []).map(p => [ownOpId(p), p])), papers = (snap && snap.papers) || {};
            const mine = ownHeld(hk), rest = ownPendGet().filter(p => p.h !== hk);
            for (const p of mine) if (p.p && !keep.has(ownOpId(p))) await ownPaperDel(p.s).catch(() => {});   // 📄 저장 뒤에 처음 오린 종이 = 처음 종이로
            for (const p of keep.values()) if (p.p && papers[p.s]) await ownPaperPut(p.s, papers[p.s]).catch(() => {});   // 📄 저장한 때 남은 종이 그림으로
            ownPendSet(rest.concat([...keep.values()]));                          // 쓴 칸 · 수량 = 저장한 때 그대로 (그 뒤에 쓴 것은 시트로 · 그 뒤에 돌려놓은 것은 다시 쓴 것으로)
            O.spent = new Set(); O.kd = {}; O.idx = null; O.album = null; ownTell();   // 목록은 다음에 볼 때 다시 읽어요
        }
        window.ownCommit = ownCommit; window.ownPaperGet = ownPaperGet; window.ownUnhold = ownUnhold; window.ownDropHeld = ownDropHeld; window.ownHeld = ownHeld; window.ownHeldSnap = ownHeldSnap; window.ownHeldTrim = ownHeldTrim;
        const OWN_PAPER_END = .04;                                                // 📄 남은 종이가 이만큼보다 적으면 다 쓴 종이
        async function ownSpend(id, op, el, kk) {
            const done = () => ownPendSet(ownPendGet().filter(p => !(p.s === id && (op.q ? p.n === op.n : p.k === op.k))));
            let list, k = kk && OWN_KIND[kk] ? kk : '';
            try { if (!k) k = await ownFindKind(id); list = k ? await ownIdxRead(k) : []; }
            catch (e) { ownRetryLater(); throw e; }                              // 인터넷이 끊겼어요 → 나중에 이어서 (이 기기에서는 이미 빠져 보여요)
            const e = list.find(x => x.id === id);
            let s = null;
            if (e) { try { s = await ownEntSheet(e, list); } catch (er) { if (!(er && er.code === 'gone')) { ownRetryLater(); throw er; } } }
            const gone = !e || !s || (op.q ? !(s.q > 0) : op.img != null ? false : s.imgs[op.k] == null);
            if (gone) {                                                          // 📱 다른 기기에서 이미 쓴 칸 · 다 쓴 묶음
                done(); ownGone(el); if (!e || !s || op.q) O.spent.add(id);
                if (k) ownSetKind(k, list); ownTell();
                return false;
            }
            let end;
            if (op.q) { s.q = Math.max(0, s.q - op.q); e.q = s.q; end = s.q <= 0; }
            else if (op.img != null) { s.imgs = [op.img]; if (op.th) e.th = op.th; s.x = Object.assign({}, s.x, { grained: 1 }, op.a0 && !(s.x && s.x.a0) ? { a0: op.a0 } : {}); end = op.left <= OWN_PAPER_END; }   // a0 : 처음 종이의 잉크 양 (남은 비율 재기)
            else {
                await ownGhostCell(s, op.k);                                    // 👻 뗀 자리 = 그림 모양 그대로 (모양만 · 도련 11-09)
                e.u = ownUsedOf(s, e);
                end = ownEnd(e);
            }
            const old = e.f, kills = [];
            try {
                if (end) { list.splice(list.indexOf(e), 1); O.spent.add(id); if (e.ref) await ownRefSpend(list, e, kills); }   // 마지막 칸 · 다 쓴 묶음 → 종이째 사라져요 · 🤍 이형지북 스티커 = 원래 시트 그 칸도
                else {
                    if (op.k != null && e.th && !e.us) e.th = await ownThumb(ownMask(s, e), 0, s.gh);   // 바구니 미리보기도 뗀 자리가 비게
                    e.f = await ownFileNew(s);                                   // 새 파일로 바꿔 쓰고 옛 것은 완전 삭제 (옛 버전 기록으로 되살릴 수 없게)
                }
                await ownIdxWrite(k, list);
            } catch (er) { if (e.f !== old) ownFileKill(e.f).catch(() => {}); ownRetryLater(); throw er; }
            for (const f of [old].concat(kills)) await ownFileKill(f).catch(er => console.warn('옛 종이 파일을 지우지 못했어요 (다음에 다시) :', er));
            done();
            ownSetKind(k, list); ownTell();
            return true;
        }
        function ownGone(el) {
            if (!el) return;                                                     // 이어서 지우기(ownReplay) : 이미 지운 칸이면 조용히
            if (el.isConnected) {
                el.remove();
                if (typeof saveData === 'function') saveData(false);
            }
            if (typeof showMsg === 'function') showMsg('📱 이 스티커는 <b>다른 기기에서 이미 썼어요.</b><br><span style="font-size:12px;color:#777;">스티커는 한 번만 쓸 수 있어서 페이지에서 뺐어요.</span>');
        }
        let ownRetryT = 0;
        function ownRetryLater() { clearTimeout(ownRetryT); ownRetryT = setTimeout(ownReplay, 30000); }
        async function ownReplay() {
            if (!ownMode()) return;
            for (const p of ownPendGet()) {
                if (p.h) continue;
                if (p.p) {                                                       // 📄 완료했는데 못 올린 모조지 → 남은 종이 그림으로 마저
                    const r = await ownPaperGet(p.s).catch(() => null);
                    try { if (r && r.img) await ownSerial(() => ownSpend(p.s, { img: r.img, th: r.th, left: r.left, a0: r.a0 }, null, p.kk)); await ownPaperDel(p.s).catch(() => {}); ownPendSet(ownPendGet().filter(q => !(q.p && q.s === p.s && !q.h))); } catch (e) { return; }
                    continue;
                }
                try { await ownSerial(() => ownSpend(p.s, p.q ? { q: p.q, n: p.n } : { k: p.k }, null, p.kk)); } catch (e) { return; }
            }   // h = ✅ 완료 전 페이지 칸 (완료할 때 ownCommit)
        }
        window.addEventListener('online', () => { if (ownPendGet().some(p => !p.h)) ownReplay(); });

        /* ---------- 🖼️ 종이 미리보기 (만든 스티커 : 바구니 칸 · 뗀 자리는 비워요) ---------- */
        const ownImg = loadImgOk;   // 🖼 js/util.js (12-02)
        /* 👻 뗀 자리 실루엣 : 그림은 버리고 모양(투명도)만 · 긴 쪽 128px PNG (하얀 테두리째 · 다 쓰면 종이와 함께 지워져요) */
        async function ownGhostCell(s, k) {                                     // 👻 한 칸을 비우며 그 자리 모양을 남겨요 (하나로 · 다이어리에 씀 · 이형지북에 가 있음 · 이 기기에서 쓰는 중 · 다 씀)
            if (s.imgs[k] == null) return;
            if (!(s.gh && s.gh[k])) { s.gh = s.gh || []; s.gh[k] = await ownGhost(s.imgs[k], !s.baked); }
            s.imgs[k] = null;
        }
        async function ownGhost(src, bake) {
            if (!src) return null;
            if (bake && window.pelBake) src = await pelBake(src).catch(() => src);
            const im = await ownImg(src); if (!im || !im.width) return null;
            const k = Math.min(1, 128 / Math.max(im.width, im.height)), c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
            const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height);
            x.globalCompositeOperation = 'source-in'; x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
            try { return c.toDataURL('image/png'); } catch (e) { return null; }
        }
        async function ownThumb(imgs, size, gh) {
            size = size || 120;
            const ims = await Promise.all(imgs.map(ownImg)), gs = await Promise.all(imgs.map((u, i) => u ? null : ownImg(gh && gh[i]))), n = ims.length, cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols);
            const P = 8, G = 4, cs = (size - P * 2 - G * (cols - 1)) / cols, c = document.createElement('canvas');
            c.width = size; c.height = Math.round(P * 2 + rows * cs + G * (rows - 1));
            const x = c.getContext('2d');
            ims.forEach((im, i) => {
                const cx = P + (i % cols) * (cs + G), cy = P + Math.floor(i / cols) * (cs + G);
                if (!im && gs[i]) {                                              // 👻 뗀 자리 모양
                    const g = gs[i], k = Math.min(cs / g.width, cs / g.height), w = g.width * k, h = g.height * k, t = document.createElement('canvas');
                    t.width = Math.max(1, Math.round(w)); t.height = Math.max(1, Math.round(h));
                    const y = t.getContext('2d'); y.drawImage(g, 0, 0, t.width, t.height); y.globalCompositeOperation = 'source-in'; y.fillStyle = 'rgba(200,190,205,.4)'; y.fillRect(0, 0, t.width, t.height);
                    x.drawImage(t, cx + (cs - w) / 2, cy + (cs - h) / 2, w, h); return;
                }
                if (!im) { x.fillStyle = 'rgba(200,190,205,.22)'; x.beginPath(); x.arc(cx + cs / 2, cy + cs / 2, cs * .3, 0, Math.PI * 2); x.fill(); return; }   // 뗀 자리
                const k = Math.min(cs / im.width, cs / im.height), w = im.width * k, h = im.height * k;
                x.drawImage(im, cx + (cs - w) / 2, cy + (cs - h) / 2, w, h);
            });
            let u = ''; try { u = c.toDataURL('image/webp', .8); } catch (e) {}
            return /^data:image\/webp/.test(u) ? u : c.toDataURL('image/png');
        }
        /* 그림 크기 [[가로, 세로]] */
        async function ownSizes(imgs) { return (await Promise.all(imgs.map(ownImg))).map(im => im ? [im.naturalWidth, im.naturalHeight] : [0, 0]); }

        /* ---------- 🏪 기본스티커 받기 : 그림을 받아 그대로 내 종이로 (us : 기본스티커 그림 주소들) ---------- */
        async function ownBlobUrl(u) {
            const res = await fetch(u, { cache: 'force-cache' });
            if (!res.ok) throw new Error('kit ' + res.status);
            const b = await res.blob();
            return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = no; r.readAsDataURL(b); });
        }
        /* 🎁 처음 선물 씰 (도련 11-06 · 상품공방 '처음받기') : 씰 시트 → ownTakeMany 에 넘길 종이 (ownTakeKit 과 같은 모양) */
        const ownKitUrl = async u => ownBlobUrl(window.kitPlain ? await kitPlain(u) : u);   // 📦 뭉치 자리 = 잘라서 낱장으로 (js/elements.js kitPlain · 그다음은 그대로)
        async function ownKitDesc(us, nm, L) { return { k: 'seal', from: 'basic', nm, baked: !!L, imgs: await Promise.all(us.map(ownKitUrl)), us, L }; }
        async function ownTakeKit(us, nm, L) {
            if (window.shopTryOn && shopTryOn()) throw shopTryErr();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
            const imgs = await Promise.all(us.map(ownKitUrl));
            return ownAdd({ k: 'seal', from: 'basic', nm, baked: !!L, imgs, wh: await ownSizes(imgs), L }, { us });   // 🗺️ 배치 시트는 하얀 테두리째 잘라서 더 두르지 않아요
        }
        /* ✂️ 만든 씰 : 하얀 테두리를 이미 두른 그림들 → 내 종이로 */
        async function ownTakeMine(srcs, opt) {
            if (window.shopTryOn && shopTryOn()) throw shopTryErr();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
            const imgs = (Array.isArray(srcs) ? srcs : [srcs]).filter(Boolean);
            return ownAdd({ k: 'seal', from: 'mine', nm: (opt && opt.nm) || '', ts: opt && opt.ts, baked: true, imgs, wh: await ownSizes(imgs) }, { th: await ownThumb(imgs) });
        }

        /* 🎒 아무 종류나 새 종이로 (기본상품점 · 만들기 · 선물) : d = { k, from, nm, imgs, baked, ts, x, q0, us, th } · th 가 없으면 그림으로 만들어요 */
        async function ownTake(d) {
            if (window.shopTryOn && shopTryOn()) throw shopTryErr();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
            const imgs = (d.imgs || []).slice();
            const th = d.th || (d.us || d.noTh ? '' : await ownThumb(imgs.filter(Boolean), d.thSize));   // noTh : 바구니가 모양을 직접 그려요 (그린 떡메 · 속지 · 메모지)
            return ownAdd({ k: d.k, from: d.from || 'basic', start: d.start, via: d.via, by: d.by, nm: d.nm, ts: d.ts, baked: d.baked, imgs, wh: d.wh || (d.k === 'seal' || d.k === 'piece' ? await ownSizes(imgs) : []), x: d.x, q0: d.q0, b: d.b, L: d.L },   // L = 🗺️ 시트 배치 (기본스티커 묶음 · 미리 받기 ownKitDesc 도 · 도련 12-08)
                Object.assign({}, d.us ? { us: d.us } : {}, th ? { th } : {}));
        }
        /* ---------- 📒 스티커첩 (도련 10-25) : 바인더 = 종이째 포켓에 · 이형지 = 낱개로 떼어 모으기
           album = { bd : [{ id, k : 종류, lb : 라벨, pid : 바인더 디자인 상품 id, n : 시트 수, p : { 포켓 번호 : 종이 id } }],
                     rl : [{ id, k, lb, pid : 이형지북 디자인 상품 id, n : 쪽 수, it : [{ s : 종이 id(한 칸짜리), pg : 쪽, x, y : 0~1 자리, r : 기울기 }] }] (🤍 이형지북), g : { 종류 : 1 (처음 선물 받음) } }
           · 바인더 1권 = 상품 시트 수(장수) · 한 쪽 포켓 · 이형지북 1권 = 상품 쪽수 (한 쪽에 이형지북 상품 '포켓' 개) · 기본상품점 기본스티커처럼 몇 권이든 공짜로 더 받아요 (도련 10-25)
           · 정리한 종이는 바구니에서 빠져 보여요 · 다 쓴 종이는 저절로 빠져요 · 목록과 같은 파일(암호화)이라 다른 기기에서도 그대로 ---------- */
        const ownRelCap = r => window.abRelCap ? abRelCap(r) : 0;               // 이형지 한 쪽에 붙는 수 = 🧁 이형지북 상품 '포켓' (js/basket.js · 도련 11-02)
        function ownAlbumClean(a, list) {
            const alive = list ? new Set(list.filter(ownAlive).map(e => e.id)) : null;   // list 없으면 다 쓴 종이 거르기는 안 해요 (화면에서 걸러요)
            const ok = id => !alive || alive.has(id);
            const o = { bd: [], rl: [], g: {} };
            if (a && typeof a === 'object') {
                if (a.g && typeof a.g === 'object') Object.keys(a.g).forEach(k => { if (a.g[k]) o.g[k] = 1; });
                (Array.isArray(a.bd) ? a.bd : []).forEach(b => {
                    if (!b || !b.id) return;
                    const p = {}; Object.keys(b.p || {}).forEach(i => { if (ok(b.p[i])) p[i] = b.p[i]; });
                    o.bd.push({ id: String(b.id), k: String(b.k || 'seal'), lb: String(b.lb || '').slice(0, 12), pid: String(b.pid || '').slice(0, 60), n: Math.max(1, Math.min(400, +b.n || 1)), p });   // pid = 바인더 상품 id (색 = 서버 상품)
                });
                (Array.isArray(a.rl) ? a.rl : []).forEach(r => {
                    if (!r || !r.id) return;
                    const n = Math.max(1, Math.min(200, +r.n || 1));   // 📒 🤍 크기 = 받을 때 상품 값 (📒 바인더 = 장수 · 🤍 이형지북 = 쪽수)
                    o.rl.push({ id: String(r.id), k: String(r.k || 'seal'), lb: String(r.lb || '').slice(0, 12), pid: String(r.pid || '').slice(0, 60), n, it: (Array.isArray(r.it) ? r.it : []).filter(t => t && ok(t.s)).map(t => ({ s: t.s, pg: Math.max(0, Math.min(n - 1, Math.floor(+t.pg || 0))), x: Math.max(0, Math.min(1, +t.x || 0)), y: Math.max(0, Math.min(1, +t.y || 0)), r: +t.r || 0, ...(+t.w > 0 && +t.h > 0 ? { w: Math.round(+t.w), h: Math.round(+t.h) } : {}) })) });   // w · h = 스티커 진짜 크기 (다이어리에 붙였을 때 · 도련 10-29)
                });
            }
            return o;
        }
        /* ⚡ 마지막으로 읽은 목록 · 스티커첩 (드라이브를 기다리지 않고 바로 그려요 · 그 뒤 새로 읽어 바뀐 게 있으면 다시 그려요 · 도련 10-25)
           ks = 볼 종류 (없으면 모든 종류) · 그 종류를 아직 안 읽었으면 null */
        function ownPeek(ks) {
            if (!ownMode() || O.kw !== ownWho()) return null;
            ks = ownKs(ks);
            if (!ks.every(k => O.kd[k] && O.kd[k].live && O.kd[k].alb)) return null;
            return { list: ownPick(ks), album: ownAlbPick(ks) };
        }
        /* 📒 스티커첩은 종류마다 작은 파일 하나 (그 종류 폴더 / _스티커첩.json · 암호화) : 바인더에 꽂을 때 목록 파일을 건드리지 않아서 빨라요 (도련 10-25) */
        async function ownAlbRead(k, pre) {                                      // pre : 이미 찾은 스티커첩 파일들 { A: [[번호, id]] } (ownOpenKind · null = 없음)
            if (ownMode() === 'mem') return O.mem.alb[k] ? JSON.parse(JSON.stringify(O.mem.alb[k])) : null;
            if (OWN_HELD.alb.has(k)) return JSON.parse(JSON.stringify(OWN_HELD.alb.get(k)));   // ⏸ 아직 안 쓴 것이 진짜 (모아 두는 중)
            const d = ownK(k);
            const find = async () => { const dir = await ownKindDir(k, false); return dir ? ownAlbPre(await driveList(`'${dir}' in parents and trashed=false and mimeType!='${FOLDER_MIME}' and name contains '_스티커첩'`, 'id,name,modifiedTime')) : null; };
            let P = pre;
            if (P === undefined) { const m = ownFilesGet(k); P = m && Array.isArray(m.A) && m.A.length ? { A: m.A } : await find(); }   // ⚡ 아는 번호면 바로 (지워진 번호는 changes 로 이미 잊었어요)
            const known = P => { d.Af = new Map((P ? P.A : []).map(([n, id]) => [n, { id, b: '' }])); };   // 되살려 쓸 때도 그 파일에 (같은 이름 파일이 둘 생기지 않게)
            d.acn = new Map(); d.albF = null; known(P);
            if (!P) return ownAlbRescue(k, 'missing');
            const one = async ([n, id]) => { const t = await readFileText(id); if (!t.trim()) throw Object.assign(new Error('empty'), { code: 'corrupt' }); const o = await ownUnlock(t), b = JSON.stringify(o); return { n, id, o, b, r: chunkRatio(chunkBytes(b), t.length) }; };   // r = 📏 줄어드는 비율 (js/drive.js chunkRatio)
            let R;
            try { R = await Promise.all(P.A.map(one)); } catch (e) {
                if (e && e.code === 'gone') { P = await find(); known(P); if (!P) return ownAlbRescue(k, 'missing'); try { R = await Promise.all(P.A.map(one)); } catch (e2) { if (e2 && e2.code === 'gone') return ownAlbRescue(k, 'missing'); const r = await ownAlbRescue(k, 'corrupt'); if (r) return r; throw e2; } }
                else { const r = await ownAlbRescue(k, 'corrupt'); if (r) return r; throw e; }
            }
            const all = { bd: [], rl: [], g: {} };
            R.forEach(x => {
                d.Af.set(x.n, { id: x.id, b: x.b, r: x.r });
                const a = x.o && x.o.album && typeof x.o.album === 'object' ? x.o.album : {};
                (Array.isArray(a.bd) ? a.bd : []).forEach(b => { if (b && b.id && !d.acn.has(b.id)) { d.acn.set(b.id, x.n); all.bd.push(b); } });
                (Array.isArray(a.rl) ? a.rl : []).forEach(r => { if (r && r.id && !d.acn.has(r.id)) { d.acn.set(r.id, x.n); all.rl.push(r); } });
                if (a.g && typeof a.g === 'object') Object.assign(all.g, a.g);
            });
            d.albF = { id: R[0].id };
            return ownAlbPart(all, k);
        }
        /* 🛟 스티커첩 되살리기 : 그 종류 파일이 없어졌거나 깨졌을 때 백업이 있으면 (바인더를 한 번도 안 만든 종류는 백업도 없어서 null) */
        async function ownAlbRescue(k, why) {
            const nk = O.kw + '|alb|' + k;
            if (why === 'missing' && O.noR.has(nk)) return null;
            const d0 = ownK(k), tA = d0.tAlb; d0.tAlb = null;                     // 🛟 백업 파일 없음 (도련 11-17) = 휴지통에 들어간 스티커첩만
            if (!tA) { if (why === 'missing') O.noR.add(nk); return null; }
            const a = ownAlbPart(tA, k);                                 // 🗑 휴지통에 들어간 스티커첩 (도련 11-06)
            if (window.diag) diag('rescue', { k, f: '스티커첩', why, ok: a ? 1 : 0 });
            if (!a) return null;
            await ownAlbWrite(k, ownAlbumClean(a, null));
            O.noR.delete(nk); ownRescueSay();
            return a;
        }
        async function ownAlbWrite(k, a) {
            if (ownHeldNow()) { OWN_HELD.alb.set(k, JSON.parse(JSON.stringify(ownAlbPart(a, k)))); ownHeldLater(); return; }
            return ownAlbPut(k, a);
        }
        async function ownAlbPut(k, a) {
            a = ownAlbPart(a, k);                                                 // 그 종류 것만 (다른 종류 바인더가 섞이지 않게)
            if (ownMode() === 'mem') { O.mem.alb[k] = JSON.parse(JSON.stringify(a)); return; }
            const d = ownK(k), dir = await ownKindDir(k, true), cn = d.acn || (d.acn = new Map()), Af = d.Af || (d.Af = new Map());
            const books = [...(a.bd || []).map(x => ['bd', x]), ...(a.rl || []).map(x => ['rl', x])];
            const part = rs => { const p = { bd: [], rl: [] }; (rs || []).forEach(([t, x]) => p[t].push(x)); return p; };
            const objOf = (n, p) => ({ v: 2, k, n, album: Object.assign({ bd: p.bd, rl: p.rl }, n === 1 ? { g: a.g || {} } : {}) });
            const lock = async (n, obj) => { const b = JSON.stringify(obj), cur = Af.get(n); if (cur && cur.b === b) return null; return { b, raw: chunkBytes(b), up: await ownLock(obj) }; };   // 바뀐 파일만 잠가 봐요
            const { by: P, sealed } = await chunkFit(over => chunkPlace(books, ([, x]) => x.id, cn, [...Af.keys()], ([, x]) => chunkBytes(JSON.stringify(x)), chunkLim(Af, over)), (n, rs) => lock(n, objOf(n, part(rs))), cn);   // 📚 나눠 담기 공통 (js/drive.js · 📏 비율 · 빗나가면 다시)
            const by = new Map([...P].map(([n, rs]) => [n, part(rs)]));
            for (const n of [...new Set([1, ...by.keys(), ...Af.keys()])].sort((p, q) => p - q)) {
                const pp = by.get(n) || { bd: [], rl: [] }, cur = Af.get(n), name = ownAlbName(n);
                if (n > 1 && !pp.bd.length && !pp.rl.length) { if (cur) { try { await driveKill(cur.id); } catch (e) { console.warn('📒 빈 스티커첩 파일 지우기', name, e); } Af.delete(n); } continue; }   // 다 빠진 뒤쪽 파일
                const x = P.has(n) ? sealed.get(n) : await lock(n, objOf(n, pp)); if (!x) continue;
                const b = x.b, body = x.up; let saved;
                try { saved = await driveUpsert(dir, name, cur && cur.id, body); }
                catch (e) { if (!(e && e.code === 'gone')) throw e; saved = await driveUpsert(dir, name, null, body); }
                Af.set(n, { id: saved.id, b, r: chunkRatio(chunkBytes(b), body.length) });
            }
            d.albF = Af.get(1) ? { id: Af.get(1).id } : null; ownFilesNow(k);
        }
        /* 스티커첩 (ks = 종류 · 없으면 모든 종류 · 📒 🤍 책상에 놓는 스티커첩은 모든 종류) */
        async function ownAlbumGet(force, ks) {
            ownReady(); ks = ownKs(ks);
            if (!force && ks.every(k => O.kd[k] && O.kd[k].alb)) return ownAlbPick(ks);
            return ownSerial(async () => {
                await ownKindDirs(ks.filter(k => force || !(O.kd[k] && O.kd[k].alb)));
                await Promise.all(ks.map(async k => { if (force || !(O.kd[k] && O.kd[k].alb)) ownK(k).alb = ownAlbumClean(await ownAlbRead(k), null); }));
                ownMerge();
                return ownAlbPick(ks);
            });
        }
        /* 스티커첩 고치기 : fn(album) 이 album 을 고쳐요 (차례대로 · 드라이브의 지금 모습 위에 · 바뀐 종류의 스티커첩 파일만)
           ks = 고칠 종류 (없으면 이 기기에서 연 종류들) · fn 이 다른 종류 바인더를 더하면 그 종류 파일도 읽어서 합쳐 써요 */
        async function ownAlbum(fn, ks) {
            ownReady();
            if (ks == null) { const open = OWN_KS.filter(k => O.kd[k] && O.kd[k].alb); ks = open.length ? open : OWN_KS; }
            ks = ownKs(ks);
            return ownSerial(async () => {
                const parts = await Promise.all(ks.map(async k => ownAlbumClean(await ownAlbRead(k), null)));
                const a = ownAlbJoin(parts), before = new Map(ks.map((k, i) => [k, JSON.stringify(ownAlbPart(parts[i], k))]));
                const r = await fn(a, O.idx || []);
                const c = ownAlbumClean(a, null);
                const touched = [...new Set(ks.concat(c.bd.map(b => b.k), c.rl.map(x => x.k), Object.keys(c.g)))].filter(k => OWN_KIND[k]);
                for (const k of touched) {
                    let part = ownAlbPart(c, k);
                    if (!before.has(k)) {                                         // 안 읽은 종류 = 그 종류 스티커첩에 더해요 (덮어써서 잃지 않게)
                        const cur = ownAlbumClean(await ownAlbRead(k), null), ids = new Set(cur.bd.map(b => b.id).concat(cur.rl.map(x => x.id)));
                        part = { bd: cur.bd.concat(part.bd.filter(b => !ids.has(b.id))), rl: cur.rl.concat(part.rl.filter(x => !ids.has(x.id))), g: Object.assign({}, cur.g, part.g) };
                    } else if (JSON.stringify(part) === before.get(k)) { ownK(k).alb = part; continue; }   // 그대로면 쓰지 않아요
                    await ownAlbWrite(k, part);
                    ownK(k).alb = part;
                }
                ownMerge();
                ownTell();
                return r;
            });
        }
        /* 🤍 이형지북으로 옮기기 (도련 11-21 · 파일 없이) : 시트의 그 칸 = 이형지북 스티커 한 줄 { ref: { s: 시트, c: 칸 } } · 시트 줄 m 에 그 칸 · 그림은 시트 파일에 그대로
             · 드라이브 = 목록 · 스티커첩 글자만 (종이 파일을 새로 만들거나 바꿔 쓰지 않아요) · 옮기는 건 쓴 게 아니에요 (다이어리에 붙일 때 사라져요)
             · 이미 이형지북 스티커인 줄을 또 옮기면 = 같은 칸을 가리키는 새 줄 (옛 줄은 빼요) */
        function ownRelMake(list, e, c, sh) {                                   // → 새 줄 (못 옮기면 null) · sh = 그 시트 종이 (한 번 읽은 것)
            const src = e.ref ? list.find(x => x.id === e.ref.s) : e, cc = e.ref ? e.ref.c : c;
            if (!src || !sh || sh.imgs[cc] == null) return null;
            if (!e.ref && (e.u.includes(cc) || ownPendGet().some(p => p.s === e.id && p.k === cc))) return null;   // 쓴 칸 · 이미 이형지북에 · 완료 전에 쓴 칸
            const ne = Object.assign({ id: ownRid(), f: '', k: src.k, n: 1, u: [], at: Date.now(), from: src.from || sh.from || 'basic', rel: 1, nm: sh.nm || '', ref: { s: src.id, c: cc } }, src.b ? { b: src.b } : {}, sh.ts ? { ts: 1 } : {});
            if (e.ref) list.splice(list.indexOf(e), 1);
            else { src.m = ownMoved(src).concat([cc]); src.u = ownUsedOf(sh, src); }
            list.push(ne);
            return ne;
        }
        /* 🤍 이형지북으로 여러 장 한 번에 (도련 10-25 · 붙일 때마다 저장하지 않고 모아서) : ops = [{ s : 종이, k : 칸, rl : 이형지북, pos : { x, y, r, pg } }]
           → 종류마다 목록 · 스티커첩 한 번씩만 써요 (종이 파일은 안 건드려요 · 읽기만) · 결과 = 칸마다 새 줄 id ('' = 이미 썼거나 자리가 없어요) */
        async function ownRelBatch(ops) {
            ownReady();
            return ownSerial(async () => {
                const out = ops.map(() => ''), { lists, a } = await ownRelRead(ops.map(o => o.s)); if (!a) return out;
                const changedK = new Set(), sheets = new Map();
                for (let i = 0; i < ops.length; i++) {
                    const op = ops[i], { k, e } = ownRelFind(lists, op.s);
                    if (!e || !ownAlive(e) || e.q0) continue;
                    const list = lists.get(k), rel = a.rl.find(r => r.id === op.rl); if (!rel) continue;
                    const pg = Math.max(0, Math.min(rel.n - 1, Math.floor(+op.pos.pg || 0)));
                    if (rel.it.filter(t => t.pg === pg).length >= ownRelCap(rel)) continue;
                    const sid = e.ref ? e.ref.s : e.id, src = list.find(x => x.id === sid); if (!src) continue;
                    if (!sheets.has(sid)) { try { sheets.set(sid, await ownFileRead(src.f)); } catch (er) { if (er && er.code === 'gone') { sheets.set(sid, null); continue; } throw er; } }
                    const sh = sheets.get(sid), c = e.ref ? e.ref.c : op.k;
                    const ne = ownRelMake(list, e, op.k, sh); if (!ne) continue;
                    ne.th = await ownThumb([sh.imgs[c]], 96);
                    if (e.ref) rel.it = rel.it.filter(t => t.s !== e.id);                 // 다른 자리로 옮겼어요
                    rel.it.push(Object.assign({ s: ne.id, pg, x: Math.max(0, Math.min(1, +op.pos.x || 0)), y: Math.max(0, Math.min(1, +op.pos.y || 0)), r: +op.pos.r || 0 }, +op.pos.w > 0 && +op.pos.h > 0 ? { w: Math.round(+op.pos.w), h: Math.round(+op.pos.h) } : {}));
                    if (!e.ref && src.th && !src.us) src.th = await ownThumb(ownMask(sh, src), 0, sh.gh);   // 바구니 미리보기도 그 칸이 비게
                    out[i] = ne.id; changedK.add(k);
                }
                await ownRelWrite(lists, a, changedK);
                return out;
            });
        }
        async function ownRelRead(ids) {                                        // 🤍 그 줄들의 종류 목록 · 스티커첩 (동시에 읽어요 · ownRelBatch · ownRelBack 같이)
            const ks = [];
            for (const id of ids) { const k = await ownFindKind(id); if (k && !ks.includes(k)) ks.push(k); }
            const got = await Promise.all(ks.map(k => Promise.all([ownIdxRead(k), ownAlbRead(k)])));
            const lists = new Map(ks.map((k, i) => [k, got[i][0]]));
            return { lists, a: ks.length ? ownAlbumClean(ownAlbJoin(got.map(g => g[1])), [].concat(...got.map(g => g[0]))) : null };
        }
        const ownRelFind = (lists, id) => { for (const [k, L] of lists) { const e = L.find(x => x.id === id); if (e) return { k, e }; } return { k: '', e: null }; };
        async function ownRelWrite(lists, a, changedK) {                        // 🤍 바뀐 종류만 목록 → 스티커첩 (ownRelBatch · ownRelBack 같이)
            if (!changedK.size) return;
            for (const k of changedK) await ownIdxWrite(k, lists.get(k));
            changedK.forEach(k => ownSetKind(k, lists.get(k)));
            const c = ownAlbumClean(a, [].concat(...[...lists.values()]));
            try { for (const k of changedK) { await ownAlbWrite(k, c); ownK(k).alb = ownAlbPart(c, k); } ownMerge(); }
            catch (er) { changedK.forEach(k => { ownK(k).alb = null; }); ownMerge(); ownTell(); throw er; }
            ownTell();
        }
        /* ↩ 이형지북 스티커를 원래 시트 제자리로 (도련 11-23 · 현실처럼 핀셋으로 떼어 매트의 그 종이에 다시) : 이형지북 줄을 빼고 · 시트 줄 m 에서 그 칸을 빼요
             · 그림은 처음부터 시트 파일에 그대로 있었어요 → 종이 파일은 안 건드려요 (목록 · 스티커첩 글자만) · 결과 = 줄마다 true (못 돌려놓았으면 false) */
        async function ownRelBack(ids) {
            ownReady();
            return ownSerial(async () => {
                const out = ids.map(() => false), { lists, a } = await ownRelRead(ids); if (!a) return out;
                const changedK = new Set(), sheets = new Map();
                for (let i = 0; i < ids.length; i++) {
                    const { k, e } = ownRelFind(lists, ids[i]); if (!e || !e.ref || e.bin) continue;
                    const list = lists.get(k), src = list.find(x => x.id === e.ref.s), c = e.ref.c; if (!src || src.bin || !ownMoved(src).includes(c)) continue;
                    if (!sheets.has(src.id)) { try { sheets.set(src.id, await ownFileRead(src.f)); } catch (er) { if (er && er.code === 'gone') { sheets.set(src.id, null); continue; } throw er; } }
                    const sh = sheets.get(src.id); if (!sh || sh.imgs[c] == null) continue;
                    list.splice(list.indexOf(e), 1);
                    a.rl.forEach(r => { r.it = r.it.filter(t => t.s !== e.id); });
                    src.m = ownMoved(src).filter(x => x !== c); if (!src.m.length) delete src.m;
                    src.u = ownUsedOf(sh, src); O.spent.delete(src.id);                 // 다 옮겨 바구니에 안 보이던 시트도 다시 보여요
                    if (src.th && !src.us) src.th = await ownThumb(ownMask(sh, src), 0, sh.gh);   // 바구니 미리보기도 그 칸이 다시 차게
                    out[i] = true; changedK.add(k);
                }
                await ownRelWrite(lists, a, changedK);
                return out;
            });
        }
        async function ownLineGet(id) {                                         // 목록 한 줄 (바구니에 안 보이는 줄도 · 사본)
            ownReady();
            return ownSerial(async () => { const k = await ownFindKind(id); if (!k) return null; const e = (await ownIdxRead(k)).find(x => x.id === id); return e ? ownPendFix(JSON.parse(JSON.stringify(e))) : null; });
        }
        /* 종이의 그림들 (정리 책상에서 낱개로 보여 주기 · 쓰는 중인 칸은 비어요) */
        async function ownSheetImgs(id, moved) { const r = await ownSheet(id, moved); return r ? { imgs: r.s.imgs.slice(), baked: !!r.s.baked, L: r.s.L || null, sb: (r.s.x && r.s.x.sb) || '', gh: (r.s.gh || []).slice(), wh: r.s.wh || null } : null; }   // 👻 gh · wh = 뗀 자리 모양 · 크기 (떼는 종이 own · 11-23)   // 🗂️ sb = 내가 꾸민 시트 바탕 (js/sheetmaker.js)

        /* 실패 이유 → 알림 글 */
        function ownErrText(e) {
            const c = e && e.code;
            if (c === 'ready') return '구글 계정으로 로그인하거나 🏠 로그인 없이 다꾸할 때 쓸 수 있어요.';
            if (c === 'crypto') return '이 브라우저에서는 스티커를 열 수 없어요.';
            if (c === 'corrupt') return '스티커 목록을 읽을 수 없어요.<br><span style="font-size:12px;color:#777;">다른 계정의 말랑달콤 폴더이거나 파일이 깨졌어요.</span>';
            if (c === 'full') return '☁ 구글 드라이브 저장공간이 가득 찼어요.';
            if (c === 'auth') return '다시 로그인해 주세요.';
            if (c === 'relfull') return '이 페이지는 가득 찼어요. 다른 페이지에 붙여 주세요.';
            if (c === 'gone') return '스티커첩이 바뀌었어요. 다시 열어 주세요.';
            if (c === 'try') return '🏪 상품점 시연 중에는 저장되지 않아요.';
            return '인터넷 연결을 확인한 뒤 다시 해 주세요.';
        }

        /* ---------- 🚛 버리기 (도련 11-29 · 휴지통 없음) : 🔢 번호 확인 (js/bin.js binAsk) → 목록에서 빼고 종이 파일 완전 삭제 + 영구삭제 칸 ---------- */
        /* kk = 종류 · 모르면 바구니에 읽어 둔 목록에서 찾아요 (버린 종이는 바구니에 안 보여서 모든 종류를 읽어요) */
        async function ownKindsFor(ids, kk) {
            if (kk && OWN_KIND[kk]) return [kk];
            const ks = [...new Set(ids.map(ownKindOf).filter(Boolean))];
            if (ks.length && ids.every(id => ownKindOf(id))) return ks;
            await ownKindDirs(OWN_KS);
            return OWN_KS;
        }
        function ownPurge(id, f, kk) {
            ownReady();
            return ownSerial(async () => {
                let fid = f;
                for (const k of await ownKindsFor([id], kk)) {
                    const list = await ownIdxRead(k), i = list.findIndex(e => e.id === id);
                    if (i < 0) continue;
                    const e = list[i];
                    if (!e.ref && ownMoved(e).length) {                             // 🤍 이형지북에 가 있는 칸이 있어요 = 그 칸 그림은 남기고 나머지 칸만 버려요 (시트 줄은 안 보이게 남아요)
                        const sh = await ownFileRead(e.f), keep = ownMoved(e), old = e.f;
                        sh.imgs = sh.imgs.map((v, j) => keep.includes(j) ? v : null); e.u = sh.imgs.map((v, j) => j);
                        e.f = await ownFileNew(sh); await ownIdxWrite(k, list); ownSetKind(k, list); await ownFileKill(old).catch(() => {});
                        fid = ''; break;
                    }
                    fid = e.f;                                                      // 버린 뒤 칸을 쓰면 파일 번호가 바뀌어요 → 목록의 지금 번호
                    const d = ownK(k); d.gone = ownGoneClean((d.gone || []).concat([{ u: id, at: Date.now() }]));   // 🚛 영구삭제 칸 (영원히 · 도련 11-11)
                    if (window.ledgerMix) ledgerMix('own:' + k, d.gone);           // 📒 장부에도 바로
                    const kills = []; list.splice(i, 1); if (e.ref) await ownRefSpend(list, e, kills);   // 🤍 이형지북 스티커를 버렸어요 = 원래 시트 그 칸도
                    await ownIdxWrite(k, list); ownSetKind(k, list);
                    for (const f of kills) await ownFileKill(f).catch(() => {});
                    break;
                }
                await ownFileKill(fid);
                ownTell();
            });
        }
        /* 🚛 버리기 (여러 장 한 번에 · 묻기 · 알리기까지) : 🧺 바구니 · ✂️ 스티커 만들기 · 도련 11-11 상품 = 바로 영구 삭제 (종이 파일 + 영구삭제 칸) */
        async function ownDiscard(ids, name) {
            if (!ids.length || !window.binAsk || !await binAsk(name)) return false;
            let bad = 0;
            for (const id of ids) { try { await ownPurge(id); } catch (e) { console.warn('🚛', e); bad++; } }
            if (bad === ids.length) { showMsg('⚠ 버리지 못했어요. 잠시 후 다시 해 주세요.'); return false; }
            binTold(bad ? `⚠ ${bad}개는 버리지 못했어요. 잠시 후 다시 해 주세요.` : '');
            return true;
        }
        window.ownDiscard = ownDiscard;
        window.ownTapeFix = ownTapeFix; window.ownList = ownList; window.ownAdd = ownAdd; window.ownSheet = ownSheet; window.ownUse = ownUse; window.ownLeft = ownLeft;
        window.ownQty = ownQty; window.ownPaper = ownPaper; window.ownQtyLeft = ownQtyLeft; window.ownTake = ownTake; window.ownTakeMany = ownTakeMany; window.ownThumb = ownThumb; window.OWN_KIND = OWN_KIND;
        window.ownOnChange = ownOnChange; window.ownPendGet = ownPendGet; window.ownTakeKit = ownTakeKit; window.ownKitDesc = ownKitDesc; window.ownTakeMine = ownTakeMine; window.ownErrText = ownErrText; window.ownMode = ownMode;
        window.ownAlbum = ownAlbum; window.ownAlbumGet = ownAlbumGet; window.ownPeek = ownPeek; window.ownSeen = () => (O.idx || []).slice(); window.ownSpent = id => O.spent.has(id); window.ownPendOn = e => e ? ownPendFix(e) : e;   // 읽어 둔 모든 종류 window.ownOpen = ownOpen; window.ownRelBatch = ownRelBatch; window.ownRelBack = ownRelBack; window.ownLineGet = ownLineGet; window.ownSheetImgs = ownSheetImgs;
