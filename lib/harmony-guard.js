export function scope(request){
 const u=new URL(request.url)
 if(request.headers.get('Origin')!==u.origin||!request.headers.get('Content-Type')?.startsWith('application/json'))return null
 if(['bridgetenderstudio.com','www.bridgetenderstudio.com'].includes(u.hostname))return 'harmony'
 if(u.hostname.endsWith('.bridgetenderstudio.pages.dev'))return 'harmony_preview'
 return null
}
export async function throttle(db,request,prefix){
 const hour=Math.floor(Date.now()/3600000)
 const ip=request.headers.get('CF-Connecting-IP')||'local'
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(hour+'|'+ip))
 const key=Array.from(new Uint8Array(digest)).join('-')
 const table=prefix+'_form_limits'
 await db.prepare('CREATE TABLE IF NOT EXISTS '+table+' (bucket TEXT PRIMARY KEY, hour INTEGER, hits INTEGER)').run()
 await db.prepare('DELETE FROM '+table+' WHERE hour < ?').bind(hour).run()
 const row=await db.prepare('INSERT INTO '+table+' VALUES (?,?,1) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits').bind(key,hour).first()
 return row.hits<=20
}
