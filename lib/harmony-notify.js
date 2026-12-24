// Emails the studio after a note or signup is saved. It runs after the reply to the visitor,
// and a failure here never reaches them: the saved row is the record.
export function notify(context,prefix,data){
 const {env}=context
 if(!env.NOTIFY)return
 try{
  context.waitUntil(env.NOTIFY.fetch('https://harmony-notify/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,preview:prefix!=='harmony'})})
   .then(r=>{if(!r.ok)console.error('harmony notify status',r.status)})
   .catch(e=>console.error('harmony notify',e&&e.message)))
 }catch(e){console.error('harmony notify',e&&e.message)}
}
