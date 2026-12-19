import * as T from './vendor/three.module.js';
import {Reflector} from './vendor/addons/objects/Reflector.js';
import {RoundedBoxGeometry} from './vendor/addons/geometries/RoundedBoxGeometry.js';

export function detailedInterior({root,m,H,box,cyl,rod,sphere,collisions,renderer,upgrade}) {
 const mirrors=[];
 const ceramic=new T.MeshPhysicalMaterial({color:'#f5f5f2',roughness:.17,clearcoat:1,clearcoatRoughness:.15});
 const chrome=new T.MeshStandardMaterial({color:'#bfc2c5',roughness:.15,metalness:1});
 const graphite=new T.MeshStandardMaterial({color:'#17191b',roughness:.27,metalness:.45});
 function rounded(x,y,z,w,h,d,ma,r=.012,parent=root){const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/3,h/3,d/3)),ma);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 function mesh(geo,ma,x,y,z,sx=1,sy=1,sz=1,parent=root){const obj=new T.Mesh(geo,ma);obj.position.set(x,y,z);obj.scale.set(sx,sy,sz);obj.castShadow=obj.receiveShadow=true;parent.add(obj);return obj;}
 function lathe(points,ma,x,y,z,sx=1,sz=1,parent=root){return mesh(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),64),ma,x,y,z,sx,1,sz,parent);}
 function mirror(x,y,z,w,h,rotation){const obj=new Reflector(new T.PlaneGeometry(w,h),{textureWidth:384,textureHeight:512,color:0xc9ccce,clipBias:.003});obj.position.set(x,y,z);obj.rotation.y=rotation;root.add(obj);mirrors.push(obj);const render=obj.onBeforeRender;obj.onBeforeRender=function(...args){const state=mirrors.map(o=>o.visible),pendingShadow=renderer.shadowMap.needsUpdate;
  // Reflection cameras must reuse the main view's cached shadows.
  renderer.shadowMap.needsUpdate=false;
  mirrors.forEach(o=>{if(o!==obj)o.visible=false;});
  try{render.apply(this,args);}finally{renderer.shadowMap.needsUpdate=pendingShadow;mirrors.forEach((o,i)=>o.visible=state[i]);}
 };return obj;}
 const bathStart=root.children.length,bathCollisionStart=collisions.length;
 // Bathroom: entry is in the east wall. Toilet faces east, vanity south, washer north.
 // Keep the finish 4 mm inside the room after the measured bathroom transform.
 box(.99,H/2,6.711,1.92,H,.02,m.marble);box(.0552,H/2,5.755,.018,H,1.90,m.marble);
 box(.99,H/2,4.800,1.92,H,.018,m.whiteMarble);
 box(1.922,H/2,5.05,.02,H,.46,m.whiteMarble);box(1.922,H/2,6.405,.02,H,.73,m.whiteMarble);
 for(let y=.02;y<H;y+=.8){box(.078,y,5.79,.003,.002,1.91,m.dark);box(.945,y,6.682,1.89,.002,.003,m.dark);box(.94,y,4.835,1.87,.002,.003,m.white);}
 for(let z=4.82;z<6.75;z+=.6)box(.078,H/2,z,.003,H,.002,m.dark);
 for(let x=.08;x<1.9;x+=.6)box(x,H/2,6.682,.002,H,.003,m.dark);
 // Quarter-round shower tray and two curved glass sliding doors.
 const sx=.09,sz=6.66,r=.94;
 const shape=new T.Shape();shape.moveTo(0,0);shape.lineTo(r,0);shape.absarc(0,0,r,0,Math.PI/2,false);shape.lineTo(0,0);
 const tray=mesh(new T.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3,steps:1}),graphite,sx,.05,sz);tray.rotation.x=-Math.PI/2;
 collisions.push({x0:.08,x1:.90,z0:5.90,z1:6.70});
 const glass=new T.MeshPhysicalMaterial({color:'#dce3e5',roughness:.15,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide});
 const cr=.64,cx=sx+.30,cz=sz-.30;
 const pts=[new T.Vector3(sx+r,0,sz)];for(let i=0;i<=40;i++){const a=i/40*Math.PI/2;pts.push(new T.Vector3(cx+cr*Math.cos(a),0,cz-cr*Math.sin(a)));}pts.push(new T.Vector3(sx,0,sz-r));
 const railCurve=new T.CatmullRomCurve3(pts);
 for(const y of [.23,2.22])mesh(new T.TubeGeometry(railCurve,48,.019,8,false),chrome,0,y,0);
 box(sx+r,1.23,sz-.15,.009,1.95,.30,glass);box(sx+.15,1.23,sz-r,.30,1.95,.009,glass);
 for(const [x,z] of [[sx+r,sz],[sx+r,sz-.30],[sx+.30,sz-r],[sx,sz-r]])rod([x,.22,z],[x,2.22,z],.014,chrome);
 const doors=new T.Group();root.add(doors);for(const [start,length] of [[Math.PI/2,Math.PI/4],[Math.PI*.75,Math.PI/4]]){const panel=mesh(new T.CylinderGeometry(cr,cr,1.95,32,1,true,start,length),glass,cx,1.23,cz,1,1,1,doors);}
 for(const a of [.70,.87]){const x=cx+(cr+.012)*Math.cos(a),z=cz-(cr+.012)*Math.sin(a);sphere(x,1.12,z,.025,.025,.025,chrome);}
 // A shallow basin, textured non-slip dots and drain.
 for(let x=.18;x<.92;x+=.085)for(let z=5.83;z<6.59;z+=.085)if(Math.hypot(x-sx,z-sz)<.83)cyl(x,.214,z,.013,.004,graphite);
 cyl(.31,.217,6.4,.052,.008,chrome);cyl(.31,.223,6.4,.041,.004,graphite);
 rod([.15,.87,6.23],[.15,2.24,6.23],.016,graphite);rod([.15,2.24,6.23],[.41,2.24,6.23],.018,graphite);rounded(.43,2.22,6.23,.25,.025,.23,graphite,.005);
 for(let x=.34;x<.53;x+=.025)for(let z=6.14;z<6.33;z+=.025)cyl(x,2.204,z,.003,.003,chrome);
 rounded(.16,.89,6.23,.08,.08,.25,graphite);rod([.20,1.48,6.1],[.20,1.60,6.1],.022,graphite);
 const hose=new T.CatmullRomCurve3([new T.Vector3(.19,1.5,6.1),new T.Vector3(.25,.50,6.08),new T.Vector3(.28,.45,6.37),new T.Vector3(.18,.9,6.32)]);mesh(new T.TubeGeometry(hose,40,.012,8,false),chrome,0,0,0);
 // Toilet, with concave ceramic bowl and open seat/lid, oriented toward the doorway.
 const toilet=new T.Group();toilet.position.set(.10,0,5.22);toilet.rotation.y=Math.PI/2;root.add(toilet);
 rounded(0,.56,0,.35,.44,.16,ceramic,.038,toilet);rounded(0,.792,0,.36,.025,.18,ceramic,.008,toilet);cyl(.1,.805,5.22,.026,.007,chrome);
 lathe([[.07,0],[.115,.015],[.125,.07],[.105,.20],[.15,.27],[.16,.30]],ceramic,0,.025,.23,1,1.3,toilet);
 lathe([[.10,0],[.145,.035],[.185,.11],[.195,.14],[.195,.16],[.176,.165],[.164,.145],[.12,.055],[.04,.045],[0,.045]],ceramic,0,.29,.25,1,1.43,toilet);
 const seat=mesh(new T.TorusGeometry(.178,.015,12,64),ceramic,0,.46,.25,1,1.46,1,toilet);seat.rotation.x=Math.PI/2;
 rounded(0,.66,.075,.35,.40,.033,ceramic,.06,toilet);collisions.push({x0:.08,x1:.73,z0:5.01,z1:5.43});
 box(.135,.16,5.142,.17,.32,.856,m.marble);rod([.16,2.22,4.91],[.16,2.22,5.52],.016,graphite);
 // Vanity is immediately to the left of the bathroom entrance, facing inward.
 rounded(1.46,.44,6.46,.67,.66,.43,m.white,.006);box(1.46,.37,6.228,.003,.47,.006,m.dark);
 for(const x of [1.29,1.62])rounded(x,.63,6.215,.18,.033,.025,chrome,.005);
 for(const x of [1.115,1.805])rounded(x,.860,6.44,.045,.058,.47,ceramic,.014);for(const z of [6.22,6.66])rounded(1.46,.860,z,.73,.058,.045,ceramic,.014);
 // Hollow sink lip and bowl (elliptic lathe) instead of a flat filled rectangle.
 {const rim=new T.Shape();rim.moveTo(-.365,-.235);rim.lineTo(.365,-.235);rim.lineTo(.365,.235);rim.lineTo(-.365,.235);rim.closePath();const opening=new T.Path();opening.absellipse(0,.035,.282,.160,0,Math.PI*2,true);rim.holes.push(opening);const top=new T.Mesh(new T.ExtrudeGeometry(rim,{depth:.018,bevelEnabled:false,curveSegments:64}),ceramic);top.rotation.x=-Math.PI/2;top.position.set(1.46,.86,6.44);top.receiveShadow=true;root.add(top);}
 lathe([[0,0],[.05,0],[.09,.015],[.16,.045],[.23,.08],[.235,.105],[.22,.115],[.20,.08],[.14,.04],[.06,.015],[0,.015]],ceramic,1.46,.775,6.405,1.28,.73);
 cyl(1.46,.797,6.40,.037,.005,chrome);cyl(1.46,.800,6.40,.015,.006,graphite);for(let i=0;i<12;i++){const ang=i*Math.PI/6;rod([1.46+Math.cos(ang)*.020,.801,6.40+Math.sin(ang)*.020],[1.46+Math.cos(ang)*.032,.801,6.40+Math.sin(ang)*.032],.0018,graphite);}rounded(1.46,.93,6.62,.055,.19,.047,graphite,.006);rounded(1.46,1.01,6.55,.055,.04,.18,graphite,.005);
 // White framed mirror on the left and a flush tall door on the viewer's right.
 // The top is the cabinet itself; the loose lid in the photo is not a fixture.
 box(1.46,1.61,6.662,.74,1.08,.024,m.white);
 mirror(1.5575,1.700,6.640,.465,.790,Math.PI);
 for(const x of [1.305,1.8125])box(x,1.711,6.600,.035,.844,.105,m.white);
 box(1.56,2.121,6.600,.505,.058,.105,m.white);
 box(1.56,1.303,6.600,.505,.025,.105,m.white);
 rounded(1.2025,1.723,6.535,.225,.854,.235,m.white,.003);
 rounded(1.2025,1.723,6.408,.221,.847,.018,m.white,.002);
 box(1.125,1.312,6.397,.045,.008,.008,chrome);
 for(const y of [1.08,1.285])box(1.46,y,6.525,.74,.022,.27,m.white);
 for(const x of [1.101,1.819])box(x,1.185,6.535,.022,.188,.25,m.white);
 collisions.push({x0:1.09,x1:1.83,z0:6.20,z1:6.70});
 // Washing machine at the right of the entrance; front faces the room.
 const washerStart=root.children.length;
 rounded(1.53,.43,5.11,.59,.85,.58,ceramic,.012);box(1.53,.85,5.11,.60,.028,.59,m.white);
 const drum=mesh(new T.TorusGeometry(.193,.024,16,64),ceramic,1.53,.40,5.413);
 const seal=mesh(new T.TorusGeometry(.158,.020,12,64),graphite,1.53,.40,5.421);
 const door=cyl(1.53,.40,5.421,.144,.016,m.black);door.rotation.x=Math.PI/2;
 const porthole=cyl(1.53,.40,5.436,.143,.012,new T.MeshPhysicalMaterial({color:'#5e6569',metalness:.45,roughness:.09,transparent:true,opacity:.62}));porthole.rotation.x=Math.PI/2;
 rounded(1.36,.754,5.406,.20,.052,.014,m.white,.004);rounded(1.71,.752,5.406,.17,.074,.012,m.black,.002);
 const knob=cyl(1.51,.75,5.418,.034,.027,ceramic);knob.rotation.x=Math.PI/2;for(let i=0;i<3;i++)box(1.66+i*.035,.749,5.415,.009,.004,.003,m.light);
 rounded(1.735,.43,5.442,.035,.078,.022,m.white);const washer=upgrade.group();root.children.slice(washerStart).filter(o=>o!==washer).forEach(o=>washer.add(o));washer.scale.set(.94,1,.72);washer.position.set(1.53*(1-.94),0,5.11*(1-.72)-.10);collisions.push({x0:1.25,x1:1.81,z0:4.80,z1:5.25});
 // Black towel ladder on the white wall above washer.
 for(const x of [.75,1.24]){rod([x,1.36,4.92],[x,2.04,4.92],.021,graphite);for(const y of [1.4,2])rod([x,y,4.85],[x,y,4.94],.022,graphite);}
 for(let y=1.4;y<2.04;y+=.12)rod([.72,y,4.94],[1.27,y,4.94],.019,graphite);
 {const parts=root.children.slice(bathStart),g=upgrade.group();g.position.set(.0018,0,-.025);g.scale.x=.97;parts.forEach(o=>g.add(o));for(const c of collisions.slice(bathCollisionStart)){c.x0=.0018+c.x0*.97;c.x1=.0018+c.x1*.97;c.z0-=.025;c.z1-=.025;}}
 // Open wire storage follows the left wall and the far wall only.
 const storageStart=root.children.length;
 const wire=new T.MeshStandardMaterial({color:'#e5e5e0',metalness:.35,roughness:.55});
 function wireShelf(x,z,w,depth,y){for(const xx of [x-w/2,x+w/2])rod([xx,y,z-depth/2],[xx,y,z+depth/2],.005,wire);for(const zz of [z-depth/2,z+depth/2])rod([x-w/2,y,zz],[x+w/2,y,zz],.006,wire);for(let xx=x-w/2;xx<x+w/2;xx+=.045)rod([xx,y,z-depth/2],[xx,y,z+depth/2],.0025,wire);}
 for(const z of [5.055,5.66,6.27])box(5.605,1.53,z,.017,2.91,.032,wire);
 for(const x of [5.75,6.32,6.91])box(x,1.53,6.69,.032,2.91,.017,wire);
 // Side storage stops before the full-width back section, with a shorter top basket for hanging clothes.
 for(const y of [.30,.72,1.14,1.95,2.48,2.98]){const end=y===1.14?5.92:6.24;wireShelf(5.81,(5.055+end)/2,.40,end-5.055,y);}
 for(const y of [1.95,2.48,2.98])wireShelf(6.295,6.55,1.414,.42,y);
 rod([5.68,1.77,6.39],[6.95,1.77,6.39],.012,chrome);rod([5.82,1.77,5.055],[5.82,1.77,6.24],.012,chrome);
 for(const y of [.30,.72,1.14]){const end=y===1.14?5.92:6.24;for(let z=5.055;z<end;z+=.065)rod([6.01,y,z],[6.01,y+.20,z],.0025,wire);rod([6.01,y+.20,5.055],[6.01,y+.20,end],.005,wire);}
 for(const y of [.22,.53]){wireShelf(6.295,6.55,1.414,.42,y);for(let x=5.588;x<7.002;x+=.055)rod([x,y,6.34],[x,y+.19,6.34],.0025,wire);rod([5.588,y+.19,6.34],[7.002,y+.19,6.34],.005,wire);}for(const x of [5.588,6.295,7.002])rod([x,.12,6.55],[x,.74,6.55],.004,wire);
 const storage=upgrade.group(12.744,0,-.19);root.children.slice(storageStart).filter(o=>o!==storage).forEach(o=>storage.add(o));storage.scale.x=-1;
 // Neutral schematic garments show the hanging storage seen in IMG_0006/0007.
 const garmentColors=['#c3c0b3','#35414c','#71786a','#b5aa91','#495153','#ddd9d0'];
 for(let i=0;i<8;i++){const x=5.92+i*.125,z=6.18,ma=new T.MeshStandardMaterial({color:garmentColors[i%garmentColors.length],roughness:1});
  rod([x-.09,1.69,z],[x,1.76,z],.004,wire);rod([x,1.76,z],[x+.09,1.69,z],.004,wire);rod([x-.09,1.69,z],[x+.09,1.69,z],.004,wire);
  rounded(x,1.35,z,.055,.65,.34,ma,.012);rod([x,1.76,z],[x,1.80,z],.004,wire);
 }
 // Each leaf rotates around its own jamb; both living leaves swing into the living room.
 function glazedDoor(x,z,w,hand=1,h=2.26){const g=upgrade.group(x,0,z),leaf=new T.Group();leaf.scale.x=hand;g.add(leaf);for(const xx of [0,w])box(xx,h/2,0,.045,h,.038,m.white,false,leaf);for(let y=.025;y<h;y+=h/5)box(w/2,y,0,w,.04,.038,m.white,false,leaf);box(w/2,h-.025,0,w,.04,.038,m.white,false,leaf);box(w/2,h/2,0,.024,h,.038,m.white,false,leaf);box(w/2,h/2,0,w-.045,h-.05,.01,m.frosted,false,leaf);rod([w-.12,1.01,.035],[w-.03,1.01,.035],.012,chrome,leaf);return g;}
 const livingLeft=glazedDoor(3.957,4.64,.675),livingRight=glazedDoor(4.987,4.64,.345,-1);
 // Jamb depth and hinges connect both opening leaves to the fixed frame.
 for(const x of [3.957,4.987]){box(x,1.13,4.72,.025,2.26,.15,m.white);for(const y of [.28,1.12,2.01])cyl(x,y,4.635,.009,.065,chrome);}
 const livingAction=upgrade.action('living-door','living','Двери комнаты',[livingLeft,livingRight],v=>{livingLeft.rotation.y=v*1.46;livingRight.rotation.y=-v*1.46;},1);livingAction.rooms=['living','hall'];
 function solidDoor(x,z,w,hand=1,h=2.26){const g=upgrade.group(x,0,z),leaf=new T.Group();leaf.scale.x=hand;g.add(leaf);rounded(w/2,h/2,0,w,h,.044,m.white,.006,leaf);for(const xx of [w*.27,w*.73])for(const yy of [h*.19,h*.50,h*.81])for(const side of [-1,1])rounded(xx,yy,side*.026,w*.36,h*.24,.012,m.white,.005,leaf);rod([w-.13,1.01,.044],[w-.035,1.01,.044],.012,chrome,leaf);return g;}
 // Flat white leaf with diagonal milled grooves, as on the closet door in IMG_8845.
 // Lines are given in leaf fractions: u from the hinge side, v from the top.
 function diagonalDoor(x,z,w,hand=1,h=2.08){const g=upgrade.group(x,0,z),leaf=new T.Group();leaf.scale.x=hand;g.add(leaf);rounded(w/2,h/2,0,w,h,.044,m.white,.004,leaf);
  const groove=new T.MeshStandardMaterial({color:'#bdb9ae',roughness:.8});
  const lines=[[0,.127,1,.056],[0,.067,1,.405],[0,.21,.69,.62],[0,.39,1,.73],[0,.78,1,.85],[0,.845,.2,.89]];
  for(const [u0,v0,u1,v1] of lines){const x0=u0*w,y0=h*(1-v0),x1=u1*w,y1=h*(1-v1),len=Math.hypot(x1-x0,y1-y0),ang=Math.atan2(y1-y0,x1-x0);for(const side of [-1,1]){const gm=new T.Mesh(new T.BoxGeometry(len,.006,.002),groove);gm.position.set((x0+x1)/2,(y0+y1)/2,side*.0225);gm.rotation.z=ang;leaf.add(gm);}}
  for(const side of [-1,1]){rounded(w-.075,1.0,side*.03,.03,.03,.02,chrome,.006,leaf);rounded(w-.12,1.0,side*.045,.11,.018,.022,chrome,.006,leaf);rounded(w-.075,.92,side*.025,.025,.025,.008,chrome,.004,leaf);}
  return g;}
 const kitchenDoor=glazedDoor(3.10,4.655,.86,-1);const kitchenAction=upgrade.action('kitchen-door','kitchen','Дверь кухни',[kitchenDoor],v=>kitchenDoor.rotation.y=-v*1.51,1);kitchenAction.rooms=['kitchen','hall'];
 const closetDoor=diagonalDoor(6.604,4.64,.69,-1,2.08);const closetAction=upgrade.action('closet-door','closet','Дверь гардеробной',[closetDoor],v=>closetDoor.rotation.y=-v*1.48,1);closetAction.rooms=['closet','living'];
 const bathDoor=upgrade.group(1.995,0,5.265);rounded(0,1.126,.37,.045,2.252,.74,m.white,.008,bathDoor);for(const z of [.15,.37,.59])for(const y of [.28,.69,1.10,1.51,1.92])rounded(.028,y,z,.018,.32,.18,m.white,.005,bathDoor);rod([.06,1.02,.60],[.06,1.02,.70],.012,chrome,bathDoor);
 const bathAction=upgrade.action('bath-door','bath','Дверь санузла',[bathDoor],v=>bathDoor.rotation.y=v*Math.PI*.49,1);bathAction.rooms=['bath','hall'];
 // Two small framed leaf prints above the toilet on the black wall (IMG_8856, IMG_8823).
 {const frameMat=new T.MeshStandardMaterial({color:'#1b1c1d',roughness:.5}),matte=new T.MeshStandardMaterial({color:'#f1efe9',roughness:.9}),leafMat=new T.MeshStandardMaterial({color:'#6f7570',roughness:.6,metalness:.2});
  for(const z of [5.07,5.36]){const g=upgrade.group(.072,2.02,z,Math.PI/2);rounded(0,0,0,.26,.26,.022,frameMat,.004,g);box(0,0,.012,.215,.215,.004,matte,false,g);const leaf=new T.Mesh(new T.SphereGeometry(1,16,10),leafMat);leaf.scale.set(.075,.03,.006);leaf.rotation.z=.6;leaf.position.set(0,0,.016);g.add(leaf);rod([-.055,-.04,.017],[.055,.04,.017],.0025,leafMat,g);}}
 // Black wall bars with red climbing holds on the closet's west wall (IMG_0006).
 {const bars=new T.MeshStandardMaterial({color:'#151617',roughness:.45,metalness:.3}),hold=new T.MeshStandardMaterial({color:'#c4262e',roughness:.6});const x=5.76;
  for(const z of [5.30,5.92])box(x,1.25,z,.05,2.5,.07,bars);
  for(let y=.25;y<2.45;y+=.27)rod([x+.01,y,5.30],[x+.01,y,5.92],.016,bars);
  for(const [y,z] of [[.75,5.42],[1.15,5.78],[1.6,5.50],[2.0,5.83],[2.3,5.40]]){const o=sphere(x+.06,y,z,.045,.035,.04,hold);o.castShadow=true;}
  collisions.push({x0:5.674,x1:5.84,z0:5.25,z1:5.97});}
 // Layered ceiling cornices and fluted tall door casings give the real proportions.
 for(const z of [.085,4.64])for(let i=0;i<3;i++)box(5.433,H-.08-i*.018,z,3.42,.016,.025+i*.014,m.white);
 for(const x of [3.746,7.144])for(let i=0;i<3;i++)box(x,H-.08-i*.018,2.38,.025+i*.014,.016,4.60,m.white);
 return {mirrors,makeMirror:mirror};
}

