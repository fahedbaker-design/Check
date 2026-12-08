/* ---------- decisions and marks ----------
   1.2.2–1.2.5: Check only gave 0 with a reason. 2.0.0 (Studio bus): documents are graded here again — a quality level (1–5),
   minus length and missing instruction items — and sent to Marks. Image-only submissions are graded in Grade.
   Stored per assignment in b.grade (req, released, final, qv, minW, maxW, lenP, overP, items, itemPen, cap, qNext); per student in s.g (zero, why, q, ck). */
const G_REQ={docx:false,pptx:false,photos:0,noPdfOnly:false};
const G_DEF=()=>({req:Object.assign({},G_REQ),released:''});
/* fills what is missing in place (never replaces the object, so a dialog can keep a reference) */
const gcfg=b=>{b=b||curB();if(!b)return G_DEF();const g=b.grade||(b.grade={});if(!g.req||typeof g.req!=='object')g.req={};for(const k in G_REQ)if(g.req[k]==null)g.req[k]=G_REQ[k];if(g.released==null)g.released='';return g};
const hasReq=()=>false;
/* what the assignment asked for and is missing in this submission */
/* 2.2.0: hand-in rules removed (Check reads Word and text PDFs alike); stored rules are kept but no longer used */
function complianceOf(s,b){return[];const B=b||curB();if(B&&B.quiz)return[];const q=gcfg(B).req,miss=[],has=k=>s.files.some(f=>f.kind===k&&!f.err);
  if(q.docx&&!has('docx'))miss.push(t('needDocx'));if(q.pptx&&!has('pptx')&&!has('odp'))miss.push(t('needPptx'));
  const cam=s.files.filter(f=>f.tech&&f.tech.img&&(f.tech.make||f.tech.model)).length;if(+q.photos&&cam<+q.photos)miss.push(t('needPhotos')(cam,+q.photos));
  const txt=s.files.filter(f=>['html','docx','pptx','odp','txt','pdf','quiz'].includes(f.kind));if(q.noPdfOnly&&txt.length&&txt.every(f=>f.kind==='pdf'))miss.push(t('needNoPdf'));
  return miss}
/* grading settings with their defaults (all scale with the full mark) */
const gF=g=>num(g.final)&&g.final>0?g.final:10;
const QDEF=[9,8,7,6,4];
const qVals=g=>Array.isArray(g.qv)&&g.qv.length===5&&g.qv.every(num)?g.qv:QDEF.map(v=>r05(v*gF(g)/10));
const lenP=g=>Array.isArray(g.lenP)&&g.lenP.length===3&&g.lenP.every(num)?g.lenP:[.05,.15,.3].map(v=>Math.max(.5,r05(v*gF(g))));
const overP=g=>num(g.overP)?g.overP:Math.max(.5,r05(.05*gF(g)));
const itemPen=g=>num(g.itemPen)?g.itemPen:Math.max(.5,r05(gF(g)/10));
/* a submission with images or scanned PDFs only (no text layer): Grade marks it, not Check */
const imgOnly=s=>!s.files.some(f=>f.paras&&f.paras.length)&&s.files.some(f=>f.kind==='img'||f.kind==='imgin'||(f.kind==='pdf'&&f.tech&&(f.tech.noText||f.tech.scanned)));
const NORMT=x=>' '+nrm(x).join(' ')+' ';
const stuText=s=>s.files.flatMap(f=>f.paras||[]).join('\n');
const TXC=new Map();
/* instruction items: found when any of its keywords starts a word in the text; the teacher can switch each one by hand */
function itemsOf(s,g){const it=g.items||[];if(!it.length)return[];const ck=(s.g&&s.g.ck)||{};let txt=TXC.get(s);if(txt==null){txt=NORMT(stuText(s));TXC.set(s,txt)}
  return it.map((x,i)=>{if(ck[i]!=null)return{i,n:x.n,miss:!!ck[i],set:true};const ks=String(x.k||'').split(/[,،\n]/).map(z=>nrm(z).join(' ')).filter(Boolean);
    return{i,n:x.n,miss:ks.length?!ks.some(k=>txt.includes(' '+k)):false,set:false,auto:ks.length>0}})}
function lenOf(r,g){const w=r?r.words:0,mn=+g.minW||0,mx=+g.maxW||0,P=lenP(g);
  if(mn>0&&w<mn){const q=w/mn;return q>=.73?{p:P[0],k:'gLen1'}:q>=.4?{p:P[1],k:'gLen2'}:{p:P[2],k:'gLen3'}}
  if(mx>0&&w>mx*1.25)return{p:overP(g),k:'gOver'};return null}
/* the decision and mark of one student: {m (null = not graded yet), zero, q, steps[]} */
function gradeOf(s,r){r=r||res(s.id);const g=s.g||{},G=gcfg();
  if(g.zero)return{m:0,zero:g.zero,steps:[t('zeroWhy')[g.zero]+(g.why?': '+g.why:'')]};
  if(imgOnly(s))return{m:null,img:true,steps:[tr('ملف مصوّر بلا نص: يُصحَّح في Grade','Image-only submission: grade it in Grade')]};
  if(!num(g.q)||g.q<0||g.q>4)return{m:null,steps:[]};
  const F=gF(G),qv=qVals(G),steps=[`${t('QL')[g.q]} · ${fmt(qv[g.q])}`];let m=qv[g.q];
  const ln=lenOf(r,G);if(ln){m-=ln.p;steps.push(`− ${fmt(ln.p)} · ${t(ln.k)} (${r?r.words:0} ${t('words')})`)}
  const miss=itemsOf(s,G).filter(x=>x.miss);if(miss.length){const p=miss.length*itemPen(G);m-=p;steps.push(`− ${fmt(p)} · ${t('gMiss')}: ${miss.map(x=>x.n).join('، ')}`)}
  if(num(G.cap)&&r&&(r.level==='rev'||r.level==='high')&&m>G.cap){m=G.cap;steps.push(`${t('gCap')} ${fmt(G.cap)}`)}
  m=clamp(r05(m),0,F);return{m,q:g.q,steps}}
const isUnread=r=>r.level==='none'||r.en;
function massZero(kind){const L2=S.subs.filter(s=>{const r=res(s.id);return kind==='ai'?r.level==='high':kind==='comply'?complianceOf(s).length>0:isUnread(r)&&!imgOnly(s)});if(!L2.length){toast(t('noneToZero'));return}
  ask((kind==='ai'?t('zHighQ'):kind==='comply'?t('zComplyQ'):t('zUnQ'))(L2.length)+'\n'+L2.slice(0,12).map(s=>s.name).join('، ')+(L2.length>12?'…':''),[['y',t('zeroAll'),'danger']]).then(a=>{if(!a)return;
    for(const s of L2)s.g=Object.assign({},s.g,{zero:kind,why:kind==='comply'?complianceOf(s).join('، '):''});save();renderAll();remindMarks();toast(t('zDone')(L2.length))})}
function topReasons(r,n=3){const L2=[];for(const x of r.tech)if(x.pts)L2.push({pts:x.pts,txt:t('T')[x.k]?t('T')[x.k](x.arg):x.k});for(const x of r.reasons)if(Math.round(x.pts))L2.push({pts:x.pts,txt:t('S')[x.k]+(x.ex.length?': '+x.ex.slice(0,2).join('، '):'')});
  L2.sort((a,b)=>r.level==='low'?a.pts-b.pts:b.pts-a.pts);return L2.slice(0,n)}
/* progress of the open assignment: students Check grades (not image-only) and those with a decision */
function prog(){const all=S.subs.filter(s=>!imgOnly(s)),done=all.filter(s=>gradeOf(s).m!=null).length;return{done,all:all.length,pc:all.length?Math.round(done/all.length*100):0,img:S.subs.length-all.length}}
