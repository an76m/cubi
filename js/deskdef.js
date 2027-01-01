/* 말랑달콤 다이어리 - js/deskdef.js
   🪑 책상 소품 정의 하나로 (도련 12-05 '같은 기능이면 한 곳만 고쳐도 다 고쳐지게')
   쓰는 부품 : 없음
   - 앱 · 🧁 상품공방이 같은 파일을 써요 (상품공방 = 도구/AI도구/엔진맞추기/ai_sync.py 가 그대로 넣어요 · 상품공방 쪽은 손으로 고치지 않기)
   - 새 종류 = DESK_KINDS 에 한 줄 · 새 서랍 여는 모양 = DKD_WAY 에 한 줄 · 그 밖에 고칠 곳 없어요
     (표에 없는 종류 = 상품 '종류이름' · '종류아이콘' 으로 · 기능 없음 · 도련 11-06 · 상품공방 종류 폴더 이름 그대로)

   DESK_KINDS = 소품 종류 (상품 '소품.kind')
     n    = 이름 : 🏪 샵 칸 · 📦 소품함 탭 · 🧁 상품공방 종류 폴더 (기본/책상소품/<n>)
     ic   = 아이콘 (🏪 샵 칸 · 그림이 없을 때)
     can  = 기능 (종류로만 · 도련 11-27 '현실처럼 · 기능을 섞지 않아요') : turn ↔ 좌우 돌리기 · light 💡 불빛 (🕯️ 불꽃) · clock 🕰 시계 · memo 📝 메모 붙이기
            rope 🎐 전구줄 (js/desklights.js) · peg 📷 집게 사진 · label 🏷️ 라벨 기계 (js/labeler.js) · camera 📷 말랑 디카 · print 🖨️ 스티커 프린터 · pad 💻 컴퓨터 · app 💿 앱 카드 · phone 📞 폰 (js/fphone.js) · cal 📅 탁상 달력
            → 기능마다 꾸미기 · 톡 = js/deskcustom.js DC_CAN
     g    = 📦 소품 큰 묶음 (도련 12-31 · 시안 168) : store 🗄️ 수납용품 (담는 것) · acc 🎀 악세사리 (다는 것) · 없으면 elec 이면 🔌 전자기기 · 나머지 (새 종류 폴더도) 🪴 장식품 (놓고 보는 것) → DESK_GRP · dkGrpOf · 📦 소품함 왼쪽 · 🧁 상품공방 목록이 같이 써요 (상품 폴더 · 드라이브는 안 나눠요)
     furn = 🗄 가구 (도련 12-04) : 늘 다른 소품 · 다이어리 뒤 층 (js/desk.js dkLayers)
     elec = 🔌 전자기기 (도련 12-19) : 🏪 가게 🔌 전자기기 코너에 놓여요
     sk   = 🏪 샵 · 📦 소품함에만 보이는 꾸밈 칸 (🧱 벽지 · 🪵 책상판 = 소품이 아니에요 · js/deskskin.js) */
const DESK_KINDS = {
    drawer: { n: '서랍장', g: 'store', ic: '🗄️', furn: 1 },
    riser: { n: '받침대', g: 'store', ic: '🖥️', furn: 1 },
    wallshelf: { n: '벽선반', g: 'store', ic: '🪜', furn: 1 },
    taperack: { n: '마테정리함', g: 'store', ic: '🎀', furn: 1 },
    bookshelf: { n: '책꽂이', g: 'store', ic: '📚', furn: 1 },
    pencup: { n: '펜꽂이', g: 'store', ic: '🖊️' },
    basket: { n: '바구니', g: 'store', ic: '🧺' },
    clock: { n: '시계', ic: '⏰', can: ['clock'], elec: 1 },
    lamp: { n: '스탠드', ic: '💡', can: ['turn', 'light'], elec: 1 },
    candle: { n: '캔들', ic: '🕯️', can: ['turn', 'light'] },
    board: { n: '게시판', ic: '📌', can: ['memo'] },
    lights: { n: '전구줄', ic: '✨', can: ['rope'], elec: 1 },
    peg: { n: '집게사진', ic: '📷', can: ['peg'] },
    labeler: { n: '라벨기', ic: '🏷️', can: ['label'], elec: 1 },
    digicam: { n: '디카', ic: '📷', can: ['camera'], elec: 1 },
    printer: { n: '프린터', ic: '🖨️', can: ['print'], elec: 1 },   // 🖨️ 스티커 프린터 · 3D 프린터 (상품 소품.p3 가 있으면 3D · js/print3d.js · 도련 12-28)
    computer: { n: '컴퓨터', ic: '💻', can: ['pad'], elec: 1 },   // 💻 태블릿 · 노트북 · 일체형 모두 (모양만 달라요 · 할 수 있는 일 = 설치한 앱 · 도련 12-28)
    app: { n: '앱', ic: '💿', can: ['app'], elec: 1 },   // 💿 앱 카드 → 컴퓨터에 설치 (js/deskapp.js)
    phone: { n: '폰', ic: '📞', can: ['phone'], elec: 1 },   // 📞 피처폰 (js/fphone.js · 가지고 있어야 떠요 · 톡 = 펼치기 · 도련 12-10)
    deskcal: { n: '달력', ic: '📅', can: ['cal'] },
    doll: { n: '인형', ic: '🧸' },
    vase: { n: '꽃병', ic: '💐' },
    keyring: { n: '키링', g: 'acc', ic: '🔑' },   // 🔑 다는 것 (js/dykey.js · 바인더 · 투명커버 노트에 달아요 · 책상에 놓아도 돼요 · 도련 12-31)
    band: { n: '밴드', g: 'acc', ic: '🎗️' },   // 🎗️ 고무줄 (js/dyband.js 물리 · js/dyacc.js · 노트에 둘러요 · 도련 12-31)
    pin: { n: '뱃지', g: 'acc', ic: '📌' }, patch: { n: '와펜', g: 'acc', ic: '🧵' },   // 📌 🧵 천 · 가죽 바인더에 달아요 (js/dyacc.js)
    어항: { n: '어항', ic: '🐠' }   // 🐠 수족관 (js/aquarium.js · 톡 = 3D + 돌보기)
};
const DESK_SKIN_KINDS = { wallpaper: { n: '벽지', ic: '🧱', sk: 'wall' }, desktop: { n: '책상', ic: '🪵', sk: 'top' } };
const DESK_GRP = [['store', '🗄️', '수납용품'], ['elec', '🔌', '전자기기'], ['deco', '🪴', '장식품'], ['acc', '🎀', '악세사리'], ['base', '🧱', '벽지 · 책상']];   // 📦 소품 큰 묶음 (보이는 차례) · 🏪 가게 코너도 이 묶음 그대로 (js/shopscene.js · 도련 12-31)
const dkGrpOf = k => DESK_SKIN_KINDS[k] ? 'base' : (DESK_KINDS[k] || {}).g || ((DESK_KINDS[k] || {}).elec ? 'elec' : 'deco');   // 종류 → 큰 묶음
const dkKindCan = k => ((DESK_KINDS[k] || {}).can || []).slice();               // 그 종류 기능
const dkKindFurn = k => !!(DESK_KINDS[k] || {}).furn;                            // 🗄 가구인가요
const dkKindName = k => (DESK_KINDS[k] || DESK_SKIN_KINDS[k] || {}).n || String(k || '');   // 이름 (표에 없으면 종류 그대로 = 새 종류 폴더 이름)

/* 🗄 서랍 여는 모양 (도련 12-05 '앞으로 빼는 것 · 옆으로 여는 것 · 왼쪽 · 오른쪽') : 상품 '소품.open' = 칸마다 쉼표로 (하나만 쓰면 모든 칸 · 없으면 pull)
     cls = 앞판 · 서랍 속 class (css .dkd-front · .dkd-hole) · tf(f) = 열린 만큼 0 ~ 1 → 앞판 transform
     drag = 끄는 쪽 [x, y] (그 쪽으로 끌면 열려요) · len = 다 열릴 때까지 끄는 길이 (칸 크기 배) */
const DKD_WAY = {
    pull: { n: '앞으로 빼기', cls: '', tf: f => `translateY(${16 * f}%) scale(${1 + .06 * f})`, drag: [0, 1], len: .55 },
    left: { n: '🚪 왼쪽 경첩 문', cls: ' door left', tf: f => `perspective(700px) rotateY(${-68 * f}deg)`, drag: [-1, 0], len: .62 },
    right: { n: '🚪 오른쪽 경첩 문', cls: ' door right', tf: f => `perspective(700px) rotateY(${68 * f}deg)`, drag: [1, 0], len: .62 }
};
const dkdWays = v => String(v == null ? '' : v).split(',').map(t => t.trim());   // '소품.open' → 칸마다
const dkdWayOf = (v, i) => { const L = dkdWays(v), w = L.length > 1 ? L[i] : L[0]; return DKD_WAY[w] ? w : 'pull'; };   // i 번째 칸이 여는 모양
/* 🚪 칸과 여는 판 나누기 (도련 12-07 '칸은 가로인데 열리는 건 세로') : 상품 '소품.doors' = 여는 판 (문 · 앞판) [왼, 위, 오른, 아래] % · 비우면 칸이 그대로 앞판 (빼는 서랍 · 예전 그대로)
     판이 있으면 '소품.open' = 판마다 (없으면 칸마다) · 칸을 누르면 그 칸에 겹친 판이 모두 열려요 (유리 장식장 = 가운데 선반 톡 → 문 두 짝) · 판이 안 겹친 칸 = 칸 자체가 앞판 (빼기)
     dkdFronts(소품, 칸 번호) → [{ r 판 네모, way 여는 모양, self 칸 자체 }] · dkdUnder(소품, 판들) → 그 판 뒤의 칸 번호들 (🔍 투명 칸 물건 · 유리) */
const dkdOv = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));   // 두 네모 겹친 넓이
const dkdDoors = o => (Array.isArray(o && o.doors) ? o.doors : []).filter(d => Array.isArray(d) && d.length >= 4 && d.slice(0, 4).every(v => isFinite(+v)));
function dkdFronts(o, si) {
    const S = (o && o.slots) || [], r = S[si], D = dkdDoors(o); if (!r) return [];
    if (!D.length) return [{ r, way: dkdWayOf(o.open, si), self: 1 }];                       // 판 없음 = 칸이 앞판 (예전 그대로)
    const L = D.map((d, i) => ({ r: d.slice(0, 4).map(Number), way: dkdWayOf(o.open, i) })).filter(f => dkdOv(f.r, r) > (r[2] - r[0]) * (r[3] - r[1]) * .2);
    return L.length ? L : [{ r, way: 'pull', self: 1 }];                                     // 판이 안 겹친 칸 = 빼는 서랍
}
const dkdUnder = (o, F) => ((o && o.slots) || []).map((r, i) => F.some(f => f.self ? f.r === r : dkdOv(f.r, r) > (r[2] - r[0]) * (r[3] - r[1]) * .2) ? i : -1).filter(i => i >= 0);
/* 🔍 투명 칸 (도련 12-06 · B안) : 상품 '소품.see' = 칸마다 쉼표로 1 (투명) · 0 (닫힌 칸) · 하나만 쓰면 모든 칸 · 없으면 모두 닫힌 칸
     투명 칸 = 서랍장 그림 (안쪽 · 선반 = 맨 뒤) → 든 물건 → 상품 '유리' (🔲 마스크 = 앱이 디자인으로 유리 그림을 구워요 · 상품공방 🔍 유리 마스크 만들기 · 🚪 소품.gl 'door' = 색 있는 문 그림 · 디자인 = 안쪽 · js/deskitem.js dkBake · 도련 12-07) · 유리 그림이 없으면 투명 칸도 없어요 */
const dkSeeOf = (v, i) => { const L = dkdWays(v), t = L.length > 1 ? L[i] : L[0]; return t === '1'; };   // i 번째 칸이 투명한가요
const dkSeeBad = (v, n) => { if (v == null || v === '') return ''; const L = dkdWays(v); return L.some(t => t !== '1' && t !== '0') ? '1 · 0 만 써요' : L.length > 1 && L.length !== n ? `칸 ${n}개 · 투명 ${L.length}개` : ''; };   // 🧁 검수
const dkdWayBad = (v, n) => { if (v == null || v === '') return ''; const L = dkdWays(v); return L.some(t => !DKD_WAY[t]) ? Object.keys(DKD_WAY).join(' · ') + ' 만 써요' : L.length > 1 && L.length !== n ? `칸 ${n}개 · 모양 ${L.length}개` : ''; };   // 🧁 검수
