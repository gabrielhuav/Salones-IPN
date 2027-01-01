import * as THREE from 'three';
import {OrbitControls} from 'orbit';
import {GLTFExporter} from 'exporter';
import {ORIGINAL} from 'model-data';
import {copyrightPanelsForSite} from 'copyright-layout';
import {BASE_ROUTES,ROUTE_GEO} from 'route-data';
import {createRouteEditor} from 'route-editor';
import {createEscomArchitecture} from 'escom-architecture';
import {jardinera,marcoExplanada} from 'explanada-escom';
import {createEfectos,formatoHora} from 'efectos';
import {crearLotes,CAPA_PIEZAS} from 'lotes-vista';
import {crearAcabado} from 'acabado-vista';
import {crearVida} from 'vida-vista';
import {contornoDibujado,tramosReja} from 'reja-escom';
import {HUECOS,EXCAVADO,enHueco,restarContorno} from 'subsuelo-escom';
import {crearVialidades} from 'vialidades-escom';
import {crearEntornoMetro,dibujarRuta,ROTULOS_METRO} from 'entorno-metro';
import {CAMINO} from 'calles-escom';
import {ZONAS_ESCOM} from 'zonas-escom';
import {SECTORES} from 'sectores-escom';
import {crearControlZonas} from 'control-zonas';
import {crearPorDentro} from 'por-dentro';
import {AZOTEAS,ARBOLADO,HILERAS,ARBOLES,CLAROS,SETOS} from 'referencia-aerea';
let escomArchitecture,focusBounds=null,trafico=null;

const UNIT=ORIGINAL.unit;
const $=id=>document.getElementById(id);
const editables=new Map();
let editMode=false,editSelected='',undoHistory=[],redoHistory=[],savedData='',isSaving=false,drawStart=null,drawPreview=null,dragEdit=null;
let georeference=ROUTE_GEO,routeEditor=null;
let data=structuredClone(ORIGINAL), world, vegetation, buildingGroups=new Map(), labels=[], selected='', topMode=false,focusMode=false;
const mount=$('viewport'), labelLayer=$('labels');
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor('#edf1ed');renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
mount.prepend(renderer.domElement);
const scene=new THREE.Scene();scene.fog=new THREE.Fog('#edf1ed',1400,2300);
const hemi=new THREE.HemisphereLight('#fff6e6','#4b6750',2.3);scene.add(hemi);
// El campus es estático: las sombras se calculan sólo cuando cambia algo (ver renderViewport), así que el mapa puede ser fino.
// El marco de sombras cubre el encuadre del plano (x −150…155, z −185…170) con holgura para el sol bajo.
const sun=new THREE.DirectionalLight('#fff3de',3);sun.position.set(-280,550,320);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-300,right:300,top:300,bottom:-300,near:1,far:1200});sun.shadow.bias=-.0003;sun.shadow.normalBias=.35;scene.add(sun);
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
const perspective=new THREE.PerspectiveCamera(42,1,1,3000), ortho=new THREE.OrthographicCamera(-460,460,270,-270,1,2500);let camera=perspective;
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.08;controls.minDistance=30;controls.maxDistance=1500;controls.maxPolarAngle=THREE.MathUtils.degToRad(78);controls.target.set(0,0,10);
// Capa de vista (no entra al GLB ni al plano 2D). Todo cuelga de `scene` o se inyecta por sombreador; `world` no cambia.
// Dibujo por lotes de las piezas repetidas (lotes-vista.js): las originales pasan a la capa CAPA_PIEZAS y siguen en `world`.
const lotes=crearLotes({scene});
// Acabados de la vista (acabado-vista.js): grano, vidrio, intemperie, pasto seco, azoteas y suelo neutro fuera del predio.
const acabado=crearAcabado({scene,hueco:UNIT.plan});
// Arbolado observado y autos decorativos (vida-vista.js con referencia-aerea.js).
const vida=crearVida({scene,vestir:acabado.vestir});
// Av. Bátiz y Corredor Computacional (vialidades-escom.js): lo que cae en el plano entra a `world`; lo de fuera sólo se ve aquí.
const calles=crearVialidades({plano:UNIT.plan});scene.add(calles.fuera);const entorno=crearEntornoMetro();calles.fuera.add(entorno);for(const [clase,m]of Object.entries(calles.materiales))acabado.vestir(m,clase==='banqueta'?'concreto':clase);
// Capas opcionales de la vista (remates de azotea y personas): si alguna falla, el mapa sigue funcionando sin ella.
const capaOpcional=async(modulo,crear,mas={})=>{try{return (await import(modulo))[crear]({scene,acabado,...mas});}catch(error){console.error('Capa de vista no disponible: '+modulo,error);return null;}};
const fachadas=await capaOpcional('fachadas-vista','crearFachadas'),gente=await capaOpcional('gente-vista','crearGente');
// Tráfico, trolebús y peatones en movimiento (trafico-visor.js), con sus controles. Sólo en la vista.
const MIRADAS={avenida:[[72,15,-158],[118,0,-104]],interna:[[139,9,-24],[108,0,18]],parada:[[104,8,-121],[131,1,-88]],metro:[[-206,34,376],[-229,0,436]],andador:[[-152,10,113],[-210,0,236]],ruta:[[90,260,440],[-120,0,190]]};
function verSitio(sitio){
 if($('zona').value)zonas.seleccionar('');view('maps');modoDetalle(true);$('detalleZona').textContent='Ver detalle';const [ojo,mira]=MIRADAS[sitio];
 camera.position.set(...ojo);controls.target.set(...mira);resize();controls.update();$('maps').classList.remove('active');}
trafico=await capaOpcional('trafico-visor','crearTrafico',{lugaresLibres:()=>vida.cuenta.libres||[],mundo:()=>world,enfocar:verSitio});
// Cielo físico con hora del día, nublado y efectos opcionales (efectos.js). Ajuste por sede: las bandas claras de ESCOM
// (luminosidad ≈ .85) se queman con la exposición original, y los cuerpos y vanos oscuros piden algo más de luz ambiente que
// AZC (.8/.62): de día .8/.72; de noche se compensa aparte. Medición de luminancia en MEMORIA_COMPARTIDA.md.
const efectos=createEfectos({renderer,scene,getCamera:()=>camera,getSun:()=>sun,hemi,fog:scene.fog,opciones:{exposicion:.8,ambiente:.72,exposicionNoche:1.9,ambienteNoche:2.6,entornoIntensidad:.2,sitio:{lat:19.5047,lon:-99.1467}}});
const grid=new THREE.GridHelper(400,40,'#6f8f80','#b9c9bc');grid.position.y=.3;grid.visible=false;scene.add(grid);
const matCache=new Map();
function material(color){if(!matCache.has(color))matCache.set(color,new THREE.MeshStandardMaterial({color,roughness:.88}));return matCache.get(color);}
const cube=new THREE.BoxGeometry(1,1,1), cylinder=new THREE.CylinderGeometry(1,1,1,7), crown=new THREE.IcosahedronGeometry(1,1);
const translucentRoof=new THREE.MeshPhysicalMaterial({color:'#ede6c1',transparent:true,opacity:.32,roughness:.25,metalness:0,side:THREE.DoubleSide,depthWrite:false});
function box(parent,name,x,y,z,w,h,d,color){const o=new THREE.Mesh(cube,material(color));o.name=name;o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=h>1;o.receiveShadow=true;parent.add(o);return o;}
const S=()=>data.metersPerPixel;
const X=px=>(px-895)*S(),Z=py=>(py-390)*S();
function slab(parent,r,color,y=.18,height=.25,name='Superficie'){return box(parent,name,X((r[0]+r[2])/2),y,Z((r[1]+r[3])/2),(r[2]-r[0])*S(),height,(r[3]-r[1])*S(),color);}
function meshPoly(parent,points,y,color,name){const shape=new THREE.Shape();points.forEach((p,i)=>i?shape.lineTo(X(p[0]),-Z(p[1])):shape.moveTo(X(p[0]),-Z(p[1])));shape.closePath();const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape),material(color));mesh.rotation.x=-Math.PI/2;mesh.position.y=y;mesh.receiveShadow=true;mesh.name=name;parent.add(mesh);return mesh;}
function line(parent,points,color='#eeeee0',width=.22,y=.5){for(let i=1;i<points.length;i++){let a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1];let o=box(parent,'Línea', (a[0]+b[0])/2,y,(a[1]+b[1])/2,width,.04,Math.hypot(dx,dz),color);o.rotation.y=Math.atan2(dx,dz);}}
function label(text,x,y,z,cls=''){const el=document.createElement('div');el.className='label '+cls;el.textContent=text;labelLayer.append(el);labels.push({el,p:new THREE.Vector3(x,y,z)});}
// Marca que pertenece a la maqueta y viaja en GLB; bandera persistente en JSON.
function copyrightStyle(){return data.copyrightStyle||ORIGINAL.copyrightStyle;}
// Fijo en la copia publicada (atributo data-copyright) y fuera del equipo local; la casilla sólo existe en local.
function copyrightLocked(){return document.documentElement.dataset.copyright==='fijo'||!(location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname));}
function copyrightEnabled(){return copyrightLocked()||data.showCopyright!==false;}
function syncCopyright(){const enabled=copyrightEnabled();const node=world?.getObjectByName('Marca_copyright_modelo');if(node)node.visible=enabled;const toggle=$('copyrightToggle');if(toggle)toggle.checked=enabled;$('watermark').hidden=!enabled;$('watermark').style.color=copyrightStyle().color;}
function addCopyrightToModel(){
 const group=new THREE.Group();group.name='Marca_copyright_modelo';group.userData={presentation:true,flag:'showCopyright',text:'copyright @gabrielhuav'};world.add(group);
 const style=copyrightStyle();group.userData.color=style.color;group.userData.pattern='tiled-site';
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=192;const ctx=canvas.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 112px sans-serif';ctx.lineWidth=9;ctx.strokeStyle='#fff8e9';ctx.strokeText('copyright @gabrielhuav',768,96,1470);ctx.fillStyle=style.color;ctx.fillText('copyright @gabrielhuav',768,96,1470);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const mat=new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:style.opacity,fog:false,toneMapped:false,side:THREE.DoubleSide,depthWrite:false});
 const height=Math.max(...data.buildings.map(b=>b.floors*data.storeyHeight))+4;
 const panels=copyrightPanelsForSite(data.site,data.metersPerPixel,style);
 group.userData.panelCount=panels.length;
 for(const [i,p]of panels.entries()){const mesh=new THREE.Mesh(new THREE.PlaneGeometry(p.width,p.width/8),mat);mesh.name='Copyright_integrado_'+i;mesh.rotation.x=-Math.PI/2;mesh.position.set(p.x,height,p.z);mesh.renderOrder=5;mesh.userData.disposeCopyrightMaterial=i===0;group.add(mesh);}
 syncCopyright();
}
if(copyrightLocked())$('copyrightToggle')?.closest('label')?.remove();else $('copyrightToggle').onchange=()=>{if(isSaving)return;rememberEdit();data.showCopyright=$('copyrightToggle').checked;syncCopyright();updateSaveState();message(copyrightEnabled()?'Marca integrada activada. Guarda cambios para actualizar GLB y PNG.':'Marca desactivada. Guarda cambios para exportar sin ella.');};

function building(b){
 const g=new THREE.Group();g.name='Edificio_'+b.id;g.userData={id:b.id,name:b.name,floors:b.floors,approximate:true,source:b.source};g.position.set(b.offsetX||0,0,b.offsetZ||0);world.add(g);buildingGroups.set(b.id,g);
 escomArchitecture.renderBuilding(b,g);
 const r=b.rects[0];if(b.mapLabel!=='')label(b.mapLabel||b.id,X((r[0]+r[2])/2)+g.position.x,b.floors*data.storeyHeight+4,Z((r[1]+r[3])/2)+g.position.z);return g;
}
// Ningún tronco ni copa sobre las canchas: un árbol a menos de `r` m del borde se recorre hacia fuera por la orilla más próxima.
function fueraDeCancha(x,z,r,edificios=[]){
 for(const c of [...data.courts,...edificios]){const p=c.map(q=>[X(q[0]),Z(q[1])]);let d=Infinity,cx=0,cz=0;
  for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz))),qx=a[0]+t*dx,qz=a[1]+t*dz,e=Math.hypot(x-qx,z-qz);if(e<d){d=e;cx=qx;cz=qz;}}
  const adentro=inside(x,z,p);if(!adentro&&d>=r)continue;
  const s=adentro?-1:1,l=d||1;return [cx+(x-cx)/l*s*r,cz+(z-cz)/l*s*r];}
 return [x,z];
}
// Alcance de una copa del arbolado: 1,4 veces su radio. Si no cabe junto a la cancha, el tronco se aparta a 3,1 m y la copa se reduce.
function sinCancha(x0,z0,r0){const [x,z]=fueraDeCancha(x0,z0,3.1);let d=Infinity;for(const c of data.courts)for(let i=0;i<c.length;i++){const a=c[i],b=c[(i+1)%c.length],ax=X(a[0]),az=Z(a[1]),dx=X(b[0])-ax,dz=Z(b[1])-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));d=Math.min(d,Math.hypot(x-ax-t*dx,z-az-t*dz));}
 // Y ni tronco dentro de un edificio ni copa metida en su fachada.
 for(const b of data.buildings)for(const c of b.polygons){const p=c.map(q=>[X(q[0])+(b.offsetX||0),Z(q[1])+(b.offsetZ||0)]);let e=Infinity;for(let i=0;i<p.length;i++){const a=p[i],q=p[(i+1)%p.length],dx=q[0]-a[0],dz=q[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));e=Math.min(e,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz));}if(inside(x,z,p))return {x,z,r:0};d=Math.min(d,e*1.3);}
 // Tampoco sobre los puentes altos.
 for(const b of data.bridges){const ax=X(b.a[0]),az=Z(b.a[1]),dx=X(b.b[0])-ax,dz=Z(b.b[1])-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))),e=Math.hypot(x-ax-t*dx,z-az-t*dz)-b.width/2;if(e<=0)return {x,z,r:0};d=Math.min(d,e*1.3);}
 return {x,z,r:Math.min(r0,d/1.4)};}
function tree(px,py,size=1,palm=false,elevation=0,enJardinera){
 const group=new THREE.Group(),[tx,tz]=enJardinera?[X(px),Z(py)]:fueraDeCancha(X(px),Z(py),3.4*size,data.buildings.flatMap(b=>b.polygons));group.name=palm?'Palmera_editable':'Árbol_editable';group.position.set(tx,0,tz);vegetation.add(group);
 registerEditable('tree_'+px+'_'+py,(palm?'Palmera':'Árbol')+' · '+Math.round(X(px))+', '+Math.round(Z(py))+' m','tree',group);
 if(enJardinera){
  group.add(jardinera(enJardinera[0],enJardinera[3],material,marcoExplanada(data,X,Z).giro));
  return;
 }
 const x=0,z=0,trunk=new THREE.Mesh(cylinder,material('#857257'));trunk.name=palm?'Palmera_tronco':'Árbol_tronco';trunk.scale.set(palm?.3:.26,palm?12:5.4,palm?.4:.26);trunk.position.set(x,(palm?6:2.7)+elevation,z);trunk.castShadow=true;group.add(trunk);
 if(palm){for(let a=0;a<8;a++){const leaf=new THREE.Mesh(crown,material('#567d3d'));leaf.scale.set(3.5,.4,.8);leaf.rotation.y=a*Math.PI/4;leaf.position.set(x+1.2*Math.cos(a*Math.PI/4),12+elevation,z+1.2*Math.sin(a*Math.PI/4));group.add(leaf);}}
 else {const c=new THREE.Mesh(crown,material(['#47774e','#5b8557','#689460'][Math.floor(px+py)%3]));c.scale.set(2.9*size,3.3*size,2.9*size);c.position.set(x,6.7*size+elevation,z);c.castShadow=true;group.add(c);}
}
function inside(px,py,poly){let v=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if((a[1]>py)!=(b[1]>py)&&px<(b[0]-a[0])*(py-a[1])/(b[1]-a[1])+a[0])v=!v;}return v;}
function excluded(x,y){return data.buildings.some(b=>b.polygons.some(p=>inside(x,y,p)))||data.plazas.some(p=>inside(x,y,p.polygon))||data.parkingPolygons.some(p=>inside(x,y,p.polygon))||data.studyAreas.some(p=>inside(x,y,p.polygon))||data.courts.some(p=>inside(x,y,p));}

function roofColor(b){const c=AZOTEAS[b.id];if(!c)return b.roof;const t={h:0,s:0,l:0};new THREE.Color(c).getHSL(t,THREE.SRGBColorSpace);return t.l<.29?b.roof:c;}
// Hornea los InstancedMesh de la capa de vista en mallas estándar indexadas glTF 2.0 (sin EXT_mesh_gpu_instancing,
// porque Filament no aplica _COLOR_0 por instancia) para que GLB y web coincidan en azoteas, equipos, árboles, autos y gente.
// Color por vértice en bytes RGBA normalizados: glTF los admite y pesan la tercera parte que en coma flotante.
const byte=v=>Math.max(0,Math.min(255,Math.round(v*255)));
function hornearInstancias(im){
 const src=im.userData.ligera||im.geometry,pSrc=src.attributes.position,nSrc=src.attributes.normal,cSrc=src.attributes.color;
 if(!pSrc||!im.count)return null;
 const bPos=[],bNor=[],bCol=cSrc?[]:null,bIdx=[];
 if(src.index){
  for(let i=0;i<pSrc.count;i++){
   bPos.push(pSrc.getX(i),pSrc.getY(i),pSrc.getZ(i));
   if(nSrc)bNor.push(nSrc.getX(i),nSrc.getY(i),nSrc.getZ(i));else bNor.push(0,1,0);
   if(cSrc)bCol.push(cSrc.getX(i),cSrc.getY(i),cSrc.getZ(i));
  }
  for(let i=0;i<src.index.count;i++)bIdx.push(src.index.getX(i));
 }else{
  const mapa=new Map();
  for(let i=0;i<pSrc.count;i++){
   const px=pSrc.getX(i),py=pSrc.getY(i),pz=pSrc.getZ(i);
   const nx=nSrc?nSrc.getX(i):0,ny=nSrc?nSrc.getY(i):1,nz=nSrc?nSrc.getZ(i):0;
   const cr=cSrc?cSrc.getX(i):1,cg=cSrc?cSrc.getY(i):1,cb=cSrc?cSrc.getZ(i):1;
   const k=px.toFixed(5)+','+py.toFixed(5)+','+pz.toFixed(5)+'|'+nx.toFixed(4)+','+ny.toFixed(4)+','+nz.toFixed(4)+(cSrc?'|'+cr.toFixed(4)+','+cg.toFixed(4)+','+cb.toFixed(4):'');
   let idx=mapa.get(k);
   if(idx===undefined){idx=bPos.length/3;mapa.set(k,idx);bPos.push(px,py,pz);bNor.push(nx,ny,nz);if(cSrc)bCol.push(cr,cg,cb);}
   bIdx.push(idx);
  }
 }
 const baseV=bPos.length/3,n=im.count,totalV=n*baseV,tieneInstCol=!!im.instanceColor,tieneCol=tieneInstCol||!!cSrc;
 const posOut=new Float32Array(totalV*3),norOut=new Float32Array(totalV*3),colOut=tieneCol?new Uint8Array(totalV*4).fill(255):null;
 const idxOut=totalV>65535?new Uint32Array(n*bIdx.length):new Uint16Array(n*bIdx.length);
 im.updateWorldMatrix(true,false);
 const mW=im.matrixWorld,mI=new THREE.Matrix4(),mT=new THREE.Matrix4(),nMat=new THREE.Matrix3(),v=new THREE.Vector3(),no=new THREE.Vector3(),ci=new THREE.Color();
 for(let i=0;i<n;i++){
  im.getMatrixAt(i,mI);mT.multiplyMatrices(mW,mI);nMat.getNormalMatrix(mT);
  const flip=mT.determinant()<0,vOff=i*baseV,tOff=i*bIdx.length;
  if(tieneInstCol)im.getColorAt(i,ci);else ci.setRGB(1,1,1);
  for(let j=0;j<baseV;j++){
   const j3=j*3,o3=(vOff+j)*3;
   v.set(bPos[j3],bPos[j3+1],bPos[j3+2]).applyMatrix4(mT);posOut[o3]=v.x;posOut[o3+1]=v.y;posOut[o3+2]=v.z;
   no.set(bNor[j3],bNor[j3+1],bNor[j3+2]).applyMatrix3(nMat).normalize();norOut[o3]=no.x;norOut[o3+1]=no.y;norOut[o3+2]=no.z;
   if(tieneCol){const o4=(vOff+j)*4;colOut[o4]=byte((bCol?bCol[j3]:1)*ci.r);colOut[o4+1]=byte((bCol?bCol[j3+1]:1)*ci.g);colOut[o4+2]=byte((bCol?bCol[j3+2]:1)*ci.b);}
  }
  for(let t=0;t<bIdx.length;t+=3){
   idxOut[tOff+t]=vOff+bIdx[t];
   if(flip){idxOut[tOff+t+1]=vOff+bIdx[t+2];idxOut[tOff+t+2]=vOff+bIdx[t+1];}
   else{idxOut[tOff+t+1]=vOff+bIdx[t+1];idxOut[tOff+t+2]=vOff+bIdx[t+2];}
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(posOut,3));
 geo.setAttribute('normal',new THREE.BufferAttribute(norOut,3));
 if(tieneCol)geo.setAttribute('color',new THREE.BufferAttribute(colOut,4,true));
 geo.setIndex(new THREE.BufferAttribute(idxOut,1));
 const mat=new THREE.MeshStandardMaterial({color:im.material.color.clone(),roughness:im.material.roughness??.9,metalness:im.material.metalness??0,vertexColors:tieneCol,side:im.material.side});
 const mesh=new THREE.Mesh(geo,mat);mesh.name=im.name||'Detalle_observado';mesh.castShadow=im.castShadow;mesh.receiveShadow=im.receiveShadow;
 return mesh;
}
/** Junta las zonas de autos estacionados en una sola malla: ocupan un nodo del GLB. */
function unirHorneadas(mallas,nombre){
 const suma=k=>mallas.reduce((s,m)=>s+k(m.geometry),0),v=suma(g=>g.attributes.position.count),pos=new Float32Array(v*3),nor=new Float32Array(v*3),col=new Uint8Array(v*4),idx=new Uint32Array(suma(g=>g.index.count));let a=0,b=0;
 for(const {geometry:g} of mallas){pos.set(g.attributes.position.array,a*3);nor.set(g.attributes.normal.array,a*3);{const c=g.attributes.color.array;for(let i=0,k=a*4;i<c.length;i+=3,k+=4){col[k]=byte(c[i]);col[k+1]=byte(c[i+1]);col[k+2]=byte(c[i+2]);col[k+3]=255;}}for(let i=0;i<g.index.count;i++)idx[b+i]=g.index.array[i]+a;b+=g.index.count;a+=g.attributes.position.count;}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setAttribute('color',new THREE.BufferAttribute(col,4,true));geo.setIndex(new THREE.BufferAttribute(idx,1));
 const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.5,metalness:.05,vertexColors:true}));m.name=nombre;m.castShadow=m.receiveShadow=true;return m;
}
function hornearCapasVista(){
 const grupo=new THREE.Group();grupo.name='Detalles_observados_ESCOM';
 grupo.userData={aproximado:true,fuente:'Referencia aérea Esri z19 y revisión por 50 zonas (23 dic 2026); incluye equipos/paneles de azotea, arbolado y setos observados, autos y personas.'};
 const fuentes=[fachadas?.grupo,vida.arboles,vida.autos,gente?.grupo].filter(Boolean);
 for(const src of fuentes){
  src.updateMatrixWorld(true);
  if(src===vida.autos){vida.detalle(null);if(src.children.length)grupo.add(unirHorneadas(src.children,'Autos_estacionados'));continue;}
  src.traverse(o=>{if(o.isInstancedMesh&&o.count>0){const m=hornearInstancias(o);if(m)grupo.add(m);}});
 }
 grupo.userData.limpiar=()=>{grupo.removeFromParent();for(const h of [...grupo.children]){h.geometry?.dispose();h.material?.dispose();}grupo.clear();};
 return grupo;
}
// El suelo de la maqueta se abre donde hay algo por debajo: cancha hundida, rampa, patio vehicular y sótano del Edificio 4 (subsuelo-escom.js).
function baseMaqueta(p){
 const s=new THREE.Shape([[p.xMin,p.zMin],[p.xMax,p.zMin],[p.xMax,p.zMax],[p.xMin,p.zMax]].map(([x,z])=>new THREE.Vector2(x,-z)));
 for(const h of EXCAVADO)s.holes.push(new THREE.Path(h.map(([x,z])=>new THREE.Vector2(x,-z))));
 const o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:4,bevelEnabled:false}),material('#bbc3b5'));o.name='Base maqueta';o.rotation.x=-Math.PI/2;o.position.y=-4;o.receiveShadow=true;world.add(o);return o;
}
const CONVEXOS=['cancha','rampa','patio'].flatMap(k=>{const v=HUECOS[k].map(q=>new THREE.Vector2(...q));return THREE.ShapeUtils.triangulateShape(v,[]).map(t=>{const c=t.map(i=>HUECOS[k][i]),[a,b,d]=c;return (b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])<0?c.reverse():c;});});
/** Quita de los suelos planos (predio, jardines, plazas) lo que queda sobre un hueco a cielo abierto. */
function perforarSuelos(){
 const xs=CONVEXOS.flat(),caja=[0,1].map(j=>[Math.min(...xs.map(q=>q[j])),Math.max(...xs.map(q=>q[j]))]);
 world.traverse(o=>{if(!o.isMesh||o.geometry?.type!=='ShapeGeometry'||Math.abs(o.rotation.x+Math.PI/2)>.01)return;
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,a=g.attributes.position,pos=[],dx=o.parent.position.x,dz=o.parent.position.z;let cambio=false;
  for(let i=0;i<a.count;i+=3){const t=[0,1,2].map(k=>[a.getX(i+k)+dx,0,-a.getY(i+k)+dz]);if([0,1].some(j=>{const v=t.map(q=>q[j*2]);return Math.max(...v)<caja[j][0]||Math.min(...v)>caja[j][1];})){for(const q of t)pos.push(q);continue;}
   const r=restarContorno(t,CONVEXOS);if(r.length!==1||r[0].length!==3)cambio=true;for(const p of r)for(let k=2;k<p.length;k++)pos.push(p[0],p[k-1],p[k]);}
  if(!cambio)return;const n=new THREE.BufferGeometry();n.setAttribute('position',new THREE.Float32BufferAttribute(pos.flatMap(q=>[q[0]-dx,dz-q[2],0]),3));n.setAttribute('normal',new THREE.Float32BufferAttribute(pos.flatMap(()=>[0,0,1]),3));n.setAttribute('uv',new THREE.Float32BufferAttribute(pos.flatMap(q=>[q[0]-dx,dz-q[2]]),2));o.geometry.dispose();o.geometry=n;});
}
function generate(){
 lotes.limpiar();
 if(world){scene.remove(world);world.traverse(o=>{if(o.geometry&&![cube,cylinder,crown].includes(o.geometry))o.geometry.dispose();if(o.userData.disposeCopyrightMaterial){o.material.map?.dispose();o.material.dispose();}if(o.userData.disposeMaterial){o.material.map?.dispose();o.material.dispose();}});}
 clearEditSelection();labelLayer.replaceChildren();labels=[];buildingGroups.clear();editables.clear();world=new THREE.Group();world.name='ESCOM_IPN';world.userData={units:'meters',approximate:true,reference:data.reference,unit:UNIT.name,dataLicense:data.license};scene.add(world);
 vegetation=new THREE.Group();vegetation.name='Vegetación';world.add(vegetation);const p=UNIT.plan;
 baseMaqueta(p);meshPoly(world,contornoDibujado(data),.1,'#b1be94','Predio_aproximado');
 escomArchitecture=createEscomArchitecture({data,world,X,Z,box,material,meshPoly,line,label,tree,registerEditable,roofColor});
 for(const r of data.paths)slab(world,r,'#d5cbb1');for(const plaza of data.plazas){meshPoly(world,plaza.polygon,.25,'#c9bda2',plaza.id);label(plaza.name,X((plaza.rect[0]+plaza.rect[2])/2),1,Z((plaza.rect[1]+plaza.rect[3])/2),'place');}
 for(const [i,r]of data.parking.entries())parkingArea(r,'parking_'+i,'Estacionamiento '+(i+1));for(const [i,p]of(data.extraParking||[]).entries())parkingArea(p.rect,p.id,'Estacionamiento nuevo '+(i+1));
 for(const b of data.buildings)building(b);
 escomArchitecture.environment();
 // Copia ligera: `generate` libera las geometrías de `world` al reconstruirlo.
 world.add(calles.dentro.clone());
 for(const [t,x,y,z]of ROTULOS_METRO)label(t,x,y,z,'place');
 perforarSuelos();vegetation.visible=$('trees').checked;labelLayer.hidden=!$('names').checked;addCopyrightToModel();world.updateMatrixWorld(true);selectBuilding(selected);refreshEditor();routeEditor?.refresh();
 acabado.aplicar(world);lotes.preparar(world);vestirCampus();try{trafico?.construir({capa:CAPA_PIEZAS});}catch(error){console.error('Tráfico no disponible',error);trafico=null;}renderer.shadowMap.needsUpdate=true;
}
// Las piezas agrupadas en lotes viven en otra capa: el rayo de selección debe seguir encontrándolas.
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();raycaster.layers.enable(CAPA_PIEZAS);let down;
renderer.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
renderer.domElement.addEventListener('pointerup',e=>{if(editMode||$('editRoutes').checked||$('zona').value==='todas')return;if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return;const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects([...buildingGroups.values()],true);if(hits.length){let o=hits[0].object;while(o.parent&&o.userData.id===undefined)o=o.parent;selectBuilding(o.userData.id);}});
let highlight;
function selectBuilding(id){selected=id||'';$('building').value=selected;if(highlight){scene.remove(highlight);highlight.geometry.dispose();highlight.material.dispose();highlight=null;}
 const b=data.buildings.find(b=>b.id===selected);$('editor').hidden=!b;
 if(!b){$('info').textContent='Haz clic en un edificio o selecciónalo en la lista.';$('floorplanLink').hidden=true;return;}
 $('info').textContent=(b.name||b.id)+' · '+b.floors+' niveles · '+b.heightEvidence;
 $('floorplanLink').hidden=!b.source?.startsWith('https://');if(!$('floorplanLink').hidden)$('floorplanLink').href=b.source;
 for(const key of ['floors','offsetX','offsetZ'])$(key).value=b[key]||0;
 highlight=new THREE.BoxHelper(buildingGroups.get(b.id),'#ffb02e');scene.add(highlight);
}
for(const b of data.buildings){const option=document.createElement('option');option.value=b.id;option.textContent=b.name||'Edificio '+b.id;$('building').append(option);}
$('building').onchange=e=>selectBuilding(e.target.value);
$('apply').onclick=()=>{const b=data.buildings.find(b=>b.id===selected);if(!b)return;const n=Number($('floors').value),ox=Number($('offsetX').value),oz=Number($('offsetZ').value);if(!Number.isInteger(n)||n<1||n>8||![ox,oz].every(Number.isFinite)){message('Introduce niveles entre 1 y 8 y desplazamientos válidos.');return;}rememberEdit();b.floors=n;delete b.height;b.offsetX=ox;b.offsetZ=oz;generate();updateSaveState();message('Edificio actualizado. Guarda datos y GLB para conservar el cambio.');};
function resize(){
 const w=mount.clientWidth,h=mount.clientHeight;renderer.setSize(w,h);efectos.resize(w,h,renderer.getPixelRatio());perspective.aspect=w/h;perspective.updateProjectionMatrix();
 const span=Math.max((UNIT.plan.xMax-UNIT.plan.xMin)/2,(UNIT.plan.zMax-UNIT.plan.zMin)/2*w/h)*1.1;ortho.left=-span;ortho.right=span;ortho.top=span*h/w;ortho.bottom=-span*h/w;ortho.updateProjectionMatrix();
 if(!topMode&&!enDetalle){
  // Ajustar las ocho esquinas, para el predio completo y las cámaras de detalle.
  const inverse=perspective.quaternion.clone().invert(),tv=Math.tan(THREE.MathUtils.degToRad(perspective.fov/2)),th=tv*perspective.aspect,p=focusBounds?{xMin:focusBounds[0],xMax:focusBounds[1],zMin:focusBounds[2],zMax:focusBounds[3]}:UNIT.plan;let distance=0;
  for(const x of [p.xMin,p.xMax])for(const y of [0,focusBounds?.[4]||40])for(const z of [p.zMin,p.zMax]){const v=new THREE.Vector3(x,y,z).sub(controls.target).applyQuaternion(inverse);distance=Math.max(distance,Math.abs(v.x)/th+v.z,Math.abs(v.y)/tv+v.z);}
  perspective.position.sub(controls.target).normalize().multiplyScalar(distance*1.08).add(controls.target);controls.update();
 }
}
window.addEventListener('resize',resize);
$('expand').onclick=()=>{const panel=document.querySelector('aside');panel.hidden=!panel.hidden;mount.style.left=panel.hidden?'0px':'';$('expand').textContent=panel.hidden?'Mostrar controles':'Ampliar vista';resize();};
// Misma transformación de norte que Campus.kt; no escala la geometría ni aplica dos veces la calibración.
function campusNorth(geo){
 if(!geo)return null;
 const ul=geo.superiorIzquierda,ur=geo.superiorDerecha,ll=geo.inferiorIzquierda;
 if(![ul,ur,ll].every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))||!(geo.ancho>0&&geo.alto>0))return null;
 const cosLat=Math.cos(ul[0]*Math.PI/180),ax=(ur[1]-ul[1])*cosLat/geo.ancho,ay=(ur[0]-ul[0])/geo.ancho,bx=(ll[1]-ul[1])*cosLat/geo.alto,by=(ll[0]-ul[0])/geo.alto,det=ax*by-ay*bx;
 if(Math.abs(det)<1e-18)return null;
 const x=-bx/det,z=ax/det,length=Math.hypot(x,z);return {x:x/length,z:z/length};
}
// El SVG se proyecta sobre el suelo y no forma parte de la escena exportable.
let enDetalle=false;
function modoDetalle(activo){
 enDetalle=activo;
 mount.classList.toggle('detalleZona',activo);
 $('detalleZona').textContent=activo?'Volver al sector':'Ver detalle';
 controls.minDistance=activo?2:30;
 controls.maxPolarAngle=activo?1.63:THREE.MathUtils.degToRad(78);
 perspective.fov=activo?58:42;
 perspective.near=activo ? .2 : 1;
}
function enfocarZona(puntos){
 const xs=puntos.map(p=>p[0]),zs=puntos.map(p=>p[1]);
 const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
 topMode=focusMode=false;
 focusBounds=[x0,x1,z0,z1,16];
 camera=perspective;camera.zoom=1;camera.up.set(0,1,0);
 controls.object=camera;controls.enableRotate=true;controls.autoRotate=false;
 controls.target.set((x0+x1)/2,0,(z0+z1)/2);
 camera.position.copy(controls.target).add(new THREE.Vector3(0,100,32));
 camera.lookAt(controls.target);
 for(const id of ['approved','permanent','modules','nature','sign','maps','top','spin'])$(id).classList.remove('active');
 resize();
}
const zonas=crearControlZonas({
 lienzo:renderer.domElement,enfocar:enfocarZona,ver3d:()=>view('maps'),
 informarZona(z,ficha){
  modoDetalle(false);
  $('detalleZona').hidden=!z;
  if(!z)return;
  const agregar=(tipo,contenido)=>ficha.append(Object.assign(document.createElement(tipo),{textContent:contenido}));
  agregar('strong',z.id+' · '+z.titulo);
  agregar('p',z.cambio);
  agregar('small','Evidencia '+z.evidencia+' · '+z.fuente);
  agregar('small','Sector aproximado · '+z.area.toLocaleString('es-MX')+' m²');
 }
});
zonas.cargar({
 metodo:'Límites aproximados según la distancia a los 50 puntos de la revisión de ESCOM.',
 // Los centros de la explanada y el asta casi coinciden. Centrar los números en cada polígono.
 zonas:ZONAS_ESCOM.map(z=>({...z,...SECTORES[z.id],centro:SECTORES[z.id].rotulo})),
});
$('detalleZona').onclick=()=>{
 const z=ZONAS_ESCOM.find(z=>z.id===$('zona').value);
 if(!z)return;
 if(enDetalle){zonas.seleccionar(z.id);return;}
 modoDetalle(true);
 controls.autoRotate=false;$('spin').classList.remove('active');
 camera.zoom=1;camera.position.set(...z.ojo);controls.target.set(...z.mira);
 resize();controls.update();
};
// Interiores (por-dentro.js): corte por nivel y recorrido a pie.
const porDentro=crearPorDentro({$,scene,renderer,rutas:BASE_ROUTES,edificios:ORIGINAL.buildings,H:ORIGINAL.storeyHeight,sol:()=>sun,aviso:message,camara:()=>camera,controles:controls,
 ver(ojo,mira){if($('zona').value)zonas.seleccionar('');topMode=focusMode=false;camera=perspective;camera.up.set(0,1,0);controls.object=camera;controls.enableRotate=true;modoDetalle(true);controls.autoRotate=false;$('spin').classList.remove('active');
  camera.fov=72;camera.near=.08;camera.zoom=1;camera.position.set(...ojo);controls.target.set(...mira);resize();controls.update();}});
function view(mode){
 porDentro.parar();
 if($('zona').value)zonas.seleccionar('');if(enDetalle)modoDetalle(false);
 topMode=mode==='top';focusMode=['approved','permanent','modules','nature','sign'].includes(mode);focusBounds=focusMode?data.cameras[mode==='approved'?'academic':mode]:null;

 camera=topMode?ortho:perspective;controls.object=camera;controls.enableRotate=!topMode;controls.target.set(focusBounds?(focusBounds[0]+focusBounds[1])/2:0,0,focusBounds?(focusBounds[2]+focusBounds[3])/2:0);camera.zoom=1;camera.up.set(0,1,0);const north=campusNorth(georeference)||{x:0,z:-1};
 if(topMode){camera.position.set(0,1000,0);camera.up.set(north.x,0,north.z);}else if(mode==='sign')camera.position.copy(controls.target).add(new THREE.Vector3(20,23,80));else camera.position.copy(controls.target).add(new THREE.Vector3(mode==='approved'?190:mode==='permanent'?80:0,mode==='permanent'?80:240,mode==='permanent'?110:280));
 camera.lookAt(controls.target);camera.updateProjectionMatrix();controls.update();for(const id of ['approved','permanent','modules','nature','sign','maps','top'])$(id).classList.toggle('active',id===mode);resize();
}
for(const mode of ['approved','permanent','modules','nature','sign','maps','top'])$(mode).onclick=()=>view(mode);
$('spin').onclick=()=>{if(topMode)view('maps');controls.autoRotate=!controls.autoRotate;$('spin').classList.toggle('active',controls.autoRotate);};
// Ambiente (efectos.js): hora del día, nublado y efectos AO/brillo; sólo cambian la vista, no el GLB ni el plano 2D.
{const hh=$('hora'),nn=$('nublado'),pp=$('efectosPost'),sync=()=>{$('horaTxt').textContent=formatoHora(Number(hh.value));$('nubladoTxt').textContent=Math.round(nn.value*100)+' %';};
 if(hh&&nn&&pp){hh.value=efectos.getHora();nn.value=efectos.getNublado();sync();
 hh.oninput=()=>{efectos.setHora(Number(hh.value));sync();};hh.onchange=()=>efectos.actualizarEntorno();
 nn.oninput=()=>{efectos.setNublado(Number(nn.value));sync();};nn.onchange=()=>efectos.actualizarEntorno();
 pp.onchange=()=>{efectos.usePost=pp.checked;pp.checked=efectos.usePost;message(efectos.usePost?'Efectos activados: más carga de GPU.':'Efectos desactivados.');};}}
$('trees').onchange=()=>{vegetation.visible=$('trees').checked;vida.arboles.visible=$('trees').checked;renderer.shadowMap.needsUpdate=true;};
// Autos y personas son decorativos y sólo de la vista: cada uno tiene su casilla para quitarlos.
$('autos').onchange=()=>{vida.autos.visible=$('autos').checked;renderer.shadowMap.needsUpdate=true;};
$('personas').onchange=()=>{if(gente)gente.grupo.visible=$('personas').checked;renderer.shadowMap.needsUpdate=true;};$('names').onchange=()=>labelLayer.hidden=!$('names').checked;$('grid').onchange=()=>grid.visible=$('grid').checked;
function message(text){$('status').textContent=text;clearTimeout(message.timer);message.timer=setTimeout(()=>$('status').textContent='',6500);}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),6000);}
async function save(blob,kind,name){if(location.protocol==='http:'&&['localhost','127.0.0.1'].includes(location.hostname)){const res=await fetch('/guardar/'+kind,{method:'POST',body:blob});if(!res.ok)throw Error('No se pudo guardar');const r=await res.json();message('Guardado en la carpeta del modelo: '+r.saved);}else{download(blob,name);message('Archivo preparado para descargar.');}}
$('saveglb').onclick=async()=>{if(isSaving)return;const btn=$('saveglb');btn.disabled=true;message('Preparando modelo GLB…');const was=vegetation.visible,capaObs=hornearCapasVista();try{vegetation.visible=true;world.add(capaObs);const result=await new GLTFExporter().parseAsync(world,{binary:true,onlyVisible:true});await save(new Blob([result],{type:'model/gltf-binary'}),'glb',UNIT.glb);}catch(e){$('error').textContent=e.message;}finally{capaObs.userData.limpiar();vegetation.visible=was;btn.disabled=false;}};
$('savejson').onclick=()=>saveEditorChanges(false);
$('savepng').onclick=async()=>{renderViewport();const canvas=document.createElement('canvas');canvas.width=renderer.domElement.width;canvas.height=renderer.domElement.height;const ctx=canvas.getContext('2d');ctx.drawImage(renderer.domElement,0,0);const factor=canvas.width/mount.clientWidth;if($('names').checked)for(const l of labels){if(l.el.style.display==='none')continue;const x=parseFloat(l.el.style.left)*factor,y=parseFloat(l.el.style.top)*factor;ctx.font=`600 ${12*factor}px sans-serif`;const w=ctx.measureText(l.el.textContent).width+12*factor;ctx.fillStyle=l.el.classList.contains('vehicle')?'#bc3535':l.el.classList.contains('pedestrian')?'#1d72b6':'#fffdf0';ctx.fillRect(x-w/2,y-10*factor,w,20*factor);ctx.fillStyle=['vehicle','pedestrian'].some(c=>l.el.classList.contains(c))?'white':'#243b2e';ctx.textAlign='center';ctx.fillText(l.el.textContent,x,y+4*factor);}
 ctx.textAlign='left';ctx.font=`${12*factor}px sans-serif`;ctx.fillStyle='#344d3f';ctx.fillText('ESCOM · IPN · Modelo aproximado',18*factor,canvas.height-18*factor);drawWatermark(ctx);canvas.toBlob(async b=>{try{await save(b,'png','Vista_ESCOM.png');}catch(e){message(e.message);}},'image/png');};
$('loadjson').onclick=()=>$('filejson').click();
$('filejson').onchange=async e=>{try{if(!e.target.files[0])return;const loaded=validateCampus(JSON.parse(await e.target.files[0].text()));rememberEdit();data=loaded;selected='';editSelected='';generate();updateSaveState();message('Datos cargados. Usa Guardar cambios para conservarlos.');}catch(e){message('No se pudo abrir: '+e.message);}finally{e.target.value='';}};
// Editor ligero: los cambios son datos; los controles no forman parte del GLB.
let editHelper=null;
function clearEditSelection(){if(editHelper){scene.remove(editHelper);editHelper.geometry.dispose();editHelper.material.dispose();editHelper=null;}}
function registerEditable(id,title,kind,node,size){
 if((data.removedElements||[]).includes(id)){node.removeFromParent();return;}
 const entry={id,title,kind,node,basePosition:node.position.clone(),baseAngle:node.rotation.y,size};editables.set(id,entry);node.userData.editableId=id;
 const change=data.elementEdits?.[id]||{};node.position.x+=change.offsetX||0;node.position.z+=change.offsetZ||0;node.rotation.y+=change.rotation||0;
 if(size){node.scale.x=(change.width||size.width)/size.width;node.scale.z=(change.depth||size.depth)/size.depth;}
}
function parkingArea(r,id,title){
 const w=(r[2]-r[0])*S(),d=(r[3]-r[1])*S(),group=new THREE.Group();group.name='Estacionamiento_editable_'+id;group.position.set(X((r[0]+r[2])/2),0,Z((r[1]+r[3])/2));world.add(group);const parkingIndex=Number(id.replace('parking_',''));group.rotation.y=data.parkingAngles?.[parkingIndex]||0;registerEditable(id,title,'parking',group,{width:w,depth:d});
 box(group,'Asfalto',0,.16,0,w,.25,d,'#777f78');
 // Los cajones no sobrepasan la superficie y dejan pasillos de circulación.
 for(let x=-w/2+3;x<w/2-1;x+=2.5)for(let z=-d/2+1;z+5<d/2-1;z+=10)box(group,'Cajón',x,.32,z+2.5,.055,.025,5,'#dfd4a0');
}
function editSnapshot(){return structuredClone(data);}
function rememberEdit(snapshot=editSnapshot()){undoHistory.push(snapshot);if(undoHistory.length>40)undoHistory.shift();redoHistory=[];}
function updateSaveState(){const dirty=JSON.stringify(data)!==savedData||routeEditor?.isDirty();$('saveState').textContent=isSaving?'Guardando…':dirty?'Hay cambios sin guardar.':'Sin cambios pendientes.';$('editUndo').disabled=!undoHistory.length;$('editRedo').disabled=!redoHistory.length;}
function rebuildAfterEdit(){generate();updateSaveState();}
function editorOptions(){
 const selector=$('editObject'),kind=$('editFilter').value;selector.replaceChildren(new Option('Selecciona en el mapa o en esta lista',''));
 for(const e of editables.values())if(kind==='all'||e.kind===kind)selector.add(new Option(e.title,e.id));
 selector.value=editSelected;
}
function refreshEditor(){editorOptions();showObjectFields();}
function showObjectFields(){
 clearEditSelection();const e=editables.get(editSelected);$('objectFields').hidden=!e;if(!e)return;
 $('editObject').value=e.id;$('objectX').value=e.node.position.x.toFixed(2);$('objectZ').value=e.node.position.z.toFixed(2);$('objectAngle').value=THREE.MathUtils.radToDeg(e.node.rotation.y).toFixed(1);
 $('parkingFields').hidden=e.kind!=='parking';if(e.size){$('parkingWidth').value=(e.size.width*e.node.scale.x).toFixed(2);$('parkingDepth').value=(e.size.depth*e.node.scale.z).toFixed(2);}
 if(editMode){editHelper=new THREE.BoxHelper(e.node,'#f4a622');editHelper.name='Selección_editor';scene.add(editHelper);}
}
function chooseEditable(id){editSelected=id||'';const e=editables.get(id);if(e&&$('editFilter').value!=='all'&&$('editFilter').value!==e.kind)$('editFilter').value='all';refreshEditor();}
function resetDraw(){drawStart=null;if(drawPreview){scene.remove(drawPreview);drawPreview.geometry.dispose();drawPreview.material.dispose();drawPreview=null;}}
function setEditing(value){
 if(value&&$('zona').value)view('maps');
 editMode=value;resetDraw();controls.autoRotate=false;$('spin').classList.remove('active');controls.enabled=true;$('sceneEditor').hidden=!value;$('toggleEdit').textContent=value?'Cerrar modo edición':'Activar modo edición';$('toggleEdit').setAttribute('aria-expanded',String(value));mount.classList.toggle('editing',value);refreshEditor();
 if(value)message('Selecciona y arrastra un elemento. Los cambios se conservan con Guardar cambios.');
}
$('toggleEdit').onclick=()=>{if(!editMode){$('editRoutes').checked=false;$('routeEditor').hidden=true;}setEditing(!editMode);};
$('editObject').onchange=e=>chooseEditable(e.target.value);
$('editFilter').onchange=()=>{editSelected='';refreshEditor();};
$('editTop').onclick=()=>view('top');
$('editTool').onchange=()=>{resetDraw();message($('editTool').value==='parking'?'Marca dos esquinas del estacionamiento. Esc cancela.':$('editTool').value==='place'?'Selecciona un elemento en la lista y haz clic en su nueva ubicación.':'Selecciona un elemento y arrástralo.');};
$('editUndo').onclick=()=>{if(isSaving||!undoHistory.length)return;resetDraw();redoHistory.push(editSnapshot());data=undoHistory.pop();rebuildAfterEdit();message('Cambio deshecho.');};
$('editRedo').onclick=()=>{if(isSaving||!redoHistory.length)return;resetDraw();undoHistory.push(editSnapshot());data=redoHistory.pop();rebuildAfterEdit();message('Cambio recuperado.');};
function writeTransform(e,x,z,angle,width,depth){
 data.elementEdits??={};data.elementEdits[e.id]={offsetX:x-e.basePosition.x,offsetZ:z-e.basePosition.z,rotation:angle-e.baseAngle,...(e.size?{width:width??e.size.width*e.node.scale.x,depth:depth??e.size.depth*e.node.scale.z}:{})};
}
$('applyObject').onclick=()=>{
 const e=editables.get(editSelected);if(!e)return;const x=Number($('objectX').value),z=Number($('objectZ').value),angle=Number($('objectAngle').value),w=Number($('parkingWidth').value),d=Number($('parkingDepth').value);
 if(![x,z,angle].every(Number.isFinite)||Math.abs(x)>1000||Math.abs(z)>1000||(e.size&&(![w,d].every(Number.isFinite)||w<2||w>750||d<2||d>310))){message('Revisa las medidas. Estacionamientos: ancho de 2 a 750 m y fondo de 2 a 310 m.');return;}
 rememberEdit();writeTransform(e,x,z,THREE.MathUtils.degToRad(angle),w,d);rebuildAfterEdit();message('Elemento actualizado.');
};
$('resetObject').onclick=()=>{if(!editables.has(editSelected))return;rememberEdit();delete data.elementEdits?.[editSelected];rebuildAfterEdit();message('Elemento restablecido.');};
$('deleteObject').onclick=()=>{if(!editables.has(editSelected))return;rememberEdit();data.removedElements??=[];data.removedElements.push(editSelected);editSelected='';rebuildAfterEdit();message('Elemento quitado. Puedes recuperarlo con Deshacer.');};
function canvasRay(e){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);}
function groundPoint(e){canvasRay(e);const p=new THREE.Vector3();return raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),p);}
function snapped(p){if($('editSnap').checked){p.x=Math.round(p.x*2)/2;p.z=Math.round(p.z*2)/2;}return p;}
function editableAt(e){canvasRay(e);const hits=raycaster.intersectObjects([...editables.values()].filter(e=>e.kind!=='tree'||vegetation.visible).map(e=>e.node),true);const selected=editables.get(editSelected);if(selected&&hits.length){const selectedHits=raycaster.intersectObject(selected.node,true);if(selectedHits.length&&selectedHits[0].distance<=hits[0].distance+.3)return selected;}for(const hit of hits){let node=hit.object;while(node&&!node.userData.editableId)node=node.parent;if(node)return editables.get(node.userData.editableId);}return null;}
function consumePointer(e){e.preventDefault();e.stopImmediatePropagation();}
function validParkingPoint(p){return inside(p.x/S()+895,p.z/S()+390,data.site);}
function finishParking(p){
 const a=drawStart,w=Math.abs(p.x-a.x),d=Math.abs(p.z-a.z);if(w<2||d<2){message('Marca una segunda esquina a más de 2 m de la primera.');return;}
 const points=[[Math.min(a.x,p.x),Math.min(a.z,p.z)],[Math.max(a.x,p.x),Math.min(a.z,p.z)],[Math.max(a.x,p.x),Math.max(a.z,p.z)],[Math.min(a.x,p.x),Math.max(a.z,p.z)]];
 if(!points.every(([x,z])=>validParkingPoint(new THREE.Vector3(x,0,z)))){message('Las cuatro esquinas deben quedar dentro del campus.');return;}
 rememberEdit();data.extraParking??=[];const id='parking_new_'+Date.now().toString(36)+'_'+data.extraParking.length;
 data.extraParking.push({id,rect:[points[0][0]/S()+895,points[0][1]/S()+390,points[2][0]/S()+895,points[2][1]/S()+390]});resetDraw();editSelected=id;$('editFilter').value='parking';rebuildAfterEdit();$('editTool').value='move';message('Estacionamiento creado. Puedes moverlo, girarlo y ajustar sus medidas.');
}
renderer.domElement.addEventListener('pointerdown',e=>{
 if(!editMode||e.button!==0||isSaving)return;const tool=$('editTool').value;
 if(tool==='parking'){consumePointer(e);const p=groundPoint(e);if(!p)return;snapped(p);if(!drawStart){if(!validParkingPoint(p)){message('Marca la primera esquina dentro del campus.');return;}drawStart=p;message('Ahora marca la esquina opuesta.');}else finishParking(p);return;}
 if(tool==='place'){consumePointer(e);const entry=editables.get(editSelected),p=groundPoint(e);if(!entry){message('Elige primero un elemento en la lista.');return;}if(!p)return;snapped(p);rememberEdit();writeTransform(entry,p.x,p.z,entry.node.rotation.y);rebuildAfterEdit();message('Elemento colocado.');return;}
 const entry=editableAt(e);if(!entry)return;consumePointer(e);const p=groundPoint(e);if(!p)return;chooseEditable(entry.id);controls.enabled=false;dragEdit={entry,start:p,position:entry.node.position.clone(),snapshot:editSnapshot(),pointerId:e.pointerId};renderer.domElement.setPointerCapture(e.pointerId);
},true);
renderer.domElement.addEventListener('pointermove',e=>{
 if(!editMode)return;
 if(dragEdit){consumePointer(e);const p=groundPoint(e);if(!p)return;const target=dragEdit.position.clone().add(p.sub(dragEdit.start));snapped(target);dragEdit.entry.node.position.x=target.x;dragEdit.entry.node.position.z=target.z;editHelper?.update();return;}
 if(drawStart){const p=groundPoint(e);if(!p)return;snapped(p);if(!drawPreview){drawPreview=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:'#efb542',transparent:true,opacity:.55,depthTest:false}));drawPreview.name='Vista_previa_estacionamiento';drawPreview.renderOrder=10;scene.add(drawPreview);}drawPreview.position.set((drawStart.x+p.x)/2,.5,(drawStart.z+p.z)/2);drawPreview.scale.set(Math.max(.05,Math.abs(p.x-drawStart.x)),.15,Math.max(.05,Math.abs(p.z-drawStart.z)));}
},true);
function endEditDrag(e,cancel=false){if(!dragEdit)return;consumePointer(e);const drag=dragEdit;dragEdit=null;controls.enabled=true;if(renderer.domElement.hasPointerCapture(e.pointerId))renderer.domElement.releasePointerCapture(e.pointerId);
 const moved=drag.entry.node.position.distanceTo(drag.position)>.01;if(cancel){drag.entry.node.position.copy(drag.position);showObjectFields();return;}if(moved){rememberEdit(drag.snapshot);writeTransform(drag.entry,drag.entry.node.position.x,drag.entry.node.position.z,drag.entry.node.rotation.y);rebuildAfterEdit();}else showObjectFields();
}
renderer.domElement.addEventListener('pointerup',e=>endEditDrag(e),true);
renderer.domElement.addEventListener('pointercancel',e=>endEditDrag(e,true),true);
document.addEventListener('keydown',e=>{if(!editMode||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='Escape'){resetDraw();message('Dibujo cancelado.');}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'editRedo':'editUndo').click();}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();$('editRedo').click();}});
window.addEventListener('beforeunload',e=>{if(savedData&&(JSON.stringify(data)!==savedData||routeEditor?.isDirty())){e.preventDefault();e.returnValue='';}});
function validateCampus(d){
 if(d?.showCopyright!==undefined&&typeof d.showCopyright!=='boolean')throw Error('showCopyright debe ser true o false');
 const rect=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[2]>r[0]&&r[3]>r[1];
 if(d?.unit?.slug!==UNIT.slug)throw Error('Este archivo pertenece a otra unidad.');
 if(!d||!Array.isArray(d.buildings)||!Array.isArray(d.site)||!(d.metersPerPixel>0)||!Number.isFinite(d.storeyHeight)||!d.buildings.every(b=>typeof b.id==='string'&&Number.isInteger(b.floors)&&b.floors>=1&&b.floors<=8&&Array.isArray(b.rects)&&b.rects.every(rect))||!['plazas','paths','parking','gates'].every(k=>Array.isArray(d[k]))||!d.parking.every(rect)||!d.paths.every(rect)||!d.plazas.every(p=>rect(p.rect)))throw Error('Datos de campus inválidos');
 if(d.extraParking!==undefined&&(!Array.isArray(d.extraParking)||d.extraParking.length>500||!d.extraParking.every(p=>typeof p.id==='string'&&/^parking_new_[a-z0-9_]+$/.test(p.id)&&rect(p.rect))))throw Error('Estacionamientos inválidos');
 if(d.removedElements!==undefined&&(!Array.isArray(d.removedElements)||!d.removedElements.every(id=>typeof id==='string')))throw Error('Elementos retirados inválidos');
 if(d.elementEdits!==undefined&&(!d.elementEdits||Array.isArray(d.elementEdits)||typeof d.elementEdits!=='object'||!Object.values(d.elementEdits).every(v=>v&&typeof v==='object'&&Object.entries(v).every(([key,n])=>['offsetX','offsetZ','rotation','width','depth'].includes(key)&&Number.isFinite(n)&&Math.abs(n)<10000)&&(!('width'in v)||v.width>=2)&&(!('depth'in v)||v.depth>=2))))throw Error('Posiciones de elementos inválidas');
 if(!d.buildings.every(b=>!b.polygons||Array.isArray(b.polygons)&&b.polygons.every(poly=>Array.isArray(poly)&&poly.length>=3&&poly.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))))throw Error('Huellas inválidas');
 return {...d,unit:UNIT,version:8};
}
// Plano 2D para la app móvil: vista ortográfica desde arriba, fondo transparente, +X a la derecha y -Z arriba.
// La app lo coloca sobre el mapa real con georreferencia.json; estos límites (m) deben coincidir con los de ahí.
// Rótulo de esquina adicional a las tres marcas que viajan en la geometría.
function drawWatermark(ctx){
 if(!copyrightEnabled())return;
 const text='copyright @gabrielhuav',margin=12,size=14;ctx.save();ctx.font='500 '+size+'px system-ui, sans-serif';ctx.textAlign='right';ctx.textBaseline='bottom';const width=ctx.measureText(text).width;
 ctx.fillStyle='rgba(255,255,255,.78)';ctx.fillRect(ctx.canvas.width-margin-width-8,ctx.canvas.height-margin-size-6,width+16,size+12);ctx.fillStyle=copyrightStyle().color;ctx.fillText(text,ctx.canvas.width-margin,ctx.canvas.height-margin);ctx.restore();
}
async function watermarkedPlan(source,withMark=true){
 const canvas=document.createElement('canvas');canvas.width=source.width;canvas.height=source.height;const ctx=canvas.getContext('2d');ctx.drawImage(source,0,0);if(withMark)drawWatermark(ctx);return await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('No se pudo crear el plano PNG.')),'image/png'));
}
const PLANO=UNIT.plan;
async function planoBlob(withMark=true){
 porDentro.parar();porDentro.cortar(null); // el corte apaga las sombras
 const w=(PLANO.xMax-PLANO.xMin)*PLANO.pxPorMetro,h=(PLANO.zMax-PLANO.zMin)*PLANO.pxPorMetro;
 // El plano no depende de la vista: luz original sin cielo ni entorno (modoPlano), antes de copiar la exposición.
 const salirPlano=efectos.modoPlano();acabado.activar(false);
 const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(w,h,false);r.setClearColor(0,0);
 r.outputColorSpace=renderer.outputColorSpace;r.toneMapping=renderer.toneMapping;r.toneMappingExposure=renderer.toneMappingExposure;
 const cam=new THREE.OrthographicCamera(PLANO.xMin,PLANO.xMax,-PLANO.zMin,-PLANO.zMax,1,2500);cam.position.set(0,1000,0);cam.up.set(0,0,-1);cam.lookAt(0,0,0);
 // El plano dibuja las piezas originales, no sus lotes: así cada píxel sale por el mismo camino que antes de la capa de vista.
 cam.layers.enable(CAPA_PIEZAS);
 const ocultos=[...['Base maqueta','Eje_5_Norte_Montevideo','Av_San_Pablo'].map(n=>world.getObjectByName(n)),editHelper,highlight,routeEditor?.group,lotes.grupo,calles.fuera,trafico?.grupo].filter(Boolean).map(node=>({node,visible:node.visible})),visibles=[vegetation,vida.grupo,vida.arboles,vida.autos,fachadas?.grupo,gente?.grupo].filter(Boolean).map(node=>({node,visible:node.visible})),fog=scene.fog,g=grid.visible;
 for(const o of ocultos)o.node.visible=false;for(const v of visibles)v.node.visible=true;scene.fog=null;grid.visible=false;
 try{
  // Sólo durante este dibujo (síncrono) los materiales se compilan sin la inyección de la vista: programas originales.
  acabado.sinInyeccion(true);try{r.render(scene,cam);}finally{acabado.sinInyeccion(false);}
  return await watermarkedPlan(r.domElement,withMark);}
 finally{for(const o of ocultos)o.node.visible=o.visible;for(const v of visibles)v.node.visible=v.visible;scene.fog=fog;grid.visible=g;r.dispose();salirPlano();acabado.activar(true);}
}
// Mapa cenital del suelo del modelo (2 px = 1 m, colores planos): dice dónde hay área verde o tierra para el arbolado de la vista.
// `esVerde.cercano(x,z,radio)` devuelve el punto verde más próximo (p. ej. el jardín junto a una copa que se observa sobre el pavimento).
function mapaDeSuelo(){
 const E=2,ancho=(PLANO.xMax-PLANO.xMin)*E,fondo=(PLANO.zMax-PLANO.zMin)*E,destino=new THREE.WebGLRenderTarget(ancho,fondo),px=new Uint8Array(ancho*fondo*4);
 const cam=new THREE.OrthographicCamera(PLANO.xMin,PLANO.xMax,-PLANO.zMin,-PLANO.zMax,1,2500);cam.position.set(0,1000,0);cam.up.set(0,0,-1);cam.lookAt(0,0,0);
 const ocultos=[vegetation,world.getObjectByName('Marca_copyright_modelo'),editHelper,highlight,routeEditor?.group,vida.grupo,fachadas?.grupo,gente?.grupo,calles.fuera,trafico?.grupo,grid].filter(Boolean).map(node=>({node,visible:node.visible}));
 const salirPlano=efectos.modoPlano(),fog=scene.fog;acabado.activar(false);
 for(const o of ocultos)o.node.visible=false;scene.fog=null;
 // Las juntas, bandas y pisos del detalle por zonas se leen como pavimento (gris): su tono café se confundía con tierra.
 const pavimento=new THREE.MeshStandardMaterial({color:'#8e9296'}),piezas=[];world.traverse(o=>{if(o.isMesh&&/^Z\d\d_(?!pasto|follaje|hoja)/.test(o.name)){piezas.push([o,o.material]);o.material=pavimento;}});
 try{lotes.actualizar();renderer.setRenderTarget(destino);renderer.clear();renderer.render(scene,cam);renderer.readRenderTargetPixels(destino,0,0,ancho,fondo,px);}
 finally{for(const [o,m]of piezas)o.material=m;pavimento.dispose();renderer.setRenderTarget(null);for(const o of ocultos)o.node.visible=o.visible;scene.fog=fog;salirPlano();acabado.activar(true);destino.dispose();}
 const tono=v=>Math.pow(v/255,1/2.2);
 const verde=new Uint8Array(ancho*fondo);
 for(let k=0,n=0;n<verde.length;k+=4,n++){const R=tono(px[k]),G=tono(px[k+1]),B=tono(px[k+2]);
  verde[n]=(G>R*1.03&&G>B*1.06)||(R>B*1.2&&G>R*.8&&G>B*1.1&&R+G+B<2.25)?1:0;} // pasto, o tierra y pasto seco
 // Suelo sin pavimentar del predio (`Predio_aproximado`, #b1be94; en este render plano sale ≈ 170,180,88). Revisión por zonas
 // del 17 dic 2026: ahí caían 167 de los 437 puntos de copa observados en Esri y se descartaban (arbolado poniente ralo).
 // Sólo el arbolado lo usa (`esVerde.plantable`); las personas siguen evitando sólo el área verde.
 const predio=new Uint8Array(ancho*fondo);for(let k=0,n=0;n<predio.length;k+=4,n++)predio[n]=Math.abs(px[k]-170)<=10&&Math.abs(px[k+1]-180)<=10&&Math.abs(px[k+2]-88)<=12?1:0;
 const celda=(x,z)=>{const i=Math.floor((x-PLANO.xMin)*E),j=Math.floor((PLANO.zMax-z)*E);return i<0||j<0||i>=ancho||j>=fondo?-1:j*ancho+i;};
 const esVerde=(x,z)=>{const n=celda(x,z);return n>=0&&verde[n]===1;};
 const cercano=prueba=>(x,z,radio=4)=>{let mejor=null,d2=radio*radio;
  for(let dz=-radio;dz<=radio;dz+=.5)for(let dx=-radio;dx<=radio;dx+=.5){const d=dx*dx+dz*dz;if(d<d2&&prueba(x+dx,z+dz)){d2=d;mejor=[x+dx,z+dz];}}
  return mejor;};
 esVerde.cercano=cercano(esVerde);
 esVerde.plantable=(x,z)=>{const n=celda(x,z);return n>=0&&(verde[n]===1||predio[n]===1);};esVerde.plantable.cercano=cercano(esVerde.plantable);
 return esVerde;
}
// Vida del campus en la vista: azoteas con el tono observado (o el de la cubierta del modelo), autos en los cajones y arbolado
// donde el modelo tiene área verde o tierra.
// Ruta a pie al Metro: red peatonal del campus hasta el acceso de la cafetería y, de ahí, el andador del CIC (calles-escom.js).
let rutaMetro=null;
function caminoAlMetro(origen){
 const {nodos,aristas,destinos}=BASE_ROUTES,por=new Map(nodos.map(n=>[n.id,n])),de=destinos.find(d=>d.id===origen)?.nodo,fin=destinos.find(d=>d.id==='ACCESO_CAFETERIA').nodo,D=new Map([[de,0]]),prev=new Map(),cola=new Set([de]);
 if(!de)return null;while(cola.size){let u=null;for(const k of cola)if(u===null||D.get(k)<D.get(u))u=k;cola.delete(u);if(u===fin)break;for(const a of aristas){const v=a.de===u?a.a:a.a===u?a.de:null;if(!v)continue;const e=D.get(u)+a.metros;if(e<(D.get(v)??Infinity)){D.set(v,e);prev.set(v,u);cola.add(v);}}}
 if(!D.has(fin))return null;const l=[fin];while(l[0]!==de)l.unshift(prev.get(l[0]));return [...l.map(id=>[por.get(id).x,por.get(id).z]),...CAMINO.puntos];
}
function pintarRutaMetro(){
 if(rutaMetro){scene.remove(rutaMetro);rutaMetro.geometry.dispose();rutaMetro.material.dispose();rutaMetro=null;}
 const origen=$('origenMetro').value,p=origen&&caminoAlMetro(origen);if(!p){$('avisoRuta').textContent='';return;}
 rutaMetro=dibujarRuta(p);scene.add(rutaMetro);const m=rutaMetro.userData.metros;$('avisoRuta').textContent='Unos '+Math.round(m/10)*10+' m, '+Math.round(m/72)+' min a pie, por el acceso de la cafetería y el andador del CIC. Revisa que ese acceso esté abierto.';
}
$('origenMetro').append(...BASE_ROUTES.destinos.filter(d=>d.id!=='ACCESO_CAFETERIA').map(d=>new Option(d.nombre,d.id)));
$('origenMetro').onchange=()=>{pintarRutaMetro();if(rutaMetro)verSitio('ruta');};
// Ocupación del estacionamiento. Los árboles se plantan como si estuviera lleno, así no cambian con el control.
const OCUPACION={vacio:.3,medio:.65,lleno:.97};let troncos=[];
function estacionarAutos(arboles=troncos){troncos=arboles;return vida.estacionar(world,{calle:calles.lugares,angulo:escomArchitecture.taller.cajones||[],arboles,ocupacion:OCUPACION[$('nivelEstacionamiento').value]||OCUPACION.lleno});}
$('nivelEstacionamiento').onchange=()=>{if(!world)return;estacionarAutos();vida.autos.visible=$('autos').checked;trafico?.construir({capa:CAPA_PIEZAS});renderer.shadowMap.needsUpdate=true;};
function vestirCampus(){
 const poligono=(b,p)=>p.map(q=>[X(q[0])+(b.offsetX||0),Z(q[1])+(b.offsetZ||0)]);
 // Gobierno y Auditorio se pintan primero: el difuminado de su borde no debe aclarar la azotea roja vecina.
 acabado.azoteas([...data.buildings].sort((a,b)=>['GOB','AUD'].includes(b.id)-['GOB','AUD'].includes(a.id)).map(b=>({id:b.id,color:AZOTEAS[b.id],porDefecto:b.roof,poligonos:b.polygons.map(p=>poligono(b,p))})),PLANO);
 const delModelo=vegetation.children.map(n=>[n.position.x,n.position.z,3.2]);
 const esVerde=mapaDeSuelo();
 // Observaciones a mano: las hileras se reparten en árboles con un vaivén fijo para que no queden en línea recta.
 const fijos=[...ARBOLES];for(const [x0,z0,x1,z1,paso,radio] of HILERAS){const n=Math.max(1,Math.round(Math.hypot(x1-x0,z1-z0)/paso)),largo=Math.hypot(x1-x0,z1-z0)||1,nx=-(z1-z0)/largo,nz=(x1-x0)/largo;for(let i=0;i<=n;i++){const d=((i*7)%3-1)*.9;fijos.push([x0+(x1-x0)*i/n+nx*d,z0+(z1-z0)*i/n+nz*d,radio*(.9+((i*5)%4)*.06)]);}}
 const autos=estacionarAutos(fijos);
 // La barda perimetral (architecture.js) sigue `data.site`: ningún tronco a menos de 0,9 m de su eje.
 const barda=[];for(let i=0;i<data.site.length;i++){const a=data.site[i],b=data.site[(i+1)%data.site.length],ax=X(a[0]),az=Z(a[1]),bx=X(b[0]),bz=Z(b[1]),n=Math.ceil(Math.hypot(bx-ax,bz-az));for(let k=0;k<=n;k++)barda.push([ax+(bx-ax)*k/n,az+(bz-az)*k/n,.9]);}
 for(const [p,q]of tramosReja(data)){const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1]));for(let k=0;k<=n;k++)barda.push([p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n,.9]);}
 const {estorbos,reservas}=escomArchitecture.taller,obra=[];
 for(const e of estorbos){const x=e.p.reduce((s,p)=>s+p[0]/4,0),z=e.p.reduce((s,p)=>s+p[1]/4,0),r=Math.max(...e.p.map(p=>Math.hypot(p[0]-x,p[1]-z)));if(r<3)obra.push([x,z,r+.55]);else for(let i=0;i<4;i++){const a=e.p[i],b=e.p[(i+1)%4],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.2);for(let k=0;k<n;k++)obra.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,1]);}}
 for(const r of reservas)obra.push([r[0],r[1],r[2]]);
 obra.push(...calles.evitar);fijos.push(...calles.arboles);
 vida.plantar(ARBOLADO,esVerde.plantable,[...autos,...delModelo,...barda,...obra],{fijos,claros:CLAROS,setos:[...SETOS,...calles.setos],sinCancha});
 vida.arboles.visible=$('trees').checked;vida.autos.visible=$('autos').checked;
 const caja=p=>[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))];
 const ctx={world,data,PLANO,X,Z,esVerde,autos,estorbos,edificios:data.buildings.map(b=>{const poligonos=b.polygons.map(p=>poligono(b,p));return {id:b.id,datos:b,rects:poligonos.map(caja),poligonos};})};
 for(const capa of [fachadas,gente])try{capa?.construir(ctx);}catch(error){console.error('Capa de vista con error',error);}
 if(gente)gente.grupo.visible=$('personas').checked;
}
async function saveEditorChanges(withModel=true){
 if(isSaving||!routeEditor)return;let routeSnapshot;try{routeSnapshot=routeEditor.exportNet();}catch(e){message(e.message);return;}isSaving=true;resetDraw();updateSaveState();const buttons=['copyrightToggle','saveChanges','saveglb','savejson','apply','applyObject','deleteObject','resetObject','loadjson','toggleEdit','editUndo','editRedo'];for(const id of buttons)if($(id))$(id).disabled=true;
 const snapshot=JSON.stringify(data);try{
  if(withModel){const was=vegetation.visible,mark=world.getObjectByName('Marca_copyright_modelo'),visible=mark?.visible,capaObs=hornearCapasVista();vegetation.visible=true;world.add(capaObs);try{
   let result=await new GLTFExporter().parseAsync(world,{binary:true,onlyVisible:true});await save(new Blob([result],{type:'model/gltf-binary'}),'glb',UNIT.glb);await save(await planoBlob(),'plano','plano_2d.png');
   if(mark)mark.visible=false;result=await new GLTFExporter().parseAsync(world,{binary:true,onlyVisible:true});await save(new Blob([result],{type:'model/gltf-binary'}),'glb-sin-marca','ESCOM_IPN_sin_marca.glb');await save(await planoBlob(false),'plano-sin-marca','plano_2d_sin_marca.png');
  }finally{capaObs.userData.limpiar();vegetation.visible=was;if(mark)mark.visible=visible;}}
  await save(new Blob([JSON.stringify(JSON.parse(snapshot),null,2)],{type:'application/json'}),'json','campus_editado.json');await save(new Blob([JSON.stringify(routeSnapshot,null,2)],{type:'application/json'}),'rutas','rutas.json');savedData=snapshot;routeEditor.markSaved(routeSnapshot);message(withModel?'Campus, rutas.json y variantes con/sin marca guardados.':'Datos editables y rutas.json guardados.');
 }catch(e){message('No se pudo completar el guardado: '+e.message);}finally{isSaving=false;for(const id of buttons)if($(id))$(id).disabled=false;updateSaveState();}
}
$('saveChanges').onclick=()=>saveEditorChanges(true);

async function startCampus(){
 if(location.protocol==='http:'){try{const geo=await fetch('./georreferencia.json',{cache:'no-store'});if(geo.ok){const candidate=await geo.json();if(campusNorth(candidate))georeference=candidate;}}catch{ /* El visor portátil mantiene su orientación de reserva. */ }}
 // El sol se orienta con el norte real del predio (en ESCOM, a 0,46° de −z).
 {const norte=campusNorth(georeference);if(norte){efectos.setNorte(norte);acabado.orientar(norte);}}
 let notice='Listo: gira el modelo con el ratón.';
 if(location.protocol==='http:'&&['localhost','127.0.0.1'].includes(location.hostname)){
  try{const response=await fetch('./campus_editado.json',{cache:'no-store'});if(response.ok){data=validateCampus(await response.json());notice='Se cargaron tus últimos cambios guardados.';}}
  catch(e){notice='No se pudieron cargar los datos guardados. Se muestra la base; revisa el archivo antes de guardar.';}
 }
 let routes=structuredClone(BASE_ROUTES);if(location.protocol==='http:'){try{const response=await fetch('./rutas.json',{cache:'no-store'});if(response.ok)routes=await response.json();}catch{notice+=' Se usa la red incorporada.';}}
 data.version=8;savedData=JSON.stringify(data);generate();
 routeEditor=createRouteEditor({scene,canvas:renderer.domElement,getCamera:()=>camera,getData:()=>data,getGeo:()=>georeference,initial:routes,onDirty:updateSaveState,message,viewTop:()=>view('top'),busy:()=>isSaving,onEnable:()=>{if(editMode)setEditing(false);}});
 view('approved');resize();updateSaveState();message(notice);
}
startCampus();
// Dibujo de la vista: cielo y efectos opcionales (efectos.js); el plano y el GLB no pasan por aquí.
let firmaSol=NaN;
function renderViewport(){
 vida.detalle(camera);
 // Las sombras sólo se recalculan si cambió el campus (piezas, capas, ediciones) o la posición del sol.
 const sol=sun.position.x+sun.position.y*3.1+sun.position.z*7.3+sun.intensity*11.7;
 if(lotes.actualizar()||sol!==firmaSol){renderer.shadowMap.needsUpdate=true;firmaSol=sol;}
 porDentro.dibujar(()=>efectos.render());
}
// El tráfico avanza con el tiempo real entre cuadros; al volver de otra pestaña no da saltos.
let cuadroAnterior=0;
const v=new THREE.Vector3();function animate(ahora=0){requestAnimationFrame(animate);porDentro.paso(Math.max(0,Math.min(.1,(ahora-cuadroAnterior)/1000)));if(controls.enabled)controls.update();trafico?.paso(Math.max(0,Math.min(.12,(ahora-cuadroAnterior)/1000)),camera);cuadroAnterior=ahora;renderViewport();const w=mount.clientWidth,h=mount.clientHeight;if(!enDetalle)zonas.dibujar(camera);routeEditor?.paint(camera,w,h);for(const l of labels){v.copy(l.p).project(camera);l.el.style.display=v.z<1&&v.z>-1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1?'':'none';l.el.style.left=((v.x+1)*w/2)+'px';l.el.style.top=((-v.y+1)*h/2)+'px';}
 // Escala local en el plano del suelo: varía con cámara y perspectiva.
 const origin=controls.target.clone();origin.y=0;const a=origin.clone().project(camera);let px=0,meters=50;
 for(const m of [50,20,10,5,2,1]){meters=m;const b=origin.clone().add(new THREE.Vector3(m,0,0)).project(camera),c=origin.clone().add(new THREE.Vector3(0,0,m)).project(camera);px=Math.max(Math.hypot((b.x-a.x)*w/2,(b.y-a.y)*h/2),Math.hypot((c.x-a.x)*w/2,(c.y-a.y)*h/2));if(px<130)break;}
 mount.querySelector('.scale').style.width=Math.max(2,px)+'px';$('scaleText').textContent=meters+' m aprox. · Referencia local en el punto observado';}
animate();
