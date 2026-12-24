import {scope,throttle} from '../../lib/harmony-guard'
import {notify} from '../../lib/harmony-notify'
const modes=['Within','Between','Beside','Across','Among']
export async function onRequestPost(context){
 const {request,env}=context
 const prefix=scope(request)
 if(!prefix)return new Response(null,{status:403})
 if(!env.DB)return new Response(null,{status:503})
 let raw=await request.text()
 if(raw.length>4096)return new Response(null,{status:413})
 let x;try{x=JSON.parse(raw)}catch{}
 const bad=()=>new Response(null,{status:400})
 if(!x||typeof x!=='object')return bad()
 const {mode,event}=x,db=env.DB
 if(event==='feedback'){
 if(!modes.includes(mode)||x.website!==''||typeof x.note!=='string'||!x.note.trim()||x.note.length>1000)return bad()
 if(!await throttle(db,request,prefix))return new Response(null,{status:429})
 const f=prefix+'_feedback'
 await db.prepare('CREATE TABLE IF NOT EXISTS '+f+' (mode TEXT,note TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP)').run()
 await db.prepare('INSERT INTO '+f+'(mode,note) VALUES(?,?)').bind(mode,x.note.trim()).run()
 notify(context,prefix,{kind:'feedback',mode,note:x.note.trim()})
 return Response.json({ok:true})
 }
 if(Object.keys(x).length!==2||!['visit','start','finish'].includes(event)||(!modes.includes(mode)&&!(event==='visit'&&mode==='All')))return bad()
 const t=prefix+'_counts'
 await db.prepare('CREATE TABLE IF NOT EXISTS '+t+' (day TEXT,mode TEXT,event TEXT,total INTEGER,PRIMARY KEY(day,mode,event))').run()
 let row=await db.prepare("INSERT INTO "+t+" VALUES(date('now'),?,?,1) ON CONFLICT(day,mode,event) DO UPDATE SET total=total+1 RETURNING total").bind(mode,event).first()
 return Response.json(prefix==='harmony'?{ok:true}:{ok:true,total:row.total})
}
