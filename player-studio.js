/* Chess Clash Player Studio – additive, isolated enhancement */
(()=>{'use strict';
const KEY='cc_player_studio_v1', $=id=>document.getElementById(id);
let data;try{data=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{data={}}
data={xp:0,arena:'#192b50',accent:'#a3ff61',frame:'standard',title:'',piece:'classic',pieceColor:'#ffffff',pieceDark:'#222d49',...data};
const level=()=>Math.floor(Math.sqrt(Math.max(0,data.xp)/100))+1;
const titles=[['Taktik-König',3],['Blitz-Legende',7],['Brilliant Master',12]];
const frames=[['standard',1],['silver',3],['gold',7],['royal',12]];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}};
const style=document.createElement('style');style.textContent=`
#ccStudioOpen{min-width:0}
#ccStudio{position:fixed;inset:0;z-index:1200;background:#050914d9;display:none;place-items:center;padding:15px}
#ccStudio[aria-hidden="false"]{display:grid}
#ccStudioPanel{width:min(720px,100%);max-height:90vh;overflow:auto;background:#111b34;color:#fff;border:1px solid #53688a;border-radius:20px;padding:20px;box-shadow:0 25px 90px #000a}
#ccStudioPanel button,#ccStudioPanel select,#ccStudioPanel textarea{background:#243655;color:#fff;border:1px solid #7487a5;border-radius:10px;padding:9px}
#ccStudioPanel button:disabled{opacity:.45}#ccStudioPanel h2{margin:0 0 12px}
.ccStudioRow{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:10px 0}
.ccStudioBox{padding:14px;border:1px solid #405578;border-radius:14px;margin:12px 0}
#ccStudioArena{min-height:110px;border-radius:16px;display:grid;place-items:center;font-size:28px;font-weight:900;text-align:center}
#ccStudioPieces{display:flex;justify-content:space-around;font-size:45px;padding:12px}
#ccStudioLevelFx{position:fixed;inset:0;z-index:1300;pointer-events:none;display:none;place-items:center;background:#090e25aa}
#ccStudioLevelFx.show{display:grid;animation:ccStudioFade 2.8s forwards}
#ccStudioLevelFx strong{font-size:clamp(35px,8vw,80px);color:#f9d76d;text-shadow:0 0 35px #f6a82a;animation:ccStudioPop .7s both}
@keyframes ccStudioPop{from{transform:scale(.3) rotate(-8deg);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes ccStudioFade{0%,70%{opacity:1}100%{opacity:0}}
@media(max-width:600px){#ccStudioOpen{bottom:95px;font-size:12px}#ccStudioPanel{padding:12px}}
`;document.head.append(style);
const root=document.createElement('div');root.innerHTML=`
<button id="ccStudioOpen" type="button">♛ Spieler-Studio</button>
<div id="ccStudio" role="dialog" aria-modal="true" aria-hidden="true" aria-label="Chess Clash Spieler-Studio">
<div id="ccStudioPanel"><div class="ccStudioRow" style="justify-content:space-between"><h2>♛ Mein Spieler-Studio</h2><button id="ccStudioClose" type="button">✕ Schließen</button></div>
<div class="ccStudioBox"><b id="ccStudioLevel"></b><div style="background:#283954;border-radius:12px;height:12px;overflow:hidden;margin:10px 0"><div id="ccStudioBar" style="height:100%;background:#a3ff61"></div></div><small id="ccStudioProgress"></small><p>XP und Belohnungen werden auf diesem Gerät gespeichert. Levelaufstiege erscheinen automatisch, wenn XP vergeben werden.</p><button id="ccStudioAward" type="button">+50 XP für Training verbuchen</button></div>
<div class="ccStudioBox"><h3>🏆 Titel & Profilrahmen</h3><div class="ccStudioRow"><label>Titel <select id="ccStudioTitle"></select></label><label>Rahmen <select id="ccStudioFrame"></select></label></div><div id="ccStudioCard" style="padding:18px;border:4px solid #a3ff61;border-radius:18px;text-align:center">♛ CHESS CLASH <div id="ccStudioCardName"></div></div></div>
<div class="ccStudioBox"><h3>🏟 Persönliche Schach-Arena</h3><div id="ccStudioArena">♔ MEINE ARENA ♚</div><div class="ccStudioRow"><label>Hintergrund <input id="ccStudioArenaColor" type="color"></label><label>Akzent <input id="ccStudioAccent" type="color"></label></div></div>
<div class="ccStudioBox"><h3>♟ Figuren-Editor</h3><div id="ccStudioPieces">♔ ♕ ♖ ♗ ♘ ♙</div><div class="ccStudioRow"><label>Stil <select id="ccStudioPiece"><option value="classic">Klassisch</option><option value="rounded">Weich</option><option value="glow">Neon</option><option value="shadow">3D-Schatten</option></select></label><label>Figurenfarbe <input type="color" id="ccStudioPieceColor"></label><label>Dunkle Figuren <input type="color" id="ccStudioPieceDark"></label></div><button id="ccStudioApplyPieces" type="button">Figurendesign auf dem Brett verwenden</button><p><small>Die Gestaltung verändert nur die Darstellung, nicht die Schachregeln.</small></p></div>
<div class="ccStudioBox"><h3>🧠 Spielstil-Analyse (Beta)</h3><p>Füge eine PGN-Partie ein. Die Analyse nutzt Zugmerkmale als Heuristik und ist keine trainierte KI-Engine.</p><textarea id="ccStudioPgn" rows="4" style="width:100%" placeholder="1. e4 e5 2. Nf3 Nc6 3. Bc4 ..."></textarea><div class="ccStudioRow"><button id="ccStudioAnalyze" type="button">Spielstil einschätzen</button><b id="ccStudioResult" role="status"></b></div></div>
</div></div><div id="ccStudioLevelFx"><strong>✨ LEVEL UP! ✨</strong></div>`;
document.body.append(...root.childNodes);
const open=()=>{$('ccStudio').setAttribute('aria-hidden','false');render()};
const close=()=>$('ccStudio').setAttribute('aria-hidden','true');
$('ccStudioOpen').onclick=open;$('ccStudioClose').onclick=close;
$('ccStudio').addEventListener('click',e=>{if(e.target===$('ccStudio'))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
function render(){
 const l=level(),base=100*(l-1)**2,next=100*l*l;
 $('ccStudioLevel').textContent='Level '+l+' · '+data.xp+' XP';
 $('ccStudioBar').style.width=((data.xp-base)/(next-base)*100)+'%';
 $('ccStudioProgress').textContent=(next-data.xp)+' XP bis Level '+(l+1);
 $('ccStudioTitle').innerHTML='<option value="">Ohne Titel</option>'+titles.map(([name,need])=>'<option value="'+name+'" '+(l<need?'disabled':'')+'>'+name+' (Level '+need+')</option>').join('');
 $('ccStudioFrame').innerHTML=frames.map(([name,need])=>'<option value="'+name+'" '+(l<need?'disabled':'')+'>'+name+' (Level '+need+')</option>').join('');
 if(!titles.some(([n,need])=>n===data.title&&l>=need))data.title='';
 if(!frames.some(([n,need])=>n===data.frame&&l>=need))data.frame='standard';
 $('ccStudioTitle').value=data.title;$('ccStudioFrame').value=data.frame;
 $('ccStudioArenaColor').value=data.arena;$('ccStudioAccent').value=data.accent;
 $('ccStudioPiece').value=data.piece;$('ccStudioPieceColor').value=data.pieceColor;$('ccStudioPieceDark').value=data.pieceDark;
 $('ccStudioArena').style.background='radial-gradient(circle at 30% 20%,'+data.accent+'55,transparent 65%),'+data.arena;
 $('ccStudioArena').style.border='3px solid '+data.accent;
 const colors={standard:data.accent,silver:'#c5d5e6',gold:'#ffd36d',royal:'#b77aff'};
 $('ccStudioCard').style.borderColor=colors[data.frame]||data.accent;
 $('ccStudioCardName').textContent=(data.title||'Spieler')+' · Level '+l;
 const p=$('ccStudioPieces');p.style.color=data.pieceColor;
 p.style.textShadow=data.piece==='glow'?'0 0 16px '+data.accent:data.piece==='shadow'?'3px 4px 2px #000': 'none';
 p.style.filter=data.piece==='rounded'?'drop-shadow(0 2px 3px #fff8)':'none';
}
function addXP(n){const before=level();data.xp+=n;save();render();if(level()>before){const fx=$('ccStudioLevelFx');fx.classList.remove('show');void fx.offsetWidth;fx.classList.add('show');setTimeout(()=>fx.classList.remove('show'),2800)}}
$('ccStudioAward').onclick=()=>addXP(50);
for(const [id,key] of [['ccStudioTitle','title'],['ccStudioFrame','frame'],['ccStudioArenaColor','arena'],['ccStudioAccent','accent'],['ccStudioPiece','piece'],['ccStudioPieceColor','pieceColor'],['ccStudioPieceDark','pieceDark']])$(id).onchange=e=>{data[key]=e.target.value;save();render()};
function applyPieces(){
 const st=document.getElementById('ccStudioBoardStyles')||document.createElement('style');st.id='ccStudioBoardStyles';
 st.textContent='.board .piece, #board .piece, .square .piece {filter:drop-shadow(0 2px 2px #0009) '+(data.piece==='glow'?'drop-shadow(0 0 7px '+data.accent+')':'')+' !important}';
 document.head.append(st);save();
}
$('ccStudioApplyPieces').onclick=applyPieces;
$('ccStudioAnalyze').onclick=()=>{
 const raw=$('ccStudioPgn').value.replace(/\{[^}]*\}|\([^)]*\)|\[[^\]]*\]|\d+\.(\.\.)?|1-0|0-1|1\/2-1\/2/g,' ');
 const moves=raw.match(/(?:O-O-O|O-O|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?|[a-h]x?[a-h]?[1-8](?:=[QRBN])?[+#]?)/g)||[];
 if(moves.length<8){$('ccStudioResult').textContent='Mindestens 8 gültige Züge benötigt.';return}
 const attacks=moves.filter(m=>m.includes('x')||/[+#]/.test(m)).length/moves.length;
 const tactics=moves.filter(m=>m.includes('+')||m.includes('#')||m.includes('=')).length/moves.length;
 const castles=moves.filter(m=>m.startsWith('O-O')).length;
 const style=tactics>.13?'taktisch':attacks>.28?'aggressiv':castles&&attacks<.18?'defensiv':'strategisch';
 $('ccStudioResult').textContent='Einschätzung: '+style+' ('+moves.length+' erkannte Halbzüge)';
};
window.ChessClashStudio={addXP,open,getLevel:level,applyPieces};
render();
})();
;(()=>{const b=document.getElementById("ccStudioOpen"),grid=document.querySelector('#menuHome .cc-quick-actions');if(!b)return;if(!grid){b.hidden=true;return;}b.classList.add('cc-quick-action','cc-extra-home-tile');const icon=document.createElement('span');icon.setAttribute('aria-hidden','true');icon.textContent="♛";const title=document.createElement('strong');title.textContent="Spieler-Studio";const sub=document.createElement('small');sub.textContent="Profil & Spielstil";b.replaceChildren(icon,title,sub);grid.insertBefore(b,grid.querySelector('.cc-extra-home-tile'));})();
