const dirs=['North','East','South','West'],lands=['Forest','Field','River','Road'],seasons=['Spring','Summer','Autumn','Winter'],wild=['Spring_Equinox','Summer_Solstice','Autumn_Equinox','Winter_Solstice'],sky=['Sun','Moon','Storm'],M='Mountain'
const repeat=(n,a)=>Array.from({length:n},()=>a).flat()
const mountains=3
let started=false,windNote=''
function restart(){
 if(started&&!['end','win'].includes(phase)&&!confirm('Leave this crossing?'))return
 if(location.search)location.replace(location.pathname)
 else location.reload()
}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let deck=shuffle([...repeat(3,dirs.flatMap(x=>lands.map(y=>x+'_'+y))),...repeat(10,seasons),...wild,...repeat(mountains,M),...repeat(3,['Fog','Wind'])])
let hand=deck.splice(0,7),river=deck.splice(0,3),sets=[],reserve=0,bundles=[],events=[],phase='pick',sel=[],drift=null,tookRiver=false,last='',sunResult='',moves=[]
deck.push(...sky)
shuffle(deck)
function draw(){while(deck.length){let c=deck.pop();if(!sky.includes(c))return c;events.push(c)}return null}
function fill(){while(hand.length<7){let c=draw();if(!c)break;hand.push(c)}}
function replenishRiver(){
 const remaining=river.filter(Boolean)
 while(remaining.length<3){
  const card=draw()
  if(!card)break
  remaining.unshift(card)
 }
 river=[...Array(3-remaining.length).fill(null),...remaining]
}
function between(){
 sel=[]
 if(events.length){let e=events.shift();phase=e
 if(e==='Sun'){
 const held=hand.filter(c=>c==='Fog').length, visible=river.filter(c=>c==='Fog').length
 hand=hand.filter(c=>c!=='Fog')
 river=river.map(c=>c==='Fog'?null:c)
 const kept=hand.length, left=river.filter(Boolean).length
 fill()
 replenishRiver()
 const describe=(n,where,cards)=>n?'Sun cleared '+n+' Fog from '+where+'. '+(cards.length?'Added '+cards.map(pretty).join(', ')+'.':'No cards were left to replace it.'):''
 sunResult=held+visible?[describe(held,'your hand',hand.slice(kept)),describe(visible,'the river',river.filter(Boolean).slice(0,3-left))].filter(Boolean).join(' '):'The sky was already clear. No Fog in your hand or the river, so nothing changed.'
 last=sunResult
 drift=null
 }
 return}
 

 phase=river.some(Boolean)?'pick':'end'
}
function release(card){
 if(!deck.some(c=>!sky.includes(c))){last='The deck is dry. '+pretty(card)+' went over the falls.';return}
 drift={out:river[2],through:2}
 river=[card,river[0],river[1]]
 tookRiver=true
 last=pretty(card)+' entered upstream.'+(drift.out?' '+pretty(drift.out)+' went over the falls.':'')
}
function finish(){
 sel=[]
 if(sets.filter(s=>s.lock).length===4){phase='win';return}
 if(hand.length>7){phase='release';return}
 fill()
 if(!tookRiver){
  drift={out:river[2],through:2}
  river=[draw(),river[0],river[1]]
 }
 tookRiver=false
 between()
}
function take(i){
 started=true
 windNote=''
 last=''
 let c=i<0?draw():river[i]
 tookRiver=i>=0
 if(tookRiver){
  river.splice(i,1)
  river.unshift(draw())
  drift={through:i}
 }
 if(c==='Fog')last='Fog gathers. Select a Wind and a Fog to release both.'
 if(c)hand.push(c)
 phase='act'
}
function fits(a,i=0,used=[]){
 if(i===4)return true
 let k=wild.indexOf(a[i])
 return (k<0?[seasons.indexOf(a[i])]:[(k+3)%4,k]).some(n=>n>=0&&!used.includes(n)&&fits(a,i+1,[...used,n]))
}
function options(){
 moves=[]
 let add=(label,fn)=>moves.push({label,fn}),chosen=sel.map(i=>hand[i]),remove=()=>{hand=hand.filter((_,i)=>!sel.includes(i));sel=[]},action=(label,fn)=>add(label,()=>{remove();fn();finish()})
 if(phase==='pick'){
 river.forEach((c,i)=>{if(c)add('river'+i,()=>take(i))})
 if(deck.some(c=>!sky.includes(c)))add('Draw unseen',()=>take(-1))
 }else if(phase==='Sun'){
 add('Continue',()=>{last='';between()})
 }else if(phase==='Moon')add(sel.length?'Renew '+sel.length:'Keep my hand',()=>{remove();fill();between()})
 else if(phase==='Storm')add('Draw seven and renew the river',()=>{hand=[];river=[null,null,null];fill();river=[draw(),draw(),draw()];last='Storm washed away your hand and the river.';between()})
 else if(phase==='release'){if(sel.length===1&&chosen[0]!=='Fog')action('Release '+pretty(chosen[0]),()=>release(chosen[0]))}
 else if(phase==='act'){
 if(hand.every(c=>c==='Fog'))add('Pass',finish)
 if(chosen.length===2&&chosen.includes('Fog')&&chosen.includes('Wind'))action('Release Fog with Wind',()=>{
 const n=hand.length
 fill()
 windNote='Wind and Fog left play. '+(n+2)+' → '+n+(hand.length>n?' → '+hand.length+'. Drew '+hand.slice(n).map(pretty).join(', ')+'.':'. No refill left.')
 last=''
 })
 if(sel.length===1&&chosen[0]!=='Fog')action('Release '+pretty(chosen[0]),()=>release(chosen[0]))
 let seasonal=chosen.length===4&&fits(chosen)
 if(seasonal&&reserve+sets.filter(s=>s.lock).length<4)action('Reserve seasons',()=>{bundles.push(chosen);reserve++})
 for(let s of sets.filter(s=>!s.lock)){
 if(!sel.length&&reserve)action('Cap '+s.name+' from reserve',()=>{reserve--;s.cap=bundles.shift();s.lock=true})
 if(seasonal&&reserve+sets.filter(t=>t.lock).length<4)action('Cap '+s.name,()=>{s.cap=chosen;s.lock=true})
 }
 let real=chosen.filter(c=>c!==M)
 if(chosen.length===4&&real.length&&new Set(real).size===real.length)for(let axis of [0,1]){
 let name=real[0].split('_')[axis],all=(axis?dirs:lands).map(x=>axis?x+'_'+name:name+'_'+x)
 if((axis?lands:dirs).includes(name)&&(!sets.length||sets[0].axis===axis)&&!sets.some(s=>s.name===name)&&real.every(c=>all.includes(c)))action('Lay '+name,()=>sets.push({axis,name,all,gaps:all.filter(c=>!real.includes(c)),lock:false}))
 }
 }
 return moves
}
const pretty=c=>c.replaceAll('_',' ')
function go(i){moves[i].fn();render()}
function select(i){let limit={Moon:3,act:4,release:1}[phase];if(!limit)return
 sel=sel.includes(i)?sel.filter(j=>j!==i):sel.length===limit?[i]:[...sel,i];render()}

let grouping=0
function groupHand(mode){
 grouping=mode
 render()
 document.querySelector('.grouping [aria-pressed=true]')?.focus({preventScroll:true})
}
function handRank(c){
 const [d,t]=c.split('_'),x=dirs.indexOf(d),y=lands.indexOf(t)
 if(x>=0)return grouping===1?y*4+x:x*4+y
 if(c===M)return 16
 if(seasons.includes(c))return 18+2*seasons.indexOf(c)
 if(wild.includes(c))return 17+2*wild.indexOf(c)
 return c==='Wind'?25:26
}
function displayIndices(cards,isHand){
 const ids=cards.map((_,i)=>i)
 if(isHand&&grouping)ids.sort((a,b)=>handRank(cards[a])-handRank(cards[b]))
 return ids
}
function groupingBar(){
 return '<div class="grouping" role="group" aria-label="Group hand by">'+['As dealt','Terrain','Direction'].map((label,i)=>'<button aria-pressed="'+(grouping===i)+'" onclick="groupHand('+i+')">'+label+'</button>').join('')+'</div>'
}
function render(){
 options()
 let card=(c,click='',on=false)=>!c?'<span class="slot"></span>':'<'+(click?'button onclick="'+click+'"':'span')+' class="card '+(on?'picked':'')+'" '+(click?'aria-pressed="'+on+'"':'')+'><img src="art/'+c+'.webp" alt="'+pretty(c)+'"></'+(click?'button':'span')+'>'
 const blind=moves.findIndex(m=>m.label==='Draw unseen')
 const pile='<button class="card pile" aria-label="Draw unseen, '+deck.length+' left" '+(blind<0?'disabled':'onclick="go('+blind+')"')+'></button>'
 let row=(a,k)=>'<div class="row '+k+'">'+(k==='river'?'<div class="stock">'+pile+'<small>'+deck.length+' left</small></div>':'')+displayIndices(a,k==='hand').map(i=>{const c=a[i];let n=moves.findIndex(m=>m.label===k+i);return card(c,k==='hand'&&['Moon','release','act'].includes(phase)?'select('+i+')':n<0?'':'go('+n+')',k==='hand'&&sel.includes(i))}).join('')+'</div>'
 let msg={pick:blind<0?'Choose a remaining river card.':'Choose a river card or draw from the face-down deck.',act:sel.length===1&&hand[sel[0]]==='Fog'?'Fog stays until Wind, Sun, Moon or Storm releases it.':(sel.length?sel.map(i=>pretty(hand[i])).join(' · ')+(sel.length>1&&!moves.length?' — choose a different combination.':''):'Choose four cards to build, one to release, or Wind with Fog.'),release:'Choose one card to release.',Sun:'Sun · Illumination',Moon:'Moon renews. Choose up to three cards to cycle.',Storm:'Storm · Your hand and the river wash away. Sets and reserves endure.',win:'You have achieved Harmony.',end:'The River has run dry. A new crossing awaits.'}[phase]

 const actionBar=()=>{
 const groups=[['Lay terrain','Lay '],['Reserve seasons','Reserve'],['Cap set','Cap '],['Wind + Fog','Release Fog'],['Release','Release ']]
 const key=m=>groups.findIndex(g=>m.label.startsWith(g[1]))
 const button=(m,i)=>'<button onclick="go('+i+')">'+m.label+'</button>'
 const main=moves.map((m,i)=>i===blind||/^river/.test(m.label)||key(m)>=0?'':button(m,i)).join('')
 return main+'<div class="orders">'+groups.map(([label],k)=>moves.map((m,i)=>key(m)===k?button(m,i):'').join('')||'<button disabled>'+label+'</button>').join('')+'<button '+(sel.length?'':'disabled')+' onclick="sel=[];render()">Clear selection</button></div>'
 }
 const strip=cards=>'<div class="strip">'+cards.map(x=>'<img alt="'+pretty(x)+'" title="'+pretty(x)+'" src="art/'+x+'.webp">').join('')+'</div>'
 const board=()=>{
 const names=sets.length?(sets[0].axis?lands:dirs):['Set 1','Set 2','Set 3','Set 4']
 return '<section class="mat"><h2>Your map · '+sets.filter(s=>s.lock).length+' of 4 locked · '+reserve+' reserve'+(reserve===1?'':'s')+'</h2><div class="map">'+names.map(name=>{
 const s=sets.find(t=>t.name===name)
 if(!s)return '<div class="space">'+name+' · Unbuilt</div>'
 return '<div class="space '+(s.lock?'locked':'open')+'"><strong>'+name+' · '+(s.lock?'Locked':'Open')+'</strong>'+strip(s.all.map(c=>s.gaps.includes(c)?M:c))+(s.gaps.length?'<div>Mountain for '+s.gaps.map(pretty).join(', ')+'</div>':'')+(s.cap?strip(s.cap):'<i>Needs four seasons</i>')+'</div>'
 }).join('')+'</div>'+(bundles.length?'<div class="map">'+bundles.map((a,i)=>'<div class="space">Season reserve '+(i+1)+strip(a)+'</div>').join('')+'</div>':'')+(!sets.length?'<p class="note">Gather four terrains in one direction or one terrain in all four directions.</p>':'')+'</section>'
 }
 document.querySelector('#game').innerHTML='<h2>Upstream　 →　 Downstream</h2>'+row(river,'river')+'<small>Release upstream · rightmost falls</small><div id="prompt" aria-live="polite">'+(sky.includes(phase)?'<div class="row">'+card(phase)+'</div>':'')+'<p>'+msg+'</p>'+(windNote?'<p class="note">'+windNote+'</p>':'')+(last?'<p class="'+(phase==='Sun'?'sun-result':'note')+'">'+last+'</p>':'')+actionBar()+(['end','win'].includes(phase)?'<button onclick="restart()">'+(phase==='end'?'Try again':'Cross again')+'</button>':'')+'</div>'+(phase==='end'||phase==='win'?'':groupingBar())+row(hand,'hand')+board()+(sunResult&&phase!=='Sun'?'<details><summary>What did Sun do?</summary><p>'+sunResult+'</p></details>':'')
 if(phase==='end')snowfall(document.querySelector('#prompt p'))
 if(phase==='win')celebrateHarmony(document.querySelector('#prompt p'))
 const shift=drift
 drift=null
 if(!shift||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const track=document.querySelector('.river')
 const [,a,b,c]=track.children
 const step=b.offsetLeft-a.offsetLeft
 const timing={duration:520,easing:'cubic-bezier(.24,.65,.3,1)'}
 for(const item of [b,c].slice(0,shift.through))if(item.querySelector('img'))item.animate([{transform:'translateX(-'+step+'px)'},{transform:'translateX(0)'}],timing)
 if(a.querySelector('img'))a.animate([{opacity:0,transform:'translateX(-12px)'},{opacity:1,transform:'translateX(0)'}],timing)
 if(shift.out){
 const ghost=document.createElement('img')
 ghost.src='art/'+shift.out+'.webp'
 ghost.alt=''
 ghost.className='drifting'
 Object.assign(ghost.style,{left:c.offsetLeft+'px',top:c.offsetTop+'px',width:c.offsetWidth+'px',height:c.offsetHeight+'px'})
 track.appendChild(ghost)
 ghost.animate([{opacity:1},{transform:'translateX('+step*.55+'px)',opacity:0}],{duration:430,easing:'ease-out',fill:'forwards'}).onfinish=()=>ghost.remove()
 }
}
if(typeof document!=='undefined')render()
