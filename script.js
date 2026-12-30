// ===== MEJORAS POUGAME =====
// PouGame Extra: 3D, triángulos, controles táctiles, ratón, sonido y guardado
function PougameExtra(){
 if(window.__pg3)return;
 const canvas=document.getElementById("game");
 const ctx=canvas.getContext("2d");
 let cam={x:0,y:1.7,z:0,yaw:0,pitch:0},queue=[],audio=null;
 const pointer={x:0,y:0,down:false};
 const joy={x:0,y:0};
 const pressed=new Set();
 let showStick=true,showButtons=true;
 let keys=[],lastKey; // teclas presionadas (en orden) y última tecla
 window.addEventListener("keydown",e=>{
  const t=e.target;
  if(t&&(t.tagName==="TEXTAREA"||t.tagName==="INPUT"||t.isContentEditable))return;
  const k=e.key.toLowerCase();
  if(!keys.includes(k)){keys.push(k);lastKey=k;}
 });
 window.addEventListener("keyup",e=>{const k=e.key.toLowerCase();keys=keys.filter(x=>x!==k);});
 window.addEventListener("blur",()=>keys=[]);

 const hex=c=>{
  const h=String(c??"FFFFFF").replace("#","");
  return /^[0-9a-f]{6}$/i.test(h)?h:"FFFFFF";
 };
 const shade=(c,k)=>{
  const n=parseInt(hex(c),16);
  return `rgb(${(n>>16)*k|0},${(n>>8&255)*k|0},${(n&255)*k|0})`;
 };
 const poly=(p,style)=>{
  ctx.beginPath();
  p.forEach((v,i)=>i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]));
  ctx.closePath();
  ctx.fillStyle=ctx.strokeStyle=style;
  ctx.lineWidth=1;
  ctx.fill();ctx.stroke();
 };
 const toCam=([x,y,z])=>{
  const dx=x-cam.x,dy=y-cam.y,dz=z-cam.z;
  const s=Math.sin(cam.yaw),c=Math.cos(cam.yaw),sp=Math.sin(cam.pitch),cp=Math.cos(cam.pitch);
  const Z=dx*s+dz*c;
  return [dx*c-dz*s,dy*cp-Z*sp,dy*sp+Z*cp];
 };
 const clip=p=>{
  const out=[],N=0.1;
  p.forEach((a,i)=>{
   const b=p[(i+1)%p.length];
   if(a[2]>=N)out.push(a);
   if((a[2]>=N)!==(b[2]>=N)){
    const t=(N-a[2])/(b[2]-a[2]);
    out.push(a.map((v,k)=>v+(b[k]-v)*t));
   }
  });
  return out;
 };
 const add=(pts,color,layer=1)=>{
  const [a,b,c]=pts;
  const u=b.map((v,i)=>v-a[i]),v=c.map((q,i)=>q-a[i]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const len=Math.hypot(...n)||1;
  const light=0.55+0.45*Math.abs((n[0]*.35+n[1]*.85+n[2]*.4)/len);
  queue.push({pts,color:shade(color,light),layer});
 };

 window.__pg3={
  reset(){queue=[];cam={x:0,y:1.7,z:0,yaw:0,pitch:0};showStick=true;showButtons=true;keys=[];lastKey=undefined;},
  currentKey(){return keys[keys.length-1];},
  lastKey(){return lastKey;},
  setStick(v){showStick=!!v;},
  setButtons(v){showButtons=!!v;},
  joystick(){return joy;},
  button(name){return name?pressed.has(name):pressed.size>0;},
  camera(x,y,z,yaw,pitch){cam={x,y,z,yaw,pitch};},
  sky(color){ctx.fillStyle="#"+hex(color);ctx.fillRect(0,0,canvas.width,canvas.height);},
  triangle(ax,ay,az,bx,by,bz,cx,cy,cz,color){add([[ax,ay,az],[bx,by,bz],[cx,cy,cz]],color);},
  box(x,y,z,w,h,d,color){
   const p=[];
   for(let i=0;i<8;i++)p.push([x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?d:-d)/2]);
   [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]]
    .forEach(f=>add(f.map(i=>p[i]),color));
  },
  pyramid(x,y,z,size,height,color){
   const s=size/2,b=[[x-s,y,z-s],[x+s,y,z-s],[x+s,y,z+s],[x-s,y,z+s]],top=[x,y+height,z];
   b.forEach((a,i)=>add([a,b[(i+1)%4],top],color));
  },
  floor(n,c1,c2){
   n=Math.min(n||10,20);
   const ox=Math.round(cam.x/2)*2,oz=Math.round(cam.z/2)*2;
   for(let i=-n;i<n;i++)for(let j=-n;j<n;j++){
    const x=ox+i*2,z=oz+j*2;
    add([[x,0,z],[x+2,0,z],[x+2,0,z+2],[x,0,z+2]],((x+z)/2)%2?c1:c2,0);
   }
  },
  render(){
   const f=canvas.height*0.9;
   queue.map(q=>{
    const p=clip(q.pts.map(toCam));
    return {p,color:q.color,layer:q.layer,depth:p.reduce((s,v)=>s+Math.hypot(...v),0)/p.length};
   }).filter(q=>q.p.length>2)
     .sort((a,b)=>a.layer-b.layer||b.depth-a.depth)
     .forEach(q=>poly(q.p.map(v=>[canvas.width/2+v[0]*f/v[2],canvas.height/2-v[1]*f/v[2]]),q.color));
   queue=[];
  },
  triangle2d(x1,y1,x2,y2,x3,y3,color){
   poly([[x1,y1],[x2,y2],[x3,y3]].map(([x,y])=>[(x+1)*canvas.width/2,(1-y)*canvas.height/2]),"#"+hex(color));
  },
  pointer(){return pointer;},
  beep(freq,ms){
   audio=audio||new (window.AudioContext||window.webkitAudioContext)();
   audio.resume();
   const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime,d=(ms||150)/1000;
   o.type="square";o.frequency.value=freq||440;
   g.gain.setValueAtTime(0.08,t);
   g.gain.exponentialRampToValueAtTime(0.001,t+d);
   o.connect(g).connect(audio.destination);
   o.start();o.stop(t+d);
  },
  save(k,v){try{localStorage.setItem("pg:"+document.title+":"+k,v);}catch(e){}},
  load(k){try{return localStorage.getItem("pg:"+document.title+":"+k)??undefined;}catch(e){}}
 };

 // Lua que se añade justo después de la API pougame
 window.__pg_addon=`
do
 local g = require("js").global
 onLoad, onUpdate, onDraw = nil, nil, nil
 for k in pairs(package.preload) do package.preload[k]=nil; package.loaded[k]=nil end
 g.__pg3:reset()
 d3, input, sound, storage = {}, {}, {}, {}
 d3.camera = function(x,y,z,yaw,pitch) g.__pg3:camera(x,y,z,yaw or 0,pitch or 0) end
 d3.sky = function(c) g.__pg3:sky(c) end
 d3.box = function(x,y,z,w,h,d,c) g.__pg3:box(x,y,z,w,h,d,c) end
 d3.pyramid = function(x,y,z,s,h,c) g.__pg3:pyramid(x,y,z,s,h,c) end
 d3.triangle = function(...) g.__pg3:triangle(...) end
 d3.floor = function(n,a,b) g.__pg3:floor(n,a,b) end
 d3.render = function() g.__pg3:render() end
 sound.beep = function(f,ms) g.__pg3:beep(f,ms) end
 storage.save = function(k,v) g.__pg3:save(tostring(k),tostring(v)) end
 storage.load = function(k) return g.__pg3:load(tostring(k)) end

 input.triangle = function(...) g.__pg3:triangle2d(...) end
 input.pointer = function() local p=g.__pg3:pointer(); return p.x,p.y,p.down end

 -- input.mousex, input.mousey, input.mousedown (sin paréntesis)
 setmetatable(input, {__index = function(_, k)
  if k == "mousex" then return g.__pg3:pointer().x end
  if k == "mousey" then return g.__pg3:pointer().y end
  if k == "mousedown" then return g.__pg3:pointer().down end
 end})

 -- Zona invisible: 4 esquinas en orden (8 números) o 2 esquinas opuestas (4 números)
 input.mouseIn = function(x1,y1,x2,y2,x3,y3,x4,y4)
  local mx, my = input.mousex, input.mousey
  if not x3 then
   return mx >= math.min(x1,x2) and mx <= math.max(x1,x2)
      and my >= math.min(y1,y2) and my <= math.max(y1,y2)
  end
  local p = {{x1,y1},{x2,y2},{x3,y3},{x4,y4}}
  local dentro, j = false, 4
  for i = 1, 4 do
   local a, b = p[i], p[j]
   if (a[2] > my) ~= (b[2] > my)
      and mx < (b[1]-a[1]) * (my-a[2]) / (b[2]-a[2]) + a[1] then
    dentro = not dentro
   end
   j = i
  end
  return dentro
 end

 -- input.joystick() devuelve x, y; input.joystick("left") devuelve true/false
 input.joystick = function(dir)
  local s = g.__pg3:joystick()
  if dir == nil then return s.x, s.y end
  if dir == "left" then return s.x < -0.35 end
  if dir == "right" then return s.x > 0.35 end
  if dir == "up" then return s.y > 0.35 end
  if dir == "down" then return s.y < -0.35 end
  return false
 end

 -- input.button("left" | "right" | "jump"); sin nombre: cualquiera
 input.button = function(name) return g.__pg3:button(name or "") end

 input.controls = function(v)
  g.__pg3:setStick(v ~= false)
  g.__pg3:setButtons(v ~= false)
 end

 -- Teclado: tecla presionada ahora y última tecla presionada (o nil)
 pougame.keyboard.current = function() return g.__pg3:currentKey() end
 pougame.keyboard.last = function() return g.__pg3:lastKey() end

 pougame.input = input
 pougame.sys.setJoystick = function(v) g.__pg3:setStick(v ~= false) end
 pougame.sys.setButtons = function(v) g.__pg3:setButtons(v ~= false) end
end
`;

 // Editor: añade ese Lua sin tocar runGame
 if(typeof createLuaPrefix==="function"){
  const basePrefix=createLuaPrefix;
  createLuaPrefix=()=>basePrefix()+window.__pg_addon;
 }

 // Ratón y toque sobre el escenario
 const move=e=>{
  const r=canvas.getBoundingClientRect();
  const s=Math.min(r.width/canvas.width,r.height/canvas.height);
  const w=canvas.width*s,h=canvas.height*s;
  pointer.x=(e.clientX-r.left-(r.width-w)/2)/w*2-1;
  pointer.y=1-(e.clientY-r.top-(r.height-h)/2)/h*2;
 };
 canvas.style.touchAction="none";
 canvas.addEventListener("pointerdown",e=>{pointer.down=true;move(e);});
 canvas.addEventListener("pointermove",move);
 window.addEventListener("pointerup",()=>pointer.down=false);
 window.addEventListener("pointercancel",()=>pointer.down=false);

 // Joystick (WASD), giro (flechas) y salto (espacio)
 if(matchMedia("(pointer:coarse)").matches){
  const held=new Set();
  const key=(k,on)=>{
   if(on===held.has(k))return;
   on?held.add(k):held.delete(k);
   window.dispatchEvent(new KeyboardEvent(on?"keydown":"keyup",{key:k}));
  };
  const el=(css,text="",parent=document.body)=>{
   const d=document.createElement("div");
   d.style.cssText="touch-action:none;user-select:none;border-radius:50%;background:#80aaff55;color:#fff;display:flex;align-items:center;justify-content:center;"+css;
   d.textContent=text;parent.appendChild(d);return d;
  };
  const box=el("position:fixed;left:0;right:0;bottom:0;background:none;z-index:99;pointer-events:none");
  const base=el("position:absolute;left:16px;bottom:16px;width:120px;height:120px;pointer-events:auto","",box);
  const knob=el("width:48px;height:48px;background:#80aaffcc","",base);
  const stick=e=>{
   const r=base.getBoundingClientRect();
   let x=(e.clientX-r.left-60)/45,y=(e.clientY-r.top-60)/45;
   const m=Math.max(1,Math.hypot(x,y));x/=m;y/=m;
   joy.x=x;joy.y=-y;
   knob.style.transform=`translate(${x*36}px,${y*36}px)`;
   key("w",y<-.35);key("s",y>.35);key("a",x<-.35);key("d",x>.35);
  };
  const release=()=>{joy.x=joy.y=0;knob.style.transform="";["w","a","s","d"].forEach(k=>key(k,false));};
  base.onpointerdown=e=>{base.setPointerCapture(e.pointerId);stick(e);};
  base.onpointermove=e=>{if(base.hasPointerCapture(e.pointerId))stick(e);};
  base.onpointerup=base.onpointercancel=release;
  const buttons=[["arrowleft","left","◀",150],["arrowright","right","▶",16],[" ","jump","⤒",83]].map(([k,name,t,right],i)=>{
   const b=el(`position:absolute;right:${right}px;bottom:${i===2?90:20}px;width:58px;height:58px;pointer-events:auto`,t,box);
   const up=()=>{pressed.delete(name);key(k,false);};
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);pressed.add(name);key(k,true);};
   b.onpointerup=b.onpointercancel=up;
   return {b,up};
  });
  const status=document.getElementById("gameStatus")||document.getElementById("status");
  setInterval(()=>{
   const on=status.textContent.includes("Ejecutando");
   box.style.display=on?"block":"none";
   const stickOn=on&&showStick,buttonsOn=on&&showButtons;
   base.style.display=stickOn?"flex":"none";
   if(!stickOn)release();
   buttons.forEach(({b,up})=>{b.style.display=buttonsOn?"flex":"none";if(!buttonsOn)up();});
  },100);
 }
}
PougameExtra();

// Mete las mejoras en los juegos exportados y publicados
if(typeof projectFiles!=="undefined"){
 const inject=h=>h.includes("function PougameExtra(")?h:
  h.replace(/createLuaPrefix\(\)\+createModules\(\)/,()=>'createLuaPrefix()+(window.__pg_addon||"")+createModules()')
   .replace(/<script>\s*\(async\(\)=>\{/,m=>"<script>("+PougameExtra+")()<\/script>\n"+m);
 const NativeBlob=window.Blob;
 window.Blob=class extends NativeBlob{
  constructor(parts,options){
   const isGame=options?.type?.startsWith("text/html")&&typeof parts?.[0]==="string"&&parts[0].includes("const PROJECT=");
   super(isGame?[inject(parts[0])]:parts,options);
  }
 };
 const nativeFetch=window.fetch.bind(window);
 window.fetch=(url,options)=>{
  if(url==="/api/games"&&options?.method==="POST"){
   const body=JSON.parse(options.body);
   body.html=inject(body.html);
   options={...options,body:JSON.stringify(body)};
  }
  return nativeFetch(url,options);
 };
}

// Solo en el editor: autoguardado, renombrar/borrar (clic derecho o dejar pulsado)
if(typeof projectFiles!=="undefined"&&document.getElementById("fileList"))(async()=>{
 const opening=new URLSearchParams(location.search).has("abrir"); // remix de "Ver por dentro"
 const db=await new Promise((ok,fail)=>{
  const r=indexedDB.open("pougame",1);
  r.onupgradeneeded=()=>r.result.createObjectStore("p");
  r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);
 });
 const store=mode=>db.transaction("p",mode).objectStore("p");
 const saved=await new Promise(ok=>{const r=store("readonly").get("auto");r.onsuccess=()=>ok(r.result);});
 if(saved&&!opening){
  projectFiles=saved.files;projectAssets=saved.assets;projectName=saved.name;
  activeFile="main.lua";activeAsset=null;
  code.value=projectFiles["main.lua"]||"";
  projectNameInput.value=projectName;
  showCodeEditor();refreshExplorer();
 }
 setInterval(()=>store("readwrite").put({files:projectFiles,assets:projectAssets,name:projectName},"auto"),2000);

 const manage=(e,isAsset)=>{
  const button=e.target.closest("button");
  if(!button)return;
  e.preventDefault();
  const map=isAsset?projectAssets:projectFiles;
  const label=button.textContent.slice(button.textContent.indexOf(" ")+1);
  const path=isAsset&&!(label in map)?"assets/"+label:label;
  if(path==="main.lua")return alert("main.lua no se puede borrar ni renombrar.");
  const next=prompt("Nuevo nombre (déjalo vacío para borrar):",path);
  if(next===null||next===path)return;
  if(next&&next in map)return alert("Ese nombre ya existe.");
  if(!next&&!confirm("¿Borrar "+path+"?"))return;
  saveActiveFile();
  if(next)map[isAsset&&!next.startsWith("assets/")?"assets/"+next:next]=map[path];
  delete map[path];
  if(isAsset)removeImageFromCache(path);
  selectFile("main.lua");
 };
 document.getElementById("fileList").addEventListener("contextmenu",e=>manage(e,false));
 document.getElementById("assetList").addEventListener("contextmenu",e=>manage(e,true));
})();
