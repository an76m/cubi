/* 말랑달콤 다이어리 - js/sharebox.js
   💾 파일로 저장 공통 : 파일 이름 · 작가 묻기 (shxAsk) · .json 내려받기 (shxDownload)
   쓰는 부품 : pref · note
   - 쓰는 곳 : 📤 공유 파일 (js/itemshare.js · 🎭 인형극 파일도) · 🎭 인형극 제목 (js/puppet.js)
   - 예전 스티커 · 배경지 공유 파일(malang_sticker · malang_pattern)과 공유받은 칸은 없앴어요 (도련 11-05 · 공유는 js/itemshare.js 하나) */

        const shxq = id => document.getElementById(id);
        const shxEsc = htmlEsc;   // 🧰 js/util.js
        const shxTxt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);

        /* ⏰ 기간 1 ~ 4주 고르기 (도련 12-30 · 🌈 스티커 올리기 · 📋 게시판 글쓰기 같이) : 칸 html → 켜기 → 고른 주 */
        const shxWkHtml = (nm, on) => `<div class="shx-f">${nm}<div class="shx-wk" role="group" aria-label="${nm}">${[1, 2, 3, 4].map(w => `<button type="button" data-wk="${w}" aria-pressed="${w === on}">${w}주</button>`).join('')}</div><small id="shxTill"></small></div>`;
        const shxWkGet = el => +el.querySelector('[data-wk][aria-pressed="true"]').dataset.wk;
        function shxWkOn(el) {
            const tl = () => { shxq('shxTill').textContent = `${dayTime(Date.now() + shxWkGet(el) * 7 * 864e5)}에 끝나고 서버에서 영구 삭제돼요`; }; tl();
            el.querySelectorAll('[data-wk]').forEach(b => { b.onclick = () => { el.querySelectorAll('[data-wk]').forEach(x => x.setAttribute('aria-pressed', x === b)); tl(); }; });
        }
        /* 파일 이름 · 작가 묻기 → { name, by } 또는 null · 🌈 스티커 공유 = { name, by, hp, wk } (하트 · 공유 기간 몇 주) */
        function shxAsk(title, defName, defBy, noBy, hint, hp) {   // hp : 💗 하트 칸 (0 ~ 10 · 🌈 스티커 공유 · 도련 12-23 · 없으면 칸 없음)            // noBy : 만든 사람 칸 없이 (🎭 인형극 제목 묻기) · hint : 만든 사람 칸 아래 안내 
            return new Promise(resolve => {
                const nick = defBy || nickGet();                            // 🪪 만든 사람 = 주민증 닉네임 (고칠 수 없어요 · 남이 만든 것은 그 사람 이름 그대로 · js/resident.js)
                const sh = hp != null;                                          // sh = 🌈 스티커 공유 (하트 · 공유 기간 칸)
                const N = noteOpen({ cls: 'shx-pop', cardCls: 'shx-card', w: 380, msg: shxEsc(title), body: `
                    <label>${sh ? '스티커 이름' : '파일 이름'}<input type="text" id="shxName" maxlength="40" value="${shxEsc(defName)}" enterkeyhint="next"></label>
                    ${noBy ? '<small>카페에 올릴 때 보이는 파일 이름이에요</small>' : `<div class="shx-f">작가<span class="shx-by">${nick ? shxEsc(nick) : '<small>🏛 주민센터에서 닉네임을 정하면 들어가요</small>'}</span></div>`}
                    ${sh ? `${shxWkHtml('공유 기간', 1)}
                    <div class="shx-f">받을 하트<div class="shx-hp"><button type="button" class="btn" data-hp="-1" aria-label="하나 빼기">−</button><b id="shxHp">${Math.max(0, Math.min(10, +hp || 0))}</b><button type="button" class="btn" data-hp="1" aria-label="하나 더하기">＋</button><small id="shxHpT"></small></div></div>` : ''}
                    ${noBy || !hint ? '' : `<small class="shx-hint">${hint}</small>`}`,
                    btns: [{ t: '취소' }, { t: sh ? '올리기' : '💾 저장', main: 1, ok: () => {
                        const name = shxTxt(shxq('shxName').value, 40).replace(/[\\/:*?"|.]/g, '').trim(); if (!name) { shxq('shxName').focus(); return undefined; }
                        return Object.assign({ name, by: noBy ? '' : nick }, sh ? { hp: Math.max(0, Math.min(10, +shxq('shxHp').textContent || 0)), wk: shxWkGet(el) } : {});
                    } }] }), el = N.el;
                N.done.then(resolve);
                if (sh) shxWkOn(el);
                if (hp != null) { const sh = () => { const v = +shxq('shxHp').textContent || 0; shxq('shxHpT').textContent = v ? '10개까지 정할 수 있어요' : '무료'; }; sh(); el.querySelectorAll('[data-hp]').forEach(b => { b.onclick = () => { shxq('shxHp').textContent = Math.max(0, Math.min(10, (+shxq('shxHp').textContent || 0) + +b.dataset.hp)); sh(); }; }); }
                shxq('shxName').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); N.q('[data-ok]').click(); } };
            });
        }
        function shxDownload(obj, name) {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([JSON.stringify(obj)], { type: 'application/json' }));
            a.download = name + '.json';
            document.body.appendChild(a); a.click();
            setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        }

        window.shxAsk = shxAsk; window.shxDownload = shxDownload;
