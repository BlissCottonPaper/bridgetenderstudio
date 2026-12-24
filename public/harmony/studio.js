const studio=document.createElement('div')
studio.id='studio-menu'
studio.className='bt-bar'
studio.innerHTML=`<div class="bt-row" role="navigation" aria-label="Primary">
<a href="/" class="bt-brand" aria-label="BridgeTender Studio - home"><img src="/favicon-64x64.png" width="36" height="36" alt="">BridgeTender</a>
<button id="bt-toggle" type="button" aria-expanded="false" aria-controls="bt-links">Menu</button>
<div id="bt-links"><a href="/">Home</a><a href="/our-work">Our Work</a><a href="/play" aria-current="page">Play</a><a href="/lantern">Lantern<span>Waitlist</span></a><a href="/work-with-us">Work With Us</a><a href="/the-studio">The Studio</a><a class="bt-action" href="/lantern#beta">Join the Waitlist</a></div>
</div>`
document.body.prepend(studio)
const menuButton=studio.querySelector('button')
function toggleStudio(open){
 menuButton.setAttribute('aria-expanded',String(open))
 menuButton.textContent=open?'Close':'Menu'
}
menuButton.onclick=()=>toggleStudio(menuButton.getAttribute('aria-expanded')!=='true')
studio.onkeydown=e=>{if(e.key==='Escape'){toggleStudio(false);menuButton.focus()}}
