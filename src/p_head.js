'use strict';
/* Check 2 — on Studio Core. The engine (analysis, readers) is unchanged from 1.2.5; the interface follows the Studio layout:
   Navigator (institution › term › course tree → assignment → students), workspace card (text / similarity), Properties (student, pair, assignment), Toolbar. */
const APP_VER='2.14.1';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* the older icon names used inside dialogs, drawn with the core's icons */
const ICM={close:'x',trash:'trash-2',sheet:'table-2',printer:'file-down',import:'download',export:'upload',file:'file',info:'info',note:'message-square-text',sliders:'sliders-horizontal',next:'chevron-left',prev:'chevron-right'};
const ic=n=>Studio.ic(ICM[n]||n);
const tr=(a,e)=>Studio.tr(a,e);
const num=v=>typeof v==='number'&&isFinite(v);
const r05=x=>Math.round(x*2)/2;
const fmt=v=>num(v)?String(Math.round(v*100)/100):'—';
const normNum=s=>String(s).replace(/[٠-٩]/g,d=>d.charCodeAt(0)-0x660).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-0x6F0).replace(/[٫,،]/g,'.');
const pnum=(v,d)=>{const x=parseFloat(normNum(v));return isNaN(x)?d:x};
