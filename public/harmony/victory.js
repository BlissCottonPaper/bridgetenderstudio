// One short wash of lantern light on a player win.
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
  light.animate([{opacity:0},{opacity:1,offset:.25},{opacity:0}],{duration:3100,fill:'forwards'}).onfinish=()=>light.remove()
  for(let i=0;i<48;i++){
    const spark=document.createElement('i')
    const size=3+Math.random()*6
    spark.style.cssText='position:absolute;border-radius:50%;background:#fff3bd;box-shadow:0 0 7px 2px #f8b841,0 0 19px #ffc764;opacity:0'
    Object.assign(spark.style,{left:Math.random()*100+'%',top:15+Math.random()*90+'%',width:size+'px',height:size+'px'})
    light.append(spark)
    spark.animate([{opacity:0,transform:'translateY(0) scale(.3)'},{opacity:.95,offset:.35},{opacity:0,transform:'translate('+ (Math.random()*80-40)+'px,-18vh) scale(.4)'}],{duration:1400+Math.random()*850,delay:Math.random()*700,easing:'ease-out'})
  }
}
