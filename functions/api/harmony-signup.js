import {scope,throttle} from '../../lib/harmony-guard'
import {notify} from '../../lib/harmony-notify'
export async function onRequestPost(context){
 const {request,env}=context
 const prefix=scope(request),table=prefix+'_signups'
 if(!prefix)return new Response(null,{status:403})
 const bad=()=>Response.json({ok:false},{status:400})
 if(!request.headers.get('Content-Type')?.startsWith('application/json')||+request.headers.get('content-length')>8192)return bad()
 let x=await request.json().catch(()=>null)
 if(!x||typeof x.email!=='string'||x.email.length>254||!/^\S+@[^@\s]+\.[^@\s]+$/.test(x.email)||x.test!==undefined&&x.test!=='on')return bad()
 if(x.website!==''||x.email.includes('..'))return bad()
 let profile={},test=x.test==='on'
 if(typeof x.first!=='string'||x.first.length>70)return bad()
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
 await env.DB.prepare('CREATE TABLE IF NOT EXISTS '+table+' (email TEXT PRIMARY KEY, first_name TEXT, playtest INTEGER, profile TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)').run()
 const saved=await env.DB.prepare('INSERT OR IGNORE INTO '+table+'(email,first_name,playtest,profile) VALUES(?,?,?,?)').bind(x.email.trim().toLowerCase(),x.first.trim(),+test,JSON.stringify(profile)).run()
 const stored=await env.DB.prepare('SELECT 1 AS present FROM '+table+' WHERE email=?').bind(x.email.trim().toLowerCase()).first()
 const added=saved.meta?.changes===1
 if(stored&&(added||test))notify(context,prefix,{kind:'signup',email:x.email.trim().toLowerCase(),first:x.first.trim(),test,profile,repeat:!added})
 return Response.json({ok:!!stored})
}
