/* 말랑달콤 다이어리 - js/ownpic.js
   🖼 종이 미리보기 · 뗀 자리 모양
   쓰는 부품 : stickerpeel */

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

        window.ownThumb = ownThumb;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ownpic'] = true;
