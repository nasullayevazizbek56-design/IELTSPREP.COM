import {put,list,del} from '@vercel/blob';
async function all(){const out=[];let cursor;do{const r=await list({prefix:'mocks/',cursor});out.push(...r.blobs);cursor=r.cursor}while(cursor);return out}
export default async function handler(req,res){
 try{
  if(req.method==='GET'){
   const latest={};for(const b of (await all()).sort((a,b)=>a.pathname.localeCompare(b.pathname)))latest[b.pathname.split('/')[1]]=b.url;
   return res.json(await Promise.all(Object.values(latest).map(u=>fetch(u).then(r=>r.json()))));
  }
  if(!process.env.ADMIN_PASSWORD||req.headers['x-admin']!==encodeURIComponent(process.env.ADMIN_PASSWORD))return res.status(401).json({error:'Parol noto‘g‘ri'});
  if(req.method==='PUT')return res.json({ok:true});
  const id=String((req.method==='DELETE'?req.query.id:req.body?.id)||'');
  if(!/^[a-z0-9-]{1,40}$/.test(id))return res.status(400).json({error:'ID xato'});
  const old=(await all()).filter(b=>b.pathname.startsWith(`mocks/${id}/`)).map(b=>b.url);
  if(req.method==='POST')await put(`mocks/${id}/${Date.now()}.json`,JSON.stringify(req.body),{access:'public',contentType:'application/json'});
  if(old.length)await del(old);
  res.json({ok:true});
 }catch(e){console.error(e);res.status(500).json({error:'Server xatosi. Blob ulanganini tekshiring.'})}
}
