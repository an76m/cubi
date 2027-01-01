/* 말랑달콤 다이어리 - js/dystrap.js
   🔘 스트랩 (바인더 커버의 끈 · 똑딱이) : 잠겨 있으면 안 열리고, 끈을 끌면 풀려요
   쓰는 부품 : 끌기 · 잠김 기억 js/util.js (strapDrag · strapIsOpen · strapPut · strapNudgeFx) · 커버 모습 js/dycase.js (ckOf · ckFlex)
   부르는 곳 : 색 칠할 때 js/dycolor.js · 표지를 밀 때 js/page.js (dyStrapLocked · dyStrapNudge) */

        /* 🔘 스트랩 바인더 (도련 11-28 시안 A '모든지 현실처럼') : 링 바인더 표지 + 오른쪽 끈 + 은색 똑딱이 (상품공방 '스트랩')
           - 잠겨 있으면 표지가 안 열려요 (밀면 들썩 · js/page.js grab → dyStrapLocked · dyStrapNudge)
           - 끈을 오른쪽으로 끌면 = 풀려요 (끈이 바깥으로 젖혀져요) · 풀린 끈을 왼쪽으로 끌어 덮으면 = 잠겨요 · 덮을 때 저절로 안 잠겨요 (수동 · 도련 11-28)
           - 잠김 · 풀림 = 권마다 이 기기에 (malang_strap · 화면 모습이라 드라이브엔 안 올려요) */
        function dyStrapNow() {
            { const id = dkyCur(), k = window.ckKeyOf && ckKeyOf(id); if (k && ckOf(id)) return { key: 'ck:' + k, ck: 1 }; if (id && window.ckOf && ckOf(id)) return { key: id, ck: 1 }; }   // 🧥 커버 끈이 먼저
            const t = dkType();
            return t && t.strap ? { key: String(t.id) } : null;
        }
        const strapShut = key => !strapIsOpen(key);                           // 처음 = 잠긴 채 와요 (저장 = js/util.js strapIsOpen · strapPut · 책 엔진과 같이)
        function dyStrapPaint() {
            const cp = document.getElementById('coverPage'), bk = document.getElementById('diaryBook'), s = dyStrapNow(); document.documentElement.classList.toggle('dy-strap', !!s);
            let el = document.getElementById('cvStrap');
            if (!s || !cp || !bk) { if (el) el.remove(); return; }
            if (!el) {
                el = document.createElement('div'); el.id = 'cvStrap'; el.className = 'cv-strap';
                el.innerHTML = '<i class="cv-sock" aria-hidden="true"></i><b class="cv-band" title="끈을 끌어서 똑딱이 풀기 · 잠그기"></b>';
                el.querySelector('.cv-band').addEventListener('pointerdown', strapDown);
            }
            if (el.parentNode !== bk) bk.appendChild(el);                        // 책 안 · 겉표지 위 (겉표지는 밖을 잘라서 끈이 나올 수 없어요 · css .cv-strap = 겉표지와 같은 자리)
            el.dataset.k = s.key; el.classList.toggle('open', !strapShut(s.key)); el.style.removeProperty('--sr');
            { const bd = el.querySelector('.cv-band'), K = s.ck && window.ckOf ? ckOf(dkyCur()) : null; if (bd._flex && bd._flexId !== (K && K.id)) { bd._flex.kill(); bd._flex = null; }   // 🧥 = 말랑한 끈 (js/dycase.js ckFlex)
                if (K) { bd.removeAttribute('style'); if (!bd._flex) { bd._flexId = K.id; bd._flex = ckFlex(bd, el, K, !strapShut(s.key)); } else if (!bd._flex.raf) bd._flex.at(!strapShut(s.key)); } }
            if (s.ck) { }
            else { const cs = getComputedStyle(cp), band = el.querySelector('.cv-band'); Object.assign(band.style, { backgroundImage: cs.backgroundImage, backgroundColor: cs.backgroundColor, backgroundSize: cs.backgroundSize, backgroundPosition: '0 0' }); }   // 끈 = 표지와 같은 무늬 그대로
        }
        function strapDown(e) {                                                // 🔘 끌기 = js/util.js strapDrag (책 엔진과 같이)
            const el = document.getElementById('cvStrap'); if (!el) return;
            strapDrag(e, e.currentTarget, el, (open, hush) => { strapPut(el.dataset.k, open); if (!hush) strapSnd(); });
        }
        function strapSnd() { try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const a = strapSnd.a || (strapSnd.a = new C()), t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.setValueAtTime(1800, t); o.frequency.exponentialRampToValueAtTime(500, t + .05); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .07); o.connect(g).connect(a.destination); o.start(t); o.stop(t + .08); } catch (e) {} }   // 🔊 딱!
        let strapTold = 0;
        window.dyStrapLocked = () => { const s = dyStrapNow(); return !!s && strapShut(s.key) && !!document.getElementById('cvStrap'); };
        window.dyStrapNudge = e => {                                           // 잠긴 채 밀면 = 표지가 들썩 · 처음 몇 번은 말풍선
            const cp = document.getElementById('coverPage'), el = document.getElementById('cvStrap'); if (!cp) return;
            strapNudgeFx(cp, el);                                              // 들썩 + 끈 반짝 (js/util.js · 책 엔진과 같이)
            if (strapTold < 3 && window.bubbleAt && el) { strapTold++; const r = el.querySelector('.cv-band').getBoundingClientRect(); bubbleAt('strapSay', 'twz-say', '🔘 끈을 오른쪽으로 끌어 똑딱이를 먼저 풀어요', r.left + r.width / 2, r.top, { half: 140, dy: 14, top: 40 }); }
        };
        window.dyStrapPaint = dyStrapPaint; window.strapSnd = strapSnd;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dystrap'] = true;
