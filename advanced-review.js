/* Chess Clash: clock-consumption analysis and independent legal move comparison.
   Both features are read-only and available after the real match has ended. */
(()=>{
'use strict';
const el=id=>document.getElementById(id);
const mk=(tag,text,klass)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(klass)n.className=klass;return n;};
const validMs=ms=>typeof ms==='number'&&Number.isFinite(ms)&&ms>=0&&ms<=86400000;
const msText=ms=>{
 if(!validMs(ms))return '–';
 if(ms<10000)return (Math.round(ms/100)/10).toLocaleString(document.documentElement.lang||'de',{minimumFractionDigits:1,maximumFractionDigits:1})+' s';
 if(ms<60000)return Math.round(ms/1000)+' s';
 const seconds=Math.round(ms/1000);return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' min';
};
const colorText=c=>c===1?'Weiß':'Schwarz';
const median=arr=>{const a=arr.slice().sort((x,y)=>x-y),n=a.length;return n?(a[Math.floor((n-1)/2)]+a[Math.floor(n/2)])/2:null;};
function timeSummary(recs,limit,data=[]){
 const samples=[];
 for(let i=0;i<recs.length;i++){
  const r=recs[i]||{};
  if(![1,-1].includes(r.player)||!validMs(r.thinkMs)||!validMs(r.clockLeftMs))continue;
  const ev=data[i];
  samples.push({ply:i+1,player:r.player,number:Number.isInteger(r.number)?r.number:Math.floor(i/2)+1,san:String(r.san||'–'),ms:r.thinkMs,left:r.clockLeftMs,loss:Number.isFinite(ev?.loss)?ev.loss:null,label:ev?.label||''});
 }
 const by={};
 for(const c of [1,-1]){
  const list=samples.filter(x=>x.player===c),med=median(list.map(x=>x.ms));
  // Relative to that player's measured moves; short games with fewer than three
  // observations do not produce a misleading judgment.
  const threshold=list.length>=3?Math.max(med*2,med+2000,Math.max(0,Number(limit)||0)*10):Infinity;
  const pressure=Math.min(30000,Math.max(3000,Math.max(0,Number(limit)||0)*50));
  for(const x of list){
   x.slow=x.ms>=threshold;
   x.slowError=x.slow&&x.loss!==null&&x.loss>=180;
   x.fastError=list.length>=3&&x.loss!==null&&x.loss>=180&&x.ms<=med/2&&x.ms<=2000;
   x.pressure=x.left<=pressure;
  }
  by[c]={count:list.length,total:list.reduce((s,x)=>s+x.ms,0),average:list.length?list.reduce((s,x)=>s+x.ms,0)/list.length:null,median:med,slow:list.filter(x=>x.slow).length,slowErrors:list.filter(x=>x.slowError).length,threshold,longest:list.slice().sort((a,b)=>b.ms-a.ms)[0]||null};
 }
 return {samples,by,total:recs.length};
}
function timeCurrent(id,recs,ply){
 const host=el(id);const r=ply?recs[ply-1]:null;
 host.hidden=!ply;
 if(!ply){host.textContent='';return;}
 host.textContent=r&&validMs(r.thinkMs)&&validMs(r.clockLeftMs)?'⏱ Zugzeit: '+msText(r.thinkMs)+' · Restzeit vor Zeitbonus: '+msText(r.clockLeftMs):'Für diesen Zug wurde keine Zugzeit gespeichert.';
}
function drawTime(prefix,recs,limit,data,ply,jump){
 const res=timeSummary(recs,limit,data),filter=el(prefix+'Filter').value;
 const displayed=res.samples.filter(x=>filter==='all'||String(x.player)===filter);
 el(prefix+'Coverage').textContent=res.samples.length+' / '+res.total+' Züge mit Zeitmessung';
 const stats=el(prefix+'Stats'),rows=el(prefix+'Rows'),note=el(prefix+'Note'),scroll=rows.scrollTop;
 stats.replaceChildren();rows.replaceChildren();
 if(!res.samples.length){
  note.textContent='Noch keine gemessenen Zugzeiten. Die Messung gilt für neue Partien mit aktiver Schachuhr; ältere Partien, Spiele ohne Uhr und einige Sondermodi haben keine Daten.';
  return;
 }
 note.textContent='Gold: auffällig lange Züge (mindestens doppelt so lange wie der eigene Median und mindestens 2 Sekunden darüber sowie mindestens 1 % der anfänglichen Bedenkzeit). Rot: zusätzlich ein größerer Analysefehler. Lange Bedenkzeit ist nicht automatisch ein Fehler. Die Restzeit gilt vor einem möglichen Zeitbonus.';
 for(const c of [1,-1]){
  if(filter!=='all'&&filter!==String(c))continue;
  const d=res.by[c],card=mk('div',undefined,'cc-time-stat');
  card.append(mk('small',(c===1?'⚪ ':'⚫ ')+colorText(c)));
  card.append(mk('strong',d.count?'Ø '+msText(d.average)+' / Zug':'–'));
  card.append(mk('small','Gesamt: '+(d.count?msText(d.total):'–')+' · '+d.count+' Züge'));
  card.append(mk('small',d.count<3?'Zu wenige Züge für Vergleich der Bedenkzeit.':d.slow+' auffällig lange Züge'+(d.slowErrors?' · '+d.slowErrors+' mit Fehler':'') ));
  if(d.longest){
   const b=mk('button','Längster Zug: '+d.longest.san+' · '+msText(d.longest.ms),'btn');
   b.type='button';b.onclick=()=>jump(d.longest.ply);card.append(b);
  }stats.append(card);
 }
 if(!displayed.length){note.textContent='Für diese Farbe sind keine gemessenen Zugzeiten vorhanden.';return;}
 const max=Math.max(1,...displayed.map(x=>x.ms));
 for(const x of displayed){
  const b=mk('button',undefined,'cc-time-row'+(x.slowError?' slow-error':x.slow?' slow':'')+(ply===x.ply?' current':''));
  b.type='button';b.dataset.timingPly=String(x.ply);b.setAttribute('aria-current',String(ply===x.ply));
  const tag=mk('b',(x.player===1?'⚪ ':'⚫ ')+x.number+(x.player===1?'. ':'… ')+x.san);
  const bar=mk('span',undefined,'cc-time-bar'),fill=mk('i');fill.style.width=Math.max(2,Math.min(100,x.ms/max*100))+'%';bar.append(fill);
  const value=mk('span',msText(x.ms),'cc-time-value');
  const flags=[x.slowError?'Langer Zug mit größerem Fehler':x.slow?'Auffällig lange Bedenkzeit':x.fastError?'Schneller Zug mit größerem Fehler':'',x.pressure?'Zeitdruck':'',x.label].filter(Boolean).join(' · ');
  const info=mk('span','Restzeit: '+msText(x.left)+(flags?' · '+flags:''),'cc-time-sub');
  b.append(tag,bar,value,info);b.onclick=()=>jump(x.ply);rows.append(b);
 }
 rows.scrollTop=scroll;
}
function selectTimeRow(prefix,ply){
 el(prefix+'Rows').querySelectorAll('[data-timing-ply]').forEach(n=>{const current=Number(n.dataset.timingPly)===ply;n.classList.toggle('current',current);n.setAttribute('aria-current',String(current));});
}
let cinemaData=null,cinemaPly=0;
function refreshCinema(){
 if(!cinemaData)return;
 drawTime('ccCinemaTime',cinemaData.moves||[],Number(cinemaData.timeLimit)||0,[],cinemaPly,p=>{ccCinemaJump(p);});
}
function openCinema(data){
 cinemaData=data;cinemaPly=0;el('ccCinemaTimeDetails').open=false;
 const visible=Array.isArray(data?.moves)&&data.moves.some(r=>validMs(r.thinkMs)&&validMs(r.clockLeftMs));
 el('ccCinemaTimeDetails').hidden=!visible;
 if(!visible){el('ccCinemaTimeRows').replaceChildren();el('ccCinemaTimeStats').replaceChildren();}
}
function cinemaAt(data,ply){
 cinemaData=data;cinemaPly=ply;
 timeCurrent('ccCinemaTimeCurrent',data.moves||[],ply);
 if(el('ccCinemaTimeDetails').open)selectTimeRow('ccCinemaTime',ply);
}
el('ccCinemaTimeDetails').addEventListener('toggle',()=>{if(el('ccCinemaTimeDetails').open)refreshCinema();});
el('ccCinemaTimeFilter').onchange=refreshCinema;
function refreshTime(){
 if(!el('ccTimeDetails').open)return;
 drawTime('ccTime',records,timeLimit,analysisData,analysisPly,p=>{showAnalysisPly(p);el('analysisBoard').scrollIntoView({block:'center',behavior:'smooth'});});
}
el('ccTimeDetails').addEventListener('toggle',()=>{if(el('ccTimeDetails').open)refreshTime();});
el('ccTimeFilter').onchange=refreshTime;

// Legal choices in the exact position before the selected recorded move.
// Three candidates are evaluated at equal local depth; original history is never mutated.
const selectIds=['ccCompareA','ccCompareB','ccCompareC'];
const selects=selectIds.map(el);
let comparePly=-1,compareBefore=null,compareMoveSet=[],compareToken=0,compareBusy=false,compareRows=[];
const available=()=>analysisFinished()&&!analysisRunning&&!ccFreeSfBusy&&!el('ccSfStart').disabled;
const clearResults=()=>{compareRows=[];el('ccCompareResults').replaceChildren();el('ccCompareStepWrap').hidden=true;};
function chooseDefaults(moves,rec,analysis){
 const actual=moves.find(m=>uci(m)===rec?.uci);
 const order=[...(actual?[uci(actual)]:[]),...(analysis?.alternatives||[]).map(x=>x.uci),...moves.map(uci)];
 const unique=[...new Set(order)].filter(code=>moves.some(m=>uci(m)===code));
 return unique.slice(0,3);
}
function setCompareButton(){
 const selected=selects.map(s=>s.value).filter(Boolean);
 el('ccCompareRun').disabled=compareBusy||!available()||!compareBefore||compareMoveSet.length<2||selected.length<2||new Set(selected).size!==selected.length;
}
function compareUnavailable(message){
 compareBefore=null;compareMoveSet=[];compareBusy=false;compareToken++;clearResults();
 for(const s of selects){s.replaceChildren();s.disabled=true;}
 el('ccComparePosition').textContent='';el('ccCompareStatus').textContent=message;setCompareButton();
}
function prepareCompare(ply){
 if(!el('ccCompareDetails').open)return;
 if(!available()){
  if(compareBefore||comparePly!==ply)compareUnavailable('Warte, bis die Partieanalyse abgeschlossen ist.');
  comparePly=ply;setCompareButton();return;
 }
 if(ply<1||!history[ply-1]){
  compareUnavailable('Wähle einen gespielten Zug aus der Zugliste, um seine Ausgangsstellung zu vergleichen.');
  comparePly=ply;return;
 }
 const before=history[ply-1];
 if(!ccReviewStandard(before)){
  compareUnavailable('Der direkte Zugvergleich unterstützt klassische Schachregeln; für Sonderregeln bleibt die vorhandene Partieanalyse verfügbar.');
  comparePly=ply;return;
 }
 if(compareBefore===before&&comparePly===ply){if(!compareRows.length&&!compareBusy)el('ccCompareStatus').textContent='Wähle zwei oder drei unterschiedliche Züge. Die lokale Suche bewertet alle gleich tief; sie verändert die Partie nicht.';setCompareButton();return;}
 compareToken++;compareBusy=false;comparePly=ply;compareBefore=before;compareMoveSet=legal(before);clearResults();
 const defaults=chooseDefaults(compareMoveSet,records[ply-1],analysisData[ply-1]);
 el('ccComparePosition').textContent='Stellung vor Zug '+before.full+' · '+colorText(before.t)+' am Zug';
 for(let i=0;i<selects.length;i++){
  const select=selects[i];select.replaceChildren();
  if(i===2){const opt=mk('option','Kein dritter Zug');opt.value='';select.append(opt);}
  for(const m of compareMoveSet){const opt=mk('option',notation(before,m)+(uci(m)===records[ply-1]?.uci?' · gespielt':''));opt.value=uci(m);select.append(opt);}
  select.value=defaults[i]||'';select.disabled=compareMoveSet.length<2;
 }
 el('ccCompareStatus').textContent=compareMoveSet.length<2?'Hier gibt es weniger als zwei legale Züge.':'Wähle zwei oder drei unterschiedliche Züge. Die lokale Suche bewertet alle gleich tief; sie verändert die Partie nicht.';
 setCompareButton();
}
function makeCandidate(before,m){
 const first=apply(before,m),result=reviewSearch(first,2),states=[before,first],moves=[m];
 for(const reply of result.pv||[]){
  const actual=legal(states.at(-1)).find(x=>uci(x)===uci(reply));if(!actual)break;
  moves.push(actual);states.push(apply(states.at(-1),actual));
 }
 return {uci:uci(m),name:notation(before,m),score:result.score,states,moves,line:reviewLine(before,moves)};
}
function analysisBoard(state,flipped,last){
 const board=mk('div',undefined,'cc-compare-board');board.setAttribute('role','img');board.setAttribute('aria-label','Schachstellung');
 for(let row=0;row<8;row++)for(let col=0;col<8;col++){
  const i=flipped?(7-row)*16+7-col:row*16+col,piece=state.b[i];
  const cell=mk('div',undefined,'cc-compare-square '+(((i>>4)+(i&7))%2?'dark':'light'));
  if(last&&(i===last.f||i===last.t))cell.classList.add('last');
  cell.title=sq(i);
  if(piece!=='.'){const icon=mk('span',undefined,'cc-compare-piece '+(side(piece)===1?'whitepiece':'blackpiece'));paintPiece(icon,piece);cell.append(icon);}
  board.append(cell);
 }return board;
}
function drawCompare(){
 const root=el('ccCompareResults');root.replaceChildren();
 if(!compareRows.length||!compareBefore)return;
 const step=Number(el('ccCompareStep').value)||1,figureColor=compareBefore.t;
 const best=Math.max(...compareRows.map(x=>figureColor*x.score));
 el('ccCompareStepText').textContent=String(step)+' / '+el('ccCompareStep').max;
 for(const [i,r] of compareRows.entries()){
  const diff=Math.max(0,best-figureColor*r.score),bestHere=diff===0;
  const panel=mk('article',undefined,'cc-compare-card'+(bestHere?' best':''));
  const isOriginal=records[comparePly-1]?.uci===r.uci;
  const title=mk('h4',['A','B','C'][i]+' · '+r.name);
  const label=mk('small',[isOriginal?'Gespielter Zug':'Alternative',bestHere?'Beste der Auswahl':''].filter(Boolean).join(' · '));
  panel.append(title,label,mk('div',reviewScoreText(r.score),'cc-compare-score'));
  panel.append(mk('small',bestHere?'Kein Verlust zur besten Auswahl':Math.abs(r.score)>=90000||Math.abs(best)>=90000?'Andere Mattbewertung':'Abstand zur besten Auswahl: '+diff.toFixed(0)+' cp'));
  const actualStep=Math.min(step,r.moves.length);
  panel.append(analysisBoard(r.states[actualStep],figureColor===-1,r.moves[actualStep-1]));
  panel.append(mk('p',r.line));
  if(actualStep<step)panel.append(mk('small','Fortsetzung endet hier.'));
  root.append(panel);
 }
}
async function runCompare(){
 if(el('ccCompareRun').disabled)return;
 const chosen=selects.map(s=>s.value).filter(Boolean),before=compareBefore,ply=comparePly,token=++compareToken,setting=ccProStrength;
 if(!before||chosen.length<2||new Set(chosen).size!==chosen.length)return;
 compareBusy=true;clearResults();setCompareButton();
 el('ccCompareStatus').textContent='Vergleiche ausgewählte legale Züge …';
 const out=[];
 try{
  for(const code of chosen){
   await new Promise(resolve=>setTimeout(resolve,0));
   if(token!==compareToken||compareBefore!==before||comparePly!==ply||!available())return;
   if(ccProStrength!==setting)throw Error('Analyse-Tiefe wurde geändert. Starte den Vergleich erneut.');
   const m=legal(before).find(x=>uci(x)===code);if(!m)throw Error('Ein Zug ist nicht mehr legal.');
   const r=makeCandidate(before,m);if(!Number.isFinite(r.score))throw Error('Keine Bewertung verfügbar.');out.push(r);
  }
  if(token!==compareToken)return;
  compareRows=out;
  const slider=el('ccCompareStep');slider.max=String(Math.max(...out.map(x=>x.moves.length)));slider.value='1';
  el('ccCompareStepWrap').hidden=Number(slider.max)<=1;
  el('ccCompareStatus').textContent='Lokale Suche · 3 Halbzüge'+(setting==='tactical'?' + taktische Schlagzüge':'')+' · Bewertung aus Sicht von Weiß. Rangfolge aus Sicht der ziehenden Farbe. Schätzwerte können bei tieferer Suche abweichen.';
  drawCompare();
 }catch(e){if(token===compareToken)el('ccCompareStatus').textContent=e.message||'Zugvergleich nicht möglich.';}
 finally{if(token===compareToken){compareBusy=false;setCompareButton();}}
}
for(const s of selects)s.onchange=()=>{
 compareToken++;compareBusy=false;clearResults();const chosen=selects.map(x=>x.value).filter(Boolean);
 el('ccCompareStatus').textContent=new Set(chosen).size!==chosen.length?'Wähle unterschiedliche Züge.':'Bereit zum Vergleichen.';setCompareButton();
};
el('ccCompareDetails').addEventListener('toggle',()=>{if(el('ccCompareDetails').open)prepareCompare(analysisPly);else{compareToken++;compareBusy=false;}});
el('ccCompareRun').onclick=runCompare;el('ccCompareStep').oninput=drawCompare;
// A branch owns its moves and positions. The original game stays read-only.
const future=mk('details',undefined,'cc-review-extra');
future.id='ccFuture';
future.innerHTML=`<summary>🔮 Alternative Zukunft</summary>
<p class="cc-mini-note" role="status"></p>
<div class="future-tools"></div><div class="cc-compare-results"></div>
<style>
#ccFuture .future-tools,#ccFuture .future-buttons{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
#ccFuture select{flex:1;min-width:100px;max-width:100%;padding:9px;color:white;background:#20395d;border-radius:8px}
#ccFuture button{white-space:normal;height:auto;min-height:36px}
#ccFuture .cc-compare-board{max-width:355px;justify-self:center}
#ccFuture .cc-compare-results{grid-template-columns:repeat(auto-fit,minmax(min(215px,100%),1fr))}
#ccFuture input{width:100%;accent-color:#7ee6c4}
</style>`;
el('ccCompareDetails').before(future);
const notice=future.querySelector('p'),tools=future.querySelector('.future-tools'),panels=future.querySelector('.cc-compare-results');
const controls=mk('div',undefined,'future-buttons');
future.append(controls);
let branch=null,clock=null;
function pauseBranch(){
 clearTimeout(clock);clock=null;
}
function clearBranch(){
 pauseBranch();branch=null;
 tools.replaceChildren();panels.replaceChildren();controls.replaceChildren();notice.textContent='';
}
function action(parent,label,fn,disabled=false,primary=false){
 const b=mk('button',label,primary?'btn primary':'btn');
 b.type='button';b.disabled=disabled;b.onclick=fn;parent.append(b);return b;
}
function picker(parent,state,moves,label,preferred){
 const box=mk('select');box.setAttribute('aria-label',label);
 for(const m of moves){
  const option=mk('option',notation(state,m)+' · '+sq(m.f)+'–'+sq(m.t));
  option.value=uci(m);box.append(option);
 }
 if(moves.some(m=>uci(m)===preferred))box.value=preferred;
 parent.append(box);return box;
}
function prepareFuture(ply){
 clearBranch();
 if(!future.open)return;
 if(!available()){notice.textContent='Warte, bis die Partieanalyse abgeschlossen ist.';return}
 const start=history[ply-1],actual=records[ply-1];
 if(!start||!actual){notice.textContent='Wähle in der Zugliste einen gespielten Zug aus.';return}
 if(!ccReviewStandard(start)||start.chaos){
  notice.textContent='Diese Vorschau ist für Partien mit klassischen Schachregeln verfügbar.';return
 }
 const choices=legal(start).filter(m=>uci(m)!==actual.uci);
 if(!choices.length){notice.textContent='Hier war nur der gespielte Zug legal.';return}
 const suggestion=analysisData[ply-1]?.alternatives?.map(r=>r.moves?.[0]).find(m=>m&&uci(m)!==actual.uci);
 const title=colorText(start.t)+' · '+start.full+(start.t===1?'. ':'… ')+actual.san+' wurde gespielt. Wähle einen anderen Zug.';
 notice.textContent=title;
 const choice=picker(tools,start,choices,'Alternativer Zug',suggestion&&uci(suggestion));
 const begin=()=>{
  pauseBranch();
  const first=choices.find(m=>uci(m)===choice.value);
  if(!available()||history[ply-1]!==start||!first)return prepareFuture(analysisPly);
  branch={ply,start,states:[start],moves:[],step:0};
  addBranchMove(first);autoBranch(9);
 };
 action(tools,'Zukunft berechnen',begin,false,true);
 choice.onchange=()=>{pauseBranch();branch=null;controls.replaceChildren();panels.replaceChildren();notice.textContent=title};
}
function addBranchMove(move){
 const b=branch;
 b.states.length=b.step+1;b.moves.length=b.step;
 b.states.push(apply(b.states[b.step],move));b.moves.push(move);b.step++;
}
function branchEnd(b){
 return statusOf([...history.slice(0,b.ply-1),...b.states.slice(0,b.step+1)]);
}
function autoBranch(left){
 pauseBranch();
 const b=branch;
 if(!left||branchEnd(b).over)return renderBranch();
 clock=setTimeout(()=>{
  clock=null;
  if(!future.open||branch!==b)return;
  if(analysisPly!==b.ply||history[b.ply-1]!==b.start||!available()||el('analysisPanel').classList.contains('hidden'))return prepareFuture(analysisPly);
  const state=b.states[b.step],move=reviewSearch(state,2).pv[0];
  if(!move){renderBranch();return}
  addBranchMove(move);autoBranch(left-1);
 },260);
 renderBranch();
}
function renderBranch(){
 const b=branch,n=b.step,k=b.ply-1,original=Math.min(n,history.length-1-k),flip=b.start.t===-1;
 const state=b.states[n],status=branchEnd(b);
 panels.replaceChildren();controls.replaceChildren();
 notice.textContent=(clock!==null?'Berechne … ':'')+'Lokale Schätzung aus Sicht von Weiß. Positive Werte sprechen für Weiß, negative für Schwarz. Die KI sucht zwei Halbzüge tief.';
 function card(title,s,last,line,note,simulated){
  const panel=mk('article',undefined,'cc-compare-card'+(simulated?' best':''));
  panel.append(mk('h4',title),mk('small',note),analysisBoard(s,flip,last),mk('strong',reviewScoreText(reviewScore(s))+' · '+colorText(s.t)+' am Zug'),mk('p',line||'Ausgangsstellung'));
  panels.append(panel);
 }
 const real=records.slice(k,k+original),code=real.at(-1)?.uci;
 const last=code?{f:index(code.slice(0,2)),t:index(code.slice(2,4))}:null;
 card('Originalpartie',history[k+original],last,real.map(r=>r.number+(r.player===1?'. ':'… ')+r.san).join('  '),original<n?'Partie bereits beendet · Endstellung':'Tatsächlich gespielt',false);
 card('Alternative Zukunft',state,b.moves[n-1],reviewLine(b.start,b.moves.slice(0,n)),status.over?status.text:'Möglicher Verlauf',true);
 function jump(to){pauseBranch();b.step=to;renderBranch()}
 const slider=mk('input');slider.type='range';slider.min='0';slider.max=String(b.moves.length);slider.value=String(n);
 slider.setAttribute('aria-label','Halbzug der Variante');
 slider.onchange=()=>jump(Number(slider.value));slider.onpointerdown=()=>pauseBranch();slider.onpointerup=()=>setTimeout(()=>{if(controls.contains(slider))jump(Number(slider.value))},0);
 controls.append(slider);
 action(controls,'◀ Zurück',()=>jump(n-1),!n);
 controls.append(mk('span',n+' / '+b.moves.length));
 action(controls,'Weiter ▶',()=>jump(n+1),n===b.moves.length);
 if(clock!==null)action(controls,'Pause',()=>jump(n));
 else if(!status.over&&n===b.moves.length)action(controls,'KI +6 Halbzüge',()=>autoBranch(6));
 action(controls,'Zur Originalpartie',()=>{clearBranch();future.open=false;showAnalysisPly(b.ply);el('reviewPosition').scrollIntoView({block:'center'})});
 if(clock===null&&!status.over&&n){
  const moves=legal(state);
  const own=picker(controls,state,moves,'Selbst weiterspielen');
  action(controls,n<b.moves.length?'Ab hier neu spielen':'Zug spielen',()=>{
   const move=moves.find(m=>uci(m)===own.value);
   if(move){addBranchMove(move);renderBranch()}
  },false,true);
 }
}
future.addEventListener('toggle',()=>prepareFuture(analysisPly));

function showPly(ply){
 if(future.open)prepareFuture(ply);
 timeCurrent('ccTimeCurrent',records,ply);
 if(el('ccTimeDetails').open){
  if(!analysisRunning&&!el('ccSfStart').disabled)refreshTime();else selectTimeRow('ccTime',ply);
 }
 if(el('ccCompareDetails').open)prepareCompare(ply);
}
function reset(){
 clearBranch();future.open=false;
 compareToken++;compareBusy=false;compareBefore=null;comparePly=-1;compareMoveSet=[];clearResults();el('ccCompareDetails').open=false;
 el('ccTimeDetails').open=false;el('ccTimeCurrent').hidden=true;el('ccTimeRows').replaceChildren();el('ccTimeStats').replaceChildren();
 el('ccCompareRun').disabled=true;
}
window.ccAdvancedReview={showPly,reset,openCinema,cinemaPly:cinemaAt};
})();
