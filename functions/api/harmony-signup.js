import {scope,throttle} from '../../lib/harmony-guard'
import {notify} from '../../lib/harmony-notify'
export async function onRequestPost(context){
 const {request,env}=context
 const prefix=scope(request),table=prefix+'_signups'
 if(!prefix)return new Response(null,{status:403})
 const bad=()=>Response.json({ok:false},{status:400})
 if(!request.headers.get('Content-Type')?.startsWith('application/json')||+request.headers.get('content-length')>8192)return bad()
 let x=await request.json().catch(()=>null)
 if(!x||typeof x.email!=='string'||x.email.length>254||!/^\S+@[^@\s]+\.[^@\s]+$/.test(x.email)||x.test!==undefined&&x.test!=='on'||x.kickstarter!==undefined&&x.kickstarter!=='on')return bad()
 if(x.website!==''||x.email.includes('..'))return bad()
 let profile={},test=x.test==='on',kickstarter=x.kickstarter==='on'
 if(typeof x.first!=='string'||x.first.length>70)return bad()
 const email=x.email.trim().toLowerCase(),first=x.first.trim()
 if(test){
 if(x.adult!=='on'||!['Yes','No'].includes(x.quote)||!['Online','Printed copy','Both'].includes(x.format)||!['Daily','Weekly','Monthly','Less often','New to games'].includes(x.frequency))return bad()
 for(let [k,list] of Object.entries({players:['Solo','With 2','With 3','With 4'],modes:['Within','Between','Beside','Across','Among']})){
 if(!Array.isArray(x[k])||!x[k].length||x[k].length>list.length||x[k].some(v=>!list.includes(v)))return bad()
 profile[k]=x[k]}
 for(let [k,n] of Object.entries({country:80,zone:80,about:400,social:100,followers:24})){
 if(typeof x[k]!=='string'||x[k].length>n||(['country','zone'].includes(k)&&!x[k].trim()))return bad()
 profile[k]=x[k].trim()}
 Object.assign(profile,{adult:true,quote:x.quote,format:x.format,frequency:x.frequency})
 }
 if(!env.DB)return Response.json({ok:false,error:'missing binding'},{status:503})
 if(!await throttle(env.DB,request,prefix))return new Response(null,{status:429})
 // kickstarter: 1 = tell them when it's on Kickstarter, 0 = asked and left unticked, empty = signed up before the box existed.
 await env.DB.prepare('CREATE TABLE IF NOT EXISTS '+table+' (email TEXT PRIMARY KEY, first_name TEXT, playtest INTEGER, profile TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP, kickstarter INTEGER)').run()
 const insert=()=>env.DB.prepare('INSERT OR IGNORE INTO '+table+'(email,first_name,playtest,profile,kickstarter) VALUES(?,?,?,?,?)').bind(email,first,+test,JSON.stringify(profile),+kickstarter).run()
 const saved=await insert().catch(async e=>{
  // A table made before the box existed gets the column once, then the signup is saved as usual.
  if(!/no column named kickstarter/i.test(e.message))throw e
  await env.DB.prepare('ALTER TABLE '+table+' ADD COLUMN kickstarter INTEGER').run().catch(e=>{if(!/duplicate column/i.test(e.message))throw e})
  return insert()
 })
 const added=saved.meta?.changes===1
 // Someone already on the list keeps their first signup, but a new Kickstarter yes is recorded. An unticked box never undoes one.
 const joined=!added&&kickstarter&&(await env.DB.prepare('UPDATE '+table+' SET kickstarter=1 WHERE email=? AND kickstarter IS NOT 1').bind(email).run()).meta?.changes===1
 const stored=await env.DB.prepare('SELECT kickstarter FROM '+table+' WHERE email=?').bind(email).first()
 // The mailer prints the first name on a line of its own, so the Kickstarter line goes right under it.
 const news='Kickstarter news: '+(stored?.kickstarter===1?'Yes':'No')+(joined?' (already on the list, now added to their signup)':'')
 if(stored&&(added||joined||test))notify(context,prefix,{kind:'signup',email,first:(first||'not given')+'\n'+news,test,profile,repeat:!added&&test})
 return Response.json({ok:!!stored})
}
