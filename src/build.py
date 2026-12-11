#!/usr/bin/env python3
"""Assemble Check 2.x index.html: Studio Core shell + unchanged engine (1.2.5) + reused 1.2.5 app blocks + new interface."""
import re, sys, pathlib
H = pathlib.Path(__file__).parent
CORE = '1.18.1'
old = (H / 'base-1.2.5.html').read_text()
sc = re.findall(r'<script[^>]*>([\s\S]*?)</script>', old)
eng, app = sc[0], sc[1]

def cut(a, b):
    i = app.index(a); j = app.index(b, i + 1) if b else len(app)
    return app[i:j]

def rep(s, a, b, n=1):
    c = s.count(a)
    if c != n: sys.exit(f'patch failed ({c}x): {a[:70]}')
    return s.replace(a, b)

K1a = cut('const nf=', '/* ---------- decisions')
K1a = rep(K1a, 'function runAll(){', 'function runAll(){TXC.clear();')
K1a = rep(K1a, "disc:'النتيجة مؤشر يساعدك تقرر مين تراجع، وليست دليلاً أو حكماً. القرار النهائي لك؛ والتقييم الحقيقي في Grade.'",
               "disc:'النتيجة مؤشر يساعدك تقرر مين تراجع، وليست دليلاً أو حكماً. القرار النهائي لك.'")
K1a = rep(K1a, "disc:'The score is an indicator to help you decide whom to review — not proof or a verdict. The decision is yours; real marking happens in Grade.'",
               "disc:'The score is an indicator to help you decide whom to review — not proof or a verdict. The decision is yours.'")
K1a = rep(K1a, "zUnD:'صور فقط، أو بلا نص، أو PDF تالف، أو بالإنجليزية'", "zUnD:'بلا نص، أو PDF تالف، أو بالإنجليزية (الصور تُصحَّح في Grade)'")
K1a = rep(K1a, "zUnD:'Images only, no text, broken PDF, or English'", "zUnD:'No text, broken PDF, or English (images are graded in Grade)'")
K1a = rep(K1a, "zUnQ:n=>'إعطاء صفر لـ '+n+' تسليم غير مقروء (صور، بلا نص، PDF تالف، إنجليزي)؟'", "zUnQ:n=>'إعطاء صفر لـ '+n+' تسليم غير مقروء (بلا نص، PDF تالف، إنجليزي)؟'")
K1a = rep(K1a, "released:b&&b.grade&&b.grade.released||''", "released:''")
K1b = cut('const lvColor', '/* ---------- small ui helpers')
BUB = cut('/* bubble', '/* ---------- import')
BUB = rep(BUB, "closest('mark,#bub')", "closest('mark,#bub,.inf')")
IMP = cut('/* ---------- import', '/* ---------- rendering')
IMP = rep(IMP, "if(o)o.files.push(...s.files);else S.subs.push(s)", "if(o){for(const f of s.files){const k=o.files.findIndex(x=>x.name===f.name);if(k>=0)o.files[k]=f;else o.files.push(f)}}else S.subs.push(s)")
IMP = rep(IMP, "S.view='list';S.cur=null;render()", "S.view='text';S.cur=null;UI.newCo=null;render()")
IMP = rep(IMP, "runAll();save();S.view='list';render()", "runAll();save();S.view='text';S.cur=null;render()")
IMP = rep(IMP, "if(dest.mode==='new'){const b={id:bid(),course:dest.course,", "if(dest.mode==='new'){const b={id:bid(),course:dest.course,cid:dest.cid||'',")
IMP = rep(IMP, "value=\"${esc(g.course||(cb&&cb.course)||'')}\"", "value=\"${esc(UI.newCo||g.course||(cb&&cb.course)||'')}\"")
IMP = rep(IMP, "${cb?`<div class=\"seg\"", "${cb&&!UI.newCo?`<div class=\"seg\"")
MK = cut('function marks(', 'function gradeCard')
RD = cut('/* plain-language reading of a PowerPoint', 'function vStu')
SETT = cut('/* ---------- settings ----------', '/* ---------- export')
SETT = rep(SETT, "const cb=curB();\n  const m=modal(", "const cb=null;\n  const m=modal(")
# rule 16 (1.17.0): the keep-submissions setting is a switch row, not a checkbox
SETT = rep(SETT, "<label class=\"chk\"><input type=\"checkbox\" id=\"sKeep\" ${SET.keep?'checked':''}> ${esc(t('setKeep'))}</label><div class=\"small\">${esc(t('setKeepD'))}</div>", "${Studio.setRow({label:t('setKeep'),info:t('setKeepD'),end:Studio.sw(SET.keep,'id=\"sKeep\"')})}")
SETT = rep(SETT, "const k=$('#sKeep',m).checked;", "const k=$('#sKeep',m).classList.contains('on');")
# core 1.18.0 (rules 12, 16, 17): Settings is the core's Studio.settings window: «عام | اختصارات» tabs, the language row,
# the GitHub key row and the about block come from the core. Its handlers are wired in onOpen, so a window that goes back
# to Settings (the key window) wires them again. Changes are kept as they are made (no Save button).
SETT = rep(SETT, "const m=modal(`<div class=\"mh\"><h2>${esc(t('setH'))}</h2><button class=\"ib\" id=\"sX\"${T(t('saveClose'),'')}>${ic('close')}</button></div>", "const body=(`")
SETT = rep(SETT, "<div class=\"small\">${esc(t('ver'))} ${APP_VER}</div>`);", "`);\n  Studio.settings({body,onOpen:m=>{let ct=0;const veil=m.closest('.s-veil');\n  veil.addEventListener('click',e=>{if(e.target===veil||e.target.closest('[data-x]'))commit()},true);\n  m.addEventListener('change',()=>commit());m.addEventListener('input',()=>{clearTimeout(ct);ct=setTimeout(commit,500)});\n  m.addEventListener('click',e=>{const k=e.target.closest('[data-s=ghkey]');if(!k)return;e.stopPropagation();commit();Studio.ghKey({back:true,onSave:async()=>{idxErr='';await loadIdx();renderNav()}})},true);")
SETT = SETT.replace("m.remove();", "Studio.closeSheet();")
SETT = SETT.rstrip()
assert SETT.endswith('}')
SETT = SETT[:-1] + "}})}\n\n"
EXP = cut('/* ---------- export', '/* ---------- wiring')
EXP = rep(EXP, "if(g.m===0){row[grC]='0';ok++}", "if(g.m!=null){row[grC]=String(g.m);ok++}")
EXP = rep(EXP, "if(g.m===0)out.push", "if(g.zero)out.push")
EXP = rep(EXP, "${gm===0?t('cDec')+' 0  ·  ':''}", "${gm!=null?t('cMark')+' '+fmt(gm)+'  ·  ':''}")
EXP = rep(EXP, "try{await Promise.all(['400 20px Inter'", "pdfFonts();await new Promise(r=>setTimeout(r,500));try{await Promise.all(['400 20px Inter'")
EXP = rep(EXP, "['الطالب','الرقم','القرار','السبب','المؤشر']:['Student','ID','Decision','Reason','Score']", "['الطالب','القرار','السبب','المؤشر']:['Student','Decision','Reason','Score']")
EXP = rep(EXP, "out.push([s.name,s.sid,0,", "out.push([s.name,0,")
EXP = rep(EXP, "['الترتيب','الطالب','الرقم','الملفات'", "['الترتيب','الطالب','الملفات'")
EXP = rep(EXP, "['Rank','Student','ID','Files'", "['Rank','Student','Files'")
EXP = rep(EXP, "out.push([i+1,s.name,s.sid,", "out.push([i+1,s.name,")
EXP = rep(EXP, "${s.sid?s.sid+' · ':''}${r.words}", "${r.words}")
EXP += "\n/* the PDF report is drawn with Inter + IBM Plex Sans Arabic; they load only when a report is made */\nfunction pdfFonts(){if($('#pdfFonts'))return;const l=document.createElement('link');l.id='pdfFonts';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=IBM+Plex+Sans+Arabic:wght@400;600&display=swap';document.head.appendChild(l)}\n"

r = lambda n: (H / n).read_text()
APP = '\n'.join([r('p_head.js'), K1a, r('p_dec.js'), K1b, r('p_help.js'), BUB, IMP, MK, RD, SETT, EXP, r('p_ui.js')])
ver = re.search(r"const APP_VER='([^']+)'", APP).group(1)
out = r('shell.html').replace('{{CORE}}', CORE).replace('{{CSS}}', r('app.css')).replace('{{ENGINE}}', eng.strip()).replace('{{APP}}', APP)
dst = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else H.parent / 'index.html')  # default: the repo root (the published page), never src/
dst.write_text(out)
(dst.parent / 'sw.js').write_text(r('sw.tpl.js').replace('{{VER}}', ver).replace('{{CORE}}', CORE))
print('built', ver, len(out))
