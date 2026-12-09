(async()=>{
if(!/(^|\.)tiktok\.com$/.test(location.hostname)){alert('Abre tiktok.com con tu sesión iniciada y pulsa el botón ahí.');return}
if(window.__fool)return;window.__fool=1;
const box=document.createElement('div');
box.style.cssText='position:fixed;z-index:2147483647;right:16px;bottom:16px;width:320px;padding:14px 16px;border-radius:14px;background:#000;color:#fff;font:14px/1.45 -apple-system,Segoe UI,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.6);border:1px solid #333';
const say=h=>{box.innerHTML='<b style="font-size:15px">the fool · sincronizar</b><div style="margin-top:6px;color:#ccc">'+h+'</div>'};
const end=h=>{say(h+'<div style="margin-top:10px;text-align:right"><button style="background:#fff;color:#000;border:0;border-radius:99px;padding:6px 14px;font-weight:700;cursor:pointer">Cerrar</button></div>');box.querySelector('button').onclick=()=>{box.remove()};window.__fool=0};
document.body.appendChild(box);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

let secUid=null;
try{secUid=JSON.parse(document.getElementById('__UNIVERSAL_DATA_FOR_REHYDRATION__').textContent).__DEFAULT_SCOPE__['webapp.app-context'].user.secUid}catch(e){}
if(!secUid){end('No veo tu sesión. Inicia sesión en TikTok, recarga la página y vuelve a pulsar el botón.');return}

const KEY='thefool.exportados';let hechos=new Set();try{hechos=new Set(JSON.parse(localStorage.getItem(KEY)||'[]'))}catch(e){}

say('Leyendo tus sonidos guardados…');
const todos=[];let cursor=0;
try{
  for(let p=0;p<100;p++){
    const j=await(await fetch('/api/user/collect/music_list/?aid=1988&count=30&cursor='+cursor+'&secUid='+encodeURIComponent(secUid),{credentials:'include'})).json();
    for(const x of(j.musicList||[]))if(x&&x.music)todos.push(x.music);
    say('Leyendo tus sonidos guardados… '+todos.length);
    if(!j.hasMore||!(j.musicList||[]).length)break;
    cursor=j.cursor;await sleep(800);
  }
}catch(e){end('TikTok no ha devuelto la lista de sonidos. Recarga la página y prueba otra vez.');return}
if(!todos.length){end('No he encontrado sonidos guardados en tu cuenta.');return}

const vistos=new Set(),unicos=todos.filter(m=>m.id&&!vistos.has(m.id)&&vistos.add(m.id));
let lista=unicos.filter(m=>!hechos.has(String(m.id)));
if(!lista.length){if(confirm('Ya habías exportado tus '+unicos.length+' sonidos. ¿Exportarlos todos otra vez?'))lista=unicos;else{end('No hay sonidos nuevos desde la última vez.');return}}

const datos=lista.map(m=>({id:String(m.id),titulo:m.title||'',autor:m.authorName||'',duracion:m.duration||0,audio:m.playUrl||'',portada:m.coverLarge||m.coverMedium||m.coverThumb||''})).filter(m=>m.audio);
const d=new Date(),f=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'_'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(datos,null,1)],{type:'application/json'}));a.download='the-fool-lista-'+f+'.json';document.body.appendChild(a);a.click();a.remove();
for(const m of datos)hechos.add(m.id);
try{localStorage.setItem(KEY,JSON.stringify([...hechos]))}catch(e){}
end('Lista lista: <b>'+datos.length+'</b> sonido'+(datos.length!==1?'s':'')+' nuevo'+(datos.length!==1?'s':'')+' de '+unicos.length+' guardados.<br><br>Ahora, <b>en los próximos minutos</b>, haz doble clic en <b>the-fool.bat</b> para descargar los audios.');
})();
