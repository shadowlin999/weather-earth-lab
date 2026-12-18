/* ===== 臺灣的風：3D 地形（真實海拔資料）＋風向動畫 ===== */
const WindTW=(()=>{
  const KX=101.9,KY=110.9,CLON=120.9,CLAT=23.6,VE=5; // 1 單位＝1 公里；高度放大 5 倍
  let headPos,headCol,headGeo,dem,host,renderer,scene,camera,terrain,partGeo,partPos,partCol,parts=[],cloudGrp,rainGeo,rainPos,rainN=1500,labelBox,ok=false;
  let az=-0.35,cel=0.72,dist=520,tgt=new (window.THREE?THREE.Vector3:Object)(0,0,0),tAz=null,tEl=null,tDist=null,tTgt=null;
  let topic=null,dayMode='day',hour=14,chain,info,prof,profCtx,cause,causeCtx,causeSeason='winter',causeT=0,hazeGrp,glowGrp,clockT=0;
  const X=lon=>(lon-CLON)*KX, Z=lat=>-(lat-CLAT)*KY;
  function decode(){const b=atob(TW_DEM.data);const a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);dem={...TW_DEM,a};}
  function codeAt(i,j){i=clamp(i,0,dem.nx-1);j=clamp(j,0,dem.ny-1);return dem.a[j*dem.nx+i];}
  function hOf(c){return c===0?-0.05:c<=200?(c-1)*0.02:(c-201)*0.025;}
  function elev(lon,lat){ // 公里
    const fi=(lon-dem.lon0)/dem.step,fj=(lat-dem.lat0)/dem.step;const i=Math.floor(fi),j=Math.floor(fj),fx=fi-i,fy=fj-j;
    const a=hOf(codeAt(i,j)),b=hOf(codeAt(i+1,j)),c=hOf(codeAt(i,j+1)),d=hOf(codeAt(i+1,j+1));return lerp(lerp(a,b,fx),lerp(c,d,fx),fy);}
  function isTW(lon,lat){const c=codeAt(Math.round((lon-dem.lon0)/dem.step),Math.round((lat-dem.lat0)/dem.step));return c>0&&c<=200;}
  function col(c){if(c===0)return[0.09,0.33,0.55];if(c>200){const h=(c-201)*25;return[0.55+h/5000,0.58+h/6000,0.45+h/7000];}
    const h=(c-1)*20;const st=[[0,[0.47,0.66,0.34]],[200,[0.36,0.58,0.27]],[800,[0.30,0.47,0.22]],[1600,[0.45,0.45,0.30]],[2400,[0.55,0.50,0.42]],[3000,[0.66,0.64,0.60]],[3600,[0.92,0.92,0.92]]];
    for(let k=0;k<st.length-1;k++){if(h<=st[k+1][0]){const t=(h-st[k][0])/(st[k+1][0]-st[k][0]);return st[k][1].map((v,m)=>lerp(v,st[k+1][1][m],t));}}return st[st.length-1][1];}
  function buildTerrain(){const nx=dem.nx,ny=dem.ny;const pos=new Float32Array(nx*ny*3),cl=new Float32Array(nx*ny*3);
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i,c=dem.a[k];const lon=dem.lon0+i*dem.step,lat=dem.lat0+j*dem.step;pos[k*3]=X(lon);pos[k*3+1]=Math.max(hOf(c),-0.6)*VE;pos[k*3+2]=Z(lat);const cc=col(c);cl.set(cc,k*3);}
    const idx=[];for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;idx.push(a,b,c,b,d,c);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(cl,3));g.setIndex(idx);g.computeVertexNormals();
    terrain=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));scene.add(terrain);
    const sea=new THREE.Mesh(new THREE.PlaneGeometry(2000,2000),new THREE.MeshPhongMaterial({color:0x2a6ea8,shininess:40}));sea.rotation.x=-Math.PI/2;sea.position.y=0.05;scene.add(sea);}
  function cloudTex(dark){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');for(let k=0;k<14;k++){const px=64+(Math.random()-.5)*60,py=70+(Math.random()-.5)*34,r=18+Math.random()*22;const g=x.createRadialGradient(px,py,1,px,py,r);const b=dark?[150,158,170]:[255,255,255];g.addColorStop(0,`rgba(${b},0.9)`);g.addColorStop(1,`rgba(${b},0)`);x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill();}return new THREE.CanvasTexture(c);}
  let texW,texD,texHaze,texGlow;
  function glowTex(rgb){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,`rgba(${rgb},0.75)`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);}
  // ---- 地名 ----
  const PLACES={臺北:[121.51,25.04],新竹:[120.97,24.80],臺中:[120.68,24.15],嘉義:[120.45,23.48],高雄:[120.30,22.63],恆春:[120.74,22.00],臺東:[121.15,22.75],花蓮:[121.60,23.98],宜蘭:[121.75,24.76],澎湖:[119.58,23.57],基隆:[121.74,25.13],
    玉山:[120.96,23.47],雪山:[121.23,24.38],'中央山脈':[121.05,23.9],'雪山山脈':[121.25,24.55],'臺灣海峽':[119.9,24.2],'太平洋':[122.1,23.2],'中國大陸（地形示意）':[118.4,25.2],'臺北盆地':[121.5,25.05],'恆春半島':[120.8,22.1]};
  function mkLabels(){labelBox.innerHTML='';for(const k in PLACES){const d=el('div',{class:'wl','data-k':k},k);labelBox.appendChild(d);}}
  // ---- 風的粒子 ----
  const NP=1800;
  function initParts(){partPos=new Float32Array(NP*6);partCol=new Float32Array(NP*6);partGeo=new THREE.BufferGeometry();partGeo.setAttribute('position',new THREE.BufferAttribute(partPos,3));partGeo.setAttribute('color',new THREE.BufferAttribute(partCol,3));
    scene.add(new THREE.LineSegments(partGeo,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:0.95})));
    headPos=new Float32Array(NP*3);headCol=new Float32Array(NP*3);headGeo=new THREE.BufferGeometry();headGeo.setAttribute('position',new THREE.BufferAttribute(headPos,3));headGeo.setAttribute('color',new THREE.BufferAttribute(headCol,3));scene.add(new THREE.Points(headGeo,new THREE.PointsMaterial({size:2.6,vertexColors:true,sizeAttenuation:true})));
    for(let i=0;i<NP;i++)parts.push(spawn({}));
    rainPos=new Float32Array(rainN*6);rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));scene.add(new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0x9fd0ff,transparent:true,opacity:0.8})));}
  const B={lon0:117.6,lon1:122.3,lat0:21.8,lat1:25.5};
  function spawn(p){p.tx=null;p.lon=B.lon0+Math.random()*(B.lon1-B.lon0);p.lat=B.lat0+Math.random()*(B.lat1-B.lat0);p.age=0;p.life=2+Math.random()*4;p.h=Math.max(0,elev(p.lon,p.lat));p.T=topic?topic.T0:20;p.px=null;return p;}
  function tempCol(T){const t=clamp((T-8)/30,0,1);const c=[[0.25,0.5,1],[0.95,0.95,0.95],[1,0.25,0.1]];const k=t<0.5?0:1,f=t<0.5?t*2:(t-0.5)*2;return c[k].map((v,m)=>lerp(v,c[k+1][m],f));}
  function stepParts(dt){if(!topic)return;const F=topic.field;
    for(let i=0;i<NP;i++){const p=parts[i];const w=F(p.lon,p.lat);const sp=Math.hypot(w[0],w[1]);
      p.lon+=w[0]*dt*0.35/KX*100;p.lat+=w[1]*dt*0.35/KY*100;p.age+=dt;
      const nh=Math.max(0,elev(p.lon,p.lat));const dh=nh-p.h;p.T+=dh>0?-dh*6:-dh*10;p.T+=(topic.T0-p.T)*(nh<0.05?0.01:0);p.h=nh;
      if(p.age>p.life||p.lon<B.lon0||p.lon>B.lon1||p.lat<B.lat0||p.lat>B.lat1||sp<0.02){spawn(p);p.tx=null;}
      const nx=X(p.lon),ny=p.h*VE+2.2,nz=Z(p.lat);if(p.tx==null||p.age<0.02){p.tx=nx;p.ty=ny;p.tz=nz;}const kk=Math.min(1,dt*2.2);p.tx+=(nx-p.tx)*kk;p.ty+=(ny-p.ty)*kk;p.tz+=(nz-p.tz)*kk;const ox=p.tx,oy=p.ty,oz=p.tz;
      const fade=Math.min(1,p.age*3,(p.life-p.age)*3);const c=topic.colorBy==='speed'?(sp>1.6?[1,0.85,0.2]:sp>1.0?[1,1,1]:[0.6,0.8,1]):tempCol(p.T);
      partPos.set([ox,oy,oz,nx,ny,nz],i*6);const k=Math.max(0,fade);partCol.set([c[0]*k*0.35,c[1]*k*0.35,c[2]*k*0.35,c[0]*k,c[1]*k,c[2]*k],i*6);headPos.set([nx,k<0.08?-9999:ny,nz],i*3);headCol.set([c[0]*k,c[1]*k,c[2]*k],i*3);}
    partGeo.attributes.position.needsUpdate=true;partGeo.attributes.color.needsUpdate=true;headGeo.attributes.position.needsUpdate=true;headGeo.attributes.color.needsUpdate=true;}
  // ---- 雲與雨 ----
  let clouds=[];
  // 移除雲、霧的 sprite 時一併釋放材質（貼圖是共用的，不釋放），切換很多次也不會越用越多記憶體
  function clearGrp(g){while(g.children.length){const o=g.children[0];g.remove(o);if(o.material)o.material.dispose();}}
  function setClouds(list){clearGrp(cloudGrp);clouds=[];
    for(const c of list){const n=c.n||6;for(let k=0;k<n;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:c.dark?texD:texW,transparent:true,depthWrite:false,opacity:c.op??0.95}));
      const lon=c.lon+(Math.random()-.5)*c.r*2,lat=c.lat+(Math.random()-.5)*c.r*1.4;const sz=(c.size||40)*(0.7+Math.random()*0.6);s.scale.set(sz,sz*(c.tall?1.4:0.6),1);
      s.position.set(X(lon),(Math.max(0,elev(lon,lat))*VE)+(c.alt||14)+Math.random()*4,Z(lat));cloudGrp.add(s);clouds.push({s,rain:c.rain,lon,lat});}}}
  function setGlow(list){for(const g of [hazeGrp,glowGrp])clearGrp(g);
    for(const h of list){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:h.kind==='haze'?texHaze:texGlow,transparent:true,depthWrite:false,opacity:h.op||0.7}));s.scale.set(h.size,h.size*(h.flat||0.45),1);s.position.set(X(h.lon),(Math.max(0,elev(h.lon,h.lat))*VE)+(h.alt||4),Z(h.lat));(h.kind==='haze'?hazeGrp:glowGrp).add(s);}}
  let drops=[];
  function stepRain(dt){const rc=clouds.filter(c=>c.rain);if(!rc.length){if(drops.length){drops=[];rainPos.fill(0);rainGeo.attributes.position.needsUpdate=true;}return;}
    while(drops.length<rainN)drops.push({y:-1,g:0,x:0,z:0});
    for(let i=0;i<rainN;i++){const d=drops[i];if(d.y<=d.g){const c=rc[Math.floor(Math.random()*rc.length)];d.x=c.s.position.x+(Math.random()-.5)*c.s.scale.x*0.8;d.z=c.s.position.z+(Math.random()-.5)*c.s.scale.x*0.5;d.y=c.s.position.y-2-Math.random()*8;d.g=Math.max(0,elev(d.x/KX+CLON,-d.z/KY+CLAT))*VE;}
      d.y-=dt*55;rainPos.set([d.x,d.y,d.z,d.x,d.y-2.4,d.z],i*6);}
    rainGeo.attributes.position.needsUpdate=true;}
  // ---- 風場 ----
  const ridge=la=>ridgeLon(la);
  const toward=(lon,lat,tl,tt,s)=>{const dx=(tl-lon)*KX,dy=(tt-lat)*KY,d=Math.hypot(dx,dy)||1;return[dx/d*s,dy/d*s];};
  function gradH(lon,lat){const e=0.03;return[(elev(lon+e,lat)-elev(lon-e,lat))/(2*e*KX),(elev(lon,lat+e)-elev(lon,lat-e))/(2*e*KY)];}
  const inBox=(lo,la,a,b,c,d)=>lo>a&&lo<b&&la>c&&la<d;
  const NE=(s=1)=>[-0.72*s,-0.7*s],SW=(s=1)=>[0.75*s,0.6*s];
  const strait=(lo,la)=>sm(lo-119.2,0,0.4)*sm(120.5-lo,0,0.4)*sm(la-22.9,0,0.5)*sm(25.6-la,0,0.4);
  const TOPICS={
   cause:{name:'季風是怎麼來的？',group:'季風',season:'冬、夏兩季',T0:20,cause:true},
   ne:{name:'冬季：東北季風',group:'季風',season:'約 10 月～隔年 3 月',T0:16,
     field:(lo,la)=>{let s=1+0.6*strait(lo,la);if(isTW(lo,la)&&lo<ridge(la)-0.1&&la<24.4)s*=0.35;return NE(s);},
     clouds:[{lon:121.6,lat:25.1,r:0.35,n:10,dark:1,rain:1,alt:10},{lon:121.75,lat:24.6,r:0.2,n:6,dark:1,rain:1,alt:12},{lon:121.55,lat:24.0,r:0.2,n:6,dark:1,rain:1,alt:14},{lon:122.2,lat:24.9,r:0.4,n:8,alt:8},{lon:121.3,lat:23.3,r:0.2,n:4,alt:16}],
     glow:[],hl:['臺北','基隆','宜蘭','花蓮','臺中','高雄','雪山山脈','中央山脈'],cam:[-0.1,0.72,480,[20,0,-20]],
     txt:`<p><b>風從哪裡來：</b>冬天亞洲大陸很冷，形成很強的高氣壓，冷空氣往東南方的海洋流，吹到臺灣時是<b>東北風</b>。</p><p><b>迎風面</b>（北部、東北部、東部）：溼冷的空氣碰到山被抬升、冷卻，形成雲和雨，<b>基隆、宜蘭冬天常下雨</b>。</p><p><b>背風面</b>（中南部）：空氣越過山後變乾，<b>天氣多半晴朗乾燥</b>，但風比較小，空氣汙染物不容易吹散。</p><p class="src">冬天亞洲大陸上的冷空氣，就是「🌬️ 氣團與鋒面」學過的<b>大陸冷氣團</b>。</p>`,
     chain:[{i:'🥶',t:'大陸冷高壓'},{i:'🌬️',t:'東北季風'},{i:'⛰️',t:'迎風面抬升'},{i:'🌧️',t:'北部、東北部溼冷下雨'},{i:'☀️',t:'中南部背風面晴朗'}]},
   sw:{name:'夏季：西南季風',group:'季風',season:'約 5 月～9 月',T0:29,
     field:(lo,la)=>{let s=1;if(isTW(lo,la)&&lo>ridge(la)+0.1)s*=0.35;return SW(s);},
     clouds:[{lon:120.35,lat:22.8,r:0.3,n:9,dark:1,rain:1,alt:12},{lon:120.6,lat:23.4,r:0.3,n:8,dark:1,rain:1,alt:16},{lon:119.9,lat:22.4,r:0.4,n:8,alt:8}],
     glow:[],hl:['高雄','嘉義','臺中','臺東','花蓮','中央山脈','玉山'],cam:[-0.55,0.7,470,[0,0,20]],
     txt:`<p><b>風從哪裡來：</b>夏天陸地很熱、形成低氣壓，海上的空氣流向陸地。從南海、印度洋吹來的<b>西南風</b>又暖又溼。</p><p><b>迎風面</b>（中南部、西南部）：溼熱空氣碰到山被抬升，常下<b>大雨</b>，梅雨季和颱風後的「西南氣流」常讓南部淹水。</p><p><b>背風面</b>（東部）：天氣晴朗，有時還會出現焚風。</p>`,
     chain:[{i:'🔥',t:'陸地變熱、形成低氣壓'},{i:'🌬️',t:'西南季風'},{i:'⛰️',t:'中南部迎風面'},{i:'🌧️',t:'西南部大雨'},{i:'☀️',t:'東部晴朗'}]},
   jiu:{name:'九降風（新竹）',group:'地方風',season:'約 9 月～12 月（農曆九月起）',T0:18,
     field:(lo,la)=>{const hs=Math.exp(-(((lo-120.9)/0.35)**2+((la-24.8)/0.25)**2));let s=1+0.8*strait(lo,la)+1.4*hs;if(isTW(lo,la)&&lo<ridge(la)-0.1&&la<24.3)s*=0.4;return NE(s);},colorBy:'speed',
     clouds:[{lon:121.7,lat:25.05,r:0.25,n:6,dark:1,rain:1,alt:10}],glow:[],hl:['新竹','臺北','雪山山脈','臺灣海峽','中國大陸（地形示意）'],cam:[0.35,0.62,330,[-20,0,-110]],
     txt:`<p><b>時間：</b>每年農曆九月（約國曆 9～10 月）東北季風開始變強，一直吹到冬天。</p><p><b>成因：</b>臺灣海峽夾在中國大陸和臺灣的山脈之間，像一個<b>漏斗</b>，東北季風擠進來以後<b>越吹越快</b>。新竹正好在海峽北邊的風口，又是平坦的丘陵、沒有高山擋風，所以風特別強、特別乾。</p><p><b>影響：</b>又乾又強的風，正好用來<b>風乾米粉、柿餅</b>，成為新竹的特產；但也會吹壞農作物。</p>`,
     chain:[{i:'🌬️',t:'東北季風'},{i:'🏔️',t:'海峽兩側地形像漏斗'},{i:'💨',t:'風速變快'},{i:'🍥',t:'新竹風又乾又強'},{i:'🍊',t:'曬米粉、柿餅'}]},
   luo:{name:'落山風（恆春）',group:'地方風',season:'約 10 月～隔年 4 月',T0:20,
     field:(lo,la)=>{let s=1;const south=sm(22.55-la,0,0.15)*sm(lo-120.55,-0.1,0.1)*sm(121.1-lo,-0.1,0.2);const down=south*sm(ridge(la)-lo+0.15,0,0.2);s+=1.8*down;if(isTW(lo,la)&&lo<ridge(la)-0.1&&la>22.6&&la<24.4)s*=0.35;return NE(s);},colorBy:'speed',
     clouds:[{lon:121.6,lat:24.2,r:0.25,n:5,dark:1,rain:1,alt:14}],glow:[],hl:['恆春','恆春半島','高雄','臺東','中央山脈'],cam:[-0.2,0.5,230,[-5,0,150]],
     txt:`<p><b>時間：</b>約 10 月到隔年 4 月，東北季風強的時候。</p><p><b>成因：</b>中央山脈到了南端變得<b>比較低矮</b>（只有幾百公尺），東北季風可以<b>翻過山頭</b>，沿著山坡往下衝到恆春半島西側，像溜滑梯一樣越衝越快，形成強勁的陣風，有時陣風強到像颱風一樣。</p><p><b>影響：</b>機車、行人容易被吹倒；乾燥的強風讓恆春的<b>洋蔥</b>又甜又好保存。</p>`,
     chain:[{i:'🌬️',t:'東北季風'},{i:'⛰️',t:'中央山脈南端較低'},{i:'⬇️',t:'翻過山、沿坡往下衝'},{i:'💨',t:'恆春強勁陣風'},{i:'🧅',t:'洋蔥好保存'}]},
   foehn:{name:'焚風（臺東）',group:'地方風',season:'多在 5～9 月（颱風或低氣壓經過時）',T0:28,
     field:(lo,la)=>[1.0,0.12],
     clouds:[{lon:120.55,lat:23.1,r:0.3,n:9,dark:1,rain:1,alt:20},{lon:120.75,lat:22.8,r:0.2,n:6,dark:1,rain:1,alt:22}],glow:[{kind:'glow',lon:121.1,lat:22.8,size:70,alt:3,op:0.8},{kind:'glow',lon:121.25,lat:23.2,size:50,alt:3,op:0.6}],hl:['臺東','玉山','中央山脈','高雄','花蓮'],cam:[-1.35,0.45,300,[10,0,70]],profile:[[120.15,22.95],[121.3,22.8]],
     txt:`<p><b>時間：</b>颱風或低氣壓經過臺灣北方、東方時，吹起<b>越過中央山脈的西風</b>。</p><p><b>成因：</b>空氣爬上山時會變冷，水蒸氣凝結成雲、在西側下雨（每上升 100 公尺約冷 0.5～0.6℃）；翻過山後空氣已經變乾，往下衝時<b>每下降 100 公尺約熱 1℃</b>，到山腳就變成<b>又熱又乾的風</b>。</p><p><b>影響：</b>臺東常因焚風出現 36℃ 以上的高溫、溼度很低，農作物容易乾枯，也容易發生火災。</p>`,
     chain:[{i:'🌀',t:'颱風或低氣壓帶來西風'},{i:'⛰️',t:'爬山變冷、西側下雨'},{i:'💧',t:'水氣掉光變乾'},{i:'⬇️',t:'下山變熱'},{i:'🔥',t:'臺東又熱又乾'}]},
   storm:{name:'午後雷陣雨（熱對流）',group:'熱對流與日變化',season:'夏天（約 5～9 月）',T0:30,timeline:true,
     field:(lo,la)=>{if(hour<10||hour>18)return[0.15,0.1];const r=ridge(clamp(la,22,25.2));const s=0.9*sm(hour,10,13);return toward(lo,la,r,clamp(la,22.2,25),s*(isTW(lo,la)?1:0.8));},
     clouds:[],glow:[],hl:['玉山','雪山','中央山脈','臺北盆地','臺中','高雄'],cam:[-0.5,0.65,420,[0,0,0]],
     txt:`<p><b>時間：</b>夏天晴朗的日子，通常在<b>中午過後到傍晚</b>。</p><p><b>成因：</b>早上太陽把陸地曬熱，靠近地面的空氣變熱、往上升；海上吹來的<b>海風</b>和沿著山坡往上的<b>谷風</b>，把溼空氣推到山區，上升冷卻後形成高高的<b>積雨雲</b>，下午就下起大雨、打雷，傍晚後又停了。</p><p><b>影響：</b>雨來得快又大，山區、臺北盆地常出現；要注意雷擊和溪水暴漲。拖動時間滑桿看看！</p>`,
     chain:[{i:'☀️',t:'早上陸地曬熱'},{i:'⬆️',t:'熱空氣上升、海風吹向陸地'},{i:'⛰️',t:'山區空氣被抬升'},{i:'⛈️',t:'下午積雨雲、雷陣雨'},{i:'🌇',t:'傍晚雨停'}]},
   seabreeze:{name:'海風與陸風',group:'熱對流與日變化',season:'一年四季，晴朗、風小的日子最明顯',T0:26,daynight:true,
     field:(lo,la)=>{const s=dayMode==='day'?0.8:0.5;const d=toward(lo,la,ridge(clamp(la,22,25.2)),clamp(la,22.2,25),s);const near=sm(0.9-Math.abs(lo-ridge(clamp(la,22,25.2)))*0.8,0,0.5)+0.25;return dayMode==='day'?[d[0]*near,d[1]*near]:[-d[0]*near,-d[1]*near];},
     clouds:[],glow:[],hl:['臺中','高雄','花蓮','臺東','臺灣海峽','太平洋'],cam:[-0.3,0.7,440,[0,0,0]],
     txt:`<p><b>白天：</b>陸地比海水熱得快，陸地上的熱空氣上升，海上較涼的空氣流過來補充，吹的是<b>海風</b>（從海吹向陸地）。</p><p><b>晚上：</b>陸地冷得比海水快，風向反過來，吹的是<b>陸風</b>（從陸地吹向海）。</p><p><b>影響：</b>海邊白天比較涼爽；漁民以前會利用清晨的陸風出海、下午的海風回港。按上方「白天／晚上」切換看看。</p>`,
     chain:[{i:'☀️',t:'白天陸地熱得快'},{i:'⬆️',t:'陸上熱空氣上升'},{i:'🌊',t:'海風吹向陸地'},{i:'🌙',t:'晚上陸地冷得快'},{i:'↩️',t:'陸風吹向海'}]},
   valley:{name:'山風與谷風',group:'熱對流與日變化',season:'一年四季，晴朗的日子',T0:24,daynight:true,
     field:(lo,la)=>{if(!isTW(lo,la))return[0,0];const g=gradH(lo,la);const m=Math.hypot(g[0],g[1]);if(m<0.004)return[0,0];const s=clamp(m*40,0.3,1.3)*(dayMode==='day'?1:-0.8);return[g[0]/m*s,g[1]/m*s];},
     clouds:[],glow:[],hl:['玉山','雪山','中央山脈','臺中','花蓮'],cam:[-0.25,0.55,230,[5,0,0]],
     txt:`<p><b>白天：</b>山坡被太陽曬熱，貼著山坡的空氣變熱，沿著山谷<b>往山上吹</b>，叫做<b>谷風</b>。山頂常在中午後起霧、長出雲。</p><p><b>晚上：</b>山坡冷得快，冷空氣變重，沿著山坡<b>往山下流</b>，叫做<b>山風</b>。清晨山谷裡常有霧。</p><p><b>影響：</b>爬山時最好一早出發，下午山上容易起霧、下雨。</p>`,
     chain:[{i:'☀️',t:'白天山坡曬熱'},{i:'⬆️',t:'谷風往山上吹'},{i:'☁️',t:'山頂起霧長雲'},{i:'🌙',t:'晚上山坡變冷'},{i:'⬇️',t:'山風往山下吹'}]},
   funnel:{name:'狹管效應（澎湖冬天的強風）',group:'其他地形效應',season:'約 10 月～隔年 3 月',T0:17,colorBy:'speed',
     field:(lo,la)=>{let s=1+1.3*strait(lo,la);if(isTW(lo,la)&&lo<ridge(la)-0.1&&la<24.4)s*=0.35;return NE(s);},
     clouds:[],glow:[],hl:['澎湖','臺灣海峽','新竹','中國大陸（地形示意）','中央山脈'],cam:[0.05,0.75,520,[-60,0,-10]],
     txt:`<p><b>成因：</b>就像用手捏住水管的出口，水會噴得比較快。東北季風吹進<b>臺灣海峽</b>時，兩邊被中國大陸和臺灣的山擋住，通道變窄，<b>風速變快</b>，這叫<b>狹管效應</b>。</p><p><b>影響：</b>位在海峽中間的<b>澎湖冬天風非常強</b>，被叫做「風島」；海峽的浪也很大，冬天渡船常停駛。觀察黃色的線：顏色越黃代表風越快。</p>`,
     chain:[{i:'🌬️',t:'東北季風'},{i:'🏔️',t:'兩側地形擋住'},{i:'↔️',t:'通道變窄'},{i:'💨',t:'風速變快'},{i:'🏝️',t:'澎湖冬季強風、大浪'}]},
   haze:{name:'冬季中南部空氣品質較差',group:'其他地形效應',season:'約 10 月～隔年 3 月',T0:17,
     field:(lo,la)=>{let s=1;if(isTW(lo,la)&&lo<ridge(la)-0.05&&la<24.4)s*=0.12;else if(lo>119.6&&lo<120.6&&la>22.3&&la<24.3)s*=0.35;return NE(s);},
     clouds:[{lon:121.65,lat:25.0,r:0.3,n:6,dark:1,rain:1,alt:10}],glow:[{kind:'haze',lon:120.4,lat:23.4,size:150,alt:6,op:1,flat:0.5},{kind:'haze',lon:120.35,lat:22.8,size:130,alt:6,op:1,flat:0.5},{kind:'haze',lon:120.6,lat:24.0,size:120,alt:6,op:0.9,flat:0.5},{kind:'haze',lon:120.45,lat:23.1,size:120,alt:14,op:0.8,flat:0.5}],hl:['臺中','嘉義','高雄','臺北','中央山脈'],cam:[-0.7,0.6,380,[-10,0,40]],
     txt:`<p><b>成因：</b>東北季風吹來時，中南部剛好在中央山脈的<b>背風面</b>，風變得很小；冬天大氣也比較穩定，空氣不容易上下混合。工廠、車輛排放的汙染物<b>吹不走</b>，就累積在中南部平原上空，看起來灰濛濛的（棕色區域）。</p><p><b>影響：</b>冬天中南部比較常出現空氣品質不良，要注意空氣品質指標，減少戶外劇烈運動。</p><button class="btn small ghost" data-goto="sd:aqCv">😷 到「預報與防災」看風把髒空氣帶到哪裡</button>`,
     chain:[{i:'🌬️',t:'東北季風'},{i:'⛰️',t:'中南部在背風面'},{i:'🍃',t:'風小、空氣不流動'},{i:'🏭',t:'汙染物累積'},{i:'😷',t:'空氣品質變差'}]},
   basin:{name:'臺北盆地的悶熱',group:'其他地形效應',season:'夏天',T0:31,
     field:(lo,la)=>{const b=Math.exp(-(((lo-121.52)/0.12)**2+((la-25.04)/0.09)**2));let w=SW(0.6);return[w[0]*(1-0.9*b),w[1]*(1-0.9*b)];},
     clouds:[{lon:121.55,lat:24.9,r:0.1,n:3,tall:1,alt:14,size:30}],glow:[{kind:'glow',lon:121.52,lat:25.04,size:40,alt:2,op:0.9,flat:0.5}],hl:['臺北盆地','基隆','新竹','雪山山脈'],cam:[-0.3,0.55,160,[55,0,-150]],
     txt:`<p><b>成因：</b>臺北四周被山圍住，像一個<b>碗</b>。夏天吹來的風被山擋住，盆地裡的空氣不容易流通，白天累積的熱散不出去；加上建築物和馬路多，熱氣更難散。</p><p><b>影響：</b>臺北夏天常出現 <b>36℃</b> 以上的高溫，比同樣在北部的海邊更熱；下午也容易出現熱對流造成的雷陣雨。</p>`,
     chain:[{i:'⛰️',t:'四周被山圍住'},{i:'🍃',t:'風吹不進來'},{i:'🏙️',t:'建築物多、熱氣累積'},{i:'🥵',t:'盆地特別悶熱'}]}
  };
  const GROUPS=['季風','地方風','熱對流與日變化','其他地形效應'];
  function init(h,cb,ib,pc,cc){host=h;chain=cb;info=ib;prof=pc;profCtx=pc.getContext('2d');cause=cc;causeCtx=cc.getContext('2d');decode();
    const box=$('#wtTopics');box.innerHTML=GROUPS.map(g=>`<div class="wtg"><b>${g}</b><div class="chips">${Object.entries(TOPICS).filter(([k,t])=>t.group===g).map(([k,t])=>`<button class="chip" data-t="${k}">${t.name}</button>`).join('')}</div></div>`).join('');
    $$('#wtTopics .chip').forEach(b=>b.onclick=()=>setTopic(b.dataset.t));
    $$('#wtDN .chip').forEach(b=>b.onclick=()=>{dayMode=b.dataset.v;$$('#wtDN .chip').forEach(x=>x.classList.toggle('on',x===b));updTime();});
    $('#wtHour').oninput=e=>{hour=+e.target.value;updTime();};
    $$('#wtSeason .chip').forEach(b=>b.onclick=()=>{causeSeason=b.dataset.v;$$('#wtSeason .chip').forEach(x=>x.classList.toggle('on',x===b));showCause();});
    if(typeof THREE==='undefined'){host.innerHTML='<p style="color:#fff;padding:2em">此瀏覽器無法載入 3D。</p>';return;}
    try{renderer=new THREE.WebGLRenderer({antialias:true});}catch(e){host.innerHTML='<p style="color:#fff;padding:2em">這台電腦不支援 3D 繪圖（WebGL）。</p>';return;}
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));host.prepend(renderer.domElement);labelBox=el('div',{class:'wlabels'});host.appendChild(labelBox);
    scene=new THREE.Scene();scene.background=new THREE.Color(0x9cc9ee);scene.fog=new THREE.Fog(0x9cc9ee,700,1500);
    camera=new THREE.PerspectiveCamera(40,1,1,3000);tgt=new THREE.Vector3(0,0,0);
    scene.add(new THREE.HemisphereLight(0xdfefff,0x445533,0.9));const sun=new THREE.DirectionalLight(0xffffff,1.6);sun.position.set(-300,400,200);scene.add(sun);
    texW=cloudTex(false);texD=cloudTex(true);texHaze=glowTex('120,95,60');texGlow=glowTex('255,90,40');
    buildTerrain();cloudGrp=new THREE.Group();scene.add(cloudGrp);hazeGrp=new THREE.Group();glowGrp=new THREE.Group();scene.add(hazeGrp,glowGrp);initParts();mkLabels();
    const cv=renderer.domElement;let drag=null;cv.style.touchAction='none';const pinch=addPinch(cv,k=>{dist=clamp(dist*k,90,1100);tDist=null;});
    cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,e.button===2||e.shiftKey];cv.setPointerCapture(e.pointerId);tAz=tEl=tDist=tTgt=null;});
    cv.addEventListener('pointermove',e=>{if(!drag||pinch.active)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];if(drag[2]){const r=new THREE.Vector3(Math.cos(az),0,-Math.sin(az));tgt.x-=(dx*Math.cos(az)+dy*Math.sin(az))*dist/800;tgt.z-=(-dx*Math.sin(az)+dy*Math.cos(az))*dist/800;}else{az-=dx*0.006;cel=clamp(cel+dy*0.005,0.12,1.45);}drag[0]=e.clientX;drag[1]=e.clientY;});
    cv.addEventListener('pointerup',()=>drag=null);cv.addEventListener('contextmenu',e=>e.preventDefault());
    cv.addEventListener('wheel',e=>{e.preventDefault();dist=clamp(dist*(1+e.deltaY*0.001),90,1100);tDist=null;},{passive:false});
    ok=true;resize();setTopic('ne');}
  function resize(){if(!ok)return;const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();fitCanvas(cause);fitCanvas(prof);}
  function setTopic(k){const t=TOPICS[k];topic=t;$$('#wtTopics .chip').forEach(b=>b.classList.toggle('on',b.dataset.t===k));
    info.innerHTML=`<h4>${t.name}</h4><p><span class="tag">📅 ${t.season}</span></p>${t.txt||''}`;
    $('#wtDN').style.display=t.daynight?'':'none';$('#wtTime').style.display=t.timeline?'':'none';
    host.style.display=t.cause?'none':'';cause.style.display=t.cause?'block':'none';$('#wtSeasonBox').style.display=t.cause?'':'none';$('#wtLegend').style.display=t.cause?'none':'';
    if(t.cause){showCause();$('#wtProfCard').style.display='none';return;}
    $('#wtProfCard').style.display=t.profile||k==='ne'||k==='sw'||k==='luo'?'':'none';
    if(t.chain)chain.show(t.chain,t.name);
    parts.forEach(p=>spawn(p));updTime();
    const c=t.cam;tAz=c[0];tEl=c[1];tDist=c[2];tTgt=new THREE.Vector3(...c[3]);
    $$('.wl',labelBox).forEach(d=>d.classList.toggle('hl',(t.hl||[]).includes(d.dataset.k)));$('#wtLegendTxt').textContent=t.colorBy==='speed'?'線的顏色：藍白＝風較慢，黃色＝風很快':'線的顏色：藍色＝冷空氣，白色＝溫和，紅色＝熱空氣（爬山變冷、下山變熱）';
    drawProfile();resize();}
  function updTime(){const t=topic;if(!t||t.cause)return;let cl=t.clouds||[],gl=t.glow||[];
    if(t===TOPICS.storm){const g=sm(hour,11,15),r=hour>=13.5&&hour<=17.5;cl=g>0.05?[{lon:121.0,lat:23.5,r:0.25,n:Math.round(3+g*6),dark:r,rain:r,alt:18,size:16+g*14,tall:1},{lon:121.2,lat:24.3,r:0.2,n:Math.round(2+g*5),dark:r,rain:r,alt:18,size:15+g*12,tall:1},{lon:120.9,lat:22.9,r:0.2,n:Math.round(2+g*4),dark:r,rain:r,alt:16,size:15+g*12,tall:1},{lon:121.5,lat:24.95,r:0.06,n:Math.round(1+g*3),dark:r,rain:r&&hour>14,alt:10,size:12+g*8,tall:1}]:[];
      gl=hour>=9&&hour<=15?[{kind:'glow',lon:120.5,lat:23.3,size:120,alt:2,op:0.35*sm(hour,8,12),flat:0.3}]:[];
      $('#wtHourV').textContent=`${hour} 點 ${hour<11?'：太陽曬熱陸地':hour<13.5?'：雲長高了':hour<=17.5?'：下起雷陣雨！':'：雨停了'}`;}
    if(t===TOPICS.valley)cl=dayMode==='day'?[{lon:121.0,lat:23.5,r:0.3,n:6,alt:10,size:26},{lon:121.25,lat:24.4,r:0.2,n:4,alt:10,size:24}]:[{lon:121.3,lat:24.3,r:0.3,n:5,alt:-2,size:30,op:0.6},{lon:120.9,lat:23.3,r:0.3,n:5,alt:-3,size:30,op:0.6}];
    if(t===TOPICS.seabreeze)cl=dayMode==='day'?[{lon:120.9,lat:23.6,r:0.4,n:5,alt:16,size:24}]:[];
    scene.background=new THREE.Color(t.daynight&&dayMode==='night'?0x223355:0x9cc9ee);scene.fog.color=scene.background;
    setClouds(cl);setGlow(gl);drawProfile();}
  // ---- 側面圖（沿著一條線切開地形） ----
  function drawProfile(){if(!topic||topic.cause)return;fitCanvas(prof);const c=profCtx,W=prof.width,H=prof.height;c.clearRect(0,0,W,H);c.save();c.scale(W/800,H/240);
    let line=topic.profile;const k=Object.keys(TOPICS).find(x=>TOPICS[x]===topic);
    if(k==='ne')line=[[121.95,25.25],[120.35,23.6]];if(k==='sw')line=[[120.0,22.9],[121.45,23.45]];if(k==='luo')line=[[121.1,22.35],[120.6,22.05]];
    if(!line){c.restore();return;}
    const g=c.createLinearGradient(0,0,0,240);g.addColorStop(0,'#b9dcf5');g.addColorStop(1,'#eaf6ff');c.fillStyle=g;c.fillRect(0,0,800,240);
    const N=120,pts=[];let mx=0,mi=0;for(let i=0;i<=N;i++){const t=i/N;const lo=lerp(line[0][0],line[1][0],t),la=lerp(line[0][1],line[1][1],t);const h=Math.max(0,elev(lo,la));pts.push(h);if(h>mx){mx=h;mi=i;}}
    const Y=h=>205-h/4*160,Xp=i=>20+i/N*760;
    c.fillStyle='#2a6fa8';c.fillRect(0,205,800,35);c.beginPath();c.moveTo(Xp(0),205);pts.forEach((h,i)=>c.lineTo(Xp(i),Y(h)));c.lineTo(Xp(N),205);c.closePath();const tg=c.createLinearGradient(0,40,0,205);tg.addColorStop(0,'#bdb6a8');tg.addColorStop(0.5,'#7b8a4f');tg.addColorStop(1,'#5e9a45');c.fillStyle=tg;c.fill();
    // 氣流路徑
    c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3;c.setLineDash([10,7]);c.lineDashOffset=-clockT*40;c.beginPath();pts.forEach((h,i)=>{const y=Y(h)-22;i?c.lineTo(Xp(i),y):c.moveTo(Xp(i),y);});c.stroke();c.setLineDash([]);
    const T0=topic.T0;const up=mx*6,down=mx*10;
    c.font='bold 17px sans-serif';c.fillStyle='#10324f';
    const tag=(x,y,t,col)=>{c.fillStyle='rgba(255,255,255,.88)';const w=c.measureText(t).width+14;roundRect(c,x-w/2,y-18,w,26,8);c.fill();c.fillStyle=col||'#10324f';c.fillText(t,x-w/2+7,y+1);};
    c.textAlign='left';
    if(k==='foehn'){tag(Xp(4)+40,Y(pts[4])-40,`西側山腳 約 ${T0}℃`,'#1f5fd6');tag(Xp(mi),Y(mx)-45,`山頂 約 ${Math.round(T0-up)}℃`,'#1f5fd6');tag(Xp(N-6)-40,Y(pts[N-6])-40,`臺東 約 ${Math.round(T0-up+down)}℃ 🔥`,'#d12a2a');
      c.fillStyle='rgba(80,90,110,.8)';for(let i=0;i<6;i++){c.beginPath();c.arc(Xp(mi*0.6)+i*18-40,Y(mx*0.75)-60+(i%2)*8,22,0,7);c.fill();}c.strokeStyle='#5aa9ff';c.lineWidth=2;for(let x=Xp(mi*0.6)-60;x<Xp(mi*0.6)+50;x+=10){c.beginPath();c.moveTo(x,Y(mx*0.75)-38);c.lineTo(x-4,Y(mx*0.75)-20);c.stroke();}
      c.fillStyle='#10324f';c.font='15px sans-serif';c.fillText('爬山：每升高 100 公尺約冷 0.6℃，水氣凝結下雨 → 下山：每下降 100 公尺約熱 1℃',20,22);}
    else{const lab={ne:['東北季風迎風面：雲多下雨','背風面：晴朗'],sw:['西南季風迎風面：大雨','背風面：晴朗'],luo:['東北季風','越過低矮山頭 → 往下衝 → 恆春強風']}[k];
      c.font='15px sans-serif';c.fillStyle='#10324f';const lk=Math.hypot((line[1][0]-line[0][0])*KX,(line[1][1]-line[0][1])*KY);c.fillText(`（沿著一條線把地形切開來看，高度放大約 ${Math.round(40/(760/lk))} 倍）`,20,22);
      tag(140,70,lab[0],'#1f5fd6');tag(560,70,lab[1],'#b24a00');
      if(k!=='luo'){c.fillStyle='rgba(90,100,120,.85)';for(let i=0;i<6;i++){c.beginPath();c.arc(Xp(mi)-120+i*20,Y(mx)-30+(i%2)*10,22,0,7);c.fill();}c.strokeStyle='#5aa9ff';c.lineWidth=2;for(let x=Xp(mi)-140;x<Xp(mi)-20;x+=10){c.beginPath();c.moveTo(x,Y(mx)-8);c.lineTo(x-4,Y(mx)+12);c.stroke();}}}
    // 箭頭
    c.fillStyle='#fff';const ax=Xp(N)-10,ay=Y(pts[N])-22;c.beginPath();c.moveTo(ax+14,ay);c.lineTo(ax,ay-9);c.lineTo(ax,ay+9);c.fill();
    c.fillStyle='#333';c.font='13px sans-serif';const lbl=k==='foehn'?['西','東（臺東）']:k==='ne'?['東北（基隆外海）','西南（嘉義）']:k==='sw'?['西南（外海）','東（花蓮南方）']:['東北','西南（恆春半島西側）'];c.fillText(lbl[0],8,232);c.textAlign='right';c.fillText(lbl[1],792,232);c.textAlign='left';
    c.restore();}
  // ---- 季風成因（2D 東亞示意圖） ----
  function showCause(){chain.show(causeSeason==='winter'?[{i:'❄️',t:'冬天大陸冷得快'},{i:'🅷',t:'冷空氣重，形成高氣壓'},{i:'➡️',t:'空氣從陸地流向海洋'},{i:'🌬️',t:'臺灣吹東北季風'}]:[{i:'☀️',t:'夏天大陸熱得快'},{i:'🅻',t:'熱空氣上升，形成低氣壓'},{i:'⬅️',t:'空氣從海洋流向陸地'},{i:'🌬️',t:'臺灣吹西南季風'}],'季風是怎麼來的？');
    info.innerHTML=`<h4>季風是怎麼來的？</h4><p>陸地和海水被太陽曬時，<b>陸地熱得快、也冷得快</b>，海水溫度變化比較慢（就像沙灘中午燙腳，海水卻還涼涼的）。</p><p><b>冬天</b>：大陸比海洋冷，冷空氣又重又密，形成<b>高氣壓</b>，空氣從大陸往海洋吹 → 臺灣吹<b>東北季風</b>。</p><p><b>夏天</b>：大陸比海洋熱，熱空氣上升形成<b>低氣壓</b>，海上的空氣吹向大陸 → 臺灣吹<b>西南季風</b>。</p><p>像這樣<b>隨季節改變方向的風</b>，就叫做<b>季風</b>。</p>`;}
  function drawCause(dt){causeT+=dt;fitCanvas(cause);const c=causeCtx,W=cause.width,H=cause.height;const s=W/800;c.save();c.scale(s,H/560);c.clearRect(0,0,800,560);
    const win=causeSeason==='winter';const x0=90,x1=150,y0=5,y1=50;const px=lo=>(lo-x0)/(x1-x0)*800,py=la=>(y1-la)/(y1-y0)*560;
    c.fillStyle=win?'#f2a65a':'#6fb3e8';c.fillRect(0,0,800,560); // 海
    c.beginPath();for(const r of EA_RINGS){r.forEach(([x,y],i)=>i?c.lineTo(px(x),py(y)):c.moveTo(px(x),py(y)));c.closePath();}
    c.fillStyle=win?'#4d7fd6':'#e0452b';c.fill('evenodd');c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1;c.stroke();
    c.fillStyle='rgba(255,255,255,.85)';c.font='bold 22px sans-serif';c.textAlign='center';
    c.fillText(win?'大陸很冷 ❄️':'大陸很熱 🔥',px(104),py(33));c.fillText(win?'海洋比較暖':'海洋比較涼',px(140),py(18));
    c.font='bold 64px sans-serif';c.fillStyle=win?'#fff':'#fff';
    c.fillText(win?'H':'L',px(108),py(44)+22);c.fillText(win?'L':'H',px(146),py(42)+22);
    c.font='16px sans-serif';c.fillText(win?'高氣壓（冷空氣重）':'低氣壓（熱空氣上升）',px(108),py(44)+48);c.fillText(win?'低氣壓':'高氣壓',px(146),py(42)+48);
    // 風的箭頭（流動）
    const flow=win?[[125,36],[121.3,24.6]]:[[114,14],[120.6,23]];
    for(let k=0;k<7;k++){const off=(k-3)*2.2;const a=[flow[0][0]+(win?off:off*0.5),flow[0][1]+(win?-off*0.3:off)],b=[flow[1][0]+(win?off:off*0.5),flow[1][1]+(win?-off*0.3:off)];
      const t=((causeT*0.35+k*0.13)%1);const p=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)],q=[lerp(a[0],b[0],Math.max(0,t-0.12)),lerp(a[1],b[1],Math.max(0,t-0.12))];
      c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=5;c.beginPath();c.moveTo(px(q[0]),py(q[1]));c.lineTo(px(p[0]),py(p[1]));c.stroke();
      const ang=Math.atan2(py(p[1])-py(q[1]),px(p[0])-px(q[0]));c.fillStyle='#fff';c.beginPath();c.moveTo(px(p[0])+Math.cos(ang)*12,py(p[1])+Math.sin(ang)*12);c.lineTo(px(p[0])+Math.cos(ang+2.5)*10,py(p[1])+Math.sin(ang+2.5)*10);c.lineTo(px(p[0])+Math.cos(ang-2.5)*10,py(p[1])+Math.sin(ang-2.5)*10);c.fill();}
    const tx=px(121),ty=py(23.7);c.fillStyle='#ffe14d';c.beginPath();c.arc(tx,ty,9,0,7);c.fill();c.fillStyle='#111';c.font='bold 18px sans-serif';c.fillText('臺灣',tx+34,ty+6);
    c.fillStyle='rgba(0,0,0,.55)';roundRect(c,16,506,768,40,10);c.fill();c.fillStyle='#fff';c.font='bold 18px sans-serif';c.fillText(win?'冬天：空氣從冷的大陸（高氣壓）吹向較暖的海洋 → 臺灣吹東北季風':'夏天：空氣從涼的海洋（高氣壓）吹向炎熱的大陸 → 臺灣吹西南季風',400,532);
    c.restore();}
  function frame(t,dt){clockT+=dt;if(!ok)return;if(topic&&topic.cause){drawCause(dt);return;}
    if(!OnScreen(host))return; // 子分頁沒顯示或捲到畫面外時，不模擬粒子也不渲染 3D
    const k=1-Math.exp(-dt*2.5);if(tAz!=null){az+=(tAz-az)*k;cel+=(tEl-cel)*k;dist+=(tDist-dist)*k;tgt.lerp(tTgt,k);if(Math.abs(tAz-az)<0.002&&Math.abs(tDist-dist)<0.5)tAz=tEl=tDist=tTgt=null;}
    camera.position.set(tgt.x+dist*Math.cos(cel)*Math.sin(az),tgt.y+dist*Math.sin(cel),tgt.z+dist*Math.cos(cel)*Math.cos(az));camera.lookAt(tgt);
    stepParts(Math.min(dt,0.05));stepRain(Math.min(dt,0.05));renderer.render(scene,camera);
    const w=host.clientWidth,h=host.clientHeight;const placed=[]; // 地名互相重疊時，先顯示重點地名，其餘的先藏起來
    $$('.wl',labelBox).sort((a,b)=>b.classList.contains('hl')-a.classList.contains('hl')).forEach(d=>{const[lo,la]=PLACES[d.dataset.k];const v=new THREE.Vector3(X(lo),Math.max(0,elev(lo,la))*VE+4,Z(la)).project(camera);
      const x=(v.x+1)/2*w,y=(1-v.y)/2*h;let vis=v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05;const lw=d._w||60,lh=d._h||20;
      if(vis&&placed.some(p=>Math.abs(p[0]-x)<(p[2]+lw)/2+2&&Math.abs(p[1]-y)<(p[3]+lh)/2+1))vis=false;if(vis)placed.push([x,y,lw,lh]);
      d.style.display=vis?'block':'none';if(vis&&!d._w){d._w=d.offsetWidth;d._h=d.offsetHeight;}d.style.left=x+'px';d.style.top=y+'px';});
    if(topic.profile||['ne','sw','luo'].includes(Object.keys(TOPICS).find(x=>TOPICS[x]===topic)))drawProfile();}
  return {init,frame,resize,setTopic,TOPICS,elev,get scene(){return scene},get camera(){return camera}};
})();
