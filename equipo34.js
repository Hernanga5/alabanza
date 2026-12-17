// ===== Equipo: repertorio, adornos grabados, avance, errores, listas y tablero =====
// Usa window.FB (fb.js) y window.ALAB (index.html).
const INSTS={gui:'Guitarra',bat:'Batería',sax:'Sax alto',tpt:'Trompeta',voz:'Voz',baj:'Bajo',tec:'Teclado',tbn:'Trombón'};
const ICO={tec:'🎹',gui:'🎸',baj:'🪕',bat:'🥁',voz:'🎤',tpt:'🎺',sax:'🎷',tbn:'🎺'};
const NIV=[0,25,50,75,80,100],NIVL=['No la sé','Apenas','La mitad','Casi','Bien','Segura'];
const TIPOS=['Entrada','Tiempo','Notas / tono','Adorno','Transición','Volumen','Final','Letra / guía','Otro'];
const SECS0=['Intro','Estrofa','Coro','Puente','Final'];
const ROLES={admin:'Administrador',lider:'Líder de alabanza',encargado:'Encargado de instrumento',musico:'Músico'};
const ROLDESC={admin:'Puedes todo: personas, listas, cantos, letras, marcar a todos, ensayo y En vivo.',lider:'Armas listas, editas cantos y letras, marcas a todos y diriges el ensayo y En vivo.',encargado:'Grabas adornos, editas letras, marcas y calificas a los de tu instrumento, y diriges el ensayo y En vivo.',musico:'Ves listas, letras y adornos; agregas cantos nuevos y su letra; marcas tu columna y te autoevalúas.'};
const META_DIAS=7;
const $=id=>document.getElementById(id);
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dOf=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)};
const dias=(a,b)=>Math.round((dOf(b)-dOf(a))/864e5);
const fFecha=s=>{if(!s)return'';const t=dOf(s).toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'});return t[0].toUpperCase()+t.slice(1)};
const fCorta=s=>s?dOf(s).toLocaleDateString('es-MX',{day:'numeric',month:'short'}):'';
const tsDay=t=>{try{const d=t&&t.toDate?t.toDate():t?new Date(t):null;return d?d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'):null}catch(_){return null}};
const pctC=v=>v==null?'var(--mute)':v>=85?'#2e7d32':v>=60?'#b7791f':'#c2311f';
const estado=v=>v==null?['Sin datos','na']:v>=85?['Lista','ok']:v>=60?['Casi','mid']:['Falta','bad'];
const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null;
const bar=(v,w)=>`<span class="tbar"${w?` style="width:${w}"`:''}><i style="width:${v||0}%;background:${pctC(v)}"></i></span>`;

const S={ltr:{},lfs:18,noCh:false,lat:false,as:0,ctab:'letra',eq:'avance',from:null,nofollow:false,lvq:'',live:null,liveOn:false,me:null,on:false,users:[],cantos:[],listas:[],adornos:[],av:{},cf:{},err:{},tab:'hoy',canto:null,vinst:null,edit:null,ens:{lista:null,canto:null,sec:null,tipo:null,who:null},q:'',filt:'all',msg:''};
const role=()=>S.me&&S.me.rol||'';
const isAdmin=()=>role()=='admin',isLider=()=>isAdmin()||role()=='lider',isStaff=()=>isLider()||role()=='encargado';
const cargo=()=>isAdmin()?Object.keys(INSTS):(S.me&&S.me.cargo)||[];
const canLetra=()=>isStaff();
// Cualquiera con cuenta puede agregar cantos nuevos y ponerle la letra a un canto que no la tiene
const hasAcct=()=>!!(S.me&&(S.me.pid||S.me.google));
const canAddLetra=c=>isStaff()||(hasAcct()&&!(c&&c.letra&&c.letra.trim()));
const canAdorno=i=>isAdmin()||(role()=='encargado'&&cargo().includes(i));
const active=()=>S.users.filter(u=>u.activo!==false);
const uById=id=>S.users.find(u=>u.id==id);
const cById=id=>S.cantos.find(c=>c.id==id);
const secsOf=c=>(c&&c.secciones&&c.secciones.length)?c.secciones:SECS0;

// ---------- Cálculos ----------
function yoSec(pid,cid,sec){const a=S.av[pid];const v=a&&a.c&&a.c[cid]&&a.c[cid].s&&a.c[cid].s[sec];return typeof v=='number'?v:null}
function okSec(pid,cid,sec){const a=S.cf[pid];const v=a&&a.c&&a.c[cid]&&a.c[cid][sec];return typeof v=='number'?v:null}
function yoPct(pid,cid){const c=cById(cid);if(!c)return null;const v=secsOf(c).map(s=>yoSec(pid,cid,s));return v.every(x=>x==null)?null:avg(v.map(x=>x||0))}
function okPct(pid,cid){const c=cById(cid);if(!c)return null;const v=secsOf(c).map(s=>okSec(pid,cid,s));return v.every(x=>x==null)?null:avg(v.map((x,i)=>x??yoSec(pid,cid,secsOf(c)[i])??0))}
function markOf(pid,cid,i){const a=S.av[pid];const v=a&&a.mt&&a.mt[cid]&&a.mt[cid][i];if(typeof v=='number')return v;const c=cById(cid);const w=c&&c.m&&c.m[pid+':'+i];return typeof w=='number'?w:null}
function markPct(pid,cid){const a=S.av[pid],o=a&&a.mt&&a.mt[cid];if(o){const v=Object.values(o).filter(x=>typeof x=='number');if(v.length)return avg(v)}const c=cById(cid);if(c&&c.m){const v=Object.keys(c.m).filter(k=>k.split(':')[0]==pid).map(k=>c.m[k]).filter(x=>typeof x=='number');if(v.length)return avg(v)}return null}
function effPct(pid,cid){const o=okPct(pid,cid);if(o!=null)return o;const m=markPct(pid,cid);return m!=null?m:yoPct(pid,cid)}
// ---------- Caritas: la forma fácil de decir cómo vas ----------
// ---------- Partituras de metales (las mismas de la pestaña Metales) ----------
const BR={sax:'sax',tpt:'tpt',tbn:'tbn'};
const brassId=i=>BR[i]||(/sax/i.test(INSTS[i]||'')?'sax':/trompet/i.test(INSTS[i]||'')?'tpt':/tromb/i.test(INSTS[i]||'')?'tbn':null);
const myBrass=()=>[...new Set(myInsts().map(brassId).filter(Boolean))];
const bsongs=()=>window.ALAB&&ALAB.songs?ALAB.songs()||[]:[];
const normT=t=>norm(String(t||'').replace(/\([^)]*\)/g,' ')).replace(/\//g,' ').replace(/\s+/g,' ').trim();
let BIDX=null,BSET=null,BLEN=-1;
const bkey=t=>normT(t).replace(/^(el|la|los|las|un|una) /,'');
// mismo nombre = misma partitura; si hay dos versiones con el mismo nombre no se escoge sola (la pone el líder)
function bIndex(){const ss=bsongs();if(!BIDX||BLEN!=ss.length){BIDX=new Map();BSET=new Set();ss.forEach(x=>{BSET.add(x.t);const k=bkey(x.t);if(k)BIDX.set(k,BIDX.has(k)?null:x.t)});BLEN=ss.length}return BIDX}
function brassOf(c){if(!c||c.notas==='-')return null;const ix=bIndex();if(c.notas&&BSET.has(c.notas))return c.notas;return ix.get(bkey(c.titulo))||null}
const STOPW=new Set('de el la los las en que mi tu es al del con por para oh un una se me te su lo yo hay ya mas muy and the'.split(' '));
const wds=t=>normT(t).split(' ').filter(w=>w.length>=4&&!STOPW.has(w));
function brassSug(t){const a=new Set(wds(t));if(!a.size)return[];return bsongs().map(x=>{const b=wds(x.t),n=b.filter(w=>a.has(w)).length;return{x,n:n?n/Math.sqrt(a.size*Math.max(1,b.length)):0}}).filter(o=>o.n>0).sort((p,q)=>q.n-p.n).slice(0,4).map(o=>o.x)}
const canLinkP=()=>isStaff();
const pkey=k=>'alab_'+k+'_'+((S.me&&S.me.pid)||'x');
function pref(k){if(S[k]==null){try{S[k]=localStorage.getItem(pkey(k))||''}catch(_){S[k]=''}}return S[k]}
function setPref(k,v){S[k]=v;try{localStorage.setItem(pkey(k),v)}catch(_){}}
const lmode=()=>pref('lmode')||(myBrass().length?'part':'letra');
function pInst(){const ok=['sax','tpt','tbn','tbb'];if(ok.includes(pref('pinst')))return S.pinst;const g=window.ALAB&&ALAB.inst?ALAB.inst():null;let i=myBrass()[0]||(ok.includes(g)?g:'tpt');if(i=='tbn'&&g=='tbb')i='tbb';return i}
function sheetW(){const el=document.getElementById('team');const cw=Math.min(980,(el&&el.clientWidth)||Math.min(innerWidth||390,980))-30;return Math.round(Math.max(240,cw*18/(S.lfs||18)))}
const noPart=bs=>!bs&&myBrass().length&&lmode()=='part'?'<p class="note">🎼 Este canto todavía no tiene partitura de metales.</p>':'';
function lmodeSeg(c,bs,live){if(!(bs||(!live&&canLinkP())))return'';const m=lmode();
 return`<div class="seg"><button class="${m!='part'?'on':''}" data-act="lmode" data-v="letra">🎸 Letra y acordes</button><button class="${m=='part'?'on':''}" data-act="lmode" data-v="part">🎼 Partitura metales</button></div>`}

const PC=new Map();
function getSheet(bs,i,W){const k=[bs,i,W,S.lat?1:0].join('|');let r=PC.get(k);if(!r){r=window.ALAB&&ALAB.sheet?ALAB.sheet(bs,i,W,S.lat):null;if(r){if(PC.size>40)PC.clear();PC.set(k,r)}}return r}
const INSHORT={sax:'🎷 Sax',tpt:'🎺 Trompeta',tbn:'🎺 Trombón',tbb:'🎺 Trombón Sib'};
// ---------- Pantalla completa (letra o partitura) para tocar ----------
function fsNav(c){const pick=L=>L&&(L.cantos||[]).includes(c.id)?L:null;const L=pick(S.lnav&&S.listas.find(x=>x.id==S.lnav))||pick(nextList());const ids=L?(L.cantos||[]).filter(id=>cById(id)):[];return{ids,k:ids.indexOf(c.id)}}
function fsHTML(c,o){const bs=brassOf(c),part=lmode()=='part'&&bs,ids=o.ids||[],k=o.k??-1,nx=k>=0&&ids[k+1]?cById(ids[k+1]):null,nx2=k>=0&&ids[k+2]?cById(ids[k+2]):null,i=pInst(),bl=parseLetra(c.letra);
 let body;
 if(S.fsList)body=`<div class="fs-list"><h3>${o.live?'Lista en vivo':'Lista del servicio'}</h3>${ids.map((id,j)=>{const x=cById(id);const act=o.live?(o.dir?`data-act="lvsong" data-id="${id}"`:''):`data-act="lgo" data-id="${id}"`;return`<button class="b fsl${j==k?' on':''}" ${act}${o.live&&!o.dir?' disabled':''}><span>${j+1}</span>${esc(x.titulo)}</button>`}).join('')||'<p class="note">Este canto no está en una lista.</p>'}</div>`;
 else if(part){const W=Math.round(Math.max(260,(Math.min(innerWidth||390,1600)-24)*18/(S.lfs||18))),r=getSheet(bs,i,W);body=r?`<article class="page psheet fsheet">${r.html}</article>`:'<div class="empty">No pude abrir la partitura.</div>'}
 else body=bl.length?`<div class="fs-lyr">${letraHTML(c,!!o.live)}</div>`:'<div class="empty">Este canto todavía no tiene letra.</div>';
 const nav=(dir,id,lab,cls)=>o.live?(o.dir?`<button class="b lnb ${cls}" data-act="${dir<0?'lvprev':'lvnext'}" aria-label="${lab}">${dir<0?'◀':'▶'}</button>`:'<span class="lnb"></span>'):`<button class="b lnb ${cls}" data-act="lgo" data-id="${id||''}"${id?'':' disabled'} aria-label="${lab}">${dir<0?'◀':'▶'}</button>`;
 return`<div class="fsv" data-cid="${c.id}" role="dialog" aria-label="Pantalla completa">
 <div class="fs-top"><button class="b fsx" data-act="fsx" aria-label="Salir de pantalla completa">✕</button><div class="fs-tt"><b>${esc(c.titulo)}</b><small>${k>=0?`Canto ${k+1} de ${ids.length} · `:''}${part?esc(INSHORT[i])+' · ':''}${esc(c.tono?'Tono '+c.tono:'')}${o.live?' · 🔴 En vivo':''}</small></div>
 <div class="fs-ctl">${bs?`<button class="chip" data-act="fsmode">${part?'🎸 Letra':'🎼 Partitura'}</button>`:''}${part?`<button class="chip" data-act="pcycle">${esc(INSHORT[i])}</button>`:''}${part&&(i=='tbn'||i=='tbb')?`<button class="chip" data-act="pinst" data-v="${i=='tbn'?'tbb':'tbn'}">${i=='tbn'?'Clave Fa':'En Sib'}</button>`:''}${!part?`<button class="chip${S.noCh?' on':''}" data-act="noch" aria-label="Acordes">${S.noCh?'🎤 Sin acordes':'🎸 Acordes'}</button>`:''}<button class="chip${pref('scon')!=='0'?' on':''}" data-act="scon" data-v="${pref('scon')!=='0'?'0':'1'}">🎡</button><button class="chip" data-act="lfs" data-v="-2" aria-label="Más chico">A−</button><button class="chip" data-act="lfs" data-v="2" aria-label="Más grande">A+</button></div></div>
 <div class="fs-body" style="--lfs:${S.lfs||18}px">${body}</div>
 <div class="fs-bot">${nav(-1,ids[k-1],'Canto anterior','')}<button class="fs-nx" data-act="fslist"><small>${S.fsList?'Toca para volver al canto':k>=0?'Sigue · toca para ver la lista':'Próximo'}</small><b>${S.fsList?'':nx?esc(nx.titulo):k>=0?'Es el último 🙌':'—'}</b>${nx2&&!S.fsList?`<small>luego: ${esc(nx2.titulo)}</small>`:''}</button>${nav(1,ids[k+1],'Siguiente canto','main')}</div>${pref('scon')!=='0'?scaleWidget(c,{fs:1,sec:o.sec}):''}</div>`}
function fsReal(on){try{const d=document,el=d.documentElement;if(on){if(!d.fullscreenElement&&!d.webkitFullscreenElement){const f=el.requestFullscreen||el.webkitRequestFullscreen;if(f){const r=f.call(el);if(r&&r.catch)r.catch(()=>{})}}}else if(d.fullscreenElement||d.webkitFullscreenElement){const f=d.exitFullscreen||d.webkitExitFullscreen;if(f){const r=f.call(d);if(r&&r.catch)r.catch(()=>{})}}}catch(_){}}
const fsBtn='<button class="chip fsb" data-act="fsgo">⛶ Pantalla completa</button>';
// ---------- Escala, acordes y círculo de quintas (ventana flotante) ----------
const KINDS={sax:'🎷 Sax',tpt:'🎺 Trompeta',tbn:'📯 Trombón',met:'🎺🎷📯 Los 3',pno:'🎹 Piano',gui:'🎸 Guitarra',baj:'🎸 Bajo'};
const BRK=['sax','tpt','tbn'];
// cómo escribir las notas de un acorde (C♯ en A7, B♭ en Gm)
const chFl=(r,t,kfl,q)=>{const n=(kfl?NOTES_F:NOTES_S)[md(r+t)];return n.includes('#')?false:n.includes('b')?true:FLATK.has(n+(/^m(?!aj)/.test(q||'')?'m':''))};
const kT=kd=>kd=='sax'?9:kd=='tpt'?2:kd=='tbn'?(pInst()=='tbb'?2:0):0;
function myKind(){for(const i of myInsts()){const n=(INSTS[i]||'')+' '+i;if(brassId(i))return'vie';if(/tec|piano/i.test(n))return'pno';if(/baj/i.test(n))return'baj';if(/gui/i.test(n))return'gui'}return'pno'}
const scKind=()=>{const v=pref('sckind');if(KINDS[v])return v;const b=myBrass()[0];return b?(b=='tbb'?'tbn':b):'met'};
const TRW={sax:9,tpt:2,tbb:2,tbn:0};
const SCI={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],pmaj:[0,2,4,7,9],pmin:[0,3,5,7,10]};
const md=n=>((n%12)+12)%12;
const nmN=(pc,fl)=>{const n=(fl?NOTES_F:NOTES_S)[md(pc)];return S.lat?LAT[n[0]]+(n[1]=='#'?'♯':n[1]=='b'?'♭':''):n.replace('#','♯').replace('b','♭')};
const flatFor=(r,min)=>FLATK.has(NOTES_F[md(r)]+(min?'m':''));
function keyOf(c,which){const ks=keys(c),k=/^([A-G][#b]?)(m?)/.exec((which=='fin'?ks.fin:ks.ini)||'');if(!k||NI[k[1]]==null)return null;const tr=(S.ltr&&S.ltr[c.id])||0,r=md(NI[k[1]]+tr),min=!!k[2];return{r,min,fl:flatFor(r,min)}}
const kLabel=k=>nmN(k.r,k.fl)+(k.min?'m':'');
const kLong=k=>nmN(k.r,k.fl)+(k.min?' menor':' mayor');
function chordQ(q){q=q||'';return/^(maj7|M7|Δ)/.test(q)?[0,4,7,11]:/^m7b5|ø/.test(q)?[0,3,6,10]:/^m7/.test(q)?[0,3,7,10]:/^(m|min)(?!aj)/.test(q)?[0,3,7]:/^(dim|°)/.test(q)?[0,3,6]:/^aug|\+/.test(q)?[0,4,8]:/^sus2/.test(q)?[0,2,7]:/^sus/.test(q)?[0,5,7]:/7/.test(q)?[0,4,7,10]:[0,4,7]}
function parseCh(s){const m=/^([A-G][#b]?)([^/\s]*)/.exec(String(s||'').trim());if(!m||NI[m[1]]==null)return null;return{r:NI[m[1]],q:m[2],iv:chordQ(m[2])}}
function diat(k){const D=k.min?[[0,'m','i'],[2,'°','ii°'],[3,'','III'],[5,'m','iv'],[7,'m','v'],[7,'7','V7'],[8,'','VI'],[10,'','VII']]:[[0,'','I'],[2,'m','ii'],[4,'m','iii'],[5,'','IV'],[7,'','V'],[9,'m','vi'],[11,'°','vii°']];return D.map(([i,q,ro])=>({r:md(k.r+i),q,ro,iv:chordQ(q)}))}
// dibujos
function pianoSVG(on,root,ch){const W=14,ww=21,h=78,wh=[0,2,4,5,7,9,11],bl=[[1,0],[3,1],[6,3],[8,4],[10,5]];let s=`<svg viewBox="0 0 ${W*ww+2} ${h+16}" class="scd" role="img" aria-label="Teclado con la escala marcada">`;
 const col=pc=>pc==root?'var(--red)':ch?'#2f6fb3':'#e3a521';
 for(let o=0;o<2;o++)wh.forEach((pc,j)=>{const x=1+(o*7+j)*ww,hit=on.has(pc);s+=`<rect x="${x}" y="1" width="${ww}" height="${h}" rx="3" fill="${hit?col(pc):'#fff'}" stroke="#222"/>`;if(hit)s+=`<text x="${x+ww/2}" y="${h+13}" text-anchor="middle" class="scl">${nmN(pc,S.scfl)}</text>`});
 for(let o=0;o<2;o++)bl.forEach(([pc,j])=>{const x=1+(o*7+j+1)*ww-7,hit=on.has(pc);s+=`<rect x="${x}" y="1" width="14" height="${h*.6}" rx="2" fill="${hit?col(pc):'#222'}" stroke="#111"/>${hit?`<circle cx="${x+7}" cy="${h*.6-8}" r="3" fill="#fff"/>`:''}`});
 return s+'</svg>'}
function fretSVG(tun,on,root,ch,label){const F=12,fw=24,sh=15,x0=26,n=tun.length,H=(n-1)*sh+30;let s=`<svg viewBox="0 0 ${x0+F*fw+8} ${H+12}" class="scd" role="img" aria-label="Diapasón de ${label} con la escala marcada">`;
 for(let f=0;f<=F;f++)s+=`<line x1="${x0+f*fw}" y1="10" x2="${x0+f*fw}" y2="${10+(n-1)*sh}" stroke="#555" stroke-width="${f?1:4}"/>`;
 [3,5,7,9,12].forEach(f=>s+=`<text x="${x0+(f-.5)*fw}" y="${H+8}" text-anchor="middle" class="scl">${f}</text>`);
 const rev=tun.slice().reverse();rev.forEach((o,si)=>{const y=10+si*sh;s+=`<line x1="${x0}" y1="${y}" x2="${x0+F*fw}" y2="${y}" stroke="#777" stroke-width="${1+si*.35}"/><text x="4" y="${y+4}" class="scl">${nmN(o,false)}</text>`;
  for(let f=0;f<=F;f++){const pc=md(o+f);if(!on.has(pc))continue;const x=f?x0+(f-.5)*fw:x0-8;s+=`<circle cx="${x}" cy="${y}" r="6.2" fill="${pc==root?'var(--red)':ch?'#2f6fb3':'#e3a521'}" stroke="#222" stroke-width=".6"/>`}});
 return s+'</svg>'}
const dispN=n=>{const m=/^([A-G])([#b]?)(.*)$/.exec(n);if(!m)return n;return(S.lat?LAT[m[1]]:m[1])+(m[2]=='#'?'♯':m[2]=='b'?'♭':'')+m[3]};
function circleSVG(k){const ord=[0,7,2,9,4,11,6,1,8,3,10,5],MA=['C','G','D','A','E','B','F#','Db','Ab','Eb','Bb','F'],MI=['Am','Em','Bm','F#m','C#m','G#m','Ebm','Bbm','Fm','Cm','Gm','Dm'],R=104,c=110,rel=k.min?md(k.r+3):k.r,ix=ord.indexOf(rel);
 const P=(a,r)=>[c+r*Math.sin(a),c-r*Math.cos(a)];const wedge=(i,r1,r2)=>{const a1=(i-.5)*Math.PI/6,a2=(i+.5)*Math.PI/6,[x1,y1]=P(a1,r2),[x2,y2]=P(a2,r2),[x3,y3]=P(a2,r1),[x4,y4]=P(a1,r1);return`M${x1} ${y1}A${r2} ${r2} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 0 0 ${x4} ${y4}Z`};
 let s=`<svg viewBox="0 0 220 220" class="scc" role="img" aria-label="Círculo de quintas">`;
 ord.forEach((pc,i)=>{const near=Math.min(md(i-ix),md(ix-i))<=1;[[0,R,70],[1,70,40]].forEach(([inner,r2,r1])=>{const me=i==ix&&(inner?k.min:!k.min),rl=i==ix&&!me;const [tx,ty]=P(i*Math.PI/6,(r1+r2)/2);
  s+=`<path d="${wedge(i,r1,r2)}" fill="${me?'var(--red)':rl?'#f0a35e':near?'#f6d77d':'var(--card)'}" stroke="${rl?'var(--red)':'var(--line)'}" stroke-width="${rl?2.5:1}"/><text x="${tx.toFixed(1)}" y="${(ty+4).toFixed(1)}" text-anchor="middle" class="scn${me?' me':''}"${inner?' font-size="9"':''}>${dispN(inner?MI[i]:MA[i])}</text>`})});
 return s+'</svg>'}
function scaleWidget(c,o){o=o||{};const ks=keys(c),two=ks.fin&&ks.ini&&ks.fin!=ks.ini,which=two&&S.scWhich=='fin'?'fin':'ini',k=keyOf(c,which);
 const open=pref('scopen')=='1',pos=(pref('scpos')||'').split(',').map(Number);
 let st='';if(pos.length==2&&!isNaN(pos[0]))st=` style="left:${Math.max(4,Math.min(pos[0],(innerWidth||390)-90))}px;top:${Math.max(4,Math.min(pos[1],(innerHeight||800)-60))}px"`;
 const kind0=scKind(),T0=kT(kind0),wk0=k?{r:md(k.r+T0),min:k.min,fl:flatFor(md(k.r+T0),k.min)}:null,lab=k?(T0?kLabel(wk0)+' ('+kLabel(k)+')':kLabel(k)):'Escala';
 if(!open)return`<button class="sctab" id="scw" data-act="scopen" aria-label="Mostrar la escala" title="Mostrar la escala"><span>🎡</span><b>${esc(lab)}</b><i>‹</i></button>`;
 let h=`<div class="scw${open?' open':''}" id="scw"${st}><div class="scw-h" title="Arrástrala para moverla"><span class="scw-g" aria-hidden="true">⠿</span><button class="scw-k" data-act="scopen" aria-expanded="${open}">🎡 ${esc(lab)}</button>${open?`<button class="scw-x" data-act="scopen" aria-label="Esconder a la orilla" title="Esconder a la orilla">›</button>`:''}</div>`;
 if(!open)return h+'</div>';
 if(!k)return h+`<div class="scw-b"><p class="note">Este canto no tiene tono. ${isLider()?'Ponle el tono en “Editar datos”.':'Pídele al líder que le ponga el tono.'}</p></div></div>`;
 const kind=scKind(),pent=pref('scpent')=='1',iv=pent?(k.min?SCI.pmin:SCI.pmaj):(k.min?SCI.min:SCI.maj);
 const chs=diat(k),sel=S.scCh?parseCh(S.scCh):null;
 const T=kT(kind),wk={r:md(k.r+T),min:k.min,fl:flatFor(md(k.r+T),k.min)};
 const base=sel?{r:sel.r,iv:sel.iv}:{r:k.r,iv};const on=new Set(base.iv.map(x=>md(base.r+x))),root=md(base.r);
 S.scfl=k.fl;
 const chName=(r,q)=>T?nmN(r+T,wk.fl)+q:nmN(r,k.fl)+q;
 const chLab=(r,q)=>T?`${esc(nmN(r+T,wk.fl)+q)}<small class="snd"> ${esc(nmN(r,k.fl)+q)}</small>`:esc(nmN(r,k.fl)+q);
 const secLab=x=>{const p=parseCh(x);return p?chLab(p.r,p.q):esc(x)};
 const more=pref('scmore')=='1',rel={r:md(k.r+(k.min?3:9)),min:!k.min};rel.fl=flatFor(rel.r,rel.min);
 const notesK=[...base.iv].map(x=>md(base.r+x));
 const wrel={r:md(rel.r+T),min:rel.min};wrel.fl=flatFor(wrel.r,wrel.min);
  h+=`<div class="scw-b"><p class="scw-t">${T&&kind!='met'?`<b>${esc(kLong(wk))}</b> para ti · relativa ${esc(kLong(wrel))}<br><span class="note">El piano está en ${esc(kLong(k))}</span>`:`<b>${esc(kLong(k))}</b> · <span title="Misma escala, mismas notas">relativa ${esc(kLong(rel))}</span>`}${pent?' · <i>pentatónica</i>':''}${kind=='met'?'<br><span class="note">Acordes como los toca el piano</span>':''}</p>`;
 h+=`<div class="scinsw"><button class="scar" data-act="scscroll" data-v="-1" aria-label="Ver instrumentos anteriores">‹</button><div class="hscroll scins">${['sax','tpt','tbn','met','pno','gui','baj'].map(v=>`<button class="chip${kind==v?' on':''}" data-act="sckind" data-v="${v}">${KINDS[v]}</button>`).join('')}</div><button class="scar" data-act="scscroll" data-v="1" aria-label="Ver más instrumentos">›</button></div>`;
 if(two)h+=`<div class="seg seg-sm"><button class="${which=='ini'?'on':''}" data-act="scwhich" data-v="ini">${esc(kLabel(keyOf(c,'ini')))}</button><button class="${which=='fin'?'on':''}" data-act="scwhich" data-v="fin">Luego ${esc(kLabel(keyOf(c,'fin')))}</button></div>`;
 if(sel)h+=`<p class="scw-t">Acorde <b style="color:#2f6fb3">${esc(chName(sel.r,sel.q))}</b>${T&&kind!='met'?` <span class="note">(el piano toca ${esc(nmN(sel.r,k.fl)+sel.q)})</span>`:''} <button class="chip" data-act="scch" data-v="">✕</button></p>`;
 const brRow=kd=>{const t=kT(kd),w={r:md(k.r+t),min:k.min};w.fl=flatFor(w.r,w.min);const nf=sel?chFl(sel.r,t,w.fl,sel.q):w.fl,wn=notesK.map(p=>nmN(p+t,nf));return`<p class="note scrow"><b>${KINDS[kd]}</b>${t?` lee en <b>${esc(kLabel(w))}</b>`:' lee como el piano'}${sel?` · acorde <b style="color:#2f6fb3">${esc(nmN(sel.r+t,w.fl)+sel.q)}</b>`:''}</p><div class="scnotes">${wn.map((n,j)=>`<span class="${j==0?'rt':''}${sel?' ch':''}">${esc(n)}</span>`).join('')}</div>`};
 if(kind=='met')h+=BRK.map(brRow).join('');
 else if(BRK.includes(kind))h+=brRow(kind);
 else{const nf=sel?chFl(sel.r,0,k.fl,sel.q):k.fl;h+=`<div class="scnotes">${notesK.map((p,j)=>`<span class="${j==0?'rt':''}${sel?' ch':''}">${esc(nmN(p,nf))}</span>`).join('')}</div>`+(kind=='pno'?pianoSVG(on,root,!!sel):fretSVG(kind=='baj'?[4,9,2,7]:[4,9,2,7,11,4],on,root,!!sel,kind=='baj'?'bajo':'guitarra'))}
 if(o.sec&&o.sec.length)h+=`<div class="chips">🎤 ${o.sec.map(x=>`<button class="chip${S.scCh==x?' on':''}" data-act="scch" data-v="${esc(x)}">${secLab(x)}</button>`).join('')}</div>`;
 h+=`<button class="scw-m" data-act="scmore">${more?'Menos ▴':'Más ▾ (acordes, círculo)'}</button>`;
 if(more){h+=` <div class="seg seg-sm"><button class="${pent?'':'on'}" data-act="scpent" data-v="0">Escala completa</button><button class="${pent?'on':''}" data-act="scpent" data-v="1">Pentatónica</button></div>
 ${T?`<p class="note">Suena: ${notesK.map(p=>esc(nmN(p,k.fl))).join(' ')}</p>`:''}
 <p class="note">Rojo = nota principal. La relativa ${esc(kLong(rel))} usa las mismas notas${k.min?'; en menor muchas veces se toca A7 (V7) en vez de Am':''}.</p>
 <p class="scw-t">Acordes del tono <span class="note">(toca uno para ver sus notas${T?'; en gris, como lo toca el piano':''})</span></p><div class="chips">${chs.map(x=>{const n=nmN(x.r,k.fl)+x.q;const v=(k.fl?NOTES_F:NOTES_S)[x.r]+x.q;return`<button class="chip${S.scCh==v?' on':''}" data-act="scch" data-v="${esc(v)}"><small>${x.ro}</small> ${chLab(x.r,x.q)}</button>`}).join('')}</div>
 <details class="scw-cf"><summary><b>Círculo de quintas</b></summary>${circleSVG(k)}<p class="note">Rojo: el tono del canto. Naranja: su relativa. Amarillo: tonos vecinos que combinan.</p></details>
 ${o.fs?'':`<button class="b sm" data-act="scon" data-v="0">Quitar la escala de la pantalla</button>`}`}
 h+='</div></div>';
 return h}
// arrastrar la ventana
{let d=null;
 document.addEventListener('pointerdown',e=>{const hd=e.target.closest('#scw .scw-h');if(!hd||e.target.closest('button'))return;const w=hd.parentElement,r=w.getBoundingClientRect();d={w,dx:e.clientX-r.left,dy:e.clientY-r.top};try{hd.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
 document.addEventListener('pointermove',e=>{if(!d)return;if(!d.w.isConnected){d=null;return}const x=Math.max(0,Math.min(e.clientX-d.dx,innerWidth-60)),y=Math.max(0,Math.min(e.clientY-d.dy,innerHeight-44));d.w.style.left=x+'px';d.w.style.top=y+'px';d.x=x;d.y=y});
 const end=()=>{if(d&&d.x!=null)setPref('scpos',Math.round(d.x)+','+Math.round(d.y));d=null};
 document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end)}
const pBtn=(id,t)=>`<button class="b pl" data-act="plink" data-id="${id}" data-t="${esc(t)}">🎼 ${esc(t)}</button>`;
function pqResults(id){const q=normT(S.pq||'');if(!q)return'';const r=bsongs().filter(x=>normT(x.t).includes(q)).slice(0,8);return r.length?r.map(x=>pBtn(id,x.t)).join(''):'<p class="note">No encontré esa partitura.</p>'}
function plinkUI(c){const cur=brassOf(c),sug=brassSug(c.titulo).filter(x=>x.t!=cur);
 return`<div class="card"><h3>🎼 ¿Cuál partitura de metales es?</h3>${sug.length?`<p class="note">Se parecen por el nombre:</p><div class="plist">${sug.map(x=>pBtn(c.id,x.t)).join('')}</div>`:''}
 <label class="lab">Buscar en las partituras de metales<input class="tin" id="pq" data-id="${c.id}" type="search" placeholder="🔍 Nombre del canto" value="${esc(S.pq||'')}" autocomplete="off"></label><div id="pqres" class="plist">${pqResults(c.id)}</div>
 ${cur||S.plink==c.id?`<div class="row">${cur?`<button class="b" data-act="plink" data-id="${c.id}" data-t="-">Quitar la partitura</button>`:''}${S.plink==c.id?'<button class="b" data-act="pchangex">Cancelar</button>':''}</div>`:''}</div>`}
function partHTML(c,bs,live){
 if(!bs||(!live&&S.plink==c.id)){
  if(live)return'<div class="empty">Este canto todavía no tiene partitura de metales.</div>';
  return(bs?'':`<div class="empty"><p><b>Este canto todavía no tiene partitura de metales.</b></p>${canLinkP()?'':'<p>Si sabes cuál es, avísale a tu encargado para que la ponga.</p>'}</div>`)+(canLinkP()?plinkUI(c):'')}
 const i=pInst(),r=getSheet(bs,i,sheetW());
 if(!r)return'<div class="empty">No pude abrir la partitura. Cierra la app y vuelve a entrar.</div>';
 const N=(window.ALAB&&ALAB.INST)||{},tb=i=='tbn'||i=='tbb',de=r.de?' · parte sacada '+({tpt:'de la trompeta',pno:'del piano'}[r.de]||'del sax'):'';
 const ch=(v,t)=>`<button class="chip${v==i||(tb&&(v=='tbn'||v=='tbb'))?' on':''}" data-act="pinst" data-v="${v}">${t}</button>`;
 return`<div class="hscroll">${ch('sax','🎷 Sax alto')}${ch('tpt','🎺 Trompeta')}${ch(i=='tbb'?'tbb':'tbn','🎺 Trombón')}</div>
 ${tb?`<div class="seg seg-sm"><button class="${i=='tbn'?'on':''}" data-act="pinst" data-v="tbn">Clave de Fa</button><button class="${i=='tbb'?'on':''}" data-act="pinst" data-v="tbb">En Sib (como trompeta)</button></div>`:''}
 <div class="hscroll lbar">${fsBtn}<button class="chip${pref('scon')==='1'?' on':''}" data-act="scon" data-v="${pref('scon')==='1'?'0':'1'}">🎡 Escala</button><button class="chip" data-act="lfs" data-v="-2" aria-label="Partitura más chica">A−</button><button class="chip" data-act="lfs" data-v="2" aria-label="Partitura más grande">A+</button><button class="chip${S.lat?' on':''}" data-act="lat">${S.lat?'Notas: Do Re Mi':'Notas: C D E'}</button>${live?'':`<button class="chip${S.as?' on':''}" data-act="autos">⏬ ${['Bajar sola','Lento','Medio','Rápido'][S.as||0]}</button>`}</div>
 <article class="page psheet"><header><h3>${esc(r.t)}</h3><div class="meta"><span>${esc((N[i]||{}).name||'')}${de}</span><span>Tono: ${esc(r.tono)}</span>${r.bpm?`<span>♩ = ${r.bpm}</span>`:''}</div></header>${r.html}</article>
 ${live?'':`<div class="row"><button class="b" data-act="notas" data-t="${esc(bs)}">🎺 Practicar con digitación</button>${canLinkP()?`<button class="b" data-act="pchange" data-id="${c.id}">🔁 Cambiar partitura</button>`:''}</div>`}`}
const MESES=['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
const EST=[{v:100,e:'🔥',t:'Me la sé',k:'a'},{v:80,e:'😃',t:'Casi',k:'b'},{v:50,e:'🙂',t:'Más o menos',k:'c'},{v:0,e:'😟',t:'No me la sé',k:'d'}];
const EST0={v:null,e:'❔',t:'Sin marcar',k:'n'};
const estOf=v=>v==null?EST0:v>=95?EST[0]:v>=70?EST[1]:v>=40?EST[2]:EST[3];
const myInsts=()=>{const u=S.me&&S.me.pid&&uById(S.me.pid);return((u&&u.insts)||[]).filter(i=>INSTS[i])};
const myVal=cid=>S.me&&S.me.pid?(markPct(S.me.pid,cid)??effPct(S.me.pid,cid)):null;
async function setMine(cid,v){const pid=S.me.pid;if(!pid)return;const ks=myInsts().length?myInsts():['_'];
 const a=S.av[pid]=S.av[pid]||{};a.mt=a.mt||{};a.mt[cid]=a.mt[cid]||{};ks.forEach(i=>a.mt[cid][i]=v);
 try{await FB.set('avance/'+pid,{pid,nombre:S.me.nombre,t:FB.ts(),mt:{[cid]:Object.fromEntries(ks.map(i=>[i,v]))}})}catch(e){S.msg='No se guardó ('+(e.code||e)+'). Revisa tu internet.'}}
function errs(){return Object.values(S.err)}
function openErrs(f){return errs().filter(e=>!e.resuelto&&(!f||f(e)))}
function plays(l){const ids=(l&&l.musicos&&l.musicos.length)?l.musicos:active().map(u=>u.id);return ids.map(uById).filter(u=>u&&u.activo!==false)}
function ready(cid,people){const v=people.map(u=>[u,effPct(u.id,cid)]);const nums=v.map(x=>x[1]??0);
 const mn=v.length?v.reduce((a,b)=>((b[1]??0)<(a[1]??0)?b:a)):null;
 return{avg:v.length?avg(nums):null,min:mn?mn[1]??0:null,minWho:mn?mn[0]:null,sinDato:v.filter(x=>x[1]==null).length}}
function nextList(){const t=hoy();return S.listas.filter(l=>l.fecha>=t).sort((a,b)=>a.fecha.localeCompare(b.fecha))[0]||null}
function pastLists(){const t=hoy();return S.listas.filter(l=>l.fecha<t).sort((a,b)=>b.fecha.localeCompare(a.fecha))}
function anticip(l){return l&&l.pubDia?dias(l.pubDia,l.fecha):null}

// ---------- Conexión ----------
const unsubs=[];
// ---------- Ajustes personales y temas ----------
const ACC={oro:['Dorado','#e3a521'],azul:['Azul','#2f7fd8'],verde:['Verde','#2e9e5b'],morado:['Morado','#8a5cd6'],rosa:['Rosa','#e0588a'],naranja:['Naranja','#ec7a1c']};
function uiGet(){try{return JSON.parse(localStorage.getItem('alab_ui')||'{}')}catch(_){return{}}}
function uiApply(u){u=u||uiGet();const r=document.documentElement;if(u.theme&&u.theme!='auto')r.dataset.theme=u.theme;else delete r.dataset.theme;
 r.style.setProperty('--brass',(ACC[u.accent]||ACC.oro)[1]);r.style.zoom=u.zoom&&u.zoom!=1?u.zoom:''}
function uiSet(k,v){const u=uiGet();u[k]=v;try{localStorage.setItem('alab_ui',JSON.stringify(u))}catch(_){}uiApply(u)}
function vAjYo(){const me=S.me,u=uiGet(),th=u.theme||'auto',ac=u.accent||'oro',zm=u.zoom||1,usr=me.pid&&uById(me.pid);
 const opt=(act,v,cur,t)=>`<button class="${String(v)==String(cur)?'on':''}" data-act="${act}" data-v="${v}">${t}</button>`;
 return`<button class="b sm" data-act="yoback">← Yo</button><h2>⚙️ Ajustes</h2>
 <div class="card"><h3>Mi nombre</h3>${usr?`<label class="lab">Así te ven los demás<input class="tin" id="ajn" value="${esc(usr.nombre||'')}" maxlength="40" autocomplete="name"></label><button class="b main" data-act="ajname">Guardar nombre</button><p class="note">Para cambiar tus instrumentos usa “Mi nombre e instrumentos”.</p>`:`<p class="note">Entraste con tu Gmail de administrador. Para tener nombre propio, ve a Personas y toca “Soy yo” junto a tu nombre.</p>${isAdmin()?'<button class="b" data-act="tab" data-v="personas">Ir a Personas</button>':''}`}</div>
 <div class="card"><h3>Tema</h3><div class="seg seg3">${opt('ajtheme','auto',th,'📱 Como el celular')}${opt('ajtheme','light',th,'☀️ Claro')}${opt('ajtheme','dark',th,'🌙 Oscuro')}</div>
 <p class="note">El oscuro cansa menos la vista y se ve mejor en el templo con poca luz.</p>
 <h3 style="margin-top:14px">Color</h3><div class="accs">${Object.entries(ACC).map(([k,[n,c]])=>`<button class="acc${ac==k?' on':''}" data-act="ajacc" data-v="${k}" style="--c:${c}" aria-label="${n}"><i></i>${n}</button>`).join('')}</div></div>
 <div class="card"><h3>Tamaño de todo</h3><div class="seg seg3">${opt('ajzoom',1,zm,'Normal')}${opt('ajzoom',1.1,zm,'Grande')}${opt('ajzoom',1.2,zm,'Muy grande')}</div>
 <h3 style="margin-top:14px">Nombre de las notas</h3><div class="seg">${opt('ajlat',0,S.lat?1:0,'C D E F G')}${opt('ajlat',1,S.lat?1:0,'Do Re Mi Fa Sol')}</div>
 <p class="note">Se usa en acordes, partituras y la escala.</p></div>`}
// ---------- Quién está conectado ----------
const PRES={};let presT=null,presOn=false,onlOpen=false;
const presId=()=>S.me&&(S.me.pid||(window.FB&&FB.uid&&FB.uid()));
function presDonde(){if(S.fs)return'🎼 Tocando';if(S.tab=='vivo')return'📺 En vivo';if(S.canto){const c=cById(S.canto);return c?'🎵 '+c.titulo:'🎵 Cantos'}return{hoy:'🏠 Inicio',rep:'🎵 Cantos',eq:'👥 Equipo',yo:'🙋 Yo'}[S.tab]||''}
function presBeat(off){const id=presId();if(!id||!window.FB)return;FB.set('presencia/'+id,{nombre:S.me.nombre||'',pid:S.me.pid||'',ms:Date.now(),off:!!off,donde:off?'':presDonde()}).catch(()=>{})}
function presStart(){if(presOn||!S.me)return;presOn=true;presBeat();presT=setInterval(()=>{if(document.visibilityState=='visible')presBeat()},60000);
 document.addEventListener('visibilitychange',()=>presBeat(document.visibilityState!='visible'));addEventListener('pagehide',()=>presBeat(true));
 unsubs.push(FB.listen('presencia',docs=>{for(const k in PRES)delete PRES[k];docs.forEach(d=>PRES[d.id]=d);onlDraw()},null,()=>{}));
 setInterval(onlDraw,30000)}
const avCol=s=>{let h=0;for(const ch of String(s||''))h=(h*31+ch.charCodeAt(0))%360;return`hsl(${h} 55% 45%)`};
function onlDraw(){const el=document.getElementById('online');if(!el)return;if(!S.me){el.innerHTML='';return}const now=Date.now(),me=presId();
 const on=Object.entries(PRES).filter(([id,d])=>!d.off&&now-(d.ms||0)<150000).map(([id,d])=>({id,...d})).sort((a,b)=>(a.id==me)-(b.id==me)||String(a.nombre).localeCompare(b.nombre,'es'));
 const ini=n=>esc((String(n||'?').trim()[0]||'?').toUpperCase());const show=on.slice(0,4);
 el.innerHTML=`<button class="onl" id="onlBtn" aria-expanded="${onlOpen}" aria-label="${on.length} conectados">${show.map(d=>`<span class="oav" style="background:${avCol(d.nombre)}">${ini(d.nombre)}</span>`).join('')}${on.length>4?`<span class="oav omore">+${on.length-4}</span>`:''}<span class="odot"></span><b>${on.length}</b></button>${onlOpen?`<div class="onlp" role="dialog"><h3>🟢 En línea (${on.length})</h3>${on.map(d=>{const u=d.pid&&uById(d.pid);return`<div class="onlr"><span class="oav" style="background:${avCol(d.nombre)}">${ini(d.nombre)}</span><div><b>${esc(d.nombre||'')}${d.id==me?' (tú)':''}</b><small>${u&&u.insts?u.insts.filter(i=>INSTS[i]).map(i=>ICO[i]||'').join(' ')+' ':''}${esc(d.donde||'')}</small></div></div>`}).join('')||'<p class="note">Nadie más por ahora.</p>'}</div>`:''}`}
document.addEventListener('click',e=>{const b=e.target.closest('#onlBtn');if(b){onlOpen=!onlOpen;onlDraw();return}if(onlOpen&&!e.target.closest('#online')){onlOpen=false;onlDraw()}});

function start(){
 if(S.on||!window.FB)return;S.on=true;try{presStart()}catch(_){}
 const L=(c,k,w)=>unsubs.push(FB.listen(c,docs=>{if(k=='av'||k=='cf'){S[k]={};docs.forEach(d=>S[k][d.id]=d)}else S[k]=docs;draw()},w,e=>{S.msg='No se pudo leer '+c+' ('+(e.code||e)+').';draw()}));
 L('usuarios','users');
 unsubs.push(FB.listen('envivo',docs=>{const d=docs.find(x=>x.id=='actual')||null;const changed=!S.live||!d||S.live.canto!=d.canto||S.live.sec!=d.sec;S.live=d;if(S.tab=='vivo'&&!S.liveOn){render();if(changed)setTimeout(liveScroll,60)}else draw()},null,()=>{}));
 const evL=docs=>{S.ev={};docs.forEach(d=>S.ev[d.id]=d);draw()};
 if(isStaff())unsubs.push(FB.listen('evals',evL,null,()=>{}));else if(S.me.pid)unsubs.push(FB.listen('evals',evL,['pid','==',S.me.pid],()=>{}));L('cantos','cantos');L('listas','listas');L('adornos','adornos');L('avance','av');L('confirma','cf');
 const cut=new Date(Date.now()-120*864e5);const cs=cut.getFullYear()+'-'+String(cut.getMonth()+1).padStart(2,'0')+'-'+String(cut.getDate()).padStart(2,'0');
 const merge=docs=>{docs.forEach(d=>S.err[d.id]=d);draw()};
 unsubs.push(FB.listen('errores',docs=>{for(const k in S.err)if(S.err[k].fecha>=cs&&!docs.find(d=>d.id==k))delete S.err[k];merge(docs)},['fecha','>=',cs]));
 unsubs.push(FB.listen('errores',docs=>{for(const k in S.err)if(!S.err[k].resuelto&&S.err[k].fecha<cs&&!docs.find(d=>d.id==k))delete S.err[k];merge(docs)},['resuelto','==',false]));
}
let drawT=null;
// No volver a dibujar mientras escribes o tienes un formulario abierto (si no, se borra lo que escribes).
const typing=()=>{const a=document.activeElement;return !!(a&&a.closest&&a.closest('#team')&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))};
function draw(){clearTimeout(drawT);drawT=setTimeout(()=>{if(S.edit||S.ie||typing()){S.dirty=true;return}S.dirty=false;render()},40)}
document.addEventListener('focusout',e=>{if(e.target.closest&&e.target.closest('#team'))setTimeout(()=>{if(S.dirty&&!S.edit&&!typing()){S.dirty=false;render()}},300)});

// ---------- Pantallas ----------
function render(){
 const root=$('team');if(!root)return;
 const me=S.me;navSync();
 if(!window.FB){root.innerHTML='<div class="empty">El Equipo necesita internet. Revisa tu conexión y recarga la página.</div>';return}
 if(!me||!(me.pid||me.google)){root.innerHTML=`<div class="empty"><h2>👋 Bienvenido</h2><p>Para ver la lista del domingo, las letras y los adornos necesitas <b>tu propio usuario</b>. Pídeselo a Gabriel.</p><div class="row" style="justify-content:center"><button class="b main" data-act="salir">Entrar con mi usuario</button><button class="b" data-act="gomet">🎺 Ir a Metales</button></div></div>`;return}
 {const A={tab:'avance',ens:'ensayo',adm:'personas'};if(A[S.tab]){S.eq=A[S.tab];S.tab='eq'}if(S.tab=='perfil')S.tab='yo';if(S.tab=='eq'&&!isStaff())S.tab='yo'}
 let h='';
 if(S.msg)h+=`<div class="tmsg msgb" role="alert"><span>${esc(S.msg)}</span><button class="b sm" data-act="msgx" aria-label="Cerrar aviso">✕</button></div>`;
 if(S.live&&S.live.activo&&S.tab!='vivo')h+=`<button class="livebn" data-act="tab" data-v="vivo"><span class="dot"></span> En vivo: <b>${esc(cById(S.live.canto)?.titulo||'')}</b> — toca para seguir</button>`;
 try{h+=({hoy:vHoy,rep:vRep,vivo:vVivo,eq:vEq,yo:vYo}[S.tab]||vHoy)()}catch(e){console.error(e);h+='<p class="note">Error al mostrar: '+esc(e.message)+'</p>'}
 const y=scrollY,mw=document.querySelector('#team .mtx-wrap'),mx=mw?[mw.scrollLeft,mw.scrollTop]:null,fb=document.querySelector('#team .fs-body'),fv=document.querySelector('#team .fsv'),fsy=fb?fb.scrollTop:0,fcid=fv?fv.dataset.cid+(S.fsList?'L':''):null;root.innerHTML=h;scrollTo(0,y);
 {const fv2=document.querySelector('#team .fsv'),fb2=document.querySelector('#team .fs-body');document.body.classList.toggle('fsopen',!!fv2);if(fb2&&fv2&&fv2.dataset.cid+(S.fsList?'L':'')==fcid)fb2.scrollTop=fsy}const mw2=document.querySelector('#team .mtx-wrap');if(mw2&&mx){mw2.scrollLeft=mx[0];mw2.scrollTop=mx[1]}
 afterRender();
 wake(!!S.fs||S.tab=='vivo'||(S.tab=='rep'&&!!S.canto&&S.ctab=='letra'&&!S.edit));
 if(S.as)asStart();
}
// Menú de abajo (lo pinta index.html; aquí solo se marca la sección y el punto rojo de En vivo)
function navSync(){const n=document.getElementById('bnav');if(!n)return;const v=window.ALAB&&ALAB.view&&ALAB.view(),acct=hasAcct(),brass=myBrass().length>0;
 const show={hoy:acct,rep:acct,vivo:acct,eq:acct&&isStaff(),metales:!acct||(brass&&!isStaff()),yo:true};
 n.querySelectorAll('[data-nav]').forEach(b=>{b.hidden=!show[b.dataset.nav]});
 const cur=v!='team'?'metales':S.canto&&S.from?S.from:S.tab;n.dataset.live=S.live&&S.live.activo?'1':'';n.querySelectorAll('[data-nav]').forEach(b=>b.setAttribute('aria-current',String(b.dataset.nav==cur)))}
function goTab(t){const A={tab:'avance',avance:'avance',ens:'ensayo',ensayo:'ensayo',adm:'personas',personas:'personas',boletas:'boletas',ajustes:'ajustes'};if(A[t]){S.eq=A[t];t='eq'}if(t=='perfil')t='yo';S.yoEdit=false;S.yoBol=false;S.yoAj=false;S.pick=null;if(S.fs){S.fs=false;fsReal(false)}
 if(t!='vivo')S.liveOn=false;S.lnav=null;S.msg='';S.ie=null;S.il=false;S.back=null;S.from=null;S.tab=t;S.edit=null;S.canto=null;S.evf=null;S.bol=null;S.pf=null;S.as=0;stopRec()}
window.TEAM={go(t){goTab(t);render();scrollTo(0,0)},sync:()=>navSync()};
// Pantalla encendida mientras ves la letra o En vivo
let WL=null,WLon=false;
function wake(on){WLon=on;try{if(on&&!WL&&navigator.wakeLock&&document.visibilityState=='visible')navigator.wakeLock.request('screen').then(x=>{WL=x;x.addEventListener('release',()=>{WL=null})}).catch(()=>{});if(!on&&WL){WL.release().catch(()=>{});WL=null}}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&WLon)wake(true)});
// Desplazamiento automático de la letra (para tocar con las dos manos)
let asRAF=null,asLast=0,asAcc=0;
function asLoop(t){if(!S.as||S.tab!='rep'||S.ctab!='letra'||!S.canto||S.edit){asRAF=null;return}
 const dt=asLast?Math.min(100,t-asLast):16;asLast=t;asAcc+=[0,16,28,45][S.as]*dt/1000;const px=Math.floor(asAcc);if(px>=1){asAcc-=px;scrollBy(0,px)}
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-4){S.as=0;asRAF=null;render();return}asRAF=requestAnimationFrame(asLoop)}
function asStart(){if(!asRAF){asLast=0;asAcc=0;asRAF=requestAnimationFrame(asLoop)}}

// Fila de canto: nombre + carita (tocar la carita abre las 4 opciones ahí mismo)
function songRow(c,num,opt){opt=opt||{};const me=S.me,mv=myVal(c.id),E=estOf(mv),open=S.pick==c.id,nAd=S.adornos.filter(a=>a.canto==c.id&&a.listo).length;
 const team=opt.team?ready(c.id,opt.ppl||active()).avg:null;
 const sub=[c.tono&&('Tono '+esc(c.tono)),c.letra&&'📖 Letra',myBrass().length&&brassOf(c)&&'🎼 Partitura',nAd&&('🎧 '+nAd),opt.team&&team!=null&&`👥 Equipo ${team}%`].filter(Boolean).join(' · ');
 return`<div class="srw${open?' open':''}"><button class="srm" data-act="canto" data-id="${c.id}"${opt.l?` data-l="${opt.l}"`:''}>${num?`<span class="sno">${num}</span>`:''}<span class="stx"><b>${esc(c.titulo)}</b>${sub?`<small>${sub}</small>`:''}</span></button>${me.pid?`<button class="est e-${E.k}" data-act="pick" data-id="${c.id}" aria-expanded="${open}" aria-label="Cómo vas con ${esc(c.titulo)}: ${E.t}"><span class="ee">${E.e}</span><span class="et">${E.t}</span></button>`:''}${open?pickBox(c.id,E,mv):''}</div>`}
function pickBox(cid,E,mv){return`<div class="pickr"><p>¿Cómo vas con este canto?</p><div class="pk4">${EST.map(x=>`<button class="pkb e-${x.k}${mv!=null&&E.v===x.v?' on':''}" data-act="setme" data-id="${cid}" data-v="${x.v}"><span class="ee">${x.e}</span>${x.t}</button>`).join('')}</div></div>`}
function tutoCard(){try{if(localStorage.getItem('alab_tuto2'))return''}catch(_){}
 return`<div class="card tuto"><h3>👋 Así se usa</h3><ol>
 <li>En <b>🏠 Inicio</b> ves los cantos del próximo servicio.</li>
 <li><b>Toca un canto</b> para ver la letra con acordes y los adornos de tu instrumento.</li>
 <li><b>Toca la carita</b> para decir cómo vas: 🔥 Me la sé · 😃 Casi · 🙂 Más o menos · 😟 No me la sé.</li>
 <li>En <b>📺 En vivo</b> la letra cambia sola cuando el líder avanza, en el ensayo o en el servicio.</li></ol>
 <button class="b main" data-act="tutook">¡Entendido!</button></div>`}
function teamCard(l,cs,ppl){const rs=cs.map(c=>ready(c.id,ppl).avg??0),tot=avg(rs),bad=rs.filter(v=>v<60).length,an=anticip(l);
 const ver=!cs.length?'La lista está vacía':bad?`${bad} canto${bad>1?'s':''} que el equipo todavía no se sabe`:tot<85?'Casi listos: falta reforzar':'¡El equipo está listo!';
 return`<div class="card tcard"><div class="hrow"><div><small>Cómo va el equipo</small><h3 style="margin:2px 0 4px">${ver}</h3><small class="note">${an!=null?`Lista publicada con ${an} día${an==1?'':'s'} de anticipación. `:''}Tocan ${ppl.length}.</small></div><div class="big" style="background:${pctC(tot)};color:#fff"><b>${tot??'—'}<small style="color:#fff">%</small></b></div></div>
 <div class="row"><button class="b sm" data-act="tab" data-v="avance">📊 Ver detalle</button><button class="b sm" data-act="tab" data-v="ensayo">🎯 Ensayo</button><button class="b sm" data-act="tab" data-v="vivo">📺 En vivo</button></div></div>`}

// --- Inicio ---
function pasos(){if(!isAdmin())return'';
 const st=[[S.cantos.filter(c=>c.num).length>=138,'Cargar el repertorio (138 cantos)','tab','rep'],[active().length>1,'Dar de alta a los músicos','tab','personas'],[S.listas.length>0,'Publicar la primera lista','lnew',''],[S.cantos.some(c=>c.letra),'Agregar la letra y acordes de un canto','tab','rep']];
 if(st.every(x=>x[0]))return'';
 return`<div class="card pasos"><h3>Primeros pasos</h3>${st.map(([ok,t,a,v])=>`<div class="step${ok?' ok':''}"><span>${ok?'✅':'⬜'}</span><span>${t}</span>${ok?'':`<button class="b sm" data-act="${a}" data-v="${v}">Ir</button>`}</div>`).join('')}</div>`}
function listaTxt(l){const cs=(l.cantos||[]).map(cById).filter(Boolean);let t=`*${l.titulo||'Servicio'}* · ${fFecha(l.fecha)}`;if(l.ensayo)t+=`\nEnsayo: ${l.ensayo}`;
 let tipo='',n=0;for(const c of cs){const tp=c.tipo=='adoracion'?'adoracion':'alabanza';if(tp!=tipo){tipo=tp;n=0;t+=`\n\n*${tp=='adoracion'?'Adoración':'Alabanza'}*`}n++;t+=`\n${n}. ${c.titulo}${c.tono?' ('+c.tono+')':''}`}
 if(l.nota)t+=`\n\n${l.nota}`;return t+`\n\nLetra, acordes y adornos: ${location.origin+location.pathname}`}
function vHoy(){
 const l=nextList(),me=S.me;if(S.edit&&S.edit.k=='lista')return vListaEdit();
 let h=`<h2 class="hola">Hola, ${esc((me.nombre||'').split(' ')[0])} 👋</h2>`+pasos()+tutoCard();
 if(!l){h+=`<div class="card"><h3>Todavía no hay lista para el próximo servicio</h3><p class="note">Cuando se publique, aquí aparecerán los cantos para que practiques.</p>${canList()?'<button class="b main" data-act="lnew">＋ Hacer la lista</button>':''}</div>
  <div class="card"><p>Mientras tanto puedes practicar cualquier canto.</p><button class="b" data-act="tab" data-v="rep">🎵 Ver los cantos</button></div>`}
 else{
  const ppl=plays(l),cs=(l.cantos||[]).map(cById).filter(Boolean),falta=dias(hoy(),l.fecha);
  const mine=me.pid?cs.map(c=>myVal(c.id)):[],ok=mine.filter(v=>(v??0)>=80).length,sinM=mine.filter(v=>v==null).length;
  h+=`<div class="card hero next"><div class="nx-d"><span class="nx-cal" aria-hidden="true"><small>${MESES[+(l.fecha||'').slice(5,7)-1]||''}</small><b>${+(l.fecha||'').slice(8,10)||''}</b></span><div><b>${esc(fFecha(l.fecha))}</b><small>${falta==0?'¡Es hoy!':falta==1?'Es mañana':'Faltan '+falta+' días'} · ${esc(l.titulo||'Servicio')}</small></div></div>
   ${l.ensayo?`<p class="nx-l">🎯 Ensayo: <b>${esc(l.ensayo)}</b></p>`:''}${l.nota?`<p class="lnota">📣 ${esc(l.nota)}</p>`:''}
   ${me.pid&&cs.length?`<div class="prog"><div class="prog-t"><b>Te sabes ${ok} de ${cs.length}</b>${sinM?`<small>${sinM} sin marcar</small>`:ok==cs.length?'<small>¡Excelente! 🙌</small>':''}</div><div class="prog-b"><i style="width:${Math.round(ok/cs.length*100)}%"></i></div></div>`:''}
   <div class="row nx-b">${cs.length?`<button class="b main" data-act="lplay" data-id="${l.id}">▶ Tocar la lista</button>`:''}<button class="b" data-act="lshare" data-id="${l.id}">📤 Compartir</button>${canList()?`<button class="b" data-act="ledit" data-id="${l.id}">✏️ Editar lista</button>`:''}</div></div>`;
  if(isStaff())h+=teamCard(l,cs,ppl);
  h+=`<h3 class="sech">Los cantos de este servicio</h3>${me.pid?'<p class="note">Toca el canto para ver la letra. Toca la carita para decir cómo vas.</p>':''}`;
  let tipo='';h+='<div class="slist">'+cs.map((c,k)=>{const tp=c.tipo=='adoracion'?'adoracion':'alabanza';const hd=tp!=tipo?(tipo=tp,`<div class="sgh">${tp=='adoracion'?'🙏 Adoración':'🎉 Alabanza'}</div>`):'';return songRow(c,k+1,{team:isStaff(),ppl,l:l.id})}).join('')+'</div>';
 }
 if(me.pid){const mineE=openErrs(e=>e.pid==me.pid||(!e.pid&&e.inst&&myInsts().includes(e.inst)));
  if(mineE.length)h+=`<div class="card"><h3>📝 Te anotaron en el ensayo (${mineE.length})</h3><p class="note">Practícalo; cuando ya lo tengas, toca “Ya lo practiqué”.</p>${mineE.slice(0,12).map(errRow).join('')}</div>`}
 if(canList()){const past=pastLists().slice(0,6);
  if(l)h+=`<p style="margin-top:12px"><button class="b" data-act="lnew">＋ Hacer otra lista</button></p>`;
  if(past.length)h+=`<details class="card"><summary><b>Listas anteriores</b></summary>${past.map(x=>`<p>${esc(fCorta(x.fecha))} · ${esc(x.titulo||'')} · ${(x.cantos||[]).length} cantos <button class="b sm" data-act="lshare" data-id="${x.id}">📤</button> <button class="b sm" data-act="ledit" data-id="${x.id}">Editar</button></p>`).join('')}</details>`}
 return h}
function errRow(e){const c=cById(e.canto),u=e.pid&&uById(e.pid);
 return`<div class="erow${e.resuelto?' done':''}"><div><b>${esc(c?c.titulo:'(canto)')}</b> · ${esc(e.seccion||'')} · <span class="tag">${esc(e.tipo||'')}</span><br><small>${u?esc(u.nombre):e.inst?ICO[e.inst]+' '+esc(INSTS[e.inst]||e.inst):'Todos'} · ${esc(fCorta(e.fecha))}${e.nota?' · '+esc(e.nota):''}${e.practicado?' · <b style="color:#2e7d32">ya lo practicó</b>':''}</small></div>
 <div class="row">${S.me.pid&&e.pid==S.me.pid&&!e.practicado&&!e.resuelto?`<button class="b sm" data-act="eprac" data-id="${e.id}">Ya lo practiqué</button>`:''}${isStaff()&&!e.resuelto?`<button class="b sm" data-act="eok" data-id="${e.id}">✓ Corregido</button>`:''}${isStaff()?`<button class="b sm" data-act="edel" data-id="${e.id}" aria-label="Borrar">🗑</button>`:''}</div></div>`}

const itTitle=id=>id.startsWith('new:')?id.slice(4):(cById(id)?.titulo||'(borrado)');
const canList=()=>isLider()||!!S.listasTodos;
// ---- Sugerencias: historial de listas + tonos ----
let SUG=null;fetch('sugerencias.json').then(r=>r.json()).then(j=>{SUG=j;draw()}).catch(()=>{});
const skey=c=>c&&c.num&&c.tipo?(c.tipo=='adoracion'?'D':'A')+c.num:null;
const byKey=k=>S.cantos.find(c=>skey(c)==k);
const KORD=['Dm','Em','Gm','Am','Bm','Cm'];
const keys=c=>{const t=(c&&c.tono)||'';const main=t.split(',')[0];const ks=main.split(/→|->| a /).map(x=>tonoBase(x.trim())).filter(Boolean);return{ini:ks[0]||'',fin:ks[ks.length-1]||''}};
function recentIds(excl){return S.listas.filter(l=>l.id!=excl).sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,2).flatMap(l=>l.cantos||[])}
function sugFor(prevId,list,tipo,excl){
 const prev=prevId&&!prevId.startsWith('new:')?cById(prevId):null,pk=skey(prev),hist=(SUG&&pk&&SUG.sigue[pk])||{},used=new Set(list),rec=new Set(recentIds(excl)),ppl=active();
 const pkk=keys(prev),nextK=pkk.fin&&KORD.includes(pkk.fin)?KORD[(KORD.indexOf(pkk.fin)+1)%KORD.length]:'';
 let run=0;for(let i=list.length-1;i>=0;i--){const x=cById(list[i]);if(x&&keys(x).fin==pkk.fin&&(x.tipo||'alabanza')==(prev?.tipo||'alabanza'))run++;else break}
 const sameB=run>=4?-2:run>=3?0:3,upB=run>=3?4:1.5;
 const out=[];
 for(const c of S.cantos){if(used.has(c.id))continue;if(tipo&&(c.tipo||'alabanza')!=tipo)continue;
  let sc=0;const why=[];const h=hist[skey(c)]||0;
  if(h){sc+=4+h*2;why.push(`🔁 ${h} ${h==1?'vez':'veces'} después`)}
  const ck=keys(c);
  if(prev&&pkk.fin&&ck.ini==pkk.fin){sc+=sameB;why.push('mismo tono '+ck.ini)}
  else if(prev&&nextK&&ck.ini==nextK){sc+=upB;why.push('sube a '+ck.ini)}
  else if(prev&&pkk.fin&&ck.ini&&(c.tipo||'alabanza')=='alabanza'&&(prev.tipo||'alabanza')=='alabanza')sc-=1;
  if(prev&&/adoraci/i.test(prev.nota||'')&&c.tipo=='adoracion'){sc+=3;why.push('cae a adoración')}
  if(prev&&c.nota&&norm(c.nota).includes(norm(prev.titulo).split(' / ')[0].slice(0,12))){sc+=5;why.push('puente')}
  const r=ready(c.id,ppl).avg;if(r!=null){sc+=r/60;if(r>=85)why.push('el equipo se la sabe')}
  if(rec.has(c.id)){sc-=1.5;why.push('se tocó hace poco')}
  if(!prev&&SUG){const f=SUG.listas.filter(l=>l[0]==skey(c)).length;if(f){sc+=f;why.push(`abre ${f} ${f==1?'lista':'listas'}`)}}
  out.push({c,sc,why})}
 return out.sort((a,b)=>b.sc-a.sc)}
function autoList(nA,nD,excl,base){const L=(base||[]).slice();const pick=arr=>{const top=arr.slice(0,3).filter(x=>x.sc>0);if(!top.length)return arr[0];const w=top.map(x=>x.sc),t=w.reduce((a,b)=>a+b,0);let r=Math.random()*t;for(let i=0;i<top.length;i++){r-=w[i];if(r<=0)return top[i]}return top[0]};
 const cnt=t=>L.filter(id=>(cById(id)?.tipo||'alabanza')==t).length;
 let guard=0;while(cnt('alabanza')<nA&&guard++<40){const s=sugFor(L[L.length-1],L,'alabanza',excl);if(!s.length)break;L.push(pick(s).c.id)}
 guard=0;while(cnt('adoracion')<nD&&guard++<40){const s=sugFor(L[L.length-1],L,'adoracion',excl);if(!s.length)break;L.push(pick(s).c.id)}
 return L}
function vListaEdit(){const E=S.edit.d;
 const q=norm(S.lq||''),last=E.cantos[E.cantos.length-1],lastT=last?itTitle(last):'';
 const wantD=E.cantos.some(id=>cById(id)?.tipo=='adoracion')||(last&&/adoraci/i.test(cById(last)?.nota||''));
 const sug=sugFor(last,E.cantos,S.lsTipo||(wantD?'adoracion':null),E.id).slice(0,8);
 const res=q?S.cantos.filter(c=>!E.cantos.includes(c.id)&&(norm(c.titulo).includes(q)||norm(c.autor).includes(q))).sort((a,b)=>(a.orden??9999)-(b.orden??9999)).slice(0,12):[];
 let lastTipo='';
 return`<div class="card"><h2>${E.id?'Editar lista':'Nueva lista'}</h2>
 <div class="row"><label class="lab" style="flex:1 1 150px">Fecha<input type="date" class="tin" id="lfe" value="${esc(E.fecha)}"></label>
 <label class="lab" style="flex:2 1 200px">Nombre<input class="tin" id="lti" value="${esc(E.titulo)}" placeholder="Servicio dominical"></label></div>
 <details${E.ensayo||E.nota?' open':''}><summary class="lab">🎯 Ensayo y avisos (opcional)</summary>
 <label class="lab">¿Cuándo ensayan?<input class="tin" id="lens" value="${esc(E.ensayo||'')}" placeholder="Ej. Jueves 7:30 pm"></label>
 <label class="lab">Aviso para el equipo<textarea class="tin" id="lnota" rows="2" placeholder="Ej. El jueves ensayamos 2 cantos nuevos">${esc(E.nota||'')}</textarea></label></details>
 <div class="autob"><b>⚡ Armar sugerida</b><span class="note">Alabanzas</span>${[6,8,10,12].map(n=>`<button class="chip${(S.nA||10)==n?' on':''}" data-act="nA" data-v="${n}">${n}</button>`).join('')}<span class="note">Adoraciones</span>${[2,3,4].map(n=>`<button class="chip${(S.nD||3)==n?' on':''}" data-act="nD" data-v="${n}">${n}</button>`).join('')}
  <div class="row"><button class="b main" data-act="lauto">${E.cantos.length?'Rellenar lo que falta':'Armar lista'}</button>${E.cantos.length?'<button class="b" data-act="lredo">Otra sugerencia (desde cero)</button>':''}</div>
  <p class="note">Sigue el orden en que ustedes ya tocan los cantos (sus listas anteriores), el tono (Dm → Em → Gm → Am → Bm → Cm), lo que el equipo ya se sabe y evita lo que se tocó las últimas 2 veces.</p></div>
 <h3>La lista (${E.cantos.length})</h3><ol class="litems blist">${E.cantos.map((id,k)=>{const c=cById(id),t=c?.tipo||'alabanza';const hd=t!=lastTipo&&c?(lastTipo=t,`<li class="lsec">${t=='adoracion'?'Adoraciones':'Alabanzas'}</li>`):'';return hd+`<li><span><b class="ln">${k+1}</b> ${esc(itTitle(id))}${c&&c.tono?` <small class="note">${esc(c.tono)}</small>`:''}${id.startsWith('new:')?' <span class="tag">nuevo</span>':''}</span><span class="lb"><button class="b sm" data-act="lup" data-k="${k}" aria-label="Subir">↑</button><button class="b sm" data-act="ldn" data-k="${k}" aria-label="Bajar">↓</button><button class="b sm" data-act="lrm" data-k="${k}" aria-label="Quitar">✕</button></span></li>`}).join('')||'<li class="note">Vacía. Usa ⚡ Armar lista o agrega abajo.</li>'}</ol>
 <div class="card sugc"><h3>${last?`Después de «${esc(lastT)}» puede ir:`:'Para empezar:'}</h3>
  <div class="chips"><button class="chip${!S.lsTipo?' on':''}" data-act="lsT" data-v="">Auto</button><button class="chip${S.lsTipo=='alabanza'?' on':''}" data-act="lsT" data-v="alabanza">Alabanzas</button><button class="chip${S.lsTipo=='adoracion'?' on':''}" data-act="lsT" data-v="adoracion">Adoraciones</button></div>
  ${sug.length?sug.map(x=>`<button class="sgb" data-act="ladd" data-id="${x.c.id}"><span class="plus">+</span><span><b>${esc(x.c.titulo)}</b> <small>${esc(x.c.tono||'')}</small><br><small class="why">${x.why.slice(0,3).map(esc).join(' · ')||'&nbsp;'}</small></span></button>`).join(''):'<p class="note">Carga el repertorio en Cantos para ver sugerencias.</p>'}</div>
 <label class="lab">Buscar otro canto<input class="tin" id="lnc" type="search" placeholder="Escribe parte del nombre" value="${esc(S.lq||'')}" autocomplete="off"></label>
 <div id="lres">${res.map(c=>`<button class="sgb" data-act="ladd" data-id="${c.id}"><span class="plus">+</span><span><b>${esc(c.titulo)}</b> <small>${esc(c.tono||'')}</small></span></button>`).join('')}${q&&!S.cantos.some(c=>norm(c.titulo)==q)?`<button class="sgb" data-act="ltyp"><span class="plus">+</span><span>Agregar «${esc(S.lq)}» como canto nuevo</span></button>`:''}</div>
 <details><summary class="lab">¿Quiénes tocan? (${E.musicos.length||'todos'})</summary><div class="chips">${active().map(u=>`<label class="chip ck"><input type="checkbox" data-act="lmus" value="${u.id}"${!E.musicos.length||E.musicos.includes(u.id)?' checked':''}> ${esc(u.nombre)}</label>`).join('')||'<span class="note">Todavía no hay personas.</span>'}</div></details>
 <div class="row stickyb"><button class="b main" data-act="lsave">Guardar y publicar</button><button class="b" data-act="cancel">Cancelar</button>${E.id?'<button class="b" data-act="ldel">Borrar</button>':''}</div></div>`}

// ---------- Repertorio: tabla canto × instrumento ----------
const norm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 /]/g,'').replace(/\s+/g,' ').trim();
const parts=t=>{const n=norm(t);return[n,...n.split('/').map(x=>x.trim()).filter(Boolean)]};
const sameSong=(a,b)=>{const A=parts(a),B=parts(b);return A.some(x=>B.includes(x))};
// Instrumentos editables (config/instrumentos): nombre, ícono y orden de columnas
const ICONOS=['🎹','🎸','🪕','🥁','🪘','🎤','🎺','🎷','🎻','🪗','🪈','🎼','🎛️','🔔','🪇','🎵'];
function applyInst(list){if(!list||!list.length)return;for(const k of Object.keys(INSTS))delete INSTS[k];list.forEach(x=>{INSTS[x.id]=x.nombre;ICO[x.id]=x.ico||'🎵'})}
const instList=()=>Object.keys(INSTS).map(id=>({id,nombre:INSTS[id],ico:ICO[id]||'🎵'}));
const cols=()=>Object.keys(INSTS);
const quien=i=>active().filter(u=>(u.insts||[]).includes(i)).map(u=>u.nombre.split(' ')[0]);
const tonoBase=t=>{const m=/^([A-G][b#]?m?)/.exec(t||'');return m?m[1]:''};
// Una columna por músico (y por instrumento si toca varios): cada quien independiente
// Vista personal de la tabla (se guarda en este celular): tamaño, orden y columnas visibles
const VP=(()=>{try{return JSON.parse(localStorage.getItem('alab_vista')||'{}')}catch(_){return{}}})();VP.order=VP.order||[];VP.hide=VP.hide||[];VP.sz=VP.sz||'n';
const saveVP=()=>{try{localStorage.setItem('alab_vista',JSON.stringify(VP))}catch(_){}};
function vcols(all){const o=VP.order;const r=all.slice().sort((a,b)=>{const ia=o.indexOf(a.k),ib=o.indexOf(b.k);return(ia<0?999+all.indexOf(a):ia)-(ib<0?999+all.indexOf(b):ib)});return r}
function vistaPanel(all){const cols=vcols(all);
 return`<div class="card vista"><div class="hrow"><h3>👁 Cómo ver la tabla</h3><button class="b sm main" data-act="vista">Listo</button></div>
 <div class="lab">Tamaño</div><div class="chips">${[['c','Compacta'],['n','Normal'],['g','Grande']].map(([k,n])=>`<button class="chip${VP.sz==k?' on':''}" data-act="vsz" data-v="${k}">${n}</button>`).join('')}</div>
 <label class="chk"><input type="checkbox" data-act="vtono"${VP.notono?'':' checked'}> Mostrar tono y autor debajo del canto</label>
 <div class="lab">Columnas <small class="note">(ordénalas con ↑ ↓ y escoge cuáles ver)</small></div>
 <div class="chips"><button class="chip" data-act="vall">Ver todas</button>${S.me.pid?'<button class="chip" data-act="vme">Solo la mía</button>':''}<button class="chip" data-act="vreset">Orden original</button></div>
 <ol class="vcl">${cols.map((x,k)=>`<li class="${VP.hide.includes(x.k)?'off':''}"><label class="chk"><input type="checkbox" data-act="vhide" value="${x.k}"${VP.hide.includes(x.k)?'':' checked'}> <span style="font-size:20px">${ICO[x.i]||'🎵'}</span> <b>${esc(x.u.nombre.split(' ')[0])}</b> <small class="note">${esc(INSTS[x.i])}</small></label><span class="lb"><button class="b sm" data-act="vup" data-k="${x.k}" aria-label="Subir"${k==0?' disabled':''}>↑</button><button class="b sm" data-act="vdn" data-k="${x.k}" aria-label="Bajar"${k==cols.length-1?' disabled':''}>↓</button></span></li>`).join('')}</ol></div>`}
function pcols(){const ord=Object.keys(INSTS),out=[];for(const u of active())for(const i of (u.insts||[]))if(INSTS[i])out.push({k:u.id+':'+i,u,i});
 return out.sort((a,b)=>ord.indexOf(a.i)-ord.indexOf(b.i)||a.u.nombre.localeCompare(b.u.nombre,'es'))}
function mkP(c,col){const v=markOf(col.u.id,c.id,col.i);return{v,m:v!=null?1:0}}
const canMark=x=>isLider()||(S.me.pid&&x.u.id==S.me.pid)||(role()=='encargado'&&cargo().includes(x.i));
function songPctP(c,P){const v=P.map(x=>mkP(c,x).v);return !P.length||v.every(x=>x==null)?null:avg(v.map(x=>x??0))}
const sym=x=>x.v==null?'·':x.v>=100&&x.m?'✓':x.v==50&&x.m?'½':x.v==0&&x.m?'✗':x.v;
function vInstEdit(){const E=S.ie,isNew=!E.id;
 return`<div class="card"><h2>${isNew?'Nuevo instrumento':'Editar instrumento'}</h2>
 <label class="lab">Nombre<input class="tin" id="ien" value="${esc(E.nombre)}" placeholder="Ej. Guitarra eléctrica, Coros, Percusión"></label>
 <div class="lab">Ícono</div><div class="chips">${ICONOS.map(x=>`<button class="chip ico${E.ico==x?' on':''}" data-act="iico" data-v="${x}">${x}</button>`).join('')}</div>
 <div class="lab">¿Quién lo toca? <small class="note">(toca los nombres)</small></div><div class="chips">${active().sort((a,b)=>a.nombre.localeCompare(b.nombre,'es')).map(u=>`<button class="chip${E.who.includes(u.id)?' on':''}" data-act="iwho" data-v="${u.id}">${esc(u.nombre)}</button>`).join('')||'<span class="note">Primero da de alta a las personas en Personas.</span>'}</div>
 ${isNew?'':`<div class="row" style="margin:6px 0"><button class="b sm" data-act="imv" data-v="-1">← Mover a la izquierda</button><button class="b sm" data-act="imv" data-v="1">Mover a la derecha →</button></div>`}
 <div class="row" style="margin-top:12px"><button class="b main" data-act="isave">Guardar</button><button class="b" data-act="ix">Cancelar</button>${isNew||['sax','tpt','tbn'].includes(E.id)?'':'<button class="b" data-act="idel">Quitar columna</button>'}</div></div>`}
function vInstList(){return`<button class="b sm" data-act="ilx">← Cantos</button><div class="card"><h2>Instrumentos</h2><p class="note">Aquí cambias nombre e ícono, o agregas instrumentos. Cada músico sale en su propia columna en la tabla.</p>
 ${instList().map(x=>{const q=quien(x.id);return`<button class="crow" data-act="iedit" data-i="${x.id}"><span style="font-size:26px">${x.ico}</span><span class="ct"><b>${esc(x.nombre)}</b><small>${q.length?q.map(esc).join(', '):'nadie lo toca'}</small></span><span>✏️</span></button>`}).join('')}
 <button class="b main" data-act="inew" style="margin-top:8px">＋ Agregar instrumento</button></div>`}
async function saveInst(list){await FB.set('config/instrumentos',{lista:list},false);applyInst(list)}
function vRep(){
 if(S.edit&&S.edit.k=='letra')return vLetraEdit();
 if(S.edit&&S.edit.k=='canto')return vCantoEdit();
 if(S.edit&&S.edit.k=='adorno')return vAdornoNew();
 if(S.canto&&cById(S.canto))return vCanto(cById(S.canto));
 if(S.ie)return vInstEdit();
 if(S.il)return vInstList();
 const seg=isStaff()?`<div class="seg"><button class="${S.rmode!='tabla'?'on':''}" data-act="rmode" data-v="lista">📋 Lista</button><button class="${S.rmode=='tabla'?'on':''}" data-act="rmode" data-v="tabla">📊 Tabla del equipo</button></div>`:'';
 if(isStaff()&&S.rmode=='tabla')return seg+vTabla();
 const me=S.me,l=nextList(),inL=new Set(l?l.cantos||[]:[]);S.rf=S.rf||'all';
 let cs=S.cantos.slice();const q=norm(S.q);if(q)cs=cs.filter(c=>norm(c.titulo).includes(q)||norm(c.autor).includes(q));
 if(S.rf=='next')cs=cs.filter(c=>inL.has(c.id));
 if(S.rf=='falta'&&me.pid)cs=cs.filter(c=>(myVal(c.id)??0)<80);
 if(S.rf=='letra')cs=cs.filter(c=>c.letra);
 if(S.rf=='part')cs=cs.filter(c=>brassOf(c));
 if(S.rf=='alabanza'||S.rf=='adoracion')cs=cs.filter(c=>(c.tipo||'alabanza')==S.rf);
 const lOrd=l?(l.cantos||[]):[];if(S.rf=='next')cs.sort((a,b)=>lOrd.indexOf(a.id)-lOrd.indexOf(b.id));else cs.sort((a,b)=>(a.orden??9999)-(b.orden??9999)||a.titulo.localeCompare(b.titulo,'es'));
 const F=[['all','Todos'],['next','⭐ Este domingo'],...(me.pid?[['falta','😟 Me faltan']]:[]),['letra','📖 Con letra'],...(myBrass().length?[['part','🎼 Con partitura']]:[]),['alabanza','🎉 Alabanzas'],['adoracion','🙏 Adoraciones']];
 let h=seg+`<div class="rbar"><input class="tin" id="rq" type="search" placeholder="🔍 Busca un canto" value="${esc(S.q)}">${hasAcct()?'<button class="b main addb" data-act="cnew">＋ Agregar</button>':''}</div>
 <div class="hscroll">${F.map(([k,n])=>`<button class="chip${S.rf==k?' on':''}" data-act="rf" data-v="${k}">${n}</button>`).join('')}</div>`;
 if(isAdmin()&&S.cantos.filter(c=>c.num).length<138)h+=`<div class="card"><b>Repertorio del ministerio (138 cantos)</b><p class="note">Carga las 85 alabanzas y 53 adoraciones con su tono. Los que ya existan no se duplican.</p><button class="b main" data-act="importar">Cargar repertorio</button></div>`;
 if(!S.cantos.length)return h+`<div class="empty">Todavía no hay cantos.${hasAcct()?'<br><br><button class="b main" data-act="cnew">＋ Agregar canto</button>':''}</div>`;
 if(!cs.length)return h+`<div class="empty">${S.q.trim()?`No encontré «${esc(S.q.trim())}».`:S.rf=='falta'?'¡No te falta ninguno! 🙌':'No hay cantos aquí.'}${hasAcct()&&S.q.trim()?`<br><br><button class="b main" data-act="cnew" data-t="${esc(S.q.trim())}">＋ Agregar «${esc(S.q.trim())}»</button>`:''}</div>`;
 h+=`<p class="note">${cs.length} canto${cs.length==1?'':'s'}${me.pid?' · Toca la carita para decir cómo vas':''}</p>`;
 if(S.rf=='next'&&l)h+=`<p><button class="b main" data-act="lplay" data-id="${l.id}">▶ Tocar la lista en orden</button></p>`;
 let g='';h+='<div class="slist">'+cs.map((c,k)=>{if(S.rf=='next')return songRow(c,k+1,{l:l&&l.id});const gg=c.tipo=='adoracion'?'🙏 Adoraciones':'🎉 Alabanzas'+(c.grupo&&c.grupo!='Sin tono'?' en '+c.grupo:'');const hd=!q&&gg!=g?(g=gg,`<div class="sgh">${esc(gg)}</div>`):'';return hd+songRow(c,0,{})}).join('')+'</div>';
 return h}
function vTabla(){
 const me=S.me,l=nextList(),inL=new Set(l?l.cantos||[]:[]),edit=isLider();
 S.rt=S.rt||'all';S.ro=S.ro||'lista';S.sel=S.sel||[];
 let cs=S.cantos.slice();
 const q=norm(S.q);if(q)cs=cs.filter(c=>norm(c.titulo).includes(q)||norm(c.autor).includes(q));
 if(S.rt!='all')cs=cs.filter(c=>(c.tipo||'alabanza')==S.rt);
 if(S.tono)cs=cs.filter(c=>tonoBase(c.tono)==S.tono);
 if(S.filt=='next')cs=cs.filter(c=>inL.has(c.id));
 const PA=pcols(),P=vcols(PA).filter(x=>!VP.hide.includes(x.k));const pc=new Map(cs.map(c=>[c.id,songPctP(c,PA)]));
 const ord=c=>(c.orden??9999);
 if(S.ro=='lista')cs.sort((a,b)=>ord(a)-ord(b)||a.titulo.localeCompare(b.titulo,'es'));
 else if(S.ro=='az')cs.sort((a,b)=>a.titulo.localeCompare(b.titulo,'es'));
 else cs.sort((a,b)=>((pc.get(a.id)??-1)-(pc.get(b.id)??-1))*(S.ro=='bajo'?1:-1)||ord(a)-ord(b));
 const tonos=[...new Set(S.cantos.map(c=>tonoBase(c.tono)).filter(Boolean))].sort((a,b)=>{const k=x=>'CDEFGAB'.indexOf(x[0])*3+(x.includes('m')?1:0);return k(a)-k(b)});
 const nAl=S.cantos.filter(c=>(c.tipo||'alabanza')=='alabanza').length,nAd=S.cantos.filter(c=>c.tipo=='adoracion').length;
 let h=`<div class="rbar"><input class="tin" id="rq" type="search" placeholder="🔍 Buscar canto o autor" value="${esc(S.q)}"><select id="ro" class="tin" aria-label="Ordenar"><option value="lista"${S.ro=='lista'?' selected':''}>Orden</option><option value="bajo"${S.ro=='bajo'?' selected':''}>Menos sabidos</option><option value="alto"${S.ro=='alto'?' selected':''}>Más sabidos</option><option value="az"${S.ro=='az'?' selected':''}>A–Z</option></select></div>
 <div class="hscroll"><button class="chip${S.rt=='all'&&S.filt!='next'?' on':''}" data-act="rt" data-v="all">Todos ${S.cantos.length}</button><button class="chip${S.rt=='alabanza'?' on':''}" data-act="rt" data-v="alabanza">Alabanzas ${nAl}</button><button class="chip${S.rt=='adoracion'?' on':''}" data-act="rt" data-v="adoracion">Adoraciones ${nAd}</button><button class="chip${S.filt=='next'?' on':''}" data-act="filt" data-v="${S.filt=='next'?'all':'next'}">⭐ Próxima lista</button></div>
 ${tonos.length?`<div class="hscroll"><button class="chip${!S.tono?' on':''}" data-act="tono" data-v="">Tono: todos</button>${tonos.map(t=>`<button class="chip${S.tono==t?' on':''}" data-act="tono" data-v="${t}">${t}</button>`).join('')}</div>`:''}
 <div class="hscroll tools"><button class="chip${S.vista?' on':''}" data-act="vista">👁 Vista</button>${canList()?`<button class="chip${S.selMode?' on':''}" data-act="selmode">${S.selMode?'✓ Escogiendo':'☐ Armar lista'}</button>`:''}${hasAcct()?'<button class="chip on" data-act="cnew">＋ Agregar canto</button>':''}${isAdmin()?'<button class="chip" data-act="pnew">＋ Músico</button><button class="chip" data-act="ilist">🎸 Instrumentos</button>':''}</div>`;
 if(isAdmin()&&S.cantos.filter(c=>c.num).length<138)h+=`<div class="card"><b>Repertorio del ministerio (138 cantos)</b><p class="note">Carga las 85 alabanzas y 53 adoraciones con su tono. Los que ya existan no se duplican.</p><button class="b main" data-act="importar">Cargar repertorio</button></div>`;
 if(!S.cantos.length)return h+`<div class="empty">Todavía no hay cantos.${hasAcct()?'<br><br><button class="b main" data-act="cnew">＋ Agregar canto</button>':''}</div>`;
 if(!cs.length)return h+`<div class="empty">${S.q.trim()?`No encontré «${esc(S.q.trim())}».`:'Ningún canto con ese filtro.'}${hasAcct()?`<br><br><button class="b main" data-act="cnew" data-t="${esc(S.q.trim())}">＋ Agregar${S.q.trim()?` «${esc(S.q.trim())}»`:''} como canto nuevo</button>`:''}</div>`;
 const anyMark=P.some(canMark);
 if(anyMark)h+=`<p class="note tip">${isLider()?'Toca un cuadro':'Toca tu columna'}: <b style="color:#2e7d32">✓</b>100 → <b>80</b> → <b style="color:#b7791f">½</b> → <b style="color:#c2311f">✗</b> → vacío</p>`;
 let lastG='';
 if(!P.length)h+='<p class="tmsg">Todavía no hay músicos con instrumento. Toca <b>＋ Músico</b> para darlos de alta; cada uno sale en su propia columna.</p>';
 if(S.vista)h+=vistaPanel(PA);
 if(PA.length&&!P.length)h+='<p class="tmsg">Escondiste todas las columnas. Toca 👁 Vista → Ver todas.</p>';
 h+=`<div class="mtx-wrap"><table class="mtx sz-${VP.sz}${VP.notono?' notono':''}"><thead><tr>${S.selMode?'<th></th>':''}<th class="ct">Canto</th><th class="pc">%</th>${P.map(x=>`<th class="ih${S.me.pid&&x.u.id==S.me.pid?' mine':''}">${isAdmin()?`<button class="ihb" data-act="pedit" data-id="${x.u.id}" aria-label="Editar ${esc(x.u.nombre)}">`:'<span class="ihb">'}${ICO[x.i]||'🎵'}<b>${esc(x.u.nombre.split(' ')[0])}</b><small>${esc(INSTS[x.i])}</small>${isAdmin()?'<i>✏️</i></button>':'</span>'}</th>`).join('')}${isAdmin()?'<th class="ih"><button class="ihb add" data-act="pnew">＋<b>Músico</b></button></th>':''}</tr></thead><tbody>`;
 for(const c of cs){
  if(S.ro=='lista'){const g=(c.tipo=='adoracion'?'Adoraciones':'Alabanzas'+(c.grupo?' · '+c.grupo:''));if(g!=lastG){lastG=g;h+=`<tr class="grp"><td colspan="${P.length+2+(S.selMode?1:0)+(isAdmin()?1:0)}">${esc(g)}</td></tr>`}}
  const v=pc.get(c.id),si=S.sel.indexOf(c.id);
  h+=`<tr${inL.has(c.id)?' class="inl"':''}>${S.selMode?`<td><button class="selb${si>=0?' on':''}" data-act="sel" data-id="${c.id}" aria-label="Escoger ${esc(c.titulo)}">${si>=0?si+1:''}</button></td>`:''}
  <td class="ct"><button class="cname" data-act="canto" data-id="${c.id}">${c.num?`<span class="cn">${c.num}</span>`:''}<b>${esc(c.titulo)}</b>${c.letra?'<span class="hasl">📖</span>':''}<small>${[c.tono,c.autor].filter(Boolean).map(esc).join(' · ')}</small></button></td>
  <td class="pc"><span class="mp" style="--c:${pctC(v)}">${v==null?'—':v+'%'}</span></td>
  ${P.map(x=>{const m=mkP(c,x),col=m.v==null?'':pctC(m.v);return`<td${S.me.pid&&x.u.id==S.me.pid?' class="mine"':''}><button class="mc${m.m?' m':''}" ${canMark(x)?`data-act="mk" data-id="${c.id}" data-k="${x.k}"`:'disabled'} style="${col?`--c:${col}`:''}" aria-label="${esc(x.u.nombre+' '+INSTS[x.i]+': '+(m.v==null?'sin marcar':m.v+'%'))}">${sym(m)}</button></td>`}).join('')}${isAdmin()?'<td></td>':''}</tr>`}
 h+='</tbody></table></div>';
 if(S.selMode&&S.sel.length)h+=`<div class="selbar"><span><b>${S.sel.length}</b> canto${S.sel.length>1?'s':''} escogido${S.sel.length>1?'s':''}</span><button class="b sm" data-act="selclr">Limpiar</button><button class="b main" data-act="sellist">Crear lista →</button></div>`;
 return h}

// Matriz sección × instrumento: % y quién está fallando
function instGrid(c,ppl){
 const secs=secsOf(c),ord=Object.keys(INSTS);
 const P=[];ppl.forEach(u=>(u.insts||[]).filter(i=>INSTS[i]).forEach(i=>P.push({u,i})));P.sort((a,b)=>ord.indexOf(a.i)-ord.indexOf(b.i)||a.u.nombre.localeCompare(b.u.nombre,'es'));
 if(!P.length)return'<p class="note">Asigna instrumentos a las personas (en Personas) para ver el avance de cada músico.</p>';
 const sv=(x,s)=>okSec(x.u.id,c.id,s)??yoSec(x.u.id,c.id,s)??markOf(x.u.id,c.id,x.i);
 const er=(x,s)=>openErrs(e=>e.canto==c.id&&(!s||e.seccion==s)&&(e.pid==x.u.id||(!e.pid&&e.inst==x.i)));
 const cell=(x,s)=>{const v=sv(x,s),e=er(x,s);return`<td class="gc" style="--c:${pctC(v)}"><b>${v==null?'—':v+'%'}</b>${e.length?`<small class="ew">⚠ ${e.length}</small>`:''}</td>`};
 return`<div class="tscroll"><table class="grid"><thead><tr><th>Sección</th>${P.map(x=>`<th>${ICO[x.i]||'🎵'}<br>${esc(x.u.nombre.split(' ')[0])}<br><small>${esc(INSTS[x.i])}</small></th>`).join('')}</tr></thead><tbody>
 ${secs.map(s=>`<tr><th>${esc(s)}</th>${P.map(x=>cell(x,s)).join('')}</tr>`).join('')}
 <tr class="tot"><th>Total</th>${P.map(x=>{const v=markOf(x.u.id,c.id,x.i)??effPct(x.u.id,c.id),e=er(x);return`<td class="gc" style="--c:${pctC(v)}"><b>${v==null?'—':v+'%'}</b>${e.length?`<small class="ew">⚠ ${e.length}</small>`:''}</td>`}).join('')}</tr></tbody></table></div>
 <p class="note">Cada músico en su columna. Rojo = abajo de 60% en esa parte. ⚠ = errores sin corregir.</p>`}

function vCanto(c){
 if(S.fs){const n=fsNav(c);return fsHTML(c,n)}
 const me=S.me,myI=myInsts();
 const l=nextList(),inL=!!(l&&(l.cantos||[]).includes(c.id)),ppl=inL?plays(l):active();
 const mv=myVal(c.id),E=estOf(mv),nAd=S.adornos.filter(a=>a.canto==c.id&&a.listo).length;
 if(S.evf&&S.evf.canto==c.id)S.ctab=S.evf.auto?'yo':'equipo';
 const T=[['letra','📖','Letra'],['adornos','🎧','Adornos'+(nAd?' ('+nAd+')':'')]];if(me.pid)T.push(['yo','✋','Cómo voy']);if(isStaff())T.push(['equipo','👥','Equipo']);
 if(!T.some(x=>x[0]==S.ctab))S.ctab='letra';
 let h=`<button class="b sm" data-act="back">← ${S.from=='hoy'?'Inicio':S.from=='eq'?'Equipo':S.from=='yo'?'Yo':'Cantos'}</button>
 <div class="card hero chero"><h2>${esc(c.titulo)}</h2><div class="cap">${[c.tono&&'Tono '+esc(c.tono),c.autor&&esc(c.autor),c.tipo=='adoracion'?'Adoración':'Alabanza'].filter(Boolean).join(' · ')}</div>
 <div class="pcts">${inL?'<span class="tag">⭐ Este domingo</span>':''}${me.pid?`<button class="est e-${E.k}" data-act="ctab" data-v="yo" aria-label="Cómo voy: ${E.t}"><span class="ee">${E.e}</span><span class="et">${E.t}</span></button>`:''}${isStaff()?`<span class="pill" style="background:color-mix(in srgb,${pctC(ready(c.id,ppl).avg)} 18%,transparent);color:${pctC(ready(c.id,ppl).avg)}">👥 Equipo ${ready(c.id,ppl).avg??'—'}%</span>`:''}</div>
 ${c.nota?`<p class="lnota">📣 ${esc(c.nota)}</p>`:''}${c.por&&!c.num?`<p class="note">Agregado por ${esc(c.por)}</p>`:''}
 ${c.ref||isStaff()?`<div class="hscroll acts">${c.ref?`<a class="chip lnk" href="${esc(c.ref)}" target="_blank" rel="noopener">▶ Escuchar</a>`:''}${isStaff()?`<button class="chip" data-act="lvthis" data-id="${c.id}">📺 Mostrar en vivo</button>`:''}${isLider()?`<button class="chip" data-act="cedit" data-id="${c.id}">✏️ Editar datos</button>`:''}</div>`:''}</div>
 <div class="ctabs" role="tablist">${T.map(([k,i,n])=>`<button role="tab" aria-selected="${S.ctab==k}" data-act="ctab" data-v="${k}"><span class="ti">${i}</span>${n}</button>`).join('')}</div>`;
 h+=({letra:()=>tabLetra(c),adornos:()=>tabAdornos(c,myI),yo:()=>tabYo(c),equipo:()=>tabEquipo(c,ppl)+evCard(c,ppl)}[S.ctab])();
 const LN=S.lnav&&S.listas.find(x=>x.id==S.lnav),ids=LN?(LN.cantos||[]).filter(id=>cById(id)):[],k=ids.indexOf(c.id);
 if(k>=0){const nx=ids[k+1]&&cById(ids[k+1]);h+=`<div class="lnav-sp"></div><div class="lnavb"><button class="b lnb" data-act="lgo" data-id="${ids[k-1]||''}"${k?'':' disabled'} aria-label="Canto anterior">◀</button><button class="lnav-t" data-act="lgo" data-id="${ids[k+1]||''}"${nx?'':' disabled'}><small>Canto ${k+1} de ${ids.length}</small><b>${nx?'Sigue: '+esc(nx.titulo):'Es el último 🙌'}</b></button><button class="b main lnb" data-act="lgo" data-id="${ids[k+1]||''}"${nx?'':' disabled'} aria-label="Siguiente canto">▶</button><button class="b lfsb" data-act="fsgo" aria-label="Pantalla completa">⛶</button></div>`}
 return h}
function tabLetra(c){return tabLetra0(c)+(pref('scon')==='1'?scaleWidget(c,{}):'')}
function tabLetra0(c){const has=!!(c.letra&&c.letra.trim()),bs=brassOf(c),seg=lmodeSeg(c,bs,false);
 if(seg&&lmode()=='part')return seg+partHTML(c,bs,false);
 if(!has)return seg+noPart(bs)+`<div class="empty"><p><b>Este canto todavía no tiene letra.</b></p>${canAddLetra(c)?`<p>Pégala como la tengas: con los acordes arriba de cada renglón (como viene en internet o WhatsApp) o entre corchetes.</p><button class="b main" data-act="ledl" data-id="${c.id}">＋ Agregar letra y acordes</button>`:'<p>Cuando alguien del equipo la agregue, aquí la verás con los acordes.</p>'}</div>`;
 return seg+noPart(bs)+letraCtl(c,true)+letraHTML(c,false)+`<p class="note" style="margin-top:14px">${c.letraPor?'Letra capturada por '+esc(c.letraPor)+'. ':''}${canLetra()?'':'¿Ves un error? Avísale a tu encargado o al líder.'}</p>`+(canLetra()?`<p><button class="b" data-act="ledl" data-id="${c.id}">✏️ Corregir letra</button></p>`:'')}
function tabAdornos(c,myI){
 const withA=new Set(S.adornos.filter(a=>a.canto==c.id).map(a=>a.inst)),allI0=Object.keys(INSTS),rel=allI0.filter(i=>myI.includes(i)||withA.has(i)||canAdorno(i)),allI=rel.length?rel:allI0;
 if(!S.vinst||!allI.includes(S.vinst))S.vinst=myI.find(i=>allI.includes(i))||[...withA][0]||allI[0];
 const vi=S.vinst,secs=secsOf(c),ad=S.adornos.filter(a=>a.canto==c.id&&a.inst==vi).sort((a,b)=>secs.indexOf(a.seccion)-secs.indexOf(b.seccion)||(a.titulo||'').localeCompare(b.titulo||''));
 let h=`<p class="note">Escucha el adorno, ponlo más lento y repítelo hasta que te salga.</p><div class="hscroll">${allI.map(i=>`<button class="chip${i==vi?' on':''}" data-act="vinst" data-v="${i}">${ICO[i]||'🎵'} ${esc(INSTS[i])}${withA.has(i)?'':' <small>(0)</small>'}</button>`).join('')}</div>`;
 h+=ad.length?ad.map(a=>adCard(a)).join(''):`<div class="empty">Todavía no hay adornos de ${esc(INSTS[vi])} para este canto.${canAdorno(vi)?'':' Cuando el encargado los grabe, aparecen aquí.'}</div>`;
 if(canAdorno(vi))h+=`<button class="b main" data-act="anew" data-i="${vi}" style="margin-top:8px">🎙 Grabar o subir adorno de ${esc(INSTS[vi])}</button>`;
 return h}
function tabEquipo(c,ppl){const secs=secsOf(c);
 let h=`<div class="card"><h3>Cómo va cada músico</h3>${instGrid(c,ppl)}</div>`;
 const att=ppl.map(u=>[u,effPct(u.id,c.id),openErrs(e=>e.canto==c.id&&e.pid==u.id)]).filter(([,v,er])=>(v??0)<85||er.length).sort((a,b)=>(a[1]??-1)-(b[1]??-1));
 h+=`<div class="card"><h3>Ponerle atención a</h3>${att.length?att.map(([u,v,er])=>{const ws=secs.map(s=>[s,okSec(u.id,c.id,s)??yoSec(u.id,c.id,s)??0]).filter(x=>x[1]<60).map(x=>x[0]);
  return`<div class="erow"><div><b>${esc(u.nombre)}</b> <small>${(u.insts||[]).map(i=>ICO[i]||'').join(' ')}</small><br><small>${v==null?'No ha marcado su avance':ws.length?'Flojo en: '+ws.map(esc).join(', '):'Le falta pulir'}${er.length?` · <span style="color:#c2311f">${er.length} error${er.length>1?'es':''}: ${er.map(e=>esc(e.seccion+' ('+e.tipo+')')).join(', ')}</span>`:''}</small></div><span class="pill" style="background:color-mix(in srgb,${pctC(v)} 18%,transparent);color:${pctC(v)}">${v??'—'}%</span></div>`}).join(''):'<p class="note">Todos arriba de 85% y sin errores pendientes. 🙌</p>'}</div>`;
 const oe=openErrs(e=>e.canto==c.id);
 h+=`<div class="card"><h3>Errores sin corregir (${oe.length})</h3>${oe.length?oe.map(errRow).join(''):'<p class="note">Nada pendiente en este canto.</p>'}</div>`;
 h+=`<details class="card"><summary><b>Detalle por persona y sección</b></summary><div class="tscroll"><table class="mx"><thead><tr><th>Músico</th>${secs.map(s=>`<th>${esc(s)}</th>`).join('')}<th>Total</th></tr></thead><tbody>${ppl.map(u=>`<tr><td>${esc(u.nombre)}<br><small>${(u.insts||[]).map(i=>ICO[i]||'').join(' ')}</small></td>${secs.map(s=>{const o=okSec(u.id,c.id,s),y=yoSec(u.id,c.id,s),v=o??y;return`<td class="cell" style="--c:${pctC(v)}">${v==null?'—':v}${o!=null?'<sup>✓</sup>':''}</td>`}).join('')}<td class="cell tot" style="--c:${pctC(effPct(u.id,c.id))}">${effPct(u.id,c.id)??'—'}</td></tr>`).join('')}</tbody></table></div><p class="note">✓ = confirmado en el ensayo. Sin ✓ = lo que marcó el músico.</p></details>`;
 return h}
function tabYo(c){const me=S.me,mv=myVal(c.id),E=estOf(mv),secs=secsOf(c),ok=okPct(me.pid,c.id);
 const hard=secs.filter(x=>{const v=yoSec(me.pid,c.id,x);return v!=null&&v<60});
 return`<div class="card"><h3>¿Cómo vas con este canto?</h3><div class="pk4 pkbig">${EST.map(x=>`<button class="pkb e-${x.k}${mv!=null&&E.v===x.v?' on':''}" data-act="setme" data-id="${c.id}" data-v="${x.v}"><span class="ee">${x.e}</span>${x.t}</button>`).join('')}</div>
 ${ok!=null?`<p class="note">En el ensayo te vieron: <b>${estOf(ok).e} ${estOf(ok).t}</b></p>`:''}</div>
 <div class="card"><h3>¿Qué parte se te dificulta? <small class="note">(opcional)</small></h3><p class="note">Tócala para que tu encargado sepa dónde ayudarte.</p><div class="chips">${secs.map(x=>`<button class="chip${hard.includes(x)?' on hard':''}" data-act="hard" data-s="${esc(x)}">${hard.includes(x)?'⚠️ ':''}${esc(x)}</button>`).join('')}</div></div>
 <details class="card" id="evcard"${S.evf&&S.evf.auto?' open':''}><summary><b>📝 Calificarme del 5 al 10</b> <small class="note">(opcional)</small></summary>${selfEv(c)}</details>`}
function selfEv(c){const me=S.me;if(S.evf&&S.evf.canto==c.id&&S.evf.auto)return evForm();
 const m=lastEv(me.pid,c.id,false),a=lastEv(me.pid,c.id,true);
 return`<p>Tú te pusiste: <b style="color:${calC(a&&a.prom)}">${a?f1(a.prom):'—'}</b> · Tu encargado: <b style="color:${calC(m&&m.prom)}">${m?f1(m.prom):'—'}</b></p>${m&&m.nota?`<p class="lnota">💬 ${esc(m.nota)}</p>`:''}<button class="b main" data-act="evself">✍️ Calificarme</button>`}

function adCard(a){const u=a.autorPid&&uById(a.autorPid),mine=canAdorno(a.inst);
 const n=S.me.pid&&S.av[S.me.pid]&&S.av[S.me.pid].esc&&S.av[S.me.pid].esc[a.id];
 return`<div class="card ad" id="ad-${a.id}"><div class="hrow"><div><span class="tag">${esc(a.seccion||'')}</span> <b>${esc(a.titulo||'Adorno')}</b><br><small class="note">${a.tipo=='video'?'🎥 Video':'🎙 Audio'}${a.dur?' · '+Math.round(a.dur)+' s':''}${u?' · '+esc(u.nombre):''}${n&&n.n?` · lo has escuchado ${n.n} ${n.n==1?'vez':'veces'}`:''}</small></div>
 ${mine?`<button class="b sm" data-act="adel" data-id="${a.id}" aria-label="Borrar adorno">🗑</button>`:''}</div>
 ${a.nota?`<p>${esc(a.nota)}</p>`:''}${a.link?`<p><a href="${esc(a.link)}" target="_blank" rel="noopener">Ver referencia</a></p>`:''}
 ${a.listo?`<div class="pl" data-aid="${a.id}"><button class="b main" data-act="load" data-id="${a.id}">▶ Practicar</button></div>`:'<p class="note">Subiendo…</p>'}</div>`}

function vCantoEdit(){const E=S.edit.d,songs=window.ALAB?ALAB.songs():[],isNew=!E.id;
 return`<div class="card"><h2>${isNew?'Agregar canto':'Editar canto'}</h2>
 ${isNew?'<p class="note">Lo ve todo el equipo al momento. Solo el nombre es obligatorio; lo demás lo puedes completar después.</p>':''}
 <label class="lab">Nombre del canto<input class="tin" id="ct" value="${esc(E.titulo||'')}" placeholder="Ej. Mesa"></label>
 <div class="row"><label class="lab" style="flex:1 1 130px">Tipo<select class="tin" id="cti"><option value="alabanza"${E.tipo!='adoracion'?' selected':''}>Alabanza</option><option value="adoracion"${E.tipo=='adoracion'?' selected':''}>Adoración</option></select></label>
 <label class="lab" style="flex:1 1 90px">Tono<input class="tin" id="cto" value="${esc(E.tono||'')}" placeholder="Ej. Am"></label></div>
 <label class="lab">Autor / versión<input class="tin" id="cau" value="${esc(E.autor||'')}" placeholder="Ej. Jorge Jaenz"></label>
 ${isNew?`<label class="lab">Letra y acordes (opcional)<textarea class="tin mono" id="cle" rows="8" spellcheck="false" placeholder="Pégala como la tengas: acordes arriba de cada renglón o entre corchetes">${esc(E.letra||'')}</textarea></label>`:''}
 <details${isNew?'':' open'}><summary class="lab">Más datos (tempo, partes, liga, partitura de metales)</summary>
 <div class="row"><label class="lab" style="flex:1">Tempo (♩)<input class="tin" id="cbp" type="number" min="30" max="240" value="${esc(E.bpm||'')}"></label><label class="lab" style="flex:1">Compás<input class="tin" id="ccp" value="${esc(E.compas||'')}" placeholder="4/4"></label></div>
 <label class="lab">Partes del canto (separadas por coma, en orden)<input class="tin" id="cse" value="${esc((E.secciones||SECS0).join(', '))}"></label>
 <label class="lab">Liga del original (YouTube)<input class="tin" id="crf" value="${esc(E.ref||'')}" placeholder="https://youtu.be/…"></label>
 <label class="lab">Partitura de metales en la app<select id="cno" class="tin"><option value="">— ninguna —</option>${songs.map(x=>`<option${x.t==E.notas?' selected':''}>${esc(x.t)}</option>`).join('')}</select></label>
 <label class="lab">Indicaciones para todos<textarea class="tin" id="cnt" rows="2">${esc(E.nota||'')}</textarea></label></details>
 <div class="row stickyb"><button class="b main" data-act="csave">${isNew?'Agregar canto':'Guardar'}</button><button class="b" data-act="cancel">Cancelar</button>${E.id&&isAdmin()?'<button class="b" data-act="cdel">Borrar canto</button>':''}</div></div>`}

function vAdornoNew(){const E=S.edit.d,c=cById(E.canto);
 return`<div class="card"><h2>Nuevo adorno · ${ICO[E.inst]} ${INSTS[E.inst]}</h2><p class="note">${esc(c?c.titulo:'')}</p>
 <label class="lab">Sección<select id="asec" class="tin">${secsOf(c).map(s=>`<option${s==E.seccion?' selected':''}>${esc(s)}</option>`).join('')}</select></label>
 <label class="lab">Nombre del adorno<input class="tin" id="atit" value="${esc(E.titulo||'')}" placeholder="Ej. Redoble de entrada al coro"></label>
 <label class="lab">Cómo tocarlo (opcional)<textarea class="tin" id="anot" rows="2" placeholder="Ej. Entra en el tiempo 4, staccato">${esc(E.nota||'')}</textarea></label>
 <div id="recbox">${E.blob?`<p><b>Listo para guardar:</b> ${E.tipo=='video'?'video':'audio'} de ${Math.round(E.dur||0)} s (${(E.blob.size/1048576).toFixed(1)} MB)</p><div id="recprev"></div><div class="row"><button class="b main" data-act="asave">Guardar adorno</button><button class="b" data-act="aredo">Volver a grabar</button></div>`
  :`<div class="row"><button class="b main" data-act="rec" data-v="audio">🎙 Grabar audio</button><button class="b main" data-act="rec" data-v="video">🎥 Grabar video</button><label class="b" style="display:inline-flex;align-items:center;cursor:pointer">📁 Subir archivo<input type="file" id="afile" accept="audio/*,video/*" hidden></label></div><p class="note">Graba solo el pedazo del adorno (hasta ${MAXV} s de video o ${MAXA/60} min de audio). Archivos de hasta ${MAXMB} MB.</p>`}</div>
 <p id="aprog" class="note" role="status"></p>
 <button class="b" data-act="cancel">Cancelar</button></div>`}


// ---------- Evaluaciones (como boleta de la escuela) ----------
const CRIT=[['tiempo','Tiempo y ritmo'],['notas','Notas / acordes'],['adornos','Adornos y arreglos'],['memoria','Se la sabe sin ver'],['entradas','Entradas y cortes']];
const CAL=[5,6,7,8,9,10];
const calC=v=>v==null?'var(--mute)':v>=9?'#2e7d32':v>=7?'#b7791f':'#c2311f';
const f1=v=>v==null?'—':(Math.round(v*10)/10).toFixed(1);
const avgF=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
function evs(f){return Object.values(S.ev||{}).filter(f||(()=>true)).sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')||(b.tsn||0)-(a.tsn||0))}
function lastEv(pid,cid,auto){return evs(e=>e.pid==pid&&e.canto==cid&&!!e.auto==auto)[0]||null}
function evForm(){const F=S.evf;if(!F)return'';const u=uById(F.pid);
 return`<div class="evf"><h3>${F.auto?'Mi autoevaluación':'Evaluar a '+esc(u?u.nombre:'')}</h3><p class="note">Califica del 5 al 10, como en la escuela.</p>
 ${CRIT.map(([k,n])=>`<div class="srow"><b class="sn">${n}</b><div class="lv cal">${CAL.map(v=>`<button class="lvb${F.c[k]===v?' on':''}" data-act="evc" data-k="${k}" data-v="${v}">${v}</button>`).join('')}</div></div>`).join('')}
 <label class="lab">Comentario (opcional)<textarea class="tin" id="evn" rows="2" placeholder="${F.auto?'¿Qué se te dificulta?':'Qué hizo bien y qué debe practicar'}">${esc(F.nota||'')}</textarea></label>
 <div class="row"><button class="b main" data-act="evsave">Guardar calificación</button><button class="b" data-act="evx">Cancelar</button></div></div>`}
function evCard(c,ppl){const me=S.me;let h=`<div class="card" id="evcard"><h3>📝 Calificar (5 a 10)</h3>`;
 if(S.evf&&S.evf.canto==c.id&&!S.evf.auto)return h+evForm()+'</div>';
 const rows=ppl;
 if(rows.length)h+=`<div class="tscroll"><table class="mx left"><thead><tr><th>Músico</th><th>Encargado</th><th>Él mismo</th><th></th></tr></thead><tbody>${rows.map(u=>{const m=lastEv(u.id,c.id,false),a=lastEv(u.id,c.id,true);
  return`<tr><td>${esc(u.nombre)}</td><td><b style="color:${calC(m&&m.prom)}">${m?f1(m.prom):'—'}</b>${m?`<br><small>${esc(fCorta(m.fecha))}</small>`:''}</td><td><b style="color:${calC(a&&a.prom)}">${a?f1(a.prom):'—'}</b></td><td>${isStaff()?`<button class="b sm" data-act="evnew" data-p="${u.id}">Evaluar</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`;
 const coms=evs(e=>e.canto==c.id&&e.nota&&(isStaff()||e.pid==me.pid)).slice(0,5);
 if(coms.length)h+=`<details><summary class="lab">Comentarios</summary>${coms.map(e=>`<p><b>${esc(uById(e.pid)?.nombre||'')}</b> ${e.auto?'(él mismo)':'· '+esc(e.por||'')} · ${esc(fCorta(e.fecha))}: ${esc(e.nota)}</p>`).join('')}</details>`;
 return h+'</div>'}
function boleta(pid){const u=uById(pid);if(!u)return'<p class="note">No encontré a esa persona.</p>';
 const E=evs(e=>e.pid==pid),M=E.filter(e=>!e.auto),A=E.filter(e=>e.auto);
 const pm=avgF(M.map(e=>e.prom)),pa=avgF(A.map(e=>e.prom));
 const crit=k=>avgF(M.map(e=>e.c&&e.c[k]).filter(v=>v!=null)),critA=k=>avgF(A.map(e=>e.c&&e.c[k]).filter(v=>v!=null));
 const cids=[...new Set(E.map(e=>e.canto))];
 let h=`${isStaff()&&S.tab=='eq'?'<button class="b sm" data-act="bolx">← Calificaciones</button>':''}<div class="card hero"><div class="hrow"><div><small>Calificaciones</small><h2>${esc(u.nombre)}</h2><div class="cap">${(u.insts||[]).map(i=>ICO[i]+' '+INSTS[i]).join(' · ')}</div></div>
  <div class="big" style="background:${calC(pm)};color:#fff"><b>${f1(pm)}</b><small style="color:#fff">promedio</small></div></div>
  <p class="note">Calificación del encargado: <b>${f1(pm)}</b> (${M.length} evaluaciones) · Su autoevaluación: <b>${f1(pa)}</b>${pm!=null&&pa!=null?` · ${pa-pm>0.5?'se califica más alto de lo que se ve':pm-pa>0.5?'se califica más bajo; dale confianza':'se califica parecido al encargado'}`:''}</p></div>`;
 if(!E.length)return h+'<p class="note">Todavía no tiene calificaciones.</p>';
 h+=`<div class="card"><h3>Por materia</h3>${CRIT.map(([k,n])=>{const v=crit(k),va=critA(k);return`<div class="hb"><span>${n}</span><i style="width:${v==null?0:(v-4)/6*100}%;background:${calC(v)}"></i><b style="color:${calC(v)}">${f1(v)}</b></div>${va!=null?`<small class="note" style="display:block;margin:-4px 0 6px">él mismo: ${f1(va)}</small>`:''}`}).join('')}</div>`;
 h+=`<div class="card"><h3>Por canto</h3><div class="tscroll"><table class="mx left"><thead><tr><th>Canto</th><th>Encargado</th><th>Él mismo</th></tr></thead><tbody>${cids.map(cid=>{const m=lastEv(pid,cid,false),a=lastEv(pid,cid,true);return`<tr><td><button class="cname" data-act="canto" data-id="${cid}" style="padding:0"><b>${esc(cById(cid)?.titulo||'(borrado)')}</b></button></td><td><b style="color:${calC(m&&m.prom)}">${m?f1(m.prom):'—'}</b></td><td><b style="color:${calC(a&&a.prom)}">${a?f1(a.prom):'—'}</b></td></tr>`}).join('')}</tbody></table></div></div>`;
 const coms=E.filter(e=>e.nota).slice(0,8);
 if(coms.length)h+=`<div class="card"><h3>Comentarios</h3>${coms.map(e=>`<p><small>${esc(fCorta(e.fecha))} · ${esc(cById(e.canto)?.titulo||'')} · ${e.auto?'él mismo':esc(e.por||'')}</small><br>${esc(e.nota)}</p>`).join('')}</div>`;
 return h}
function vBoletas(){if(S.bol)return boleta(S.bol);
 if(!isStaff())return S.me.pid?boleta(S.me.pid):'<p class="note">Solo los músicos con cuenta tienen boleta.</p>';
 const rows=active().map(u=>{const M=evs(e=>e.pid==u.id&&!e.auto),A=evs(e=>e.pid==u.id&&e.auto);return[u,avgF(M.map(e=>e.prom)),avgF(A.map(e=>e.prom)),M.length]}).sort((a,b)=>(a[1]??11)-(b[1]??11));
 return`<div class="card"><h3>Boletas del equipo</h3><p class="note">Del más bajo al más alto: a quién apoyar primero.</p>${rows.map(([u,m,a,n])=>`<button class="crow" data-act="bol" data-id="${u.id}"><span class="ct"><b>${esc(u.nombre)}</b><small>${(u.insts||[]).map(i=>ICO[i]).join(' ')} · ${n} evaluaciones · él mismo: ${f1(a)}</small></span><span class="pill" style="background:color-mix(in srgb,${calC(m)} 18%,transparent);color:${calC(m)};font-size:18px">${f1(m)}</span></button>`).join('')}</div>`}

// ---------- Yo ----------
function vPerfil(){const me=S.me,u=me.pid&&uById(me.pid);
 if(!u)return`<button class="b sm" data-act="yoback">← Yo</button><div class="card"><h2>Mi perfil</h2><p>Entraste como <b>Administrador</b> con tu Gmail.</p><p class="note">Para tener tu nombre, tu columna y tus calificaciones, ve a Personas y toca <b>Soy yo</b> junto a tu nombre.</p><button class="b main" data-act="tab" data-v="personas">Ir a Personas</button></div>`;
 const P=S.pf||(S.pf={nombre:u.nombre,insts:(u.insts||[]).slice()});
 return`<button class="b sm" data-act="yoback">← Yo</button><div class="card"><h2>Mi nombre e instrumentos</h2>
 <label class="lab">Mi nombre (como quieres que te vean)<input class="tin" id="pfn" value="${esc(P.nombre)}"></label>
 <div class="lab">Instrumentos que toco <small class="note">(toca para marcar)</small></div><div class="chips">${Object.keys(INSTS).map(i=>`<button class="chip${P.insts.includes(i)?' on':''}" data-act="pfi" data-v="${i}">${ICO[i]||'🎵'} ${esc(INSTS[i])}</button>`).join('')}</div>
 <p class="note">Tu usuario para entrar es <b>${esc(u.usuario)}</b>.</p>
 <div class="row"><button class="b main" data-act="pfsave">Guardar</button><button class="b" data-act="yoback">Cancelar</button></div></div>`}
function vYo(){const me=S.me;
 if(S.yoEdit)return vPerfil();
 if(S.yoAj)return vAjYo();
 if(S.yoBol)return`<button class="b sm" data-act="yoback">← Yo</button>`+(me.pid?boleta(me.pid):'<p class="note">Todavía no tienes calificaciones.</p>');
 const u=me.pid&&uById(me.pid);
 let h=`<div class="card yo"><div class="yo-h"><span class="yo-av">${esc((me.nombre||'?').trim()[0]||'?')}</span><div><h2>${esc(me.nombre||'')}</h2><small>${esc(ROLES[me.rol]||'')}${u&&u.insts&&u.insts.length?' · '+u.insts.filter(i=>INSTS[i]).map(i=>(ICO[i]||'')+' '+esc(INSTS[i])).join(', '):''}</small></div></div></div>`;
 if(me.pid&&S.cantos.length){const tot=S.cantos.length,ok=S.cantos.filter(c=>(myVal(c.id)??0)>=80).length;
  h+=`<div class="card"><h3>Mi repertorio</h3><div class="prog"><div class="prog-t"><b>Me sé ${ok} de ${tot} cantos</b></div><div class="prog-b"><i style="width:${Math.round(ok/tot*100)}%"></i></div></div><button class="b" data-act="yofalta">😟 Ver los que me faltan</button></div>`}
 const it=(a,ico,t,sub,extra)=>`<button class="yob" data-act="${a}"${extra||''}><span class="yi">${ico}</span><span class="yt"><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span><span class="ya">›</span></button>`;
 h+='<div class="card yol">';
 if(me.pid)h+=it('yoedit','✏️','Mi nombre e instrumentos','')+it('mypw','🔑','Cambiar mi contraseña','')+it('yobol','📝','Mis calificaciones','Lo que te puso tu encargado');
 h+=it('yoaj','⚙️','Ajustes y temas','Nombre, tema oscuro, colores, tamaño');
 h+=it('gomet','🎺','Notas y digitación de metales','Sax, trompeta y trombón');
 h+=it('tutoshow','❓','¿Cómo se usa la app?','Ver otra vez la guía');
 if(isAdmin())h+=it('tab','👥','Personas','Dar de alta y cambiar roles',' data-v="personas"')+it('tab','🛠️','Ajustes del ministerio','Contraseña, quién arma listas, instrumentos',' data-v="ajustes"');
 h+=it('salir','🚪','Salir','')+'</div>';
 if(!me.pid&&me.google)h+=`<p class="note">Entraste con tu Gmail de administrador. Para tener tu columna y tus calificaciones, ve a Personas y toca “Soy yo”.</p>`;
 return h}

// ---------- Letra y acordes + En vivo ----------
const NOTES_S=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],NOTES_F=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const NI={C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11,Cb:11,'E#':5,Fb:4,'B#':0};
const LAT={C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'};
const latin=ch=>ch.replace(/([A-G])([#b]?)/g,(m,n,a)=>LAT[n]+a);
const fmtCh=(ch,tr,fl)=>{const x=trCh(ch,tr||0,fl);return S.lat?latin(x):x};
function trCh(ch,n,fl){if(!n)return ch;const F=fl==null?n<0:fl;return ch.replace(/([A-G](?:#|b)?)/g,m=>{const i=NI[m];if(i==null)return m;const j=((i+n)%12+12)%12;return(F?NOTES_F:NOTES_S)[j]})}
// Al transportar, escribir con bemoles o sostenidos según el tono al que llegas (Am +1 = Bbm, no A#m)
const FLATK=new Set(['F','Bb','Eb','Ab','Db','Gb','Dm','Gm','Cm','Fm','Bbm','Ebm']);
function useFlat(c,tr){if(!tr)return null;const k=keys(c).ini,m=/^([A-G][#b]?)(m?)/.exec(k||'');if(!m||NI[m[1]]==null)return tr<0;const j=((NI[m[1]]+tr)%12+12)%12;return FLATK.has(NOTES_F[j]+m[2])}
const SECRE=/^\s*(#\s*.+|\{\s*(c|comment)\s*:\s*.+\}|\[?\s*(intro|estrofa|verso|pre-?coro|coro|puente|final|interludio|instrumental|outro|vamp|tag)\b[^\]]*\]?\s*:?)\s*$/i;
// Acordes arriba del renglón → entre corchetes (para pegar como viene en internet o WhatsApp)
const CHT=/^\(?[A-G](?:#|b)?(?:maj|min|m|M|dim|aug|sus|add|º|°|\+)?\d*(?:(?:sus|add|maj|b|#|\+|-)\d+)*(?:\/[A-G](?:#|b)?)?\)?$/;
function isChordLine(l){const t=String(l||'').replace(/[|]/g,' ').trim().split(/\s+/).filter(x=>x&&!/^(-+|x\d+|\(?x\d+\)?|\.+)$/i.test(x));return t.length>0&&t.every(x=>CHT.test(x))}
function mergeCh(ch,ly){const pos=[];const re=/\S+/g;let m;while((m=re.exec(ch)))pos.push([m.index,m[0].replace(/^\(|\)$/g,'')]);
 let s=ly;const last=pos[pos.length-1][0];if(s.length<last)s=s.padEnd(last,' ');
 for(let k=pos.length-1;k>=0;k--){const [p,c]=pos[k];s=s.slice(0,p)+'['+c+']'+s.slice(p)}return s.replace(/\s+$/,'')}
function aCorchetes(t){const L=String(t||'').replace(/\r/g,'').replace(/\t/g,'    ').split('\n'),out=[];
 for(let i=0;i<L.length;i++){const a=L[i];
  if(isChordLine(a)&&!/\[[^\]]+\]/.test(a)){const b=L[i+1];
   if(b!=null&&b.trim()&&!isChordLine(b)&&!SECRE.test(b)&&!/\[[^\]]+\]/.test(b)){out.push(mergeCh(a,b));i++;continue}
   out.push(a.trim().split(/\s+/).map(x=>'['+x.replace(/^\(|\)$/g,'')+']').join(' '));continue}
  out.push(a)}
 return out.join('\n')}
function parseLetra(t){const blocks=[];let cur=null;
 for(const raw of String(t||'').replace(/\r/g,'').split('\n')){const line=raw.replace(/\s+$/,'');
  if(!line.trim()){if(cur&&cur.lines.length){blocks.push(cur);cur=null}continue}
  if(SECRE.test(line)&&!/\[[A-G][^\]]*\][^\s]/.test(line)){if(cur&&cur.lines.length)blocks.push(cur);cur={t:line.replace(/^\s*#\s*|\{\s*(c|comment)\s*:\s*|\}\s*$|^\s*\[|\]\s*:?\s*$|:\s*$/gi,'').trim(),lines:[]};continue}
  if(!cur)cur={t:'',lines:[]};cur.lines.push(line)}
 if(cur&&cur.lines.length)blocks.push(cur);return blocks}
function lineHTML(line,tr,noCh,fl){const segs=[];const re=/\[([^\]]+)\]/g;let last=0,m,pend=null;
 while((m=re.exec(line))){const txt=line.slice(last,m.index);if(pend!==null||txt)segs.push({ch:pend,tx:txt});pend=m[1];last=re.lastIndex}
 segs.push({ch:pend,tx:line.slice(last)});
 if(noCh)return`<div class="ll">${esc(segs.map(x=>x.tx).join(''))||'&nbsp;'}</div>`;
 if(!segs.some(x=>x.ch))return`<div class="ll">${esc(line)}</div>`;
 return`<div class="ll wc">${segs.map(x=>`<span class="sg"><b class="chd">${x.ch?esc(fmtCh(x.ch,tr,fl)):'&nbsp;'}</b><span>${esc(x.tx).replace(/ /g,'&nbsp;')||'&nbsp;'}</span></span>`).join('')}</div>`}
function letraHTML(c,live){const bl=parseLetra(c.letra);if(!bl.length)return'';const tr=S.ltr[c.id]||0,fl=useFlat(c,tr),cur=live&&S.live&&S.live.canto==c.id?S.live.sec:-1;
 return`<div class="lyr" style="font-size:${S.lfs||18}px">${bl.map((b,k)=>`<div class="lb2${k===cur?' cur':''}" id="lb-${k}"${live&&isStaff()&&S.liveOn?` data-act="lsec" data-k="${k}"`:''}>${b.t?`<div class="lt">${esc(b.t)}</div>`:''}${b.lines.map(l=>lineHTML(l,tr,S.noCh,fl)).join('')}</div>`).join('')}</div>`}
function letraCtl(c,auto){const tr=S.ltr[c.id]||0;const base=keys(c).ini;
 return`<div class="hscroll lbar">${fsBtn}<button class="chip${pref('scon')==='1'?' on':''}" data-act="scon" data-v="${pref('scon')==='1'?'0':'1'}">🎡 Escala</button><button class="chip" data-act="lfs" data-v="-2" aria-label="Letra más chica">A−</button><button class="chip" data-act="lfs" data-v="2" aria-label="Letra más grande">A+</button><button class="chip${S.noCh?' on':''}" data-act="noch">${S.noCh?'🎤 Solo letra':'🎸 Con acordes'}</button>${auto?`<button class="chip${S.as?' on':''}" data-act="autos">⏬ ${['Bajar sola','Lento','Medio','Rápido'][S.as||0]}</button>`:''}<button class="chip${S.lmore?' on':''}" data-act="lmore">⚙️ Más</button></div>
 ${S.lmore?`<div class="lctl"><span class="grp"><span class="note">Cambiar tono</span><button class="b sm" data-act="ltr" data-v="-1" aria-label="Bajar medio tono">−</button><b>${tr?(tr>0?'+':'')+tr:'0'}${base?` <small>${esc(fmtCh(base,tr,useFlat(c,tr)))}</small>`:''}</b><button class="b sm" data-act="ltr" data-v="1" aria-label="Subir medio tono">+</button></span><button class="chip${S.lat?' on':''}" data-act="lat">${S.lat?'Acordes: Do Re Mi':'Acordes: C D E'}</button></div>`:''}`}
function vLetraEdit(){const E=S.edit.d,c=cById(E.id);
 return`<div class="card"><h2>Letra · ${esc(c?c.titulo:'')}</h2>
 <p class="note">Pégala como la tengas: con los acordes <b>arriba</b> de cada renglón (como viene en internet o WhatsApp) o <b>entre corchetes</b> antes de la sílaba: <code>[Am]Mesa servida [G]para mí</code>. Deja una línea en blanco entre partes y ponles nombre con los botones.</p>
 <div class="hscroll">${['Intro','Estrofa','Pre-coro','Coro','Puente','Final'].map(x=>`<button class="chip" data-ins="${x}">＋ ${x}</button>`).join('')}</div>
 <textarea class="tin mono" id="lle" rows="14" spellcheck="false" placeholder="Coro:&#10;Am            G&#10;Mesa servida para mí">${esc(E.letra||'')}</textarea>
 <div class="row stickyb"><button class="b main" data-act="lesave">Guardar letra</button><button class="b" data-act="lecancel">Cancelar</button></div>
 <h3>Así se va a ver</h3><div id="lprev" class="lprev"></div></div>`}
// En vivo: el líder escoge canto y parte; a todos los conectados les cambia al momento
function lvResults(){const q=norm(S.lvq||'');if(!q)return'';const r=S.cantos.filter(c=>norm(c.titulo).includes(q)).sort((a,b)=>(a.orden??9999)-(b.orden??9999)).slice(0,10);
 return r.length?r.map(c=>`<button class="sgb" data-act="lvpick" data-id="${c.id}"><span class="plus">▶</span><span><b>${esc(c.titulo)}</b> <small>${esc(c.tono||'')}${c.letra?' · 📖 con letra':' · sin letra'}</small></span></button>`).join(''):'<p class="note">No encontré ese canto.</p>'}
function vVivo(){const L=S.live&&S.live.activo?S.live:null,dir=isStaff();
 if(!L){
  if(!dir)return`<div class="empty"><h2>📺 En vivo</h2><p>Ahorita no hay nada en vivo.</p><p>Cuando el líder empiece, aquí verás la letra con los acordes y la parte que se está tocando, al momento. Solo deja esta pantalla abierta.</p></div>`;
  const l=nextList();
  return`<div class="card"><h2>📺 Empezar en vivo</h2><p class="note">Todos los que abran <b>En vivo</b> verán el canto y la parte que tú escojas, al momento, en su celular.</p>
  ${l?`<button class="b main" data-act="lvstart" data-l="${l.id}">▶ Empezar con la lista del ${esc(fCorta(l.fecha))}</button>`:''}
  <label class="lab">${l?'O muestra cualquier canto':'Busca el canto que quieres mostrar'}<input class="tin" id="lvq" type="search" placeholder="🔍 Nombre del canto" value="${esc(S.lvq||'')}" autocomplete="off"></label>
  <div id="lvres">${lvResults()}</div></div>`}
 const l=S.listas.find(x=>x.id==L.lista),cs=l?(l.cantos||[]).map(cById).filter(Boolean):[],c=cById(L.canto),k=cs.findIndex(x=>x.id==L.canto),bl=c?parseLetra(c.letra):[];
 let h=`<div class="livebar"><span class="dot"></span><b>EN VIVO</b><span class="note">${esc((L.por||'').split(' ')[0])}</span>${dir?`<button class="b sm" data-act="lvctl">${S.liveOn?'👁 Solo ver':'🎛 Dirigir'}</button><button class="b sm" data-act="lvstop">Terminar</button>`:`<button class="b sm" data-act="follow">${S.nofollow?'📍 Volver a seguir':'✋ Dejar de seguir'}</button>`}</div>`;
 if(dir&&S.liveOn){
  if(cs.length)h+=`<div class="hscroll">${cs.map((x,i)=>`<button class="chip${x.id==L.canto?' on':''}" data-act="lvsong" data-id="${x.id}">${i+1}. ${esc(x.titulo)}</button>`).join('')}</div>`;
  h+=`<details${S.lvq?' open':''}><summary class="lab">🔍 Mostrar otro canto</summary><input class="tin" id="lvq" type="search" placeholder="Nombre del canto" value="${esc(S.lvq||'')}" autocomplete="off"><div id="lvres">${lvResults()}</div></details>`}
 if(!c)return h+'<p class="note">Escogiendo canto…</p>';
 const tr0=(S.ltr&&S.ltr[c.id])||0,kk=keyOf(c,'ini'),secCh=[...new Set(((bl[L.sec]||{}).lines||[]).join(' ').match(/\[[^\]]+\]/g)||[])].map(x=>{const p=parseCh(x.slice(1,-1));return p?((kk&&kk.fl)?NOTES_F:NOTES_S)[md(p.r+tr0)]+p.q:null}).filter(Boolean).filter((x,i,a)=>a.indexOf(x)==i);
 if(S.fs)return fsHTML(c,{ids:cs.map(x=>x.id),k,live:true,dir:dir&&S.liveOn,sec:secCh});
 h+=`<div class="card hero"><div class="hrow"><div>${k>=0?`<small>${k+1} de ${cs.length}</small>`:''}<h2>${esc(c.titulo)}</h2><div class="cap">${esc(c.tono||'')}</div></div>${k>=0&&cs[k+1]?`<small class="note" style="text-align:right">Sigue:<br><b>${esc(cs[k+1].titulo)}</b></small>`:''}</div></div>`;
 const bs=brassOf(c),seg=lmodeSeg(c,bs,true);
 if(seg&&lmode()=='part')h+=seg+partHTML(c,bs,true);
 else h+=seg+noPart(bs)+letraCtl(c,false)+(bl.length?letraHTML(c,true):`<div class="empty">Este canto todavía no tiene letra.${canAddLetra(c)?`<br><br><button class="b main" data-act="ledl" data-id="${c.id}" data-back="vivo">＋ Agregar letra</button>`:''}</div>`);
 if(dir&&S.liveOn)h+=`<div class="row stickyb"><button class="b" data-act="lvprev">◀ Anterior</button><button class="b main" data-act="lvnext">Siguiente ▶</button></div><p class="note">Toca una parte de la letra para mostrarla a todos. “Siguiente” avanza parte por parte y luego al siguiente canto.</p>`;
 else if(dir)h+=`<p class="note">Estás viendo. Toca <b>🎛 Dirigir</b> para cambiar canto y parte.</p>`;
 if(pref('scon')==='1')h+=scaleWidget(c,{sec:secCh});
 return h}
async function setLive(d){try{await FB.set('envivo/actual',{...d,por:S.me.nombre,t:Date.now()})}catch(e){S.msg='No se pudo actualizar en vivo ('+(e.code||e)+'). ¿Publicaste las reglas nuevas?';render()}}
function liveScroll(){if(S.tab!='vivo'||!S.live||S.liveOn||S.nofollow)return;const el=document.getElementById('lb-'+S.live.sec);if(el)el.scrollIntoView({behavior:'smooth',block:'center'})}

// --- Tablero ---
function vEq(){
 const subs=[['avance','📊 Cómo vamos'],['ensayo','🎯 Ensayo'],['boletas','📝 Calificaciones']];if(isAdmin())subs.push(['personas','👥 Personas'],['ajustes','⚙️ Ajustes']);
 const DESC={avance:'Quién se sabe cada canto de la próxima lista y dónde estamos fallando.',ensayo:'Úsalo durante el ensayo: anota lo que salió mal y confirma cómo va cada quien.',boletas:'Calificaciones del 5 al 10 de cada músico. Arriba, a quién apoyar primero.',personas:'Da de alta al equipo y cambia su rol.',ajustes:'Contraseña del ministerio, quién arma listas e instrumentos.'};
 if(!subs.some(x=>x[0]==S.eq))S.eq='avance';
 if(S.edit&&S.edit.k=='user')return vUserEdit();
 return`<div class="hscroll subnav">${subs.map(([k,n])=>`<button class="chip${S.eq==k?' on':''}" data-act="eqt" data-v="${k}">${n}</button>`).join('')}</div><p class="note eqd">${DESC[S.eq]||''}</p>`+({avance:vTab,boletas:vBoletas,ensayo:vEns,personas:vAdm,ajustes:vAjustes}[S.eq])()}
function vTab(){
 const l=nextList(),ppl=l?plays(l):active(),cs=l?(l.cantos||[]).map(cById).filter(Boolean):[];
 let h='';
 if(l&&cs.length){h+=`<div class="card"><h3>Próxima lista · ${esc(fCorta(l.fecha))}: ¿quién está listo?</h3><div class="tscroll"><table class="mx"><thead><tr><th>Músico</th>${cs.map((c,k)=>`<th title="${esc(c.titulo)}">${k+1}. ${esc(c.titulo.length>14?c.titulo.slice(0,13)+'…':c.titulo)}</th>`).join('')}<th>Prom.</th></tr></thead><tbody>
  ${ppl.map(u=>{const v=cs.map(c=>effPct(u.id,c.id));return`<tr><td>${esc(u.nombre)}</td>${cs.map((c,k)=>`<td class="cell" style="--c:${pctC(v[k])}">${v[k]??'—'}${okPct(u.id,c.id)!=null?'<sup>✓</sup>':''}</td>`).join('')}<td class="cell tot" style="--c:${pctC(avg(v.map(x=>x??0)))}">${avg(v.map(x=>x??0))}</td></tr>`}).join('')}
  <tr class="sum"><td>Canto</td>${cs.map(c=>{const r=ready(c.id,ppl);return`<td class="cell tot" style="--c:${pctC(r.avg)}">${r.avg??'—'}</td>`}).join('')}<td></td></tr></tbody></table></div>
  <p class="note">Verde ≥ 85% · Amarillo 60–84% · Rojo &lt; 60%. ✓ = confirmado en ensayo.</p></div>`}
 // Errores
 const E=errs(),open=E.filter(e=>!e.resuelto),d30=new Date(Date.now()-30*864e5),res30=E.filter(e=>e.resuelto&&e.resueltoDia&&dOf(e.resueltoDia)>=d30).length;
 const grp=(arr,f)=>{const m={};arr.forEach(e=>{const k=f(e);if(k)m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])};
 const bars=(rows,lab)=>{const mx=Math.max(1,...rows.map(r=>r[1]));return rows.length?rows.slice(0,8).map(([k,v])=>`<div class="hb"><span>${lab?lab(k):esc(k)}</span><i style="width:${v/mx*100}%"></i><b>${v}</b></div>`).join(''):'<p class="note">Sin datos todavía.</p>'};
 h+=`<div class="kpis"><div class="kpi"><b style="color:${open.length?'#c2311f':'#2e7d32'}">${open.length}</b><small>errores abiertos</small></div><div class="kpi"><b style="color:#2e7d32">${res30}</b><small>corregidos en 30 días</small></div>`;
 const al=S.listas.filter(x=>anticip(x)!=null).sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,8),aav=avg(al.map(anticip));
 h+=`<div class="kpi"><b style="color:${aav==null?'inherit':aav>=META_DIAS?'#2e7d32':'#c2311f'}">${aav??'—'}</b><small>días de anticipación promedio (meta ${META_DIAS})</small></div>`;
 const conf=active().map(u=>{const d=S.cantos.map(c=>{const y=yoPct(u.id,c.id),o=okPct(u.id,c.id);return y!=null&&o!=null?y-o:null}).filter(x=>x!=null);return[u,avg(d),d.length]}).filter(x=>x[2]);
 h+=`<div class="kpi"><b>${S.cantos.length}</b><small>cantos en repertorio</small></div></div>`;
 h+=`<div class="grid2"><div class="card"><h3>Errores abiertos por canto</h3>${bars(grp(open,e=>e.canto),k=>esc(cById(k)?.titulo||'(borrado)'))}</div>
 <div class="card"><h3>Por tipo de error</h3>${bars(grp(open,e=>e.tipo))}</div>
 <div class="card"><h3>Por sección</h3>${bars(grp(open,e=>e.seccion))}</div>
 <div class="card"><h3>Por instrumento</h3>${bars(grp(open,e=>e.inst||(e.pid&&(uById(e.pid)?.insts||[])[0])),k=>ICO[k]+' '+esc(INSTS[k]||k))}</div></div>`;
 const fechas=grp(E,e=>e.fecha).sort((a,b)=>a[0].localeCompare(b[0])).slice(-8);
 h+=`<div class="card"><h3>Errores anotados por ensayo</h3>${fechas.length?`<div class="vb">${fechas.map(([f,v])=>{const mx=Math.max(...fechas.map(x=>x[1]));return`<div><b>${v}</b><i style="height:${v/mx*100}%"></i><small>${esc(fCorta(f))}</small></div>`}).join('')}</div><p class="note">Si la barra baja de un ensayo a otro, el equipo va mejorando.</p>`:'<p class="note">Aún no hay ensayos con errores anotados.</p>'}</div>`;
 h+=`<div class="card"><h3>Anticipación de las listas</h3>${al.length?`<div class="vb">${al.slice().reverse().map(x=>`<div><b>${anticip(x)}</b><i style="height:${Math.min(100,anticip(x)/14*100)}%;background:${anticip(x)>=META_DIAS?'#2e7d32':'#c2311f'}"></i><small>${esc(fCorta(x.fecha))}</small></div>`).join('')}</div><p class="note">Días entre que se publicó la lista y el servicio. Menos de ${META_DIAS} días deja poco tiempo para ensayar en casa.</p>`:'<p class="note">Todavía no hay listas publicadas.</p>'}</div>`;
 // Práctica en casa
 h+=`<div class="card"><h3>Práctica en casa</h3><div class="tscroll"><table class="mx"><thead><tr><th>Músico</th><th>Última vez que marcó avance</th><th>Adornos escuchados</th><th>Se califica vs ensayo</th></tr></thead><tbody>${active().map(u=>{const a=S.av[u.id],last=a&&tsDay(a.t),es=a&&a.esc?Object.values(a.esc).reduce((x,y)=>x+(y.n||0),0):0,g=conf.find(x=>x[0]==u);const dd=last?dias(last,hoy()):null;
  return`<tr><td>${esc(u.nombre)}</td><td style="color:${dd==null?'var(--mute)':dd<=7?'#2e7d32':'#c2311f'}">${dd==null?'nunca':dd==0?'hoy':'hace '+dd+' día'+(dd==1?'':'s')}</td><td>${es}</td><td>${g?(g[1]>0?'+':'')+g[1]+' pts':'—'}</td></tr>`}).join('')}</tbody></table></div><p class="note">“Se califica vs ensayo”: +15 quiere decir que la persona se pone 15 puntos más de lo que se confirmó en el ensayo.</p></div>`;
 return h}

// --- Ensayo (anotar errores y confirmar) ---
function vEns(){
 const E=S.ens,l=E.lista?S.listas.find(x=>x.id==E.lista):nextList();
 const cs=l?(l.cantos||[]).map(cById).filter(Boolean):S.cantos.slice().sort((a,b)=>a.titulo.localeCompare(b.titulo,'es'));
 if(!E.canto||!cById(E.canto))E.canto=cs[0]&&cs[0].id;
 const c=cById(E.canto);if(!c)return'<div class="empty">Agrega cantos al repertorio para usar el modo ensayo.</div>';
 const secs=secsOf(c),ppl=(l?plays(l):active()).filter(u=>isLider()||(u.insts||[]).some(i=>cargo().includes(i)));
 if(!E.fecha)E.fecha=hoy();
 let h=`<div class="row"><label class="lab" style="flex:1 1 160px">Lista<select class="tin" id="elista"><option value="">Todo el repertorio</option>${S.listas.slice().sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,10).map(x=>`<option value="${x.id}"${l&&x.id==l.id?' selected':''}>${esc(fCorta(x.fecha))} · ${esc(x.titulo||'')}</option>`).join('')}</select></label>
  <label class="lab" style="flex:0 1 160px">Fecha del ensayo<input type="date" class="tin" id="efe" value="${esc(E.fecha)}"></label></div>
 <div class="chips">${cs.map(x=>`<button class="chip${x.id==E.canto?' on':''}" data-act="ecanto" data-id="${x.id}">${esc(x.titulo)}</button>`).join('')}</div>
 <div class="card"><h3>Anotar error · ${esc(c.titulo)}</h3>
 <div class="lab">Sección</div><div class="chips">${secs.map(s=>`<button class="chip${E.sec==s?' on':''}" data-act="esec" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>
 <div class="lab">Qué pasó</div><div class="chips">${TIPOS.map(s=>`<button class="chip${E.tipo==s?' on':''}" data-act="etipo" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>
 <div class="lab">Quién</div><div class="chips"><button class="chip${E.who=='*'?' on':''}" data-act="ewho" data-v="*">Todos</button>${Object.keys(INSTS).filter(i=>isLider()||cargo().includes(i)).map(i=>`<button class="chip${E.who=='i:'+i?' on':''}" data-act="ewho" data-v="i:${i}">${ICO[i]} ${INSTS[i]}</button>`).join('')}${ppl.map(u=>`<button class="chip${E.who=='p:'+u.id?' on':''}" data-act="ewho" data-v="p:${u.id}">${esc(u.nombre)}</button>`).join('')}</div>
 <input class="tin" id="enota" placeholder="Detalle (opcional): ej. entró un tiempo antes" style="margin-top:8px">
 <button class="b main" data-act="eadd" style="margin-top:10px">+ Anotar error</button></div>`;
 const oe=openErrs(e=>e.canto==c.id);
 h+=`<div class="card"><h3>Abiertos en este canto (${oe.length})</h3>${oe.map(errRow).join('')||'<p class="note">Ninguno.</p>'}</div>`;
 h+=`<div class="card"><h3>Confirmar cuánto se lo saben</h3><p class="note">Toca una celda para poner lo que viste en el ensayo. Se guarda al momento.</p><div class="tscroll"><table class="mx"><thead><tr><th>Músico</th>${secs.map(s=>`<th>${esc(s)}</th>`).join('')}</tr></thead><tbody>${ppl.map(u=>`<tr><td>${esc(u.nombre)}<br><small>${(u.insts||[]).map(i=>ICO[i]).join(' ')}</small></td>${secs.map(s=>{const o=okSec(u.id,c.id,s),y=yoSec(u.id,c.id,s);return`<td><select class="csel" data-act="conf" data-p="${u.id}" data-s="${esc(s)}" style="--c:${pctC(o)}" aria-label="${esc(u.nombre+' '+s)}"><option value="">${y!=null?'('+y+')':'—'}</option>${NIV.map(n=>`<option value="${n}"${o===n?' selected':''}>${n}</option>`).join('')}</select></td>`}).join('')}</tr>`).join('')}</tbody></table></div><p class="note">Entre paréntesis: lo que marcó el músico.</p></div>`;
 return h}

// --- Personas y ajustes (admin) ---
function vAdm(){
 if(S.edit&&S.edit.k=='user')return vUserEdit();
 const gm=S.me.google&&!S.me.pid;
 let h=`<div class="row" style="margin-bottom:8px"><button class="b main" data-act="unew">＋ Nueva persona</button><button class="b" data-act="ilist2">🎸 Instrumentos</button></div>`;
 if(gm)h+=`<p class="tmsg">Entraste con tu Gmail. Toca <b>Soy yo</b> junto a tu nombre: así tu Gmail usa tu perfil y tu usuario también queda como Administrador.</p>`;
 h+=`<p class="note">Cambia el rol directo en la lista. Para nombre, instrumentos o contraseña toca <b>Editar</b>.</p>`;
 h+=S.users.slice().sort((a,b)=>(a.nombre||'').localeCompare(b.nombre||'','es')).map(u=>`<div class="prow${u.activo===false?' off':''}"><div class="pi"><b>${esc(u.nombre)}</b>${u.activo===false?' <small>(inactivo)</small>':''}<br><small>${esc(u.usuario||'')} · ${(u.insts||[]).map(i=>(ICO[i]||'🎵')+' '+esc(INSTS[i]||'')).join(', ')||'sin instrumento'}${u.rol=='encargado'&&u.cargo&&u.cargo.length?' · encargado de '+u.cargo.map(i=>esc(INSTS[i]||i)).join(', '):''}</small></div>
 <div class="pa"><select class="tin rsel" data-act="urol" data-id="${u.id}" aria-label="Rol de ${esc(u.nombre)}">${Object.entries(ROLES).map(([k,v])=>`<option value="${k}"${(u.rol||'musico')==k?' selected':''}>${v}</option>`).join('')}</select><button class="b sm" data-act="uedit" data-id="${u.id}">Editar</button>${gm?`<button class="b sm main" data-act="soyyo" data-id="${u.id}">Soy yo</button>`:''}</div></div>`).join('')||'<p class="note">Todavía no hay personas.</p>';
 return h}
function vAjustes(){
 return`<div class="card"><h3>Entrada a la app</h3>
 <label class="lab">Contraseña del ministerio (la que abre los cantos)<span class="row"><input class="tin" type="password" id="llave" placeholder="Escríbela para guardarla o cambiarla" style="flex:1"><button class="b" data-act="llave">Guardar</button></span></label>
 <p class="note">Las cuentas del equipo la usan por dentro; los músicos no necesitan saberla.</p>
 <label class="chk"><input type="checkbox" data-act="solo"${S.solo?' checked':''}> Solo entrar con cuenta (ya no dejar entrar con la contraseña del ministerio)</label>
 <p class="note">Actívalo cuando todos ya tengan su usuario.</p></div>
 <div class="card"><h3>Listas</h3><label class="chk"><input type="checkbox" data-act="ltodos"${S.listasTodos?' checked':''}> Todo el equipo puede armar y editar las listas</label>
 <p class="note">Si lo quitas, solo tú y los líderes.</p></div>
 <div class="card"><h3>Repertorio</h3><div class="row"><button class="b" data-act="ilist2">🎸 Instrumentos y columnas</button>${S.cantos.filter(c=>c.num).length<138?'<button class="b main" data-act="tab" data-v="rep">Cargar repertorio</button>':''}</div></div>`}
function vUserEdit(){const E=S.edit.d,isNew=!E.id;
 return`<div class="card"><h2>${isNew?'Nueva persona':'Editar · '+esc(E.nombre)}</h2>
 <label class="lab">Nombre<input class="tin" id="un" value="${esc(E.nombre||'')}"></label>
 ${isNew?`<label class="lab">Usuario (para entrar, sin espacios)<input class="tin" id="uu" value="${esc(E.usuario||'')}" autocapitalize="none" placeholder="ej. jose.bateria"></label>
 <label class="lab">Contraseña inicial (mínimo 6)<input class="tin" id="up" value="${esc(E.pw||'')}" autocapitalize="none"></label>`:`<p>Usuario: <b>${esc(E.usuario)}</b> <button class="b sm" data-act="upw">Darle nueva contraseña</button></p>`}
 <label class="lab">Rol<select class="tin" id="ur">${Object.entries(ROLES).map(([k,v])=>`<option value="${k}"${(E.rol||'musico')==k?' selected':''}>${v}</option>`).join('')}</select></label>
 <div class="lab">Instrumentos que toca</div><div class="chips">${Object.keys(INSTS).map(i=>`<label class="chip ck"><input type="checkbox" name="ui" value="${i}"${(E.insts||[]).includes(i)?' checked':''}> ${ICO[i]} ${INSTS[i]}</label>`).join('')}</div>
 <div class="lab">Encargado de (puede grabar adornos y confirmar en ensayo)</div><div class="chips">${Object.keys(INSTS).map(i=>`<label class="chip ck"><input type="checkbox" name="uc" value="${i}"${(E.cargo||[]).includes(i)?' checked':''}> ${INSTS[i]}</label>`).join('')}</div>
 ${isNew?'':`<label class="chk"><input type="checkbox" id="ua"${E.activo!==false?' checked':''}> Activo (si lo quitas ya no puede entrar)</label>`}
 <p id="uerr" class="tmsg" role="alert" hidden></p>
 <div class="row" style="margin-top:12px"><button class="b main" data-act="usave">${isNew?'Crear cuenta':'Guardar'}</button><button class="b" data-act="cancel">Cancelar</button></div></div>`}

// ---------- Acciones ----------
const act={
 lmode:b=>{setPref('lmode',b.dataset.v);S.plink=null},
 pinst:b=>{setPref('pinst',b.dataset.v)},
 pchange:b=>{S.plink=b.dataset.id;S.pq=''},
 pchangex:()=>{S.plink=null;S.pq=''},
 plink:async b=>{const id=b.dataset.id,t=b.dataset.t,c=cById(id);if(!c)return;
  try{await FB.set('cantos/'+id,{notas:t,act:FB.ts()});c.notas=t;S.plink=null;S.pq='';toast(t=='-'?'Partitura quitada':'🎼 Partitura puesta')}
  catch(e){S.msg='No se guardó ('+(e.code||e)+').'+(/permission/.test(e.code||'')?' Falta publicar las reglas nuevas en Firebase.':'')}},
 pick:b=>{S.pick=S.pick==b.dataset.id?null:b.dataset.id},
 setme:async b=>{const id=b.dataset.id,v=+b.dataset.v;S.pick=null;render();await setMine(id,v);const E=estOf(v);S.msg='';toast(E.e+' Guardado: '+E.t)},
 hard:async b=>{const s0=b.dataset.s,pid=S.me.pid,cid=S.canto;const cur=yoSec(pid,cid,s0),on=!(cur!=null&&cur<60);
  S.av[pid]=S.av[pid]||{};S.av[pid].c=S.av[pid].c||{};S.av[pid].c[cid]=S.av[pid].c[cid]||{s:{}};S.av[pid].c[cid].s=S.av[pid].c[cid].s||{};if(on)S.av[pid].c[cid].s[s0]=40;else delete S.av[pid].c[cid].s[s0];
  try{await FB.set('avance/'+pid,{pid,nombre:S.me.nombre,t:FB.ts(),c:{[cid]:{s:{[s0]:on?40:FB.del_()},t:FB.ts()}}})}catch(e){S.msg='No se guardó ('+(e.code||e)+').'}},
 tutook:()=>{try{localStorage.setItem('alab_tuto2','1')}catch(_){}},
 tutoshow:()=>{try{localStorage.removeItem('alab_tuto2')}catch(_){}goTab('hoy');scrollTo(0,0)},
 rmode:b=>{S.rmode=b.dataset.v;try{localStorage.setItem('alab_rmode',S.rmode)}catch(_){}},
 rf:b=>{S.rf=b.dataset.v},
 yoedit:()=>{S.yoEdit=true;S.pf=null;scrollTo(0,0)},yobol:()=>{S.yoBol=true;scrollTo(0,0)},yoback:()=>{S.yoEdit=false;S.yoBol=false;S.yoAj=false;S.pf=null},
 yoaj:()=>{S.yoAj=true;scrollTo(0,0)},
 ajtheme:b=>{uiSet('theme',b.dataset.v)},ajacc:b=>{uiSet('accent',b.dataset.v)},ajzoom:b=>{uiSet('zoom',+b.dataset.v)},
 ajlat:b=>{S.lat=b.dataset.v=='1';try{S.lat?localStorage.setItem('alab_lat','1'):localStorage.removeItem('alab_lat')}catch(_){}},
 ajname:async()=>{const n=($('ajn')||{}).value||'';const v=n.trim().replace(/\s+/g,' ');if(v.length<2){S.msg='Escribe tu nombre.';return}const pid=S.me.pid;
  try{await FB.set('usuarios/'+pid,{nombre:v});const u=uById(pid);if(u)u.nombre=v;S.me.nombre=v;const w=document.getElementById('whoName');if(w)w.textContent='👤 '+v;try{const m=JSON.parse(localStorage.getItem('alab_me')||'null');if(m){m.nombre=v;localStorage.setItem('alab_me',JSON.stringify(m))}}catch(_){}presBeat();toast('✅ Nombre guardado')}catch(e){S.msg='No se guardó ('+(e.code||e)+').'}},
 yofalta:()=>{goTab('rep');S.rf='falta';S.q=''},
 gomet:()=>{if(window.ALAB)ALAB.setView('prac');scrollTo(0,0);return false},
 salir:()=>{const o=document.getElementById('outBtn');if(o)o.click();return false},
 lmore:()=>{S.lmore=!S.lmore},
 vista:()=>{S.vista=!S.vista},
 vsz:b=>{VP.sz=b.dataset.v;saveVP()},
 vtono:b=>{VP.notono=!b.checked;saveVP()},
 vhide:b=>{const k=b.value,i=VP.hide.indexOf(k);if(b.checked&&i>=0)VP.hide.splice(i,1);if(!b.checked&&i<0)VP.hide.push(k);saveVP()},
 vall:()=>{VP.hide=[];saveVP()},
 vme:()=>{VP.hide=pcols().filter(x=>x.u.id!=S.me.pid).map(x=>x.k);saveVP()},
 vreset:()=>{VP.order=[];saveVP()},
 vup:b=>{const o=vcols(pcols()).map(x=>x.k),k=o.indexOf(b.dataset.k);if(k>0)[o[k-1],o[k]]=[o[k],o[k-1]];VP.order=o;saveVP()},
 vdn:b=>{const o=vcols(pcols()).map(x=>x.k),k=o.indexOf(b.dataset.k);if(k>=0&&k<o.length-1)[o[k+1],o[k]]=[o[k],o[k+1]];VP.order=o;saveVP()},
 ledl:b=>{const c=cById(b.dataset.id||S.canto);if(!c)return false;S.as=0;S.tab='rep';S.canto=c.id;S.ctab='letra';S.edit={k:'letra',d:{id:c.id,letra:c.letra||'',back:b.dataset.back||null}};scrollTo(0,0)},
 lesave:async()=>{const t=aCorchetes($('lle').value).replace(/\n{3,}/g,'\n\n').trim();const E=S.edit.d;try{await FB.set('cantos/'+E.id,{letra:t,letraPor:S.me.nombre,act:FB.ts()});const c=cById(E.id);if(c)c.letra=t;S.edit=null;S.msg='Letra guardada. Ya la ven todos.';if(E.back=='vivo'){S.tab='vivo';S.canto=null}scrollTo(0,0)}catch(e){S.msg='No se guardó ('+(e.code||e)+').'+(/permission/.test(e.code||'')?' Publica las reglas nuevas en Firebase.':'')}},
 lecancel:()=>{const E=S.edit.d;S.edit=null;if(E.back=='vivo'){S.tab='vivo';S.canto=null}},
 ctab:b=>{S.ctab=b.dataset.v;S.as=0;S.evf=null},
 eqt:b=>{S.eq=b.dataset.v;S.bol=null;S.edit=null;scrollTo(0,0)},
 lshare:b=>{const l=S.listas.find(x=>x.id==b.dataset.id);if(l)shareBox(listaTxt(l),'Compartir la lista');return false},
 lvpick:async b=>{const id=b.dataset.id;S.lvq='';if(S.live&&S.live.activo)await setLive({...S.live,canto:id,sec:0});else{S.liveOn=true;await setLive({activo:true,lista:null,canto:id,sec:0})}scrollTo(0,0)},
 follow:()=>{S.nofollow=!S.nofollow;if(!S.nofollow)setTimeout(liveScroll,80)},
 autos:()=>{S.as=((S.as||0)+1)%4;if(S.as)asStart()},
 lat:()=>{S.lat=!S.lat;try{localStorage.setItem('alab_lat',S.lat?'1':'')}catch(_){}},
 ilist2:()=>{goTab('rep');S.il=true},
 soyyo:async b=>{const u=uById(b.dataset.id),me=FB.user();if(!u||!me)return false;if(!confirm('¿Eres '+u.nombre+'? Tu Gmail usará este perfil y quedará como Administrador.'))return false;
  try{await FB.set('cuentas/'+me.uid,{pid:u.id,rol:'admin',cargo:u.cargo||[],activo:true},false);await FB.set('usuarios/'+u.id,{rol:'admin'});if(u.uid)await FB.set('cuentas/'+u.uid,{rol:'admin'});alert('Listo, ya eres tú. La página se va a recargar.');location.reload()}catch(e){S.msg='No se pudo ('+(e.code||e)+').'}},
 ltr:b=>{const c=cById(S.tab=='vivo'&&S.live?S.live.canto:S.canto);if(!c)return false;S.ltr[c.id]=((S.ltr[c.id]||0)+ +b.dataset.v+18)%12-6||0},
 lfs:b=>{S.lfs=Math.max(12,Math.min(34,(S.lfs||18)+ +b.dataset.v));try{localStorage.setItem('alab_lfs',S.lfs)}catch(_){}},
 noch:()=>{S.noCh=!S.noCh},
 lvstart:async b=>{const l=S.listas.find(x=>x.id==b.dataset.l);S.liveOn=true;await setLive({activo:true,lista:l.id,canto:(l.cantos||[])[0]||null,sec:0})},
 lvthis:async b=>{const l=nextList();S.liveOn=true;S.msg='';S.tab='vivo';S.canto=null;await setLive({activo:true,lista:l&&(l.cantos||[]).includes(b.dataset.id)?l.id:null,canto:b.dataset.id,sec:0});scrollTo(0,0)},
 lvsong:async b=>{S.fsList=false;await setLive({...S.live,canto:b.dataset.id,sec:0});scrollTo(0,0)},
 lsec:async b=>{await setLive({...S.live,sec:+b.dataset.k})},
 lvnext:async()=>{const L=S.live,c=cById(L.canto),n=parseLetra(c&&c.letra).length;if(L.sec<n-1)return setLive({...L,sec:L.sec+1});const l=S.listas.find(x=>x.id==L.lista),cs=l?l.cantos||[]:[],k=cs.indexOf(L.canto);if(k>=0&&cs[k+1]){await setLive({...L,canto:cs[k+1],sec:0});scrollTo(0,0)}},
 lvprev:async()=>{const L=S.live;if(L.sec>0)return setLive({...L,sec:L.sec-1});const l=S.listas.find(x=>x.id==L.lista),cs=l?l.cantos||[]:[],k=cs.indexOf(L.canto);if(k>0){const pc=cById(cs[k-1]);await setLive({...L,canto:cs[k-1],sec:Math.max(0,parseLetra(pc&&pc.letra).length-1)})}},
 lvctl:()=>{S.liveOn=!S.liveOn},
 lvstop:async()=>{if(!confirm('¿Terminar el en vivo para todos?'))return false;S.liveOn=false;await setLive({activo:false})},
 iedit:b=>{const i=b.dataset.i;S.ie={id:i,nombre:INSTS[i],ico:ICO[i]||'🎵',who:active().filter(u=>(u.insts||[]).includes(i)).map(u=>u.id)};scrollTo(0,0)},
 inew:()=>{S.ie={id:null,nombre:'',ico:'🎵',who:[]};scrollTo(0,0)},
 iico:b=>{S.ie.nombre=$('ien').value;S.ie.ico=b.dataset.v},
 iwho:b=>{S.ie.nombre=$('ien').value;const w=S.ie.who,k=w.indexOf(b.dataset.v);if(k>=0)w.splice(k,1);else w.push(b.dataset.v)},
 ix:()=>{S.ie=null},
 imv:async b=>{const L=instList(),k=L.findIndex(x=>x.id==S.ie.id),t=k+ +b.dataset.v;if(t<0||t>=L.length)return false;[L[k],L[t]]=[L[t],L[k]];try{await saveInst(L);S.msg='Columna movida.'}catch(e){S.msg='No se pudo mover ('+(e.code||e)+').'}},
 isave:async()=>{const E=S.ie;E.nombre=$('ien').value.trim();if(E.nombre.length<2){S.msg='Escribe el nombre del instrumento.';return}
  const L=instList();let id=E.id;if(!id){id='i'+Date.now().toString(36);L.push({id,nombre:E.nombre,ico:E.ico})}else{const x=L.find(x=>x.id==id);x.nombre=E.nombre;x.ico=E.ico}
  try{await saveInst(L);
   for(const u of S.users){const has=(u.insts||[]).includes(id),want=E.who.includes(u.id);if(has==want)continue;const ins=want?[...(u.insts||[]),id]:(u.insts||[]).filter(x=>x!=id);await FB.set('usuarios/'+u.id,{insts:ins});u.insts=ins}
   S.ie=null;S.msg='Instrumento guardado.'}catch(e){S.msg='No se pudo guardar ('+(e.code||e)+').'}},
 idel:async()=>{const E=S.ie;if(!confirm('¿Quitar la columna "'+INSTS[E.id]+'"? Las marcas de esa columna se dejan de ver.'))return false;
  try{await saveInst(instList().filter(x=>x.id!=E.id));S.ie=null;S.msg='Columna quitada.'}catch(e){S.msg='No se pudo quitar ('+(e.code||e)+').'}},
 bol:b=>{S.bol=b.dataset.id;scrollTo(0,0)},bolx:()=>{S.bol=null},
 evself:()=>{S.ctab='yo';S.evf={pid:S.me.pid,canto:S.canto,auto:true,c:{}};setTimeout(()=>$('evcard')?.scrollIntoView({behavior:'smooth'}),50)},
 evnew:b=>{S.ctab='equipo';S.evf={pid:b.dataset.p,canto:S.canto,auto:false,c:{}};setTimeout(()=>$('evcard')?.scrollIntoView({behavior:'smooth'}),50)},
 evc:b=>{S.evf.nota=$('evn')?.value||'';S.evf.c[b.dataset.k]=+b.dataset.v},
 evx:()=>{S.evf=null},
 evsave:async()=>{const F=S.evf;F.nota=($('evn')?.value||'').trim();const vs=CRIT.map(([k])=>F.c[k]).filter(v=>v!=null);if(!vs.length){S.msg='Pon al menos una calificación.';return}
  const d={pid:F.pid,canto:F.canto,auto:!!F.auto,c:F.c,prom:avgF(vs),nota:F.nota,fecha:hoy(),por:S.me.nombre,porPid:S.me.pid||null,tsn:Date.now(),ts:FB.ts()};
  try{const id=await FB.add('evals',d);S.ev=S.ev||{};S.ev[id]={id,...d};S.evf=null;S.msg='Calificación guardada: '+f1(d.prom)}catch(e){S.msg='No se guardó ('+(e.code||e)+'). ¿Ya publicaste las reglas nuevas?'}},
 pfi:b=>{const P=S.pf;P.nombre=$('pfn').value;const i=b.dataset.v,k=P.insts.indexOf(i);if(k>=0)P.insts.splice(k,1);else P.insts.push(i)},
 pfsave:async()=>{const P=S.pf;P.nombre=$('pfn').value.trim().replace(/\s+/g,' ');if(P.nombre.length<2){S.msg='Escribe tu nombre.';return}
  try{await FB.update('usuarios/'+S.me.pid,{nombre:P.nombre,insts:P.insts});const m=window.ALAB.me();m.nombre=P.nombre;m.insts=P.insts;try{localStorage.setItem('alab_me',JSON.stringify(m))}catch(_){}S.me=m;const w=document.getElementById('whoName');if(w)w.textContent='👤 '+P.nombre;S.msg='';S.pf=null;S.yoEdit=false;toast('✅ Guardado')}
  catch(e){S.msg='No se guardó ('+(e.code||e)+'). ¿Ya publicaste las reglas nuevas?'}},
 ltodos:async b=>{try{await FB.set('config/ajustes',{listasTodos:b.checked});S.listasTodos=b.checked;S.msg=b.checked?'Ahora todo el equipo puede armar listas.':'Solo tú y los líderes arman listas.'}catch(e){S.msg='No se pudo cambiar.'}},
 tab:b=>{goTab(b.dataset.v);scrollTo(0,0)},
 msgx:()=>{S.msg=''},
 lplay:b=>{const L=S.listas.find(x=>x.id==b.dataset.id),ids=L?(L.cantos||[]).filter(id=>cById(id)):[];if(!ids.length)return;S.lnav=L.id;S.from=S.tab=='rep'?null:S.tab;S.tab='rep';S.canto=ids[0];S.ctab='letra';S.edit=null;S.as=0;S.evf=null;S.pick=null;scrollTo(0,0);S.toTabs=1},
 scopen:()=>{setPref('scopen',pref('scopen')=='1'?'0':'1')},
 scwhich:b=>{S.scWhich=b.dataset.v;S.scCh=null},
 scscroll:b=>{const r=b.parentElement.querySelector('.scins');if(r)r.scrollBy({left:+b.dataset.v*140,behavior:'smooth'});return false},
 scmore:()=>{setPref('scmore',pref('scmore')=='1'?'0':'1')},
 sckind:b=>{setPref('sckind',b.dataset.v)},
 scpent:b=>{setPref('scpent',b.dataset.v);S.scCh=null},
 scch:b=>{S.scCh=b.dataset.v||null},
 scon:b=>{setPref('scon',b.dataset.v);if(b.dataset.v=='1')setPref('scopen','1')},
 fsgo:()=>{S.fs=true;S.fsList=false;fsReal(true)},
 fsx:()=>{S.fs=false;S.fsList=false;fsReal(false)},
 fslist:()=>{S.fsList=!S.fsList},
 fsmode:()=>{setPref('lmode',lmode()=='part'?'letra':'part')},
 pcycle:()=>{const o=['sax','tpt','tbn'],i=pInst(),j=o.indexOf(i=='tbb'?'tbn':i);setPref('pinst',o[(j+1)%3])},
 lgo:b=>{if(!b.dataset.id)return false;S.fsList=false;S.scCh=null;S.scWhich=null;S.canto=b.dataset.id;S.as=0;S.evf=null;S.pick=null;S.plink=null;S.edit=null;if(S.ctab=='equipo'||S.ctab=='yo')S.ctab='letra';S.toTabs=1},
 back:()=>{S.lnav=null;S.canto=null;S.edit=null;S.as=0;S.evf=null;if(S.from){S.tab=S.from;S.from=null}},
 cancel:()=>{S.edit=null;stopRec();if(S.back){S.tab=S.back;S.back=null}},
 canto:b=>{S.lnav=b.dataset.l||null;S.pick=null;S.from=S.tab=='rep'?null:S.tab;S.canto=b.dataset.id;S.tab='rep';S.edit=null;S.vinst=null;S.as=0;S.evf=null;scrollTo(0,0)},
 vinst:b=>{S.vinst=b.dataset.v},
 filt:b=>{S.filt=b.dataset.v},
 rt:b=>{S.rt=b.dataset.v},tono:b=>{S.tono=b.dataset.v||null},
 selmode:()=>{S.selMode=!S.selMode},
 sel:b=>{const id=b.dataset.id,k=S.sel.indexOf(id);if(k>=0)S.sel.splice(k,1);else S.sel.push(id)},
 selclr:()=>{S.sel=[]},
 sellist:()=>{S.edit={k:'lista',d:{fecha:nextSunday(),titulo:'Servicio dominical',cantos:S.sel.slice(),musicos:[]}};S.sel=[];S.selMode=false;S.tab='hoy';scrollTo(0,0)},
 mk:async b=>{const c=cById(b.dataset.id),k=b.dataset.k;if(!c)return false;const col=pcols().find(x=>x.k==k);if(!col||!canMark(col))return false;
  const pid=col.u.id,i=col.i,cur=markOf(pid,c.id,i);const nx=cur==null?100:cur>=100?80:cur>=80?50:cur>=50?0:null;
  const a=S.av[pid]=S.av[pid]||{};a.mt=a.mt||{};a.mt[c.id]=a.mt[c.id]||{};if(nx==null)delete a.mt[c.id][i];else a.mt[c.id][i]=nx;
  const hadOld=c.m&&typeof c.m[k]=='number';if(hadOld)delete c.m[k];
  const x=mkP(c,col);b.textContent=sym(x);b.classList.toggle('m',!!x.m);b.style.setProperty('--c',x.v==null?'':pctC(x.v));
  const row=b.closest('tr'),mp=row&&row.querySelector('.mp');if(mp){const v=songPctP(c,pcols());mp.textContent=v==null?'—':v+'%';mp.style.setProperty('--c',pctC(v))}
  S.dirty=true;
  try{await FB.set('avance/'+pid,{pid,t:FB.ts(),mt:{[c.id]:{[i]:nx==null?FB.del_():nx}}});if(hadOld&&isLider())FB.set('cantos/'+c.id,{m:{[k]:FB.del_()}}).catch(()=>{})}
  catch(e){S.msg=pid==S.me.pid?'No se guardó ('+(e.code||e)+').':'No se guardó. Publica las reglas nuevas en Firebase para poder marcar a otros ('+(e.code||e)+').';render()}return false},
 pedit:b=>{S.edit={k:'user',d:{...uById(b.dataset.id)}};S.tab='eq';S.eq='personas';S.back='rep';scrollTo(0,0)},
 pnew:()=>{S.edit={k:'user',d:{rol:'musico',insts:[],cargo:[],pw:genPw()}};S.tab='eq';S.eq='personas';S.back='rep';scrollTo(0,0)},
 ilist:()=>{S.il=true;scrollTo(0,0)},ilx:()=>{S.il=false},
 importar:async b=>{if(!confirm('¿Cargar los 138 cantos del repertorio?'))return false;b.disabled=true;
  try{const R=await (await fetch('repertorio.json',{cache:'no-cache'})).json(),brass=window.ALAB?ALAB.songs():[];let n=0,u=0;
   for(const r of R){b.textContent='Cargando… '+(n+u+1)+'/'+R.length;
    const d={titulo:r.titulo,tipo:r.tipo,num:r.num,grupo:r.grupo||'',tono:r.tono||'',autor:r.autor||'',orden:(r.tipo=='adoracion'?1000:0)+r.num,act:FB.ts()};
    const ex=S.cantos.find(c=>sameSong(c.titulo,r.titulo)&&!(c.num&&c.tipo&&(c.tipo!=r.tipo||c.num!=r.num)));
    const bs=brass.find(x=>sameSong(x.t,r.titulo));
    if(ex){if(!ex.notas&&bs)d.notas=bs.t;if(!ex.nota&&r.nota)d.nota=r.nota;await FB.set('cantos/'+ex.id,d);u++}
    else{await FB.add('cantos',{...d,secciones:SECS0.slice(),nota:r.nota||'',notas:bs?bs.t:'',bpm:bs&&bs.bpm||null,creado:FB.ts()});n++}}
   S.msg=`Listo: ${n} cantos nuevos y ${u} actualizados.`;S.ro='lista'}catch(e){S.msg='No se pudo cargar ('+(e.code||e)+').'}},
 notas:b=>{if(window.ALAB)ALAB.goSong(b.dataset.t);return false},
 // listas
 lnew:()=>{S.tab='hoy';S.canto=null;S.lq='';S.lsTipo=null;S.edit={k:'lista',d:{fecha:nextSunday(),titulo:'Servicio dominical',cantos:[],musicos:[]}}},
 ledit:b=>{const l=S.listas.find(x=>x.id==b.dataset.id);S.edit={k:'lista',d:{...l,cantos:(l.cantos||[]).slice(),musicos:(l.musicos||[]).slice()}};S.tab='hoy'},
 ladd:b=>{readList();if(!S.edit.d.cantos.includes(b.dataset.id))S.edit.d.cantos.push(b.dataset.id);S.lq=''},
 ltyp:()=>{readList();const t=(S.lq||'').trim().replace(/\s+/g,' ');if(!t)return false;const ex=S.cantos.find(c=>c.titulo.toLowerCase()==t.toLowerCase());const id=ex?ex.id:'new:'+t;if(!S.edit.d.cantos.includes(id))S.edit.d.cantos.push(id);S.lq=''},
 nA:b=>{readList();S.nA=+b.dataset.v},nD:b=>{readList();S.nD=+b.dataset.v},lsT:b=>{readList();S.lsTipo=b.dataset.v||null},
 lauto:()=>{readList();const E=S.edit.d;E.cantos=autoList(S.nA||10,S.nD||3,E.id,E.cantos)},
 lredo:()=>{readList();const E=S.edit.d;E.cantos=autoList(S.nA||10,S.nD||3,E.id,[])},
 lrm:b=>{readList();S.edit.d.cantos.splice(+b.dataset.k,1)},
 lup:b=>{readList();const a=S.edit.d.cantos,k=+b.dataset.k;if(k>0)[a[k-1],a[k]]=[a[k],a[k-1]]},
 ldn:b=>{readList();const a=S.edit.d.cantos,k=+b.dataset.k;if(k<a.length-1)[a[k+1],a[k]]=[a[k],a[k+1]]},
 lmus:()=>false,
 lsave:async()=>{readList();const E=S.edit.d;if(!E.fecha){S.msg='Pon la fecha.';return}if(!E.cantos.length){S.msg='Agrega al menos un canto.';return}
  try{const brass=window.ALAB?ALAB.songs():[];for(let k=0;k<E.cantos.length;k++){const id=E.cantos[k];if(!id.startsWith('new:'))continue;const t=id.slice(4);const ex=S.cantos.find(c=>c.titulo.toLowerCase()==t.toLowerCase());
   if(ex){E.cantos[k]=ex.id;continue}const bs=brass.find(x=>x.t.toLowerCase()==t.toLowerCase());
   E.cantos[k]=await FB.add('cantos',{titulo:t,secciones:SECS0.slice(),notas:bs?bs.t:'',bpm:bs&&bs.bpm||null,por:S.me.nombre,porPid:S.me.pid||null,creado:FB.ts(),act:FB.ts()})}}catch(e){S.msg='No se pudieron agregar los cantos nuevos ('+(e.code||e)+').';return}
  const d={fecha:E.fecha,titulo:E.titulo||'Servicio',ensayo:E.ensayo||'',nota:E.nota||'',cantos:E.cantos,musicos:E.musicos,por:S.me.nombre,act:FB.ts()};
  try{let id=E.id;if(id)await FB.set('listas/'+id,d);else id=await FB.add('listas',{...d,pubDia:hoy(),publicada:FB.ts()});S.edit=null;S.msg='Lista guardada.';const nl={...d,id};setTimeout(()=>shareBox(listaTxt(nl),'¿La mandas al grupo de WhatsApp?'),80)}catch(e){S.msg='No se pudo guardar la lista ('+(e.code||e)+').'}},
 ldel:async()=>{if(!confirm('¿Borrar esta lista?'))return false;try{await FB.del('listas/'+S.edit.d.id);S.edit=null}catch(e){S.msg='No se pudo borrar.'}},
 // cantos
 cnew:b=>{S.edit={k:'canto',d:{titulo:(b&&b.dataset&&b.dataset.t)||'',tipo:S.rt=='adoracion'?'adoracion':'alabanza',secciones:SECS0.slice()}};S.tab='rep';S.canto=null;scrollTo(0,0)},
 cedit:b=>{S.edit={k:'canto',d:{...cById(b.dataset.id)}}},
 csave:async()=>{const v=id=>($(id)?$(id).value:'').trim();const t=v('ct').replace(/\s+/g,' ');if(!t){S.msg='Escribe el nombre del canto.';return}
  const E=S.edit.d,isNew=!E.id;
  if(isNew){const dup=S.cantos.find(c=>sameSong(c.titulo,t));if(dup&&!confirm('Ya existe «'+dup.titulo+'». ¿Agregarlo de todos modos?')){S.edit=null;S.canto=dup.id;S.ctab='letra';return}}
  const d={titulo:t,tipo:$('cti').value,autor:v('cau'),tono:v('cto'),bpm:+v('cbp')||null,compas:v('ccp'),secciones:v('cse').split(',').map(x=>x.trim()).filter(Boolean),ref:v('crf'),notas:$('cno')?$('cno').value:'',nota:v('cnt'),act:FB.ts()};
  if(!d.secciones.length)d.secciones=SECS0.slice();
  try{if(!isNew){await FB.set('cantos/'+E.id,d);S.canto=E.id;S.msg='Canto guardado.'}
   else{const le=$('cle')?aCorchetes($('cle').value).replace(/\n{3,}/g,'\n\n').trim():'';
    const id=await FB.add('cantos',{...d,letra:le,por:S.me.nombre,porPid:S.me.pid||null,...(le?{letraPor:S.me.nombre}:{}),creado:FB.ts()});
    S.canto=id;S.ctab='letra';S.q='';S.msg='Canto agregado. Ya lo ve todo el equipo.'}
   S.edit=null}
  catch(e){S.msg='No se pudo guardar ('+(e.code||e)+').'+(/permission/.test(e.code||'')?' Publica las reglas nuevas en Firebase.':'')}},
 cdel:async()=>{if(!confirm('¿Borrar el canto? Sus adornos ya no se verán.'))return false;try{await FB.del('cantos/'+S.edit.d.id);S.edit=null;S.canto=null}catch(e){S.msg='No se pudo borrar.'}},
 // adornos
 anew:b=>{S.edit={k:'adorno',d:{canto:S.canto,inst:b.dataset.i,seccion:secsOf(cById(S.canto))[0]}}},
 rec:b=>{readAd();startRec(b.dataset.v);return false},
 aredo:()=>{readAd();Object.assign(S.edit.d,{blob:null,tipo:null,dur:null})},
 asave:async()=>{readAd();await saveAdorno();return false},
 adel:async b=>{const a=S.adornos.find(x=>x.id==b.dataset.id);if(!a||!confirm('¿Borrar el adorno "'+(a.titulo||'')+'"?'))return false;try{await FB.borrarMedia(a.id,a.partes||0);await FB.del('adornos/'+a.id);try{(await caches.open(CK)).delete(ckey(a.id))}catch(_){}}catch(e){S.msg='No se pudo borrar ('+(e.code||e)+').'}},
 load:b=>{loadPlayer(b.dataset.id);return false},
 // avance propio
 self:async b=>{const me=S.me;if(!me.pid)return false;const cid=S.canto,s=b.dataset.s,n=+b.dataset.n;
  S.av[me.pid]=S.av[me.pid]||{c:{}};S.av[me.pid].c=S.av[me.pid].c||{};S.av[me.pid].c[cid]=S.av[me.pid].c[cid]||{s:{}};S.av[me.pid].c[cid].s[s]=n;
  try{await FB.set('avance/'+me.pid,{pid:me.pid,nombre:me.nombre,t:FB.ts(),c:{[cid]:{s:{[s]:n},t:FB.ts()}}})}catch(e){S.msg='No se guardó tu avance ('+(e.code||e)+').'}},
 // errores
 eprac:async b=>{try{await FB.update('errores/'+b.dataset.id,{practicado:true,practicadoTs:FB.ts()})}catch(e){S.msg='No se pudo marcar.'}},
 eok:async b=>{try{await FB.update('errores/'+b.dataset.id,{resuelto:true,resueltoDia:hoy(),resueltoPor:S.me.nombre})}catch(e){S.msg='No se pudo marcar.'}},
 edel:async b=>{if(!confirm('¿Borrar este error?'))return false;try{await FB.del('errores/'+b.dataset.id)}catch(e){S.msg='No se pudo borrar.'}},
 ecanto:b=>{S.ens.canto=b.dataset.id;S.ens.sec=null},
 esec:b=>{S.ens.sec=b.dataset.v},etipo:b=>{S.ens.tipo=b.dataset.v},ewho:b=>{S.ens.who=b.dataset.v},
 eadd:async()=>{const E=S.ens;if(!E.sec||!E.tipo||!E.who){S.msg='Escoge sección, qué pasó y quién.';return}
  const d={canto:E.canto,seccion:E.sec,tipo:E.tipo,nota:$('enota').value.trim(),fecha:E.fecha||hoy(),resuelto:false,por:S.me.nombre,ts:FB.ts(),pid:null,inst:null};
  if(E.who.startsWith('p:')){const u=uById(E.who.slice(2));d.pid=u.id;d.nombre=u.nombre;d.inst=(u.insts||[])[0]||null}else if(E.who.startsWith('i:'))d.inst=E.who.slice(2);
  try{await FB.add('errores',d);E.tipo=null;E.who=null;S.msg=''}catch(e){S.msg='No se pudo anotar ('+(e.code||e)+').'}},
 conf:()=>false,
 // personas
 unew:()=>{S.edit={k:'user',d:{rol:'musico',insts:[],cargo:[],pw:genPw()}}},
 uedit:b=>{S.edit={k:'user',d:{...uById(b.dataset.id)}}},
 usave:async()=>{await saveUser();return false},
 upw:async()=>{await resetPw();return false},
 llave:async()=>{const pw=$('llave').value;if(!pw)return false;S.msg='Revisando…';draw();
  if(!(await tryOpen(pw))){S.msg='Esa contraseña no abre los cantos. No se guardó.';return}
  try{await FB.set('config/llave',{pw});S.msg='Contraseña del ministerio guardada.'}catch(e){S.msg='No se pudo guardar ('+(e.code||e)+').'}},
 solo:async b=>{try{await FB.set('config/ajustes',{soloCuentas:b.checked});S.solo=b.checked;S.msg=b.checked?'Listo: ahora solo se entra con cuenta.':'Se puede entrar también con la contraseña del ministerio.'}catch(e){S.msg='No se pudo cambiar.'}},
 mypw:async()=>{const p=prompt('Nueva contraseña (mínimo 6 letras o números):');if(!p)return false;if(p.length<6){alert('Muy corta.');return false}
  try{await FB.cambiarPw(p);alert('Listo, tu contraseña cambió.')}catch(e){alert(/recent/.test(e.code||'')?'Por seguridad, sal y vuelve a entrar, y luego cámbiala.':'No se pudo cambiar ('+(e.code||e)+').')}return false}
};
function nextSunday(){const d=new Date();d.setDate(d.getDate()+((7-d.getDay())%7||7));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function readList(){const E=S.edit&&S.edit.d;if(!E||!$('lfe'))return;E.fecha=$('lfe').value;E.titulo=$('lti').value.trim();if($('lens'))E.ensayo=$('lens').value.trim();if($('lnota'))E.nota=$('lnota').value.trim();
 const boxes=[...document.querySelectorAll('[data-act=lmus]')];const on=boxes.filter(x=>x.checked).map(x=>x.value);E.musicos=on.length==boxes.length?[]:on}
function readAd(){const E=S.edit&&S.edit.d;if(!E||!$('asec'))return;E.seccion=$('asec').value;E.titulo=$('atit').value.trim();E.nota=$('anot').value.trim()}
const genPw=()=>{const A='abcdefghjkmnpqrstuvwxyz',N='23456789';let s='';for(let i=0;i<4;i++)s+=A[Math.floor(Math.random()*A.length)];for(let i=0;i<3;i++)s+=N[Math.floor(Math.random()*N.length)];return s};
function uerr(t){const e=$('uerr');if(e){e.hidden=!t;e.textContent=t}}
function readUser(){const E=S.edit.d;E.nombre=$('un').value.trim().replace(/\s+/g,' ');if($('uu'))E.usuario=FB.clean($('uu').value);if($('up'))E.pw=$('up').value.trim();E.rol=$('ur').value;
 E.insts=[...document.querySelectorAll('[name=ui]:checked')].map(x=>x.value);E.cargo=[...document.querySelectorAll('[name=uc]:checked')].map(x=>x.value);if($('ua'))E.activo=$('ua').checked;return E}
async function saveUser(){const E=readUser();
 if(E.nombre.length<2)return uerr('Escribe el nombre.');
 if(!E.id){
  if(E.usuario.length<3)return uerr('El usuario debe tener al menos 3 letras.');
  if(S.users.some(u=>u.usuario==E.usuario))return uerr('Ese usuario ya existe.');
  if(E.pw.length<6)return uerr('La contraseña debe tener al menos 6 letras o números.');
  uerr('Creando cuenta…');
  try{const {uid,email}=await FB.crearCuenta(E.usuario,E.pw);const pid=FB.newId('usuarios');
   await FB.set('usuarios/'+pid,{nombre:E.nombre,usuario:E.usuario,rol:E.rol,insts:E.insts,cargo:E.cargo,activo:true,uid,creado:FB.ts()},false);
   await FB.set('cuentas/'+uid,{pid,rol:E.rol,cargo:E.cargo,activo:true},false);
   await FB.set('login/'+E.usuario,{e:email},false);
   const link=location.origin+location.pathname,txt=`Hola ${E.nombre.split(' ')[0]}, ya tienes tu cuenta para la app de alabanza:\n${link}\nUsuario: ${E.usuario}\nContraseña: ${E.pw}\nAhí ves la lista del domingo, tus adornos y marcas cuánto te sabes cada canto.`;
   S.edit=null;S.msg='';if(S.back){S.tab=S.back;S.back=null}draw();setTimeout(()=>shareBox(txt),60)}
  catch(e){const c=String(e.code||e);uerr(/operation-not-allowed/.test(c)?'Falta habilitar “Correo/contraseña” en Firebase (Authentication → Método de acceso).':/weak-password/.test(c)?'La contraseña es muy débil (mínimo 6).':'No se pudo crear ('+c+').')}
  return}
 try{await FB.set('usuarios/'+E.id,{nombre:E.nombre,rol:E.rol,insts:E.insts,cargo:E.cargo,activo:E.activo!==false});
  if(E.uid)await FB.set('cuentas/'+E.uid,{pid:E.id,rol:E.rol,cargo:E.cargo,activo:E.activo!==false});S.edit=null;S.msg='Guardado.';if(S.back){S.tab=S.back;S.back=null}}
 catch(e){uerr('No se pudo guardar ('+(e.code||e)+').')}}
async function resetPw(){const E=readUser();const pw=prompt('Nueva contraseña para '+E.nombre+' (mínimo 6):',genPw());if(!pw)return;if(pw.length<6){uerr('Muy corta.');return}
 uerr('Cambiando…');
 try{const {uid,email}=await FB.crearCuenta(E.usuario,pw);
  await FB.set('cuentas/'+uid,{pid:E.id,rol:E.rol,cargo:E.cargo,activo:true},false);
  if(E.uid&&E.uid!=uid)await FB.del('cuentas/'+E.uid).catch(()=>{});
  await FB.set('usuarios/'+E.id,{uid});await FB.set('login/'+E.usuario,{e:email},false);E.uid=uid;
  uerr('');shareBox(`${E.nombre.split(' ')[0]}, tu nueva contraseña para la app de alabanza:\nUsuario: ${E.usuario}\nContraseña: ${pw}\n${location.origin+location.pathname}`)}
 catch(e){uerr('No se pudo cambiar ('+(e.code||e)+').')}}
function toast(t){let d=document.getElementById('toast');if(!d){d=document.createElement('div');d.id='toast';d.setAttribute('role','status');document.body.appendChild(d)}d.textContent=t;d.className='show';clearTimeout(d._t);d._t=setTimeout(()=>d.className='',1800)}
function shareBox(txt,title){const d=document.createElement('div');d.className='share';
 d.innerHTML=`<div class="card"><h3>${esc(title||'Mándale sus datos')}</h3><textarea class="tin" rows="6" readonly>${esc(txt)}</textarea><div class="row"><a class="b main lnk" href="https://wa.me/?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">Mandar por WhatsApp</a><button class="b" data-x="copy">Copiar</button><button class="b" data-x="close">Cerrar</button></div></div>`;
 d.onclick=e=>{const x=e.target.dataset.x;if(x=='copy'){navigator.clipboard?.writeText(txt).then(()=>e.target.textContent='¡Copiado!').catch(()=>{d.querySelector('textarea').select()})}if(x=='close'||e.target==d)d.remove()};document.body.appendChild(d)}
async function tryOpen(pw){try{const b64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));const pack=await (await fetch('songs.enc')).json();
 const k0=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
 const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(pack.s),iterations:250000,hash:'SHA-256'},k0,{name:'AES-GCM',length:256},false,['decrypt']);
 await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(pack.i)},k,b64(pack.c));return true}catch(_){return false}}

// ---------- Grabar / subir ----------
const MAXA=240,MAXV=90,MAXMB=15;
let REC=null;
function pickMime(kind){const L=kind=='video'?['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp8,opus','video/webm']:['audio/mp4','audio/webm;codecs=opus','audio/webm'];
 for(const m of L)try{if(window.MediaRecorder&&MediaRecorder.isTypeSupported(m))return m}catch(_){}return''}
async function startRec(kind){
 const box=$('recbox');if(!navigator.mediaDevices||!window.MediaRecorder){S.msg='Este navegador no puede grabar. Usa “Subir archivo”.';draw();return}
 let st;try{st=await navigator.mediaDevices.getUserMedia(kind=='video'?{audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:{facingMode:'environment',width:{ideal:640},height:{ideal:480}}}:{audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
 catch(e){S.msg='No me dieron permiso del '+(kind=='video'?'cámara/micrófono':'micrófono')+'. Revísalo en los ajustes del navegador.';draw();return}
 const mime=pickMime(kind),opt={mimeType:mime||undefined,audioBitsPerSecond:kind=='video'?64000:96000};if(kind=='video')opt.videoBitsPerSecond=700000;
 let mr;try{mr=new MediaRecorder(st,opt)}catch(_){mr=new MediaRecorder(st)}
 const chunks=[],t0=Date.now(),max=kind=='video'?MAXV:MAXA;
 REC={st,mr,kind};
 box.innerHTML=`${kind=='video'?'<video id="rlive" playsinline muted autoplay class="media"></video>':''}<p class="recl"><span class="dot"></span> Grabando <b id="rt">0:00</b> / ${Math.floor(max/60)}:${String(max%60).padStart(2,'0')}</p><button class="b main" id="rstop">■ Terminar</button>`;
 if(kind=='video'){$('rlive').srcObject=st}
 const tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);if($('rt'))$('rt').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s>=max)mr.state!='inactive'&&mr.stop()},250);
 mr.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
 mr.onstop=()=>{clearInterval(tick);st.getTracks().forEach(t=>t.stop());REC=null;if(!S.edit||S.edit.k!='adorno')return;
  const blob=new Blob(chunks,{type:mr.mimeType||mime||(kind=='video'?'video/mp4':'audio/mp4')});
  Object.assign(S.edit.d,{blob,tipo:kind,dur:(Date.now()-t0)/1000});render()};
 $('rstop').onclick=()=>mr.state!='inactive'&&mr.stop();
 mr.start(1000);
}
function stopRec(){if(REC){try{REC.mr.onstop=null;REC.mr.state!='inactive'&&REC.mr.stop()}catch(_){}REC.st.getTracks().forEach(t=>t.stop());REC=null}}
function onFile(f){if(!f)return;if(f.size>MAXMB*1048576){S.msg=`El archivo pesa ${(f.size/1048576).toFixed(0)} MB; el máximo es ${MAXMB} MB. Recórtalo o grábalo aquí mismo.`;draw();return}
 readAd();const kind=/^video/.test(f.type)?'video':'audio';const url=URL.createObjectURL(f),el=document.createElement(kind);el.preload='metadata';el.src=url;
 const E=S.edit.d;let ok=false;const done=d=>{if(ok)return;ok=true;URL.revokeObjectURL(url);if(!S.edit||S.edit.d!==E)return;Object.assign(E,{blob:f,tipo:kind,dur:isFinite(d)?d:null});render()};
 el.onloadedmetadata=()=>done(el.duration);el.onerror=()=>done(null);setTimeout(()=>done(null),4000)}
async function saveAdorno(){const E=S.edit.d;if(!E.blob)return;if(!E.titulo){E.titulo=E.seccion+' · '+INSTS[E.inst]}
 const p=$('aprog'),btn=document.querySelector('[data-act=asave]');if(btn)btn.disabled=true;
 const aid=FB.newId('adornos'),me=S.me;
 try{p.textContent='Guardando…';
  await FB.set('adornos/'+aid,{canto:E.canto,inst:E.inst,seccion:E.seccion,titulo:E.titulo,nota:E.nota||'',tipo:E.tipo,mime:E.blob.type||'',bytes:E.blob.size,dur:E.dur||null,partes:0,listo:false,autor:me.nombre,autorPid:me.pid||null,ts:FB.ts()},false);
  const n=await FB.subirMedia(aid,E.blob,f=>p.textContent='Subiendo… '+Math.round(f*100)+'%');
  await FB.update('adornos/'+aid,{partes:n,listo:true});
  try{(await caches.open(CK)).put(ckey(aid),new Response(E.blob,{headers:{'content-type':E.blob.type}}))}catch(_){}
  S.edit=null;S.vinst=E.inst;S.msg='Adorno guardado. Ya lo pueden practicar.';render()}
 catch(e){p.textContent='';S.msg='No se pudo subir ('+(e.code||e)+'). Revisa tu internet e inténtalo otra vez.';if(btn)btn.disabled=false;FB.del('adornos/'+aid).catch(()=>{});draw()}}

// ---------- Reproductor de práctica ----------
const CK='alab-adornos-v1',ckey=id=>location.pathname.replace(/[^/]*$/,'')+'__adorno/'+id;
const URLS={},PLAYERS={};
async function getMedia(a,prog){if(URLS[a.id])return URLS[a.id];
 let blob=null;try{const c=await caches.open(CK),r=await c.match(ckey(a.id));if(r)blob=await r.blob()}catch(_){}
 if(!blob){blob=await FB.bajarMedia(a.id,a.partes,a.mime,prog);try{(await caches.open(CK)).put(ckey(a.id),new Response(blob,{headers:{'content-type':a.mime||blob.type}}))}catch(_){}}
 return URLS[a.id]=URL.createObjectURL(blob)}
async function loadPlayer(id){const a=S.adornos.find(x=>x.id==id);if(!a)return;const box=document.querySelector(`.pl[data-aid="${id}"]`);if(!box)return;
 box.innerHTML='<p class="note">Descargando… <span class="pp">0%</span></p>';
 let url;try{url=await getMedia(a,f=>{const s=box.querySelector('.pp');if(s)s.textContent=Math.round(f*100)+'%'})}catch(e){box.innerHTML='<p class="note">No se pudo descargar. Revisa tu internet.</p><button class="b" data-act="load" data-id="'+id+'">Reintentar</button>';return}
 PLAYERS[id]=PLAYERS[id]||{rate:1,loop:true,A:null,B:null};mountPlayer(a,box,url)}
function mountPlayer(a,box,url){const P=PLAYERS[a.id];
 box.innerHTML=`<${a.tipo=='video'?'video':'audio'} class="media" src="${url}" controls playsinline preload="auto"></${a.tipo=='video'?'video':'audio'}>
 <div class="row pc"><span class="seg2">${[0.5,0.75,1].map(r=>`<button class="b sm" data-r="${r}" aria-pressed="${P.rate==r}">${r==1?'Normal':r==0.75?'Lento':'Muy lento'}</button>`).join('')}</span>
 <label class="chk"><input type="checkbox" data-loop${P.loop?' checked':''}> Repetir</label></div>
 <div class="row pc"><button class="b sm" data-ab="A">Marcar inicio${P.A!=null?' ('+P.A.toFixed(1)+'s)':''}</button><button class="b sm" data-ab="B">Marcar fin${P.B!=null?' ('+P.B.toFixed(1)+'s)':''}</button>${P.A!=null||P.B!=null?'<button class="b sm" data-ab="X">Quitar marcas</button>':''}</div>`;
 const m=box.querySelector('.media');m.playbackRate=P.rate;try{m.preservesPitch=true;m.webkitPreservesPitch=true}catch(_){}
 m.loop=P.loop&&P.A==null&&P.B==null;let counted=false;
 m.addEventListener('timeupdate',()=>{if(P.B!=null&&m.currentTime>=P.B){if(P.loop){m.currentTime=P.A||0}else m.pause()}else if(P.A!=null&&m.currentTime<P.A-0.3)m.currentTime=P.A});
 m.addEventListener('ended',()=>{if(P.loop&&(P.A!=null||P.B!=null)){m.currentTime=P.A||0;m.play().catch(()=>{})}});
 m.addEventListener('play',()=>{if(counted||!S.me.pid)return;counted=true;FB.set('avance/'+S.me.pid,{pid:S.me.pid,nombre:S.me.nombre,t:FB.ts(),esc:{[a.id]:{n:FB.inc(1),t:FB.ts()}}}).catch(()=>{})});
 box.onclick=e=>{const r=e.target.closest('[data-r]'),ab=e.target.closest('[data-ab]');
  if(r){P.rate=+r.dataset.r;m.playbackRate=P.rate;box.querySelectorAll('[data-r]').forEach(x=>x.setAttribute('aria-pressed',x==r))}
  if(ab){const k=ab.dataset.ab;if(k=='X'){P.A=P.B=null}else P[k]=m.currentTime;if(P.A!=null&&P.B!=null&&P.B<=P.A)[P.A,P.B]=[P.B,P.A];const t=m.currentTime,pl=!m.paused;mountPlayer(a,box,url);const m2=box.querySelector('.media');m2.currentTime=k=='B'&&P.A!=null?P.A:t;if(pl)m2.play().catch(()=>{})}};
 box.querySelector('[data-loop]').onchange=e=>{P.loop=e.target.checked;m.loop=P.loop&&P.A==null&&P.B==null}}

// ---------- Después de dibujar ----------
function afterRender(){
 {const so=document.querySelector('#scw .scins .on');if(so)so.parentElement.scrollLeft=Math.max(0,so.offsetLeft-so.parentElement.offsetLeft-30)}
 if(S.toTabs){S.toTabs=0;const t=document.querySelector('#team .ctabs');if(t)scrollTo(0,Math.max(0,t.getBoundingClientRect().top+scrollY-6))}
 const q=$('rq');if(q){q.oninput=()=>{S.q=q.value;clearTimeout(q._t);q._t=setTimeout(()=>{render();const r=$('rq');if(r){r.focus();r.setSelectionRange(r.value.length,r.value.length)}},250)}}
 const f=$('afile');if(f)f.onchange=()=>onFile(f.files[0]);
 const lle=$('lle');if(lle){const pv=()=>{const p=$('lprev');if(p)p.innerHTML=letraHTML({id:'_p',letra:aCorchetes(lle.value)},false)||'<p class="note">Aquí aparece la letra mientras escribes.</p>'};lle.oninput=()=>{clearTimeout(lle._t);lle._t=setTimeout(pv,250)};pv();
  document.querySelectorAll('#team [data-ins]').forEach(b=>b.onclick=e=>{e.preventDefault();const t=b.dataset.ins+':',p=lle.selectionStart??lle.value.length,v=lle.value,pre=v.slice(0,p),post=v.slice(p);const ins=(pre&&!pre.endsWith('\n\n')?(pre.endsWith('\n')?'\n':'\n\n'):'')+t+'\n';lle.value=pre+ins+post;const np=(pre+ins).length;lle.focus();lle.setSelectionRange(np,np);pv()})}
 const pq=$('pq');if(pq){pq.oninput=()=>{S.pq=pq.value;clearTimeout(pq._t);pq._t=setTimeout(()=>{const r=$('pqres');if(r)r.innerHTML=pqResults(pq.dataset.id)},150)}}
 const lq=$('lvq');if(lq){lq.oninput=()=>{S.lvq=lq.value;clearTimeout(lq._t);lq._t=setTimeout(()=>{const r=$('lvres');if(r)r.innerHTML=lvResults()},150)}}
 const ro=$('ro');if(ro)ro.onchange=()=>{S.ro=ro.value;ro.blur();render()};
 const nc=$('lnc');if(nc){nc.oninput=()=>{S.lq=nc.value;clearTimeout(nc._t);nc._t=setTimeout(()=>{readList();const y=scrollY;render();const n2=$('lnc');if(n2){n2.focus();n2.setSelectionRange(n2.value.length,n2.value.length)}scrollTo(0,y)},200)};nc.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();const f=document.querySelector('#lres [data-act=ladd]');if(f)f.click();else{act.ltyp();render()}}}}
 if(S.edit&&S.edit.k=='adorno'&&S.edit.d.blob&&$('recprev')){const E=S.edit.d,u=URL.createObjectURL(E.blob);$('recprev').innerHTML=`<${E.tipo} class="media" src="${u}" controls playsinline></${E.tipo}>`}
 const el=$('elista');if(el)el.onchange=()=>{S.ens.lista=el.value||null;S.ens.canto=null;if(!el.value)S.ens.lista='__none';render()};
 const fe=$('efe');if(fe)fe.onchange=()=>{S.ens.fecha=fe.value};
 // reabrir reproductores que ya estaban cargados
 for(const id in URLS){const box=document.querySelector(`.pl[data-aid="${id}"]`),a=S.adornos.find(x=>x.id==id);if(box&&a&&!box.querySelector('.media'))mountPlayer(a,box,URLS[id])}
}
document.addEventListener('click',async e=>{const b=e.target.closest('#team [data-act]');if(!b||b.tagName=='SELECT'||(b.tagName=='INPUT'&&b.type!='checkbox'))return;
 if(b.tagName=='INPUT'&&!['solo','ltodos','vhide','vtono'].includes(b.dataset.act))return;
 const f=act[b.dataset.act];if(!f)return;if(b.tagName=='BUTTON'||b.tagName=='A')e.preventDefault();
 const r=await f(b);if(r!==false)render()});
document.addEventListener('change',async e=>{const r=e.target.closest('#team select[data-act=urol]');if(!r)return;const u=uById(r.dataset.id);if(!u)return;const rol=r.value;
 if(u.id==S.me.pid&&rol!='admin'&&!confirm('¿Seguro? Vas a dejar de ser Administrador.')){r.value=u.rol||'musico';return}
 try{await FB.set('usuarios/'+u.id,{rol});if(u.uid)await FB.set('cuentas/'+u.uid,{rol});u.rol=rol;S.msg=u.nombre+' ahora es '+ROLES[rol]+'.'+(rol=='encargado'?' Toca Editar para marcar de qué instrumento.':'')+(u.id==S.me.pid?' Sal y vuelve a entrar para ver tus permisos.':'')}catch(err){S.msg='No se pudo cambiar el rol ('+(err.code||err)+').'}render()});
document.addEventListener('change',async e=>{const s=e.target.closest('#team select[data-act=conf]');if(!s)return;
 const pid=s.dataset.p,sec=s.dataset.s,cid=S.ens.canto,v=s.value;
 S.cf[pid]=S.cf[pid]||{c:{}};S.cf[pid].c=S.cf[pid].c||{};S.cf[pid].c[cid]=S.cf[pid].c[cid]||{};if(v==='')delete S.cf[pid].c[cid][sec];else S.cf[pid].c[cid][sec]=+v;
 s.style.setProperty('--c',pctC(v===''?null:+v));
 try{await FB.set('confirma/'+pid,{t:FB.ts(),por:S.me.nombre,c:{[cid]:{[sec]:v===''?FB.del_():+v}}})}catch(err){S.msg='No se guardó ('+(err.code||err)+').';render()}});

// ---------- Arranque ----------
function boot(){
 window.TEAM_OK=true;
 const sync=()=>{const m=window.ALAB&&ALAB.me();S.me=m&&(m.pid||m.google)?m:null;if(S.me&&window.FB)start();render()};
 addEventListener('alab-me',sync);addEventListener('team-show',sync);
 try{S.lfs=+localStorage.getItem('alab_lfs')||18;S.lat=!!localStorage.getItem('alab_lat');S.rmode=localStorage.getItem('alab_rmode')||'lista'}catch(_){}
 try{const pend=localStorage.getItem('alab_llave_pend');const m=window.ALAB&&ALAB.me();if(pend&&window.FB&&m&&m.rol=='admin')FB.set('config/llave',{pw:pend}).then(()=>localStorage.removeItem('alab_llave_pend')).catch(()=>{})}catch(_){}
 if(window.FB)FB.get('config/instrumentos').then(x=>{if(x&&x.lista)applyInst(x.lista);draw()}).catch(()=>{});
 FB.get('config/ajustes').then(a=>{S.solo=!!(a&&a.soloCuentas);S.listasTodos=!!(a&&a.listasTodos);draw()}).catch(()=>{});
 sync();
 try{const v=JSON.parse(localStorage.getItem('alab_sheet')||'{}');let first=!localStorage.getItem('alab_nav1');if((v.view=='team'||(first&&S.me))&&window.ALAB){ALAB.setView('team');if(S.me)localStorage.setItem('alab_nav1','1')}}catch(_){}
}
const go=()=>{if(window.ALAB)boot();else addEventListener('alab-ready',boot,{once:true})};
if(window.FB)go();else{let done=false;const g=()=>{if(!done){done=true;go()}};addEventListener('fb-ready',g,{once:true});setTimeout(g,8000)}

// Deslizar a la izquierda/derecha para pasar de canto cuando se toca la lista
{let tx=null,ty=null;
 addEventListener('touchstart',e=>{tx=null;if(!(S.fs||(S.lnav&&S.canto&&S.tab=='rep'))||e.touches.length!=1||e.target.closest('.hscroll,.mtx-wrap,input,textarea,.pickr,.seg,.fs-top,.fs-list,.scw'))return;tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
 addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;tx=null;
  if(Math.abs(dx)>80&&Math.abs(dy)<60){const bs=document.querySelectorAll(S.fs?'.fsv .lnb':'.lnavb .lnb'),b=dx<0?bs[1]:bs[0];if(b&&!b.disabled)b.click()}},{passive:true})}
