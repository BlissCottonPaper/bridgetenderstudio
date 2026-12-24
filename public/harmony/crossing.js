const dirs=['North','East','South','West'],lands=['Forest','Field','River','Road'],seasons=['Spring','Summer','Autumn','Winter'],wild=['Spring_Equinox','Summer_Solstice','Autumn_Equinox','Winter_Solstice'],sky=['Sun','Moon','Storm'],M='Mountain'
const repeat=(n,a)=>Array.from({length:n},()=>a).flat()
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let deck=shuffle([...repeat(3,dirs.flatMap(x=>lands.map(y=>x+'_'+y))),...repeat(10,seasons),...wild,...repeat(5,M),...repeat(3,['Fog','Wind'])])
let hand=deck.splice(0,7),river=deck.splice(0,3),sets=[],reserve=0,events=[],phase='pick',sel=[],bonus=false,offers=[],last='',moves=[]
deck.push(...sky)
shuffle(deck)
function draw(){while(deck.length){let c=deck.pop();if(!sky.includes(c))return c;events.push(c)}return null}
function fill(){while(hand.length<7){let c=draw();if(!c)break;hand.push(c)}}
function between(){
 sel=[];bonus=false
 if(events.length){let e=events.shift();phase=e
 if(e==='Sun')offers=[draw(),draw(),draw()].filter(Boolean)
 return}
 
 phase=river.some(Boolean)?'pick':'end'
}
function finish(){
 sel=[]
 if(sets.filter(s=>s.lock).length===4){phase='win';return}
 if(hand.length>7){phase='release';return}
 fill()
 if(!bonus)river=[draw(),river[0],river[1]]
 between()
}
function take(i){
 last=''
 let c=i<0?draw():river[i]
 if(i>=0)river[i]=null
 if(c==='Fog'&&i>=0){
 if(sets.some(s=>!s.lock&&!s.fog&&s.gaps.length)){phase='fog';return}
 c=draw();last='Fog passes. No open Mountain.'
 }
 if(c)hand.push(c)
 phase='act'
}
function fits(a,i=0,used=[]){
 if(i===4)return true
 let k=wild.indexOf(a[i])
 return (k<0?[seasons.indexOf(a[i])]:[k,(k+1)%4]).some(n=>n>=0&&!used.includes(n)&&fits(a,i+1,[...used,n]))
}
function options(){
 moves=[]
 let add=(label,fn)=>moves.push({label,fn}),chosen=sel.map(i=>hand[i]),remove=()=>{hand=hand.filter((_,i)=>!sel.includes(i));sel=[]},action=(label,fn)=>add(label,()=>{remove();fn();finish()})
 if(phase==='pick'){
 river.forEach((c,i)=>{if(c)add('river'+i,()=>take(i))})
 if(deck.some(c=>!sky.includes(c)))add('Draw unseen',()=>take(-1))
 }else if(phase==='Sun'){
 offers.forEach((c,i)=>add('sun'+i,()=>{hand.push(c);deck.unshift(...offers.filter((_,j)=>j!==i));offers=[];bonus=true;phase='act'}))
 if(!offers.length)add('Take a bonus action',()=>{bonus=true;phase='act'})
 }else if(phase==='Moon')add(sel.length?'Renew '+sel.length:'Keep my hand',()=>{remove();fill();between()})
 else if(phase==='Storm')add('Draw seven and renew the river',()=>{hand=[];river=[null,null,null];fill();river=[draw(),draw(),draw()];last='Storm washed away your hand and the river.';between()})
 else if(phase==='fog')sets.forEach(s=>{if(!s.lock&&!s.fog&&s.gaps.length)add('Fog · '+s.name,()=>{s.fog=true;let c=draw();if(c)hand.push(c);phase='act'})})
 else if(phase==='release'){if(sel.length===1)action('Release',()=>{})}
 else if(phase==='act'){
 if(!hand.length)add('Pass',finish)
 if(sel.length===1)action('Discard '+pretty(chosen[0]),()=>{})
 let seasonal=chosen.length===4&&fits(chosen)
 if(seasonal&&reserve+sets.filter(s=>s.lock).length<4)action('Reserve seasons',()=>reserve++)
 for(let s of sets.filter(s=>!s.lock)){
 if(s.fog){if(chosen.length===1&&chosen[0]==='Wind')action('Clear '+s.name,()=>s.fog=false);continue}
 if(!sel.length&&reserve)action('Cap '+s.name+' from reserve',()=>{reserve--;s.lock=true})
 if(seasonal&&reserve+sets.filter(t=>t.lock).length<4)action('Cap '+s.name,()=>s.lock=true)
 if(chosen.length===1&&s.gaps.includes(chosen[0]))action('Reclaim Mountain · '+s.name,()=>{s.gaps.splice(s.gaps.indexOf(chosen[0]),1);hand.push(M)})
 }
 let real=chosen.filter(c=>c!==M)
 if(chosen.length===4&&real.length&&new Set(real).size===real.length)for(let axis of [0,1]){
 let name=real[0].split('_')[axis],all=(axis?dirs:lands).map(x=>axis?x+'_'+name:name+'_'+x)
 if((axis?lands:dirs).includes(name)&&(!sets.length||sets[0].axis===axis)&&!sets.some(s=>s.name===name)&&real.every(c=>all.includes(c)))action('Lay '+name,()=>sets.push({axis,name,gaps:all.filter(c=>!real.includes(c)),fog:false,lock:false}))
 }
 }
 return moves
}
const pretty=c=>c.replaceAll('_',' ')
function go(i){moves[i].fn();render()}
function select(i){let limit={Moon:3,act:4,release:1}[phase];if(!limit)return
 sel=sel.includes(i)?sel.filter(j=>j!==i):sel.length===limit?[i]:[...sel,i];render()}

function render(){
 options()
 let card=(c,click='',on=false)=>!c?'<span class="slot"></span>':'<'+(click?'button onclick="'+click+'"':'span')+' class="card '+(on?'picked':'')+'" '+(click?'aria-pressed="'+on+'"':'')+'><img src="art/'+c+'.webp" alt="'+pretty(c)+'"></'+(click?'button':'span')+'>'
 const blind=moves.findIndex(m=>m.label==='Draw unseen')
 const pile='<button class="card pile" aria-label="Draw unseen, '+deck.length+' left" '+(blind<0?'disabled':'onclick="go('+blind+')"')+'><span>'+deck.length+' left</span></button>'
 let row=(a,k)=>'<div class="row '+k+'">'+(k==='river'?pile:'')+a.map((c,i)=>{let n=moves.findIndex(m=>m.label===k+i);return card(c,k==='hand'&&['Moon','release','act'].includes(phase)?'select('+i+')':n<0?'':'go('+n+')',k==='hand'&&sel.includes(i))}).join('')+'</div>'
 let msg={pick:'Choose a river card or draw from the face-down deck.',act:(bonus?'Sun · Bonus action. ':'')+(sel.length?sel.map(i=>pretty(hand[i])).join(' · ')+(sel.length>1&&!moves.length?' — choose a different combination.':''):'Choose four cards to build, or one to play or discard.'),fog:'Fog settles. Choose an open Mountain.',release:'Choose one card to release.',Sun:'Sun illuminates. Choose a path for a bonus action.',Moon:'Moon renews. Choose up to three cards to cycle.',Storm:'Storm · Your hand and the river wash away. Sets and reserves endure.',win:'You have achieved Harmony.',end:'The river has run dry. Your crossing is complete.'}[phase]
 document.querySelector('#game').innerHTML='<h2>Upstream　 →　 Downstream</h2>'+row(river,'river')+'<small>Rightmost drifts away</small><div id="prompt" aria-live="polite">'+(sky.includes(phase)?'<div class="row">'+card(phase)+'</div>':'')+'<p>'+msg+'</p>'+(last?'<p class="note">'+last+'</p>':'')+(phase==='Sun'?row(offers,'sun'):'')+moves.map((m,i)=>i===blind||/^(river|sun)\d/.test(m.label)?'':'<button onclick="go('+i+')">'+m.label+'</button>').join('')+(sel.length?'<button onclick="sel=[];render()">Reset selection</button>':'')+(['end','win'].includes(phase)?'<button onclick="location.reload()">Cross again</button>':'')+'</div>'+row(hand,'hand')+'<div class="mat"><h2>'+sets.filter(s=>s.lock).length+' of 4 locked · '+reserve+' reserves</h2>'+(sets.length?sets.map(s=>'<p class="'+(s.lock?'locked':'')+'">'+s.name+' · '+(s.lock?'Locked':s.fog?'Fog':'Open')+(s.gaps.length?' · Mountain for '+s.gaps.map(pretty).join(', '):'')+'</p>').join(''):'<p class="note">Gather four terrains in one direction or one terrain in four directions.</p>')+'</div>'
}
if(typeof document!=='undefined')render()

