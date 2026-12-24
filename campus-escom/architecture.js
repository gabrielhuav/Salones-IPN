import * as THREE from 'three';

// Geometría propia de ESCOM. Niveles documentados; detalles de fachada interpretados de fotografías.
export function createEscomArchitecture({data,world,X,Z,box,material,meshPoly,line,label,tree,registerEditable,roofColor}){
 const H=data.storeyHeight;
 function volume(parent,poly,y,h,color,name){
  const s=new THREE.Shape();poly.forEach((p,i)=>i?s.lineTo(X(p[0]),-Z(p[1])):s.moveTo(X(p[0]),-Z(p[1])));s.closePath();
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
  const depth=Math.hypot(X(p[5][0])-X(p[0][0]),Z(p[5][1])-Z(p[0][1]));
  const closed=width*.57,eave=h+.1,rise=1.05;
  box(frame,'Piso_terraza',width/2,.23,depth/2,width,.12,depth,'#aeaa99');
  box(frame,'Cocina_y_mostrador',closed/2,h/2,depth/2,closed,h,depth,'#983f46');
  for(const z of [.04,depth-.04])box(frame,'Ventana_taller_cafeteria',closed/2,h*.6,z,closed*.73,h*.31,.12,'#afb5a4');
  for(const z of [depth*.25,depth*.74]){
   box(frame,'Ventanilla_de_servicio',closed,h*.60,z,.09,h*.34,depth*.34,'#aab8aa');
   box(frame,'Repisa_de_servicio',closed+.18,h*.41,z,.44,.11,depth*.35,'#d2ccba');
  }
  for(const z of [.25,depth*.34,depth*.66,depth-.25])box(frame,'Columna_del_comedor',width-.26,eave/2,z,.20,eave,.20,'#c3c5bb');
  for(const [from,to,ya,yb] of [[0,closed,eave,eave+rise],[closed,width,eave+rise,eave]]){
   const panel=box(frame,'Cubierta_de_lamina', (from+to)/2,(ya+yb)/2,depth/2,Math.hypot(to-from,yb-ya),.16,depth,'#afb4ac');
   panel.rotation.z=Math.atan2(yb-ya,to-from);
   for(let k=1;k<=6;k++){
    const t=k/7;box(frame,'Nervio_de_lamina',from+(to-from)*t,ya+(yb-ya)*t+.10,depth/2,.08,.07,depth,'#bdc2ba');
   }
  }
  // Los bordes de lámina conservan el contorno exterior del pabellón que ya fija el PNG.
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length],dx=X(b[0])-X(a[0]),dz=Z(b[1])-Z(a[1]),length=Math.hypot(dx,dz);
   const edge=new THREE.Group();edge.name='Remate_de_alero';edge.position.set((X(a[0])+X(b[0]))/2,eave,(Z(a[1])+Z(b[1]))/2);edge.rotation.y=Math.atan2(dx,dz);g.add(edge);
   box(edge,'Borde_de_cubierta',.28,.06,0,.70,.13,length,'#a9afa8');
   const bays=Math.max(1,Math.round(length/4.6));
   for(let k=0;k<=bays;k++)box(edge,'Cabeza_de_correa',.36,.04,-length/2+k*length/bays,.55,.16,.50,'#aeb2a9');
  }
 }
 function coffeeKiosk(b,g,h){
  const p=b.polygons[0],{frame,width}=facadeFrame(g,'Barra_frente_a_Gestion',p[0],p[3]);
  const depth=Math.hypot(X(p[1][0])-X(p[0][0]),Z(p[1][1])-Z(p[0][1]));
  const left=width*.12,right=width*.88,front=depth*.79,back=depth*.22;
  box(frame,'Plataforma_barra',width/2,.23,depth/2,width,.12,depth,'#b6b6a7');
  box(frame,'Antepecho_ladrillo',width/2,h*.20,depth/2,right-left,h*.40,front-back,'#a96b52');
  box(frame,'Ventanales_verdes',width/2,h*.57,depth/2,right-left,h*.37,front-back,'#77978d');
  for(const z of [front,back]){
   box(frame,'Mostrador_continuo',width/2,h*.39,z,right-left,.12,.26,'#dad7c6');
   for(let k=0;k<=4;k++)box(frame,'Marco_ventanilla',left+(right-left)*k/4,h*.57,z,.10,h*.38,.11,'#edf0e5');
  }
  box(frame,'Friso_sobre_ventanillas',width/2,h*.81,depth/2,right-left,h*.13,front-back,'#d4d7c8');
  for(const x of [.26,width-.26])for(const z of [.26,depth-.26])box(frame,'Pilar_blanco_del_quiosco',x,h/2,z,.21,h,.21,'#e7e9df');
  box(frame,'Losa_blanca_en_voladizo',width/2,h,depth/2,width,.34,depth,'#ecebdb');
 }
 // Letras del dintel vistas desde la explanada. Cada par de cifras es un punto
 // (x, y) en la cuadrícula del carácter; una barra levanta el trazo.
 function rotuloLaboratorios(frame,width,h){
  const trazos={
   A:'00 26 40/13 33', C:'45 36 16 05 01 10 30 41', D:'00 06 26 45 41 20 00',
   E:'46 06 00 40/03 33', I:'06 46/26 20/00 40', L:'06 00 40',
   M:'00 06 23 46 40', O:'10 01 05 16 36 45 41 30 10',
   P:'00 06 36 45 44 33 03', R:'00 06 36 45 44 33 03/23 40',
   S:'45 36 16 05 04 13 33 42 41 30 10 01', T:'06 46/26 20', U:'06 01 10 30 41 46',
   Ó:'10 01 05 16 36 45 41 30 10/27 38'
  };
  const inscripcion='ESCUELA SUPERIOR DE CÓMPUTO',posiciones=[],indices=[];
  const avance=6, ancho=(inscripcion.length-1)*avance+4;
  for(const [i,letra] of [...inscripcion].entries()){
   if(letra===' ')continue;
   for(const trazo of trazos[letra].split('/')){
    const puntos=trazo.split(' ').map(par=>[i*avance+Number(par[0]),Number(par[1])]);
    for(let j=1;j<puntos.length;j++){
     const [x,y]=puntos[j-1],[u,v]=puntos[j],largo=Math.hypot(u-x,v-y);
     const dx=(u-x)*.29/largo,dy=(v-y)*.29/largo,inicio=posiciones.length/3;
     posiciones.push(x-dx+dy,y-dy-dx,0,u+dx+dy,v+dy-dx,0,
                     u+dx-dy,v+dy+dx,0,x-dx-dy,y-dy+dx,0);
     indices.push(inicio,inicio+1,inicio+2,inicio,inicio+2,inicio+3);
    }
   }
  }
  const geometria=new THREE.BufferGeometry();
  geometria.setAttribute('position',new THREE.Float32BufferAttribute(posiciones,3));
  geometria.setIndex(indices);geometria.computeVertexNormals();
  const letras=new THREE.Mesh(geometria,material('#504c46'));
  letras.name='Inscripcion_Escuela_Superior_de_Computo_LAB';
  letras.rotation.y=Math.PI;
  letras.scale.set(width*.78/ancho,h*.073/6,1);
  letras.position.set(width*.89,.25+h*.866,-.038);
  frame.add(letras);
 }
 function publicFront(b,g,p,h){
  const lab=b.id==='LAB';
  const edge=lab?[p[0],p[6]]:[p[0],p[1]];
  const {frame,width}=facadeFrame(g,lab?'Portada_Laboratorios':'Frente_Gobierno_explanada',...edge);
  const depth=lab?1.9:1.35,base=.25;
  if(lab){
   const inset=.42;
   for(const x of [width*.15+inset/2,width*.85-inset/2])box(frame,'Machon_claro_portada',x,base+h/2,depth/2,width*.30-inset,h,depth,'#cdd0c9');
   box(frame,'Dintel_sobre_vano',width/2,base+h*.87,depth/2,width*.40,h*.26,depth,'#cdd0c9');
   rotuloLaboratorios(frame,width,h);
   box(frame,'Cristal_rehundido_del_atrio',width/2,base+h*.375,depth-.08,width*.40,h*.75,.12,'#435b5e');
   for(const y of [.25+h*.31,.25+h*.61])box(frame,'Antepecho_al_fondo_del_vano',width/2,y,depth-.18,width*.40,.54,.12,'#bdc1b9');
   for(const x of [width*.35,width*.45,width*.55,width*.65])box(frame,'Montante_del_atrio',x,base+h*.375,depth-.20,.12,h*.75,.12,'#b8c3be');
   for(const x of [width*.105,width*.20,width*.80,width*.895]){
    for(const y of [h*.23,h*.48,h*.72])box(frame,'Junta_en_panel',x,y,-.012,width*.19,.045,.03,'#a2aaa7');
    box(frame,'Despiece_vertical_portada',x,base+h*.62,-.012,.045,h*.76,.03,'#a2aaa7');
   }
   // La plataforma y los mástiles del frente LAB no sustituyen el asta editable existente.
   // Se mantienen entre la franja al pie de la fachada y la diagonal de la explanada.
   box(frame,'Plataforma_baja_de_mastiles_LAB',width*.78,.41,-3.52,6.7,.30,1.24,'#b5b5ae');
   box(frame,'Coronamiento_plataforma_LAB',width*.78,.58,-3.52,6.7,.04,1.24,'#c3c5bd');
   for(const dx of [-2.45,-.82,.82,2.45]){
    const mast=new THREE.Mesh(new THREE.CylinderGeometry(.045,.071,6.4,8),material('#b8c2c0'));
    mast.name='Mastil_de_la_plataforma_LAB';mast.position.set(width*.78+dx,3.79,-3.52);frame.add(mast);
   }
  }else{
   for(const y of [base+h*.52,base+h*.90])box(frame,'Banda_de_concreto_frente_plaza',width/2,y,depth/2,width,h*.19,depth,'#d2d2c8');
   box(frame,'Galeria_acristalada_alta',width/2,base+h*.72,depth-.12,width,h*.22,.20,'#607371');
   const landing=width*.49,stairWidth=Math.min(4,width*.15);
   for(const x of [landing/2,(landing+width)/2]){
    const w=(x<landing?landing:width-landing)-stairWidth/2;
    box(frame,'Paño_claro_planta_baja',x+(x<landing?-1:1)*stairWidth/4,base+h*.20,depth-.10,w,h*.4,.2,'#d8d5c8');
   }
   for(const x of [width*.16,width*.79]){
    box(frame,'Cancel_de_planta_baja',x,base+h*.16,depth-.23,2.4,h*.32,.06,'#596f6e');
    box(frame,'Travesaño_del_cancel',x,base+h*.23,depth-.27,2.4,.085,.06,'#c3c8be');
    box(frame,'Parteluz_de_la_puerta',x,base+h*.16,depth-.27,.08,h*.32,.06,'#c3c8be');
   }
   for(let k=1;k<13;k++)box(frame,'Parteluz_del_piso_alto',width*k/13,base+h*.72,depth-.24,.10,h*.22,.08,'#c4c8be');
   for(let i=0;i<7;i++)box(frame,'Arranque_escalera_explanada',landing,base+.07+i*.063,.11+i*.18,stairWidth,.14+i*.126,.19,'#bcb9aa');
  }
 }
 // Paños y juntas visibles, sin abrir vanos ni añadir salientes a la planta baja.
 function documentedFacade(b,pi,i,f,len,bays,h){
  const isOne=b.id==='1'&&i===2;
  const isTwo=b.id==='2'&&i===2;
  const isFour=b.id==='4'&&[0,1,2].includes(i);
  const isGov=b.id==='GOB'&&pi===0&&i===0;
  const isAud=b.id==='AUD'&&i===1;
  if(isOne){
   box(f,'Solera_clara_de_PB_1',.368,.34,0,.007,.14,len-.10,'#d2cebd');
  }
  if(isTwo||isFour){
   for(let k=1;k<b.floors;k++){
    const y=.25+k*H,addedGallery=len>15;
    const wall=addedGallery?.48:.37;
    for(let j=1;j<bays;j++)box(f,'Junta_vertical_de_antepecho_'+b.id,wall,y+(addedGallery?H*.23:.64),-len/2+j*len/bays,.014,addedGallery?H*.45:1.20,.041,'#a6ada9');
    if(addedGallery){
     box(f,'Junta_horizontal_de_antepecho_'+b.id,.482,y+H*.24,0,.014,.042,len-.10,'#b2b6ae');
     if(isFour)box(f,'Linea_clara_del_canto_4',.505,y+H*.96,0,.012,.073,len-.10,'#f2f0e4');
     if(isTwo)box(f,'Paño_malva_tras_antepecho_2',.137,y+H*.56,0,.016,.41,len-.10,'#756870');
    }
   }
  }
  if(isGov){
   const y=h*.73;
   box(f,'Franja_acristalada_frente_exterior_Gobierno',.27,y,0,.07,1.01,len*.93,'#304649');
   for(let j=1;j<14;j++)box(f,'Parteluz_frente_exterior_Gobierno',.312,y,(j/14-.5)*len*.93,.015,.99,.037,'#7c8a87');
  }
  if(isAud){
   // La memoria fotográfica muestra un paño largo opaco adosado al Gobierno.
   box(f,'Pano_ciego_claro_del_Auditorio',.24,h*.59,0,.28,h*.76,len-.1,'#deddd2');
   for(let j=1;j<6;j++)box(f,'Junta_pano_Auditorio',.382,h*.59,(j/6-.5)*len,.010,h*.73,.034,'#c0c3b9');
  }
 }
 function renderBuilding(b,g){
  const h=b.floors*H,academic=['academic','government'].includes(b.detail);
  if(b.id==='CAF'){cafeteria(b,g,h);return;}
  if(b.id==='CAFE'){coffeeKiosk(b,g,h);return;}
  for(const [pi,p]of b.polygons.entries()){
   const front=b.id==='LAB'?6:b.id==='GOB'&&pi===2?0:-1;
   let body=p;
   if(front>=0){
    const a=p[front],c=p[(front+1)%p.length],length=Math.hypot(c[0]-a[0],c[1]-a[1]);
    const setback=b.id==='LAB'?2.12:1.55;
    body=p.map((v,i)=>{
     if(i!==front&&i!==(front+1)%p.length)return v;
     const neighbor=p[(i+(i===front?-1:1)+p.length)%p.length];
     const dx=neighbor[0]-v[0],dz=neighbor[1]-v[1];
     const normalDistance=Math.abs((c[0]-a[0])*dz-(c[1]-a[1])*dx)/length;
     return [v[0]+dx*setback/normalDistance,v[1]+dz*setback/normalDistance];
    });
   }
   volume(g,body,.25,h,academic?'#687b7d':'#c9c8bd',b.id+'_cuerpo_'+pi);
   volume(g,p,h+.25,.18,roofColor?roofColor(b):b.roof,b.id+'_cubierta');
   if(front>=0)publicFront(b,g,p,h);
   const area=p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1];},0),winding=Math.sign(area);
   for(let i=0;i<p.length;i++){
    if(i===front)continue;
    const a=p[i],bq=p[(i+1)%p.length],dx=X(bq[0])-X(a[0]),dz=Z(bq[1])-Z(a[1]),len=Math.hypot(dx,dz);if(len<1)continue;
    const f=new THREE.Group();f.position.set((X(a[0])+X(bq[0]))/2,0,(Z(a[1])+Z(bq[1]))/2);f.rotation.y=Math.atan2(dx,dz)+(winding<0?Math.PI:0);f.name=b.id+'_fachada_'+pi+'_'+i;g.add(f);
    const bays=Math.max(1,Math.round(len/4.6)),bay=len/bays;
    const returnFour=b.id==='4'&&[0,1,11].includes(i);
    const gallery=returnFour||(['1','2','3','4','LAB'].includes(b.id)&&len>15);
    if(gallery){
     for(let floor=1;floor<b.floors;floor++){
      const y=.25+H*floor;
      box(f,'Antepecho_corrido',.22,y+H*.24,0,.52,H*.48,len,'#d7d9d0');
      box(f,'Banda_retranqueada',.05,y+H*.68,0,.16,H*.40,len,'#364747');
      box(f,'Canto_claro_de_losa',.23,y+H*.94,0,.55,H*.12,len,'#e5e5db');
      for(let j=1;j<bays;j++)box(f,returnFour?'Soporte_retranqueado_del_retorno_4':'Marco_de_la_galeria',.15,y+H*.68,-len/2+j*bay,.12,H*.40,returnFour?.22:.10,returnFour?'#c5c7bf':'#82918b');
     }
    }
    for(let level=0;level<(gallery?1:b.floors);level++){
     const y=.25+H*level;
     const oneBase=b.id==='1'&&i===2&&level===0;
     box(f,oneBase?'Acabado_malva_de_PB_1':'Franja_horizontal_concreto',.17,y+.65,0,.4,1.3,len,oneBase?'#947d85':'#deded4');
     box(f,'Losa_de_entrepiso',.28,y+H-.16,0,.7,.32,len,'#e9e7da');
     for(let j=0;j<bays;j++){
      const z=-len/2+(j+.5)*bay;
      box(f,'Ventanal_retranqueado',.24,y+2.2,z,.08,1.48,bay-.6,b.detail==='cafeteria'?'#aac0b0':'#354b53');
      for(const offset of [-.28,.28])box(f,'Parteluz_ventanal',.34,y+2.2,z+bay*offset,.07,1.48,.065,'#a4b0ab');
     }
    }
    const columnHeight=gallery?H:h;
    for(let j=0;j<=bays;j++)box(f,'Columna_estructural',.36,columnHeight/2+.25,-len/2+j*bay,.55,columnHeight,.5,'#e4e3d7');
    box(f,'Pretil_continuo',.2,h+.38,0,.45,.36,len,'#d9d6c9');
    documentedFacade(b,pi,i,f,len,bays,h);
   }
  }
  // Núcleo de escalera en la posición de referencia de cada plano; el cuerpo queda dentro de la huella.
  if(b.entry&&b.id!=='GOB'&&b.id!=='LAB'){const x=X(b.entry[0]),z=Z(b.entry[1]);
   const e=new THREE.Group();e.name='Entrada_'+b.id;e.position.set(x,0,z);e.rotation.y=data.campusYaw;g.add(e);
   box(e,'Puertas_de_acceso',0,1.45,0,3,2.4,.12,'#294c60');
   for(let floor=1;floor<b.floors;floor++){
    // Dos tramos pequeños esquemáticos, sin convertirlos en rutas accesibles verificadas.
    for(let k=0;k<10;k++)box(e,'Escalera_nivel_'+floor,-.9,.25+(floor-1)*H+(k+.5)*H/20,-k*.2,1.6,.18,.24,'#bcbfb5');
    for(let k=0;k<10;k++)box(e,'Retorno_escalera_nivel_'+floor,.9,.25+(floor-.5)*H+(k+.5)*H/20,-1.8+k*.2,1.6,.18,.24,'#bcbfb5');
    box(e,'Descanso_escalera',0,.25+(floor-.5)*H,-2.15,3.4,.15,.8,'#d4d3c7');
   }
  }
  if(b.id==='LAB'){
   const cfg=data.skylight;for(let i=0;i<8;i++){
    const t=(i+.5)/8,a=cfg.a,b=cfg.b,x=X(a[0]+(b[0]-a[0])*t),z=Z(a[1]+(b[1]-a[1])*t);
    const m=box(g,'Lucernario_Laboratorios',x,h+.6,z,12,.55,1.35,'#8aa9a7');m.rotation.y=data.campusYaw;
   }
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
 function studyArea(area){
  const south=area.id==='1088051109';
  const p=area.polygon,xs=p.map(q=>X(q[0])),zs=p.map(q=>Z(q[1]));meshPoly(world,p,.28,south?'#81936a':'#c5b8a0','Área_de_estudio');
  for(let x=Math.min(...xs)+3;x<Math.max(...xs)-2;x+=5.5)for(let z=Math.min(...zs)+3;z<Math.max(...zs)-2;z+=5.5){
   if(!pointInsideRaw(x+895,z+390,p))continue;
   const g=new THREE.Group();g.name='Mesa_exterior';g.position.set(x,0,z);world.add(g);
   if(south){
    const concrete=material('#d1d4cb');
    function disk(name,r,y,height){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,height,24),concrete);m.name=name;m.position.y=y;m.receiveShadow=true;g.add(m);}
    disk('Mesa_redonda_de_concreto',.66,.79,.14);disk('Pedestal_redondo_de_mesa',.18,.42,.68);
    for(const x of [-1.15,1.15]){
     const seat=new THREE.Mesh(new THREE.RingGeometry(1.00,1.35,20,1,x<0?-.65:Math.PI-.65,1.30),concrete);
     seat.name='Asiento_curvo_de_concreto';seat.rotation.x=-Math.PI/2;seat.position.y=.48;seat.receiveShadow=true;g.add(seat);
     box(g,'Base_del_asiento_curvo',x,.23,0,.25,.48,.36,'#c6cac1');
    }
    const shade=new THREE.Mesh(new THREE.ConeGeometry(1.7,.55,4),material('#346c83'));
    shade.position.y=2.65;shade.rotation.y=Math.PI/4;shade.name='Sombrilla_azul_de_estudio';g.add(shade);
    box(g,'Mástil',0,1.4,0,.07,2.8,.07,'#737d77');
    continue;
   }
   box(g,'Mesa',0,.8,0,1.6,.12,1.4,'#cbcbc0');box(g,'Pie',0,.4,0,.15,.8,.15,'#687a76');
   for(const dx of [-1.2,1.2]){box(g,'Banca',dx,.48,0,.5,.15,1.7,'#b9bbb0');for(const dz of [-.6,.6])box(g,'Apoyo_de_banca',dx,.2,dz,.36,.4,.12,'#9fa294');}
   const roof=new THREE.Mesh(new THREE.ConeGeometry(1.7,.55,8),material('#858c7c'));roof.position.y=2.65;roof.name='Sombrilla_palapa';g.add(roof);box(g,'Mástil',0,1.4,0,.07,2.8,.07,'#737d77');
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
 function principalGate(gate,x,z){
  const g=new THREE.Group();g.name='Acceso_'+gate.id;g.position.set(x,0,z);world.add(g);
  // Dentro de la caja anterior de 0,20 × 2,40 × 3 m, dejando el centro sin cierre opaco.
  box(g,'Travesano_superior_acceso',0,2.32,0,.20,.16,3,'#52666a');
  for(const s of [-1,1]){
   box(g,'Jamba_acceso',0,1.14,s*1.44,.20,2.28,.12,'#5d6d6f');
   box(g,'Marco_fijo_lateral_acceso',0,1.14,s*1.06,.11,2.28,.082,'#667575');
   for(const t of [1.16,1.24,1.32])box(g,'Barrote_fijo_lateral_acceso',0,1.14,s*t,.052,2.28,.047,'#667575');
  }
 }
 function pointInsideRaw(x,z,p){let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!=(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])inside=!inside;return inside;}
 function plazaPaving(plaza){
  const p=plaza.polygon,{frame,width}=facadeFrame(world,'Adoquin_explanada',p[0],p[1]);
  const depth=Math.min(Math.hypot(X(p[3][0])-X(p[0][0]),Z(p[3][1])-Z(p[0][1])),Math.hypot(X(p[2][0])-X(p[1][0]),Z(p[2][1])-Z(p[1][1])));
  const columns=Math.floor(width/.80),rows=Math.floor(depth/.59),dx=(width-.4)/columns,dz=(depth-.4)/rows;
  const positions=[],colors=[],index=[];
  const palette=['#ada894','#a4a08f','#aaa694','#afab9a','#a9a48f'].map(c=>new THREE.Color(c));
  for(let row=0;row<rows;row++)for(let col=0;col<=columns;col++){
   const x0=Math.max(0,col-(row%2)*.5),x1=Math.min(columns,col+1-(row%2)*.5);
   if(x1<=x0)continue;
   const left=.2+x0*dx+.018,right=.2+x1*dx-.018,z=.2+row*dz+.014,start=positions.length/3;
   positions.push(left,.33,z,left,.33,z+dz-.028,right,.33,z+dz-.028,right,.33,z);
   const c=palette[(row*37+col*23+row*col)%palette.length];for(let i=0;i<4;i++)colors.push(c.r,c.g,c.b);
   index.push(start,start+1,start+2,start,start+2,start+3);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(index);geo.computeVertexNormals();
  const paving=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));paving.receiveShadow=true;paving.name='Aparejo_adoquin_explanada';paving.userData.disposeMaterial=true;frame.add(paving);
 }
 function environment(){
  for(const p of data.lawns)meshPoly(world,p,.29,'#83a768','Jardín');
  const plaza=data.plazas.find(p=>p.id==='EXPLANADA');
  if(plaza)plazaPaving(plaza);
  const planters=new Map([
   ['892.589,354.003',[0,0]],['909.022,366.939',[-.25,4]],['890.491,374.941',[1.5,2]],['873.514,361.184',[.5,-3]]
  ]);
  for(const p of data.explicitTrees)tree(...p,.85,false,0,planters.get(p.join(',')));
  for(const area of data.studyAreas)studyArea(area);
  for(const [i,p]of data.courts.entries()){
   meshPoly(world,p,.3,i<2?'#5b99ad':'#647f69','Cancha_'+i);
   const pts=p.map(q=>[X(q[0]),Z(q[1])]);
   if(i===2){paintCourt([...pts,pts[0]],'#ede7d0',.13);courtMarkings(p);}
   else{
    line(world,[...pts,pts[0]],'#ede7d0',.13,.34);
    const center=pts.reduce((s,p)=>[s[0]+p[0]/pts.length,s[1]+p[1]/pts.length],[0,0]);line(world,Array.from({length:33},(_,k)=>[center[0]+1.8*Math.cos(k*Math.PI/16),center[1]+1.8*Math.sin(k*Math.PI/16)]),'#ede7d0',.12,.34);
   }
  }
  // Parking polygons follow their footprint, rather than a rotated bounding rectangle covering gardens.
  for(const p of data.parkingPolygons){
   const poly=p.polygon,sp=data.parkingStalls[p.id]||[],xs=poly.map(q=>X(q[0])),zs=poly.map(q=>Z(q[1])),cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2,g=new THREE.Group();g.position.set(cx,0,cz);g.name='Estacionamiento_'+p.id;world.add(g);
   const m=meshPoly(g,p.polygon,.23,'#858c83',p.id);m.geometry.translate(-cx,cz,0);
   // ShapeGeometry lies in local XY before -PI/2 rotation; translation above preserves world X/Z.
   for(const [a,b]of sp)line(g,[[X(a[0])-cx,Z(a[1])-cz],[X(b[0])-cx,Z(b[1])-cz]],'#ded1a1',.08,.27);
   registerEditable('parking_'+p.id,p.name,'parking',g,{width:Math.max(...xs)-Math.min(...xs),depth:Math.max(...zs)-Math.min(...zs)});
   label(p.name,cx,1,cz,'place');
  }
  for(const p of data.walkways)line(world,p.map(q=>[X(q[0]),Z(q[1])]),'#cfc2a8',2.4,.3);
  for(const b of data.bridges)for(const level of [1,2]){
   const a=[X(b.a[0]),Z(b.a[1])],p=[X(b.b[0]),Z(b.b[1])],dx=p[0]-a[0],dz=p[1]-a[1],len=Math.hypot(dx,dz),g=new THREE.Group();g.name='Puente_entre_edificios_P'+level;g.position.set((a[0]+p[0])/2,level*H+.2,(a[1]+p[1])/2);g.rotation.y=Math.atan2(dx,dz);world.add(g);
   box(g,'Losa_puente',0,0,0,b.width,.22,len,'#d6d5c8');
   for(const x of [-b.width/2,b.width/2]){
    box(g,'Antepecho_opaco_del_puente',x,.54,0,.09,.88,len,'#d4d5ce');
    box(g,'Remate_superior_del_puente',x,1.055,0,.09,.29,len,'#b4bbb6');
   }
  }
  for(const m of data.landmarks)marker(m);
  for(const gate of data.gates){const x=X(gate.point[0]),z=Z(gate.point[1]);if(gate.id==='PRINCIPAL')principalGate(gate,x,z);else box(world,'Acceso_'+gate.id,x,1.2,z,.2,2.4,3,'#265f73');label(gate.name,x,4,z,'pedestrian');}
  // Bancas de la explanada: el asiento (0,40–0,60 m) descansa sobre dos apoyos que bajan al adoquín (0,33 m); antes flotaba sin patas.
  for(const a of data.benches){const g=new THREE.Group();g.name='Banca_explanada';g.position.set(X(a[0]),0,Z(a[1]));g.rotation.y=data.campusYaw;world.add(g);box(g,'Asiento',0,.5,0,2,.2,.55,'#c7c5b7');box(g,'Respaldo',0,.85,-.22,2,.65,.15,'#a7b4af');for(const dx of [-.75,.75])box(g,'Apoyo_de_banca',dx,.2,-.02,.14,.4,.42,'#b4b2a5');}
  perimeterWall();
 }
 // Barda perimetral sobre el contorno del predio (`site`), revisión por zonas del 17 dic 2026 a pedido de Gabriel. Deja vanos
 // en los accesos que caen sobre el borde (Gobierno, vehicular, 9 m; cafetería, 3,6 m) y donde un andador llega al borde (3,6 m).
 // Muro de 2,4 m con albardilla y pilastras cada 6 m; la altura y el acabado son supuestos, no medidos.
 function perimeterWall(){
  const site=data.site,n=site.length,openings=[];
  const near=(q,a,b)=>{const ax=X(a[0]),az=Z(a[1]),dx=X(b[0])-ax,dz=Z(b[1])-az,L=Math.hypot(dx,dz),t=((X(q[0])-ax)*dx+(Z(q[1])-az)*dz)/(L*L),d=Math.abs((X(q[0])-ax)*dz-(Z(q[1])-az)*dx)/L;return {t:t*L,d,L};};
  const candidates=[...data.gates.map(g=>({point:g.point,width:g.id==='GOBIERNO'?9:3.6})),...data.walkways.flatMap(w=>[w[0],w[w.length-1]]).map(point=>({point,width:3.6}))];
  const g=new THREE.Group();g.name='Barda_perimetral';world.add(g);
  for(let i=0;i<n;i++){
   const a=site[i],b=site[(i+1)%n],L=near(a,a,b).L,cuts=[];
   for(const c of candidates){const r=near(c.point,a,b);if(r.d<6&&r.t>-1&&r.t<L+1)cuts.push([Math.max(0,r.t-c.width/2),Math.min(L,r.t+c.width/2)]);}
   cuts.sort((p,q)=>p[0]-q[0]);
   const runs=[];let from=-.125;for(const [c0,c1]of cuts){if(c0>from)runs.push([from,c0]);from=Math.max(from,c1);}if(L+.125>from)runs.push([from,L+.125]);
   const {frame}=facadeFrame(g,'Tramo_de_barda_'+i,a,b);
   for(const [r0,r1]of runs){
    const w=r1-r0;if(w<.3)continue;
    box(frame,'Muro_de_barda',(r0+r1)/2,1.2,0,w,2.4,.25,'#cfc8b8');
    box(frame,'Albardilla_de_barda',(r0+r1)/2,2.45,0,w,.1,.35,'#b9b3a4');
    for(let t=r0;t<=r1+.01;t+=Math.max(1,w/Math.max(1,Math.round(w/6))))box(frame,'Pilastra_de_barda',Math.min(Math.max(t,r0+.2),r1-.2),1.25,0,.4,2.5,.4,'#c3bcab');
   }
  }
  g.userData.vanos=candidates.length;
 }
 return {renderBuilding,environment};
}
