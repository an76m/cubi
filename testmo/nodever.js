/* 🧪 필터 3개 = 노드 버전 (기본 카드 글로 엮음 · js/nodefx.js parse) · 셰이더 코드 버전 (js/envfxmore.js) 과 같은 셈 · 시험용 (도련 12-23) */
window.TMO_NODE = {
    ring: `let d=edge()*100.; let k=fract(d/20.-time()); let px=(x(uv())-.5)*400.; let py=(.5-y(uv()))*400.;
let e=smoothstep(268.,215.,abs(px))*smoothstep(288.,230.,abs(py));
let al=smoothstep(0.,.12,k)*smoothstep(.52,.4,k)*step(0.,d)*exp(0.-d/62.)*e;
let t=d*.006-.15*sin(time()*6.2831853);
let c=rgba(.62+.38*cos(6.2831853*t),.62+.38*cos(6.2831853*(t+.33)),.62+.38*cos(6.2831853*(t+.67)),1.)*al;
let m=img(); m+c*(1.-a(m))`,
    glch: `let px=(x(uv())-.5)*400.; let py=(.5-y(uv()))*400.; let d=edge()*100.;
let s=floor(time()*15.); let r=floor(py/18.); let z=hash(vec2(r,s)); let on=step(.78,z)*step(.35,hash(vec2(s,8.)));
let dx=(hash(vec2(r,s+4.))-.5)*95.*on; let j=5.+9.*step(.7,hash(vec2(s,3.)));
let ca=tex(img(),uv()+vec2((dx+j)/400.,0.)); let cb=tex(img(),uv()+vec2(dx/400.,0.)); let cc=tex(img(),uv()+vec2((dx-j)/400.,0.));
let f=.9+.1*sin(py*1.6);
let o=rgba(r(ca)*f,g(cb)*f,b(cc)*f,max(a(ca),max(a(cb),a(cc))));
let bl=step(.965,hash(vec2(floor(px/40.),floor(py/14.)+s*9.)))*smoothstep(30.,0.,d)*.8;
let h=hash(vec2(r,s));
let top=rgba(.62+.38*cos(6.2831853*h),.62+.38*cos(6.2831853*(h+.33)),.62+.38*cos(6.2831853*(h+.67)),1.)*bl;
top+o*(1.-a(top))`,
    trai: `let k=8.-idx(); let w=.82-.06*k;
let q=uv()+vec2(7.*k/400.,6.*sin(time()*6.2831853-k*.62)*1.2/400.);
let m=a(tex(img(),q))*w; let t=k/8.-time();
let one=rgba(.62+.38*cos(6.2831853*t),.62+.38*cos(6.2831853*(t+.33)),.62+.38*cos(6.2831853*(t+.67)),1.)*m;
let o=repeat(one;8,0,3,2);
let top=tex(img(),uv()+vec2(0.,6.*sin(time()*6.2831853)/400.));
top+o*(1.-a(top))`
};
window.TMO_GRAPH = src => { const r = NodeFx.parse(src.replace(/\s*\n\s*/g, ' ')); const n = r.n.map((x, i) => ({ id: x.id, t: x.t, i: x.i.slice(), p: x.p.slice(), x: 0, y: i * 10, s: 0 })); n.push({ id: 'g', t: 'GOM', i: [], p: [], x: 0, y: 0, s: 0 }, { id: 'out', t: 'OUT', i: [r.out], p: [], x: 0, y: 0, s: 0 }); return { v: 1, lit: 1, n }; };
