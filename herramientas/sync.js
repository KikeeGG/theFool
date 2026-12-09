(async()=>{
if(!/(^|\.)tiktok\.com$/.test(location.hostname)){alert('Abre tiktok.com, ve a tu perfil > Favoritos > Sonidos y pulsa el botón ahí.');return}
if(window.__fool)return;window.__fool=1;
const box=document.createElement('div');
box.style.cssText='position:fixed;z-index:2147483647;right:16px;bottom:16px;width:310px;padding:14px 16px;border-radius:14px;background:#000;color:#fff;font:14px/1.45 -apple-system,Segoe UI,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.6);border:1px solid #333';
const say=h=>{box.innerHTML='<b style="font-size:15px">the fool · sincronizar</b><div style="margin-top:6px;color:#ccc">'+h+'</div>'};
const end=h=>{say(h+'<div style="margin-top:10px;text-align:right"><button style="background:#fff;color:#000;border:0;border-radius:99px;padding:6px 14px;font-weight:700;cursor:pointer">Cerrar</button></div>');box.querySelector('button').onclick=()=>{box.remove();window.__fool=0}};
document.body.appendChild(box);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const KEY='thefool.exportados';let hechos=new Set();try{hechos=new Set(JSON.parse(localStorage.getItem(KEY)||'[]'))}catch(e){}

say('Buscando tus sonidos guardados…');
const ids=new Set();let sin=0,ult=0;
while(sin<4){
  document.querySelectorAll('a[href*="/music/"]').forEach(a=>{const m=a.href.match(/(\d{15,})/);if(m)ids.add(m[1])});
  window.scrollTo(0,document.body.scrollHeight);
  document.querySelectorAll('*').forEach(el=>{if(el.scrollHeight>el.clientHeight+50&&/auto|scroll/.test(getComputedStyle(el).overflowY))el.scrollTop=el.scrollHeight});
  await sleep(1500);
  if(ids.size===ult)sin++;else{sin=0;ult=ids.size;say('Buscando… '+ids.size+' sonidos')}
}
if(!ids.size){end('No he encontrado sonidos. ¿Estás en tu perfil > Favoritos > <b>Sonidos</b>?');return}
let lista=[...ids].filter(id=>!hechos.has(id));
if(!lista.length){if(confirm('Ya habías exportado tus '+ids.size+' sonidos. ¿Exportarlos todos otra vez?'))lista=[...ids];else{end('No hay sonidos nuevos desde la última vez.');return}}

const files=[],meta=[];let fallos=0;
const limpiar=s=>(s||'').replace(/[\\/:*?"<>|]+/g,'').trim().slice(0,70)||'audio';
for(const [i,id] of lista.entries()){
  say('Descargando '+(i+1)+' de '+lista.length+'…'+(fallos?' ('+fallos+' fallidos)':''));
  try{
    const m=(await(await fetch('/api/music/detail/?musicId='+id+'&aid=1988',{credentials:'include'})).json())?.musicInfo?.music;
    if(!m||!m.playUrl)throw 0;
    const r=await fetch(m.playUrl);if(!r.ok)throw 0;
    const data=new Uint8Array(await r.arrayBuffer());
    const ext=/mp4|m4a|aac/.test(r.headers.get('content-type')||'')?'m4a':'mp3';
    const nombre=limpiar(m.authorName)+' - '+limpiar(m.title)+' - '+id+'.'+ext;
    files.push({name:nombre,data});
    const item={id,titulo:m.title,autor:m.authorName,duracion:m.duration,archivo:nombre};
    try{const cu=m.coverLarge||m.coverMedium||m.coverThumb;if(cu){const c=await fetch(cu);if(c.ok){files.push({name:'portadas/'+id+'.jpg',data:new Uint8Array(await c.arrayBuffer())});item.portada_archivo='portadas/'+id+'.jpg'}}}catch(e){}
    meta.push(item);hechos.add(id);
  }catch(e){fallos++}
  await sleep(1200);
}
if(!meta.length){end('No se pudo descargar ningún audio ('+fallos+' fallidos). Cuéntaselo a Claude.');window.__fool=0;return}
files.push({name:'biblioteca.json',data:new TextEncoder().encode(JSON.stringify(meta,null,1))});

say('Empaquetando…');
const T=new Uint32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;return c>>>0});
const crc=d=>{let c=-1;for(let i=0;i<d.length;i++)c=T[(c^d[i])&255]^(c>>>8);return(c^-1)>>>0};
const parts=[],cen=[];let off=0;const te=new TextEncoder();
for(const f of files){
  const nm=te.encode(f.name),c=crc(f.data),n=f.data.length;
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,n,true);h.setUint32(22,n,true);h.setUint16(26,nm.length,true);
  parts.push(h,nm,f.data);
  const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x0800,true);e.setUint16(14,0x21,true);e.setUint32(16,c,true);e.setUint32(20,n,true);e.setUint32(24,n,true);e.setUint16(28,nm.length,true);e.setUint32(42,off,true);
  cen.push(e,nm);off+=30+nm.length+n;
}
const cs=cen.reduce((s,x)=>s+x.byteLength,0);
const z=new DataView(new ArrayBuffer(22));z.setUint32(0,0x06054b50,true);z.setUint16(8,files.length,true);z.setUint16(10,files.length,true);z.setUint32(12,cs,true);z.setUint32(16,off,true);
const d=new Date(),fecha=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([...parts,...cen,z],{type:'application/zip'}));a.download='the-fool-'+fecha+'.zip';document.body.appendChild(a);a.click();a.remove();
try{localStorage.setItem(KEY,JSON.stringify([...hechos]))}catch(e){}
end('Listo: <b>'+meta.length+'</b> audio'+(meta.length>1?'s':'')+' en <b>the-fool-'+fecha+'.zip</b>'+(fallos?' · '+fallos+' fallidos':'')+'.<br>Pásalo al iPhone e impórtalo en la app desde el menú.');
})();
