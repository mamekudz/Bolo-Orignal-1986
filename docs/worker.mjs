const EXPECTED_RELEASE="2.8.3-4e1a6a37-c6ac-430f-8d92-fb9b4997f7e2";
import {LoadBytes,ImportKey} from './vendor/browser.mjs?release=2.8.3-4e1a6a37-c6ac-430f-8d92-fb9b4997f7e2';
const base=new URL('./',import.meta.url),game=new URL('game/'+EXPECTED_RELEASE+'/',base),pending=new Map();let release;
async function Manifest(){if(!release)release=(async()=>{const r=await fetch(new URL('manifest.json?release='+encodeURIComponent(EXPECTED_RELEASE),base),{cache:'no-store'});if(!r.ok)throw Error('Manifest unavailable');const m=await r.json();if(m.release!==EXPECTED_RELEASE||m.schema!==1||m.access!=='public-anonymous')throw Error('Invalid public manifest');const key=await ImportKey(Uint8Array.from(atob(m.key),c=>c.charCodeAt(0)));return {m,key};})().catch(error=>{release=null;throw error;});return release;}
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 for(const client of await self.clients.matchAll({type:'window'})){
  const url=new URL(client.url);
  if(url.origin===base.origin&&url.pathname.startsWith(new URL('game/',base).pathname)&&!url.pathname.startsWith(game.pathname)){
   const target=new URL(base);target.search=url.search;target.hash=url.hash;await client.navigate(target.href);
  }
 }
})()));
async function Serve(request){
 const url=new URL(request.url),name=decodeURIComponent(url.pathname.slice(game.pathname.length))||'index.html';
 const {m,key}=await Manifest(),entry=m.files[name];
 if(!entry||entry.metadata.packageId!==name||entry.metadata.release!==m.release||!/^packages\/[a-f0-9]{64}\.mux$/.test(entry.file))return new Response('Not found',{status:404});
 if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
 if(!pending.has(name))pending.set(name,(async()=>{
  const response=await fetch(new URL(entry.file,base));
  // Content-Length describes the compressed HTTP representation. Fetch exposes
  // decoded bytes; incompressible encrypted files can grow when a CDN gzips them.
  const headers=new Headers(response.headers);
  if(headers.get('content-encoding')&&headers.get('content-encoding')!=='identity')headers.delete('content-length');
  const decoded=new Response(response.body,{status:response.status,statusText:response.statusText,headers});
  const r=await LoadBytes(decoded,{key,policy:'encrypted',expected:entry.metadata,maxBytes:entry.bytes});return r.bytes;
 })());
 let bytes;try{bytes=await pending.get(name);if(bytes.length>4*1024*1024)pending.delete(name);while(pending.size>32)pending.delete(pending.keys().next().value);}catch(error){pending.delete(name);throw error;}
 const headers={'Content-Type':entry.metadata.contentType,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'};
 const range=request.headers.get('range');if(range){const match=/^bytes=(\d+)-(\d*)$/.exec(range);if(!match)return new Response(null,{status:416});const start=Number(match[1]),end=match[2]?Math.min(Number(match[2]),bytes.length-1):bytes.length-1;if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.length}});headers['Content-Range']=`bytes ${start}-${end}/${bytes.length}`;return new Response(request.method==='HEAD'?null:bytes.slice(start,end+1),{status:206,headers});}
 return new Response(request.method==='HEAD'?null:bytes.slice(),{headers});
}
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url),virtual=new URL('game/',base);
 if(url.origin!==base.origin||!url.pathname.startsWith(virtual.pathname))return;
 if(event.request.mode==='navigate'){
  event.respondWith((async()=>{
   const target=new URL(base);target.search=url.search;target.hash=url.hash;
   if(!url.pathname.startsWith(game.pathname))return Response.redirect(target.href,302);
   try{
    const response=await fetch(new URL('manifest.json',base),{cache:'no-store'});
    if(response.ok&&(await response.json()).release!==EXPECTED_RELEASE)return Response.redirect(target.href,302);
    return await Serve(event.request);
   }catch{return new Response('<!doctype html><meta charset="utf-8"><p>Game package unavailable. / Spielpaket nicht verfügbar.</p><a href="'+target.href.replaceAll('&','&amp;').replaceAll('"','&quot;')+'">Reload game / Spiel neu laden</a>',{status:502,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});}
  })());
 }else if(url.pathname.startsWith(game.pathname))event.respondWith(Serve(event.request).catch(()=>new Response('Unable to authenticate this game package.',{status:502,headers:{'X-Mu-Authentication-Failed':'1'}})));
});
