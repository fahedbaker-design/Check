/* ======================================================================
   Interface on Studio Core
   ====================================================================== */
const STR={
  nav:['التنقل','Navigator'],navD:['إظهار لوحة المساقات والطلاب أو إخفاؤها','Show or hide the courses and students panel'],
  menu:['القائمة','Menu'],menuD:['الإعدادات، المظهر، اللغة، الاختصارات','Settings, appearance, language, shortcuts'],
  tText:['النص','Text'],tSim:['التشابه','Similarity'],
  prevSt:['الطالب السابق','Previous student'],prevStD:['↑','↑'],nextSt:['الطالب التالي','Next student'],nextStD:['↓','↓'],
  import:['استيراد','Import'],importD:['ملف ZIP من المودل (تنزيل جميع التسليمات) أو ملفات منفردة؛ ثم تختار المساق والتكليف','A Moodle ZIP (Download all submissions) or single files; then choose the course and assignment'],importW:['استيراد','Import'],
  export:['تصدير التكليف','Export the assignment'],exportD:['ورقة تقييم المودل، قائمة الأصفار، CSV، تقرير PDF','Moodle worksheet, zeros list, CSV, PDF report'],
  legA:['المؤشرات الآلية','Machine signs'],legAD:['إظهار أو إخفاء التلوين الأحمر في النص','Show or hide the red highlights in the text'],legAw:['آلي','Machine'],
  legH:['المؤشرات البشرية','Human signs'],legHD:['إظهار أو إخفاء التلوين الأخضر في النص','Show or hide the green highlights in the text'],legHw:['بشري','Human'],
  asgSet:['إعدادات التكليف','Assignment settings'],asgSetD:['الاسم والمساق، شروط التسليم، التصحيح والخصومات','Name and course, hand-in rules, marking and deductions'],
  toMarks:['إرسال إلى Marks','Send to Marks'],toMarksD:['يرسل درجات من اكتمل قرارهم إلى عمود في Marks','Sends the marks of the students with a decision to a Marks column'],
  sortBy:['الترتيب','Sort'],sortByD:['حسب المؤشر أو الاسم أو الكلمات أو الدرجة','By score, name, words or mark'],
  filterBy:['التصفية','Filter'],filterByD:['حسب المستوى أو الإفصاح أو التصحيح','By level, disclosure or marking'],
  zHighK:['صفر للمرتفعين','Zero the high ones'],zHighKD:['صفر لكل من مؤشره مرتفع، بعد التأكيد','Zero for everyone with a high score, after confirming'],
  zUnK:['صفر لغير المقروءة','Zero the unreadable'],zUnKD:['بلا نص، أو PDF تالف، أو بالإنجليزية (لا يشمل الصور: تُصحَّح في Grade)','No text, broken PDF or English (images are graded in Grade)']
};
/* guidance behind a small info icon: tap → bubble (user rule 2026-12-08) */
const INF=txt=>`<button class="inf" data-info="${esc(txt)}" aria-label="${esc(tr('شرح','Explanation'))}">${Studio.ic('info')}</button>`;
function infoBub(el){const old=$('#bub');if(old){const same=old.dataset.for===el.dataset.info;old.remove();if(same)return}const b=document.createElement('div');b.id='bub';b.className='bub txt';b.dataset.for=el.dataset.info;b.dir=L.dir;b.textContent=el.dataset.info;document.body.appendChild(b);
  const r=el.getBoundingClientRect(),w=b.offsetWidth,h=b.offsetHeight;let x=r.left+r.width/2-w/2;x=clamp(x,8,innerWidth-w-8);let y=r.bottom+6;if(y+h>innerHeight-8)y=r.top-h-6;b.style.left=x+'px';b.style.top=y+'px'}
const S_SORT={score:['المؤشر','Score'],name:['الاسم','Name'],words:['الكلمات','Words'],mark:['الدرجة','Mark']};
const fName=k=>k==='disc'?t('fDisc'):k==='todo'?tr('بلا قرار','No decision'):k==='done'?tr('بقرار','With a decision'):k==='img'?tr('مصوّر (Grade)','Images (Grade)'):(t('lv')[k]||k);

/* rows of the Navigator's student list: search, filter, sort */
/* 2.3.0: the chosen section (Marks roster: courses[].stu [{sid,name,sec}]) — a student is matched by university id, then by name */
const nName=x=>String(x||'').normalize('NFKD').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim().toLowerCase();
function secOf(s){return secOfB(curB(),s)}
/* the sections the assignment's students are in (Marks roster); one section → the assignment is that section's, else all (''),
   unless set by hand in the assignment settings (b.secMan) */
function secsIn(b){const set=new Set();if(!b)return[];for(const s of b.subs){const x=secOfB(b,s);if(x)set.add(x)}return[...set].sort((a,c)=>a.localeCompare(c,'en',{numeric:true}))}
function secOfB(b,s){const c=coMatch(b),R=c&&c.stu||[];if(!R.length)return null;const sid=String(s.sid||'').trim(),n=nName(s.name),m=(sid&&R.find(x=>String(x.sid)===sid))||R.find(x=>nName(x.name)===n);return m?String(m.sec||''):null}
function secAuto(b){if(!b||b.secMan)return;const L=secsIn(b),v=L.length===1?L[0]:'';if(b.sec!==v){b.sec=v;save()}}
function rows(){let L2=S.subs.map(s=>({s,r:res(s.id)})).filter(x=>x.r);if(UI.sec)L2=L2.filter(x=>secOf(x.s)===UI.sec);const q=String(UI.q||'').trim().toLowerCase();
  if(q)L2=L2.filter(x=>x.s.name.toLowerCase().includes(q)||String(x.s.sid||'').includes(q));
  const cnt={all:L2.length,high:0,rev:0,low:0,none:0,disc:0,todo:0,done:0,img:0};
  for(const x of L2){cnt[x.r.level]++;if(x.r.disc)cnt.disc++;if(imgOnly(x.s))cnt.img++;else if(gradeOf(x.s,x.r).m==null)cnt.todo++;else cnt.done++}
  const f=UI.filter;if(f==='disc')L2=L2.filter(x=>x.r.disc);else if(f==='img')L2=L2.filter(x=>imgOnly(x.s));else if(f==='todo')L2=L2.filter(x=>!imgOnly(x.s)&&gradeOf(x.s,x.r).m==null);else if(f==='done')L2=L2.filter(x=>gradeOf(x.s,x.r).m!=null);else if(f!=='all')L2=L2.filter(x=>x.r.level===f);
  const k=UI.sort,d=UI.dir,cmp=new Intl.Collator(UI.lang,{numeric:true}).compare;
  L2.sort((a,b)=>{let v=0;if(k==='name')v=cmp(a.s.name,b.s.name);else if(k==='words')v=a.r.words-b.r.words;else if(k==='files')v=a.s.files.length-b.s.files.length;else if(k==='mark'){const ma=gradeOf(a.s,a.r).m,mb=gradeOf(b.s,b.r).m;v=(ma??-1)-(mb??-1)}else v=(a.r.score??-1)-(b.r.score??-1);return v*d||cmp(a.s.name,b.s.name)});
  return{L2,cnt}}
const curSt=()=>S.subs.find(x=>x.id===S.cur)||null;

/* ---------- 2.3.0: institution › term › course, the one tree of Grade, Check and Marks (Studio Core 1.14.0).
   Marks owns the tree and publishes it in organize-inbox/marks-index.json; Check keeps a copy so it works offline.
   An assignment belongs to a Marks course by b.cid (or its Marks column link, or the same code / name); courses in no term (and terms in no institution) stand at the top level as pages. ---------- */
const IDXK='check-marks-index';let IDX=null;try{IDX=JSON.parse(localStorage.getItem(IDXK)||'null')}catch(e){}
let idxErr='';   /* why the tree from Marks could not be read (shown in the Navigator) */
async function loadIdx(){if(!navigator.onLine||!Studio.gh().token)return;try{const f=await Studio.ghFile(BUS_IDX);idxErr='';if(!f.text)return;const o=JSON.parse(f.text);
  if(JSON.stringify(o)===JSON.stringify(IDX))return;IDX=o;try{localStorage.setItem(IDXK,f.text)}catch(e){}if(started)renderAll()}catch(e){idxErr=String(e&&e.message||e);if(started)renderNav()}}
const nkey=x=>String(x||'').trim().toLowerCase().replace(/\s+/g,'');
const idxCo=()=>IDX&&IDX.courses||[];
const coName=c=>c.name||c.code||'';
function coMatch(b){if(!b)return null;const L=idxCo(),id=b.cid||(b.mk&&b.mk.course);if(id){const c=L.find(x=>x.id===id);if(c)return c}
  const k=nkey(b.course);return k?L.find(x=>nkey(x.code)===k||nkey(x.name)===k)||null:null}
const coKey=b=>{const c=coMatch(b);return c?'c:'+c.id:'x:'+(b&&b.course||'')};
const coOf=b=>b?coKey(b):'';
function coLabel(key){if(!key)return t('noCourse');if(key.startsWith('c:')){const c=idxCo().find(x=>'c:'+x.id===key);if(c)return coName(c)}return key.slice(2)||t('noCourse')}
const bOfCo=key=>S.batches.filter(b=>coKey(b)===key);
/* every course: Marks' first (with its term), then the ones only Check knows */
function coList(){const T=IDX&&IDX.terms||[],L=[],seen=new Set();
  for(const c of idxCo()){const tm=T.find(x=>x.id===c.term);L.push({v:'c:'+c.id,t:coName(c)+(tm?' · '+tm.name:'')});seen.add('c:'+c.id)}
  for(const b of S.batches){const k=coKey(b);if(!seen.has(k)){seen.add(k);L.push({v:k,t:coLabel(k)})}}
  return L}
/* the assignment takes the course: a Marks course by its id, otherwise the typed name */
function setCo(b,key){const c=key.startsWith('c:')&&idxCo().find(x=>'c:'+x.id===key);if(c){b.course=c.code||c.name;b.cid=c.id}else{b.course=key.slice(2);delete b.cid}}
function treeNodes(){const I=IDX&&IDX.insts||[],T=IDX&&IDX.terms||[],C=idxCo(),iid=new Set(I.map(x=>x.id)),tid=new Set(T.map(x=>x.id));
    /* 2.5.0 (user 2026-12-10): course › assignment. A course row chooses the course, its chevron folds its assignments; an assignment row opens it.
     Sections are not a place: an assignment belongs to its course, and to a section only through its students (secAuto) */
  const asg=b=>{const p=progOf(b);return{id:'b:'+b.id,t:b.name,ic:'clipboard-check',n:(b.sec?b.sec+' · ':'')+(p.all?p.done+'/'+p.all:'')}};
  /* every course is a drop target (kids, even empty; pick = its row still chooses it); only assignments move. Courses and assignments have a press-and-hold menu; institution and term rows do not (noSet) */
  const withAsg=(key,t)=>({id:key,t,ic:'file',pick:true,kids:bOfCo(key).map(asg)});
  const co=c=>withAsg('c:'+c.id,coName(c));
  const term=tm=>({id:'t:'+tm.id,t:tm.name,noSet:true,kids:C.filter(c=>c.term===tm.id).map(co)});
  const out=I.map(i=>({id:'i:'+i.id,t:i.name,logo:i.logo,noSet:true,kids:T.filter(x=>x.inst===i.id).map(term)}));
  out.push(...T.filter(x=>!iid.has(x.inst)).map(term));   /* a term or a course in no institution stands at the top level */
  const loose=C.filter(c=>!tid.has(c.term)).map(co),seen=new Set(C.map(c=>'c:'+c.id));
  for(const b of S.batches){const k=coKey(b);if(!seen.has(k)){seen.add(k);loose.push(withAsg(k,coLabel(k)))}}
  out.push(...loose);
  return out}
function pickCo(key){UI.co=key;UI.sec=null;uiSave();const L=bOfCo(key),last=(UI.lastB||{})[key],b=L.find(x=>x.id===last)||L[L.length-1];
  S.b=b?b.id:null;S.cur=null;S.pair=null;S.view='text';UI.filter='all';UI.q='';runAll();save();renderAll()}
/* institution and term have only a name, renamed in Marks; in Check their rows only fold */
/* the panel button shows or hides the Navigator column (remembered; in portrait it opens over the text) */
/* progress of any assignment (prog() counts the open one) */
function progOf(b){const all=b.subs.filter(s=>!imgOnly(s));return{done:all.filter(s=>s.g&&(s.g.zero||num(s.g.q)&&s.g.q>=0&&s.g.q<=4)).length,all:all.length}}
function navOpen(on,keep){$('#navPane').hidden=!on;if(keep)return;UI.navOn=!!on;uiSave()}
/* the one «إضافة»: a new assignment, or more submissions for the open one */
const addItems=()=>[{t:tr('تكليف','Assignment'),act:()=>{UI.addMode='new';$('#fIn').click()}}].concat(curB()?[{t:tr('تسليمات','Submissions'),act:()=>{UI.addMode='add';$('#fIn').click()}}]:[]);

/* ---------- Navigator: courses (tree) → assignment → students ---------- */
function stListHtml(L2){return L2.map(({s,r})=>{const g=gradeOf(s,r);return `<button class="s-li${s.id===S.cur&&S.view==='text'?' on':''}" data-stu="${s.id}"><i class="dot" style="background:${lvColor(r.level)}"></i><span class="l" dir="auto">${esc(s.name)}</span>${r.disc?`<i class="ds" title="${esc(t('fDisc'))}"></i>`:''}<span class="sc">${r.score??'—'}</span><span class="mk${g.zero?' z':g.m==null?' e':''}">${g.img?Studio.ic('image'):g.m==null?'—':fmt(g.m)}</span></button>`}).join('')||`<div class="s-hint" style="padding-inline:8px">${esc(tr('لا أحد في هذه القائمة','Nobody in this list'))}</div>`}
function renderNav(){const nb=$('#navBody'),B0=curB(),keep=$('.stl',nb),sy=keep?keep.scrollTop:0,focusQ=document.activeElement&&document.activeElement.id==='q',nodes=treeNodes();
  /* the tree starts at the top of the card: no title row, no fold (Studio Core rule 9) */
  /* 2.7.1: an app installed on the home screen keeps its own storage, so Check may lack the GitHub key that Grade has.
     Without it the tree from Marks never arrives: ask for the key here, where the tree should be */
  const noKey=!Studio.gh().token,bad=!noKey&&/401|403|404/.test(idxErr);
  let h=noKey||bad?`<div class="s-sec"><div class="s-hint">${esc(noKey?tr('لتظهر المؤسسات والفصول والمساقات من Marks، الصق مفتاح GitHub (نفس مفتاح Grade وOrganize).','To show the institutions, terms and courses from Marks, paste the GitHub key (the same key as Grade and Organize).'):tr('مفتاح GitHub لا يعمل ('+idxErr+'). الصق مفتاحًا صالحًا.','The GitHub key does not work ('+idxErr+'). Paste a valid key.'))}</div>
    <div class="prow"><label class="s-field" style="flex:1"><input type="password" data-key id="ghTok" autocomplete="off" spellcheck="false" placeholder="github_pat_…"></label><button class="s-btn w f" id="ghOk">${esc(tr('ربط','Link'))}</button></div></div>`:'';
  h+=`<div class="s-sec" data-sec="n-co">${nodes.length?'<div id="coTree"></div>':`<div class="s-hint">${esc(tr('المساقات تظهر هنا من Marks، أو بعد أول استيراد بزر «إضافة».','Courses come here from Marks, or after the first import with «Add».'))}</div>`}</div>`;
  if(!B0){if(UI.co)h+=SEC(tr('التكليف','Assignment'),'',`<div class="s-hint">${esc(tr('لا تكليفات في هذا المساق بعد. أضفها بزر «إضافة».','No assignments in this course yet. Add them with «Add».'))}</div>`,'n-asg');
    finishNav(nb,h,nodes);return}
  const p=prog(),mk=B0.mk?`${B0.mk.cname||''} · ${B0.mk.colname||''}`:'',sent=B0.mkSent?new Date(B0.mkSent.at):null;
  /* the open assignment (chosen in the tree): its settings and export in the section title */
  h+=SEC(B0.name+(B0.sec?' · '+tr('شعبة ','Section ')+B0.sec:'')+' · '+p.done+'/'+p.all,B('sliders-horizontal','asgSet','asgSet')+B('upload','export','export'),
    `<div class="prog"><i style="width:${p.pc}%"></i></div>
     <div class="s-list"><button class="s-li${S.view==='sim'||S.view==='pair'?' on':''}" data-act="simView"><span class="l">${esc(tr('التشابه بين الطلاب','Similarity between students'))}</span><span class="n">${SIM.pairs.length}</span></button></div>
     <div class="mkrow"><span class="s-hint">${esc(mk?'Marks: '+mk:tr('غير مرتبط بعمود في Marks','Not linked to a Marks column'))}${sent?esc(tr(' · أُرسل ',' · sent ')+sent.toLocaleDateString('en-GB')+(B0.mkSent.n?` (${B0.mkSent.n})`:'')):''}${B0.mkPend?esc(tr(' · بانتظار الإنترنت',' · waiting to go online')):''}</span>${B('send','toMarks','marks','',' id="bMarks"')}</div>`,'n-asg');
  const{L2,cnt}=rows();
  h+=SEC(tr('الطلاب','Students')+' · '+(L2.length!==S.subs.length?L2.length+'/':'')+S.subs.length,B('arrow-down-wide-narrow','sortBy','sort')+B('filter','filterBy','filter',UI.filter!=='all'?'on':''),
    `${secSeg(B0)}<label class="s-field"><span class="k">${Studio.ic('search')}</span><input type="search" id="q" value="${esc(UI.q||'')}" placeholder="${esc(t('search'))}" autocomplete="off" enterkeyhint="search"></label>
     ${UI.filter!=='all'?`<div class="fl"><button data-filter="all"${T(tr('إلغاء التصفية','Clear the filter'),'')}>${esc(fName(UI.filter))}<i>${cnt[UI.filter]??''}</i> ✕</button></div>`:''}
     <div class="s-list stl" id="stl">${stListHtml(L2)}</div>`,'n-st');
  finishNav(nb,h,nodes);updMarksBtn();
  const st=$('.stl',nb);if(st){st.scrollTop=sy;const on=$('.s-li.on',st);if(on&&!keep)on.scrollIntoView({block:'nearest'})}
  if(focusQ){const q=$('#q');q.focus();try{q.setSelectionRange(q.value.length,q.value.length)}catch(e){}}}
/* the section filter above the students (core .s-seg): only when the assignment is for more than one section */
function secSeg(b){const L=b&&!b.sec?secsIn(b):[];if(L.length<2){UI.sec=null;return''}if(UI.sec&&!L.includes(UI.sec))UI.sec=null;
  return `<div class="s-seg" id="secSeg">${[''].concat(L).map(x=>`<button data-v="${esc(x)}"${(UI.sec||'')===x?' class="on"':''}>${esc(x||tr('الكل','All'))}</button>`).join('')}</div>`}
document.addEventListener('change',e=>{if(e.target.id==='secSeg'){UI.sec=(e.detail&&e.detail.value)||null;S.cur=null;renderAll()}});
/* 2.7.0 (user 2026-12-10): a course's press-and-hold menu «الإعدادات · حذف» */
function coSettings(key){const c=key.startsWith('c:')&&idxCo().find(x=>'c:'+x.id===key),L=bOfCo(key),T=IDX&&IDX.terms||[],tm=c&&T.find(x=>x.id===c.term);
  const V=(l,v)=>`<div class="s-val"><span class="l">${esc(l)}</span><span class="v" dir="auto">${esc(v)}</span></div>`;
  if(c){Studio.sheet({title:tr('إعدادات المساق','Course settings'),body:`<div class="s-sec">${V(tr('الاسم','Name'),coName(c))}${c.code?V(tr('الرمز','Code'),c.code):''}${V(tr('الفصل','Term'),tm?tm.name:tr('بلا فصل','No term'))}${(c.secs||[]).length?V(tr('الشعب','Sections'),c.secs.join(' · ')):''}${V(tr('التكليفات','Assignments'),L.length)}
    <div class="s-hint">${esc(tr('اسم المساق وفصله وشعبه تُعدَّل في Marks.','The course name, term and sections are edited in Marks.'))}</div></div>`});return}
  /* a course only Check knows: its name is the one setting */
  Studio.sheet({title:tr('إعدادات المساق','Course settings'),body:`<div class="s-sec"><label class="s-field"><span class="k">${esc(tr('الاسم','Name'))}</span><input type="text" id="coNm" value="${esc(key.slice(2))}" dir="auto"></label>${V(tr('التكليفات','Assignments'),L.length)}</div>`,
    foot:`<span class="sp"></span><button class="s-btn w f" id="coOk">${esc(tr('حفظ','Save'))}</button>`});
  const ok=$('#coOk');if(ok)ok.onclick=()=>{const n=($('#coNm').value||'').trim();if(n&&n!==key.slice(2)){L.forEach(b=>setCo(b,'x:'+n));if(UI.co===key)UI.co='x:'+n;save()}Studio.closeSheet();renderAll()}}
async function coDelete(key){const L=bOfCo(key),fromMarks=key.startsWith('c:');
  const q=fromMarks?tr(`حذف تكليفات «${coLabel(key)}» من Check (${L.length})؟ المساق نفسه يبقى، لأنه من Marks.`,`Delete the assignments of «${coLabel(key)}» from Check (${L.length})? The course itself stays: it comes from Marks.`)
    :tr(`حذف المساق «${coLabel(key)}» وتكليفاته (${L.length}) من Check؟`,`Delete the course «${coLabel(key)}» and its assignments (${L.length}) from Check?`);
  if(fromMarks&&!L.length){toast(tr('لا تكليفات في هذا المساق. المساق نفسه يُحذف من Marks.','No assignments in this course. The course itself is deleted in Marks.'));return}
  if(!await ask(q,[['y',tr('حذف','Delete'),'danger']]))return;
  const ids=new Set(L.map(b=>b.id));S.batches=S.batches.filter(b=>!ids.has(b.id));if(ids.has(S.b)){S.b=null;S.cur=null}if(UI.co===key&&!fromMarks)UI.co=null;
  save();if(!S.batches.length)await wipe();runAll();renderAll();toast(t('deleted'))}
async function asgDelete(id){const b=S.batches.find(x=>x.id===id);if(!b)return;
  if(!await ask(t('confirmDelB')+' «'+b.name+'»',[['y',tr('حذف','Delete'),'danger']]))return;
  S.batches=S.batches.filter(x=>x.id!==id);if(S.b===id){S.b=null;S.cur=null}save();if(!S.batches.length)await wipe();runAll();renderAll();toast(t('deleted'))}
function moveAsg(id,key){const b=S.batches.find(x=>x.id===id);if(!b||key===coKey(b))return;setCo(b,key);delete b.sec;delete b.secMan;   /* the section is found again in the new course */
  if(b.id===S.b){UI.co=key;UI.sec=null}save();renderAll();toast(tr('نُقل إلى ','Moved to ')+coLabel(key))}
function finishNav(nb,h,nodes){nb.innerHTML=h;{const ok=$('#ghOk',nb);if(ok)Studio.secret($('#ghTok',nb));if(ok)ok.onclick=async()=>{const v=($('#ghTok',nb).value||'').trim();if(!v)return;Studio.setGh(v);idxErr='';ok.disabled=true;await loadIdx();renderNav();if(!idxErr)toast(tr('تم الربط','Linked'))}}const tr0=$('#coTree',nb);
  if(tr0)Studio.tree(tr0,nodes,{key:'check-co',sel:S.b&&curB()?'b:'+S.b:UI.co,onPick:nd=>{const id=nd.id;
    if(id.startsWith('b:')){UI.sec=null;uiSave();if(id.slice(2)===S.b)renderAll();else openBatch(id.slice(2));return}
    pickCo(id)},
    /* 2.6.0 (user 2026-12-10): an assignment moves to another course by dragging it onto the course, or «نقل» in its press-and-hold menu */
    canDrop:(nd,t)=>nd.id.startsWith('b:')&&!!t&&/^[cx]:/.test(t.id)&&t.id!==coKey(S.batches.find(b=>'b:'+b.id===nd.id)),
    onMove:(nd,t)=>{if(t)moveAsg(nd.id.slice(2),t.id)},
    menu:nd=>/^[cx]:/.test(nd.id)?[{ic:'sliders-horizontal',t:tr('الإعدادات','Settings'),act:()=>coSettings(nd.id)},'-',{ic:'trash-2',t:tr('حذف','Delete'),bad:true,act:()=>coDelete(nd.id)}]:nd.id.startsWith('b:')?[{ic:'sliders-horizontal',t:tr('الإعدادات','Settings'),act:()=>{const id=nd.id.slice(2);if(id!==S.b)openBatch(id);openAsg()}},{ic:'move',t:tr('نقل','Move'),act:()=>{const b=S.batches.find(x=>x.id===nd.id.slice(2)),r=$(`[data-tid="${nd.id}"]`,tr0);if(b)Studio.select(r,coList().filter(x=>x.v!==coKey(b)),'',v=>moveAsg(b.id,v))}},'-',{ic:'trash-2',t:tr('حذف','Delete'),bad:true,act:()=>asgDelete(nd.id.slice(2))}]:[]});
  Studio.icons(nb);Studio.apply(nb)}
function openBatch(id){if(id===S.b)return;S.b=id;UI.sec=null;S.cur=null;S.pair=null;if(S.view==='pair')S.view='sim';UI.filter='all';UI.q='';runAll();save();renderAll()}
function pickSort(btn){Studio.pop(btn,Object.keys(S_SORT).map(k=>({t:tr(...S_SORT[k])+(UI.sort===k?(UI.dir<0?'  ↓':'  ↑'):''),on:UI.sort===k,act:()=>{if(UI.sort===k)UI.dir=-UI.dir;else{UI.sort=k;UI.dir=k==='name'?1:-1}uiSave();renderNav()}})))}
function pickFilter(btn){const{cnt}=rows(),ks=['all','high','rev','low','none','disc','-','todo','done','img'];
  Studio.pop(btn,ks.filter(k=>k==='-'||k==='all'||k==='high'||k==='rev'||k==='low'||cnt[k]||UI.filter===k).map(k=>k==='-'?'-':{t:(k==='all'?t('all'):fName(k))+'  · '+(cnt[k]??0),sw:k in LVC?LVC[k]:k==='disc'?'#b07800':null,on:UI.filter===k,act:()=>{UI.filter=k;uiSave();renderNav()}}).filter((x,i,a)=>!(x==='-'&&(i===a.length-1||a[i+1]==='-'))))}

/* ---------- Properties ---------- */
const lvChip=r=>`<span class="chip lv-${r.level}">${esc(t('lv')[r.level])}</span>`;
function renderPanel(){const p=$('#panel'),B0=curB(),s=curSt(),sp=S.pair!=null&&SIM.pairs[S.pair];let h='';
  if(!B0)h+=SEC(tr('لا تكليف','No assignment'),INF(tr('استورد ملف ZIP من المودل أو ملفات منفردة بزر «إضافة».','Import a Moodle ZIP or single files with «Add».')),'');
  else if((S.view==='sim'||S.view==='pair')&&sp)h+=pairPanel(sp);
  else if(S.view==='text'&&s)h+=stuPanel(s,res(s.id));
  else h+=asgPanel(B0);
  p.innerHTML=h;Studio.icons(p);Studio.apply(p);
  const n=$('#note',p);if(n)n.addEventListener('input',()=>{const s2=curSt();if(s2){s2.note=n.value;save()}})}
function asgPanel(b){const{cnt}=rows(),all=S.subs.length,zeros=S.subs.filter(s=>s.g&&s.g.zero).length,pr=prog(),nHigh=S.subs.filter(s=>res(s.id).level==='high').length,nUn=S.subs.filter(s=>isUnread(res(s.id))&&!imgOnly(s)).length;
  const lvl=['high','rev','low','none'].filter(k=>k!=='none'||cnt.none).map(k=>`<span><i style="background:${LVC[k]}"></i>${esc(t('lv')[k])}</span><span>${S.subs.filter(s=>res(s.id).level===k).length}</span>`).join('');
  let h=SEC((b.course?b.course+' · ':'')+b.name,INF(t('disc')),`<div class="cnts">${lvl}${S.subs.some(s=>res(s.id).disc)?`<span><i style="background:#b07800"></i>${esc(t('fDisc'))}</span><span>${S.subs.filter(s=>res(s.id).disc).length}</span>`:''}</div>
    <div class="cnts" style="border-top:1px solid var(--line);padding-top:8px"><span>${esc(tr('بقرار أو درجة','With a decision or mark'))}</span><span>${pr.done}/${pr.all}</span><span>${esc(t('zerosN'))}</span><span>${zeros}</span>${pr.img?`<span>${esc(tr('مصوّر، يُصحَّح في Grade','Images, graded in Grade'))}</span><span>${pr.img}</span>`:''}</div>`,'a-sum');
  h+=SEC(tr('الأصفار','Zeros'),INF(tr('ترجع أي طالب من لوحته: «مسح القرار».','Undo any student from their panel: “Clear decision”.')),`<div class="acts"><button class="s-btn w" data-act="zHigh" data-tk="zHighK"><span>${esc(t('zHigh'))}</span><span class="n">${nHigh}</span></button><button class="s-btn w" data-act="zUn" data-tk="zUnK"><span>${esc(t('zUn'))}</span><span class="n">${nUn}</span></button></div>`,'a-zero');
  h+=SEC(tr('التصحيح','Marking'),INF(tr(`اختر طالبًا من لوحة التنقل، ثم مستوى الجودة (أو الأرقام 1–5). العلامة من ${fmt(gF(gcfg(b)))}؛ القيم والخصومات وبنود التعليمات في إعدادات التكليف.`,`Choose a student in the Navigator, then a quality level (or keys 1–5). Out of ${fmt(gF(gcfg(b)))}; values, deductions and instruction items are in the assignment settings.`)),'','a-mark');
  return h}
function stuPanel(s,r){const B0=curB(),G=gcfg(B0),g=gradeOf(s,r),F=gF(G),qv=qVals(G),gs=s.g||{},miss=complianceOf(s),q=s.quiz;
  const reasons=[...r.tech.map(x=>({pts:x.pts,txt:t('T')[x.k]?t('T')[x.k](x.arg):x.k,ex:''})),...r.reasons.map(x=>({pts:x.pts,off:x.off,txt:t('S')[x.k]+(x.n>1?' ×'+x.n:''),ex:x.ex.join('، ')}))].sort((a,b)=>Math.abs(b.pts)-Math.abs(a.pts));
  let h=s.forms||q?`<div class="s-sec"><div class="s-hint" dir="auto">${esc([s.forms?t('formsAcc')(s.forms,s.formsAt||''):'',q?t('quizInfo')(q.dur||'—',q.state||'—'):''].filter(Boolean).join(' · '))}</div></div>`:'';
  /* decision and mark */
  let gb='';
  if(g.img&&!gs.zero)gb+=`<div class="s-hint">${esc(g.steps[0])}</div>`;
  else{
    gb+=`<div class="qg">${t('QL').map((n,i)=>`<button data-q="${i}" class="${gs.q===i&&!gs.zero?'on':''}"${T(n+' · '+fmt(qv[i]),String(i+1))}>${fmt(qv[i])}</button>`).join('')}</div>
`}
  gb+=`<div class="total${g.zero?' zero':g.m!=null?' ok':''}"><span class="steps">${g.steps.length?g.steps.map(x=>`<span dir="auto">${esc(x)}</span>`).join(''):`<span>${esc(tr('بلا قرار بعد','No decision yet'))}</span>`}</span><b>${g.m==null?'—':fmt(g.m)}<span class="den"> / ${fmt(F)}</span></b></div>
    <div class="s-row"><button class="s-btn w" data-act="gZero"${T(t('zeroOne'),'0')} style="color:var(--bad)">${esc(t('zeroOne'))} (0)</button><button class="s-btn w" data-act="gClear"${T(t('gClear'),'⌫')}>${esc(t('gClear'))}</button></div>`;
  h+=SEC(tr('القرار والدرجة','Decision and mark'),INF(tr('اختر مستوى الجودة (أو الأرقام 1–5)؛ يُفتح الطالب التالي تلقائيًا. خصم الطول يُحسب من إعدادات التكليف.','Choose the quality level (or keys 1–5); the next student opens by itself. The length deduction comes from the assignment settings.')),gb,'c-grade');
  if(r.disc)h+=SEC(t('fDisc')+' · '+discTypes(r.disc),'',`<div class="dcard">${r.disc.txt.map(x=>`<span dir="auto">«${esc(x.length>220?x.slice(0,217)+'…':x)}»</span>`).join('')}<span class="small">${esc(t('discNote'))}</span></div>`,'c-disc');
  h+=SEC(t('cScore'),INF(t('disc')),`<div class="big"><b>${r.score==null?'—':r.score}</b>${lvChip(r)}</div><div class="bar"><i style="width:${r.score||0}%;background:${lvColor(r.level)}"></i></div>
    <div class="s-hint">${r.words} ${esc(t('words'))} · ${esc(t('textScore'))} ${r.textScore??'—'} · ${esc(t('techScore'))} ${(r.tech.reduce((a,x)=>a+x.pts,0)>0?'+':'')+r.tech.reduce((a,x)=>a+x.pts,0)}</div>
    <div class="legs"><button class="s-btn w${UI.showA?'':' off'}" id="legA" data-act="legA" data-tk="legA"><i class="sw" style="background:var(--aiu)"></i><span>${esc(Studio.t('legAw'))}</span></button><button class="s-btn w${UI.showH?'':' off'}" id="legH" data-act="legH" data-tk="legH"><i class="sw" style="background:var(--huu)"></i><span>${esc(Studio.t('legHw'))}</span></button></div>`,'c-score');
  h+=SEC(t('why'),'',reasons.length?`<ul class="rs">${reasons.map(x=>`<li><span class="pt ${x.pts>0?'p':x.pts<0?'m':'z'}">${x.pts>0?'+':''}${Math.round(x.pts)}</span><span dir="auto">${esc(x.txt)}${x.off?`<span class="ex">${esc(t('hzOffR'))}</span>`:''}${x.ex?`<span class="ex">${esc(x.ex)}</span>`:''}</span></li>`).join('')}</ul>`:`<div class="s-hint">—</div>`,'c-why');
  h+=SEC(t('filesH'),'',s.files.map(f=>{const pb=fileProblem(f);return`<div class="fil"><b dir="auto">${esc(f.name)}</b><span class="small">${kindName(f.kind)}${f.words?' · '+f.words+' '+esc(t('words')):''}</span>${pb?`<div class="bad">${esc(pb)}</div>`:''}${f.kind==='docx'||f.kind==='pdf'?readingOf(f,s):f.kind==='pptx'||f.kind==='odp'?pptReading(f,s):f.tech&&f.tech.img?imgReading(f,s):''}${f.brokenParas&&f.brokenParas.length?`<div class="small" dir="auto">${esc(f.brokenParas.join(' … ').slice(0,180))}…</div>`:''}${techRows(f)}</div>`}).join(''),'c-files');
  h+=SEC(t('noteH'),INF(tr('تذهب إلى خانة التعليقات في ورقة تقييم المودل.','Goes into the feedback column of the Moodle worksheet.')),`<textarea class="s-text note" id="note" dir="auto" placeholder="${esc(t('notePh'))}">${esc(s.note||'')}</textarea>`,'c-note');
  return h}
function pairPanel(p){const nm=id=>(S.subs.find(x=>x.id===id)||{}).name||'';
  return SEC(tr('الزوج المحدد','Selected pair'),INF(t('simNote')),`<div class="big"><b>${Math.round(p.c*100)}%</b><span class="small">${esc(t('simShared')(p.k))}</span></div><div class="bar"><i style="width:${Math.round(p.c*100)}%;background:${p.c>=.35?'var(--bad)':p.c>=.15?'var(--warn)':'var(--line2)'}"></i></div>
    <div class="s-list">${[p.a,p.b].map(id=>`<button class="s-li" data-stu="${id}"><span class="l" dir="auto">${esc(nm(id))}</span>${Studio.ic('chevron-'+(L.dir==='rtl'?'left':'right'))}</button>`).join('')}</div>`,'p-sum')}

/* ---------- workspace card: the student's text, or similarity ---------- */
function renderWork(){const w=$('#wbody'),B0=curB(),s0=curSt();$('#cTitle').textContent=UI.co?coLabel(UI.co):'Check';$('#wTitle').innerHTML=!B0?'Check':S.view==='text'?(s0?`<span dir="auto">${esc(s0.name)}</span>`:esc(tr('النص','Text'))):esc(tr('التشابه بين الطلاب','Similarity between students'));$('#pcol').hidden=false;
  const isText=S.view==='text';$$('#wcard [data-act=prevSt],#wcard [data-act=nextSt]').forEach(b=>{b.hidden=!isText||!B0});
  if(!B0){w.innerHTML=emptyHtml();wireDrop();return}
  if(S.view==='sim'){w.innerHTML=`<div class="wpad"><div class="wcol">${simHtml()}</div></div>`;return}
  if(S.view==='pair'){w.innerHTML=`<div class="wpad"><div class="wcol">${pairHtml()}</div></div>`;return}
  const s=curSt();if(!s){w.innerHTML=`<div class="wpad wempty"><div class="s-hint">${esc(tr('اختر طالبًا من لوحة التنقل.','Choose a student in the Navigator.'))}</div></div>`;return}
  const r=res(s.id);let pi=0;
  w.innerHTML=`<div class="wpad"><div class="wcol"><div class="whead"><span class="small">${r.words} ${esc(t('words'))}</span></div>
    <div class="txt ${UI.showA?'':'hideA'} ${UI.showH?'':'hideH'}" id="txt">${r.paras.map(p=>{pi++;return`<div class="para ${p.short?'short':''}"><div class="ps"${T(t('paraScore'),'')}><b>${p.score??'—'}</b><div class="bar"><i style="width:${p.score||0}%;background:${lvColor(p.score>=SET.th.high?'high':p.score>=SET.th.rev?'rev':'low')}"></i></div></div><div class="pt" dir="auto"><span class="fn">${esc(t('para'))} ${pi}${s.files.length>1||s.quiz?' · '+esc(p.f):''}${p.lang==='en'?' · English':p.short?' · '+esc(t('short')):''}${p.hzOff?' · '+esc(t('hzP')):''}</span>${marks(p.t,p.hits)}</div></div>`}).join('')||`<div class="s-hint" style="padding:24px 0">${esc(imgOnly(s)?tr('لا نص: الملفات صور أو PDF ممسوح. صحّحه في Grade.','No text: the files are images or a scanned PDF. Grade it in Grade.'):t('noText'))}</div>`}</div>${galHtml(s)}</div></div>`;fillThumbs(w)}
function emptyHtml(){return `<div class="wpad wempty"><div class="drop" id="drop"><div class="row" style="gap:4px"><h2>${esc(t('emptyH'))}</h2>${INF(t('emptyD')+' — '+t('tDocx')+': '+t('tDocxD')+' · '+t('tHtml')+': '+t('tHtmlD')+' · '+t('tPdf')+': '+t('tPdfD')+' · '+t('tTxt')+': '+t('tTxtD')+'. '+t('tip'))}</div>
  <div class="row"><button class="btn dark" data-act="import">${Studio.ic('download')}${esc(t('choose'))}</button></div>
  <label class="chk"><input type="checkbox" id="keepQ" ${SET.keep?'checked':''}> ${esc(t('setKeep'))}</label></div></div>`}
function wireDrop(){const d=$('#drop');if(!d)return;['dragenter','dragover'].forEach(n=>d.addEventListener(n,e=>{e.preventDefault();d.classList.add('over')}));['dragleave','drop'].forEach(n=>d.addEventListener(n,e=>{e.preventDefault();d.classList.remove('over')}));
  d.addEventListener('drop',e=>importFiles([...(e.dataTransfer.files||[])]))}
function simHtml(){const P=SIM.pairs,nm=id=>(S.subs.find(x=>x.id===id)||{}).name||'';
  return `<div class="whead"><h2>${esc(t('simH'))}</h2>${INF(t('simNote'))}<span class="small">${P.length}</span></div><div class="pairs">${P.length?P.map((p,i)=>`<button class="pairr${S.pair===i?' on':''}" data-pair="${i}"><span class="nms"><span>${esc(nm(p.a))}</span><span>${esc(nm(p.b))}</span><span class="small">${esc(t('simShared')(p.k))}</span></span><span class="sc"><b>${Math.round(p.c*100)}%</b><span class="bar"><i style="width:${Math.round(p.c*100)}%;background:${p.c>=.35?'var(--bad)':p.c>=.15?'var(--warn)':'var(--line2)'}"></i></span></span></button>`).join(''):`<div class="s-hint">${esc(t('simNone'))}</div>`}</div>`}
function pairHtml(){const p=SIM.pairs[S.pair];if(!p){S.view='sim';return simHtml()}const A=S.subs.find(x=>x.id===p.a),Bb=S.subs.find(x=>x.id===p.b);if(!A||!Bb){S.view='sim';return simHtml()}const shA=shingles(A),shB=shingles(Bb);
  const side=(s,other)=>`<div><h3>${esc(s.name)}</h3>${s.files.flatMap(f=>f.paras||[]).map(x=>`<p dir="auto">${marks(x,sharedSpans(x,other))}</p>`).join('')}</div>`;
  return `<div class="whead"><button class="s-btn" data-act="simBack" data-ic="${L.dir==='rtl'?'chevron-right':'chevron-left'}"${T(t('back'),'')}>${Studio.ic(L.dir==='rtl'?'chevron-right':'chevron-left')}</button><h2>${Math.round(p.c*100)}% · ${esc(t('simShared')(p.k))}</h2></div><div class="two">${side(A,shB)}${side(Bb,shA)}</div>`}

/* ---------- toolbar, info, everything ---------- */
function updInfo(){const L2=[];if(S.subs.length){const z=S.subs.filter(s=>s.g&&s.g.zero).length,p=prog();L2.push(t('students')(S.subs.length));if(z)L2.push(tr(z+' صفرًا',z+' zeros').replace(/^1 صفرًا/,'صفر واحد'));L2.push(tr(`بقرار ${p.done}/${p.all}`,`decided ${p.done}/${p.all}`));L2.push(SET.keep?t('saved'):t('notSaved'))}Studio.info(L2.length?[L2.join(' · ')]:[])}
function renderAll(){hideTip();const b=$('#bub');if(b)b.remove();
  if(!curB()){const L=UI.co?bOfCo(UI.co):S.batches,nb=L[L.length-1]||(!UI.co&&S.batches[0]);if(nb){S.b=nb.id;runAll()}}
  {const cb=curB();secAuto(cb);if(cb){if(UI.co!==coKey(cb))UI.sec=null;UI.co=coKey(cb);(UI.lastB||(UI.lastB={}))[UI.co]=cb.id;uiSave()}}
  if(!curB()){S.view='text';S.cur=null}
  if(S.view==='text'&&!curSt()&&S.subs.length){const{L2}=rows();if(L2[0])S.cur=L2[0].s.id}
  renderNav();renderPanel();renderWork();updInfo()}
const render=renderAll;
function openStudent(id){const v=$('#iview');if(v)v.remove();S.cur=id;S.view='text';S.pair=null;renderAll();const w=$('#wbody');if(w)w.scrollTop=0}
function step(d){const{L2}=rows(),i=L2.findIndex(x=>x.s.id===S.cur),n=L2[clamp(i+d,0,L2.length-1)];if(n&&n.s.id!==S.cur){openStudent(n.s.id);const on=$('#stl .s-li.on');if(on)on.scrollIntoView({block:'nearest'})}}

/* ---------- marking ---------- */
function setQuick(i){const s=curSt(),B0=curB();if(!s||!B0||imgOnly(s))return;const g=s.g||(s.g={});if(g.zero){delete g.zero;delete g.why}
  if(g.q===i)delete g.q;else g.q=i;save();renderNav();renderPanel();updInfo();remindMarks();
  if(g.q===i&&gcfg(B0).qNext!==false){const{L2}=rows(),k=L2.findIndex(x=>x.s.id===s.id),nx=L2.slice(k+1).find(x=>!imgOnly(x.s));if(nx)setTimeout(()=>{if(curSt()===s)openStudent(nx.s.id)},260)}}
function setZero(on){const s=curSt();if(!s)return;if(on)s.g=Object.assign({},s.g,{zero:'manual',why:''});else s.g={};save();renderNav();renderPanel();updInfo();remindMarks()}
/* ---------- Studio bus: marks to Marks (organize-inbox/marks-in.json; see handoff/STUDIO_BUS_v1.md) ---------- */
const BUS_IN='marks-in.json',BUS_IDX='marks-index.json';
const mkRows=()=>S.subs.filter(s=>!imgOnly(s)||(s.g&&s.g.zero)).map(s=>({s,g:gradeOf(s)})).filter(x=>x.g.m!=null).map(({s,g})=>({sid:s.sid||'',name:s.name,mark:g.m}));
const mkSig=rows=>rows.map(r=>r.sid+':'+r.name+':'+r.mark).join('|');
function asgComplete(){const p=prog();return p.all>0&&p.done===p.all}
function mkUnsent(){const B0=curB(),r=mkRows();return !!B0&&r.length>0&&(!B0.mkSent||B0.mkSent.sig!==mkSig(r))}
function updMarksBtn(){const b=$('#bMarks'),B0=curB();if(!b)return;b.disabled=!B0;let d=b.querySelector('.dot');const want=B0&&asgComplete()&&mkUnsent();if(want&&!d){d=document.createElement('span');d.className='dot';b.appendChild(d)}else if(!want&&d)d.remove()}
const reminded=new Set();
function remindMarks(){updMarksBtn();const B0=curB();if(!B0||reminded.has(B0.id)||!asgComplete()||!mkUnsent())return;reminded.add(B0.id);
  toast(tr('اكتمل قرار كل الطلاب في التكليف','Every student in the assignment has a decision'),[[Studio.t('toMarks'),sendMarks]])}
async function ghTry(fn){for(let k=0;k<3;k++){try{return await fn()}catch(e){if((e.status!==409&&e.status!==422)||k===2)throw e}}}
async function pushBatch(b){await ghTry(async()=>{const f=await Studio.ghFile(BUS_IN);let o={batches:[]};try{if(f.text)o=JSON.parse(f.text)}catch(e){}o.batches=(o.batches||[]).filter(x=>x.id!==b.id);
  /* a newer batch for the same assignment supersedes older ones Marks has not applied yet */
  o.batches=o.batches.filter(x=>!(x.done==null&&x.from==='Check'&&x.ex&&b.ex&&x.ex.name===b.ex.name&&x.course===b.course&&JSON.stringify(x.link||null)===JSON.stringify(b.link||null)));
  const old=Date.now()-30*864e5;o.batches=o.batches.filter(x=>!(x.done&&Date.parse(x.done.at||0)<old));o.batches.push(b);
  return Studio.ghPut(BUS_IN,JSON.stringify(o,null,1),f.sha,'Check → Marks: '+(b.ex&&b.ex.name||''))})}
async function retryPending(){if(!navigator.onLine||!Studio.gh().token)return;let ch=false;for(const b of S.batches){if(!b.mkPend)continue;try{await pushBatch(b.mkPend);b.mkSent={at:b.mkPend.at,sig:b.mkPend.sig,n:b.mkPend.rows.length};delete b.mkPend;ch=true}catch(e){}}if(ch){save();renderNav()}}
addEventListener('online',()=>setTimeout(retryPending,1500));
function sendMarks(){const B0=curB();if(!B0){toast(tr('اختر تكليفًا أولًا','Choose an assignment first'));return}
  const rows2=mkRows(),pr=prog(),F=gF(gcfg(B0));
  const m=modal(`<div class="mh"><h2>${esc(Studio.t('toMarks'))}</h2><button class="ib" id="kX"${T(t('close'),'')}>${ic('close')}</button></div>
   <div dir="auto">${esc((B0.course?B0.course+' · ':'')+B0.name)}</div><div class="small">${esc(tr(`${rows2.length} من ${S.subs.length} طالبًا لهم قرار أو درجة؛ تُرسل درجاتهم فقط (الأصفار تُرسل 0)، من ${fmt(F)}.`,`${rows2.length} of ${S.subs.length} students have a decision or mark; only theirs are sent (zeros as 0), out of ${fmt(F)}.`))}${pr.img?esc(tr(` ${pr.img} تسليم مصوّر يُرسل من Grade.`,` ${pr.img} image-only submissions are sent from Grade.`)):''}</div>
   <div class="fld"><span class="lab">${esc(tr('العمود في Marks','Column in Marks'))} ${INF(tr('يُربط التكليف بعموده مرة واحدة. بلا ربط، يسألك Marks عن العمود عند الاستلام. تصل الدرجات إلى Marks عند فتحه، ولا يكتب فوق درجة أدخلتها بيدك دون أن يسألك.','The assignment is linked to its column once. Without a link, Marks asks for the column when it receives the marks. The marks arrive when you open Marks, and it never writes over a mark you typed without asking.'))}</span><div class="row"><button class="btn" id="kPick" style="flex:1;justify-content:flex-start">${esc(B0.mk?(B0.mk.cname+' · '+B0.mk.colname):tr('اختر المساق والعمود…','Choose the course and column…'))}</button>${B0.mk?`<button class="ib" id="kUnlink"${T(tr('إلغاء الربط','Unlink'),'')}>${ic('close')}</button>`:''}</div>
   <div class="small" id="kHint"></div></div>
   ${Studio.gh().token?'':`<div class="fld"><span class="lab">${esc(tr('مفتاح GitHub (مرة واحدة، نفس مفتاح Organize)','GitHub key (once; the same key as Organize)'))}</span><label class="s-field"><input type="password" data-key id="kTok" autocomplete="off" spellcheck="false" placeholder="github_pat_…" style="direction:ltr"></label></div>`}
   <div class="row"><span class="sp"></span><button class="btn dark" id="kSend" ${rows2.length?'':'disabled'}>${Studio.ic('send')}${esc(tr('إرسال','Send'))}</button></div>`);
  if($('#kTok',m))Studio.secret($('#kTok',m));
  const saveTok=()=>{const x=$('#kTok',m);if(x&&x.value.trim())Studio.setGh(x.value.trim())};
  m.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='kX'){m.remove();return}
    if(b.id==='kUnlink'){delete B0.mk;save();m.remove();renderNav();sendMarks();return}
    if(b.id==='kPick'){saveTok();if(!Studio.gh().token){toast(tr('الصق مفتاح GitHub أولًا','Paste the GitHub key first'));return}
      b.disabled=true;let idx=null;try{const f=await Studio.ghFile(BUS_IDX);idx=f.text?JSON.parse(f.text):null}catch(err){}b.disabled=false;
      const cols=[];(idx&&idx.courses||[]).forEach(c=>(c.cols||[]).forEach(col=>cols.push({v:c.id+'|'+col.id,t:(c.name||c.code||'')+' · '+(col.name||'')+(col.max?' ('+col.max+')':''),c,col})));
      if(!cols.length){$('#kHint',m).textContent=tr('لم تصل قائمة المساقات من Marks بعد. افتح Marks مرة بعد تحديثه لينشرها، أو أرسل بلا ربط.','The course list from Marks has not arrived yet. Open Marks once after its update so it publishes it, or send without a link.');return}
      Studio.select(b,cols,B0.mk?B0.mk.course+'|'+B0.mk.col:'',(v,it)=>{B0.mk={course:it.c.id,col:it.col.id,cname:it.c.name||it.c.code||'',colname:it.col.name||''};save();b.textContent=B0.mk.cname+' · '+B0.mk.colname;renderNav()});return}
    if(b.id==='kSend'){saveTok();const r=mkRows();if(!r.length)return;
      const batch={id:bid()+bid(),from:'Check',ver:APP_VER,at:new Date().toISOString(),course:B0.course||'',ex:{name:B0.name,short:''},link:B0.mk?{course:B0.mk.course,col:B0.mk.col,cname:B0.mk.cname,colname:B0.mk.colname}:null,max:F,rows:r,done:null};
      batch.sig=mkSig(r);
      if(!Studio.gh().token){toast(tr('الصق مفتاح GitHub أولًا','Paste the GitHub key first'));return}
      b.disabled=true;b.textContent=tr('جارٍ الإرسال…','Sending…');
      try{await pushBatch(batch);B0.mkSent={at:batch.at,sig:batch.sig,n:r.length};delete B0.mkPend;save();m.remove();renderNav();toast(tr(`أُرسلت درجات ${r.length} طالبًا إلى Marks`,`Sent ${r.length} marks to Marks`))}
      catch(err){B0.mkPend=batch;save();m.remove();renderNav();toast(tr('تعذّر الإرسال الآن؛ سيُعاد تلقائيًا عند توفر الإنترنت','Could not send now; it will retry when online'))}}})}

/* ---------- assignment settings: name, course, hand-in rules, release date, marking ---------- */
function openAsg(){const b=curB();if(!b)return;const G=gcfg(b),F=gF(G),qv=qVals(G),lp=lenP(G),QL=t('QL');
  const fr=(lab,inp)=>`<label class="frow"><span>${esc(lab)}</span>${inp}</label>`,ni=(id,v,ex)=>`<input type="number" step="0.5" min="0" ${id.startsWith('data')?id:`id="${id}"`} value="${v}"${ex||''}>`;
  const m=modal(`<div class="mh"><h2>${esc(t('gSet'))}</h2><button class="ib" id="gX"${T(t('saveClose'),'')}>${ic('close')}</button></div>
   <div class="g2">${fr(t('course'),`<button class="s-sel" id="sCo" data-v="${esc(coKey(b))}"><span class="v" dir="auto">${esc(coLabel(coKey(b)))}</span>${Studio.ic('chevron-down')}</button>`)}${fr(t('asg'),`<input type="text" id="sNm" value="${esc(b.name)}" dir="auto">`)}</div>
   ${(()=>{const c=coMatch(b),L=c&&c.secs||[];return L.length?`<div class="g2">${fr(tr('الشعبة','Section'),`<button class="s-sel" id="sSec" data-v="${esc(b.sec||'')}"><span class="v" dir="auto">${esc(b.sec||tr('كل الشعب','All sections'))}</span>${Studio.ic('chevron-down')}</button>`)}<span></span></div>`:''})()}
   <h3>${esc(tr('التصحيح','Marking'))}</h3>
   <div class="g2">${fr(t('gFull'),`<input type="number" id="gFull" min="1" step="0.5" value="${F}">`)}<span></span></div>
   <div class="fld"><span class="lab">${esc(t('gQ'))}</span><div class="g2">${QL.map((n,i)=>fr(n,ni(`data-qv="${i}"`,qv[i]))).join('')}</div></div>
   <div class="fld"><span class="lab">${esc(tr('حدود الكلمات','Word limits'))} ${INF(tr('اختياري. فعّل الحد ثم اكتب عدد الكلمات وخصم كل حالة.','Optional. Turn a limit on, then type the word count and each deduction.'))}</span>
    <div class="g2 wl"><div class="wcol2"><label class="chk"><input type="checkbox" id="cMin" ${+G.minW?'checked':''}> ${esc(tr('حد أدنى','Minimum'))}</label><div class="wsub" id="wMin"${+G.minW?'':' hidden'}>${fr(tr('عدد الكلمات','Words'),`<input type="number" id="gMin" min="1" value="${+G.minW||''}">`)}${fr(t('gLen1'),ni('data-lp="0"',lp[0]))}${fr(t('gLen2'),ni('data-lp="1"',lp[1]))}${fr(t('gLen3'),ni('data-lp="2"',lp[2]))}</div></div>
     <div class="wcol2"><label class="chk"><input type="checkbox" id="cMax" ${+G.maxW?'checked':''}> ${esc(tr('حد أعلى','Maximum'))}</label><div class="wsub" id="wMax"${+G.maxW?'':' hidden'}>${fr(tr('عدد الكلمات','Words'),`<input type="number" id="gMax" min="1" value="${+G.maxW||''}">`)}${fr(t('gOver'),ni('gOverP',overP(G)))}</div></div></div></div>
   <label class="chk"><input type="checkbox" id="gNext" ${G.qNext!==false?'checked':''}> ${esc(tr('بعد اختيار المستوى افتح الطالب التالي','After choosing a level, open the next student'))}</label>
   <div class="row"><span class="sp"></span><button class="btn danger" id="sDelB">${ic('trash')}${esc(t('delB'))}</button></div>`);
  m.dataset.keep='1';
  const tog=(c,w)=>{$('#'+c,m).addEventListener('change',e=>{$('#'+w,m).hidden=!e.target.checked;if(e.target.checked){const i=$('#'+w+' input',m);if(i)i.focus()}})};tog('cMin','wMin');tog('cMax','wMax');
  $('#sCo',m).addEventListener('click',e=>{const x=e.currentTarget;Studio.select(x,coList(),x.dataset.v,(v,it)=>{x.dataset.v=v;$('.v',x).textContent=it.t.split(' · ')[0]})});
  {const x=$('#sSec',m);if(x)x.addEventListener('click',()=>{const c=coMatch(b);Studio.select(x,[{v:'',t:tr('كل الشعب','All sections')}].concat((c&&c.secs||[]).map(v=>({v,t:v}))),x.dataset.v,(v,it)=>{x.dataset.v=v;$('.v',x).textContent=it.t})})}
  const commit=()=>{const ck=$('#sCo',m).dataset.v;if(ck!==coKey(b))setCo(b,ck);
    {const x=$('#sSec',m);if(x&&x.dataset.v!==(b.sec||'')){b.sec=x.dataset.v;b.secMan=true}}   /* a section set by hand stays on later imports */b.name=$('#sNm',m).value.trim()||b.name;
    const f=pnum($('#gFull',m).value,10),oldF=gF(G);G.final=f>0?f:10;
    const qn=$$('[data-qv]',m).map(i=>pnum(i.value,NaN));if(qn.every(num)&&(qn.join()!==qv.join()||G.final!==oldF&&Array.isArray(G.qv)))G.qv=qn.map(v=>clamp(v,0,G.final));if(G.final!==oldF&&qn.join()===qv.join())delete G.qv;
    const ln=$$('[data-lp]',m).map(i=>pnum(i.value,NaN));if(ln.every(num)&&ln.join()!==lp.join())G.lenP=ln;
    const ov=pnum($('#gOverP',m).value,NaN);if(num(ov)&&ov!==overP(G))G.overP=ov;
    G.minW=$('#cMin',m).checked?Math.max(0,parseInt(normNum($('#gMin',m).value))||0):0;G.maxW=$('#cMax',m).checked?Math.max(0,parseInt(normNum($('#gMax',m).value))||0):0;
    G.qNext=$('#gNext',m).checked;save();runAll();renderAll();remindMarks()};
  m.addEventListener('click',async e=>{const b2=e.target.closest('button');if(!b2)return;
    if(b2.id==='gX'){commit();m.remove();return}
    if(b2.id==='sDelB'){if(await ask(t('confirmDelB')+' «'+b.name+'»',[['y',t('delB'),'danger']])){S.batches=S.batches.filter(x=>x.id!==b.id);S.b=S.batches[0]?S.batches[0].id:null;S.cur=null;save();if(!S.batches.length)await wipe();runAll();m.remove();S.view='text';renderAll();toast(t('deleted'))}}})}

/* ---------- what the student handed in, for the Properties header: «Word · PDF · 3 صور» ---------- */
function fileKinds(s){const c=new Map();for(const f of s.files){const k=f.kind==='imgin'?'img':f.kind;c.set(k,(c.get(k)||0)+1)}
  const nm={docx:'Word',pdf:'PDF',pptx:'PowerPoint',odp:'ODP',html:tr('نص المودل','Moodle text'),txt:'TXT',quiz:tr('اختبار المودل','Moodle quiz'),key:'Keynote'};
  return [...c].map(([k,n])=>k==='img'?(n===1?tr('صورة','1 image'):tr(n+' صور',n+' images')):(nm[k]||kindName(k))+(n>1?' ×'+n:'')).join(' · ')||'—'}

/* ---------- images: kept as small copies at import, shown in the text view (no checking needed to look at them) ---------- */
const TH=new Map(),THU=new Map();
async function makeThumb(blob){try{const bm=await createImageBitmap(blob),k=Math.min(1,1600/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);bm.close&&bm.close();
  const out=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));if(!out)return null;const id='th:'+bid()+bid();TH.set(id,out);if(SET.keep)idb('readwrite',st=>st.put(out,id));return id}catch(e){return null}}
const _readImage=readImage;readImage=async function(blob,name){const x=await _readImage(blob,name);const id=await makeThumb(blob);if(id)x.th=id;return x};
/* PowerPoint / ODP pictures: same reading as 1.2.5, plus the small copy */
deckMedia=async function(blob,ens,re){const out=[],media=ens.filter(e=>re.test(e.name)).slice(0,40);
  for(const e of media){try{const x=await readImage(await zipRead(blob,e),e.name);out.push({n:e.name.split('/').pop(),ai:x.ai,by:x.c2paBy||x.ds||x.sdKey||'',cam:!!(x.make||x.model),shot:x.screenshot,aiSize:x.aiSize,w:x.w,h:x.h,th:x.th})}catch(err){}}
  return out};
async function thumbURL(id){if(THU.has(id))return THU.get(id);let b=TH.get(id);if(!b&&db)b=await idb('readonly',st=>st.get(id));if(!b)return null;const u=URL.createObjectURL(b);THU.set(id,u);return u}
function imgsOf(s){const L2=[];for(const f of s.files){if(f.tech&&f.tech.img)L2.push({n:f.name,th:f.tech.th,ai:!!f.tech.ai,shot:!!f.tech.screenshot,cam:!!(f.tech.make||f.tech.model),w:f.tech.w,h:f.tech.h});
    if(f.tech&&f.tech.media)for(const x of f.tech.media)L2.push({n:x.n+' · '+f.name,th:x.th,ai:!!x.ai,shot:!!x.shot,cam:!!x.cam,w:x.w,h:x.h})}return L2}
function galHtml(s){const L2=imgsOf(s);if(!L2.length)return'';const miss=L2.some(x=>!x.th);
  return `<div class="gal"><div class="whead"><b>${esc(tr('الصور','Images'))} · ${L2.length}</b>${miss?INF(tr('بعض الصور استُوردت بنسخة أقدم من Check فلا توجد نسخة منها للعرض. أعد استيرادها لتراها.','Some images were imported with an older Check, so there is no copy to show. Import them again to see them.')):''}</div>
   <div class="gg">${L2.map((x,i)=>`<button class="gi" data-gi="${i}"${x.th?'':' disabled'}>${x.th?`<img alt="" data-th="${x.th}">`:`<span class="small">${esc(tr('لا نسخة','No copy'))}</span>`}${x.ai||x.shot?`<span class="gb${x.ai?' ai':''}">${esc(x.ai?tr('مولّدة؟','AI?'):tr('لقطة شاشة','Screenshot'))}</span>`:''}<span class="gn" dir="auto">${esc(x.n)}</span></button>`).join('')}</div></div>`}
async function fillThumbs(root){for(const im of $$('img[data-th]',root)){const u=await thumbURL(im.dataset.th);if(u)im.src=u;else{const b=im.closest('.gi');if(b){b.disabled=true;im.replaceWith(Object.assign(document.createElement('span'),{className:'small',textContent:tr('لا نسخة','No copy')}))}}}}
/* full view inside the big card: tap outside or ✕ to close, ← → between images */
async function openImg(i){const s=curSt();if(!s)return;const L2=imgsOf(s).filter(x=>x.th);const all=imgsOf(s),x=all[i];if(!x||!x.th)return;const k=L2.indexOf(x);
  let v=$('#iview');if(!v){v=document.createElement('div');v.id='iview';$('#wbody').parentElement.appendChild(v)}
  const u=await thumbURL(x.th);v.innerHTML=`<div class="ivtop"><span class="small" dir="auto">${esc(x.n)}${x.w?` · ${x.w}×${x.h}`:''}${x.ai?' · '+esc(tr('مؤشرات توليد بالذكاء الاصطناعي','AI-generation markers')):x.shot?' · '+esc(tr('لقطة شاشة','Screenshot')):x.cam?' · '+esc(tr('صورة كاميرا','Camera photo')):''}</span><span class="sp"></span>${L2.length>1?`<button class="s-btn" data-iv="${k-1}" ${k>0?'':'disabled'}>${Studio.ic('chevron-'+(L.dir==='rtl'?'right':'left'))}</button><button class="s-btn" data-iv="${k+1}" ${k<L2.length-1?'':'disabled'}>${Studio.ic('chevron-'+(L.dir==='rtl'?'left':'right'))}</button>`:''}<button class="s-btn" data-iv="x">${Studio.ic('x')}</button></div><div class="ivimg"><img alt="" src="${u||''}"></div>`;
  v.onclick=e=>{const b=e.target.closest('[data-iv]');if(b){if(b.dataset.iv==='x')v.remove();else{const n=L2[+b.dataset.iv];if(n)openImg(all.indexOf(n))}return}if(!e.target.closest('img,.ivtop'))v.remove()}}

/* ---------- menu, shortcuts ---------- */
function openMenu(btn){const dark=Studio.theme()==='dark',en=Studio.lang()==='en';
  Studio.pop(btn,[{ic:'settings',t:t('settings'),act:openSettings},'-',
    {ic:dark?'sun':'moon',t:dark?tr('المظهر الفاتح','Light appearance'):tr('المظهر الداكن','Dark appearance'),act:()=>Studio.setTheme(dark?'light':'dark')},
    {ic:'languages',t:en?'العربية':'English',act:()=>Studio.setLang(en?'ar':'en')},
    {ic:'keyboard',t:tr('اختصارات لوحة المفاتيح','Keyboard shortcuts'),kbd:'?',act:showKeys}])}
function showKeys(){const K=[['↑ ↓',tr('الطالب السابق / التالي','Previous / next student')],['1 – 5',tr('مستوى الجودة','Quality level')],['0',tr('صفر للطالب','Zero for the student')],['⌫',tr('مسح القرار','Clear the decision')],['/',tr('البحث في الطلاب','Search the students')],['⌘\\',Studio.t('hideUI')],['Esc',tr('رجوع / إغلاق','Back / close')]];
  modal(`<div class="mh"><h2>${esc(tr('اختصارات لوحة المفاتيح','Keyboard shortcuts'))}</h2><button class="ib" data-x>${ic('close')}</button></div><table class="keys">${K.map(k=>`<tr><td><kbd>${esc(k[0])}</kbd></td><td>${esc(k[1])}</td></tr>`).join('')}</table>`).addEventListener('click',e=>{if(e.target.closest('[data-x]'))e.currentTarget.remove()})}

/* ---------- wiring ---------- */
document.addEventListener('click',e=>{
  const m=e.target.closest('mark');if(m&&m.closest('#wbody')){showBub(m);return}
  if(e.target.closest('.modal,.s-pop,.s-veil'))return;
  const inf=e.target.closest('[data-info]');if(inf){infoBub(inf);return}
  const gi=e.target.closest('[data-gi]');if(gi&&!gi.disabled){openImg(+gi.dataset.gi);return}
  const el=e.target.closest('[data-act],[data-stu],[data-filter],[data-pair],[data-b],[data-q]');if(!el||el.disabled)return;const d=el.dataset;
  if(d.b){openBatch(d.b);return}
  if(d.stu){openStudent(d.stu);return}
  if(d.q!=null){setQuick(+d.q);return}
  if(d.filter){UI.filter=d.filter;uiSave();renderNav();return}
  if(d.pair!=null){S.pair=+d.pair;S.view='pair';renderAll();const w=$('#wbody');if(w)w.scrollTop=0;return}
  switch(d.act){case'nav':navOpen($('#navPane').hidden);break;case'import':UI.addMode='new';$('#fIn').click();break;case'sample':sample();break;case'menu':openMenu(el);break;
    case'export':openExport();break;case'asgSet':openAsg();break;case'marks':sendMarks();break;case'sort':pickSort(el);break;case'filter':pickFilter(el);break;
    case'legA':UI.showA=!UI.showA;uiSave();el.classList.toggle('off',!UI.showA);{const x=$('#txt');if(x)x.classList.toggle('hideA',!UI.showA)}break;
    case'legH':UI.showH=!UI.showH;uiSave();el.classList.toggle('off',!UI.showH);{const x=$('#txt');if(x)x.classList.toggle('hideH',!UI.showH)}break;
    case'simView':if(S.view==='sim'){S.view='text';S.pair=null}else{S.view='sim';S.pair=null}renderAll();{const w=$('#wbody');if(w)w.scrollTop=0}break;
    case'zHigh':massZero('ai');break;case'zUn':massZero('unread');break;
    case'gZero':setZero(true);break;case'gClear':setZero(false);break;case'prevSt':step(-1);break;case'nextSt':step(1);break;case'simBack':S.view='sim';renderAll();break}});
document.addEventListener('change',e=>{const x=e.target;
  if(x.id==='keepQ'){SET.keep=x.checked;setSave();if(SET.keep)save();else wipe();updInfo();return}
});
document.addEventListener('input',e=>{if(e.target.id==='q'){UI.q=e.target.value;const{L2}=rows();const st=$('#stl');if(st)st.innerHTML=stListHtml(L2);const n=$('[data-sec=n-st] .s-st>.n');if(n)n.textContent=tr('الطلاب','Students')+' · '+(L2.length!==S.subs.length?L2.length+'/':'')+S.subs.length}});
document.addEventListener('keydown',e=>{const tg=e.target;
  if(e.key==='Escape'&&$('#iview')){$('#iview').remove();return}
  if(e.key==='Escape'){if($('.modal')){const md=[...$$('.modal')].pop();if(!md.dataset.busy){if(md.querySelector('#gX'))md.querySelector('#gX').click();else if(md.querySelector('#sX'))md.querySelector('#sX').click();else md.remove()}return}if(tg.id==='q'){tg.blur();return}if(S.view==='pair'){S.view='sim';renderAll()}return}
  if(/INPUT|TEXTAREA|SELECT/.test(tg.tagName)||$('.modal')||$('.s-veil'))return;
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='?'){showKeys();return}
  if(e.key==='/'){const q=$('#q');if(q){e.preventDefault();q.focus()}return}
  if(S.view!=='text'||!curSt())return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();step(e.key==='ArrowDown'?1:-1);return}
  const k=/^Digit([0-5])$/.exec(e.code);if(k){e.preventDefault();if(k[1]==='0')setZero(true);else setQuick(+k[1]-1);return}
  if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();setZero(false)}});
$('#fMoodle').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)moodleFill(f)};
$('#fIn').onchange=e=>{const f=[...e.target.files];e.target.value='';importFiles(f)};
document.addEventListener('dragover',e=>e.preventDefault());document.addEventListener('drop',e=>{if(!e.target.closest('#drop')){e.preventDefault();if(e.dataTransfer&&e.dataTransfer.files.length)importFiles([...e.dataTransfer.files])}});

/* ---------- start ---------- */
let started=false;
(function(){let had=false;try{had=!!localStorage.getItem('studio-ui')}catch(e){}
  setLoad();
  /* language and theme are now shared by all Studio apps (studio-ui); the first time, Check's own choice moves there */
  Studio.init({app:'Check',ver:APP_VER,strings:STR,lang:UI.lang||'ar',sw:'./sw.js',beforeReload:()=>{try{clearTimeout(saveT);if(SET.keep)idb('readwrite',s=>s.put(JSON.stringify({v:2,batches:S.batches,b:S.b}),'state'))}catch(e){}},
    onLang:l=>{UI.lang=l;L=TX[l]||TX.ar;if(started)renderAll()}});
  if(!had&&UI.theme==='dark')Studio.setTheme('dark');
  UI.lang=Studio.lang();L=TX[UI.lang]||TX.ar;
  /* ≡ and the one «إضافة» start the big card's top row (Studio Core rule 9); the Navigator column starts as last left, hidden in portrait */
  Studio.addMenu($('#bAdd'),addItems);$('#bNav').innerHTML=Studio.ic('panel-left','flip');navOpen(UI.navOn!==false&&innerHeight<=innerWidth,true);
})();
(async()=>{db=await idbOpen();await load();
  /* no sample course any more (user 2026-12-10): drop the one an older version made (course «عيّنة», students 90001…) */
  {const sam=b=>/^(عيّنة|Sample)$/.test(b.course||'')&&b.subs.length&&b.subs.every(x=>/^9000\d$/.test(x.sid||''));if(S.batches.some(sam)){S.batches=S.batches.filter(b=>!sam(b));if(S.b&&!S.batches.some(b=>b.id===S.b)){S.b=null;S.cur=null}if(/^x:(عيّنة|Sample)$/.test(UI.co||'')){UI.co=null;uiSave()}save();if(!S.batches.length)await wipe()}}
  loadIdx();addEventListener('online',loadIdx);document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadIdx()});if(S.batches.length){if(!curB())S.b=S.batches[0].id;runAll()}S.view='text';started=true;
  if(/[?&]sample\b/.test(location.search)&&!S.batches.length)sample();else renderAll();setTimeout(retryPending,4000)})();

/* ---------- import dialog (2.3.0): where the files go — the course from the tree [▾][+ a course only Check knows], then a new assignment or an existing one ---------- */
function askBatch(files){return new Promise(res=>{const g=guessName(files),cb=curB(),list=coList();
  const gk=g.course&&(list.find(x=>{const c=x.v.startsWith('c:')&&idxCo().find(y=>'c:'+y.id===x.v);return c?nkey(c.code)===nkey(g.course)||nkey(c.name)===nkey(g.course):nkey(x.v.slice(2))===nkey(g.course)})||{}).v;
  const more=UI.addMode==='add'&&cb;UI.addMode=null;   /* «إضافة › تسليمات»: into the open assignment */
  let co=more?coKey(cb):gk||UI.co||(cb?coKey(cb):list[0]&&list[0].v)||'',newCo=!more&&(!list.length||(g.course&&!gk))?(g.course||''):null,mode=more?'add':'new',target=more?cb.id:null;
  const m=modal(`<div class="mh"><h2>${esc(t('dest'))}</h2><button class="ib" id="aX"${T(t('cancel'),'')}>${ic('close')}</button></div>
   <div class="fld"><span class="lab">${esc(t('course'))}</span><div class="prow" id="coRowI"></div></div>
   <div class="fld"><span class="lab">${esc(t('asg'))}</span><div class="seg" style="align-self:flex-start"><button id="mNew" class="on">${esc(t('newAsg'))}</button><button id="mAdd">${esc(t('addTo'))}</button></div><div id="asgI"></div></div>
   <div class="row"><span class="sp"></span><button class="btn dark" id="aOk">${esc(t('cont'))}</button></div>`);
  m.dataset.keep='1';
  const draw=()=>{const isNew=newCo!=null;
    $('#coRowI',m).innerHTML=isNew?`<input type="text" id="aCo" value="${esc(newCo)}" placeholder="EARC2214" style="flex:1">${list.length?`<button class="ib" id="coBack"${T(tr('اختيار مساق موجود','Choose an existing course'),'')}>${ic('close')}</button>`:''}`
      :`<button class="s-sel" id="coSel"><span class="v" dir="auto">${esc(coLabel(co))}</span>${Studio.ic('chevron-down')}</button><button class="s-btn" id="coNew" data-tip="${esc(tr('مساق جديد','New course'))}|">${Studio.ic('plus')}</button>`;
    const L=isNew?[]:bOfCo(co);if(!L.length&&mode==='add')mode='new';
    $('#mAdd',m).disabled=!L.length;$('#mNew',m).classList.toggle('on',mode==='new');$('#mAdd',m).classList.toggle('on',mode==='add');
    if(mode==='add'){if(!target||!L.find(b=>b.id===target))target=(cb&&L.find(b=>b.id===cb.id)?cb.id:L[L.length-1].id);const tb=L.find(b=>b.id===target);
      $('#asgI',m).innerHTML=`<button class="s-sel" id="asgSel" style="width:100%"><span class="v" dir="auto">${esc(tb.name)}</span>${Studio.ic('chevron-down')}</button>`}
    else $('#asgI',m).innerHTML=`<input type="text" id="aNm" value="${esc(($('#aNm',m)||{}).value??g.name)}" placeholder="${esc(t('asgPh'))}" dir="auto" style="width:100%">`};
  draw();
  m.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='aX'){m.remove();res(null);return}
    if(b.id==='coNew'){newCo='';mode='new';draw();setTimeout(()=>{const i=$('#aCo',m);if(i)i.focus()},30);return}
    if(b.id==='coBack'){newCo=null;draw();return}
    if(b.id==='coSel'){Studio.select(b,list,co,v=>{co=v;target=null;draw()});return}
    if(b.id==='asgSel'){Studio.select(b,bOfCo(co).map(x=>({v:x.id,t:x.name+' · '+t('students')(x.subs.length)})),target,v=>{target=v;draw()});return}
    if(b.id==='mNew'||b.id==='mAdd'){mode=b.id==='mNew'?'new':'add';draw();return}
    if(b.id==='aOk'){const key=newCo!=null?'x:'+(($('#aCo',m)||{}).value||'').trim():co;if(newCo!=null&&key==='x:'){toast(tr('اكتب اسم المساق','Type the course name'));return}
      const o={};setCo(o,key);
      if(mode==='add'){if(target!==S.b){S.b=target;S.cur=null;runAll()}m.remove();res({mode:'add',course:o.course,cid:o.cid,name:''});return}
      const name=(($('#aNm',m)||{}).value||'').trim()||t('asg')+' '+(S.batches.length+1);m.remove();res({mode:'new',course:o.course,cid:o.cid,name})}})})}
