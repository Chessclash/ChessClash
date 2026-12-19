(()=>{
'use strict';
const el=id=>document.getElementById(id);
const mk=(tag,cls='',str='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=str;return e};
const btn=(label,fn)=>{const b=mk('button','btn',label);b.type='button';b.onclick=fn;return b};
const name=c=>c===1?'Weiß':c===-1?'Schwarz':'Remis';
const roulette=el('ccRollMode');
let rolling=false,used=false;
function syncRoll(){
 const online=playOpponent==='online';
 if(online){rolling=false;el('ccRollGame').hidden=true}
 roulette.hidden=online;roulette.parentElement.hidden=online;roulette.setAttribute('aria-pressed',String(rolling));
 el('ccRollText').hidden=!rolling;
 el('ccRollText').textContent=rolling?'Gezogen · '+ONLINE_VARIANTS[playVariant]+' · Bei der nächsten Partie wird neu gelost.':'';
}
function roll(){
 if(playOpponent==='online'||onlineConnecting||onlinePeer)return;
 const pool=['atomic','dice','swap','bingo'].filter(v=>v!==playVariant);
 playVariant=pool[Math.floor(Math.random()*pool.length)];rolling=true;used=false;configurePlay();syncRoll();
}
roulette.onclick=()=>{if(rolling){rolling=false;syncRoll()}else roll()};
function nextRound(){if(rolling&&mode!=='online'&&!endgameSession){roll();used=true}}
function beforeStart(){if(rolling&&used)roll()}
function announce(){
 const active=rolling&&mode!=='online'&&!endgameSession;
 el('ccRollGame').hidden=!active;
 if(active){used=true;el('ccRollGame').textContent='🎲 Schach-Roulette · '+ONLINE_VARIANTS[playVariant]}
}
function summary(recs,result,opening=true){
 const out=[result];
 if(recs.length){
  const count=exp=>recs.filter(x=>exp.test(x.san||'')).length;
  out.push(recs.length+(recs.length===1?' Halbzug':' Halbzüge'));
  if(opening&&recs[0]?.uci)out.push(ccOpeningName(recs));
  const captures=count(/x/),checks=count(/[+#]/);
  out.push(captures+(captures===1?' Schlagzug':' Schlagzüge'),checks+(checks===1?' Schachgebot':' Schachgebote'));
  const promoted=recs.find(x=>/=/.test(x.san||''));
  const burst=[1,-1].map(c=>recs.filter(x=>x.player===c&&/[+#]/.test(x.san||'')).length);
  if(promoted)out.push('Bauernumwandlung mit '+promoted.san);
  else if(Math.abs(burst[0]-burst[1])>=2)out.push(name(burst[0]>burst[1]?1:-1)+' gab '+Math.max(...burst)+' der '+(burst[0]+burst[1])+' Schachgebote');
  if(recs.at(-1)?.san)out.push('Letzter Zug '+recs.at(-1).san);
 }
 return out.filter(Boolean).join(' · ');
}
function report(){
 const box=el('ccBrief');box.hidden=!matchRecorded;
 if(!matchRecorded)return;
 const last=history.at(-1),title=gameWinner?name(gameWinner)+' gewinnt':'Remis';
 const reason=claimed||(!last.fogView&&statusOf(history).over?statusOf(history).text:'');
 const result=reason&&/gewinnt|remis/i.test(reason)?reason:title+(reason?' · '+reason:'');
 el('ccBriefText').textContent=summary(last.fogView?[]:records,result,ccReviewStandard(history[0])&&!endgameSession&&!ccHandicapActive);
}
const fmt=v=>Math.abs(v)>=90000?'Matt':(Math.abs(v)/100).toFixed(1).replace('.',',');
function comeback(scores,winner){
 if(!winner||scores.length<2)return null;
 let bottom=0,from=-1,turn=-1;
 for(let i=0;i<scores.length;i++){
  const v=winner*scores[i];
  if(v<bottom){bottom=v;from=i;turn=-1}
  if(v<=-300)turn=-1;
  if(bottom<=-300&&turn<0&&v>=50)turn=i;
 }
 return bottom<=-300?{bottom,from,turn}:null;
}
function risk(before,after,m,r){
 const piece=p=>values[p?.toLowerCase()]||0;
 const gain=(m.flag==='ep'?100:piece(before.b[m.t]))+(m.p?piece(m.p)-100:0);
 let net=0,reply='';
 for(const a of legal(after)){
  if(!isCapture(after,a))continue;
  const taken=(a.flag==='ep'?100:piece(after.b[a.t]))+(a.p?piece(a.p)-100:0);
  if(taken<=gain+net)continue;
  const t=apply(after,a);
  const recapture=legal(t).some(b=>b.t===a.t)?piece(t.b[a.t]):0;
  const exposed=taken-recapture-gain;
  if(exposed>net){net=exposed;reply=notation(after,a)}
 }
 const loss=Math.max(0,Number(r.loss)||0);
 const grade=net>=300||loss>=200?2:net>=100||loss>=80?1:0;
 return {net,loss,grade,reply};
}
function analyzed(){
 const box=el('ccTurning');box.hidden=true;
 if(!records.length||analysisData.length!==records.length||!analysisData.every(r=>Number.isFinite(r?.score)))return;
 box.hidden=false;
 const list=el('ccRiskList'),desc=el('ccTurnResult');list.replaceChildren();desc.replaceChildren();
 const jump=(i,label)=>btn(label,()=>{showAnalysisPly(i+1);el('analysisBoard').scrollIntoView({block:'center'})});
 const san=i=>(records[i].number||Math.floor(i/2)+1)+(records[i].player===-1?'… ':'. ')+(records[i].san||analysisData[i].played);
 const win=gameWinner,com=comeback(analysisData.map(a=>a.score),win);
 if(com){
  desc.append(mk('p','',(com.turn>=0?'Comeback! ':'')+name(win)+' gewann trotz '+(com.bottom<=-90000?'einer Mattdrohung':fmt(com.bottom)+' Bauerneinheiten Rückstand')+'.'),jump(com.from,'Tiefpunkt · '+san(com.from)));
  if(com.turn>=0)desc.append(jump(com.turn,'Wende · '+san(com.turn)));
  else desc.append(mk('p','','Der Sieg kam ohne messbaren Bewertungswechsel ins Plus.'));
 }else desc.textContent=win?'Kein Rückstand von mindestens drei Bauerneinheiten beim Sieger.':'Kein Sieg – die Comeback-Wertung setzt einen Sieg voraus.';
 const rows=analysisData.map((r,i)=>{
  const before=history[i],after=history[i+1],m=ccReviewStandard(before)&&!before.chaos?moveFromSavedHistory(i):null;
  const a=m?risk(before,after,m,r):{net:0,loss:r.loss,grade:r.loss>=200?2:r.loss>=80?1:0};
  const b=jump(i,san(i));b.classList.add('cc-risk-row');b.dataset.level=a.grade;
  b.append(mk('strong','',['Gering','Mittel','Hoch'][a.grade]),mk('small','',(a.reply?'Nach '+a.reply+' bis zu '+fmt(a.net)+' Material im Risiko · ':'')+'Bewertungsverlust '+fmt(a.loss)));
  return {b,side:before.t,grade:a.grade};
 });
 function filter(){
  const v=el('ccRiskColor').value,f=rows.filter(r=>v==='all'||r.side===Number(v));
  list.replaceChildren(...f.map(r=>r.b));
  el('ccRiskCounts').textContent=['Gering','Mittel','Hoch'].map((k,i)=>k+' '+f.filter(r=>r.grade===i).length).join(' · ');
 }
 el('ccRiskColor').onchange=filter;filter();
}

const panel=el('menuTwin'),setup=el('ccTwinSetup'),stage=el('ccTwinBoards');
let games=[],bots=true,active=false,owner='',prefs,drag=null;
const controls=['ccTwinMode','ccTwinClock','ccTwinBonus','ccTwinA','ccTwinB','ccTwinColor'];
const live=g=>g.h.at(-1),botTurn=g=>bots&&live(g).t!==g.human;
const running=g=>active&&!g.paused&&!g.result;
const sideName=(g,c)=>bots?(c===g.human?'Du':CHESS_BOTS[g.bot].name):name(c);
const storageKey=()=> 'cc-twin-v2:'+(el('profileSelect').value||'guest');
function save(){
 if(!games.length||!owner)return;
 try{
  const data=games.map(g=>({moves:g.moves.map(x=>[x.uci,x.clock]),clock:g.clock,result:g.result,winner:g.winner,flip:g.flip,human:g.human}));
  localStorage.setItem(owner,JSON.stringify({prefs,data}));
  el('ccTwinSave').hidden=true;
 }catch{el('ccTwinSave').hidden=false}
}
function end(g,result,winner){
 clearTimeout(g.timer);g.result=result;g.winner=winner;g.pick=-1;g.promo=null;g.pre=null;g.paused=false;
 if(drag?.g===g)release();
 draw(g);save();
}
function tick(g,now=performance.now()){
 const dt=Math.max(0,now-g.tick);g.tick=now;
 if(!running(g)||!g.limit)return;
 const c=live(g).t;g.clock[c]=Math.max(0,g.clock[c]-dt);
 if(!g.clock[c]){
  const win=cannotMate(live(g),-c)?0:-c;
  end(g,'Zeit ab · '+(win?name(win)+' gewinnt':'Remis'),win);
 }else clocks(g);
}
function clocks(g){
 for(const c of [1,-1]){
  const t=g.players[c].clock,v=g.limit?timeText(g.clock[c]):'∞';
  if(t.textContent!==v)t.textContent=v;
  t.classList.toggle('low',!!g.limit&&g.clock[c]<30000&&!g.result);
  g.players[c].bar.classList.toggle('on-turn',running(g)&&live(g).t===c);
 }
}
function schedule(g){
 clearTimeout(g.timer);
 if(!running(g)||!botTurn(g))return;
 g.timer=setTimeout(()=>{
  if(!running(g)||!botTurn(g)||!games.includes(g))return;
  tick(g);if(g.result)return;
  const s=live(g),moves=legal(s),choice=botChoice(s,moves,CHESS_BOTS[g.bot],g.moves,false);
  if(choice)play(g,choice);
 },Math.min(3000,Math.max(350,Number(el('botDelay')?.value)||750)));
}
function commit(g,m,snapshot){
 const s=live(g),next=apply(s,m);
 g.moves.push({m,san:notation(s,m),uci:uci(m),player:s.t,number:s.full,capture:capturedPiece(s,m),clock:{...snapshot}});
 g.h.push(next);
}
function play(g,m,dropped=false,pre=false){
 if(!running(g))return;
 tick(g);if(g.result)return;
 const s=live(g),movingBot=botTurn(g),old=g.pick;
 if(pre&&g.limit){g.clock[s.t]=Math.max(0,g.clock[s.t]-100);tick(g);if(g.result)return}
 commit(g,m,g.clock);
 if(g.limit)g.clock[s.t]+=g.increment;
 g.tick=performance.now();g.promo=null;g.marks=[];g.view=null;
 g.pick=movingBot&&old>=0&&s.b[old]===live(g).b[old]?old:-1;
 if(drag?.g===g&&(drag.right||s.b[drag.from]!==live(g).b[drag.from]))release();
 const z=statusOf(g.h),mate=z.over&&check(live(g))&&!legal(live(g)).length;
 playMoveSound(mate?'mate':check(live(g))?'check':g.moves.at(-1).capture?'capture':'place');
 if(z.over){end(g,z.text,mate?s.t:0);return}
 if(movingBot&&g.pre){
  const q=g.pre;g.pre=null;
  const valid=legal(live(g)).find(x=>uci(x)===q);
  if(valid){play(g,valid,false,true);return}
 }
 draw(g);
 if(!dropped&&!g.rim.classList.contains("cc-orbit")&&ccVisual.smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const piece=g.cells[m.t]?.querySelector('.piece');
  if(piece?.animate){
   const a=g.cells[m.f].getBoundingClientRect(),b=g.cells[m.t].getBoundingClientRect();
   piece.animate(ccMovementFrames(window.ccPieceStyle?.(live(g).b[m.t],ccVisual.effect)||ccVisual.effect,a.left-b.left,a.top-b.top,0),{duration:ccVisual.duration,easing:'ease-out'});
  }
 }
 save();schedule(g);
}
function choices(g,from){
 if(from<0||!running(g))return [];
 const s=live(g);
 return botTurn(g)?premoveChoices({...s,t:g.human,ep:-1},from):legal(s).filter(m=>m.f===from);
}
function attempt(g,m,dropped){
 if(botTurn(g)){g.pre=uci(m);g.pick=-1;g.promo=null;draw(g)}
 else{const valid=legal(live(g)).find(x=>uci(x)===uci(m));if(valid)play(g,valid,dropped);else{g.pick=-1;draw(g)}}
}
function select(g,i,from=g.pick,dropped=false){
 if(!running(g)||g.promo||g.view!==null)return;
 g.marks=[];
 const options=choices(g,from).filter(m=>m.t===i);
 if(options.length>1&&botTurn(g)){attempt(g,options.find(m=>m.p==='q')||options[0],dropped);return}
 if(options.length>1){g.promo=options;draw(g);return}
 if(options.length){attempt(g,options[0],dropped);return}
 g.pick=from!==i&&side(live(g).b[i])===(bots?g.human:live(g).t)?i:-1;draw(g);
}
function point(g,i){const x=(i&7)*100+50,y=(i>>4)*100+50;return g.flip?{x:800-x,y:800-y}:{x,y}}
function layers(g,from=g.pick,preview=null){
 const moves=choices(g,from),s=live(g);
 const hints=[...new Set(moves.map(m=>m.t))].map(to=>({from,to,capture:s.b[to]!=='.'||moves.some(m=>m.t===to&&m.flag==='ep')}));
 ccPaintBoardLayers(g.board,i=>point(g,i),g.marks,preview,hints);
}
function release(){
 if(!drag)return;
 const d=drag;drag=null;d.ghost?.remove();d.g.cells[d.from]?.classList.remove('held');
 if(d.g.board.hasPointerCapture?.(d.id))d.g.board.releasePointerCapture(d.id);
}
function bind(g){
 const board=g.board;
 const hit=e=>{
  const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-twin-square]');
  return b&&board.contains(b)?Number(b.dataset.twinSquare):-1;
 };
 board.oncontextmenu=e=>e.preventDefault();
 board.onpointerdown=e=>{
  if(drag||!running(g)||g.promo||g.view!==null||![0,2].includes(e.button))return;
  const from=hit(e);if(from<0)return;
  e.preventDefault();board.setPointerCapture(e.pointerId);
  drag={g,id:e.pointerId,x:e.clientX,y:e.clientY,from,right:e.button===2,color:arrowColor(e)};
 };
 board.onpointermove=e=>{
  const d=drag;if(!d||d.g!==g||d.id!==e.pointerId)return;
  if(d.right){const to=hit(e);layers(g,g.pick,to<0?null:{from:d.from,to,color:d.color});return}
  if(!d.ghost){
   if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;
   const p=live(g).b[d.from];if(side(p)!==(bots?g.human:live(g).t))return;
   d.ghost=mk('span','tactics-drag-piece '+(side(p)===1?'whitepiece':'blackpiece'));
   d.ghost.style.fontSize=g.cells[d.from].offsetWidth*.78+'px';
   paintPiece(d.ghost,p);document.body.append(d.ghost);
   g.cells[d.from].classList.add('held');g.marks=[];layers(g,d.from);
  }
  d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';
 };
 board.onpointerup=e=>{
  const d=drag;if(!d||d.g!==g||d.id!==e.pointerId)return;
  const to=hit(e);release();
  if(to<0){layers(g);return}
  if(d.right){
   const i=g.marks.findIndex(a=>a.from===d.from&&a.to===to&&a.color===d.color);
   if(i<0)g.marks.push({from:d.from,to,color:d.color});else g.marks.splice(i,1);
   layers(g);
  }else if(d.ghost&&to!==d.from)select(g,to,d.from,true);
  else if(to===d.from)select(g,to);
  else layers(g);
 };
 board.onpointercancel=board.onlostpointercapture=e=>{if(drag?.id===e.pointerId){release();layers(g)}};
}

function pause(g){
 tick(g);if(g.result)return;
 g.paused=!g.paused;g.pick=-1;g.pre=null;g.promo=null;
 if(drag?.g===g)release();
 draw(g);schedule(g);save();
}
function undo(g){
 tick(g);if(g.result||!g.moves.length)return;
 let n=g.moves.length-1;
 if(bots&&g.moves[n].player!==g.human)n--;
 if(n<0)return;
 clearTimeout(g.timer);g.clock={...g.moves[n].clock};g.moves.length=n;g.h.length=n+1;
 g.tick=performance.now();g.pick=-1;g.marks=[];g.pre=null;g.promo=null;
 draw(g);schedule(g);save();
}
function playerBar(g,c){
 const bar=mk('div','cc-seat'),title=mk('strong','',(c===1?'⚪ ':'⚫ ')+sideName(g,c));
 const material=mk('span','cc-taken'),clock=mk('span','cc-twin-clock');
 clock.dataset.side=String(c);bar.append(title,material,clock);g.players[c]={bar,material,clock};
}
function draw(g){
 const ply=g.view??g.moves.length,s=g.h[ply],z=statusOf(g.h),last=g.moves[ply-1]?.m;
 const waiting=botTurn(g),can=running(g)&&!g.promo,turn=check(s)?' · Schach':'';
 g.label.textContent=g.view!==null?'Zug '+ply+' / '+g.moves.length:g.result||(g.paused?'Pausiert':(bots?(waiting?sideName(g,s.t)+' denkt …':'Du bist dran'):name(s.t)+' am Zug')+turn);
 g.card.classList.toggle('ready',can&&!waiting);
 const bottom=g.flip?-1:1;
 g.rim.before(g.players[-bottom].bar);g.rim.after(g.players[bottom].bar);
 for(const c of [-1,1]){
  const material=g.players[c].material;material.replaceChildren();
  const taken=g.moves.slice(0,ply).filter(x=>x.player===c&&x.capture).map(x=>x.capture);
  for(const p of taken){const icon=mk('span','captured-piece '+(side(p)===1?'whitepiece':'blackpiece'));paintPiece(icon,p);material.append(icon)}
  const score=ccMaterialBalance(s).difference*c;
  if(score>0)material.append(mk('b','cc-material-plus','+'+score));
  material.title='Geschlagen: '+taken.length+' · Material '+(score>0?'+':'')+score;
 }
 clocks(g);
 const tiles=document.createDocumentFragment();
 g.cells={};
 for(let r=0;r<8;r++)for(let f=0;f<8;f++){
  const i=g.flip?(7-r)*16+7-f:r*16+f,p=s.b[i],cell=mk('button','square '+((r+f)%2?'dark':'light'));
  g.cells[i]=cell;cell.type='button';cell.dataset.twinSquare=i;cell.setAttribute('aria-label',sq(i)+' '+(p==='.'?'leer':p));
  if(last&&(i===last.f||i===last.t))cell.classList.add('last');
  if(i===g.pick)cell.classList.add('selected');
  if(g.pre?.startsWith(sq(i)))cell.classList.add('premove-from');
  if(g.pre?.slice(2,4)===sq(i))cell.classList.add('premove-to');
  if(drag?.g===g&&drag.ghost&&drag.from===i)cell.classList.add('held');
  if(p!=='.'){
   const icon=mk('span','piece '+(side(p)===1?'whitepiece':'blackpiece'));paintPiece(icon,p);cell.append(icon);
   if(can&&side(p)===(bots?g.human:s.t))cell.classList.add('grabbable');
   if(p.toLowerCase()==='k'&&side(p)===s.t&&check(s))cell.classList.add('danger');
  }
  addBoardCoordinates(cell,i,r,f);cell.onclick=e=>{if(e.detail===0){select(g,i);g.cells[i]?.focus({preventScroll:true})}};tiles.append(cell);
 }
 g.board.replaceChildren(tiles);g.board.dataset.twinFlip=g.flip?'1':'0';window.ccTwinProject(g.rim);layers(g,drag?.g===g&&drag.ghost?drag.from:g.pick);
 g.actions.replaceChildren();g.log.replaceChildren();g.info.replaceChildren();g.info.hidden=true;
 if(g.promo){
  for(const m of g.promo)g.actions.append(btn(({q:'Dame',r:'Turm',b:'Läufer',n:'Springer'})[m.p],()=>attempt(g,m,false)));
  g.actions.append(btn('Abbrechen',()=>{g.promo=null;draw(g)}));
 }else if(!g.result){
  const back=btn('↶ Zug zurück',()=>undo(g));back.disabled=!g.moves.some(m=>!bots||m.player===g.human);
  g.actions.append(btn(g.paused?'▶ Weiter':'Ⅱ Pause',()=>pause(g)),back);
  if(g.pre)g.actions.append(btn('✕ Vorzug '+g.pre,()=>{g.pre=null;draw(g)}));
  if(can&&!waiting&&z.claim)g.actions.append(btn('Remis beanspruchen',()=>end(g,'Remis · '+z.claim,0)));
  g.actions.append(btn('Aufgeben',()=>{if(confirm('Auf Brett '+g.letter+' aufgeben?')){const w=-(bots?g.human:live(g).t);end(g,name(w)+' gewinnt durch Aufgabe',w)}}));
 }else{
  g.info.hidden=false;g.info.textContent=summary(g.moves,g.result);
  const review=n=>{g.view=n;draw(g)};
  g.actions.append(btn('Rückspiel',()=>{if(bots)g.human=-g.human;resetBoard(g);save()}));
  if(g.moves.length){
   const prev=btn('←',()=>review(ply-1)),next=btn('→',()=>review(ply+1));prev.disabled=ply===0;next.disabled=ply===g.moves.length;
   prev.title='Vorheriger Zug';next.title='Nächster Zug';
   g.actions.append(prev,next,btn('Endstellung',()=>review(null)));
   if(ply>0)g.actions.append(btn('Zug analysieren',()=>{
    const pos=g.h[ply-1],best=reviewSearch(pos,2);
    const after=reviewSearch(s,1),delta=Math.max(0,(best.score-after.score)*pos.t);
    g.info.textContent='Lokale Analyse · '+g.moves[ply-1].san+' · Beste Idee '+(best.pv[0]?notation(pos,best.pv[0]):'–')+' · Bewertungsverlust '+fmt(delta)+' · '+reviewScoreText(after.score);
   }));
  }
 }
 if(!g.moves.length)g.log.textContent='Noch keine Züge';
 for(const [i,m] of g.moves.entries()){
  const label=(m.player===1?m.number+'. ':'')+m.san;
  const item=g.result?btn(label,()=>{g.view=i+1;draw(g)}):mk('span','',label);
  if(i+1===ply)item.classList.add('current');g.log.append(item);
 }
 const cur=g.log.querySelector('.current');if(cur)g.log.scrollLeft=cur.offsetLeft-g.log.clientWidth/2;
 const finished=games.filter(q=>q.result);
 el('ccTwinScore').textContent=finished.length+' / 2 beendet'+(finished.length?' · '+finished.map(q=>q.letter+' '+(!q.winner?'Remis':bots?(q.winner===q.human?'gewonnen':'verloren'):name(q.winner)+' gewinnt')).join(' · '):'');
}

function resetBoard(g,data){
 clearTimeout(g.timer);
 const limit=Number(prefs.ccTwinClock)*1000;
 Object.assign(g,{limit,increment:limit?ccClampBonus(prefs.ccTwinBonus)*1000:0,clock:{1:limit,'-1':limit},tick:performance.now(),h:[parseFen(FEN)],moves:[],pick:-1,promo:null,pre:null,marks:[],result:'',winner:null,paused:!!data,view:null,flip:g.human===-1});
 if(data){
  const valid=c=>[1,-1].every(k=>Number.isFinite(c?.[k])&&c[k]>=0);
  if(!valid(data.clock)||!Array.isArray(data.moves))throw Error('Spielstand');
  for(const [code,clock] of data.moves){
   const m=legal(live(g)).find(x=>uci(x)===code);
   if(!m||!valid(clock))throw Error('Zugfolge');
   commit(g,m,clock);
  }
  g.clock=data.clock;g.result=String(data.result||'');g.winner=data.winner;g.flip=!!data.flip;
 }
 g.card.replaceChildren(g.header,g.rim,g.actions,g.log,g.info);
 playerBar(g,1);playerBar(g,-1);draw(g);schedule(g);
}
function build(data){
 games.forEach(g=>clearTimeout(g.timer));games=[];stage.replaceChildren();
 bots=prefs.ccTwinMode==='bot';
 const first=!bots?1:prefs.ccTwinColor==='random'?(Math.random()<.5?1:-1):Number(prefs.ccTwinColor);
 for(const [i,letter] of ['A','B'].entries()){
  const card=mk('section','arena-card cc-twin-card'),header=mk('div','cc-twin-bar'),rim=mk('div','arena-board-rim');
  const g={human:data?.[i]?.human??(bots&&i===1?-first:first),bot:prefs['ccTwin'+letter],letter,header,rim,card,players:{},board:mk('div','board cc-twin-board'),label:mk('strong'),log:mk('div','cc-twin-log'),actions:mk('div','cc-twin-actions'),info:mk('p','cc-twin-info')};
  if(![1,-1].includes(g.human))throw Error('Farbe');
  g.label.setAttribute('role','status');g.board.setAttribute('aria-label','Brett '+letter);g.board.setAttribute('role','group');
  const flip=btn('↻',()=>{g.flip=!g.flip;draw(g);save()});flip.title='Brett drehen';flip.setAttribute('aria-label','Brett '+letter+' drehen');
  const clear=btn('✕',()=>{g.marks=[];layers(g)});clear.title='Markierungen löschen';clear.setAttribute('aria-label','Markierungen auf Brett '+letter+' löschen');
  header.append(mk('h3','','Brett '+letter),g.label,flip,clear);rim.append(g.board);stage.append(card);
  bind(g);resetBoard(g,data?.[i]);games.push(g);
 }
 games.forEach(draw);setup.open=false;el('ccTwinStart').textContent='Beide neu starten';
 el('ccTwinWide').hidden=false;
}
function startTwin(){
 if(games.some(g=>!g.result&&g.moves.length)&&!confirm('Beide Bretter neu starten?'))return;
 if(!el('ccTwinBonus').value)el('ccTwinBonus').value='0';
 owner=storageKey();prefs=Object.fromEntries(controls.map(id=>[id,el(id).value]));build();save();
}
function form(){
 const local=el('ccTwinMode').value==='local';
 for(const id of ['ccTwinA','ccTwinB','ccTwinColor'])el(id).parentElement.hidden=local;
 el('ccTwinBonus').disabled=el('ccTwinClock').value==='0';
}
function restore(){
 owner=storageKey();games.forEach(g=>clearTimeout(g.timer));games=[];stage.replaceChildren();setup.open=true;
 el('ccTwinWide').hidden=true;el('ccTwinScore').textContent='';el('ccTwinStart').textContent='Beide Bretter starten';
 try{
  const saved=JSON.parse(localStorage.getItem(owner)||'null');
  if(saved?.data?.length===2){
   for(const id of controls){el(id).value=saved.prefs[id];if(!el(id).value)throw Error('Einstellung')}
   prefs=saved.prefs;build(saved.data);
  }
 }catch{games=[];stage.replaceChildren();el('ccTwinSave').hidden=false}
 form();
}
function wide(on){
 panel.classList.toggle('cc-wide',on);el('ccTwinWide').textContent=on?'Verkleinern':'⛶ Vollbild';
}
el('ccTwinWide').onclick=()=>wide(!panel.classList.contains('cc-wide'));
document.addEventListener('keydown',e=>{if(active&&e.key==='Escape')wide(false)});
for(const id of ['ccTwinA','ccTwinB']){
 for(const [key,bot] of Object.entries(CHESS_BOTS)){
  const o=mk('option','',botLabel(bot));o.value=key;el(id).append(o);
 }
 el(id).value='mira';
}
el('ccTwinMode').onchange=el('ccTwinClock').onchange=form;
el('ccTwinStart').onclick=startTwin;
function suspend(){
 if(!active)return;
 release();
 for(const g of games){tick(g);clearTimeout(g.timer);g.paused=true;g.pre=null;g.pick=-1;g.promo=null}
 active=false;wide(false);save();
}
function enter(){
 active=true;
 if(owner!==storageKey())restore();
 for(const g of games){g.tick=performance.now();draw(g);schedule(g)}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else if(!panel.hidden&&!el('start').classList.contains('hidden'))enter()});
if(window.ResizeObserver){const ro=new ResizeObserver(()=>{if(active)for(const g of games)window.ccTwinProject(g.rim)});ro.observe(stage)}
window.addEventListener('pagehide',suspend);
window.addEventListener('pageshow',()=>{if(!panel.hidden&&!active)enter()});
setInterval(()=>{if(!active)return;if(panel.hidden||el('start').classList.contains('hidden')){suspend();return}for(const g of games)tick(g)},100);
function menu(page){
 if(page==='twin')enter();else suspend();
 if(page==='play'&&rolling&&used)roll();
}
window.ccRounds={menu,syncRoll,nextRound,beforeStart,announce,report,analyzed,off(){rolling=false;syncRoll()},get enabled(){return rolling},restore(v){rolling=!!v;syncRoll();announce()}};
syncRoll();
})();