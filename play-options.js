/* Chess Clash – optional 1v1 controls and postgame tools */
;(()=>{
'use strict';
if($('ccOptions73'))return;
const KEY='cc-play-options-73';
const read=(key,d)=>{try{return JSON.parse(localStorage.getItem(key))??d}catch{return d}};
const write=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v));return true}catch{return false}};
const options={focus:false,offset:0,color:30,tone:0,buzz:0,attack:0,trade:0,speech:false,heat:false,delay:0,limit:5,tempo:0,repeat:true,...read(KEY,{})};
const make=(tag,label='',cls='')=>{const x=document.createElement(tag);x.textContent=label;x.className=cls;return x};
function button(label,fn){const b=make('button',label,'btn');b.type='button';b.onclick=fn;return b}
const css=make('style',`
#ccOptions73,.cc73card{background:#152949;color:#f0f7ff;border:1px solid #597aa1;border-radius:14px;padding:13px;margin:10px 0;grid-column:1/-1;min-width:0}
#ccOptions73 summary,.cc73card summary{cursor:pointer;font-weight:800;color:#ffdd85}
#ccOptions73 details{margin:12px 0;border-top:1px solid #456080;padding-top:10px}
#ccOptions73 details summary{margin:0 0 7px;color:#8deecc}
#ccOptions73 label,.cc73row{display:flex;flex-flow:row wrap;align-items:center;gap:8px;justify-content:space-between;margin:9px 0}
#ccOptions73 :is(input,select){max-width:100%;margin:0}
#ccOptions73 select{width:auto;color:white;background:#203d62;padding:6px;border-radius:7px}
#ccOptions73 input[type=checkbox]{width:21px;height:21px;accent-color:#58d4ae}
#ccOptions73 input[type=range]{width:100%;accent-color:#5ce4c2}
#ccOptions73 small,.cc73card p{color:#c3d7ee;line-height:1.45}
.cc73focus :is(#matchBotPortrait,#chessSeries,#chessMatchChat,#gameMoveFeed,#onlineGameStatus,#ccDuoTeams,#ccBriefText){display:none!important}
.cc73focus #turn{font-size:0!important}
.cc73focus #turn:after{content:attr(data-side);font-size:16px}
#board .cc73aim{outline:4px solid #62ffdd!important;outline-offset:-4px}
#cc73bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;margin:6px auto;grid-column:1/-1}
#cc73bar [hidden]{display:none!important}
#cc73bar .btn,.cc73card .btn{font-size:14px;padding:8px 11px;min-height:36px;height:auto;white-space:normal}
#cc73bar [aria-pressed=true],.cc73card [aria-pressed=true]{background:#86edcf;color:#132743}
#cc73bar span{max-width:100%;color:#e1f4ff;font-size:14px}
#analysisBoard .cc73grade{position:absolute;z-index:8;inset:auto 3% 3% auto;border:1px solid #fff;border-radius:50%;width:43%;aspect-ratio:1;display:grid;place-items:center;pointer-events:none;color:#fff;font:bold clamp(11px,2.4vw,20px)/1 system-ui}
#analysisBoard .cc73pick{outline:4px solid #59dfec;outline-offset:-4px}
#cc73drill{width:min(100%,410px);margin:12px auto;display:grid;grid-template:repeat(8,1fr)/repeat(8,1fr);aspect-ratio:1;container-type:inline-size}
#cc73drill button{position:relative;display:grid;place-items:center;border:none;padding:0;min-width:0;min-height:0;border-radius:0;font:10cqw/1 serif;background:#ece9d2;color:#132338;cursor:pointer}
#cc73drill .dark{background:#61839a}
#cc73drill .white{color:white;-webkit-text-stroke:1px #132338;text-shadow:0 2px 2px #14223b}
#cc73drill .chosen{background:#ffcb54}
#cc73drill .target:after{content:'';position:absolute;inset:30%;border-radius:50%;background:#12515d88;outline:2px solid #95ffe2}
`);
document.head.append(css);
const panel=make('details');panel.id='ccOptions73';
panel.append(make('summary','🎛 Spielkomfort · Bots · Training · Live-TV'));
$('ccSettingsForm').prepend(panel);
let section;
const fields={};
const alertLine=make('small');
function group(name,note){
 section=make('details');section.append(make('summary',name),make('small',note));panel.append(section);
}
function save(){alertLine.textContent=write(KEY,options)?'Auf diesem Gerät gespeichert.':'Kein Speicherplatz. Änderungen gelten nur bis zum Neuladen.'}
function field(key,title,choices){
 const label=make('label',title),input=make(Array.isArray(choices)?'select':'input');fields[key]=input;
 if(Array.isArray(choices)){
 for(const [v,t] of choices)input.add(new Option(t,v));input.value=String(options[key]);
 }else if(choices==='range'){
 input.type='range';input.min=-2;input.max=2;input.step=1;input.value=options[key];
 const out=make('output');label.append(out);
 input.oninput=()=>out.textContent=(key==='attack'?['sehr defensiv','defensiv','neutral','offensiv','sehr offensiv']:['viel abtauschen','eher abtauschen','neutral','eher komplex','sehr komplex'])[+input.value+2];input.oninput();
 }else{input.type='checkbox';input.checked=options[key]}
 input.onchange=()=>{options[key]=input.type==='checkbox'?input.checked:+input.value;save();syncUI();if(key==='heat')paintGrades();if(key==='tempo')setTempo()};
 label.append(input);section.append(label);
}
const seconds=[0,3,5,10,15,20,30,45,60].map(n=>[n,n?n+' s':'Aus']);
group('Brett & Eingabe','Für das Hauptbrett. Das Mikrofon startet nur auf Knopfdruck. Je nach Browser kann der Sprachanbieter Audio online verarbeiten.');
field('focus','Fokusmodus · Namen, Elo und Chat ausblenden');
field('offset','Figur über dem Finger',[[0,'Aus'],[.5,'½ Feld'],[1,'1 Feld']]);
field('speech','Deutsche Sprachzüge mit Bestätigung');
group('Zeitnot','Die Signale gelten für deine Uhr, zu zweit für beide Seiten. Töne beachten den Spielsound. Vibration erfordert Geräteunterstützung.');
field('color','Rote Uhr',seconds);field('tone','Warnton',seconds);field('buzz','Vibration',seconds);
section.append(button('Signale testen',()=>{warn(true,true);alertLine.textContent=typeof navigator.vibrate==='function'?'Test ausgelöst.':'Dieser Browser unterstützt keine Vibration.'}));
group('Bot-Persönlichkeit','Beide Regler beeinflussen die Zugwahl im klassischen Botspiel. Die Mitte behält das bisherige Verhalten bei. Die tatsächliche Spielstärke kann sich ändern.');
field('attack','Defensiv ↔ offensiv','range');field('trade','Abtausch ↔ komplexe Stellung','range');
group('Training & Analyse','Unter Training findest du dein Fehlergedächtnis. Neue Aufgaben stammen aus abgeschlossenen, analysierten Profilpartien.');
field('repeat','Eigene Fehler nach 1, 3 und 7 Tagen üben');
field('heat','Zielfelder nach Spielende bewerten');
group('Replay','Fehlen Denkzeiten, läuft der betroffene Zug im normalen Tempo.');
field('tempo','Echte Bedenkzeit',[[0,'Festes Tempo'],[1,'1×'],[5,'5×'],[10,'10×']]);
field('limit','Maximale Pause',[[3,'3 s'],[5,'5 s'],[10,'10 s'],[0,'Unbegrenzt']]);
group('Live-Schach-TV','Als Gastgeber vor dem Öffnen des Raums wählen. Während der Übertragung muss der Raum bis zum letzten verzögerten Zug offen bleiben.');
field('delay','Zuschauerverzögerung',[[0,'Live'],[30,'30 s'],[60,'60 s'],[90,'90 s'],[120,'120 s']]);
panel.append(alertLine);
const bar=make('div');bar.id='cc73bar';
const focusBtn=button('Fokus',()=>{options.focus=!options.focus;fields.focus.checked=options.focus;save();syncUI()});
const mic=button('🎙 Zug ansagen',listen),message=make('span');message.setAttribute('role','status');
const submit=button('Zug spielen',commitSpeech),cancel=button('Abbrechen',stopSpeech);
bar.append(focusBtn,mic,message,submit,cancel);$('matchActions').before(bar);
let listening=null,proposed=null;
const visible=()=>$('start').classList.contains('hidden')&&$('board').getClientRects().length>0&&!document.body.classList.contains('review-open')&&!matchRecorded&&!claimed;
function syncUI(){
 const active=visible(),focus=active&&options.focus;
 if(typeof delayInfo!=='undefined'&&(!onlineHost||session!==onlineSession))delayInfo.textContent='';
 document.body.classList.toggle('cc73focus',focus);
 $('turn').dataset.side=gameTurnColor()===1?'⚪ Weiß ist dran':'⚫ Schwarz ist dran';
 focusBtn.setAttribute('aria-pressed',String(focus));focusBtn.textContent=focus?'Fokus beenden':'Fokus';
 bar.style.display=active?'flex':'none';
 mic.hidden=!options.speech;submit.hidden=!proposed;cancel.hidden=!proposed&&!listening;
 if(!active||!options.speech||proposed&&proposed.state!==history.at(-1))stopSpeech();
}
const oldRender=render;
render=function(...args){const result=oldRender.apply(this,args);syncUI();return result};
new MutationObserver(syncUI).observe($('start'),{attributes:true,attributeFilter:['class']});
function warn(audio,vibrate){
 if(audio){const ctx=getMoveAudioContext();if(ctx){
 const osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
 osc.frequency.value=740;gain.gain.setValueAtTime(.09,now);gain.gain.exponentialRampToValueAtTime(.001,now+.22);
 osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(now+.23);
 }}
 if(vibrate)try{navigator.vibrate?.([90,45,90])}catch{}
}
const clocks=renderClocks;
let baseline,last={};
renderClocks=function(){
 clocks();
 if(baseline!==history[0]){baseline=history[0];last={1:timeLimit*1000,'-1':timeLimit*1000}}
 for(const c of [1,-1]){
 const ms=remaining[c],prev=last[c];last[c]=ms;
 const box=$(c===1?'whiteClockBox':'blackClockBox');
 box.classList.toggle('danger',!!timeLimit&&!!options.color&&ms<=options.color*1000);
 if(!timeLimit||ms<=0||!box.classList.contains('active')||mode!=='hotseat'&&c!==humanColor||!visible())continue;
 const crossed=n=>n>0&&prev>n*1000&&ms<=n*1000;
 if(crossed(options.tone)||crossed(options.buzz))warn(crossed(options.tone),crossed(options.buzz));
 }
};
// The ghost and drop hit test use the very same touch coordinates.
let aim;
function clearAim(){aim?.classList.remove('cc73aim');aim=null}
function touchY(e){
 const r=heldBoard.getBoundingClientRect(),h=r.height/8;
 if(e.clientY<r.top||e.clientY>r.bottom)return e.clientY;
 const lift=Math.min(options.offset*h,Math.max(0,e.clientY-r.top-h/2),Math.max(0,r.bottom-e.clientY));
 return e.clientY-lift;
}
const adjusting=e=>e.pointerType==='touch'&&options.offset&&heldPiece?.id===e.pointerId&&heldPiece.ghost;
document.addEventListener('pointermove',e=>{
 clearAim();if(!adjusting(e))return;
 const y=touchY(e);heldPiece.ghost.style.top=y+'px';
 aim=document.elementFromPoint(e.clientX,y)?.closest('[data-board-square]');
 if(aim&&heldBoard.contains(aim))aim.classList.add('cc73aim');
});
document.removeEventListener('pointerup',finishHeldPiece);
document.addEventListener('pointerup',e=>{
 clearAim();
 if(!adjusting(e))return finishHeldPiece(e);
 finishHeldPiece({pointerId:e.pointerId,clientX:e.clientX,clientY:touchY(e),preventDefault:()=>e.preventDefault()});
});
document.addEventListener('pointercancel',clearAim);
heldBoard.addEventListener('lostpointercapture',clearAim);
function voiceAllowed(){
 const s=history.at(-1);
 return visible()&&options.speech&&ccReviewStandard(s)&&!s.chaos&&!preview&&!pending&&!heldPiece&&!isBotTurn(s)&&feedPly===null&&
 (mode!=='online'||isOnlineTurn()&&!onlineAwaitingMove)&&!statusOf(history).over;
}
function spokenMove(s,text){
 const words={'eins':'1','ein':'1','zwei':'2','zwo':'2','drei':'3','vier':'4','fünf':'5','sechs':'6','sieben':'7','acht':'8','anton':'a','berta':'b','cäsar':'c','dora':'d','emil':'e','friedrich':'f','gustav':'g','heinrich':'h','be':'b','ce':'c','de':'d','ef':'f','ge':'g','ha':'h','dame':'q','springer':'n','läufer':'b','turm':'r'};
 const raw=text.toLowerCase().replace(/[^a-zäöüß1-8]+/g,' ').trim();
 const code=raw.replace(/[a-zäöüß]+/g,w=>words[w]??(['von','nach','auf','zu','bis','in','umwandeln','zur'].includes(w)?'':w)).replaceAll(' ','');
 const moves=legal(s);
 if(/^(kurze|lange) rochade$/.test(raw))return moves.find(m=>m.flag==='castle'&&(m.t>m.f)===raw.startsWith('kurze'));
 if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(code))return null;
 return moves.find(m=>uci(m)===code||uci(m)===code+'q');
}
function stopSpeech(msg=''){
 const old=listening;listening=null;proposed=null;
 try{old?.abort()}catch{}
 message.textContent=msg;submit.hidden=cancel.hidden=true;mic.disabled=false;
}
function listen(){
 stopSpeech();
 const API=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!API)return stopSpeech('Keine Spracherkennung in diesem Browser. Bitte Chrome oder Edge ausprobieren.');
 if(!voiceAllowed())return stopSpeech('Nur am eigenen Zug im klassischen Spiel verfügbar.');
 const s=history.at(-1);
 try{
 const rec=listening=new API();rec.lang='de-DE';rec.interimResults=false;rec.maxAlternatives=4;
 message.textContent='Sprich zum Beispiel „E zwei nach E vier“.';
 cancel.hidden=false;mic.disabled=true;
 rec.onerror=e=>{if(listening===rec)stopSpeech(e.error==='not-allowed'?'Mikrofonfreigabe fehlt.':'Kein Zug erkannt. Mikrofon und Verbindung prüfen.')};
 rec.onend=()=>{if(listening===rec)stopSpeech('Bitte erneut versuchen.')};
 rec.onresult=e=>{
 if(listening!==rec)return;
 if(history.at(-1)!==s||!voiceAllowed())return stopSpeech('Stellung geändert. Bitte erneut ansagen.');
 const move=Array.from(e.results[0],x=>spokenMove(s,x.transcript)).find(Boolean);
 if(!move)return stopSpeech('Kein legaler Zug erkannt. Bitte Start- und Zielfeld nennen.');
 listening=null;proposed={move,state:s};submit.hidden=false;
 message.textContent=sq(move.f)+' → '+sq(move.t)+' · '+notation(s,move)+'?';
 };
 rec.start();
 }catch{stopSpeech('Spracherkennung konnte nicht starten.')}
}
function commitSpeech(){
 const p=proposed;stopSpeech();syncClock();
 if(!p||p.state!==history.at(-1)||!voiceAllowed())return stopSpeech('Zug nicht mehr möglich.');
 const m=legal(p.state).find(x=>uci(x)===uci(p.move));
 if(m){selected=-1;chooseMove(m)}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSpeech()});
// Keep the ordinary bot's candidate as a baseline and preserve forced mates.
const chooseBot=botChoice;
function character(s,moves,base,attack,trade){
 if(!base||moves.length<2||(!attack&&!trade))return base;
 const scores=moves.map(m=>{
 const next=apply(s,m),value=minimax(next,1,-Infinity,Infinity)*s.t;
 const advance=((m.f>>4)-(m.t>>4))*s.t;
 const king=next.b.indexOf(s.t===1?'k':'K');
 const pressure=Math.max(0,5-Math.abs((m.t&7)-(king&7))-Math.abs((m.t>>4)-(king>>4)));
 const replies=legal(next);
 const danger=replies.reduce((max,r)=>isCapture(next,r)?Math.max(max,values[next.b[r.t].toLowerCase()]||100):max,0);
 const aggressive=(check(next)?17:0)+pressure*4+advance*6+Math.min(12,danger/50)-(m.flag==='castle'?14:0);
 const simplify=(isCapture(s,m)?21:0)+(replies.some(r=>r.t===m.t)?6:0);
 return {m,value,score:value+attack*aggressive-trade*simplify+(uci(m)===uci(base)?10:0)};
 });
 const ref=scores.find(x=>uci(x.m)===uci(base));
 if(!ref||Math.abs(ref.value)>90000)return base;
 return scores.filter(x=>x.value>=ref.value-50).sort((a,b)=>b.score-a.score)[0].m;
}
botChoice=function(s,moves=legal(s),...rest){
 const base=chooseBot(s,moves,...rest);
 if(mode!=='bot'||s!==history.at(-1)||!ccReviewStandard(s)||s.chaos||endgameSession)return base;
 return character(s,moves,base,options.attack,options.trade);
};
// Timed replays use the think time of the move about to happen.
const speed=$('ccCinemaSpeed');
for(const n of [1,5,10])speed.add(new Option('Originalzeit ×'+n,1200+n));
function setTempo(){speed.value=String(options.tempo?1200+options.tempo:1200)}
if(options.tempo)setTempo();
function waitForMove(data,n,rate,cap){
 const ms=data?.moves?.[n]?.thinkMs;
 if(!Number.isFinite(ms)||ms<0)return 1200;
 return Math.max(100,Math.min(ms/rate,cap?cap*1000:Infinity));
}
function retime(){
 const rate=Number(speed.value)-1200;
 if(![1,5,10].includes(rate)||ccCinemaTimer===null||!ccCinemaItem)return;
 clearTimeout(ccCinemaTimer);
 ccCinemaTimer=setTimeout(ccCinemaTick,waitForMove(ccCinemaItem.cinema,ccCinemaPly,rate,options.limit));
}
const cinemaTick=ccCinemaTick;
ccCinemaTick=function(){cinemaTick();retime()};
$('ccCinemaPlay').addEventListener('click',retime);
// Freeze each frame at the host. A delayed guest never receives a live board.
const send=sendRoomMessage,receive=ccSpectatorReceive;
let session=-1,delay=0;
const streams=new WeakMap();
const delayInfo=make('span');$('onlineGameBar').append(delayInfo);
sendRoomMessage=function(conn,msg){
 if(msg?.type!=='spectate'||!onlineHost||!conn?.open)return send(conn,msg);
 if(session!==onlineSession){session=onlineSession;delay=options.delay;delayInfo.textContent=delay?' · TV mit '+delay+' s Verzögerung · Raum bis zum Ende der Übertragung offen lassen':''}
 if(!delay)return send(conn,msg);
 let stream=streams.get(conn);
 if(!stream){
 stream={session};streams.set(conn,stream);
 send(conn,{type:'spectate',state:'lobby',room:msg.room,variant:msg.variant,seats:[],delay,waiting:true});
 }
 const snapshot=JSON.parse(JSON.stringify({...msg,delay}));
 setTimeout(()=>{
 if(conn.open&&onlineHost&&onlineSession===stream.session)send(conn,snapshot);
 },delay*1000);
 return true;
};
ccSpectatorReceive=function(msg){
 receive(msg);
 if(msg.delay&&ccSpectatorMode){
 $('ccSpectatorStatus').textContent=(msg.waiting?'Übertragung startet in '+msg.delay+' s.':$('ccSpectatorStatus').textContent.replace('Live verbunden','Verbunden')+' · '+msg.delay+' s Zeitversatz');
 if(!msg.waiting)$('ccSpectatorTurn').textContent=$('ccSpectatorTurn').textContent.replace('🔴 LIVE','⏱ TV');
 if(msg.waiting)$('ccSpectatorTurn').textContent='Warte auf das erste verzögerte Bild …';
 }
};
// Evaluate from the perspective of the player to move, only after the game.
const gradeBtn=button('Zielfelder',()=>{options.heat=!options.heat;fields.heat.checked=options.heat;save();paintGrades()});
$('ccReviewFreeBtn').after(gradeBtn);
const legend=make('small');gradeBtn.after(legend);
const reviewed=$('analysisBoard');
function gradesFor(state,from){
 const list=legal(state).map(m=>({m,score:state.t*minimax(apply(state,m),1,-Infinity,Infinity)}));
 const top=Math.max(...list.map(x=>x.score)),targets=new Map();
 for(const {m,score} of list){
 if(m.f!==from)continue;
 const loss=top-score,old=targets.get(m.t);
 if(!old||loss<old.loss)targets.set(m.t,{loss,m});
 }
 return targets;
}
function paintGrades(){
 gradeBtn.setAttribute('aria-pressed',String(options.heat));
 gradeBtn.textContent='Zielfelder '+(options.heat?'an':'aus');
 reviewed.querySelectorAll('.cc73grade').forEach(node=>node.remove());
 legend.textContent='';
 if(!options.heat||analysisRunning||analysisRetry||!analysisFinished())return;
 const state=ccFreeReview?.states.at(-1)||ccVariation?.states[ccVariation.step]||history[analysisPly];
 if(!ccReviewStandard(state)||state.chaos)return;
 const from=ccFreeReview?.selected??Number(reviewed.querySelector('.cc-review-move-hints')?.dataset.from);
 legend.textContent='Figur am Zug wählen · ✓ gut · ~ ungenau · ! riskant · lokale Suche, 2 Halbzüge';
 if(!on(from)||side(state.b[from])!==state.t)return;
 for(const [to,{loss,m}] of gradesFor(state,from)){
 const cell=reviewed.querySelector('[data-review-square="'+to+'"]');if(!cell)continue;
 const mark=make('span',loss<=40?'✓':loss<=120?'~':'!','cc73grade');
 mark.style.background=loss<=40?'#087146':loss<=120?'#995800':'#b51c40';
 mark.setAttribute('aria-label',notation(state,m)+' · '+(loss<=40?'gut':loss<=120?'ungenau':'riskant'));
 cell.append(mark);
 }
}
const drawReview=reviewBoard;
reviewBoard=function(...args){drawReview(...args);paintGrades()};
reviewed.addEventListener('click',()=>{if(!ccFreeReview)paintGrades()});
gradeBtn.setAttribute('aria-pressed',String(options.heat));
// Store only completed profile games. Daily intervals are local calendar days.
const deckKey=id=>'cc73-lessons:'+id;
const deletePlayer=ccConfirmDeleteProfile;
ccConfirmDeleteProfile=async function(...args){
 const id=ccDeleteTargetId;
 const result=await deletePlayer(...args);
 if(id&&!getProfiles().some(p=>p.id===id)){
  try{localStorage.removeItem(deckKey(id))}catch{}
  lesson.replaceChildren();
 }
 return result;
};
function nextDay(days,now=new Date()){
 const d=new Date(now);d.setDate(d.getDate()+days);d.setHours(0,0,0,0);return d.getTime();
}
function schedule(item,ok){
 item.stage=ok?item.stage+1:0;
 item.due=item.stage>=3?null:nextDay([1,3,7][item.stage]);
}
function collect(){
 if(!options.repeat||!analysisFinished()||!ccLastSavedMatchId||!ccReviewStandard(history[0])||history[0].chaos||analysisData.length!==records.length||!analysisData.every(Boolean))return;
 const game=getProfileMatches().find(x=>x.id===ccLastSavedMatchId);
 if(!game||game.multiPlayer)return;
 for(const color of [1,-1]){
 const id=color===1?game.whiteId:game.blackId;if(!id)continue;
 const deck=read(deckKey(id),[]);
 const mistakes=analysisData.map((r,i)=>({r,i})).filter(({r,i})=>records[i].player===color&&r.bestUci&&r.bestUci!==records[i].uci&&['inaccuracy','mistake','miss','blunder'].includes(r.category)).sort((a,b)=>b.r.loss-a.r.loss).slice(0,5);
 for(const {r,i} of mistakes){
 const key=game.id+'/'+i;
 if(deck.some(x=>x.key===key)||!legal(history[i]).some(m=>uci(m)===r.bestUci))continue;
 deck.push({key,fen:ccSfFen(history[i]),best:r.bestUci,played:records[i].san,stage:0,due:nextDay(1)});
 }
 if(deck.length&&!write(deckKey(id),deck.slice(-200)))$('analysisProgress').textContent+=' · Fehlertraining konnte nicht gespeichert werden.';
 }
}
const completed=ccSaveCompletedAccuracy;
ccSaveCompletedAccuracy=function(){completed();collect()};
const training=make('details','','cc73card'),summary=make('summary','🧠 Fehlergedächtnis'),lesson=make('div');
training.append(summary,lesson);$('ccErrorDetails').before(training);
function showDeck(){
 lesson.replaceChildren();
 const id=$('profileSelect').value;
 if(!id||!options.repeat){lesson.append(make('p',!id?'Wähle ein Spielerprofil.':'In Einstellungen → Spielkomfort kannst du die Wiederholungen aktivieren.'));return}
 const deck=read(deckKey(id),[]),pending=deck.filter(x=>x.due!==null).sort((a,b)=>a.due-b.due),due=pending.filter(x=>x.due<=Date.now());
 lesson.append(make('p',profileName(id)+' · '+due.length+' fällig · '+(deck.length-pending.length)+' gemeistert'));
 if(!pending.length){lesson.append(make('p','Analysiere eine abgeschlossene klassische Profilpartie. Die fünf größten Fehler pro Seite werden zum Üben gespeichert.'));return}
 if(!due.length)lesson.append(make('p','Nächste Wiederholung am '+new Date(pending[0].due).toLocaleDateString('de-DE')+'. Freies Üben ändert deinen Zeitplan nicht.'));
 let i=0;
 const queue=(due.length?due:pending).slice(0,5);
 const area=make('div');lesson.append(area);
 function task(){
 area.replaceChildren();
 const item=queue[i];if(!item){showDeck();return}
 const state=parseFen(item.fen),moves=legal(state),best=moves.find(m=>uci(m)===item.best);
 if(!best){area.append(make('p','Aufgabe nicht verfügbar.'));return}
 const board=make('div'),choices=make('div','','cc73row'),hint=make('p');
 board.id='cc73drill';
 area.append(make('p',(i+1)+' / '+queue.length+' · '+(state.t===1?'Weiß':'Schwarz')+' zieht. Finde die Empfehlung deiner Analyse.'),board,choices,hint);
 let selected=-1,done=false;
 function answer(move){
 if(done||$('profileSelect').value!==id)return;
 done=true;choices.replaceChildren();
 const ok=move&&uci(move)===item.best;
 if(due.length){schedule(item,ok)}
 const saved=!due.length||write(deckKey(id),deck);
 hint.textContent=(ok?'Richtig! ':move?'Dein Versuch war '+notation(state,move)+'. ':'')+'Empfehlung: '+notation(state,best)+' · Damals gespielt: '+item.played+
 (!saved?' · Speichern fehlgeschlagen':!due.length?' · Freie Übung':item.due===null?' · Gemeistert!':' · Wieder am '+new Date(item.due).toLocaleDateString('de-DE'));
 draw(apply(state,best));
 choices.append(button(i+1===queue.length?'Zur Übersicht':'Weiter',()=>{i++;task()}));
 }
 function pick(k){
 if(done)return;
 const allowed=moves.filter(m=>m.f===selected&&m.t===k);
 if(allowed.length===1)return answer(allowed[0]);
 if(allowed.length){choices.replaceChildren();for(const m of allowed)choices.append(button(notation(state,m),()=>answer(m)));return}
 selected=side(state.b[k])===state.t&&selected!==k?k:-1;draw(state);
 }
 function draw(s){
 board.replaceChildren();
 if(!done)choices.replaceChildren(button('Lösung zeigen',()=>answer(null)));
 for(let j=0;j<64;j++){
 const pos=state.t===1?j:63-j,k=(pos>>3)*16+(pos&7),p=s.b[k];
 const cell=button(glyph[p],()=>pick(k));cell.disabled=done;
 cell.setAttribute('aria-label',sq(k)+' '+p);
 cell.className=[((pos>>3)+(pos&7))%2?'dark':'',side(p)===1?'white':'',(done?k===best.f||k===best.t:selected===k)?'chosen':'',!done&&moves.some(m=>m.f===selected&&m.t===k)?'target':''].join(' ');
 board.append(cell);
 }
 }
 draw(state);
 }
 area.append(button(due.length?'Fällige Aufgaben starten':'Jetzt frei üben',task));
}
training.addEventListener('toggle',()=>{if(training.open)showDeck()});
$('profileSelect').addEventListener('change',()=>{if(training.open)showDeck()});
new MutationObserver(()=>{if(!$('menuPractice').hidden&&training.open)showDeck()}).observe($('menuPractice'),{attributes:true,attributeFilter:['hidden']});
syncUI();
})();
