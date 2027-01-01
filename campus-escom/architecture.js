import * as THREE from 'three';
import {CANCHA,enHueco} from 'subsuelo-escom';
import {crearTaller} from 'taller-zonas';
import {tramosReja} from 'reja-escom';
import {PUERTAS,TRANSPORTE} from 'accesos-escom';
import {dibujarReja,dibujarPuertas,dibujarTrolebus} from 'accesos-ipn';
import {crearDetalleEdificios} from 'detalle-edificios';
import {crearDetalleExteriores,ladosDePuente,mesasDeEstudio} from 'detalle-exteriores';
import {adoquinado,JARDINERAS} from 'explanada-escom';

// Geometría propia de ESCOM. Niveles documentados; detalles de fachada interpretados de fotografías.
export function createEscomArchitecture({data,world,X,Z,box,material,meshPoly,line,label,tree,registerEditable,roofColor}){
 const H=data.storeyHeight;
 // Detalle por zonas (24 dic 2026): taller-zonas.js junta las piezas; detalle-edificios.js y detalle-exteriores.js dicen cuáles y de qué fuente salen.
 const taller=crearTaller();
 function volume(parent,poly,y,h,color,name,huecos=[]){
  const s=new THREE.Shape();poly.forEach((p,i)=>i?s.lineTo(X(p[0]),-Z(p[1])):s.moveTo(X(p[0]),-Z(p[1])));s.closePath();
  for(const q of huecos){const r=new THREE.Path();q.forEach((p,i)=>i?r.lineTo(X(p[0]),-Z(p[1])):r.moveTo(X(p[0]),-Z(p[1])));r.closePath();s.holes.push(r);}
  const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}),material(color));m.rotation.x=-Math.PI/2;m.position.y=y;m.name=name;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
 }
 // El eje X local sigue la arista a–b. Los pabellones se construyen dentro de su huella editable.
 function facadeFrame(parent,name,a,b){
  const dx=X(b[0])-X(a[0]),dz=Z(b[1])-Z(a[1]);
  const frame=new THREE.Group();frame.name=name;frame.position.set(X(a[0]),0,Z(a[1]));
  frame.rotation.y=-Math.atan2(dz,dx);parent.add(frame);
  return {frame,width:Math.hypot(dx,dz)};
 }
 function cafeteria(b,g,h){
  const p=b.polygons[0],{frame,width}=facadeFrame(g,'Pabellon_cafeteria',p[0],p[1]);
  // Planta en L: cocina al norponiente (closed × back) y comedor abierto a lo largo del lado oriente (depth).
  const lado=(a,b)=>Math.hypot(X(p[b][0])-X(p[a][0]),Z(p[b][1])-Z(p[a][1])),depth=lado(1,2),back=lado(5,0);
  const closed=lado(4,5),eave=h+.1,rise=1.05;
  box(frame,'Piso_terraza',(closed+width)/2,.23,depth/2,width-closed,.12,depth,'#aeaa99');box(frame,'Piso_de_cocina',closed/2,.23,back/2,closed,.12,back,'#aeaa99');
  // Cocina hueca: muros de ladrillo con la puerta al comedor entre las dos ventanillas.
  for(const z of [.07,back-.07])box(frame,'Cocina_y_mostrador',closed/2,h/2,z,closed,h,.14,'#9c5b45');
  box(frame,'Cocina_y_mostrador',.07,h/2,back/2,.14,h,back,'#9c5b45');
  for(const [z0,z1]of [[0,back*.5-.5],[back*.5+.5,back]])box(frame,'Cocina_y_mostrador',closed-.07,h/2,(z0+z1)/2,.14,h,z1-z0,'#9c5b45');
  box(frame,'Cocina_y_mostrador',closed-.07,(h+2.3)/2,back/2,.14,h-2.3,1,'#9c5b45');
  box(frame,'Barra_de_cocina',closed-1.1,.75,back*.2,.7,.95,back*.36,'#c9c7bf');box(frame,'Estufa_de_cocina',.6,.75,back*.5,.8,.95,back*.6,'#8d9391');
  for(const z of [.04,back-.04])box(frame,'Ventana_taller_cafeteria',closed/2,h*.6,z,closed*.73,h*.31,.12,'#7f9499');
  for(const z of [back*.25,back*.74]){
   box(frame,'Ventanilla_de_servicio',closed,h*.60,z,.09,h*.34,back*.34,'#aab8aa');
   box(frame,'Repisa_de_servicio',closed+.18,h*.41,z,.44,.11,back*.35,'#d2ccba');
  }
  for(const z of [.25,depth*.34,depth*.66,depth-.25])box(frame,'Columna_del_comedor',width-.26,eave/2,z,.20,eave,.20,'#c3c5bb');
  for(const z of [(back+depth)/2,depth-.25])box(frame,'Columna_del_comedor',closed+.2,eave/2,z,.20,eave,.20,'#c3c5bb');
  for(const [from,to,ya,yb,largo] of [[0,closed,eave,eave+rise,back],[closed,width,eave+rise,eave,depth]]){
   const panel=box(frame,'Cubierta_de_lamina', (from+to)/2,(ya+yb)/2,largo/2,Math.hypot(to-from,yb-ya),.16,largo,'#9c5647');
   panel.rotation.z=Math.atan2(yb-ya,to-from);
   for(let k=1;k<=6;k++){
    const t=k/7;box(frame,'Nervio_de_lamina',from+(to-from)*t,ya+(yb-ya)*t+.10,largo/2,.08,.07,largo,'#85463a');
   }
  }
  // Los bordes de lámina conservan el contorno exterior del pabellón que ya fija el PNG.
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length],dx=X(b[0])-X(a[0]),dz=Z(b[1])-Z(a[1]),length=Math.hypot(dx,dz);
   const edge=new THREE.Group();edge.name='Remate_de_alero';edge.position.set((X(a[0])+X(b[0]))/2,eave,(Z(a[1])+Z(b[1]))/2);edge.rotation.y=Math.atan2(dx,dz);g.add(edge);
   box(edge,'Borde_de_cubierta',.28,.06,0,.70,.13,length,'#aeaaa1');
   const bays=Math.max(1,Math.round(length/4.6));
   for(let k=0;k<=bays;k++)box(edge,'Cabeza_de_correa',.36,.04,-length/2+k*length/bays,.55,.16,.50,'#b3afa6');
  }
 }
 function coffeeKiosk(b,g,h){
  const p=b.polygons[0],{frame,width}=facadeFrame(g,'Barra_frente_a_Gestion',p[0],p[3]);
  const depth=Math.hypot(X(p[1][0])-X(p[0][0]),Z(p[1][1])-Z(p[0][1]));
  const left=width*.12,right=width*.88,front=depth*.79,back=depth*.22;
  box(frame,'Plataforma_barra',width/2,.23,depth/2,width,.12,depth,'#c79c89');
  // Barra hueca: se entra por la cabecera poniente.
  for(const [n,y,alto,c]of [['Antepecho_ladrillo',h*.20,h*.40,'#a96b52'],['Ventanales_verdes',h*.57,h*.37,'#77978d']]){
   for(const z of [front-.06,back+.06])box(frame,n,width/2,y,z,right-left,alto,.12,c);
   box(frame,n,right-.06,y,depth/2,.12,alto,front-back,c);
   for(const [z0,z1]of [[back,depth/2-.5],[depth/2+.5,front]])box(frame,n,left+.06,y,(z0+z1)/2,.12,alto,z1-z0,c);
  }
  box(frame,'Cafetera',width*.55,1.25,back+.45,.9,.6,.5,'#3b3e40');
  for(const z of [front,back]){
   box(frame,'Mostrador_continuo',width/2,h*.39,z,right-left,.12,.26,'#dad7c6');
   for(let k=0;k<=4;k++)box(frame,'Marco_ventanilla',left+(right-left)*k/4,h*.57,z,.10,h*.38,.11,'#edf0e5');
  }
  box(frame,'Friso_sobre_ventanillas',width/2,h*.81,depth/2,right-left,h*.13,front-back,'#d4d7c8');
  for(const x of [.26,width-.26])for(const z of [.26,depth-.26])box(frame,'Pilar_blanco_del_quiosco',x,h/2,z,.21,h,.21,'#e7e9df');
  box(frame,'Losa_blanca_en_voladizo',width/2,h,depth/2,width,.34,depth,'#ecebdb');box(frame,'Cubierta_rojiza_de_la_barra',width/2,h+.19,depth/2,width-.3,.05,depth-.3,'#a06f62');
 }
 function publicFront(b,g,p,h){
  const lab=b.id==='LAB';
  const edge=lab?[p[0],p[6]]:[p[0],p[1]];
  const {frame,width}=facadeFrame(g,lab?'Portada_Laboratorios':'Frente_Gobierno_explanada',...edge);
  const depth=lab?1.9:1.35,base=.25;
  if(lab){
   // Muro ciego de paneles con atrio central abierto de 4.4 m de profundidad en PB, P1 y P2 (fotos #1–#18 del corpus).
   const claro='#cbcbc5',junta='#9c9d98',v0=width*.36,v1=width*.645,vw=v1-v0,vc=(v0+v1)/2,alto=h*.785,tope=base+h+.55,depthVest=4.4;
   for(const [x0,x1]of [[0,v0],[v1,width]])box(frame,'Muro_ciego_de_paneles',(x0+x1)/2,(base+tope)/2,depth/2,x1-x0,tope-base,depth,claro);
   box(frame,'Dintel_sobre_vano',vc,(base+alto+tope)/2,depth/2,vw,tope-base-alto,depth,claro);
   // Muros laterales del atrio remetido.
   for(const sx of [v0+.06,v1-.06])box(frame,'Costado_atrio_LAB',sx,base+alto/2,depthVest/2,.12,alto,depthVest,'#bcbcb5');
   // El atrio se abre al pasillo transversal: al fondo se ven la escalera real (detalle-edificios.js) y el mural del P2.
   // Losas, plafones reticulares con LED, antepechos y escalera diagonal con pasamanos amarillo.
   for(const k of [0,1,2]){
    const yk=base+k*H;
    if(k>0){
     box(frame,'Losa_de_galeria',vc,yk-.13,1.08,vw,.22,2.16,'#b4b3ad');
     box(frame,'Antepecho_de_galeria',vc,yk+.55,.52,vw,1.18,.14,'#c8c8c2');
    }
    const yLed=k<2?yk+H-.42:base+alto-.1;
    box(frame,'Plafon_atrio_LAB',vc,yLed+.05,1.08,vw,.08,2.16,'#ecebe6');
    for(const dx of [-vw*.22,vw*.22])box(frame,'Luminaria_atrio_LAB',vc+dx,yLed,depthVest*.42,1.1,.04,.42,'#fff4cf');
   }
   for(let k=1;k<9;k++){const y=base+(tope-base)*k/9;for(const [x0,x1]of y>base+alto?[[0,width]]:[[0,v0],[v1,width]])box(frame,'Junta_horizontal_de_panel',(x0+x1)/2,y,-.008,x1-x0,.045,.02,junta);}
   for(const x of [width*.135,width*.865])box(frame,'Junta_vertical_de_panel',x,(base+tope)/2,-.008,.045,tope-base,.02,junta);
   for(const x of [v0,v1])box(frame,'Junta_vertical_de_panel',x,(base+alto+tope)/2,-.008,.045,tope-base-alto,.02,junta);
   for(const x of [width*.26,width*.8]){box(frame,'Brazo_de_reflector',x,tope+.22,.3,.06,.44,.06,'#6d7272');box(frame,'Reflector_de_azotea',x,tope+.48,.1,.5,.32,.2,'#26489a');}
   // Rampa peatonal de concreto en el costado noreste (foto #6 del corpus).
   const rp=box(frame,'Rampa_acceso_LAB',width-1.2,base+.16,-.85,2.2,.24,2.4,'#c4c1b7');rp.rotation.x=.14;
   // La plataforma con mástiles del frente LAB está en detalle-exteriores.js (zona 21).
  }else{
   // Fase 3: bandas de concreto tono gris pizarra/índigo, tramo central abierto en P1 con spots LED, claristorio continuo en PB.
   const puente=width-3.3; // el puente de P1 entra por el extremo poniente
   box(frame,'Banda_de_concreto_frente_plaza',width/2,base+h*.90,depth/2,width,h*.19,depth,'#7a7c88');
   box(frame,'Banda_de_concreto_frente_plaza',puente/2,base+h*.52,depth/2,puente,h*.19,depth,'#7a7c88');
   box(frame,'Umbral_puente_GOB',(puente+width)/2,base+H-.22,.8,width-puente,.4,1.6,'#7a7c88');
   for(let k=1;k<6;k++)box(frame,'Junta_banda_GOB',width*k/6,base+h*.71,-.008,.05,h*.56,.02,'#50525c');
   const c0=width*.32,c1=width*.68;
   box(frame,'Galeria_acristalada_alta',c0/2,base+h*.72,depth-.12,c0,h*.22,.20,'#46585c');
   box(frame,'Galeria_acristalada_alta',(c1+puente)/2,base+h*.72,depth-.12,puente-c1,h*.22,.20,'#46585c');
   box(frame,'Plafon_central_GOB',width/2,base+h*.82,depth*.55,c1-c0,.08,depth*1.1,'#ecebe6');
   for(const sx of [width*.4,width*.5,width*.6]){const sp=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.04,10),material('#fff4cf'));sp.position.set(sx,base+h*.815,depth*.45);frame.add(sp);}
   for(const sx of [c0+.2,c1-.2])box(frame,'Columna_P1_GOB',sx,base+h*.71,depth*.4,.36,h*.24,.36,'#e4e2da');
   const landing=width*.49,stairWidth=Math.min(4,width*.15);
   for(const x of [landing/2,(landing+width)/2]){
    const w=(x<landing?landing:width-landing)-stairWidth/2;
    // Al poniente el cancel es la entrada abierta a la planta baja.
    const m=x+(x<landing?-1:1)*stairWidth/4,p=width-9.6;for(const [d,e]of x<landing?[[m-w/2,m+w/2]]:[[m-w/2,p-1.1],[p+1.1,m+w/2]])box(frame,'Paño_claro_planta_baja',(d+e)/2,base+h*.17,depth-.10,e-d,h*.34,.2,'#d8d5c8');
    box(frame,'Claristorio_PB_GOB',x+(x<landing?-1:1)*stairWidth/4,base+h*.37,depth-.12,w,h*.09,.16,'#2f3c40');
   }
   for(const x of [width*.16]){
    box(frame,'Cancel_de_planta_baja',x,base+h*.16,depth-.23,2.4,h*.32,.06,'#3d5052');
    box(frame,'Travesaño_del_cancel',x,base+h*.23,depth-.27,2.4,.085,.06,'#c3c8be');
    box(frame,'Parteluz_de_la_puerta',x,base+h*.16,depth-.27,.08,h*.32,.06,'#c3c8be');
   }
   for(let k=1;k<13;k++){const px=width*k/13;if(px>c0&&px<c1||px>puente)continue;box(frame,'Parteluz_del_piso_alto',px,base+h*.72,depth-.24,.10,h*.22,.08,'#c4c8be');}
  }
 }
 const detalle=crearDetalleEdificios({taller,data,X,Z,volume,box,roofColor:b=>roofColor?roofColor(b):b.roof}),exteriores=crearDetalleExteriores({taller,data,world,X,Z});
 function renderBuilding(b,g){
  const h=b.floors*H;
  if(b.id==='CAF'){cafeteria(b,g,h);return;}
  if(b.id==='CAFE'){coffeeKiosk(b,g,h);return;}
  if(b.id==='AUD'){detalle.auditorio(b,g);return;}
  if(b.id==='GOB'){detalle.gobierno(b,g);publicFront(b,g,b.polygons[2],h);return;}
  if(!detalle.aulas(b,g))for(const [i,p]of b.polygons.entries()){volume(g,p,.25,h,'#c9c8bd',b.id+'_cuerpo_'+i);volume(g,p,h+.25,.18,roofColor?roofColor(b):b.roof,b.id+'_cubierta');}
  if(b.id==='LAB'){
   publicFront(b,g,b.polygons[0],h);
  }
  if(b.id==='5'){
   // Dos núcleos de circulación documentados en extremos del plano de 2022.
   for(const p of data.liftCores){const m=box(g,'Nucleo_vertical_edificio_5',X(p[0]),h/2,Z(p[1]),3.2,h+1,3.2,'#c7c9c3');m.rotation.y=data.campusYaw;}
  }
 }
 function marker(m){
  const g=new THREE.Group();g.name='Hito_'+m.id;g.position.set(X(m.point[0]),0,Z(m.point[1]));world.add(g);registerEditable('landmark_'+m.id,m.name,'landmark',g);
  if(m.kind==='flag'){
   const mast=new THREE.Mesh(new THREE.CylinderGeometry(.06,.1,12,8),material('#c7ccce'));mast.position.y=6;g.add(mast);
   for(const [i,color]of ['#176b48','#eee9da','#bd353b'].entries())box(g,'Bandera_Mexico_'+i,.4+i*.7,10.8,0,.7,1.25,.055,color);
   box(g,'Base_asta',0,.2,0,.8,.4,.8,'#a9aaa0');
  }else{
   const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=192;const c=canvas.getContext('2d');c.fillStyle='#006699';c.fillRect(0,0,1024,192);c.textAlign='center';c.fillStyle='#fff';c.font='bold 112px sans-serif';c.fillText('ESCOM · IPN',512,128);
   const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;const mesh=new THREE.Mesh(new THREE.PlaneGeometry(9,1.69),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));mesh.position.y=2.9;mesh.rotation.y=data.campusYaw;mesh.userData.disposeMaterial=true;g.add(mesh);
   for(const x of [-3.7,3.7])box(g,'Poste_rotulo',x,1.4,0,.12,2.8,.12,'#707c7e');
  }
 }
 /** Sombrilla redonda de gajos azul marino y blancos. */
 function sombrilla(g){
  for(const [nombre,color,gajos]of [['Sombrilla_gajos_azules','#2b3557',[0,1,2,4,5,6]],['Sombrilla_gajos_blancos','#eceae3',[3,7]]]){
   const pos=[];for(const k of gajos){const a=k*Math.PI/4,b=a+Math.PI/4;pos.push(0,.34,0,1.75*Math.cos(b),-.28,1.75*Math.sin(b),1.75*Math.cos(a),-.28,1.75*Math.sin(a));}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
   const m=new THREE.Mesh(geo,material(color));m.name=nombre;m.position.y=2.65;m.castShadow=true;g.add(m);
  }
 }
 function studyArea(area){
  const south=area.id==='1088051109';
  const p=area.polygon,xs=p.map(q=>X(q[0])),zs=p.map(q=>Z(q[1]));meshPoly(world,p,.28,south?'#a3a79a':'#7f985d','Área_de_estudio');
  for(const [x,z,giro]of mesasDeEstudio(p.map(q=>[X(q[0]),Z(q[1])]),data.walkways.map(w=>w.map(q=>[X(q[0]),Z(q[1])])),south)){
   const g=new THREE.Group();g.name='Mesa_exterior';g.position.set(x,0,z);g.rotation.y=-giro;world.add(g);
   // Fases 4 y 10: tanto el Área Norte como la Sur tienen mesas redondas de concreto blanco con bancas curvas y sombrillas azules.
   const concrete=material('#d8dad2');
   function disk(name,r,y,height){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,height,24),concrete);m.name=name;m.position.y=y;m.receiveShadow=true;g.add(m);}
   disk('Mesa_redonda_de_concreto',.66,.79,.14);disk('Pedestal_redondo_de_mesa',.18,.42,.68);
   for(const dx of [-1.15,1.15]){
    const seat=new THREE.Mesh(new THREE.RingGeometry(1.00,1.35,20,1,dx<0?-.65:Math.PI-.65,1.30),concrete);
    seat.name='Asiento_curvo_de_concreto';seat.rotation.x=-Math.PI/2;seat.position.y=.48;seat.receiveShadow=true;g.add(seat);
    box(g,'Base_del_asiento_curvo',dx,.23,0,.25,.48,.36,'#c6cac1');
   }
   sombrilla(g);
   box(g,'Mástil',0,1.4,0,.07,2.8,.07,'#737d77');
  }
 }
 function paintCourt(points,color,width=.095){
  // El andador existente, donde cruza el perímetro de referencia, queda por encima de la pintura.
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1];
   const m=box(world,'Pintura_de_cancha', (a[0]+b[0])/2,.309,(a[1]+b[1])/2,width,.007,Math.hypot(dx,dz),color);
   m.rotation.y=Math.atan2(dx,dz);
  }
 }
 function courtMarkings(p){
  const a=p[0],b=p[4],c=p[2];
  const xy=(u,v)=>[X(a[0]+u*(b[0]-a[0])+v*(c[0]-a[0])),Z(a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]))];
  const rule=(coords,color)=>paintCourt(coords.map(([u,v])=>xy(u,v)),color);
  const pale='#f0ecdc',ochre='#dbbc68';
  rule([[.04,.505],[.96,.505]],pale);
  rule(Array.from({length:33},(_,k)=>{const t=k*Math.PI/16;return [.50+.115*Math.cos(t),.505+.062*Math.sin(t)];}),pale);
  for(const end of [0,1]){
   const v=d=>end?1-d:d;
   rule([[.34,v(.015)],[.34,v(.20)],[.66,v(.20)],[.66,v(.015)]],pale);
   rule(Array.from({length:25},(_,k)=>{const t=k*Math.PI/24;return [.50+.16*Math.cos(t),v(.20+.072*Math.sin(t))];}),pale);
   rule(Array.from({length:29},(_,k)=>{const t=k*Math.PI/28;return [.50+.41*Math.cos(t),v(.05+.21*Math.sin(t))];}),ochre);
  }
 }
 // Nodo del acceso en el modelo. El portón, la caseta y la pluma documentados están en detalle-exteriores.js (zonas 05 y 17); las demás
 // puertas y los vigilantes salen de accesos-escom.js.
 function accesoAbierto(gate,x,z){
  const g=new THREE.Group();g.name='Acceso_'+gate.id;g.position.set(x,0,z);world.add(g);
 }
 function pointInsideRaw(x,z,p){let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!=(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])inside=!inside;return inside;}
 function environment(){
  for(const p of data.lawns)meshPoly(world,p,.29,'#83a768','Jardín');
  const plaza=data.plazas.find(p=>p.id==='EXPLANADA');
  if(plaza)world.add(adoquinado(plaza.polygon.map(p=>[X(p[0]),Z(p[1])])));
  // Los primeros árboles son los de las jardineras de la explanada, en el orden de JARDINERAS.
  for(const [i,p]of data.explicitTrees.entries())tree(...p,.85,false,0,JARDINERAS[i]);
  for(const area of data.studyAreas)studyArea(area);
  for(const [i,p]of data.courts.entries()){
   if(i===2){meshPoly(world,p,CANCHA.piso,'#4c6352','Cancha_2');continue;} // hundida: la pinta detalle-exteriores.js
   meshPoly(world,p,.3,['#3d4a61','#8795ab','#4c6352'][i],'Cancha_'+i);
   const pts=p.map(q=>[X(q[0]),Z(q[1])]);
   {
    line(world,[...pts,pts[0]],'#ede7d0',.13,.34);
    const center=pts.reduce((s,p)=>[s[0]+p[0]/pts.length,s[1]+p[1]/pts.length],[0,0]);line(world,Array.from({length:33},(_,k)=>[center[0]+1.8*Math.cos(k*Math.PI/16),center[1]+1.8*Math.sin(k*Math.PI/16)]),'#ede7d0',.12,.34);
   }
  }
  // Parking polygons follow their footprint, rather than a rotated bounding rectangle covering gardens.
  for(const p of data.parkingPolygons){
   const poly=p.polygon,sp=data.parkingStalls[p.id]||[],xs=poly.map(q=>X(q[0])),zs=poly.map(q=>Z(q[1])),cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2,g=new THREE.Group();g.position.set(cx,0,cz);g.name='Estacionamiento_'+p.id;world.add(g);
   const m=meshPoly(g,p.polygon,.23,'#858c83',p.id);m.geometry.translate(-cx,cz,0);
   // ShapeGeometry lies in local XY before -PI/2 rotation; translation above preserves world X/Z.
   for(const [a,b]of sp)line(g,[[X(a[0])-cx,Z(a[1])-cz],[X(b[0])-cx,Z(b[1])-cz]],'#d8b440',.08,.27);
   registerEditable('parking_'+p.id,p.name,'parking',g,{width:Math.max(...xs)-Math.min(...xs),depth:Math.max(...zs)-Math.min(...zs)});
   label(p.name,cx,1,cz,'place');
  }
  // Donde un andador cruza un estacionamiento no hay losa: sólo las dos rayas del paso peatonal (detalle-exteriores.js).
  for(const [i,p]of data.walkways.entries()){
   const color=i===0||i===12?'#c7a79b':'#cfc2a8',enCajones=q=>enHueco(X(q[0]),Z(q[1]))||data.parkingPolygons.some(k=>pointInsideRaw(X(q[0])+895,Z(q[1])+390,k.polygon));
   for(let k=1;k<p.length;k++){
    const a=p[k-1],b=p[k],n=Math.ceil(Math.hypot(X(b[0])-X(a[0]),Z(b[1])-Z(a[1]))/.4),en=t=>[a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n];
    for(let t=0;t<n;){let u=t;while(u<n&&enCajones(en(u+.5))===enCajones(en(t+.5)))u++;if(!enCajones(en(t+.5)))line(world,[en(t),en(u)].map(q=>[X(q[0]),Z(q[1])]),color,2.4,.3);t=u;}
   }
  }
  for(const b of data.bridges)for(const level of [1,2]){
   const a=[X(b.a[0]),Z(b.a[1])],p=[X(b.b[0]),Z(b.b[1])],dx=p[0]-a[0],dz=p[1]-a[1],len=Math.hypot(dx,dz),g=new THREE.Group();g.name='Puente_entre_edificios_P'+level;g.position.set((a[0]+p[0])/2,level*H+.2,(a[1]+p[1])/2);g.rotation.y=Math.atan2(dx,dz);world.add(g);
   box(g,'Losa_puente',0,0,0,b.width,.22,len,'#b89b8d');
   for(let q=-len/2+1.2;q<len/2-.5;q+=1.2)box(g,'Junta_losa_puente',0,.116,q,b.width-.18,.01,.04,'#8f776c');
   for(const zt of [-len/2+.3,len/2-.3])box(g,'Franja_umbral_puente',0,.118,zt,b.width-.2,.012,.14,'#d9a92e');
   // Fases 4 y 5: puentes techados con plafón reticular blanco, luminarias LED y columnas de apoyo en P2.
   if(level===2&&!b.descubierto){
    box(g,'Cubierta_puente',0,H-.05,0,b.width+.24,.28,len,'#cbcac2');
    for(const sx of [-1,1])for(let q=-len/2+1.0;q<=len/2-1.0;q+=Math.max(4.0,(len-2)/Math.max(1,Math.round((len-2)/4.8))))box(g,'Columna_cubierta_puente',sx*(b.width/2-.06),(1.08+H-.18)/2,q,.18,H-1.26,.18,'#e4e2da');
   }
   if(level===1||!b.descubierto)box(g,'Plafon_puente',0,H-.2,0,b.width-.12,.06,len-.1,'#ecebe6');
   if(level===1||!b.descubierto)for(let q=-len/2+2.0;q<len/2-1.2;q+=3.2)box(g,'Luminaria_puente',0,H-.24,q,.45,.04,1.1,'#fff4cf');
   const lados=ladosDePuente(b,data.bridges);
   for(const s of [-1,1])for(const [z0,z1]of lados[s]){
    box(g,'Antepecho_opaco_del_puente',s*b.width/2,.54,(z0+z1)/2,.12,1.12,z1-z0,'#cbcac2');
    box(g,'Junta_banda_puente',s*(b.width/2+.065),.54,(z0+z1)/2,.02,.04,z1-z0,'#98968d');
   }
   // El puente que dobla se cierra en la punta: el paso sigue por el ramal.
   if(lados.cierre)box(g,'Antepecho_opaco_del_puente',-lados.cierre*.0225,.54,len/2,b.width+.045,1.12,.12,'#cbcac2');
  }
  for(const m of data.landmarks)marker(m);
  for(const gate of data.gates){const x=X(gate.point[0]),z=Z(gate.point[1]);accesoAbierto(gate,x,z);label(gate.name,x,4,z,'pedestrian');}
  exteriores.construir(H);
  perimeterWall();
  detalle.exterior(world);detalle.totems();
  world.userData.zonasOmitidas=exteriores.cerrar();
 }
 // El trazado excluye los accesos propios y el espacio de los andadores de Zacatenco.
 function perimeterWall(){
  const sitio=data.site.map(p=>[X(p[0]),Z(p[1])]),reja=dibujarReja(tramosReja(data),{recintos:[sitio]});
  reja.name='Barda_perimetral';reja.userData={evidencia:'ilustrativa',fuente:'Foto «Rejas remodeladas» del IPN (dic 2026). Pasos de OpenStreetMap en Zacatenco. Medidas y continuidad aproximadas.'};
  world.add(reja,dibujarPuertas(PUERTAS));
  if(TRANSPORTE){const t=dibujarTrolebus(TRANSPORTE);t.getObjectByName('Trolebus_recorrido')?.removeFromParent();world.add(t);} // la calle ya la dibuja vialidades-escom.js
 }
 return {renderBuilding,environment,taller};
}
