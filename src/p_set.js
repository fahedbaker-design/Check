/* ---------- settings (2.11.0, user 2026-12-11, option C) ----------
   The core's Settings window with three tabs: «عام | القواعد | اختصارات».
   عام: the short choices only (keep submissions, the two thresholds, reset, delete saved submissions).
   القواعد: the long lists and the weights as cards in two columns, for reading; each card's «تعديل» opens
   an edit window that keeps nothing until «حفظ» (Studio Core rule 20). */
const numIn=(v,d)=>{v=parseFloat(String(v).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632));return isNaN(v)?d:v};
const lines=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
/* one rules card: title, count, its items as small chips (the first ones), «تعديل» */
function ruleCard(id,title,count,chips,more){
  return `<div class="rcard"><div class="rh"><span class="n">${esc(title)}</span>${count!=null?`<span class="c">${esc(String(count))}</span>`:''}<span class="sp"></span><button class="s-btn w" data-redit="${id}">${esc(tr('تعديل','Edit'))}</button></div>${chips}${more||''}</div>`}
function chipsOf(L,max){const s=L.slice(0,max).map(x=>`<span dir="auto">${esc(x)}</span>`).join('');return `<div class="rchips">${s}${L.length>max?`<span class="m">+${L.length-max}</span>`:''}</div>`}
function wTable(rows,two){return `<div class="rw${two?'':' one'}">${rows.map(r=>`<span class="l">${esc(r[0])}</span>${r.slice(1).map(v=>`<i>${esc(String(v))}</i>`).join('')}`).join('')}</div>`}
const RL=()=>({
  phr:{t:tr('العبارات الجاهزة','Stock phrases'),info:t('setPhr'),get:()=>SET.phr,set:v=>{SET.phr=v}},
  neg:{t:tr('أساليب: نفي ثم إثبات','Patterns: negation then affirmation'),info:t('setNeg'),get:()=>SET.neg||DEF_NEG,set:v=>{SET.neg=v}},
  disc:{t:tr('الإفصاح: الأدوات · الأفعال','Disclosure: tools · verbs'),two:[[t('setDiscT'),()=>SET.discT||DEF_DISC_T,v=>{SET.discT=v}],[t('setDiscV'),()=>SET.discV||DEF_DISC_V,v=>{SET.discV=v}]]},
  enhum:{t:tr('إنجليزية · عامية','English · colloquial'),two:[[t('setPhrEn'),()=>SET.phrEn||DEF_PHRASES_EN,v=>{SET.phrEn=v}],[t('setHum'),()=>SET.hum,v=>{SET.hum=v}]]}});
function rulesBody(){const R=RL(),S2=t('S'),TK=t('TK'),W=SET.w;
  const one=k=>{const L=lines(R[k].get());return ruleCard(k,R[k].t,L.length,chipsOf(L,8))};
  const two=k=>{const a=lines(R[k].two[0][1]()),b=lines(R[k].two[1][1]());return ruleCard(k,R[k].t,a.length+' · '+b.length,chipsOf(a,5)+chipsOf(b,4))};
  const wl=[...SIG_AI,...SIG_HU].filter(k=>DEF_W[k]);
  return `<div class="rgrid">${one('phr')}${one('neg')}${two('disc')}${two('enhum')}
    ${ruleCard('w',tr('أوزان المؤشرات اللغوية','Linguistic weights'),tr('لكل مرة · الحد','each · cap'),wTable(wl.map(k=>[S2[k],W[k][0],W[k][1]]),true))}
    ${ruleCard('hz',tr('أوزان آثار الأنسنة','Humanizer weights'),tr('لكل مرة · الحد','each · cap'),wTable(Object.keys(HZ_PTS).map(k=>[t('HZ')[k],SET.hz[k][0],SET.hz[k][1]]),true))}
    ${ruleCard('t',tr('أوزان مؤشرات الملفات','File weights'),tr('نقاط','points'),wTable(Object.keys(DEF_TECH).map(k=>[TK[k]||k,SET.tech[k]]),false))}</div>`}
function genBody(){
  return `<div class="s-sec">${Studio.setRow({label:t('setKeep'),info:t('setKeepD'),end:Studio.sw(SET.keep,'id="sKeep"')})}</div>
  <div class="s-sec"><div class="s-st"><span class="n">${esc(t('setTh'))}</span></div><div class="s-row">
    <label class="s-field"><span class="k">${esc(t('thRev'))}</span><input type="number" id="thR" value="${SET.th.rev}" min="1" max="99" inputmode="numeric"></label>
    <label class="s-field"><span class="k">${esc(t('thHigh'))}</span><input type="number" id="thH" value="${SET.th.high}" min="1" max="100" inputmode="numeric"></label></div></div>
  <div class="s-sec"><div class="s-row"><button class="s-btn w" id="sReset">${esc(t('reset'))}</button><span class="sp"></span><button class="s-btn w bad" id="sWipe">${Studio.ic('trash-2')}<span>${esc(t('clearData'))}</span></button></div></div>`}
function applySet(){setSave();runAll();renderAll()}
function openSettings(tab){let first=tab;   /* the asked tab only on this opening; a window that goes back to Settings keeps the last one */
  Studio.settings({body:genBody(),tabs:[{v:'rules',t:tr('القواعد','Rules'),body:rulesBody(),wide:true}],onOpen:m=>{
    if(first){Studio.tab(m,first);first=null}
    const th=()=>{SET.th.rev=clamp(numIn($('#thR',m).value,40),1,99);SET.th.high=clamp(numIn($('#thH',m).value,65),SET.th.rev+1,100);applySet()};
    $('#thR',m).addEventListener('change',th);$('#thH',m).addEventListener('change',th);
    m.addEventListener('change',e=>{if(e.target.id!=='sKeep')return;const k=!!(e.detail&&e.detail.value);if(k!==SET.keep){SET.keep=k;if(k)save();else wipe()}setSave()});
    /* the key window goes back to Settings; saving the key loads the tree from Marks */
    m.addEventListener('click',e=>{const k=e.target.closest('[data-s=ghkey]');if(!k)return;e.stopPropagation();Studio.ghKey({back:true,onSave:async()=>{idxErr='';await loadIdx();renderNav()}})},true);
    m.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.redit){ruleEdit(b.dataset.redit);return}
      if(b.id==='sReset'){if(!await ask(t('reset')+'?',[['y',t('reset'),'danger']]))return;const k=SET.keep;SET=SET_DEF();SET.keep=k;applySet();openSettings('gen');return}
      if(b.id==='sWipe'){if(await ask(t('confirmClear'),[['y',t('clearData'),'danger']])){await wipe();S.batches=[];S.b=null;R.clear();S.view='empty';Studio.closeSheet();renderAll();toast(t('deleted'))}}})}})}
/* the edit window of one card: one item per line, «حفظ» keeps it (rule 20); it goes back to Settings on «القواعد» */
function ruleEdit(k){const R=RL(),back=()=>openSettings('rules');
  const ta=(id,v,lab)=>`<div class="s-sec">${lab?`<div class="s-hint">${esc(lab)}</div>`:''}<textarea class="s-text" id="${id}" dir="auto" rows="12">${esc(v)}</textarea></div>`;
  const num=(id,v)=>`<input type="number" data-n="${id}" value="${v}" inputmode="numeric">`;
  let title,body,save;
  if(R[k]&&R[k].get){title=R[k].t;body=ta('rT',R[k].get(),R[k].info);save=d=>{R[k].set($('#rT',d).value)}}
  else if(R[k]&&R[k].two){title=R[k].t;body=ta('rA',R[k].two[0][1](),R[k].two[0][0])+ta('rB',R[k].two[1][1](),R[k].two[1][0]);save=d=>{R[k].two[0][2]($('#rA',d).value);R[k].two[1][2]($('#rB',d).value)}}
  else{const S2=t('S'),TK=t('TK');
    const rows=k==='w'?[...SIG_AI,...SIG_HU].filter(x=>DEF_W[x]).map(x=>[S2[x],num('w0'+x,SET.w[x][0]),num('w1'+x,SET.w[x][1])])
      :k==='hz'?Object.keys(HZ_PTS).map(x=>[t('HZ')[x],num('w0'+x,SET.hz[x][0]),num('w1'+x,SET.hz[x][1])])
      :Object.keys(DEF_TECH).map(x=>[TK[x]||x,num('w0'+x,SET.tech[x])]);
    title=k==='w'?tr('أوزان المؤشرات اللغوية','Linguistic weights'):k==='hz'?tr('أوزان آثار الأنسنة','Humanizer weights'):tr('أوزان مؤشرات الملفات','File weights');
    body=`<div class="s-sec"><div class="s-hint">${esc(k==='t'?t('setT'):k==='hz'?t('setHz'):t('setW'))}</div><div class="redw${k==='t'?' one':''}">${rows.map(r=>`<span class="l">${esc(r[0])}</span>${r.slice(1).join('')}`).join('')}</div></div>`;
    save=d=>{const g=(id,def)=>{const i=d.querySelector(`[data-n="${id}"]`);return i?numIn(i.value,def):def};
      if(k==='w')Object.keys(SET.w).forEach(x=>{if(DEF_W[x])SET.w[x]=[g('w0'+x,SET.w[x][0]),g('w1'+x,SET.w[x][1])]});
      else if(k==='hz')Object.keys(HZ_PTS).forEach(x=>{SET.hz[x]=[g('w0'+x,SET.hz[x][0]),g('w1'+x,SET.hz[x][1])]});
      else Object.keys(DEF_TECH).forEach(x=>{SET.tech[x]=g('w0'+x,SET.tech[x])})}}
  Studio.sheet({title,body,back,onSave:d=>{save(d);applySet()}})}
