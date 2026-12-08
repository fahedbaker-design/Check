/* ---------- small ui helpers (dialogs drawn with the core look) ---------- */
const toast=(m,a)=>Studio.toast(m,a);
function modal(html){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="box" role="dialog" aria-modal="true" dir="${L.dir}">${html}</div>`;document.body.appendChild(m);Studio.icons(m);Studio.apply(m);
  m.addEventListener('click',e=>{if(e.target===m&&!m.dataset.busy&&!m.dataset.keep)m.remove()});return m}
function busy(msg){const m=modal(`<h2 id="bt">${esc(msg)}</h2><div class="bprog"><i id="bb"></i></div><div class="small" id="bs"></div>`);m.dataset.busy='1';return{set(a,b,f){$('#bt',m).textContent=a;$('#bs',m).textContent=b||'';if(f!=null)$('#bb',m).style.width=(f*100)+'%'},close(){m.remove()}}}
const T=(n,d)=>` data-tip="${esc(n+'|'+(d||''))}" aria-label="${esc(n)}"`;
const tick=()=>new Promise(r=>setTimeout(r,0));
const hideTip=()=>{try{Studio.hideTip()}catch(e){}};
const B=(icn,tk,act,cls,extra)=>`<button class="s-btn${cls?' '+cls:''}" data-ic="${icn}" data-tk="${tk}" data-act="${act}"${extra||''}></button>`;
const SEC=(title,actions,body,key,cls)=>{const f=key&&Studio.secFolded(key);return `<div class="s-sec${f?' min':''}${cls?' '+cls:''}"${key?` data-sec="${key}"`:''}><div class="s-st"><span class="n">${esc(title)}</span>${actions||''}${key?`<button class="s-btn" data-s="secfold" data-ic="chevron-up" data-tk="${f?'expand':'collapse'}"></button>`:''}</div>${body}</div>`};
document.addEventListener('pointerdown',e=>hideBub(e),true);
