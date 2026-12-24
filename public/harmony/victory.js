// One lingering wash of lantern light on a player win.
function celebrateHarmony(title){
  if(!title || title.dataset.lit)return
  title.dataset.lit='true'
  title.style.textShadow='0 0 16px #efb84e88'
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  if(title.closest('#prompt')){
    title.style.cssText+=';border-block:1px solid #d5ae68;padding:12px 0;font-size:clamp(23px,4vw,36px);color:#ffdf92'
    title.scrollIntoView({block:'nearest',behavior:reduced?'instant':'smooth'})
  }
  if(reduced||!title.animate)return
  const light=document.createElement('div')
  light.id='lantern-light'
  light.setAttribute('aria-hidden','true')
  light.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:20000;background:radial-gradient(ellipse at center,transparent 38%,#e5a74244)'
  document.body.append(light)
  light.animate([{opacity:0},{opacity:1,offset:.25},{opacity:0}],{duration:6800,fill:'forwards'}).onfinish=()=>light.remove()
  for(let i=0;i<78;i++){
    const spark=document.createElement('i')
    const size=3+Math.random()*6
    spark.style.cssText='position:absolute;border-radius:50%;background:#fff3bd;box-shadow:0 0 7px 2px #f8b841,0 0 19px #ffc764;opacity:0'
    Object.assign(spark.style,{left:Math.random()*100+'%',top:15+Math.random()*90+'%',width:size+'px',height:size+'px'})
    light.append(spark)
    spark.animate([{opacity:0,transform:'translateY(0) scale(.3)'},{opacity:.95,offset:.35},{opacity:0,transform:'translate('+ (Math.random()*80-40)+'px,-18vh) scale(.4)'}],{duration:2200+Math.random()*1200,delay:Math.random()*3300,easing:'ease-out'})
  }
}

// Clears the glow or the snow so the next game can earn its own.
function dimHarmony(title){
  document.getElementById('lantern-light')?.remove()
  document.getElementById('river-snow')?.remove()
  if(!title||!title.dataset.lit)return
  delete title.dataset.lit
  title.removeAttribute('style')
}

// Quiet snow when the game ends without your win. Plays once per game.
function snowfall(title){
 if(!title||title.dataset.lit)return
 title.dataset.lit='true'
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 title.style.cssText='border-block:1px solid #aac7ce77;padding:12px 0;font-size:clamp(20px,3vw,30px);color:#e2f2f6'
 title.scrollIntoView({block:'nearest',behavior:reduced?'instant':'smooth'})
 if(reduced||!title.animate||document.getElementById('river-snow'))return
 const snow=document.createElement('div')
 snow.id='river-snow'
 snow.setAttribute('aria-hidden','true')
 snow.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:20000;background:linear-gradient(#c6e4ff19,transparent)'
 document.body.append(snow)
 snow.animate([{opacity:0},{opacity:1,offset:.16},{opacity:1,offset:.65},{opacity:0}],6500).onfinish=()=>snow.remove()
 for(let i=0;i<Math.min(86,innerWidth/11);i++){
   const dot=document.createElement('i'), size=2+Math.random()*3
   dot.style.cssText='position:absolute;border-radius:50%;background:#eaf7ff;box-shadow:0 0 5px #b8dfff88;opacity:0'
   Object.assign(dot.style,{left:Math.random()*100+'%',top:Math.random()*90-10+'%',width:size+'px',height:size+'px'})
   snow.append(dot)
   dot.animate([{transform:'translate(0,0)',opacity:0},{opacity:.7,offset:.25},{transform:'translate(15px,15vh)',offset:.5,opacity:.56},{transform:'translate(-6px,30vh)',opacity:0}],{duration:4200+Math.random()*2000,delay:Math.random()*1600})
 }
}
