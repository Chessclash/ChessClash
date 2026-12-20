/* Chess Clash – independent exhibition boards, shared chess rules and cinema. */
;(()=>{
'use strict';
const grid=document.querySelector('#menuHome .cc-quick-actions');
if(!grid||document.getElementById('ccStudio71'))return;
const dialog=document.createElement('dialog');
dialog.id='ccStudio71';
dialog.innerHTML=`<style>
#ccStudio71{margin:auto;padding:0;width:min(760px,96vw);max-height:94dvh;border:1px solid #536ea0;border-radius:22px;background:linear-gradient(145deg,#192f58,#0b152d 75%);color:#f4f7ff;font:500 15px/1.45 system-ui;overscroll-behavior:contain}
#ccStudio71::backdrop{background:#030919db}
#ccStudio71 :is(header,nav,.line){display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#ccStudio71 header{justify-content:space-between;padding:10px 16px;color:#ffdd85;letter-spacing:2px;position:sticky;top:0;background:#112344;z-index:3}
#ccStudio71 nav{padding:10px 14px;background:#10203a}
#ccStudio71 article{padding:clamp(10px,3vw,22px)}
#ccStudio71 :is(button,input,select){background:#233e67;color:white;font:inherit;border:1px solid #57719e;border-radius:10px;padding:9px 12px;max-width:100%}
#ccStudio71 button{cursor:pointer;font-weight:700}
#ccStudio71 nav button{flex:1;font-size:14px}
#ccStudio71 button:is(:hover,.gold){background:#ffda80;color:#142343}
#ccStudio71 h2{margin:0 0 10px;color:#fff;font-size:22px}
#ccStudio71 p{margin:10px 0;color:#cedffb}
#ccStudio71 .line{margin:10px 0}
#ccStudio71 .pitch{display:grid;grid-template:repeat(8,1fr)/repeat(8,1fr);width:min(100%,55dvh,500px);margin:12px auto;aspect-ratio:1;box-shadow:0 0 0 4px #071326;border-radius:6px;overflow:hidden;container-type:inline-size}
#ccStudio71 .pitch button{border:0;border-radius:0;padding:0;min-width:0;min-height:0;display:grid;place-items:center;position:relative;background:#e6e9d8;color:#101c32;font:10cqw/1 "DejaVu Sans",serif}
#ccStudio71 .pitch .dark{background:#638299}
#ccStudio71 .pitch .white{color:white;-webkit-text-stroke:1px #14223b;text-shadow:0 2px 2px #14223b}
#ccStudio71 .pitch .last{box-shadow:inset 0 0 0 3px #ffd057}
#ccStudio71 .pitch .pick{background:#efba58}
#ccStudio71 .pitch .go:after{content:'';position:absolute;inset:30%;border-radius:100%;background:#063c439c;outline:2px solid #7dffdc}
#ccStudio71 .pitch button:disabled{opacity:1;cursor:default}
#ccStudio71 .line select{flex:1;min-width:110px}
</style><header><b>♛ CHESS CLASH</b><button type="button" aria-label="Schließen">Schließen ×</button></header><nav></nav><article></article>`;
document.body.append(dialog);
const area=dialog.querySelector('article'),nav=dialog.querySelector('nav');
dialog.querySelector('header button').onclick=()=>dialog.close();
const el=(tag,label,parent=area)=>{const a=document.createElement(tag);a.textContent=label;parent.append(a);return a};
const row=()=>{const r=el('div','');r.className='line';return r};
function button(label,fn,parent=area,primary=false){
 const b=el('button',label,parent);b.type='button';b.onclick=fn;if(primary)b.className='gold';return b;
}
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('cc71:'+k))??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem('cc71:'+k,JSON.stringify(v))}catch{el('p','Speicher voll. Der neue Stand gilt nur bis zum Neuladen.')}};
let timer,page=0,selected=-1,game,profile,model;
const names=['Cinematic Chess Replay','KI-Doppelgänger 2.0','Live-Schach-TV','Weltmeisterschaft'];
names.forEach((name,i)=>{
 const b=button('',()=>{profile=$('profileSelect').value||'guest';dialog.showModal();open(i)},grid);
 b.className='cc-quick-action cc-extra-home-tile';
 el('span',['🎬','🪞','📺','🏆'][i],b).ariaHidden='true';
 el('strong',['Cinematic Replay','Doppelgänger 2.0',names[2],'Schach-WM'][i],b);
 el('small',['Partien & Highlights','Dein Spielstil','Live zuschauen','8 Länder · 1 Titel'][i],b);
 button(['Replay','KI-Klon','Live-TV','WM'][i],()=>open(i),nav);
});
dialog.onclose=()=>clearTimeout(timer);
function clear(){clearTimeout(timer);selected=-1;area.replaceChildren()}
function open(i){
 clear();page=i;dialog.scrollTop=0;
 [...nav.children].forEach((b,j)=>b.classList.toggle('gold',j===i));
 el('h2',names[i]);[library,cloneHome,tv,cupHome][i]();
}
const archive=()=>read('films:'+profile,[]);
const own=m=>profile!=='guest'&&(m.whiteId===profile||m.blackId===profile);
function library(){
 const list=[...archive(),...getProfileMatches().filter(m=>own(m)&&m.cinema?.moves?.length)].sort((a,b)=>String(b.isoDate).localeCompare(String(a.isoDate)));
 const current=ccCinemaNewRecording();
 if(current&&current.moves.length)list.unshift({white:shownName(1),black:shownName(-1),cinema:current,date:'Aktuelle Partie'});
 el('p','Die Kamera folgt dem Zug. Bei Schach, Schlagzügen und Umwandlungen läuft die Szene in Zeitlupe.');
 if(!list.length){el('p','Noch keine Aufnahme. Spiele eine Partie oder nimm ein Live-Spiel der Bots auf.');button('Zum Live-TV',()=>open(2));return}
 const select=el('select','');select.ariaLabel='Aufnahme';
 list.forEach(m=>select.add(new Option([m.date,m.white+' – '+m.black,m.gameMode].filter(Boolean).join(' · '))));
 button('▶ Film starten',()=>film(list[select.selectedIndex]),row(),true);
 const cuts=el('div','');cuts.className='line';
 select.onchange=()=>{
  cuts.replaceChildren();const m=list[select.selectedIndex];
  m.cinema.moves.forEach((move,i)=>{if(special(move))button((i+1)+' · '+move.san,()=>film(m,i),cuts)});
 };select.onchange();
}
const special=m=>/[x+#=]/.test(m?.san||'');
let cinematic=false;
$('ccCinemaClose').addEventListener('click',()=>{cinematic=false});
function film(m,i=0){
 dialog.close();cinematic=true;
 if(!ccCinemaOpen(m,i)){cinematic=false;return}
 $('ccCinemaPlay').click();
}
const originalPaint=ccCinemaPaint,originalClose=ccCinemaClose;
ccCinemaClose=function(){cinematic=false;return originalClose()};
ccCinemaPaint=function(){
 originalPaint();
 if(!cinematic||!ccCinemaItem||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const move=ccCinemaItem.cinema.moves[ccCinemaPly-1];
 if(!/^[a-h][1-8][a-h][1-8]/.test(move?.uci))return;
 const board=$('ccCinemaBoard'),a=index(move.uci.slice(0,2)),b=index(move.uci.slice(2,4));
 const at=n=>board.children[(n>>4)*8+(n&7)];
 const piece=at(b)?.querySelector('[data-model]'),ms=Number($('ccCinemaSpeed').value);
 const dramatic=special(move),duration=Math.min(ms*.85,dramatic?900:500);
 if(piece){
 const dx=((a&7)-(b&7))*at(b).offsetWidth,dy=((a>>4)-(b>>4))*at(b).offsetHeight;
 piece.style.display='block';piece.style.position='relative';piece.style.zIndex=2;
 piece.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],{duration,easing:'ease-in-out'});
 }
 board.style.transformOrigin=((b&7)+.5)*12.5+'% '+((b>>4)+.5)*12.5+'%';
 board.animate([{transform:'scale(1)'},{transform:dramatic?'scale(1.09)':'scale(1.025)'},{transform:'scale(1)'}],duration*1.14);
};
const tick=ccCinemaTick;
ccCinemaTick=function(){
 tick();
 if(cinematic&&ccCinemaTimer!==null&&special(ccCinemaItem?.cinema.moves[ccCinemaPly-1])){
 clearTimeout(ccCinemaTimer);ccCinemaTimer=setTimeout(ccCinemaTick,Number($('ccCinemaSpeed').value)*1.75);
 }
};
function learn(){
 const book=new Map(),pieces={},start=ccCinemaPackBoard(parseFen(FEN));
 let total=0,takes=0,checks=0;
 for(const m of [...archive(),...getProfileMatches().filter(own).slice(0,40)]){
 const color=m.localSide||(m.whiteId===profile?1:-1);
 if(m.localSide===0||m.handicap||m.multiPlayer||(!m.localSide&&!m.openingMoves&&m.gameMode!=='Klassisch'))continue;
 const lines=m.cinema?.moves||m.openingMoves?.map(uci=>({uci}))||[];
 if(m.cinema&&m.cinema.frames[0]!==start)continue;
 let s=parseFen(FEN);
 for(const r of lines){
 const move=legal(s).find(x=>uci(x)===r.uci);if(!move)break;
 const next=apply(s,move);
 if(s.t===color){
 const k=botBookPositionKey(s),p=s.b[move.f].toLowerCase();
 if(!book.has(k))book.set(k,new Map());
 const freq=book.get(k);freq.set(r.uci,(freq.get(r.uci)||0)+1);
 pieces[p]=(pieces[p]||0)+1;total++;
 if(s.b[move.t]!=='.'||move.flag==='ep')takes++;
 if(check(next))checks++;
 }
 s=next;
 }
 }
 return {book,pieces,total,takes:takes/(total||1),checks:checks/(total||1)};
}
function imitate(s){
 const moves=legal(s),freq=model.book.get(botBookPositionKey(s));
 let best,score=-Infinity;
 for(const m of moves){
 const next=apply(s,m),seen=freq?.get(uci(m))||0;
 let v=s.t*minimax(next,1,-Infinity,Infinity);
 if(Math.abs(v)<90000){
 v+=seen?5000+100*seen:0;
 v+=110*(model.pieces[s.b[m.f].toLowerCase()]||0)/(model.total||1);
 if(check(next))v+=model.checks*350;
 if(s.b[m.t]!=='.'||m.flag==='ep')v+=model.takes*150;
 v+=Math.random()*9;
 }
 if(v>score){best=m;score=v}
 }
 return best;
}
const player=()=>profile==='guest'?'Gast':profileName(profile);
const key=()=>page+':'+profile;
function cloneHome(){
 model=learn();
 el('p',player()+' · '+model.total+' eigene Züge · '+Math.round(model.takes*100)+' % Schlagzüge · '+Math.round(model.checks*100)+' % Schachgebote');
 el('p',model.total?'In bekannten Stellungen bevorzugt der Bot deine häufigsten Züge. Sonst kombiniert er deine Figurenwahl und Angriffslust mit einer Suche über zwei Halbzüge.':'Lernpartie gegen einen neutralen Bot. Nach dem Spiel lernt der Doppelgänger aus deinen Zügen. Auch abgeschlossene klassische Profilpartien zählen.');
 const saved=read(key(),null);
 if(saved&&!saved.result){button('Weiterspielen',()=>resume(saved),row(),true);return}
 for(const side of [1,-1])button('Ich spiele '+(side===1?'Weiß':'Schwarz'),()=>resume({side,line:[],enemy:model.total?'KI-Klon':'Lernbot'}),row(),side===1);
}
const countries=['Deutschland','Indien','Spanien','Brasilien','Japan','Frankreich','USA','Norwegen'];
const stages=['Viertelfinale','Halbfinale','Finale'];
function cupHome(){
 const saved=read(key(),null);
 el('p','Lokale Bot-WM · Drei Siege holen den Titel. Bei Remis wechselt die Farbe für die Wiederholung. Andere Paarungen werden nach Spielstärke simuliert.');
 if(saved){
 el('h3',saved.outcome||stages[saved.round]+' · '+saved.team+' – '+saved.enemy);
 for(const [i,round] of saved.draw.entries()){
 el('b',stages[i]);
 for(let j=0;j<round.length;j+=2)el('p',round[j]+' – '+round[j+1]+(saved.draw[i+1]?' → '+saved.draw[i+1][j/2]:''));
 }
 if(!saved.outcome){button(saved.line.length?'Weiterspielen':'Runde starten',()=>resume(saved),row(),true);return}
 }
 const r=row(),select=el('select','',r);select.ariaLabel='Dein Land';
 countries.forEach(c=>select.add(new Option(c)));
 button('WM starten',()=>{
 const team=select.value,pool=countries.filter(c=>c!==team),draw=[team];
 while(pool.length)draw.push(...pool.splice(Math.floor(Math.random()*pool.length),1));
 resume({team,draw:[draw],round:0,enemy:draw[1],side:1,line:[]});
 },r,true);
}
function advance(result){
 if(result===0){game.line=[];game.side*=-1;return}
 const round=game.draw.at(-1),next=[result===game.side?game.team:game.enemy];
 for(let i=2;i<round.length;i+=2){
 const a=countries.indexOf(round[i]),b=countries.indexOf(round[i+1]);
 next.push(Math.random()<1/(1+10**((b-a)/10))?round[i]:round[i+1]);
 }
 if(result!==game.side)game.outcome='Ausgeschieden im '+stages[game.round];
 else if(next.length===1)game.outcome='🏆 Weltmeister · '+game.team;
 else{game.draw.push(next);game.round++;game.enemy=next[1];game.line=[];game.side*=-1}
}
let states,log,channel=0;
const channels=[['mira','nova'],['pika','rudi']];
function tv(){
 el('p','Online-Partie mit Raumcode verfolgen. Nur Räume, die Zuschauer zulassen, übertragen das Brett.');
 const r=row(),code=el('input','',r);code.placeholder='Raumcode';code.maxLength=10;code.ariaLabel='Raumcode';
 function watch(value){
 const c=value.trim().toUpperCase();
 if(!/^[A-Z0-9]{6,10}$/.test(c)){code.setCustomValidity('6 bis 10 Buchstaben oder Ziffern');code.reportValidity();return}
 if((onlineRoomCode||onlineConnecting)&&!confirm('Aktuellen Online-Raum verlassen?'))return;
 dialog.close();$('onlineJoinCode').value=c;ccWatchOnlineRoom();
 }
 code.oninput=()=>code.setCustomValidity('');
 button('Live beitreten',()=>watch(code.value),r,true);
 const recent=ccTvRead();
 if(recent.length){el('p','Zuletzt gesehen · Verfügbarkeit beim Beitritt');const list=row();recent.forEach(x=>button(x.code,()=>watch(x.code),list))}
 el('h3','Bot-Sender · live auf diesem Gerät');
 el('p','Die Bots spielen beim Zuschauen. Beim Senderwechsel pausiert die Partie.');
 channels.forEach((pair,i)=>button(pair.map(k=>CHESS_BOTS[k].name).join(' – '),()=>{
 channel=i;resume(read('tv'+i,{line:[],side:0}));
 },row()));
}
function persist(){write(page===2?'tv'+channel:key(),game)}
function resume(data){
 clear();game=data;states=[parseFen(FEN)];log=[];
 for(const u of game.line){
 const s=states.at(-1),m=legal(s).find(x=>uci(x)===u);
 if(!m){el('p','Die gespeicherte Partie ist ungültig.');button('Spielstand zurücksetzen',()=>{write(page===2?'tv'+channel:key(),null);open(page)});return}
 push(s,m);
 }
 persist();draw();
}
function push(s,m){
 log.push({uci:uci(m),san:notation(s,m),number:s.full,player:s.t});
 states.push(apply(s,m));
}
function label(t){return page===2?CHESS_BOTS[channels[channel][t===1?0:1]].name:t===game.side?(game.team||player()):game.enemy}
function recording(){
 return {white:label(1),black:label(-1),gameMode:names[page],date:new Date().toLocaleDateString('de-DE'),isoDate:new Date().toISOString(),localSide:game.side,cinema:{version:1,timeLimit:0,frames:states.map(ccCinemaPackBoard),moves:log}};
}
function finish(result,reason){
 clear();const item=recording();
 if(log.length)write('films:'+profile,[item,...archive()].slice(0,20));
 el('h2',reason);el('p',item.white+' – '+item.black+' · '+(result===1?'1 : 0':result===-1?'0 : 1':'½ : ½'));
 if(page===3){advance(result);el('p',game.outcome||(result===0?'Wiederholung mit Farbwechsel':stages[game.round]+' gegen '+game.enemy))}
 game.result=page===3?'':reason;
 if(page===2)write('tv'+channel,null);else persist();
 button(page===3?'Zum Turnierbaum':'Zurück',()=>open(page),row(),true);
 if(log.length)button('▶ Replay',()=>film(item));
}
function play(m){
 const s=states.at(-1);push(s,m);game.line.push(uci(m));persist();draw();
}
function draw(){
 clearTimeout(timer);area.replaceChildren();
 const s=states.at(-1),moves=legal(s),status=statusOf(states),myTurn=s.t===game.side;
 if(status.over)return finish(!moves.length&&check(s)?-s.t:0,status.text);
 if(page===2&&log.length>=240)return finish(0,'Senderlimit · Remis nach 120 Zügen');
 el('h2',(page===3?stages[game.round]+' · ':'')+label(1)+' – '+label(-1));
 el('p',(s.t===1?'Weiß':'Schwarz')+' am Zug'+(check(s)?' · Schach!':'')+' · '+(myTurn?'Du ziehst':label(s.t)+' denkt …'));
 const board=el('div','');board.className='pitch';
 const last=log.at(-1)?.uci||'';
 for(let i=0;i<64;i++){
 const j=game.side===-1?63-i:i,k=(j>>3)*16+(j&7),p=s.b[k];
 const b=button(glyph[p],()=>choose(k),board);
 b.disabled=!myTurn;b.ariaLabel=sq(k)+' '+p;b.dataset.sq=sq(k);
 b.className=[((j>>3)+(j&7))%2?'dark':'',side(p)===1?'white':'',last.includes(sq(k))?'last':'',selected===k?'pick':'',moves.some(m=>m.f===selected&&m.t===k)?'go':''].join(' ');
 }
 function choose(k){
 const choices=moves.filter(m=>m.f===selected&&m.t===k);
 if(choices.length===1){selected=-1;play(choices[0]);return}
 if(choices.length){
 const r=el('div','Umwandlung ',area);r.className='line';board.replaceWith(r);
 choices.forEach(m=>button(({q:'Dame',r:'Turm',b:'Läufer',n:'Springer'})[m.p],()=>{selected=-1;play(m)},r));button('Abbrechen',draw,r);return;
 }
 selected=side(s.b[k])===s.t&&selected!==k?k:-1;draw();
 }
 el('p',log.slice(-8).map(m=>(m.player===1?m.number+'. ':'')+m.san).join('  '));
 const actions=row();
 button(page===2?'Sender wechseln':'Pause',()=>open(page),actions);
 if(page===2){
 if(log.length)button('Aufnehmen & Replay',()=>{const item=recording();write('films:'+profile,[item,...archive()].slice(0,20));film(item)},actions);
 }else{
 if(status.claim)button('Remis beanspruchen',()=>finish(0,status.claim),actions);
 button('Aufgeben',()=>{if(confirm('Partie aufgeben?'))finish(-game.side,'Aufgabe')},actions);
 }
 if(!myTurn)timer=setTimeout(()=>{
 if(!dialog.open)return;
 const bot=page===2?channels[channel][s.t===1?0:1]:page===3?['rudi','mira','orion'][game.round]:'mira';
 play(page===1&&model.total?imitate(s):botChoice(s,moves,CHESS_BOTS[bot],log,false));
 },page===2?1550:570);
}
})();

// Load after cinema hooks are installed, so timed replays can adjust playback.
;(()=>{
 const script=document.createElement('script');
 script.src='./play-options.js?v=73';
 document.head.append(script);
})();
