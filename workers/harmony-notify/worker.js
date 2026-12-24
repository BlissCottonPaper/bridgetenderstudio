// Cloudflare Worker "harmony-notify": emails the studio about each new Harmony note, Harmony signup or Lantern waitlist signup.
// Only the site's own functions can reach it (service binding NOTIFY). It has no public address.
// Settings live in Cloudflare: EMAIL (send_email binding), NOTIFY_TO, NOTIFY_FROM, NOTIFY_LABEL.
import {EmailMessage} from 'cloudflare:email'

const b64=s=>btoa(Array.from(new TextEncoder().encode(s),c=>String.fromCharCode(c)).join(''))
const when=()=>new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',dateStyle:'full',timeStyle:'short'}).format(new Date())+' Pacific'

export function compose(x){
 const lines=[]
 let subject
 if(x.kind==='feedback'){
  subject='New Harmony feedback: '+x.mode
  lines.push('Mode: '+x.mode,'Time: '+when(),'',x.note)
 }else if(x.kind==='lantern'){
  subject='New Lantern waitlist signup'
  lines.push('Email: '+x.email,'Name: '+(x.name||'not given'),'Time: '+when())
 }else{
  const p=x.profile||{}
  subject='New Harmony signup'+(x.test?' (playtester)':'')
  lines.push('Email: '+x.email,'First name: '+(x.first||'not given'),'Playtester: '+(x.test?'Yes':'No'),'Time: '+when())
  if(x.test)lines.push('','Country: '+p.country,'Time zone: '+p.zone,'Players: '+p.players.join(', '),'Modes: '+p.modes.join(', '),'Format: '+p.format,'Plays games: '+p.frequency,'OK to quote: '+p.quote,'Social: '+(p.social||'not given'),'Followers: '+(p.followers||'not given'),'','About them:',p.about||'not given')
  if(x.repeat)lines.push('','This address was already on the list, so these newer answers are saved only in this email.')
 }
 if(x.preview)subject='[Preview] '+subject
 return {subject,text:lines.join('\n')}
}

// Visitor text only ever goes in the base64 body, never in a header, except a strictly checked Reply-To.
export function mime(m,env,replyTo){
 const body=b64(m.text).replace(/.{76}/g,'$&\r\n')
 return ['From: BridgeTender Studio site <'+env.NOTIFY_FROM+'>','To: '+env.NOTIFY_LABEL,'Reply-To: '+replyTo,'Subject: '+m.subject,'Date: '+new Date().toUTCString().replace('GMT','+0000'),'Message-ID: <'+crypto.randomUUID()+'@bridgetenderstudio.com>','MIME-Version: 1.0','Content-Type: text/plain; charset=utf-8','Content-Transfer-Encoding: base64','',body].join('\r\n')
}

export default {
 async fetch(request,env){
  if(request.method!=='POST')return new Response(null,{status:405})
  const x=await request.json(),m=compose(x)
  const safe=/^[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(x.email||'')
  const raw=mime(m,env,safe?x.email:env.NOTIFY_LABEL)
  let last
  for(const wait of [0,1500,4000]){
   if(wait)await new Promise(r=>setTimeout(r,wait))
   try{
    await env.EMAIL.send(new EmailMessage(env.NOTIFY_FROM,env.NOTIFY_TO,raw))
    return Response.json({ok:true})
   }catch(e){last=e}
  }
  console.error('harmony-notify failed:',last?.code||'',last?.message)
  return Response.json({ok:false,code:last?.code||null,error:String(last?.message||'')},{status:502})
 }
}
