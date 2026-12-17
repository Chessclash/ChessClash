/* Chess Clash – opening traps and chess quiz. No external service required. */
(function(){
'use strict';
const $t=id=>document.getElementById(id);
const mk=(tag,text,klass)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(klass)n.className=klass;return n;};
const traps=[
 {id:'fools-mate',kind:'attack',title:'Narrenmatt',level:'Leicht',setup:'f2f3 e7e5 g2g4',line:'d8h4',mate:true,goal:'Weiß hat die Diagonale zum eigenen König geöffnet. Finde das Schachmatt in einem Zug.',hint:'Die schwarze Dame kann über die Diagonale d8–h4 zum König vordringen.',lesson:'Frühe Züge der f- und g-Bauern können die Diagonale zum eigenen König völlig öffnen. Prüfe immer, ob du dadurch einen direkten Mattangriff zulässt.'},
 {id:'scholars-mate',kind:'attack',title:'Schäfermatt',level:'Leicht',setup:'e2e4 e7e5 d1h5 b8c6 f1c4 g8f6',line:'h5f7',mate:true,goal:'Dame und Läufer greifen gemeinsam das schwache Feld f7 an. Setze matt!',hint:'Der Läufer auf c4 schützt den Zielbauern f7.',lesson:'Vor der Entwicklung ist f7 nur vom schwarzen König gedeckt. Der König darf die geschützte weiße Dame nicht schlagen.'},
 {id:'scholars-defense',kind:'defend',title:'Schäfermatt abwehren',level:'Leicht',setup:'e2e4 e7e5 d1h5 b8c6 f1c4',line:'g7g6',alternatives:['d8e7','d8f6','g8h6'],goal:'Schwarz am Zug. Weiß droht Dxf7 matt. Verhindere den direkten Mattzug.',hint:'Du kannst die Dame angreifen oder f7 zusätzlich decken. Achte darauf, dass f7 nicht mehr schutzlos ist.',lesson:'g6 unterbricht die Diagonale und greift die Dame an; De7, Df6 oder Sh6 decken f7 zusätzlich. Danach musst du weiter aufmerksam verteidigen. Ein bloßer Angriff mit Sf6 lässt Dxf7 matt zu.',bad:{'g8f6':'Sf6 greift zwar die Dame an, verhindert Dxf7 matt aber nicht.'}},
 {id:'legal-mate',kind:'attack',title:'Légals Matt',level:'Mittel',setup:'e2e4 e7e5 g1f3 b8c6 f1c4 d7d6 b1c3 c8g4 h2h3 g4h5 f3e5 h5d1',line:'c4f7 e8e7 c3d5',mate:true,goal:'Schwarz hat die weiße Dame genommen. Nutze das Zusammenspiel aus Läufer und Springern in der Musterfortsetzung.',hint:'Beginne mit einem Schach auf f7; anschließend ist der Springer c3 wichtig.',lesson:'Eine scheinbare Fesselung kann taktisch aufgehoben werden. Nach dem gierigen Damengewinn folgt hier ein Mattbild mit Läufer und beiden Springern.'},
 {id:'legal-defense',kind:'defend',title:'Damengewinn hinterfragen',level:'Mittel',setup:'e2e4 e7e5 g1f3 b8c6 f1c4 d7d6 b1c3 c8g4 h2h3 g4h5 f3e5',line:'c6e5',alternatives:['d6e5'],goal:'Weiß hat trotz des Angriffs auf seine Dame den Bauern e5 geschlagen. Schlage den auf e5 stehenden Springer statt der Dame.',hint:'Der Springer c6 und der Bauer d6 können e5 erreichen.',lesson:'Schlage nicht automatisch eine angebotene Dame. In dieser Stellung verhindert das Schlagen auf e5 die konkrete Légal-Mattkombination; die Partie geht weiter.',bad:{'h5d1':'Das ist die Falle: Weiß kann mit Lxf7+ und anschließend Sd5# mattsetzen.'}},
 {id:'blackburne-attack',kind:'attack',title:'Blackburne-Falle',level:'Mittel',setup:'e2e4 e7e5 g1f3 b8c6 f1c4 c6d4 f3e5 d8g5 e5f7 g5g2 h1f1',line:'g2e4 c4e2 d4f3',mate:true,goal:'Schwarz hat einen taktischen Angriff. Finde das Damenschach und das Springermatt in der Beispielvariante.',hint:'Die Dame kann den Bauern e4 mit Schach nehmen.',lesson:'Der auf d4 stehende Springer und die Dame greifen gemeinsam an. Der frühe Bauernraub auf e5 und f7 hat Weiß Entwicklung und Königssicherheit gekostet.'},
 {id:'blackburne-defense',kind:'defend',title:'Blackburne-Falle vermeiden',level:'Leicht',setup:'e2e4 e7e5 g1f3 b8c6 f1c4 c6d4',line:'f3d4',goal:'Weiß kann den ungeschützten Springer d4 abschlagen. Vermeide den verlockenden Bauernraub auf e5.',hint:'Dein Springer f3 erreicht d4.',lesson:'Sxd4 tauscht den vorgedrungenen Springer ab. Sxe5 erlaubt dagegen den gefährlichen Damenzug Dg5.',bad:{'f3e5':'Nach Sxe5 kann Schwarz Dg5 spielen und gleichzeitig Springer und Königsflügel bedrohen.'}},
 {id:'stafford',kind:'attack',title:'Stafford-Gambit: Mattfalle',level:'Schwer',setup:'e2e4 e7e5 g1f3 g8f6 f3e5 b8c6 e5c6 d7c6 d2d3 f8c5 c1g5 f6e4 g5d8',line:'c5f2 e1e2 c8g4',mate:true,goal:'Weiß hat die schwarze Dame genommen. Setze den Angriff auf den unrochierten König fort.',hint:'Der Läufer c5 hat ein Schach auf f2; danach kommt der zweite Läufer ins Spiel.',lesson:'Beim Stafford-Gambit können offene Diagonalen und schnelle Entwicklung gefährliche Drohungen erzeugen. Das Damengeschenk hier war eine Falle; die Variante ist keine Garantie für einen Gewinn in jeder Stafford-Partie.'},
 {id:'budapest',kind:'attack',title:'Budapester Springermatt',level:'Mittel',setup:'d2d4 g8f6 c2c4 e7e5 d4e5 f6g4 c1f4 b8c6 g1f3 f8b4 b1d2 d8e7 a2a3 g4e5 a3b4',line:'e5d3',mate:true,goal:'Weiß hat gerade den Läufer b4 genommen. Finde das Springerschach, das sofort mattsetzt.',hint:'Der Springer e5 kann nach d3 springen. Der weiße e-Bauer ist gefesselt.',lesson:'Der schwarze Springer setzt auf d3 matt. Die Dame e7 fesselt den weißen Bauern e2 gegen den König; er darf den Springer deshalb nicht schlagen.'},
 {id:'elephant-attack',kind:'attack',title:'Elefantenfalle im Damengambit',level:'Schwer',setup:'d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 b8d7 c4d5 e6d5 c3d5 f6d5 g5d8',line:'f8b4 d1d2 b4d2 e1d2 e8d8',goal:'Schwarz hat die Dame verloren – aber der weiße König steht gefährlich. Finde die Zwischenzug-Kombination.',hint:'Spiele zuerst ein Läuferschach auf b4, statt die verlorene Dame direkt zurückzuholen.',lesson:'Der Schach-Zwischenzug erzwingt in dieser Variante einen Damentausch. Schwarz gewinnt netto eine Leichtfigur. Eine scheinbar gefesselte Figur ist deshalb nicht immer wirklich unbeweglich.'},
 {id:'elephant-defense',kind:'defend',title:'Elefantenfalle vermeiden',level:'Mittel',setup:'d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 b8d7 c4d5 e6d5',line:'g1f3',alternatives:['e2e3'],goal:'Der Bauer d5 sieht ungeschützt aus. Entwickle lieber eine Figur oder öffne den Läufer f1, statt mit dem Springer d5 zu nehmen.',hint:'Entwickle den Springer g1 nach f3 oder öffne mit e3 den Weg für den Läufer auf f1.',lesson:'Sf3 oder e3 sind ruhige Entwicklungszüge. Sxd5 kann die Elefantenfalle auslösen: Schwarz schlägt zurück und nutzt später ein Läuferschach.',bad:{'c3d5':'Sxd5 ist die Falle. Nach …Sxd5 Lxd8 folgt …Lb4+.'}}
];

const questions=[
 // Each row: stable ID, category, question, four answers, correct index, explanation.
 ['rules-1','rules','Was bedeutet Schachmatt?',['Der König steht im Schach und hat keine legale Verteidigung.','Der König kann nicht ziehen, steht aber nicht im Schach.','Eine Dame wurde geschlagen.','Eine Figur hat das letzte Brettfeld erreicht.'],0,'Matt beendet die Partie. Der König steht im Schach, und kein legaler Zug kann dieses Schach abwehren.'],
 ['rules-2','rules','Wann liegt Patt vor?',['Beide Spieler haben keine Dame.','Der Spieler am Zug hat keinen legalen Zug, steht aber nicht im Schach.','Ein König ist von drei Figuren umgeben.','Ein Spieler bietet Remis an.'],1,'Patt ist sofort Remis. Im Unterschied zum Schachmatt steht der König dabei nicht im Schach.'],
 ['rules-3','rules','Welche Bedingung muss für die Rochade erfüllt sein?',['Der König muss im Schach stehen.','Der König darf über ein angegriffenes Feld ziehen.','König und beteiligter Turm dürfen noch nicht gezogen haben; der Weg muss frei und für den König sicher sein.','Der König muss zuerst ein Feld ziehen und anschließend der Turm.'],2,'Bei der Rochade darf der König weder im Schach stehen noch ein angegriffenes Feld überqueren oder darauf landen.'],
 ['rules-4','rules','Wann darf ein Bauer en passant schlagen?',['Immer, wenn ein gegnerischer Bauer daneben steht.','Nur nach der Rochade.','Wenn ein gegnerischer Bauer bereits zwei Runden daneben steht.','Unmittelbar nachdem ein gegnerischer Bauer mit seinem Doppelschritt am eigenen Bauern vorbeigezogen ist.'],3,'En passant ist nur im unmittelbar folgenden Zug möglich, wenn dein Bauer den Gegner bei einem einfachen Schritt hätte schlagen können.'],
 ['rules-5','rules','In welche Figuren kann ein Bauer auf der letzten Reihe umgewandelt werden?',['Dame, Turm, Läufer oder Springer.','Nur in eine Dame.','König oder Turm.','Nur in eine bereits geschlagene Figur.'],0,'Du darfst Dame, Turm, Läufer oder Springer wählen – unabhängig davon, welche Figuren zuvor geschlagen wurden.'],
 ['rules-6','rules','Welche Figur kann über andere Figuren springen?',['Turm','Springer','Läufer','Dame'],1,'Der Springer zieht in L-Form und darf über Figuren springen. Die übrigen Figuren brauchen einen freien Weg.'],
 ['rules-7','rules','Darf ein König ein gegnerisches Feld betreten, das von einer gegnerischen Figur angegriffen wird?',['Ja, wenn die Figur ein Bauer ist.','Ja, wenn er dabei eine Figur schlägt.','Nein.','Nur nach der Rochade.'],2,'Der König darf niemals auf ein gegnerisch kontrolliertes Feld ziehen, auch nicht bei einem Schlagzug.'],
 ['rules-8','rules','Was bedeutet die dreifache Stellungswiederholung in einer normalen Partie?',['Es gewinnt der Spieler mit mehr Material.','Der letzte Zug muss rückgängig gemacht werden.','Nur dieselben Figuren auf denselben Feldern genügen immer.','Ein Spieler kann unter den Regelbedingungen Remis beanspruchen.'],3,'Für dieselbe Stellung müssen auch Zugrecht und mögliche Züge übereinstimmen, einschließlich Rochade- und en-passant-Rechten. Dreimalige Wiederholung eröffnet einen Remisanspruch.'],
 ['rules-9','rules','Wie zieht und schlägt ein gewöhnlicher Bauer?',['Er zieht vorwärts und schlägt ein Feld diagonal vorwärts.','Er zieht und schlägt nur diagonal.','Er zieht auch rückwärts.','Er schlägt direkt vor sich.'],0,'Der Bauer bewegt sich ohne Schlag gerade vorwärts, schlägt normalerweise diagonal und darf nicht rückwärts ziehen.'],
 ['rules-10','rules','Was passiert im Endspiel König gegen König ohne weitere Figuren?',['Der erste König auf der Gegenseite gewinnt.','Remis wegen toter Stellung.','Es muss noch 50 Züge gespielt werden.','Schwarz gewinnt automatisch.'],1,'Mit zwei Königen allein kann niemals ein legales Schachmatt entstehen. Die Partie ist daher remis.'],
 ['strategy-1','strategy','Was ist im Allgemeinen ein gutes Ziel der ersten Eröffnungszüge?',['Alle Bauern am Rand ziehen.','Möglichst früh die Dame auf den Gegner zu jagen.','Das Zentrum beeinflussen, Figuren entwickeln und den König sichern.','Den König vor die eigenen Bauern stellen.'],2,'Zentrum, Entwicklung und Königssicherheit sind grundlegende Eröffnungsprinzipien, keine starren Regeln für jede Stellung.'],
 ['strategy-2','strategy','Was beschreibt einen isolierten Bauern?',['Einen Bauern auf der zweiten Reihe.','Einen Bauern, der eine Dame deckt.','Einen weißen Bauern auf a7.','Einen Bauern ohne gleichfarbige Bauern auf den benachbarten Linien.'],3,'Ein isolierter Bauer kann nicht von einem eigenen Bauern auf einer Nachbarlinie gedeckt werden; er kann aber auch Aktivität ermöglichen.'],
 ['strategy-3','strategy','Was ist ein Freibauer?',['Ein Bauer ohne gegnerische Bauern vor ihm auf eigener oder benachbarten Linien.','Ein Bauer, den man freiwillig opfern darf.','Jeder Bauer, der noch nicht gezogen hat.','Ein Bauer auf einer offenen Linie hinter dem König.'],0,'Ein Freibauer kann auf dem Weg zur Umwandlung nicht mehr von gegnerischen Bauern aufgehalten oder geschlagen werden; Figuren können ihn trotzdem blockieren.'],
 ['strategy-4','strategy','Wo ist ein Turm häufig besonders aktiv?',['Auf einem von eigenen Bauern blockierten Feld.','Auf einer offenen oder halboffenen Linie.','Neben dem eigenen König auf g1, unabhängig von der Stellung.','Hinter einem festgefahrenen gegnerischen Bauern.'],1,'Offene und halboffene Linien geben Türmen Reichweite und mögliche Eindringfelder.'],
 ['strategy-5','strategy','Warum ist ein sicherer König zu Beginn wichtig?',['Damit man immer sofort mattsetzen kann.','Damit der König Bauern schneller schlagen kann.','Damit der Gegner weniger Chancen für einen direkten Mattangriff erhält.','Weil ein sicherer König automatisch ein Remis garantiert.'],2,'Frühe Königssicherheit reduziert Angriffsmöglichkeiten und erlaubt es dir, deine Figuren für andere Aufgaben einzusetzen.'],
 ['strategy-6','strategy','Was ist typischerweise eine Schwäche eines rückständigen Bauern?',['Er wertet jeden eigenen Springer auf.','Er darf nicht mehr ziehen.','Er kann immer sofort umgewandelt werden.','Er kann oft nicht sicher vorrücken und benötigt Figurenschutz.'],3,'Rückständige Bauern sind häufig Angriffspunkte, insbesondere auf halboffenen Linien.'],
 ['strategy-7','strategy','Welche Figur hat in offenen Stellungen meist besonders gute Beweglichkeit auf langen Diagonalen?',['Läufer','Bauer','König','Springer'],0,'Ein Läufer kann in offenen Stellungen weit über Diagonalen wirken. Springer gewinnen dagegen oft in geschlossenen Stellungen an Bedeutung.'],
 ['strategy-8','strategy','Was bedeutet Figurenaktivität?',['Dass eine Figur möglichst häufig gezogen wird.','Dass eine Figur wichtige Felder kontrolliert, Drohungen erzeugt oder sinnvoll zusammenarbeitet.','Dass die Figur möglichst nahe am eigenen Rand bleibt.','Dass eine Figur möglichst viele Bauern vor sich hat.'],1,'Aktive Figuren beeinflussen die Stellung. Nicht jede Bewegung verbessert die Aktivität.'],
 ['strategy-9','strategy','Was ist ein sinnvoller Grund, bei Materialvorteil Figuren abzutauschen?',['Jeder Tausch ist grundsätzlich ein Gewinn.','Damit der Gegner mehr Angriffsmöglichkeiten bekommt.','Einfachere Stellungen können Gegenangriffe reduzieren und die Verwertung erleichtern.','Weil Bauerntausch immer schlecht ist.'],2,'Vereinfachen kann den Vorteil leichter verwertbar machen. Entscheidend bleibt aber, welches Endspiel tatsächlich entsteht.'],
 ['strategy-10','strategy','Warum ist das Feld d5 oder e5 für einen Springer oft interessant?',['Dort kann ein Springer wie ein Läufer ziehen.','Dort ist ein Springer immer unangreifbar.','Dort erhöht sich sein materieller Wert automatisch.','Zentrale Felder können ihm viele Zug- und Angriffsmöglichkeiten geben.'],3,'Ein zentraler Springer erreicht oft mehr Felder. Ein dauerhaft sicherer Vorposten ist besonders wertvoll.'],
 ['tactics-1','tactics','Was ist eine Springergabel?',['Ein Springer greift zwei oder mehr Ziele gleichzeitig an.','Zwei Springer stehen auf derselben Linie.','Ein Springer deckt den eigenen König.','Ein Springer wird zum Läufer.'],0,'Eine Gabel stellt den Gegner vor mehrere gleichzeitige Drohungen; häufig gewinnt man dadurch Material.'],
 ['tactics-2','tactics','Was bedeutet absolute Fesselung?',['Eine Figur kann eine gegnerische Dame schlagen.','Eine Figur darf nicht so wegziehen, dass dadurch der eigene König im Schach stünde.','Zwei eigene Figuren decken einander.','Der König ist im Zentrum.'],1,'Wird eine Figur vor dem eigenen König gefesselt, sind Züge illegal, die den König dem Angriff aussetzen.'],
 ['tactics-3','tactics','Was ist ein Spieß?',['Ein Springer kontrolliert acht Felder.','Ein Bauer blockiert einen eigenen Turm.','Eine wertvolle Figur wird angegriffen; weicht sie aus, kann eine dahinter stehende Figur fallen.','Ein König zieht über ein angegriffenes Feld.'],2,'Beim Spieß steht das wertvollere Ziel vorne; bei einer typischen Fesselung steht das schützenswerte Ziel dahinter.'],
 ['tactics-4','tactics','Was geschieht bei einem Abzugsangriff?',['Eine Figur gibt Aufgabe bekannt.','Ein Bauer zieht rückwärts.','Der Gegner muss automatisch einen Turm opfern.','Eine Figur zieht weg und öffnet die Angriffslinie einer anderen eigenen Figur.'],3,'Der wegziehende Stein kann oft zusätzlich eine eigene Drohung erzeugen. Das macht Abzugsangriffe gefährlich.'],
 ['tactics-5','tactics','Was ist ein Zwischenzug?',['Ein unerwarteter taktischer Zug vor einer scheinbar naheliegenden Antwort, oft mit Schach oder einer starken Drohung.','Ein zweiter Zug desselben Spielers.','Ein illegaler Zug zwischen zwei Türmen.','Ein beliebiger Zug ohne Ziel.'],0,'Ein Zwischenzug kann die Reihenfolge eines Schlagabtauschs ändern und den gesamten taktischen Ausgang umkehren.'],
 ['tactics-6','tactics','Welches Feld ist in der schwarzen Anfangsstellung nur vom König gedeckt?',['e7','f7','d7','h7'],1,'f7 wird in der Anfangsstellung nur vom schwarzen König gedeckt. Entsprechend ist f2 auf der weißen Seite anfällig.'],
 ['tactics-7','tactics','Was ist ein Grundreihenmatt?',['Ein Bauer wird auf der letzten Reihe mattgesetzt.','Ein Springer setzt auf e4 matt.','Ein Turm oder eine Dame setzt einen König auf der Grundreihe matt, dessen Fluchtfelder blockiert sind.','Der König gewinnt beim Erreichen der letzten Reihe.'],2,'Eigene Bauern können dem König die Fluchtfelder nehmen. Ein gegnerischer Turm oder eine Dame nutzt dann die Grundreihe.'],
 ['tactics-8','tactics','Was solltest du vor einem scheinbar kostenlosen Damengewinn prüfen?',['Ob der Gegner zuletzt die Uhr berührt hat.','Nur ob du mehr Bauern hast.','Ob das Brett richtig herum liegt.','Gegnerische Schachs, Schlagzüge und konkrete Mattdrohungen.'],3,'Auch ein Damengewinn kann verlieren, wenn dadurch ein Mattangriff möglich wird. Suche zuerst nach forcierenden gegnerischen Antworten.'],
 ['tactics-9','tactics','Was ist eine Überlastung?',['Eine Figur erfüllt mehrere Verteidigungsaufgaben und kann nicht alle gleichzeitig erfüllen.','Eine Partie dauert zu lange.','Ein Spieler hat zu viele Springer.','Ein Spieler benutzt eine zu schwere Schachfigur.'],0,'Wenn man eine der Aufgaben angreift, muss die überlastete Figur häufig die andere Deckung aufgeben.'],
 ['tactics-10','tactics','Welche Figur gibt beim typischen erstickten Matt das Matt?',['Läufer','Springer','Turm','Bauer'],1,'Der Springer kann über die Figuren springen, die dem gegnerischen König alle Fluchtfelder versperren.']
].map(([id,category,q,answers,correct,why])=>({id,category,q,answers,correct,why}));


const CAT={mix:'Gemischt',rules:'Regeln',strategy:'Strategie',tactics:'Taktik'};
const labels={attack:'Falle ausnutzen',defend:'Falle abwehren'};
const pieceNames={p:'Bauer',n:'Springer',b:'Läufer',r:'Turm',q:'Dame',k:'König'};
const profileKey=()=>($t('profileSelect')?.value||'__guest__');
const progressKey=()=> 'cc-training-extras-v1:'+profileKey();
function readProgress(){
 try{const p=JSON.parse(localStorage.getItem(progressKey())||'{}');
  return {traps:p&&typeof p.traps==='object'&&p.traps!==null?p.traps:{},quiz:p&&typeof p.quiz==='object'&&p.quiz!==null?p.quiz:{}};
 }catch{return {traps:{},quiz:{}};}
}
function saveProgress(p){try{localStorage.setItem(progressKey(),JSON.stringify(p));}catch(e){console.warn('Chess Clash Training: Speichern nicht möglich',e);}}
const codes=str=>str.trim().split(/\s+/).filter(Boolean);
const getMove=(state,code)=>legal(state).find(m=>uci(m)===code);
function moveLine(state,code){
 const move=getMove(state,code);if(!move)throw Error('Ungültiger Trainingszug '+code);
 return {state:apply(state,move),label:notation(state,move),move};
}
function formattedLine(moves){return moves.map((m,i)=>(i%2===0?Math.floor(i/2+1)+'. ':'')+m.label).join(' ');}
const trapFilter=$t('ccTrapFilter'),trapSelect=$t('ccTrapSelect');
let trap=null,trapState=null,trapColor=1,trapPly=0,trapMoves=[],trapSelected=-1,trapHint=0,trapHintMove=null,trapAssisted=false,trapDone=false,trapShown=false,trapStatus='',trapStatusTone='';
function availableTraps(){return traps.filter(t=>trapFilter.value==='all'||t.kind===trapFilter.value);}
function trapProgress(){
 const progress=readProgress().traps;
 const done=traps.filter(t=>['solved','mastered'].includes(progress[t.id])).length,mastered=traps.filter(t=>progress[t.id]==='mastered').length;
 $t('ccTrapProgress').textContent=done+' / '+traps.length+' gelöst · '+mastered+' ohne Hilfe';
}
function populateTraps(preferred){
 const list=availableTraps(),prior=preferred||trap?.id,progress=readProgress().traps;
 trapSelect.replaceChildren();
 for(const t of list){const status=progress[t.id]==='mastered'?'✓ ':progress[t.id]==='solved'?'· ':'';const o=mk('option',status+t.title+' · '+t.level);o.value=t.id;trapSelect.append(o);}
 trapSelect.value=list.some(t=>t.id===prior)?prior:list[0]?.id||'';
 trapProgress();
}
function loadTrap(id){
 const t=traps.find(x=>x.id===id);if(!t)return;
 trap=t;trapState=parseFen(FEN);trapMoves=[];trapPly=0;trapSelected=-1;trapHint=0;trapHintMove=null;trapAssisted=false;trapDone=false;trapShown=false;trapStatus='';trapStatusTone='';
 for(const code of codes(t.setup)){const {state,label,move}=moveLine(trapState,code);trapMoves.push({label,move});trapState=state;}
 trapColor=trapState.t;trapStatus='Wähle eine Figur und dann ihr Zielfeld auf dem Brett.';
 $t('ccTrapTitle').textContent=t.title;
 $t('ccTrapType').textContent=labels[t.kind]+' · '+t.level;
 $t('ccTrapGoal').textContent=t.goal;
 $t('ccTrapLesson').hidden=true;$t('ccTrapLesson').textContent='';
 drawTrap();
}
function drawTrap(focus){
 if(!trap)return;
 const board=$t('ccTrapBoard'),fragment=document.createDocumentFragment(),moves=trapDone?[]:legal(trapState),targets=new Set(moves.filter(m=>m.f===trapSelected).map(m=>m.t)),last=trapMoves.at(-1)?.move;
 for(let row=0;row<8;row++)for(let col=0;col<8;col++){
  const square=trapColor===1?row*16+col:(7-row)*16+7-col,piece=trapState.b[square],cell=mk('button',undefined,'square '+(((square>>4)+(square&7))%2?'dark':'light'));
  cell.type='button';cell.dataset.trapSquare=String(square);
  cell.setAttribute('aria-label',sq(square)+(piece==='.'?', leer':', '+(side(piece)===1?'Weiß ':'Schwarz ')+pieceNames[piece.toLowerCase()]));
  if(last&&(square===last.f||square===last.t))cell.classList.add('cc-trap-last');
  if(square===trapSelected)cell.classList.add('selected');
  if(trapHintMove&&square===trapHintMove.f)cell.classList.add('cc-trap-hint');
  if(trapHintMove&&trapHint>=3&&square===trapHintMove.t)cell.classList.add('cc-trap-hint-to');
  if(targets.has(square))cell.classList.add(piece==='.'?'target':'capture');
  if(piece!=='.'){const icon=mk('span',undefined,'piece '+(side(piece)===1?'whitepiece':'blackpiece'));paintPiece(icon,piece);cell.append(icon);}
  addBoardCoordinates(cell,square,row,col);
  cell.onclick=()=>trapSquare(square);
  if(trapDone)cell.setAttribute('aria-disabled','true');
  fragment.append(cell);
 }
 board.replaceChildren(fragment);
 const turn=trapDone?(trapShown?'Musterlösung':'Aufgabe gelöst'):(trapState.t===1?'Weiß':'Schwarz')+' am Zug';
 $t('ccTrapTurn').textContent=turn+' · '+(trapColor===1?'Du spielst Weiß':'Du spielst Schwarz');
 $t('ccTrapPosition').textContent=formattedLine(trapMoves);
 $t('ccTrapFeedback').textContent=trapStatus;$t('ccTrapFeedback').dataset.tone=trapStatusTone;
 $t('ccTrapHint').disabled=trapDone||trapHint>=3;
 $t('ccTrapSolve').disabled=trapDone;
 $t('ccTrapNext').disabled=!trapDone;
 const moveSelect=$t('ccTrapMove');moveSelect.replaceChildren();
 const empty=mk('option','Zug in Notation wählen');empty.value='';moveSelect.append(empty);
 for(const move of moves){const o=mk('option',notation(trapState,move));o.value=uci(move);moveSelect.append(o);}
 moveSelect.disabled=trapDone;
 if(focus!==undefined)board.querySelector('[data-trap-square="'+focus+'"]')?.focus({preventScroll:true});
}
function trapSquare(square){
 if(trapDone)return;
 const piece=trapState.b[square];
 if(trapSelected===square){trapSelected=-1;drawTrap(square);return;}
 if(side(piece)===trapColor){trapSelected=square;drawTrap(square);return;}
 if(trapSelected>=0){
  const moves=legal(trapState).filter(m=>m.f===trapSelected&&m.t===square);
  if(moves.length===1){tryTrapMove(uci(moves[0]),square);return;}
  if(moves.length>1){trapStatus='Wähle die Umwandlungsfigur im Zugmenü.';drawTrap();$t('ccTrapMove').focus();return;}
 }
 trapSelected=-1;drawTrap(square);
}
function advanceTrap(code){
 const {state,label,move}=moveLine(trapState,code);trapState=state;trapMoves.push({label,move});trapPly++;return label;
}
function finishTrap(shown=false){
 trapDone=true;trapShown=shown;trapSelected=-1;trapHintMove=null;
 if(!shown){
  const p=readProgress(),previous=p.traps[trap.id],status=trapAssisted?'solved':'mastered';
  if(previous!=='mastered')p.traps[trap.id]=status;
  saveProgress(p);
  trapStatus=trap.mate?'Schachmatt! '+(trapAssisted?'Gut gelöst – versuche es noch einmal ohne Hilfe.':'Stark, ohne Hilfe gelöst!'):'Richtig! '+(trapAssisted?'Gut gelöst – versuche es noch einmal ohne Hilfe.':'Ohne Hilfe gelöst!');
  trapStatusTone='success';
 }else{trapStatus='Musterlösung angesehen. Wiederhole die Aufgabe, um sie selbst zu lösen.';trapStatusTone='neutral';}
 $t('ccTrapLesson').textContent=trap.lesson;$t('ccTrapLesson').hidden=false;
 populateTraps(trap.id);drawTrap();
}
function tryTrapMove(code,focus){
 if(!trap||trapDone||!getMove(trapState,code))return;
 const seq=codes(trap.line),expected=seq[trapPly];
 // Alternate answers are listed only for a one-move defensive exercise.
 const alternate=seq.length===1&&trap.alternatives?.includes(code);
 if(code!==expected&&!alternate){
  trapAssisted=true;trapSelected=-1;
  trapStatus=trap.bad?.[code]||'Das ist ein legaler Zug, aber nicht der gesuchte Zug dieser Trainingsvariante. Prüfe die konkrete Drohung und versuche es erneut.';
  trapStatusTone='warning';drawTrap(focus);return;
 }
 advanceTrap(code);trapSelected=-1;trapHint=0;trapHintMove=null;
 if(trapPly===seq.length){finishTrap();return;}
 const reply=advanceTrap(seq[trapPly]);
 if(trapPly===seq.length){finishTrap();return;}
 trapStatus='Richtig! Musterantwort: '+reply+'. Finde die Fortsetzung.';
 trapStatusTone='success';drawTrap(focus);
}
function hintTrap(){
 if(!trap||trapDone||trapHint>=3)return;
 trapAssisted=true;trapHint++;
 const m=getMove(trapState,codes(trap.line)[trapPly]);if(!m)return;
 if(trapHint===1)trapStatus=trapPly===0?trap.hint:'Suche nach einem zwingenden Zug mit Schach oder einem taktischen Schlag.';
 if(trapHint===2){trapHintMove=m;trapStatus='Tipp: Die Figur auf '+sq(m.f)+' ist wichtig.';}
 if(trapHint===3){trapHintMove=m;trapStatus='Tipp: '+notation(trapState,m)+' ('+sq(m.f)+' → '+sq(m.t)+').';}
 trapStatusTone='neutral';drawTrap();
}
function revealTrap(){
 if(!trap||trapDone)return;
 trapAssisted=true;const seq=codes(trap.line);while(trapPly<seq.length)advanceTrap(seq[trapPly]);finishTrap(true);
}
function nextTrap(){
 const list=availableTraps();if(!list.length)return;
 const i=list.findIndex(t=>t.id===trap?.id);loadTrap(list[(i+1)%list.length].id);trapSelect.value=trap.id;
}
trapFilter.onchange=()=>{populateTraps();loadTrap(trapSelect.value);};
trapSelect.onchange=()=>loadTrap(trapSelect.value);
$t('ccTrapMove').onchange=e=>{if(e.target.value)tryTrapMove(e.target.value);};
$t('ccTrapHint').onclick=hintTrap;$t('ccTrapSolve').onclick=revealTrap;
$t('ccTrapRetry').onclick=()=>loadTrap(trap?.id||trapSelect.value);$t('ccTrapNext').onclick=nextTrap;
function enterTraps(){populateTraps();loadTrap(trapSelect.value);}

// Chess quiz: shuffled choices, one answer per question, score and missed-question review.
const shuffle=items=>{const out=items.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
let quiz=null,quizProfile='';
function quizBest(){
 const category=$t('ccQuizCategory').value,entry=readProgress().quiz[category];
 $t('ccQuizBest').textContent=entry&&Number.isInteger(entry.correct)&&Number.isInteger(entry.total)?entry.correct+' / '+entry.total+' richtig':'–';
}
function quizStart(review=false){
 const category=$t('ccQuizCategory').value;
 const pool=review&&quiz?quiz.answers.filter(a=>!a.right).map(a=>a.question):questions.filter(q=>category==='mix'||q.category===category);
 if(!pool.length)return;
 quiz={category,review,round:shuffle(pool).slice(0,10),index:0,correct:0,answers:[],choice:null,order:[],finished:false};
 quizProfile=profileKey();nextQuizQuestion();
}
function nextQuizQuestion(){
 quiz.choice=null;quiz.order=shuffle([0,1,2,3]);drawQuiz();
}
function drawQuiz(){
 const play=$t('ccQuizPlay'),summary=$t('ccQuizSummary');
 play.hidden=!quiz||quiz.finished;summary.hidden=!quiz?.finished;
 $t('ccQuizCategory').disabled=!!quiz&&!quiz.finished;
 $t('ccQuizStart').textContent=quiz&&!quiz.finished?'Runde neu starten':'Neue Runde starten';
 quizBest();
 if(!quiz)return;
 if(quiz.finished){drawQuizSummary();return;}
 const question=quiz.round[quiz.index],total=quiz.round.length,answered=quiz.choice!==null;
 $t('ccQuizCount').textContent='Frage '+(quiz.index+1)+' / '+total;
 $t('ccQuizScore').textContent=quiz.correct+' richtig';
 $t('ccQuizProgress').value=quiz.index+(answered?1:0);$t('ccQuizProgress').max=total;
 $t('ccQuizTopic').textContent=CAT[question.category]+(quiz.review?' · Wiederholung':'');
 $t('ccQuizQuestion').textContent=question.q;
 const choices=$t('ccQuizAnswers');choices.replaceChildren();
 for(const i of quiz.order){
  const answer=mk('button',question.answers[i],'btn cc-quiz-answer');answer.type='button';
  answer.disabled=answered;
  if(answered){
   if(i===question.correct){answer.classList.add('cc-quiz-correct');answer.textContent='✓ '+question.answers[i];}
   else if(i===quiz.choice){answer.classList.add('cc-quiz-wrong');answer.textContent='✕ '+question.answers[i];}
  }
  answer.onclick=()=>answerQuiz(i);choices.append(answer);
 }
 const message=$t('ccQuizFeedback');message.hidden=!answered;message.textContent=answered?(quiz.choice===question.correct?'Richtig! ':'Nicht ganz. ')+question.why:'';
 message.dataset.tone=answered?(quiz.choice===question.correct?'success':'warning'):'neutral';
 $t('ccQuizNext').hidden=!answered;$t('ccQuizNext').textContent=quiz.index+1===total?'Ergebnis ansehen':'Nächste Frage';
}
function answerQuiz(i){
 if(!quiz||quiz.finished||quiz.choice!==null||![0,1,2,3].includes(i))return;
 const question=quiz.round[quiz.index],right=i===question.correct;quiz.choice=i;if(right)quiz.correct++;
 quiz.answers.push({question,chosen:i,right});drawQuiz();
 $t('ccQuizNext').focus({preventScroll:true});
}
function quizNext(){
 if(!quiz||quiz.finished||quiz.choice===null)return;
 if(quiz.index+1<quiz.round.length){quiz.index++;nextQuizQuestion();$t('ccQuizQuestion').focus({preventScroll:true});return;}
 quiz.finished=true;
 if(!quiz.review&&quizProfile===profileKey()){
  const p=readProgress(),old=p.quiz[quiz.category],total=quiz.round.length;
  if(!old||!Number.isInteger(old.correct)||old.total!==total||quiz.correct>old.correct)p.quiz[quiz.category]={correct:quiz.correct,total};
  saveProgress(p);
 }
 drawQuiz();$t('ccQuizSummaryTitle').focus({preventScroll:true});
}
function drawQuizSummary(){
 const total=quiz.round.length,wrong=quiz.answers.filter(a=>!a.right);
 $t('ccQuizSummaryTitle').textContent=quiz.correct===total?'🏆 Alle Fragen richtig!':'Dein Quiz-Ergebnis';
 $t('ccQuizFinalScore').textContent=quiz.correct+' / '+total;
 $t('ccQuizFinalLabel').textContent=Math.round(quiz.correct/total*100)+' % · '+(quiz.review?'Wiederholung':CAT[quiz.category]);
 $t('ccQuizReview').hidden=!wrong.length;
 const list=$t('ccQuizMistakes');list.replaceChildren();
 for(const answer of wrong){
  const card=mk('article',undefined,'cc-quiz-mistake');
  card.append(mk('strong',answer.question.q),mk('p','Deine Antwort: '+answer.question.answers[answer.chosen]),mk('p','Richtig: '+answer.question.answers[answer.question.correct]),mk('small',answer.question.why));list.append(card);
 }
}
$t('ccQuizCategory').onchange=quizBest;
$t('ccQuizStart').onclick=()=>quizStart(false);$t('ccQuizNext').onclick=quizNext;$t('ccQuizReview').onclick=()=>quizStart(true);
function enterQuiz(){if(quizProfile&&quizProfile!==profileKey())quiz=null;drawQuiz();}
const before=showMenuPage;
showMenuPage=function(page,...args){const result=before.call(this,page,...args);if(page==='opening-traps')enterTraps();if(page==='chess-quiz')enterQuiz();return result;};
// Initialize once. This does not open a new menu or modify an active chess game.
quizBest();trapProgress();

})();