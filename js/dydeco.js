/* 말랑달콤 다이어리 - js/dydeco.js
   📒 펼친 둘레 그림 : 뒤 표지 · 가운데 접힘 · 링 · 밴드 · 책갈피 끈
   쓰는 부품 : 지금 권 js/dytypes.js · 색 js/dycolor.js · 링 그림 js/book.js (BOOK_RING) */

        /* 페이지 둘레 꾸밈 : 커버(뒤) · 가운데 접힘 · 링 · 밴드 · 책갈피 끈(앞) */
        const dyHy = (b, h) => b === 'ring' && window.bookHoles ? bookHoles(h, 'ring').map(y => (y / h * 100).toFixed(3) + '%') : null;   // 🕳️ 링 · 구멍 자리 = 종이 세로에 대한 % (책상 · 샵 펼쳐보기 · 바인더 조립 같이)
        function dyParts(t) {                                                  // 📖 노트 · 바인더 틀 부품 (책상 #dyBack · #dyFront · 책 엔진 js/book.js bookFrameHtml)
            const back = [], front = [];
            const rings = n => { let h = ''; for (let i = 0; i < n; i++) h += `<i>${window.BOOK_RING || ''}</i>`; return h; };   // 🔗 앱 공통 링 (js/book.js · 도련 12-10)
            back.push('<i class="dy-ckst"></i><b class="dy-cov"></b>');   // dy-ckst = 🧥 커버 끈 (씌웠을 때만 보여요 · css/dycase.css)
            front.push(t.b === 'ring' ? '<span class="dy-gap"></span>' : '<span class="dy-fold"></span>');   // 🗂️ 바인더는 링 때문에 두 속지가 떨어져 있어요 (가운데로 표지 안쪽이 보여요)
            if (t.b === 'ring') front.push(`<span class="dy-rings">${rings(6)}</span><span class="dy-tape"></span><span class="dy-tape b"></span><span class="dy-seam"></span><span class="dy-edge-w"><i class="dy-edge-f"></i></span>`
                + ['out', 'in'].map(k => `<button type="button" class="dy-bo-btn ${k}" tabindex="-1">${k === 'out' ? '<span class="a">📤<small>꺼내기</small></span><span class="h">🔓<small><i class="dy-bo-ar">↔</i> 옆으로 끌어서<br>링 열기</small></span>' : '📥<small>끼우기</small>'}</button>`).join(''));   // 📤 꺼내서 꾸미기 (bdOut · bdIn)
            if (t.b === 'tn') front.push('<span class="dy-band"></span>');
            if (t.b === 'spread') front.push('<span class="dy-rib"></span>');
            if (t.b === 'hard') front.push('<span class="dy-band hard"></span>');
            return [back.join(''), front.join(''), t.b === 'ring' ? `<span class="dy-holes">${'<i></i>'.repeat(12)}</span>` : ''];   // 🕳️ 구멍은 종이 위 · 스티커 아래 (#dyHoleL · 펀칭기로 뚫은 스티커에만 구멍 · bdPierce)
        }
        function dyDeco() {                                                    // js/page.js refreshLayout 끝에서 불러요
            const page = document.getElementById('innerPage'), cv = document.getElementById('canvasArea'), book = document.getElementById('diaryBook'), wr = document.getElementById('diaryWrapper');
            if (!page || !cv || !book) return;
            const t = dyLook(), mode = dyMode();
            book.classList.add('dy-sp'); book.classList.toggle('dy-one', mode !== 'spread');
            dvRender();                                                        // 📖 날짜바 양 끝 왼쪽 · 오른쪽 페이지 스위치
            book.style.setProperty('--dy-w', book.clientWidth + 'px');
            if (mode !== 'swipe') dyViewSet(mode === 'right' ? 'r' : 'l');
            if (wr) wr.style.marginLeft = mode === 'spread' && isCoverOpen ? book.clientWidth + 'px' : '';   // 💻 펼침면을 화면 가운데로
            let bk = document.getElementById('dyBack'), fr = document.getElementById('dyFront');
            if (!bk) { bk = document.createElement('div'); bk.id = 'dyBack'; bk.className = 'dy-deco'; bk.setAttribute('aria-hidden', 'true'); page.prepend(bk); }
            if (!fr) { fr = document.createElement('div'); fr.id = 'dyFront'; fr.className = 'dy-deco'; fr.setAttribute('aria-hidden', 'true'); page.appendChild(fr); }
            let hl = document.getElementById('dyHoleL'); if (!hl) { hl = document.createElement('div'); hl.id = 'dyHoleL'; hl.className = 'dy-deco'; hl.setAttribute('aria-hidden', 'true'); cv.after(hl); }
            {   // 🕳️ 링 · 구멍 자리 = 실제 규격 (js/book.js bookHoles · 도련 11-28 '구멍도 현실 규격대로') : --hy1~6 = 종이 위에서 구멍 가운데까지 (세로 %)
                const Y = dyHy(t.b, ((window.dyMmOf && dyMmOf()) || [105, 148])[1]);
                page.classList.toggle('dy-hy', !!Y); if (Y) Y.forEach((y, i) => page.style.setProperty('--hy' + (i + 1), y));
            }
            const dk = t.id + t.b; if (bk.dataset.k !== dk) { const [b, f, h] = dyParts(t); bk.innerHTML = b; fr.innerHTML = f; hl.innerHTML = h; bk.dataset.k = fr.dataset.k = dk; }
            [bk, fr, hl].forEach(el => Object.assign(el.style, { left: cv.offsetLeft + 'px', top: cv.offsetTop + 'px', width: cv.offsetWidth + 'px', height: cv.offsetHeight + 'px' }));
            page.dataset.dy = book.dataset.dy = t.b; page.style.setProperty('--dy-c', t.c);
            page.classList.add('dy-noholes');                                  // 펼침면은 링 구멍 대신 가운데 묶음 (링 · 밴드 · 실)
            if (window.dyColorPaint) dyColorPaint();                         // 🎨 펼친 권의 색 (js/dycolor.js)
            dkCoverPaint();
            bdSync();
            gdSync();                                                          // ✂️ 📎 집게 · 🪡 핀셋
        }

        window.dyParts = dyParts; window.dyHy = dyHy; window.dyDeco = dyDeco;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dydeco'] = true;
