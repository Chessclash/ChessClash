/* Chess Clash: opening examination, mate trainer and performance rating.
   Isolated from active games; uses the existing legal-move engine. */
(()=>{
'use strict';
const el=id=>document.getElementById(id);
const mk=(tag,text,klass)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(klass)n.className=klass;return n;};
const pieceNames={p:'Bauer',n:'Springer',b:'Läufer',r:'Turm',q:'Dame',k:'König'};
const openings=[
 {id:'italian',name:'Italienische Eröffnung',color:1,lines:[
  ['Giuoco Piano','e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d4 e5d4 c3d4'],
  ['Zweispringerspiel','e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5 e1g1']]},
 {id:'spanish',name:'Spanische Eröffnung',color:1,lines:[
  ['Morphy-Verteidigung','e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 f1e1'],
  ['Berliner Verteidigung','e2e4 e7e5 g1f3 b8c6 f1b5 g8f6 e1g1 f6e4 d2d4 e4d6 b5c6']]},
 {id:'queens-gambit',name:'Damengambit',color:1,lines:[
  ['Abgelehntes Damengambit','d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8 g1f3'],
  ['Angenommenes Damengambit','d2d4 d7d5 c2c4 d5c4 g1f3 g8f6 e2e3 e7e6 f1c4 c7c5 e1g1']]},
 {id:'london',name:'Londoner System',color:1,lines:[
  ['Klassischer Aufbau','d2d4 d7d5 g1f3 g8f6 c1f4 e7e6 e2e3 c7c5 c2c3 b8c6 b1d2'],
  ['Königsindischer Aufbau','d2d4 g8f6 g1f3 g7g6 c1f4 f8g7 e2e3 e8g8 f1e2 d7d6 e1g1']]},
 {id:'english',name:'Englische Eröffnung',color:1,lines:[
  ['Umgekehrte Sizilianische Variante','c2c4 e7e5 b1c3 g8f6 g2g3 d7d5 c4d5 f6d5 f1g2 d5b6 g1f3'],
  ['Symmetrische Variante','c2c4 c7c5 b1c3 b8c6 g2g3 g7g6 f1g2 f8g7 g1f3 g8f6 e1g1']]},
 {id:'sicilian',name:'Sizilianische Verteidigung',color:-1,lines:[
  ['Najdorf-Variante','e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6'],
  ['Beschleunigter Drache','e2e4 c7c5 g1f3 b8c6 d2d4 c5d4 f3d4 g7g6 b1c3 f8g7']]},
 {id:'french',name:'Französische Verteidigung',color:-1,lines:[
  ['Klassische Variante','e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 e4e5 f6d7 f2f4 c7c5'],
  ['Vorstoßvariante','e2e4 e7e6 d2d4 d7d5 e4e5 c7c5 c2c3 b8c6 g1f3 d8b6']]},
 {id:'caro',name:'Caro-Kann-Verteidigung',color:-1,lines:[
  ['Klassische Variante','e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5 e4g3 f5g6'],
  ['Vorstoßvariante','e2e4 c7c6 d2d4 d7d5 e4e5 c8f5 g1f3 e7e6 f1e2 c6c5']]},
 {id:'kings-indian',name:'Königsindische Verteidigung',color:-1,lines:[
  ['Klassischer Aufbau','d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8 f1e2 e7e5'],
  ['Fianchetto-Variante','d2d4 g8f6 c2c4 g7g6 g1f3 f8g7 g2g3 e8g8 f1g2 d7d6 e1g1 b8d7']]}
];
const puzzles=[
 {id:'back-rank',motif:'Grundreihenmatt',n:1,fen:'6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',hint:'Der König ist durch seine eigenen Bauern eingeschlossen.',lesson:'Ein Turm oder eine Dame kann die Grundreihe angreifen, wenn die Fluchtfelder blockiert sind.'},
 {id:'queen',motif:'Damenmatt',n:1,fen:'7k/8/5KQ1/8/8/8/8/8 w - - 0 1',hint:'Der eigene König kann die Dame schützen.',lesson:'Die Dame deckt alle Fluchtfelder. Ihr Schutz durch den König verhindert, dass sie geschlagen wird.'},
 {id:'smothered',motif:'Ersticktes Matt',n:1,fen:'6rk/6pp/8/4N3/8/8/8/K7 w - - 0 1',hint:'Ein Springer kann über die umstehenden Figuren springen.',lesson:'Beim erstickten Matt blockieren eigene Figuren des gegnerischen Königs die Fluchtfelder.'},
 {id:'arab',motif:'Arabisches Matt',n:1,fen:'7k/8/5N2/8/8/8/8/K5R1 w - - 0 1',hint:'Der Springer deckt g8 und h7.',lesson:'Turm und Springer arbeiten zusammen: Der Springer schützt den Turm und kontrolliert ein Fluchtfeld.'},
 {id:'bishop',motif:'Läufermatt',n:1,fen:'5B1k/4N2p/5K2/8/8/8/8/8 w - - 0 1',hint:'Der König und der Springer decken die entscheidenden Felder.',lesson:'Der Läufer gibt diagonal Schach, während König, Springer und der gegnerische Randbauer die Auswege versperren.'},
 {id:'black-back',motif:'Grundreihenmatt',n:1,fen:'r5k1/8/8/8/8/8/5PPP/6K1 b - - 0 1',hint:'Suche das schwarze Turmschach auf der ersten Reihe.',lesson:'Grundreihenmatt funktioniert genauso mit Schwarz.'},
 {id:'queen-rook',motif:'Grundreihenmatt',n:1,fen:'6k1/5ppp/8/8/8/2Q5/8/4R1K1 w - - 0 1',hint:'Dame und Turm kommen als Mattfiguren infrage.',lesson:'Es können mehrere richtige Mattzüge existieren. Jeder legale Mattzug zählt.'},
 {id:'knight-queen',motif:'Ersticktes Matt',n:1,fen:'6rk/6pp/8/4N2Q/8/8/8/K7 w - - 0 1',hint:'Der Springer hat mehr als eine Möglichkeit, mattzusetzen.',lesson:'Prüfe alle Springerschachgebote und die Möglichkeiten, den Springer zu schlagen.'},
 {id:'black-queen',motif:'Damenmatt',n:1,fen:'8/8/8/8/8/5kq1/8/7K b - - 0 1',hint:'Die Dame muss vom schwarzen König geschützt bleiben.',lesson:'Der schwarze König schützt die Mattfigur. Alle Fluchtfelder sind gedeckt.'},
 {id:'ladder',motif:'Treppenmatt',n:2,fen:'k7/7R/8/8/8/8/8/1R5K w - - 0 1',hint:'Nutze die beiden Türme, um den König einzusperren. Achte auf mögliche Schläge.',lesson:'Beim Treppenmatt nehmen die Türme dem König schrittweise Reihen oder Linien weg.'},
 {id:'rook-endgame',motif:'Turm und König',n:2,fen:'k7/8/2K5/8/8/7R/8/8 w - - 0 1',hint:'Der König muss zuerst die Fluchtfelder des Gegners einschränken.',lesson:'Der König übernimmt die Nahkontrolle, während der Turm die letzte Reihe abschließt.'},
 {id:'queen-endgame',motif:'Damenmatt',n:2,fen:'k7/8/2K5/8/8/7Q/8/8 w - - 0 1',hint:'Suche einen vorbereitenden Zug, der ein Matt gegen jede Antwort ermöglicht.',lesson:'Die Dame allein darf kein Patt erzwingen; der eigene König deckt die Fluchtfelder.'},
 {id:'promotion',motif:'Umwandlungsmatt',n:2,fen:'7k/5P2/5K2/8/8/8/8/8 w - - 0 1',hint:'Ein Bauer kann mit Schach umgewandelt werden.',lesson:'Die Umwandlung zur Dame ermöglicht die abschließende Mattkombination.'},
 {id:'promotion2',motif:'Umwandlungsmatt',n:2,fen:'7k/4P3/5K2/8/8/8/8/8 w - - 0 1',hint:'Es ist besser, zuerst den eigenen König zu verbessern.',lesson:'Die Zugreihenfolge ist wichtig: Erst Fluchtfelder kontrollieren, dann richtig umwandeln.'}
];
const profile=()=>el('profileSelect')?.value||'__guest__';
const key=()=> 'cc-mastery-tools-v1:'+profile();
function progress(){try{const data=JSON.parse(localStorage.getItem(key())||'{}');return {exam:data?.exam&&typeof data.exam==='object'?data.exam:{},mate:data?.mate&&typeof data.mate==='object'?data.mate:{}};}catch{return {exam:{},mate:{}};}}
function store(p){try{localStorage.setItem(key(),JSON.stringify(p));}catch{}}
const getMove=(s,code)=>legal(s).find(m=>uci(m)===code);
function move(s,m){return {position:apply(s,m),name:notation(s,m),move:m};}
const mate=s=>check(s)&&legal(s).length===0;
const mateInOne=s=>legal(s).filter(m=>mate(apply(s,m)));
function winningMoves(s,n){
 if(n<=0)return [];
 if(n===1)return mateInOne(s);
 return legal(s).filter(m=>{
  const after=apply(s,m),defense=legal(after);
  if(!defense.length)return check(after);
  return defense.every(d=>mateInOne(apply(after,d)).length>0);
 });
}
function defenseMove(s){
 // Choose the reply that leaves the attacker the fewest immediate mates.
 return legal(s).map(m=>({m,count:mateInOne(apply(s,m)).length})).sort((a,b)=>a.count-b.count||uci(a.m).localeCompare(uci(b.m)))[0]?.m;
}
function drawBoard(board,select,s,color,selection,last,hint,done,onAttempt,onSelect){
 const f=document.createDocumentFragment(),moves=done?[]:legal(s),targets=new Set(moves.filter(m=>m.f===selection).map(m=>m.t));
 for(let row=0;row<8;row++)for(let col=0;col<8;col++){
  const i=color===1?row*16+col:(7-row)*16+(7-col),p=s.b[i];
  const b=mk('button',undefined,'square '+(((i>>4)+(i&7))%2?'dark':'light'));
  b.type='button';b.dataset.masterSquare=i;b.setAttribute('aria-label',sq(i)+(p==='.'?', leer':', '+(side(p)===1?'Weiß ':'Schwarz ')+pieceNames[p.toLowerCase()]));
  if(last&&(i===last.f||i===last.t))b.classList.add('cc-trap-last');
  if(selection===i)b.classList.add('selected');
  if(targets.has(i))b.classList.add(p==='.'?'target':'capture');
  if(hint?.f===i)b.classList.add('cc-trap-hint');
  if(hint?.t===i&&hint.showTarget)b.classList.add('cc-trap-hint-to');
  if(p!=='.'){const icon=mk('span',undefined,'piece '+(side(p)===1?'whitepiece':'blackpiece'));paintPiece(icon,p);b.append(icon);}
  addBoardCoordinates(b,i,row,col);
  if(done)b.setAttribute('aria-disabled','true');
  b.onclick=()=>{
   if(done)return;
   if(selection===i){onSelect(-1,i);return;}
   if(side(p)===color){onSelect(i,i);return;}
   const choices=moves.filter(m=>m.f===selection&&m.t===i);
   if(choices.length===1){onAttempt(choices[0],i);return;}
   if(choices.length>1){select.value='';select.focus();return;}
   onSelect(-1,i);
  };f.append(b);
 }
 board.replaceChildren(f);
 select.replaceChildren();const blank=mk('option','Zug in Notation wählen');blank.value='';select.append(blank);
 for(const m of moves){const o=mk('option',notation(s,m));o.value=uci(m);select.append(o);}
 select.disabled=done;
 select.onchange=()=>{const m=getMove(s,select.value);if(!done&&m)onAttempt(m);};
}
function focusSquare(id,square){if(square!==undefined)el(id).querySelector('[data-master-square="'+square+'"]')?.focus({preventScroll:true});}
function status(id,text,tone='neutral'){el(id).textContent=text;el(id).dataset.tone=tone;}

// Opening exam: learn two concrete branches in an opening; all opening moves use
// fixed reference lines, not engine claims that other legal moves are bad.
let ex=null;
const examPick=el('ccExamOpening');
for(const o of openings){const n=mk('option',o.name+' · '+(o.color===1?'Weiß':'Schwarz'));n.value=o.id;examPick.append(n);}
function examBest(){
 const o=openings.find(o=>o.id===examPick.value)||openings[0],best=progress().exam[o.id];
 el('ccExamBest').textContent=best&&Number.isInteger(best.first)&&Number.isInteger(best.total)?best.first+' / '+best.total+' im ersten Versuch':'–';
}
function examLineStart(i){
 ex.variant=i;ex.state=parseFen(FEN);ex.ply=0;ex.last=null;ex.selected=-1;ex.hint=null;ex.failed=false;ex.withinDone=false;ex.moves=[];ex.line=ex.opening.lines[i][1].split(' ');
 playExamOpponent();drawExam();
}
function playExamOpponent(){
 while(ex.ply<ex.line.length&&ex.state.t!==ex.opening.color){
  const m=getMove(ex.state,ex.line[ex.ply]);if(!m)throw Error('Ungültiger Eröffnungszug');
  advanceExam(m);ex.ply++;
 }
}
function advanceExam(m){const result=move(ex.state,m);ex.state=result.position;ex.last=m;ex.moves.push(result.name);}
function startExam(){
 const o=openings.find(o=>o.id===examPick.value)||openings[0];
 ex={opening:o,owner:profile(),first:0,attempted:0,total:o.lines.reduce((a,line)=>a+line[1].split(' ').filter((_,i)=>i%2===(o.color===1?0:1)).length,0),missed:[],done:false,message:'Wähle den Zug der gezeigten Prüfungsvariante.',tone:'neutral'};
 examLineStart(0);
}
function examAttempt(m,focus,reveal=false){
 if(!ex||ex.done||ex.withinDone)return;
 const expected=ex.line[ex.ply];
 if(uci(m)!==expected){if(!ex.failed)ex.missed.push({variant:ex.opening.lines[ex.variant][0],move:Math.floor(ex.ply/2)+1,played:notation(ex.state,m),expected:notation(ex.state,getMove(ex.state,expected))});ex.failed=true;ex.selected=-1;ex.message='Legal, aber nicht der gesuchte Zug dieser Variante. Versuche es erneut.';ex.tone='warning';drawExam(focus);return;}
 if(reveal&&!ex.failed){ex.missed.push({variant:ex.opening.lines[ex.variant][0],move:Math.floor(ex.ply/2)+1,played:'Lösung angesehen',expected:notation(ex.state,m)});ex.failed=true;}
 ex.attempted++;if(!ex.failed)ex.first++;
 advanceExam(m);ex.ply++;ex.failed=false;ex.hint=null;ex.selected=-1;playExamOpponent();
 ex.message=reveal?'Lösungszug gespielt.':'Richtig!';ex.tone=reveal?'neutral':'success';
 if(ex.ply>=ex.line.length){ex.withinDone=true;ex.message='Variante abgeschlossen!';if(ex.variant+1===ex.opening.lines.length)finishExam();}
 drawExam(focus);
}
function finishExam(){
 ex.done=true;ex.message='Prüfung abgeschlossen.';ex.tone='success';
 if(ex.owner===profile()){const p=progress(),old=p.exam[ex.opening.id];if(!old||old.total!==ex.total||old.first<ex.first)p.exam[ex.opening.id]={first:ex.first,total:ex.total};store(p);}examBest();
}
function drawExam(focus){
 el('ccExamGame').hidden=!ex;
 el('ccExamOpening').disabled=!!ex&&!ex.done;
 if(!ex)return;
 el('ccExamTitle').textContent=ex.opening.lines[ex.variant][0];
 el('ccExamTurn').textContent=ex.opening.color===1?'Du spielst Weiß':'Du spielst Schwarz';
 el('ccExamCount').textContent='Variante '+(ex.variant+1)+' / '+ex.opening.lines.length+' · '+ex.attempted+' / '+ex.total;
 el('ccExamScore').textContent=ex.first+' / '+ex.total;
 el('ccExamProgress').max=ex.total;el('ccExamProgress').value=ex.attempted;
 el('ccExamMoves').textContent=ex.moves.map((m,i)=>(i%2===0?Math.floor(i/2+1)+'. ':'')+m).join(' ');
 status('ccExamFeedback',ex.message,ex.tone);
 el('ccExamReveal').disabled=ex.done||ex.withinDone;
 el('ccExamNext').hidden=!ex.withinDone||ex.done;
 el('ccExamSummary').hidden=!ex.done;
 if(ex.done){
  el('ccExamGrade').textContent=Math.round(100*ex.first/ex.total)+' %';
  el('ccExamResult').textContent=ex.first+' von '+ex.total+' Zügen im ersten Versuch richtig.';
  const mistakes=el('ccExamMistakes');mistakes.replaceChildren();
  if(!ex.missed.length)mistakes.append(mk('p','Alle Prüfungszüge richtig!'));
  else for(const m of ex.missed){const row=mk('p',m.variant+' · Zug '+m.move+': '+m.played+' → '+m.expected);mistakes.append(row);}
 }
 drawBoard(el('ccExamBoard'),el('ccExamMove'),ex.state,ex.opening.color,ex.selected,ex.last,ex.hint,ex.withinDone||ex.done,examAttempt,(i,f)=>{ex.selected=i;drawExam(f);});focusSquare('ccExamBoard',focus);
}
el('ccExamStart').onclick=startExam;
examPick.onchange=examBest;
el('ccExamNext').onclick=()=>{ex.message='Wähle den Zug der gezeigten Prüfungsvariante.';ex.tone='neutral';examLineStart(ex.variant+1);};
el('ccExamReveal').onclick=()=>{if(ex&&!ex.done&&!ex.withinDone)examAttempt(getMove(ex.state,ex.line[ex.ply]),undefined,true);};
el('ccExamCancel').onclick=()=>{ex=null;drawExam();examBest();};
function enterExam(){if(ex&&ex.owner!==profile())ex=null;examBest();drawExam();}

// Mate training: accepts EVERY legal forced solution. The opponent's response
// is an actual legal defense; no hard-coded single response/answer.
let mt=null;
const filter=el('ccMateFilter'),picker=el('ccMatePuzzle');
function mateList(){return puzzles.filter(p=>filter.value==='all'||filter.value===String(p.n));}
function mateProgress(){const p=progress().mate,n=puzzles.filter(x=>['solved','mastered'].includes(p[x.id])).length,clean=puzzles.filter(x=>p[x.id]==='mastered').length;el('ccMateProgress').textContent=n+' / '+puzzles.length+' gelöst · '+clean+' ohne Hilfe';}
function fillPuzzles(preferred){
 const list=mateList(),p=progress().mate;picker.replaceChildren();
 for(const x of list){const o=mk('option',(p[x.id]==='mastered'?'✓ ':p[x.id]==='solved'?'· ':'')+(puzzles.indexOf(x)+1)+'. '+x.motif+' · '+x.n+' · '+(parseFen(x.fen).t===1?'Weiß':'Schwarz'));o.value=x.id;picker.append(o);}
 picker.value=list.some(x=>x.id===preferred)?preferred:list[0].id;mateProgress();
}
function loadMate(id){
 const p=puzzles.find(x=>x.id===id);if(!p)return;
 const state=parseFen(p.fen);
 mt={p,state,color:state.t,remain:p.n,owner:profile(),selected:-1,last:null,hint:null,hints:0,assisted:false,done:false,revealed:false,message:'Finde das erzwungene Schachmatt.',tone:'neutral',moves:[]};drawMate();
}
function drawMate(focus){
 if(!mt)return;
 const p=mt.p;
 el('ccMateTitle').textContent=p.motif;el('ccMateCount').textContent=mt.done?'Aufgabe beendet':mt.remain===1?'Matt in einem Zug':'Matt in zwei Zügen';
 el('ccMateTurn').textContent=mt.color===1?'Du spielst Weiß':'Du spielst Schwarz';
 status('ccMateFeedback',mt.message,mt.tone);
 el('ccMateHint').disabled=mt.done||mt.hints>=2;el('ccMateSolve').disabled=mt.done;
 el('ccMateLesson').hidden=!mt.done;el('ccMateLesson').textContent=mt.done?p.lesson:'';
 el('ccMateNext').disabled=!mt.done;el('ccMateLine').textContent=mt.moves.join(' ');
 drawBoard(el('ccMateBoard'),el('ccMateMove'),mt.state,mt.color,mt.selected,mt.last,mt.hint,mt.done,mateAttempt,(i,f)=>{mt.selected=i;drawMate(f);});focusSquare('ccMateBoard',focus);
}
function mateAdvance(m){const x=move(mt.state,m);mt.state=x.position;mt.last=m;mt.moves.push(x.name);}
function finishMate(revealed=false){
 mt.done=true;mt.revealed=revealed;mt.selected=-1;mt.hint=null;
 mt.message=revealed?'Musterlösung angesehen. Wiederhole die Aufgabe selbst.':mt.assisted?'Schachmatt! Gut gelöst – versuche es noch einmal ohne Hilfe.':'Schachmatt! Ohne Hilfe gelöst!';
 mt.tone=revealed?'neutral':'success';
 if(!revealed&&mt.owner===profile()){const p=progress();if(p.mate[mt.p.id]!=='mastered')p.mate[mt.p.id]=mt.assisted?'solved':'mastered';store(p);}
 fillPuzzles(mt.p.id);
}
function mateAttempt(m,focus,reveal=false){
 if(!mt||mt.done)return;
 const good=winningMoves(mt.state,mt.remain);
 if(!good.some(x=>uci(x)===uci(m))){mt.assisted=true;mt.selected=-1;mt.message='Dieser Zug erzwingt das gesuchte Matt nicht. Prüfe alle gegnerischen Antworten.';mt.tone='warning';drawMate(focus);return;}
 if(reveal)mt.assisted=true;
 mateAdvance(m);mt.remain--;mt.hint=null;mt.hints=0;mt.selected=-1;
 if(mate(mt.state)){finishMate(reveal);drawMate(focus);return;}
 const d=defenseMove(mt.state);if(!d)throw Error('Matttrainer: keine legale Verteidigung');
 mateAdvance(d);mt.message='Richtig! Finde jetzt den abschließenden Mattzug.';mt.tone='success';drawMate(focus);
}
el('ccMateHint').onclick=()=>{
 if(!mt||mt.done||mt.hints>=2)return;
 const m=winningMoves(mt.state,mt.remain)[0];if(!m)return;
 mt.assisted=true;mt.hints++;mt.hint={...m,showTarget:mt.hints===2};
 mt.message=mt.hints===1?(mt.moves.length?'Suche den letzten Mattzug.':mt.p.hint)+' · '+sq(m.f):'Tipp: '+notation(mt.state,m);mt.tone='neutral';drawMate();
};
el('ccMateSolve').onclick=()=>{if(!mt||mt.done)return;while(!mt.done){const m=winningMoves(mt.state,mt.remain)[0];if(!m)break;mateAttempt(m,undefined,true);}};
el('ccMateRetry').onclick=()=>loadMate(mt?.p.id||picker.value);
el('ccMateNext').onclick=()=>{const list=mateList(),i=list.findIndex(x=>x.id===mt?.p.id);picker.value=list[(i+1)%list.length].id;loadMate(picker.value);};
filter.onchange=()=>{fillPuzzles();loadMate(picker.value);};picker.onchange=()=>loadMate(picker.value);
function enterMate(){fillPuzzles(mt?.owner===profile()?mt.p.id:undefined);if(!mt||mt.owner!==profile()||mt.p.id!==picker.value)loadMate(picker.value);else drawMate();}

// Performance rating based only on rated results already stored on this device.
// Fit expected score against each recorded opponent, smoothed with 1 virtual
// game at 50%; this avoids infinite estimates for all wins/all losses.
function ratedSample(matches,id,category){
 const used=new Set();
 return matches.filter(m=>{
  if(!m||typeof m.id!=='string'||used.has(m.id)||!m.elo||m.elo.category!==category||![1,-1,0].includes(m.winner))return false;
  const w=m.whiteId===id,b=m.blackId===id;if(w===b)return false;
  const rival=w?m.elo.blackBefore:m.elo.whiteBefore;
  if(!Number.isFinite(rival)||rival<0||rival>10000)return false;
  used.add(m.id);return true;
 }).sort((a,b)=>(Date.parse(b.isoDate)||0)-(Date.parse(a.isoDate)||0)).slice(0,30).map(m=>{
  const w=m.whiteId===id,opp=w?m.elo.blackBefore:m.elo.whiteBefore,score=m.winner===0?.5:(w?m.winner===1:m.winner===-1)?1:0;
  return {opp,score};
 });
}
function performance(sample){
 if(sample.length<5)return null;
 const n=sample.length,points=sample.reduce((s,x)=>s+x.score,0),target=(points+.5)/(n+1);
 // Smooth score and invert the usual Elo expectation with heterogeneous opponents.
 let lo=0,hi=Math.max(3000,...sample.map(s=>s.opp))+1200;
 for(let i=0;i<50;i++){const mid=(lo+hi)/2,expected=sample.reduce((s,x)=>s+1/(1+Math.pow(10,(x.opp-mid)/400)),0)/n;if(expected<target)lo=mid;else hi=mid;}
 const rating=Math.max(0,Math.round((lo+hi)/20)*10);
 return {rating,n,points,wins:sample.filter(x=>x.score===1).length,draws:sample.filter(x=>x.score===.5).length,losses:sample.filter(x=>x.score===0).length,
  avg:Math.round(sample.reduce((s,x)=>s+x.opp,0)/n),confidence:n>=20?'Mehr Daten vorhanden':n>=10?'Begrenzte Datenbasis':'Sehr kleine Datenbasis'};
}
function renderForecast(){
 const id=el('profileSelect').value,cat=el('ccForecastCategory').value;
 const sample=id?ratedSample(getProfileMatches(),id,cat):[],result=performance(sample);
 el('ccForecastCurrent').textContent=id?String(ratingOf(loadElo(),id,cat)):'–';el('ccForecastN').textContent=String(sample.length);
 el('ccForecastRating').textContent=result?String(result.rating):'–';
 el('ccForecastPercent').textContent=result?Math.round(100*result.points/result.n)+' %':'–';
 el('ccForecastBreakdown').textContent=result?result.wins+' S · '+result.draws+' R · '+result.losses+' N  |  Ø Gegner-Elo '+result.avg:'–';
 el('ccForecastNotice').textContent=!id?'Wähle zuerst ein Spielerprofil.':!result?'Mindestens 5 gewertete Partien in dieser Kategorie nötig. Es fehlen noch '+(5-sample.length)+'.':result.confidence+' · nur eine ungefähre Schätzung.';
 el('ccForecastBar').value=sample.length;
}
el('ccForecastCategory').onchange=renderForecast;
el('ccForecastRefresh').onclick=renderForecast;
const tacticSets=[[["5r1k/6pp/7N/8/2Q5/8/8/K7 w","Das letzte Luftloch","Locke den Turm neben den König.","Der Springer schützt g8. Der Turm muss die Dame schlagen und sperrt seinen König ein. Jetzt entscheidet das Springerschach auf f7."],["3r2k1/5ppp/4Q3/8/8/8/8/4R1K1 w","Die offene Linie","Räume die e-Linie mit Schach.","Deine Dame lockt den Turm nach e8. Dein Turm schlägt dort mit Matt, weil die drei Bauern den König blockieren."],["6k1/3qQ3/8/8/8/2B4B/8/K7 w","Zwei Läufer","Lenke die schwarze Dame von der siebten Reihe ab.","Nach dem Läuferopfer auf e6 kann die schwarze Dame g7 nicht mehr schützen. Der Läufer c3 deckt deine Dame beim Matt."],["k7/2Kp4/1p6/2R1R3/4r3/8/8/8 w","Ein Bauer im Weg","Gib auf der a-Linie Schach.","Der b-Bauer muss den ersten Turm schlagen. Der zweite Turm nutzt die freie fünfte Reihe. Dein König kontrolliert b7 und b8."],["8/2k5/8/8/1b6/P7/3R3K/2b2q2 b","Die lange Diagonale","Lenke den weißen Turm mit einem Läufer ab.","Der Turm muss auf d6 schlagen. Der andere Läufer kann danach auf f4 mattsetzen."],["8/8/4R3/2q5/2k5/8/K6B/5q2 b","König auf Abwegen","Zwinge den König auf a3.","Das Damenopfer auf a3 zieht den König aus der Deckung. Die zweite Dame erreicht a1 mit Matt."]],[["7k/5ppp/8/8/8/8/8/4R1K1 b","Luft für den König","Räume ein Fluchtfeld neben dem König.","Mit dem g- oder h-Bauern öffnest du ein Fluchtfeld. Ein Zug des f-Bauern lässt das Matt auf e8 zu."],["6k1/5ppp/8/8/8/8/4BPPP/r5K1 w","Der richtige Block","Dein König muss die blockierende Figur schützen.","Auf f1 deckt der König den Läufer. Nach einem Turmschlag kann er zurückschlagen. Auf d1 wäre der Läufer ungeschützt."],["7K/5k2/8/2N5/4q3/8/8/8 w","Rettung in der Ecke","Was kann dein Springer schlagen?","Der Springer schlägt die Dame auf e4. Mit König und Springer gegen König ist kein Matt mehr möglich. Die Partie ist remis."],["5rk1/5ppp/8/8/8/3Q4/2B5/6K1 b","Die Batterie","Die Dame zielt mit Unterstützung des Läufers auf h7.","Eine Möglichkeit ist g6. Der Bauer versperrt die Diagonale d3–h7. Auch ein rechtzeitiges Fluchtfeld kann den Mattangriff abwehren."],["1K3b2/3q4/1kB5/8/8/8/8/8 w","Die letzte Chance","Prüfe alle Schlagzüge des Läufers.","Dein Läufer entfernt die Dame auf d7. Der weiße König entkommt so der Mattdrohung auf c8."],["7k/8/5KQ1/8/8/8/8/6r1 b","Aktive Verteidigung","Auf der g-Linie steht eine ungedeckte Dame.","Besonders stark ist Txg6+ mit Schach. Andere Züge können das unmittelbare Matt ebenfalls verhindern, ohne die Partie dauerhaft zu retten."]]];
function forcedTrade(s,m){
 const next=apply(s,m),answers=legal(next);
 if(!answers.length||answers.some(d=>d.t!==m.t))return null;
 const worth={k:99,q:9,r:5,b:3,n:3,p:1};
 if((worth[s.b[m.t].toLowerCase()]||0)>=worth[s.b[m.f].toLowerCase()])return null;
 for(const d of answers)if(!mateInOne(apply(next,d)).length)return null;
 return answers[0];
}
function tacticChoices(s,def,finish){
 if(finish)return mateInOne(s);
 return legal(s).filter(m=>def?!mateInOne(apply(s,m)).length:!!forcedTrade(s,m));
}
function makeLesson(def){
 const group=tacticSets[+def],pre=def?'ccRescue':'ccSac',get=k=>el(pre+k);
 let n=0,s,color,selection,last,hint,done,line,finish,answers,shown,owner;
 function record(){
  const k='cc-tactics-v1:'+pre+':'+owner;
  let solved=[];
  try{const items=JSON.parse(localStorage.getItem(k)||'[]');if(Array.isArray(items))solved=items.filter(i=>Number.isInteger(i)&&group[i]);}catch{}
  if(done&&!shown&&!solved.includes(n)){solved.push(n);try{localStorage.setItem(k,JSON.stringify(solved))}catch{}}
  get('Progress').textContent=solved.length+' / '+group.length;
 }
 function draw(focus){
  get('Turn').textContent=done?'Aufgabe beendet':(color===1?'Weiß':'Schwarz')+' am Zug'+(check(s)?' · Schach':'');
  get('Line').textContent=line.join(' ')||'–';
  get('Hint').disabled=get('Solve').disabled=done;
  get('Lesson').hidden=!done;
  get('Lesson').textContent=group[n][3];
  drawBoard(get('Board'),get('Move'),s,color,selection,last,hint,done,play,(i,f)=>{selection=i;draw(f)});
  focusSquare(pre+'Board',focus);
 }
 function load(i){
  owner=profile();n=i;get('Puzzle').value=String(n);
  s=parseFen(group[n][0]+' - - 0 1');color=s.t;
  selection=-1;hint=last=null;line=[];done=finish=shown=false;
  answers=tacticChoices(s,def,false);
  const preferred=def?['g7g6','e2f1','c5e4','g7g6','c6d7','g1g6'][i]:null;
  if(preferred)answers.sort((a,b)=>Number(uci(b)===preferred)-Number(uci(a)===preferred));
  get('Title').textContent=group[n][1];get('Count').textContent='Aufgabe '+(n+1)+' / '+group.length;
  status(pre+'Feedback',def?'Verhindere das Matt im nächsten gegnerischen Zug.':'Opfere eine Figur, die der Gegner schlagen muss. Setze danach matt.');
  record();draw();
 }
 function step(m){line.push(notation(s,m));s=apply(s,m);last=m;selection=-1;hint=null;}
 function play(m,focus){
  if(done)return;
  if(!answers.some(a=>uci(a)===uci(m))){
   const t=apply(s,m),bad=def?mateInOne(t)[0]:null;
   const reply=def?'Nach '+notation(s,m)+' folgt '+notation(t,bad)+' – Matt.':finish?'Das ist noch kein Matt. Prüfe alle Schachgebote.':mate(t)?'Direktes Matt gefunden! Versuche auch die geforderte Opferfolge.':legal(t).some(a=>a.t!==m.t)?'Der Gegner muss dein Angebot nicht annehmen.':'Der Zug erzwingt kein höherwertiges Opfer mit anschließendem Matt.';
   status(pre+'Feedback',reply,'bad');selection=-1;draw(focus);return;
  }
  if(!def&&!finish){
   const d=forcedTrade(s,m);step(m);step(d);finish=true;answers=mateInOne(s);
   status(pre+'Feedback',line.join(' ')+' · Das Opfer wurde angenommen. Finde das Matt in einem Zug.','good');draw(focus);return;
  }
  step(m);done=true;
  status(pre+'Feedback',(shown?'Lösung':def?'Matt abgewehrt!':'Schachmatt!')+' · '+line.join(' '),'good');record();draw(focus);
 }
 group.forEach((g,i)=>{const o=mk('option',(i+1)+' · '+g[1]);o.value=String(i);get('Puzzle').append(o)});
 get('Puzzle').onchange=()=>load(Number(get('Puzzle').value));
 get('Next').onclick=()=>load((n+1)%group.length);
 get('Retry').onclick=()=>load(n);
 get('Hint').onclick=()=>{if(done)return;hint={...answers[0],showTarget:!!hint};status(pre+'Feedback',finish?'Die markierte Figur kann jetzt mattsetzen.':group[n][2]);draw()};
 get('Solve').onclick=()=>{if(done)return;shown=true;play(answers[0]);if(!done)play(answers[0])};
 return ()=>{if(owner!==profile())load(0);else{record();draw()}};
}
const enterSac=makeLesson(false),enterRescue=makeLesson(true);

const before=showMenuPage;
showMenuPage=function(page,...args){const result=before.call(this,page,...args);if(page==='sacrifice')enterSac();if(page==='defense')enterRescue();if(page==='opening-exam')enterExam();if(page==='mate-trainer')enterMate();if(page==='elo-forecast')renderForecast();return result;};
examBest();mateProgress();
})();
