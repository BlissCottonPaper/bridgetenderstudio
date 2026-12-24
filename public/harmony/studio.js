const studio=document.createElement('div')
studio.id='studio-menu'
studio.innerHTML=`<a href="/" class="brand">BridgeTender</a><button aria-expanded="false" aria-controls="studio-links">☰ Menu</button><div role="navigation" aria-label="BridgeTender Studio" id="studio-links"><a href="/">Home</a><a href="/our-work">Our Work</a><a href="/play" aria-current="true">Play</a><a href="/lantern">Lantern</a><a href="/work-with-us">Work With Us</a><a href="/the-studio">The Studio</a><a href="/lantern#beta">Join the Waitlist</a></div>`
document.body.prepend(studio)
const menuButton=studio.querySelector('button')
menuButton.onclick=()=>menuButton.setAttribute('aria-expanded',String(menuButton.getAttribute('aria-expanded')!=='true'))
studio.onkeydown=e=>{if(e.key==='Escape'){menuButton.setAttribute('aria-expanded','false');menuButton.focus()}}
