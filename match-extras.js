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

const panel=el('menuTwin');
let games=[],bots=true;
function botTurn(g){return bots&&g.h.at(-1).t!==g.human}
function schedule(g){
 clearTimeout(g.timer);
 if(g.result||panel.hidden||!botTurn(g))return;
 g.timer=setTimeout(()=>{
  if(panel.hidden||g.result||!games.includes(g))return;
  const s=g.h.at(-1),moves=legal(s);
  let best=-Infinity,choice;
  for(const m of moves){
   const t=apply(s,m),replies=legal(t);
   let score=replies.length?Infinity:check(t)?100000:0;
   for(const a of replies){score=Math.min(score,s.t*evaluate(apply(t,a)));if(score+12<best)break}
   score+=Math.random()*12;
   if(score>best){best=score;choice=m}
  }
  if(choice)play(g,choice);
 },450+Math.random()*420);
}
function play(g,m){
 const s=g.h.at(-1);
 g.moves.push({san:notation(s,m),uci:uci(m),player:s.t,number:s.full});
 const next=apply(s,m);g.h.push(next);g.last=m;g.pick=-1;g.promo=null;
 const z=statusOf(g.h);
 if(z.over){g.result=z.text;g.winner=check(next)&&!legal(next).length?s.t:0}
 draw(g);schedule(g);
}
function select(g,i){
 if(g.result||botTurn(g)||g.promo)return;
 const s=g.h.at(-1),choices=legal(s).filter(m=>m.f===g.pick&&m.t===i);
 if(choices.length>1)g.promo=choices;
 else if(choices.length===1){play(g,choices[0]);return}
 else g.pick=g.pick!==i&&side(s.b[i])===s.t?i:-1;
 draw(g);
}
function draw(g){
 const s=g.h.at(-1),z=statusOf(g.h),waiting=botTurn(g),can=!g.result&&!waiting&&!g.promo;
 g.label.textContent=g.result||((bots?(waiting?'Bot denkt …':'Du bist dran'):name(s.t)+' am Zug')+(check(s)?' · Schach':''));
 g.card.classList.toggle('ready',can);
 const tiles=document.createDocumentFragment(),targets=new Set(can?legal(s).filter(m=>m.f===g.pick).map(m=>m.t):[]);
 for(let r=0;r<8;r++)for(let f=0;f<8;f++){
  const i=g.human===1?r*16+f:(7-r)*16+7-f,p=s.b[i],cell=mk('button','square '+((r+f)%2?'dark':'light'));
  cell.type='button';cell.setAttribute('aria-label',sq(i)+' '+(p==='.'?'leer':p));
  if(g.last&&(i===g.last.f||i===g.last.t))cell.classList.add('cc-trap-last');
  if(i===g.pick)cell.classList.add('selected');
  if(targets.has(i))cell.classList.add(p==='.'?'target':'capture');
  if(p!=='.'){const icon=mk('span','piece '+(side(p)===1?'whitepiece':'blackpiece'));paintPiece(icon,p);cell.append(icon)}
  addBoardCoordinates(cell,i,r,f);cell.onclick=()=>select(g,i);tiles.append(cell);
 }
 g.board.replaceChildren(tiles);g.actions.replaceChildren();
 g.log.textContent=g.moves.slice(-8).map(m=>(m.player===1?m.number+'. ':'')+m.san).join(' ');
 if(g.promo){
  for(const m of g.promo)g.actions.append(btn(({q:'Dame',r:'Turm',b:'Läufer',n:'Springer'})[m.p],()=>play(g,m)));
  g.actions.append(btn('Abbrechen',()=>{g.promo=null;draw(g)}));
 }else if(!g.result){
  if(can&&z.claim)g.actions.append(btn('Remis beanspruchen',()=>{g.winner=0;g.result='Remis · '+z.claim;draw(g)}));
  g.actions.append(btn('Aufgeben',()=>{if(confirm('Auf Brett '+g.letter+' aufgeben?')){clearTimeout(g.timer);g.winner=-(bots?g.human:s.t);g.result=name(g.winner)+' gewinnt durch Aufgabe';g.pick=-1;draw(g)}}));
 }else{
  g.log.textContent=summary(g.moves,g.result);
  if(g.moves.length)g.actions.append(btn('Züge ansehen',()=>{g.log.textContent=g.moves.map(m=>(m.player===1?m.number+'. ':'')+m.san).join(' ')}),btn('Kurzbericht',()=>{g.log.textContent=summary(g.moves,g.result)}));
 }
 const finished=games.filter(q=>q.result);
 el('ccTwinScore').textContent=finished.length+' / 2 beendet'+(finished.length?' · '+finished.map(q=>q.letter+' '+(!q.winner?'Remis':bots?(q.winner===q.human?'gewonnen':'verloren'):name(q.winner)+' gewinnt')).join(' · '):'');
}
function startTwin(){
 if(games.some(g=>!g.result&&g.moves.length)&&!confirm('Beide Bretter neu starten?'))return;
 games.forEach(g=>clearTimeout(g.timer));games=[];bots=el('ccTwinMode').value==='bot';
 const parent=el('ccTwinBoards');parent.replaceChildren();
 for(const letter of ['A','B']){
  const human=bots&&letter==='B'?-1:1,card=mk('section','arena-card cc-twin-card'),bar=mk('div','cc-twin-bar');
  const g={letter,human,card,h:[parseFen(FEN)],moves:[],pick:-1,board:mk('div','board cc-twin-board'),label:mk('strong'),log:mk('p','cc-twin-log'),actions:mk('div','cc-twin-actions')};
  g.label.setAttribute('role','status');g.board.setAttribute('aria-label','Brett '+letter);g.board.setAttribute('role','group');
  bar.append(mk('h3','','Brett '+letter+(bots?' · Du spielst '+name(human):'')),g.label);
  card.append(bar,g.board,g.actions,g.log);parent.append(card);games.push(g);
 }
 for(const g of games){draw(g);schedule(g)}
 el('ccTwinStart').textContent='Beide neu starten';
}
el('ccTwinStart').onclick=startTwin;
function menu(page){
 if(page==='twin'){for(const g of games){draw(g);schedule(g)}}
 else games.forEach(g=>clearTimeout(g.timer));
 if(page==='play'&&rolling&&used)roll();
}
window.ccRounds={menu,syncRoll,nextRound,beforeStart,announce,report,analyzed,off(){rolling=false;syncRoll()},get enabled(){return rolling},restore(v){rolling=!!v;syncRoll();announce()}};
syncRoll();
})();