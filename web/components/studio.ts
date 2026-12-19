import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export function studio(canvas: HTMLCanvasElement, label: string) {
  const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:false});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.02,60);
  scene.background=new T.Color(0x536070);
  const materials=new Set<T.Material>(), geometries=new Set<T.BufferGeometry>(), maps=new Set<T.Texture>();
  function paint(color:number,metalness=0,roughness=.7) {
    return new T.MeshStandardMaterial({color,metalness,roughness});
  }
  function place(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,parent:T.Object3D=scene) {
    const mesh=new T.Mesh(g,m);
    materials.add(m); geometries.add(g);
    mesh.position.set(x,y,z);
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);
    return mesh;
  }
  function box(w:number,h:number,d:number,m:T.Material,x:number,y:number,z:number,r=0,parent:T.Object3D=scene) {
    return place(r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),m,x,y,z,parent);
  }
  function cylinder(a:number,b:number,h:number,m:T.Material,x:number,y:number,z:number) {
    return place(new T.CylinderGeometry(a,b,h,48),m,x,y,z);
  }
  let seed=23;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  function texture(w:number,h:number) {
    const c=document.createElement("canvas");
    c.width=w;c.height=h;
    const ctx=c.getContext("2d")!;
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    maps.add(map);
    return {map,ctx};
  }
  const walnut=texture(1024,512), wood=paint(0xffffff);
  wood.map=walnut.map;
  const grain=walnut.ctx;
  grain.fillStyle="#a66c47";grain.fillRect(0,0,1024,512);
  for(let i=0;i<3000;i++){
    const y=random()*512;
    grain.strokeStyle=random()>.48?"#351d100e":"#ffdcac10";
    grain.beginPath();grain.moveTo(0,y);
    grain.bezierCurveTo(270,y+random()*12,640,y-12,1024,y+random()*6);grain.stroke();
  }
  const black=paint(0x191c23,.18),silver=paint(0xb5bfcc,.43,.32),ivory=paint(0xfaf2df),brass=paint(0xb89154,.5,.3),blue=paint(0x153b79);
  const plaster=texture(1024,512),wall=paint(0xffffff);
  wall.map=plaster.map;
  const plasterData=plaster.ctx.createImageData(1024,512);
  for(let i=0;i<plasterData.data.length;i+=4){
    const v=169+random()*17;
    plasterData.data.set([v-7,v,v+4,255],i);
  }
  plaster.ctx.putImageData(plasterData,0,0);
  box(32,18,.1,wall,0,3,-2.35);
  box(32,.12,18,wood,0,-2.1,0);
  box(32,.22,.07,ivory,0,-1.94,-2.24);
  box(5.8,.14,2.4,wood,0,-.07,0,.026);
  for(const x of [-2.64,2.64]) for(const z of [-.97,.97]) cylinder(.045,.037,2,black,x,-1.08,z);
  box(5.34,.14,.08,black,0,-.24,-.96);
  // Window frame outside the camera frustum casts sunlight across the plaster.
  const key=new T.DirectionalLight(0xffe2b9,3.35);
  key.position.set(-6,5,3);
  key.castShadow=true;
  key.shadow.mapSize.set(2048,2048);
  Object.assign(key.shadow.camera,{left:-5,right:5,bottom:-4,top:4,near:.5,far:19});
  key.shadow.normalBias=.003;key.shadow.bias=-.00015;
  scene.add(key,new T.HemisphereLight(0xfffaff,0xe8c5a5,1.26));
  for(const y of [2.4,4.1])box(.05,.13,15,black,-4.1,y,0);
  for(const z of [-1,.6,2.2,3.8])box(.05,10,.095,black,-4.1,3,z);
  // Framed print and shelf
  box(1.47,1.92,.08,wood,-.54,1.92,-2.24);
  box(1.38,1.83,.012,ivory,-.54,1.92,-2.19);
  const art=texture(384,500),a=art.ctx;
  a.fillStyle="#e1e4dc";a.fillRect(0,0,384,500);
  a.fillStyle="#468bdb";a.beginPath();a.arc(228,141,63,0,7);a.fill();
  ["#96b2bd","#506f90","#183763"].forEach((color,i)=>{
    a.fillStyle=color;a.beginPath();a.moveTo(0,500);
    for(let x=0;x<=384;x++)a.lineTo(x,290+i*62+45*Math.sin(x/83+i*2)+7*Math.cos(x/22));
    a.lineTo(384,500);a.fill();
  });
  const print=paint(0xffffff);print.map=art.map;
  place(new T.PlaneGeometry(1.17,1.53),print,-.54,1.92,-2.18);
  box(2.4,.07,.45,wood,2.25,2.42,-2.05);
  for(let i=0;i<8;i++){
    const h=.34+random()*.23;
    box(.092,h,.28,[blue,black,ivory,wood][i%4],1.31+i*.096,2.46+h/2,-2.02,.004);
  }
  // Spun brass reading lamp, espresso cup, ceramic vase.
  cylinder(.29,.31,.045,brass,1.92,.023,-.63);
  cylinder(.021,.021,1.44,brass,1.92,.74,-.63);
  place(new T.SphereGeometry(.48,48,20,0,Math.PI*2,0,Math.PI/2),ivory,1.92,1.36,-.63).scale.y=.64;
  cylinder(.476,.476,.016,new T.MeshBasicMaterial({color:0xffe2a2}),1.92,1.356,-.63);
  const lamp=new T.PointLight(0xffc577,1.3,3);
  lamp.position.set(1.92,1.25,-.63);scene.add(lamp);
  cylinder(.145,.116,.29,ivory,1.38,.145,.45);
  cylinder(.132,.132,.003,paint(0x492715),1.38,.29,.45);
  place(new T.TorusGeometry(.081,.019,12,32),ivory,1.52,.157,.45);
  for(let i=0;i<3;i++)box(.74,.086,.51,[blue,ivory,black][i],-1.69,.044+i*.087,.32,.013).rotation.y=.13*i;
  const vase=paint(0xd3c5a9);
  place(new T.LatheGeometry([[0,0],[.18,0],[.24,.23],[.21,.38],[.085,.56],[.08,.7]].map(([x,y])=>new T.Vector2(x,y)),40),vase,-2.15,0,-.64);
  const leaf=paint(0x465840);
  for(let i=0;i<9;i++){
    const start=new T.Vector3(-2.15,.62,-.64),end=new T.Vector3(-2.15+random()*1.3-.65,1.13+random()*1.13,random()-.99);
    const line=new T.LineCurve3(start,end);
    place(new T.TubeGeometry(line,3,.006,5,false),leaf,0,0,0);
    for(let j=1;j<8;j++){
      const p=line.getPoint(.25+j*.105);
      const l=place(new T.SphereGeometry(1,8,6),leaf,p.x+(j%2?1:-1)*.059,p.y,p.z);
      l.scale.set(.039,.118,.016);l.rotation.set(random(),random(),j%2?-.83:.83);
    }
  }

  // Milled enclosure, inset palm rest and separate friction hinges.
  const alloy=paint(0xa6b1c2,.32,.34), rim=paint(0xdfe7ee,.38,.28);
  box(1.97,.044,1.235,alloy,0,.033,.15,.022);
  box(2,.021,1.27,rim,0,.059,.15,.01);
  box(1.995,.008,1.264,silver,0,.07,.15,.004);
  box(.31,.012,.014,alloy,0,.062,.78,.006);
  box(.774,.003,.401,paint(0x596573),0,.074,.534,.001);
  box(.766,.003,.393,alloy,0,.075,.534,.001);
  for(const x of [-.69,.69]){
    cylinder(.024,.024,.33,black,x,.093,-.446).rotation.z=Math.PI/2;
    cylinder(.025,.025,.26,alloy,x,.093,-.446).rotation.z=Math.PI/2;
  }
  for(const z of [-.25,-.08])box(.006,.017,.089,black,-.985,.033,z,.003);
  const deck=texture(2048,768), pen=deck.ctx;
  box(1.775,.004,.68,paint(0x444c57),0,.074,-.043,.002);
  const rows=[
    "esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 del",
    "º 1 2 3 4 5 6 7 8 9 0 ' « backspace",
    "tab Q W E R T Y U I O P + ´ ~",
    "caps A S D F G H J K L Ç ª enter",
    "shift < Z X C V B N M , . - shift",
    "ctrl fn win alt space altgr ctrl ← ↑ ↓ →"
  ];
  const weights:Record<string,number>={backspace:2,tab:1.55,caps:1.8,enter:2.2,shift:2,space:5.7,ctrl:1.2,altgr:1.18};
  const keys=new T.InstancedMesh(new RoundedBoxGeometry(1,.105,1,3,.051),paint(0x121418),rows.reduce((n,r)=>n+r.split(" ").length,0));
  let index=0;
  rows.forEach((row,i)=>{
    const labels=row.split(" "), units=labels.map(k=>weights[k]||1);
    const step=2032/units.reduce((a,b)=>a+b,0);
    const top=i===0?6:101+(i-1)*132, height=i===0?91:132;
    let left=8;
    labels.forEach((k,j)=>{
      const width=step*units[j],x=left+width/2,y=top+height/2;
      keys.setMatrixAt(index++,new T.Matrix4().makeScale((width-9)*1.76/2048,.108,(height-9)*.665/768).setPosition((x/2048-.5)*1.76,.08,(y/768-.5)*.665-.043));
      pen.beginPath();pen.roundRect(left+6,top+6,width-12,height-12,14);
      const cap=pen.createLinearGradient(0,top,0,top+height);
      cap.addColorStop(0,"#343943");cap.addColorStop(1,"#1b1e25");
      pen.fillStyle=cap;pen.fill();pen.lineWidth=2;pen.strokeStyle="#515761";pen.stroke();
      pen.font=(k.length===1?"46px":"31px")+" Arial";
      pen.fillStyle="#f1f5fa";pen.textAlign="center";pen.textBaseline="middle";
      if(k!=="space")pen.fillText(k,x,y,width-26);
      left+=width;
    });
  });
  geometries.add(keys.geometry);materials.add(keys.material as T.Material);scene.add(keys);
  const faces=paint(0xffffff);faces.map=deck.map;faces.alphaTest=.5;
  place(new T.PlaneGeometry(1.76,.665),faces,0,.086,-.043).rotation.x=-Math.PI/2;
  const grille=texture(64,640);
  for(let y=5;y<640;y+=10)for(let x=6;x<64;x+=10){
    grille.ctx.fillStyle="#202530";grille.ctx.beginPath();grille.ctx.arc(x,y,2.5,0,7);grille.ctx.fill();
  }
  const holes=new T.MeshBasicMaterial({map:grille.map,transparent:true});
  for(const x of [-.936,.936])place(new T.PlaneGeometry(.062,.62),holes,x,.075,-.04).rotation.x=-Math.PI/2;
  const hinge=new T.Group();
  scene.add(hinge);hinge.position.set(0,.106,-.45);
  box(2,1.235,.028,alloy,0,.6175,0,.014,hinge);
  box(1.988,1.225,.009,black,0,.6175,.016,.004,hinge);
  const badge=texture(256,256),b=badge.ctx;
  b.strokeStyle="#25364b";b.lineWidth=36;b.lineCap="round";
  b.beginPath();b.moveTo(36,52);b.lineTo(128,209);b.lineTo(220,52);b.stroke();
  const emblem=place(new T.PlaneGeometry(.177,.177),new T.MeshBasicMaterial({map:badge.map,transparent:true}),0,.63,-.0145,hinge);
  emblem.rotation.y=Math.PI;emblem.castShadow=false;
  const screen=texture(1536,900),ctx=screen.ctx;
  const glass=new T.MeshBasicMaterial({map:screen.map});
  place(new T.PlaneGeometry(1.944,1.14),glass,0,.625,.021,hinge).castShadow=false;
  place(new T.CircleGeometry(.008,18),paint(0x485a76),0,1.211,.022,hinge);
  for(const x of [-.023,.023])place(new T.CircleGeometry(.003,10),silver,x,1.211,.022,hinge);
  const wallpaper=texture(1536,900),w=wallpaper.ctx;
  const sky=w.createLinearGradient(0,0,0,900);
  sky.addColorStop(0,"#98dcff");sky.addColorStop(1,"#0855d8");
  w.fillStyle=sky;w.fillRect(0,0,1536,900);
  for(let i=0;i<26;i++){
    const g=w.createLinearGradient(370+i*28,200,770+i*27,750);
    g.addColorStop(0,"#a4eaff");g.addColorStop(.24,"#198bff");g.addColorStop(.58,"#064acc");g.addColorStop(1,"#00174e");
    w.fillStyle=g;w.beginPath();
    w.moveTo(-180,920+i*9);w.bezierCurveTo(520,730-i*30,690+i*19,-380+i*32,987+i*34,240+i*13);
    w.bezierCurveTo(1200+i*21,570,670+i*37,670,1580,940);
    w.fill();
  }
  let last=-1;
  function show(n:number) {
    if(last===n)return;
    last=n;
    ctx.drawImage(w.canvas,0,0);
    if(n>=0){
      ctx.fillStyle="#071c4a59";ctx.fillRect(0,0,1536,900);
      ctx.fillStyle="white";ctx.font="600 72px system-ui";ctx.textAlign="center";
      ctx.fillText("Vinovim Windows",768,381);
      ctx.beginPath();ctx.roundRect(303,450,930,110,55);ctx.fill();
      ctx.fillStyle="#13213c";ctx.font="42px system-ui";ctx.textAlign="left";
      ctx.fillText(label.slice(0,n)+"|",373,520,790);
    }
    screen.map.needsUpdate=true;
  }
  let width=0,height=0,previous=-1;
  function draw(p:number,sw:number,sh:number){
    p=Math.min(1,Math.max(0,p));
    if(width===sw&&height===sh&&previous===p)return;
    previous=p;
    if(sw!==width||sh!==height){
      width=sw;height=sh;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.6,Math.sqrt(2600000/(sw*sh))));
      renderer.setSize(sw,sh,false);
      camera.aspect=sw/sh;camera.updateProjectionMatrix();
    }
    const ease=(a:number,b:number)=>{
      const x=T.MathUtils.clamp((p-a)/(b-a),0,1);
      return x*x*x*(x*(x*6-15)+10);
    };
    const open=ease(.015,.30), move=ease(0,.40), dive=ease(.61,.95);
    hinge.rotation.x=1.567*(1-open)-.18*open+.18*dive-.022*Math.sin(Math.PI*ease(.25,.36));
    const portrait=camera.aspect<.96;
    const start=portrait?Math.max(5,3.8/camera.aspect):Math.max(5.35,8.35/camera.aspect);
    const middle=Math.max(3.43,4.27/camera.aspect);
    const end=Math.min(1.56,2.77/camera.aspect);
    const distance=T.MathUtils.lerp(start,middle,move)*Math.pow(end/middle,dive);
    const side=portrait?0:Math.min(1.65,.135*camera.aspect*start);
    camera.position.set((-side-.82)*(1-move),.73+(.34+.095*start)*(1-move)+.79*(1-dive),distance-.42);
    camera.lookAt(-side*(1-move),.73+(portrait?.136*start:-.16)*(1-move)-.265*move*(1-dive),-.42);
    glass.color.setScalar(.018+.982*ease(.21,.325));
    show(p>=.33 && p<.74?Math.round(label.length*ease(.35,.59)):-1);
    renderer.render(scene,camera);
  }
  return {draw,dispose(){
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
    maps.forEach(m=>m.dispose());keys.dispose();key.shadow.dispose();renderer.dispose();
  }};
}
