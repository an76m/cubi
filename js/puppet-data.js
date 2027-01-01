/* 말랑달콤 다이어리 - js/puppet-data.js
   🎭 인형극 자료 : 배경 · 표정 표 · 값 검사 · 저장
   쓰는 부품 : drvfile · doll-store · drive · pref · doll-check · doll-body · app */

/* 🎭 인형극 : 내가 만든 인형들을 무대에 세우고, 장면마다 배경 · 자리 · 대사 · 표정을 정해서 짧은 상황극을 만들어요
   쓰는 부품 : drvfile · doll-store · app · keeptry · doll-body · settings · itemshare
       (카페 → 🧸 인형방 → 🎭 인형극)
   - 📚 목록 : 내 인형극 · ➕ 새 인형극 · 📂 파일 불러오기 (🙈 공유 스위치)
   - ✏️ 만들기 : 장면(최대 30) → 🏞 배경(무대 9가지 + 내 사진) · 🧸 인형(장면마다 5명까지 · 끌어서 자리 · 크기 · 뒤집기) · 💬 대사(누가 · 표정 · 말)
   - ▶ 공연 : 막이 열리고 → 제목 → 장면마다 말풍선이 타자 치듯 나오고, 말하는 인형은 콩 뛰며 표정이 바뀌어요 → 끝 → 막이 닫혀요
   - 저장 : 로그인 → 내 드라이브 / 말랑달콤 / 인형극 / 제목.json · 게스트 → 이 기기에만
   - 📤 파일로 저장 · 📂 파일 불러오기 = 스티커 · 소품 · 문구와 같은 공유 파일 (js/itemshare.js 한 곳 · ishSavePlay · ishPick · 단추도 같은 SHARE_ON 스위치 · 도련 12-30)
       나온 인형들이 같이 들어 있어서(cast) 파일 하나로 나눌 수 있어요 · 받은 것 = psTake 가 내 인형극에 새 1개로 (from: 'share' · 다시 공유는 안 돼요)
   - 📷 장면 사진 (PNG) · 📔 일기에 붙이기 (장면 사진)
   - 인형 그림 · 움직임은 js/doll-render.js 의 dollDataUrl (인형에 정한 움직임 그대로 살아 움직여요)
   ※ 이 파일이 없어도 다이어리는 정상 동작 (인형극만 '준비 중')
   ※ 파일 불러오는 순서: … → doll-render → doll-store → doll-room → doll-move → char-move → puppet → service */

        const PS_MAX_SCENES = 30, PS_MAX_ACT = 5, PS_MAX_LINES = 20, PS_MAX_CAST = 12, PS_MAX_TEXT = 80, PS_MAX_PICS = 4;
        const PS_GUEST_KEY = 'malang_shows_guest';
        const PS_FOLDER = () => DOLL_FOLDERS.play;
        /* 😊 말할 때 표정 (인형 얼굴 값을 그 대사 동안만 바꿔요) */
        const PS_FACES = {
            '': { n: '🙂 그대로' },
            smile: { n: '😊 웃음', eyes: 'smile', mouth: 'open' },
            wow: { n: '😮 놀람', eyes: 'sparkle', mouth: 'o' },
            sad: { n: '😢 슬픔', eyes: 'sleepy', mouth: 'pout', brows: 'worried' },
            angry: { n: '😤 화남', mouth: 'pout', brows: 'strong' },
            love: { n: '😍 반함', eyes: 'heart', mouth: 'smile' },
            wink: { n: '😉 윙크', eyes: 'wink', mouth: 'smile' },
            sleepy: { n: '😪 졸림', eyes: 'sleepy', mouth: 'cat' }
        };
        /* ---------- 🏞 무대 배경 (1600 × 1000 SVG) ---------- */
        const psStars = (n, seed, h) => { let s = seed, o = ''; for (let i = 0; i < n; i++) { s = (s * 9301 + 49297) % 233280; const x = s / 233280 * 1600; s = (s * 9301 + 49297) % 233280; const y = s / 233280 * h; o += `<circle cx="${x | 0}" cy="${y | 0}" r="${(i % 3) + 1.5}" fill="#fff" opacity="${.5 + (i % 5) / 10}"/>`; } return o; };
        const PS_BG = {
            room: { n: '🏡 내 방', svg: `<rect width="1600" height="1000" fill="#ffe9ef"/><path d="M0 0h1600v700H0z" fill="#fff3e6"/><g fill="#ffd9c2" opacity=".55">${[...Array(20)].map((_, i) => `<rect x="${i * 80}" y="0" width="40" height="700"/>`).join('')}</g><rect x="980" y="130" width="420" height="320" rx="16" fill="#cfeaff" stroke="#fff" stroke-width="22"/><path d="M1190 130v320M980 290h420" stroke="#fff" stroke-width="14"/><circle cx="1090" cy="210" r="34" fill="#fff" opacity=".9"/><path d="M0 700h1600v300H0z" fill="#e8b994"/><path d="M0 700h1600" stroke="#d49a72" stroke-width="10"/><rect x="140" y="420" width="300" height="290" rx="20" fill="#ff9fb6"/><rect x="160" y="440" width="260" height="70" rx="14" fill="#ffd1dc"/><circle cx="560" cy="250" r="70" fill="#fff" opacity=".7"/><path d="M560 190v60l40 24" stroke="#ff8fae" stroke-width="10" fill="none" stroke-linecap="round"/>` },
            park: { n: '🌳 공원', svg: `<defs><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ff"/><stop offset="1" stop-color="#eaf8ff"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#g)"/><g fill="#fff" opacity=".95"><ellipse cx="260" cy="170" rx="120" ry="44"/><ellipse cx="330" cy="140" rx="80" ry="50"/><ellipse cx="1260" cy="230" rx="140" ry="46"/><ellipse cx="1330" cy="200" rx="90" ry="52"/></g><path d="M0 640Q400 560 800 640T1600 620V1000H0z" fill="#9fdc8f"/><path d="M0 760Q500 700 1000 770T1600 740V1000H0z" fill="#7cc96e"/><rect x="190" y="380" width="44" height="300" fill="#a97452"/><circle cx="212" cy="360" r="140" fill="#5fb760"/><circle cx="140" cy="420" r="90" fill="#6cc46c"/><circle cx="290" cy="420" r="90" fill="#6cc46c"/><rect x="1330" y="430" width="40" height="260" fill="#a97452"/><circle cx="1350" cy="410" r="120" fill="#66bd66"/><g fill="#ff8fae">${[...Array(12)].map((_, i) => `<circle cx="${90 + i * 130}" cy="${830 + (i % 3) * 40}" r="12"/>`).join('')}</g>` },
            school: { n: '🏫 교실', svg: `<rect width="1600" height="1000" fill="#fff7e8"/><rect x="250" y="110" width="1100" height="440" rx="16" fill="#3f7a5a" stroke="#b07a4e" stroke-width="26"/><path d="M330 230h360M330 300h260M900 240q60-60 120 0t120 0" stroke="#fff" stroke-width="10" fill="none" opacity=".75" stroke-linecap="round"/><text x="1100" y="470" font-size="60" fill="#fff" opacity=".8" font-family="sans-serif">1+1=2</text><rect x="250" y="560" width="1100" height="20" fill="#b07a4e"/><path d="M0 720h1600v280H0z" fill="#d8b48a"/><g stroke="#c49c70" stroke-width="6">${[...Array(8)].map((_, i) => `<path d="M${i * 220} 720v280"/>`).join('')}</g><circle cx="1480" cy="200" r="70" fill="#fff" stroke="#b07a4e" stroke-width="10"/><path d="M1480 150v50l30 20" stroke="#ff6b8f" stroke-width="8" fill="none"/>` },
            beach: { n: '🏖 바닷가', svg: `<defs><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#dff3ff"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#s)"/><circle cx="1300" cy="200" r="90" fill="#ffe680"/><path d="M0 520h1600v170H0z" fill="#4fb3e8"/><path d="M0 560q100-20 200 0t200 0 200 0 200 0 200 0 200 0 200 0 200 0" stroke="#fff" stroke-width="8" fill="none" opacity=".7"/><path d="M0 660Q800 620 1600 670V1000H0z" fill="#ffe2a8"/><path d="M0 680q120-30 240 0t240 0 240 0 240 0 240 0 240 0 240 0" stroke="#fff" stroke-width="14" fill="none" opacity=".8"/><path d="M200 900l60-260" stroke="#c98b5a" stroke-width="12"/><path d="M80 650q180-140 360 0z" fill="#ff8fae"/><path d="M80 650q60-80 120 0q60-80 120 0q60-80 120 0" fill="#fff" opacity=".6"/><circle cx="1180" cy="880" r="26" fill="#ff9f7f"/>` },
            night: { n: '🌙 밤하늘', svg: `<defs><linearGradient id="n" x2="0" y2="1"><stop offset="0" stop-color="#2b2a63"/><stop offset="1" stop-color="#6b5ba8"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#n)"/>${psStars(70, 7, 620)}<circle cx="1260" cy="190" r="90" fill="#fff6c8"/><circle cx="1295" cy="170" r="80" fill="#3a356f"/><path d="M0 700Q300 620 600 690T1200 680T1600 690V1000H0z" fill="#2d2b55"/><path d="M0 800Q400 750 800 800T1600 790V1000H0z" fill="#3c3a6b"/><g fill="#ffe680">${[...Array(6)].map((_, i) => `<rect x="${200 + i * 210}" y="${720 + (i % 2) * 20}" width="18" height="24" rx="4"/>`).join('')}</g>` },
            cafe: { n: '🍰 카페', svg: `<rect width="1600" height="1000" fill="#fff1e6"/><rect width="1600" height="160" fill="#ff9fb6"/><path d="M0 160${[...Array(17)].map((_, i) => `q50 60 100 0`).join('')}" fill="#ff9fb6" transform="translate(0 0)"/><path d="M0 160${[...Array(17)].map(() => 'q50 60 100 0').join('')}" fill="none" stroke="#fff" stroke-width="8"/><rect x="150" y="300" width="360" height="300" rx="20" fill="#fff" stroke="#e6b88a" stroke-width="12"/><g fill="#ffd1dc"><rect x="190" y="340" width="120" height="100" rx="12"/><rect x="350" y="340" width="120" height="100" rx="12"/></g><rect x="1050" y="320" width="380" height="240" rx="18" fill="#7a5040"/><text x="1240" y="410" font-size="54" text-anchor="middle" fill="#fff" font-family="sans-serif">MENU</text><path d="M1110 460h260M1110 510h200" stroke="#fff" stroke-width="10" opacity=".7"/><path d="M0 720h1600v280H0z" fill="#c98d6a"/><g fill="#b07a58">${[...Array(16)].map((_, i) => `<rect x="${i * 100}" y="${720 + (i % 2) * 140}" width="100" height="140"/>`).join('')}</g><circle cx="800" cy="300" r="40" fill="#ffe680"/><path d="M800 160v100" stroke="#7a5040" stroke-width="6"/>` },
            stage: { n: '🎪 무대', svg: `<rect width="1600" height="1000" fill="#3a1f3d"/><path d="M500 0L180 760h1240L1100 0z" fill="#fff6b8" opacity=".18"/><path d="M0 0h1600v120H0z" fill="#b8243f"/><path d="M0 120${[...Array(16)].map(() => 'q50 70 100 0').join('')}" fill="#b8243f"/><path d="M0 0h170v1000H0zM1430 0h170v1000h-170z" fill="#9c1d36"/><g stroke="#7d1529" stroke-width="10" opacity=".7"><path d="M60 0v1000M120 0v1000M1480 0v1000M1540 0v1000"/></g><path d="M0 760h1600v240H0z" fill="#8a5a3c"/><path d="M0 760h1600" stroke="#ffd36b" stroke-width="10"/><g stroke="#73492f" stroke-width="5">${[...Array(10)].map((_, i) => `<path d="M${i * 170} 760v240"/>`).join('')}</g>` },
            sakura: { n: '🌸 벚꽃길', svg: `<defs><linearGradient id="k" x2="0" y2="1"><stop offset="0" stop-color="#ffe4ef"/><stop offset="1" stop-color="#fff8fb"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#k)"/><g fill="#ffc2d6">${[...Array(8)].map((_, i) => `<circle cx="${i * 230}" cy="${120 + (i % 2) * 60}" r="160"/>`).join('')}</g><g fill="#ffd6e4">${[...Array(8)].map((_, i) => `<circle cx="${110 + i * 230}" cy="${210 + (i % 2) * 40}" r="120"/>`).join('')}</g><g fill="#9b6b55"><rect x="190" y="250" width="34" height="480"/><rect x="1380" y="250" width="34" height="480"/></g><path d="M0 720h1600v280H0z" fill="#d9ecc4"/><path d="M500 1000L720 720h160L1100 1000z" fill="#f3e2c8"/><g fill="#ff9fbd" opacity=".8">${[...Array(26)].map((_, i) => `<ellipse cx="${(i * 197) % 1600}" cy="${300 + (i * 131) % 650}" rx="9" ry="6" transform="rotate(${i * 37} ${(i * 197) % 1600} ${300 + (i * 131) % 650})"/>`).join('')}</g>` },
            snow: { n: '⛄ 눈 오는 날', svg: `<defs><linearGradient id="w" x2="0" y2="1"><stop offset="0" stop-color="#cfe0f2"/><stop offset="1" stop-color="#f4f8fc"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#w)"/><path d="M0 640Q400 580 800 640T1600 630V1000H0z" fill="#fff"/><path d="M1100 520l120-150 120 150z" fill="#5b8a6a"/><path d="M1080 600l140-170 140 170z" fill="#4f7d5f"/><rect x="1205" y="600" width="30" height="60" fill="#8a5a3c"/><circle cx="300" cy="620" r="90" fill="#fff" stroke="#dbe6f0" stroke-width="6"/><circle cx="300" cy="490" r="62" fill="#fff" stroke="#dbe6f0" stroke-width="6"/><circle cx="280" cy="480" r="7" fill="#333"/><circle cx="320" cy="480" r="7" fill="#333"/><path d="M300 495l40 10-40 10z" fill="#ff8f3c"/><g fill="#fff">${[...Array(60)].map((_, i) => `<circle cx="${(i * 233) % 1600}" cy="${(i * 157) % 900}" r="${4 + i % 4}" opacity=".9"/>`).join('')}</g>` }
        };
        const psBgUrl = id => PS_BG[id] ? svgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">${PS_BG[id].svg}</svg>`) : '';
        const PS = { built: false, list: [], show: null, id: null, mt: null, dirty: false, sc: 0, sel: -1, tab: 'bg', saving: false, play: null, bgCache: {} };
        const pzq = id => document.getElementById(id);
        const psEsc = htmlEsc;   // 🧰 js/util.js
        const psLine = s => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, PS_MAX_TEXT);
        const psDrive = () => typeof drive !== 'undefined' && drive.ready && !drive.guest;
        const psClamp = (v, a, b, d) => { v = parseFloat(v); return isNaN(v) ? d : Math.max(a, Math.min(b, v)); };
        /* ---------- 인형극 데이터 : 알려진 값만 통과 (파일 · 다른 사람 인형극도 안전하게) ---------- */
        const psRole = ci => { const c = PS.show && PS.show.cast[ci]; return (c && c.role) || `배우 ${ci + 1}`; };   // 🎭 배역 · 비어 있으면 배우 1 · 2 …
        function psNew() { return { v: 1, title: '', by: psNick(), cast: [], pics: [], scenes: [{ bg: 'room', actors: [], lines: [] }] }; }
        function psNick() { return nickGet(); }                                   // 🪪 주민증 닉네임 (js/resident.js · 고칠 수 없어요)
        function psClean(o) {
            if (!o || typeof o !== 'object') return null;
            const cast = (Array.isArray(o.cast) ? o.cast : []).slice(0, PS_MAX_CAST).map(c => { const d = c && sanitizeDoll(c.doll); if (!d) return null; const r = Object.assign({ doll: d }, typeof c.src === 'string' && /^[\w-]{1,80}$/.test(c.src) ? { src: c.src } : {}), ro = dollText(c.role, 10); if (ro) r.role = ro; return r; });   // 🎭 role = 배역 (도련 12-11 · 인형돌엔 이름이 없어요 · 그 인형극 안에서만)
            const pics = (Array.isArray(o.pics) ? o.pics : []).slice(0, PS_MAX_PICS).map(u => typeof u === 'string' && u.length < 900000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u) ? u : null);
            const scenes = (Array.isArray(o.scenes) ? o.scenes : []).slice(0, PS_MAX_SCENES).map(s => {
                if (!s || typeof s !== 'object') return null;
                const bg = PS_BG[s.bg] ? s.bg : (/^pic[0-3]$/.test(s.bg) && pics[+s.bg.slice(3)] ? s.bg : 'room');
                const actors = (Array.isArray(s.actors) ? s.actors : []).slice(0, PS_MAX_ACT).filter(a => a && Number.isInteger(a.c) && cast[a.c])
                    .map(a => ({ c: a.c, x: Math.round(psClamp(a.x, 4, 96, 50) * 10) / 10, y: Math.round(psClamp(a.y, 35, 100, 94) * 10) / 10, s: Math.round(psClamp(a.s, .4, 1.8, 1) * 100) / 100, f: !!a.f }));
                const lines = (Array.isArray(s.lines) ? s.lines : []).slice(0, PS_MAX_LINES).filter(l => l && typeof l.t === 'string')
                    .map(l => ({ w: Number.isInteger(l.w) && l.w >= 0 && l.w < actors.length ? l.w : -1, e: PS_FACES[l.e] ? l.e : '', t: psLine(l.t) })).filter(l => l.t);
                return { bg, actors, lines };
            }).filter(Boolean);
            if (!scenes.length) scenes.push({ bg: 'room', actors: [], lines: [] });
            return Object.assign({ v: 1, title: dollText(o.title, 20), by: dollText(o.by, 12), cast, pics, scenes }, o.from === 'share' ? { from: 'share' } : {});   // from = 📥 공유받은 인형극
        }
        /* 저장할 때 : 장면에서 안 쓰는 인형 · 사진은 빼고 번호를 다시 매겨요 */
        function psPack(show) {
            const usedC = new Map(), usedP = new Map(), cast = [], pics = [];
            const scenes = show.scenes.map(s => {
                let bg = s.bg;
                if (/^pic\d$/.test(bg)) { const i = +bg.slice(3); if (!usedP.has(i) && show.pics[i]) { usedP.set(i, pics.length); pics.push(show.pics[i]); } bg = usedP.has(i) ? 'pic' + usedP.get(i) : 'room'; }
                const actors = s.actors.filter(a => show.cast[a.c]).map(a => {
                    if (!usedC.has(a.c)) { usedC.set(a.c, cast.length); const c0 = show.cast[a.c]; cast.push(Object.assign({ doll: c0.doll }, c0.src ? { src: c0.src } : {}, c0.role ? { role: c0.role } : {})); }
                    return Object.assign({}, a, { c: usedC.get(a.c) });
                });
                return { bg, actors, lines: s.lines.filter(l => l.t).map(l => ({ w: l.w, e: l.e, t: l.t })) };
            });
            return Object.assign({ v: 1, title: show.title, by: show.by, cast, pics, scenes }, show.from === 'share' ? { from: 'share' } : {});
        }
        const psName = show => (dollText(show.title, 20).replace(/[\\/:*?|]/g, '').trim() || '이름 없는 인형극');
        /* ---------- 저장소 : 로그인 → 드라이브 / 게스트 → 이 기기 ---------- */
        function psGuestRead() { try { const a = JSON.parse(localStorage.getItem(PS_GUEST_KEY)) || []; return Array.isArray(a) ? a : []; } catch (e) { return []; } }
        function psGuestWrite(a) { try { localStorage.setItem(PS_GUEST_KEY, JSON.stringify(a)); return true; } catch (e) { showMsg('이 기기의 저장 공간이 부족해요.<br>로그인하면 구글 드라이브에 저장할 수 있어요.'); return false; } }
        async function psList() {
            if (!psDrive()) return psGuestRead().map(e => ({ id: e.id, name: e.show && e.show.title || '이름 없는 인형극', mt: e.mt, show: psClean(e.show) })).filter(e => e.show).sort((a, b) => (b.mt || 0) - (a.mt || 0));
            const dir = await getFolder(PS_FOLDER(), false);
            if (!dir) return [];
            const fs = await driveList(`'${dir}' in parents and mimeType!='${FOLDER_MIME}' and trashed=false`, 'id,name,modifiedTime,size');
            /* 📚 제목 = 인형극 / 목록1.json { 파일 번호: 제목 } (도련 2027-01-01 · 파일명에는 제목을 안 적어요) · 목록에 없는 것만 그 파일을 읽어서 채워요 */
            const P = fs.filter(f => { const p = fnParse(f.name); return p && p.info === '인형극'; }), lf = fs.find(f => f.name === PS_LIST);
            PS.lf = lf ? lf.id : ''; PS.nms = {};
            if (lf) { try { const o = JSON.parse(await readFileText(lf.id)); if (o && o.nm && typeof o.nm === 'object') PS.nms = o.nm; } catch (e) { console.warn('인형극 목록', e); } }
            let fix = Object.keys(PS.nms).some(id => !P.some(f => f.id === id)); if (fix) Object.keys(PS.nms).forEach(id => { if (!P.some(f => f.id === id)) delete PS.nms[id]; });
            for (const f of P) if (typeof PS.nms[f.id] !== 'string') { try { const o = psClean(JSON.parse(await readFileText(f.id))); PS.nms[f.id] = (o && o.title) || '이름 없는 인형극'; fix = true; } catch (e) { if (e && e.code) throw e; PS.nms[f.id] = '이름 없는 인형극'; } }
            if (fix) psNames(dir).catch(e => console.warn('인형극 목록', e));
            return P.map(f => ({ id: f.id, name: PS.nms[f.id], mt: f.modifiedTime, size: +f.size || 0 }))
                .sort((a, b) => Date.parse(b.mt) - Date.parse(a.mt));
        }
        const PS_LIST = '목록1.json';
        async function psNames(dir) {                                         // 제목 목록 올리기
            dir = dir || await getFolder(PS_FOLDER(), true); const body = JSON.stringify({ v: 1, nm: PS.nms || {} }); let r;
            try { r = await driveUpsert(dir, PS_LIST, PS.lf || null, body); } catch (e) { if (!(PS.lf && e && e.code === 'gone')) throw e; r = await driveUpsert(dir, PS_LIST, null, body); }
            PS.lf = r.id;
        }
        async function psRead(ent) {
            if (ent.show) return ent.show;
            return psClean(JSON.parse(await readFileText(ent.id)));
        }
        async function psSaveStore() {
            const r = await psPut(PS.show, PS.id, PS.nm);
            if (!r) return false;
            PS.id = r.id; PS.mt = r.mt; PS.nm = r.nm; return true;
        }
        /* 인형극 하나 저장 (id 없으면 새 1개) → { id, mt, nm } · 못 하면 null */
        async function psPut(show, id, nm) {
            const body = psPack(show), name = psName(show);
            if (!psDrive()) {
                const list = psGuestRead(), now = Date.now(); id = id || 'g-' + now.toString(36);
                const next = [{ id, show: body, mt: now }].concat(list.filter(e => e.id !== id));
                return psGuestWrite(next) ? { id, mt: now, nm: name } : null;
            }
            const dir = await getFolder(PS_FOLDER(), true);
            // 🗑 id 가 그 사이 지워졌으면 = 쓰기가 'gone' → 아래에서 새로 만들어요 (도련 11-17 · 예전 = 쓰기 전에 살아 있나 묻기)
            if (!PS.nms) await psList();                                          // 제목 목록을 아직 안 읽었으면 먼저
            let saved; const file = fnNew('인형극') + '.json';                  // 🏷 새로 만들 때만 쓰여요 (고칠 때는 번호로)
            try { saved = await driveUpsert(dir, file, id, JSON.stringify(body)); }
            catch (e) { if (e && e.code === 'gone') saved = await driveUpsert(await getFolder(PS_FOLDER(), true), file, null, JSON.stringify(body)); else throw e; }
            if (PS.nms[saved.id] !== name) { PS.nms[saved.id] = name; await psNames(dir).catch(e => console.warn('인형극 목록', e)); }   // 새것 · 제목이 바뀌었을 때만
            return { id: saved.id, mt: saved.modifiedTime, nm: name };
        }
        /* 📥 공유받은 인형극 1개 → 내 인형극에 새 1개 (js/itemshare.js ishReceive 가 불러요) → 넣었으면 true */
        async function psTake(o, by) {
            const show = o && Array.isArray(o.scenes) ? psClean(o) : null; if (!show) return false;
            show.from = 'share'; show.by = dollText(by, 12) || show.by; if (!show.title) show.title = '받은 인형극';
            if (!(await psPut(show, null))) throw new Error('인형극 저장');
            if (PS.built && !PS.show && getComputedStyle(pzq('puppetShow')).display !== 'none') psShowList();   // 📚 목록을 보던 중 = 바로 보여요
            return true;
        }
        async function psDelete(ent) {
            if (!psDrive()) { psGuestWrite(psGuestRead().filter(e => e.id !== ent.id)); return; }
            await driveKill(ent.id);                                           // 🔥 바로 영구 삭제 (도련 11-29 · 휴지통 없음)
        }

        window.psTake = psTake;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['puppet-data'] = true;
