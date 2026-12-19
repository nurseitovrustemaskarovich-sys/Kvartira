import {measured as M,layout as L,facade as F} from './measurements.js';
import * as T from './vendor/three.module.js';
import {RoundedBoxGeometry} from './vendor/addons/geometries/RoundedBoxGeometry.js';

// All dimensions use metres. Photo-derived dimensions are deliberately marked approximate.
export function revision({root,m,H,box,cyl,rod,collisions,renderer,texture,asset}) {
 const measurementItems=[],actions=[], moving=[], windows=[], dimensions=new T.Group();root.add(dimensions);dimensions.visible=false;
 const ceramic=new T.MeshPhysicalMaterial({color:'#e7e4dd',roughness:.28,clearcoat:.3});
 const steel=new T.MeshStandardMaterial({color:'#b5b6b5',metalness:.85,roughness:.25});
 const dark=new T.MeshStandardMaterial({color:'#292c2d',roughness:.6});
 const rounded=(x,y,z,w,h,d,mat,r=.02,parent=root)=>{const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/3,h/3,d/3)),mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;};
 const group=(x=0,y=0,z=0,angle=0)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;root.add(g);return g;};
 const tube=(points,r,ma,parent=root)=>{const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),40,r,8,false);const o=new T.Mesh(g,ma);parent.add(o);o.castShadow=true;return o;};
 function action(id,room,label,objects,update,initial=0){const a={id,room,label,objects,value:initial,target:initial,update};actions.push(a);moving.push(a);objects.forEach(o=>o.traverse(n=>n.userData.action=id));update(initial);return a;}
 function toggle(id){const a=actions.find(a=>a.id===id);if(a)a.target=a.target>.5?0:1;}
 function tick(dt){let active=false;for(const a of moving){if(Math.abs(a.target-a.value)>.001){a.value=T.MathUtils.damp(a.value,a.target,7,dt);a.update(a.value);active=true;}else if(a.value!==a.target){a.value=a.target;a.update(a.value);}}if(active)renderer.shadowMap.needsUpdate=true;return active;}
 function windowUnit(x,z,w,room){
  const sillLift=room==='living'?.20:0,rigidObjects=[];
  // A real opaque sill wall, with the glass opening beginning above the radiators.
  box(x,(.86+sillLift)/2,F.frameZ,w,.86+sillLift,F.thickness,m.wall,true);box(x,.055,.068,w,.11,.016,m.wood);
  const openingStart=root.children.length;
  box(x,.87,-.0225,w+.08,.035,.255,m.white);
  // White reveals line the full depth of the masonry opening, not extra sills.
  for(const side of [-1,1])box(x+side*(w/2-.005),1.945,F.frameZ,.01,2.13,F.thickness,m.white);
  box(x,3.013,F.frameZ,w,.014,F.thickness,m.white);
  // Exterior grey metal sill is separate from the grille that supports the pots.
  const outsideSill=new T.MeshStandardMaterial({color:'#8c9397',roughness:.55,metalness:.35});
  box(x,.866,z-.165,w+.065,.023,.28,outsideSill);box(x,.847,z-.30,w+.065,.04,.016,outsideSill);
  for(const dx of [-w/2,0,w/2])box(x+dx,1.94,z,.050,2.14,.055,m.white);
  for(const y of [.91,1.13,2.65,3.01])box(x,y,z,w,.043,.055,m.white);
  const glass=new T.MeshPhysicalMaterial({color:'#e8f2f6',transparent:true,opacity:.075,roughness:.18,metalness:0,depthWrite:false});
  box(x,1.96,z,w-.06,2.04,.006,glass);
  for(const side of [-1,1]){const xx=x+side*w/4;for(const edge of [-1,1])box(xx+edge*(w/4-.035),1.88,z+.013,.024,1.50,.030,m.white);for(const y of [1.15,2.61])box(xx,y,z+.013,w/2-.05,.025,.030,m.white);rounded(xx+side*(w/4-.11),1.85,z+.065,.019,.13,.035,m.white,.008);}
  // Metal grille stands outside the glass, separately from the distant courtyard.
  const grille=group(),grilleZ=F.outerZ,front=(y)=>grilleZ-.19-.29*Math.pow(Math.max(0,(1.9-y)/.95),1.2);
  for(let dx=-w/2+.07;dx<w/2;dx+=.21)tube([[x+dx,.94,front(.94)],[x+dx,1.18,front(1.18)],[x+dx,1.7,front(1.7)],[x+dx,2.2,front(2.2)],[x+dx,2.98,front(2.98)]],.008,dark,grille);
  for(const y of [.94,1.70,2.81]){rod([x-w/2,y,front(y)],[x+w/2,y,front(y)],.011,dark,grille);for(const side of [-1,1])rod([x+side*w/2,y,front(y)],[x+side*w/2,y,grilleZ-.04],.01,dark,grille);}
  for(const side of [-1,1]){tube([[x+side*w/2,.94,front(.94)],[x+side*w/2,1.7,front(1.7)],[x+side*w/2,2.98,front(2.98)]],.012,dark,grille);rod([x+side*w/2,.94,grilleZ-.04],[x+side*w/2,2.98,grilleZ-.04],.01,dark,grille);}
  for(let dx=-w/2+.08;dx<w/2;dx+=.14)rod([x+dx,.94,grilleZ-.04],[x+dx,.94,front(.94)],.006,dark,grille);
  for(let dx=-w/2+.15;dx<w/2-.05;dx+=.26){const tor=new T.Mesh(new T.TorusGeometry(.094,.008,6,24,Math.PI*1.8),dark);tor.position.set(x+dx,2.83,grilleZ-.19);grille.add(tor);}
  for(const side of [-1,1])tube([[x+side*.06,1.7,front(1.7)],[x+side*w*.16,1.98,grilleZ-.19],[x+side*w*.33,1.99,grilleZ-.19],[x+side*w*.41,1.80,front(1.8)]],.009,dark,grille);
  const plants=[];for(const side of [-1,1]){const px=x+side*w/4,pz=grilleZ-.29,terracotta=new T.MeshStandardMaterial({color:'#a77961',roughness:.92});const profile=[[.10,0],[.12,.02],[.155,.25],[.165,.27],[.165,.29],[.145,.29],[.135,.255],[.095,.035],[0,.035]];const pot=new T.Mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40),terracotta);pot.position.set(px,.95,pz);pot.castShadow=pot.receiveShadow=true;root.add(pot);cyl(px,.95,pz,.14,.016,terracotta);
   const plant=group(px,1.02,pz),leafMat=new T.MeshStandardMaterial({color:'#5f8743',roughness:.87});rod([0,0,0],[0,.75,0],.01,new T.MeshStandardMaterial({color:'#766047'}),plant);
   for(let i=0;i<22;i++){const ang=i*2.399,y=.29+i*.021,xx=Math.cos(ang)*(.12+i*.002),zz=Math.sin(ang)*(.12+i*.002);rod([0,y-.1,0],[xx,y,zz],.003,leafMat,plant);const leaf=new T.Mesh(new T.SphereGeometry(1,8,6),leafMat);leaf.position.set(xx,y,zz);leaf.scale.set(.07,.018,.035);leaf.rotation.set(.3,ang,.5);plant.add(leaf);}plants.push(plant);rigidObjects.push(pot,plant);
  }
  action('plants-'+room,room,'Деревца в горшках',[],v=>plants.forEach(p=>{p.visible=v>.01;p.scale.setScalar(Math.max(.001,v));}));
  if(!windows.length){const outside=new T.Mesh(new T.PlaneGeometry(10,5),new T.MeshBasicMaterial({map:asset('courtyard.png'),color:'#e2e4df'}));outside.position.set(3.53,1.85,-1.8);root.add(outside);windows.push(outside);}
  const blindMat=new T.MeshStandardMaterial({color:'#45494d',roughness:1,side:T.DoubleSide});
  const parts=[];for(const side of [-1,1]){const g=group(x+side*w/4,3.015,z+.20),height=2.09,geo=new T.PlaneGeometry(w/2-.026,height,16,120),p=geo.attributes.position;const cloth=new T.Mesh(geo,blindMat);cloth.castShadow=cloth.receiveShadow=true;g.add(cloth);const hem=box(0,-height,.024,w/2-.026,.018,.025,dark,false,g);parts.push({g,hem,cloth,height,base:Float32Array.from(p.array)});rod([x+side*(w/2-.025),2.94,z+.27],[x+side*(w/2-.025),1.65,z+.27],.002,m.white);}
  // Roman blinds gather inward into horizontal folds; width and window position stay fixed.
  action('blinds-'+room,room,'Шторы',parts.map(p=>p.g),v=>parts.forEach(p=>{const a=p.cloth.geometry.attributes.position,drop=T.MathUtils.lerp(p.height,.185,v);for(let i=0;i<a.count;i++){const t=(p.height/2-p.base[i*3+1])/p.height,fold=Math.sin(t*Math.PI*12);a.setY(i,-t*drop);a.setZ(i,.003*Math.sin(p.base[i*3]*21)-(.010+.046*v)*fold*fold);}a.needsUpdate=true;p.cloth.geometry.computeVertexNormals();p.hem.position.y=-drop;}));
  if(sillLift){const objects=root.children.slice(openingStart).filter(o=>!windows.includes(o)),opening=group(),heightScale=1-sillLift/(3.015-.87);opening.name='Living window raised sill';opening.scale.y=heightScale;opening.position.y=3.015*(1-heightScale);objects.forEach(o=>opening.add(o));
   // Pots and plants retain their proportions while their support moves with the grille.
   for(const o of rigidObjects){const support=new T.Group();support.position.copy(o.position);support.scale.y=1/heightScale;opening.add(support);o.position.set(0,0,0);support.add(o);}
  }
 }
 function sofa(){
  const g=group(), pull=group();
  rounded(6.694,.22,2.5,.91,.31,2.48,m.sofa,.06,g);rounded(7.054,.55,2.5,.16,.60,2.45,m.sofa,.06,g);
  for(const z of [1.23,3.77])rounded(6.674,.47,z,1.0,.52,.19,m.sofa,.065,g);
  for(const z of [1.37,3.62])for(const x of [6.314,7.004])cyl(x,.07,z,.025,.12,dark);
  rounded(6.634,.40,2.5,.73,.16,2.31,m.sofa,.045,g);
  rounded(7.004,.69,2.5,.12,.36,2.29,m.sofa,.05,g).rotation.z=-.12;
  rounded(6.674,.24,2.5,.78,.22,2.28,m.sofa,.03,pull);const extra=rounded(6.674,.39,2.5,.78,.12,2.28,m.fabric,.03,pull);

  // One continuous cloth follows back, seat, then falls down the front. Never through the cushion.
  const profile=[[7.094,.93],[6.994,.96],[6.894,.83],[6.864,.60],[6.814,.505],[6.274,.505],[6.214,.47],[6.174,.34],[6.169,.20]];
  const clothGeo=new T.BufferGeometry(),pos=[],uv=[],idx=[];const curve=new T.CatmullRomCurve3(profile.map(([x,y])=>new T.Vector3(x,y,0)),false,'centripetal');
  const nu=64,nv=120;for(let i=0;i<=nu;i++){const t=i/nu,p=curve.getPoint(t);p.y+=.022;if(p.x>6.244&&p.x<6.874)p.y=Math.max(p.y,.532);for(let j=0;j<=nv;j++){const z=1.34+j/nv*2.32,edge=Math.pow(Math.abs(j/nv-.5)*2,5),ripple=.0025*Math.sin(j*.75+i*.27)+.0015*Math.sin(j*1.7),backSag=t<.35?.036*Math.sin(j/nv*Math.PI)**2:0;pos.push(p.x+(t>.70?.009*Math.sin(j*.38)+ripple:0),p.y+(t<.77?ripple:0)-backSag-(t>.35&&t<.70?edge*.018:0),z);uv.push(0,(z-1.34)*4);if(i<nu&&j<nv){const a=i*(nv+1)+j;idx.push(a,a+1,a+nv+1,a+1,a+nv+2,a+nv+1);}}}clothGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));clothGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));clothGeo.setIndex(idx);clothGeo.computeVertexNormals();const clothMat=m.fabric.clone();clothMat.color.set('#e3ddcf');clothMat.map=clothMat.map?.clone();if(clothMat.map){clothMat.map.wrapS=clothMat.map.wrapT=T.RepeatWrapping;clothMat.map.repeat.set(1,1);clothMat.bumpMap=clothMat.map;clothMat.bumpScale=.0015;clothMat.needsUpdate=true;}const cloth=new T.Mesh(clothGeo,clothMat);cloth.material.side=T.DoubleSide;cloth.castShadow=cloth.receiveShadow=true;g.add(cloth);
  clothMat.map=asset('sofa-throw-taupe-texture.png');clothMat.color.set('#ffffff');clothMat.bumpMap=clothMat.map;clothMat.bumpScale=.001;clothMat.needsUpdate=true;
  const fringeGeo=new T.BufferGeometry(),fringePositions=new Float32Array((nv+1)*6);fringeGeo.setAttribute('position',new T.BufferAttribute(fringePositions,3));const fringe=new T.LineSegments(fringeGeo,new T.LineBasicMaterial({color:'#ddd5c5'}));g.add(fringe);
  const collision={x0:6.174,x1:7.144,z0:1.13,z1:3.87};collisions.push(collision);
  const clothBase=Float32Array.from(clothGeo.attributes.position.array);
  action('sofa','living','Разложить диван',[g,pull],v=>{pull.position.x=-v*.76;extra.position.y=.39+v*.04;collision.x0=6.174-v*.76;const p=clothGeo.attributes.position,tex=clothGeo.attributes.uv;for(let i=0;i<p.count;i++){const baseX=clothBase[i*3],x=baseX-v*.76*T.MathUtils.clamp((6.814-baseX)/.54,0,1);p.setX(i,x);}
   // UV distance follows actual cloth length, so the weave never enlarges during extension.
   for(let j=0;j<=nv;j++){let distance=0;for(let i=0;i<=nu;i++){const a=i*(nv+1)+j,b=a-(nv+1);if(i)distance+=Math.hypot(p.getX(a)-p.getX(b),p.getY(a)-p.getY(b));tex.setXY(a,distance/.35,(p.getZ(a)-1.34)/.35);}const a=nu*(nv+1)+j,k=j*6;fringePositions.set([p.getX(a),p.getY(a),p.getZ(a),p.getX(a)-.002,p.getY(a)-.018-.006*Math.sin(j*2.4),p.getZ(a)+.003*Math.sin(j)],k);}
   fringeGeo.attributes.position.needsUpdate=true;fringeGeo.computeBoundingSphere();p.needsUpdate=true;tex.needsUpdate=true;clothGeo.computeVertexNormals();clothGeo.computeBoundingSphere();});
 }
 function chair(){const g=group(4.802,0,2.61,-.12);const meshFabric=new T.MeshStandardMaterial({color:'#292c2c',map:texture('fabric'),roughness:1});
  rounded(0,.48,0,.48,.095,.49,meshFabric,.045,g);rounded(.23,.78,0,.075,.56,.47,m.white,.035,g).rotation.z=-.10;
  const back=rounded(.175,.79,0,.055,.47,.425,meshFabric,.024,g);back.rotation.z=-.10;
  for(const side of [-1,1]){tube([[.19,.51,side*.23],[.18,.65,side*.28],[-.03,.67,side*.28],[-.18,.67,side*.28]],.023,m.white,g);rounded(-.04,.69,side*.28,.34,.04,.07,m.white,.015,g);}
  rod([0,.12,0],[0,.43,0],.029,steel,g);cyl(4.73,.38,2.61,.045,.1,dark);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5,x=Math.cos(a)*.31,z=Math.sin(a)*.31;rod([0,.15,0],[x,.08,z],.024,m.white,g);for(const s of [-1,1]){const wheel=new T.Mesh(new T.CylinderGeometry(.034,.034,.021,16),dark);wheel.rotation.x=Math.PI/2;wheel.position.set(x,.047,z+s*.019);g.add(wheel);}}
  collisions.push({x0:4.43,x1:5.03,z0:2.29,z1:2.92});
 }
 function kitchen(){
  const cab=new T.MeshStandardMaterial({color:'#545456',roughness:.40}),top=new T.MeshStandardMaterial({color:'#a49d95',roughness:.44});
  // Upper L-shaped cupboards: lower row is taller, with a visible ceiling gap.
  box(.28,2.04,3.10,.48,.80,2.93,dark);box(.32,2.63,3.10,.56,.35,2.94,dark);
  for(let z=1.89;z<4.56;z+=.59){box(.534,2.04,z,.025,.787,.578,cab);box(.614,2.63,z,.025,.335,.578,top);}
  box(1.19,2.04,4.44,1.82,.80,.48,dark);box(1.19,2.63,4.42,1.84,.35,.56,dark);
  for(let x=.60;x<2.08;x+=.60){box(x,2.04,4.187,.59,.787,.025,cab);box(x,2.63,4.127,.59,.335,.025,top);}
  // Projecting wall above the upper cupboards carries the extractor.
  box(1.19,3.003,4.50,1.84,.395,.30,m.wall);
  box(.10,1.41,3.11,.06,.27,2.97,dark);for(const y of [1.275,1.545])box(.21,y,3.11,.30,.025,2.99,dark);
  for(const z of [1.62,3.105,4.59])box(.21,1.41,z,.30,.27,.023,dark);
  // Stone tiles continue uninterrupted to the floor behind the short counter wall.
  const tile=new T.MeshStandardMaterial({color:'#6a6862',map:m.marble.map,roughness:.82});box(1.09,.83,4.663,2.09,1.66,.024,tile);
  // The wooden skirting stands in front of the tile, never on the same plane.
  for(let y=.29;y<1.66;y+=.27)box(1.09,y,4.650,2.09,.007,.002,m.dark);for(let x=.08;x<2.12;x+=.52)box(x,.885,4.650,.005,1.55,.002,m.dark);
  // Visible extractor grille and housing, as beside the sink in the photograph.
  extractor(1.87,3.005,4.327,0,.23);
  const rugGroup=group(1.84,.012,.84,Math.PI/2),rugGeo=new T.PlaneGeometry(1.27,2.25,1,400),rugUV=rugGeo.attributes.uv;
  // Mirror the end border at equal density; do not stretch an isolated strip.
  for(let i=0;i<rugUV.count;i++){const v=rugUV.getY(i);rugUV.setY(i,.5+Math.abs(v-.5));}rugUV.needsUpdate=true;
  const rug=new T.Mesh(rugGeo,m.kitchenRug);rug.rotation.x=-Math.PI/2;rug.receiveShadow=true;rugGroup.add(rug);
  const body=group();for(const x of [1.16,1.80])box(x,.46,3.15,.025,.80,2.89,cab,false,body);for(const z of [1.72,4.58])box(1.48,.46,z,.66,.80,.025,cab,false,body);box(1.48,.14,3.15,.66,.025,2.89,cab,false,body);collisions.push({x0:1.15,x1:1.81,z0:1.70,z1:4.60});box(1.48,.09,3.15,.58,.16,2.75,dark);
  // Counter is assembled around a genuine basin opening, rather than a solid slab beneath it.
  box(1.48,.905,2.52,.66,.06,1.65,ceramic);box(1.48,.905,4.51,.66,.06,.14,ceramic);
  box(1.19,.905,3.85,.09,.06,1.02,ceramic);box(1.77,.905,3.85,.09,.06,1.02,ceramic);box(1.48,.905,3.43,.60,.06,.17,ceramic);box(1.48,.905,4.32,.60,.06,.13,ceramic);
  box(1.98,1.10,3.20,.40,.065,3.11,m.wood,true);box(1.795,1.001,3.20,.035,.133,3.11,cab);box(1.96,.55,1.70,.035,1.07,.035,dark);
  const hob=rounded(1.45,.942,2.15,.51,.013,.59,m.black,.012);
  for(const [x,z,r] of [[1.45,2.28,.112],[1.30,1.99,.065],[1.58,1.99,.085]]){const ring=new T.Mesh(new T.TorusGeometry(r,.0024,6,48),steel);ring.rotation.x=-Math.PI/2;ring.position.set(x,.951,z);root.add(ring);}
  // Oven and handles face the working aisle (west), directly below the hob.
  rounded(1.131,.48,2.15,.03,.65,.62,dark,.008);rounded(1.107,.45,2.15,.012,.43,.54,m.black,.004);box(1.096,.70,2.15,.025,.025,.59,steel);
  for(const z of [1.97,2.15,2.33]){const o=cyl(1.09,.77,z,.022,.025,dark);o.rotation.z=Math.PI/2;}
  box(1.09,.43,2.15,.008,.33,.44,new T.MeshStandardMaterial({color:'#394144',roughness:.2,metalness:.45}));
  for(let y=.24;y<.85;y+=.22){box(1.13,y,2.76,.028,.21,.52,cab);rod([1.10,y+.05,2.60],[1.10,y+.05,2.93],.007,dark);}
  for(const z of [3.29,3.84,4.37]){box(1.13,.48,z,.028,.72,.52,cab);rod([1.10,.35,z-.16],[1.10,.75,z-.16],.008,dark);}
  // Light composite sink: square bowl and ribbed draining board at its right.
  const sink=group(1.48,0,3.83,0);const basin=new T.Shape();basin.moveTo(-.28,-.34);basin.lineTo(.28,-.34);basin.lineTo(.28,.19);basin.lineTo(-.28,.19);basin.closePath();
  // Rounded perimeter pieces and recessed ceramic interior.
  rounded(0,.75,-.075,.52,.024,.45,ceramic,.04,sink);
  for(const x of [-.272,.272])rounded(x,.837,-.075,.035,.19,.51,ceramic,.016,sink);
  for(const z of [-.325,.19])rounded(0,.837,z,.57,.19,.035,ceramic,.014,sink);
  rounded(0,.934,.31,.59,.028,.22,ceramic,.013,sink);
  for(let x=-.24;x<.25;x+=.052)rounded(x,.951,.31,.008,.007,.18,m.white,.003,sink);
  const drain=new T.Mesh(new T.CylinderGeometry(.042,.042,.004,32),steel);drain.position.set(0,.767,-.06);sink.add(drain);
  rounded(.13,.952,.235,.076,.025,.076,ceramic,.008,sink);rounded(.13,.993,.235,.052,.080,.052,dark,.008,sink);tube([[.13,.97,.235],[.13,1.23,.235],[.04,1.33,.235],[-.08,1.28,.235],[-.08,1.17,.235]],.016,dark,sink);
  return body;
 }
 function fridge(){const g=group(.46,0,.51);const shell=new T.MeshStandardMaterial({color:'#727576',roughness:.38,metalness:.48});
  for(const x of [-.30,.30])box(x,.96,0,.035,1.90,.64,shell,false,g);box(0,.96,-.30,.60,1.90,.035,shell,false,g);for(const y of [.04,.66,1.90])box(0,y,0,.62,.04,.64,shell,false,g);
  box(0,1.28,-.27,.55,1.20,.025,m.white,false,g);for(const x of [-.27,.27])box(x,1.28,0,.02,1.20,.57,m.white,false,g);box(0,.34,-.27,.55,.55,.025,m.white,false,g);
  for(const y of [.76,1.06,1.36,1.65])box(0,y,.01,.55,.015,.53,m.glass,false,g);
  for(const y of [.19,.46])rounded(0,y,.02,.52,.23,.50,m.white,.018,g);
  const doors=[];for(const [y,h] of [[1.29,1.19],[.34,.59]]){const p=new T.Group();p.position.set(.30,y,.34);g.add(p);rounded(-.30,0,0,.61,h,.055,shell,.012,p);rounded(-.30,0,-.036,.54,h-.06,.016,m.white,.005,p);box(-.591,h/2-.15,.016,.006,.22,.016,dark,false,p);box(-.30,h/2-.008,.015,.55,.007,.015,dark,false,p);doors.push(p);}
  action('fridge','kitchen','Холодильник',[g],v=>doors.forEach(p=>p.rotation.y=v*Math.PI*.56));collisions.push({x0:.13,x1:.80,z0:.18,z1:.85});
 }
 function sockets(){function unit(x,y,z,rot,count=1,tv=false){const g=group(x,y,z,rot);rounded(0,0,0,.08*count,.076,.014,dark,.003,g);for(let i=0;i<count;i++){const xx=(i-(count-1)/2)*.08;const disk=new T.Mesh(new T.CylinderGeometry(.024,.024,.005,24),m.black);disk.rotation.x=Math.PI/2;disk.position.set(xx,0,.01);g.add(disk);if(tv&&i===0){const coax=new T.Mesh(new T.TorusGeometry(.009,.002,6,18),steel);coax.position.set(xx,0,.017);g.add(coax);}else for(const s of [-1,1])box(xx+s*.008,0,.016,.004,.01,.003,m.metal,false,g);}return g;}
  unit(L.partitionEast+.007,1.48,2.98,Math.PI/2,4,true);unit(L.partitionEast+.007,.25,1.30,Math.PI/2);unit(L.east-.007,.28,4.12,-Math.PI/2,3);
  unit(L.partitionWest-.007,1.19,2.72,-Math.PI/2,4);unit(.067,1.17,.87,Math.PI/2,3);unit(.067,1.40,3.50,Math.PI/2,3);
  unit(1.849,1.1,6.30,-Math.PI/2,2);unit(3.79,.30,6.673,Math.PI);
 }
 function hall(makeMirror){
  // The east-facing recess is across from the bathroom; two doors slide parallel to that wall.
  const x=5.134,z=5.72,g=group(x,0,z,-Math.PI/2),w=1.40;g.scale.x=1.89/w;
  for(const side of [-1,1])box(side*w/2,1.50,-.25,.026,2.99,.50,m.white,false,g);
  box(0,1.50,-.48,w,2.99,.025,m.white,false,g);for(const y of [.06,2.54,3.00])box(0,y,-.25,w,.03,.50,m.white,false,g);
  for(let y=.45;y<2.5;y+=.42)box(-.34,y,-.25,.64,.025,.46,m.white,false,g);rod([.04,2.19,-.22],[.65,2.19,-.22],.012,steel,g);
  for(const xx of [-.355,.355])rounded(xx,2.78,-.23,.69,.43,.49,m.white,.003,g);
  const leaves=[];for(let i=0;i<2;i++){const p=new T.Group();p.position.set((i-.5)*.69,1.29,i*.035+.016);g.add(p);rounded(0,0,0,.70,2.43,.025,m.mirror,.002,p);const mirror=makeMirror(0,0,.016,.673,2.40,0);p.add(mirror);for(const xx of [-.344,.344])box(xx,0,.02,.015,2.46,.022,steel,false,p);leaves.push(p);}
  for(const y of [.055,2.53])box(0,y,.05,w,.024,.07,steel,false,g);
  action('wardrobe','hall','Шкаф-купе',[g],v=>{leaves[0].position.x=-.345+v*.63;leaves[1].position.x=.345;});
  collisions.push({x0:5.094,x1:5.664,z0:4.77,z1:6.68});
  // Intercom on the wall to the right of the entry; service panels to its left.
  const intercom=group(1.996,1.47,6.37,Math.PI/2);rounded(0,0,0,.24,.18,.032,m.white,.007,intercom);box(0,0,.02,.19,.12,.009,m.black,false,intercom);rounded(.18,-.015,.005,.038,.24,.04,m.white,.013,intercom);tube([[.18,-.14,.02],[.19,-.29,.03],[.13,-.29,.03],[.14,-.14,.02]],.003,m.white,intercom);
  for(const [y,h] of [[1.62,.34],[.45,.30]]){const panel=group(3.58,y,6.667,Math.PI);rounded(0,0,0,.32,h,.025,m.white,.005,panel);box(0,0,.015,.27,h-.05,.009,new T.MeshStandardMaterial({color:'#90969a',roughness:.65}),false,panel);box(.10,0,.022,.012,.04,.01,dark,false,panel);}

 }
 function extractor(x,y,z,rotation=0,size=.24){const g=group(x,y,z,rotation);rounded(0,0,0,size,size,.025,m.white,.003,g);const rim=new T.Mesh(new T.TorusGeometry(size*.36,.009,8,32),m.white);rim.position.z=-.018;g.add(rim);const hole=new T.Mesh(new T.CircleGeometry(size*.32,32),dark);hole.rotation.y=Math.PI;hole.position.z=-.017;g.add(hole);for(let i=0;i<5;i++){const ang=i*Math.PI*2/5;const blade=rounded(Math.cos(ang)*size*.16,Math.sin(ang)*size*.16,-.025,size*.11,size*.29,.009,m.white,.007,g);blade.rotation.z=ang-.5;}rod([-size*.37,0,-.03],[size*.37,0,-.03],.006,m.white,g);rod([0,-size*.37,-.03],[0,size*.37,-.03],.006,m.white,g);return g;}
 function pairedLamp(x,y,z,rotation=0){const g=group(x,y,z,rotation);for(const s of [-1,1]){box(s*.10,0,0,.18,.18,.025,m.white,false,g);const lamp=rounded(s*.10,0,.034,.10,.07,.07,m.light,.025,g);lamp.rotation.z=-.4;}return g;}
 function measures(){
  const definitions=[
   ['kitchen-width','kitchen','Ширина кухни','3,31 м',[L.west,.30,.40],[L.partitionWest,.30,.40]],
   ['living-width','living','Ширина комнаты','3,45 м',[L.partitionEast,.30,.40],[L.east,.30,.40]],
   ['living-depth','living','Длина комнаты','4,60 м',[L.east-.15,.30,L.north],[L.east-.15,.30,L.roomEnd]],
   ['bath-width','bath','Ширина санузла','1,80 м',[L.west,.30,L.hallStart+.22],[L.bathEast,.30,L.hallStart+.22]],
   ['bath-depth','bath','Глубина санузла','1,90 м',[L.bathEast-.15,.30,L.hallStart],[L.bathEast-.15,.30,L.rear]],
   ['closet-depth','closet','Глубина гардеробной','1,80 м',[L.east-.15,.30,L.hallStart],[L.east-.15,.30,L.closetRear]],
   ['partition-thickness','partition','Толщина','34,4 см',[L.partitionWest,.30,L.mainStart+.12],[L.partitionEast,.30,L.mainStart+.12]],
   ['partition-main','partition','Основной участок','3,72 м',[L.partitionEast+.05,.30,L.mainStart],[L.partitionEast+.05,.30,L.roomEnd]],
   ['partition-window','partition','Выступ у окна','27 см',[L.partitionEast+.05,.30,L.north],[L.partitionEast+.05,.30,L.pierEnd]],
   ['partition-hall','partition','Выступ в прихожую','75,5 см',[L.partitionEast+.05,.30,L.hallStart],[L.partitionEast+.05,.30,L.partitionEnd]]
  ];
  const heights={living:[6.90,1.25],kitchen:[3.02,1.25],bath:[1.65,5.9],hall:[3.18,6.40],closet:[6.40,6.15]};
  for(const [room,[x,z]] of Object.entries(heights))definitions.push(['height-'+room,room,'Высота потолка','3,20 м',[x,0,z],[x,H,z]]);
  const ma=new T.MeshBasicMaterial({color:'#ffd49a',depthTest:false,depthWrite:false});
  for(const [key,room,label,value,a,b] of definitions){
   measurementItems.push({key,room,label,value});const first=dimensions.children.length,vertical=key.startsWith('height-');
   rod(a,b,.008,ma,dimensions);
   // End ticks sit on the measured finish faces; every horizontal ruler uses y=0.30 m.
   for(const p of [a,b])rod([p[0]-(vertical?.09:0),p[1]-(vertical?0:.09),p[2]],[p[0]+(vertical?.09:0),p[1]+(vertical?0:.09),p[2]],.008,ma,dimensions);
   const c=document.createElement('canvas');c.width=768;c.height=100;const q=c.getContext('2d');q.fillStyle='#142733f5';q.fillRect(0,0,768,100);q.font='500 40px Arial';q.textAlign='center';q.fillStyle='#ffe0af';q.fillText(label+' · '+value,384,63);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const tag=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false,depthWrite:false}));tag.scale.set(1.8,.235,1);tag.position.set((a[0]+b[0])/2,(a[1]+b[1])/2+.17,(a[2]+b[2])/2);tag.renderOrder=100;dimensions.add(tag);
   for(const o of dimensions.children.slice(first)){o.userData.measureKey=key;if(!o.isSprite)o.renderOrder=99;}
  }
 }

 return {measurementItems,extractor,actions,windows,dimensions,toggle,tick,action,windowUnit,sofa,chair,kitchen,fridge,sockets,hall,pairedLamp,measures,rounded,group,tube};
}
