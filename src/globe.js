/* ===== 單元 0：3D 擬真地球 ===== */
const Globe=(()=>{
  let renderer,scene,camera,earth,clouds,atmo,group,sun,texCv,texCtx,baseCv,cloudTex,earthTex,ok=false;
  let rotY=0,rotX=0.35,tRotY=null,tRotX=null,dist=3.2,tDist=3.2,spin=true,showClouds=true,season=0,marker,labelEl;
  // dirty：畫面需要重畫；texDirty：地球貼圖要依二氧化碳重畫；poke：最後一次拖曳、縮放的時間；tmpCv：畫海冰用的暫存畫布（重複使用）
  let dirty=true,texDirty=false,poke=0,lastR=0,tmpCv=null;
  const W_RINGS=decodeRings(GEO_WORLD,10);
  function lonlat2v(lon,lat,r=1){const phi=(lon+180)/180*Math.PI,la=lat*Math.PI/180;return new THREE.Vector3(-Math.cos(phi)*Math.cos(la)*r,Math.sin(la)*r,Math.sin(phi)*Math.cos(la)*r);}
  function buildBase(){
    const W=2048,H=1024;baseCv=document.createElement('canvas');baseCv.width=W;baseCv.height=H;const c=baseCv.getContext('2d');
    const X=lon=>(lon+180)/360*W,Y=lat=>(90-lat)/180*H;
    // 海洋：赤道較淺、高緯較深
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b2a4a');g.addColorStop(.3,'#0f3d6b');g.addColorStop(.5,'#13598f');g.addColorStop(.7,'#0f3d6b');g.addColorStop(1,'#0b2a4a');c.fillStyle=g;c.fillRect(0,0,W,H);
    // 陸地遮罩
    const m=document.createElement('canvas');m.width=W;m.height=H;const mc=m.getContext('2d');
    mc.beginPath();for(const r of W_RINGS){let px=null;r.forEach(([x,y],i)=>{const X1=X(x),Y1=Y(y);if(i===0||Math.abs(X1-px)>W/2)mc.moveTo(X1,Y1);else mc.lineTo(X1,Y1);px=X1;});mc.closePath();}
    mc.fillStyle='#fff';mc.fill('evenodd');
    // 陸地顏色：依緯度分帶
    const l=document.createElement('canvas');l.width=W;l.height=H;const lc=l.getContext('2d');
    const lg=lc.createLinearGradient(0,0,0,H);
    [[90,'#eef3f6'],[72,'#dfe6e3'],[66,'#7d8a6a'],[55,'#4e6b3a'],[40,'#5f7a3c'],[30,'#a39163'],[20,'#c9a86a'],[12,'#6f8f3e'],[0,'#2f6b2a'],[-12,'#4f7a35'],[-22,'#b99a62'],[-32,'#8a8a55'],[-45,'#5d7a45'],[-58,'#8a9280'],[-64,'#eef3f6'],[-90,'#f4f7fa']].forEach(([la,col])=>lg.addColorStop((90-la)/180,col));
    lc.fillStyle=lg;lc.fillRect(0,0,W,H);
    // 沙漠、高原
    const blob=(lon,lat,rx,ry,col)=>{lc.fillStyle=col;lc.beginPath();lc.ellipse(X(lon),Y(lat),rx/360*W,ry/180*H,0,0,7);lc.fill();};
    lc.filter='blur(18px)';
    blob(12,23,28,9,'#d7b77a');blob(45,23,12,8,'#d2ae72');blob(134,-25,15,8,'#c79a5e');blob(105,42,15,5,'#b8a476');blob(85,33,12,4,'#9a8f7a');blob(-112,33,7,6,'#b99a6a');blob(-69,-25,3,10,'#b39870');blob(20,-24,7,5,'#b89868');
    blob(-60,-5,18,10,'#2a6425');blob(20,0,12,7,'#2a6425');blob(115,0,12,6,'#2d6a2a');
    blob(-42,72,14,10,'#eef3f6');blob(-42,78,20,8,'#f4f7fa');
    lc.filter='none';
    // 細節雜訊
    const id=lc.getImageData(0,0,W,H),D=id.data;
    for(let y=0;y<H;y+=1)for(let x=0;x<W;x+=1){const k=(y*W+x)*4;const n=Noise.fbm(x/90,y/90,4)*38;D[k]=clamp(D[k]+n,0,255);D[k+1]=clamp(D[k+1]+n,0,255);D[k+2]=clamp(D[k+2]+n*0.7,0,255);}
    lc.putImageData(id,0,0);
    lc.globalCompositeOperation='destination-in';lc.drawImage(m,0,0);
    c.drawImage(l,0,0);
    baseCv._mask=m;
  }
  function paintNow(){paintInto(texCtx,G.dT);if(earthTex)earthTex.needsUpdate=true;texDirty=false;dirty=true;}
  // 二氧化碳滑桿每動一下只做記號，等地球真的要畫的那一格才重畫一次貼圖
  function paintEarth(){texDirty=true;}
  function paintInto(c,dT){ // 依暖化幅度畫海冰（dT：相對今日）
    const W=2048,H=1024;c.drawImage(baseCv,0,0);
    const iceLat=clamp(72+dT*2.5,68,88); // 北極海冰邊界（示意）
    const Y=lat=>(90-lat)/180*H;
    const gi=c.createLinearGradient(0,0,0,Y(iceLat-3));gi.addColorStop(0,'rgba(240,248,255,.97)');gi.addColorStop(.85,'rgba(230,242,250,.9)');gi.addColorStop(1,'rgba(230,242,250,0)');
    c.save();c.globalCompositeOperation='source-over';
    // 只畫在海上：用遮罩反向
    if(!tmpCv){tmpCv=document.createElement('canvas');tmpCv.width=W;tmpCv.height=H;}const tmp=tmpCv,tc=tmp.getContext('2d');tc.globalCompositeOperation='source-over';tc.clearRect(0,0,W,H);tc.fillStyle=gi;
    for(let x=0;x<W;x+=8){const wob=Noise.fbm(x/120,3.3,3)*3;tc.fillRect(x,0,8,Y(iceLat-3+wob));}
    tc.globalCompositeOperation='destination-out';tc.drawImage(baseCv._mask,0,0);
    c.drawImage(tmp,0,0);
    // 南極周圍海冰
    const sLat=clamp(-62-dT*1.5,-70,-58);const gs=c.createLinearGradient(0,Y(sLat+2),0,H);gs.addColorStop(0,'rgba(235,245,252,0)');gs.addColorStop(.25,'rgba(235,245,252,.85)');gs.addColorStop(1,'rgba(240,248,255,1)');c.fillStyle=gs;c.fillRect(0,Y(sLat+2),W,H);
    // 格陵蘭冰層隨暖化縮小（示意）
    c.restore();
  }
  function buildClouds(){const W=1024,H=512;const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');const id=c.createImageData(W,H),D=id.data;
    for(let y=0;y<H;y++){const lat=90-y/H*180;const band=0.25+0.55*Math.exp(-(((lat-6)/8)**2))+0.45*Math.exp(-(((Math.abs(lat)-52)/12)**2))-0.25*Math.exp(-(((Math.abs(lat)-25)/7)**2));
      for(let x=0;x<W;x++){const u=x/W*2*Math.PI;const nx=Math.cos(u)*3,nz=Math.sin(u)*3;
        let n=Noise.fbm(nx+ y/60,nz+y/45,5)+0.5*Noise.fbm(nx*2.2+7,y/25+nz,3);
        const v=clamp((n*1.3+band-0.45)*1.8,0,1);const k=(y*W+x)*4;D[k]=D[k+1]=D[k+2]=255;D[k+3]=v*235;}}
    c.putImageData(id,0,0);return cv;}
  function flatMap(host){
    const project=([lon,lat])=>[(lon-105)*11,(42-lat)*11];
    const coast=EA_RINGS.map(r=>r.map((pt,i)=>(i?'L':'M')+project(pt).map(n=>n.toFixed(1)).join(' ')).join('')+'Z').join('');
    const [x,y]=project([121,23.7]);
    host.innerHTML=`<div style="position:relative;margin:auto;max-width:530px;padding:12px;color:#fff">
      <p>東亞平面地圖：在亞洲大陸和太平洋之間找臺灣。</p>
      <div style="position:relative;line-height:0">
        <svg role="img" aria-label="東亞地圖：臺灣在亞洲大陸和太平洋之間" viewBox="0 0 440 352" style="width:100%;background:#ddebff;border-radius:8px">
          <path d="${coast}" fill="#b8dba6" stroke="#4c6d4d" stroke-width="0.7"/>
          <text x="30" y="85" fill="#243b2a" font-size="16">亞洲大陸</text>
          <text x="278" y="245" fill="#18427a" font-size="16">太平洋</text>
        </svg>
        <button type="button" id="gTaiwan2D" aria-label="找臺灣" style="position:absolute;left:${x/4.4}%;top:${y/3.52}%;transform:translate(-50%,-50%);background:transparent;border:0;min-width:44px;min-height:44px;font-size:22px;cursor:pointer">📍</button>
      </div>
      <p role="status" id="gTaiwanLabel">點一下地圖上的紅色標記。</p>
    </div>`;
    $('#gTaiwan2D').onclick=()=>{$('#gTaiwanLabel').textContent='找到了！臺灣在亞洲大陸的東南方、太平洋的西側。';};
    for(const id of ['gReset','gSpin','gCloud'])$('#'+id).disabled=true;
    $('#gFly').textContent='🔍 在平面地圖找臺灣';
  }
  function init(host){
    if(typeof THREE==='undefined'){flatMap(host);return;}
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch(e){flatMap(host);return;}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));host.appendChild(renderer.domElement);
    scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(40,1,0.1,100);camera.position.set(0,0,dist);
    // 星空
    const sg=new THREE.BufferGeometry();const sp=[];for(let i=0;i<1500;i++){const v=new THREE.Vector3().randomDirection().multiplyScalar(40+Math.random()*10);sp.push(v.x,v.y,v.z);}sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:0.08,sizeAttenuation:true,transparent:true,opacity:.8})));
    group=new THREE.Group();scene.add(group);
    buildBase();texCv=document.createElement('canvas');texCv.width=2048;texCv.height=1024;texCtx=texCv.getContext('2d');
    earthTex=new THREE.CanvasTexture(texCv);earthTex.colorSpace=THREE.SRGBColorSpace;earthTex.anisotropy=4;paintNow();
    earth=new THREE.Mesh(new THREE.SphereGeometry(1,96,64),new THREE.MeshPhongMaterial({map:earthTex,shininess:18,specular:new THREE.Color(0x335577)}));group.add(earth);
    cloudTex=new THREE.CanvasTexture(buildClouds());
    clouds=new THREE.Mesh(new THREE.SphereGeometry(1.012,96,64),new THREE.MeshLambertMaterial({map:cloudTex,transparent:true,depthWrite:false}));group.add(clouds);
    // 大氣層光暈
    atmo=new THREE.Mesh(new THREE.SphereGeometry(1.08,64,48),new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:'varying vec3 vN;varying vec3 vP;void main(){vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader:'varying vec3 vN;varying vec3 vP;void main(){float i=clamp(pow(1.0-abs(dot(vN,normalize(-vP))),2.5),0.,1.);gl_FragColor=vec4(0.35,0.65,1.0,1.0)*i*1.3;}'}));
    scene.add(atmo);
    scene.add(new THREE.AmbientLight(0x334455,0.9));sun=new THREE.DirectionalLight(0xffffff,2.6);scene.add(sun);
    // 臺灣標記
    marker=new THREE.Mesh(new THREE.SphereGeometry(0.007,12,8),new THREE.MeshBasicMaterial({color:0xff3b30}));marker.position.copy(lonlat2v(121,23.7,1.005));group.add(marker);
    labelEl=el('div',{class:'globe-label'},'臺灣');host.appendChild(labelEl);
    // 拖曳旋轉
    let drag=null;const cvs=renderer.domElement;
    const pinch=addPinch(cvs,k=>{tDist=clamp(tDist*k,1.5,5);poke=performance.now();});
    cvs.addEventListener('pointerdown',e=>{poke=performance.now();drag=[e.clientX,e.clientY];cvs.setPointerCapture(e.pointerId);tRotY=tRotX=null;});
    cvs.addEventListener('pointermove',e=>{if(!drag||pinch.active)return;poke=performance.now();rotY+=(e.clientX-drag[0])*0.006;rotX=clamp(rotX+(e.clientY-drag[1])*0.006,-1.3,1.3);drag=[e.clientX,e.clientY];});
    cvs.addEventListener('pointerup',()=>drag=null);
    cvs.addEventListener('wheel',e=>{e.preventDefault();poke=performance.now();tDist=clamp(tDist+e.deltaY*0.002,1.5,5);},{passive:false});
    G.on(paintEarth);
    ok=true;resize();
  }
  function resize(){if(!ok)return;const h=renderer.domElement.parentElement;const w=h.clientWidth,hh=h.clientHeight;renderer.setSize(w,hh);camera.aspect=w/hh;camera.updateProjectionMatrix();dirty=true;}
  function flyTo(lon,lat,d=1.9){const v=lonlat2v(lon,lat);let ty=Math.atan2(-v.x,v.z);while(ty-rotY>Math.PI)ty-=2*Math.PI;while(ty-rotY<-Math.PI)ty+=2*Math.PI;tRotY=ty;tRotX=lat*Math.PI/180;tDist=d;spin=false;$('#gSpin').checked=false;}
  let last=0;
  function frame(t){if(!ok)return;const dt=Math.min(0.05,(t-last)/1000||0);last=t;
    if(!OnScreen(renderer.domElement))return;
    if(texDirty)paintNow();
    // 沒有轉動、縮放、拖曳也沒有設定改變時不必每格重畫；只剩雲慢慢飄時，每 0.2 秒畫一次就夠
    const moving=dirty||spin||tRotY!=null||Math.abs(tDist-dist)>1e-4||t-poke<400;
    if(!moving&&!(showClouds&&t-lastR>200))return;dirty=false;lastR=t;
    const kk=1-Math.exp(-dt*3.5);if(tRotY!=null){rotY+=(tRotY-rotY)*kk;rotX+=(tRotX-rotX)*kk;if(Math.abs(tRotY-rotY)<1e-3)tRotY=tRotX=null;}
    else if(spin)rotY+=dt*0.12;
    dist+=(tDist-dist)*kk;camera.position.z=dist;
    group.rotation.set(rotX,rotY,0,'XYZ');
    clouds.visible=showClouds;clouds.rotation.y=t*0.000012; // 依時間算位置，少畫幾格也不會停住
    // 太陽方向：季節改變直射緯度
    const dec=season*23.4*Math.PI/180;sun.position.set(Math.cos(dec)*3*Math.sin(-0.9),Math.sin(dec)*3,Math.cos(dec)*3*Math.cos(-0.9));
    const sd=sun.position.clone().applyEuler(new THREE.Euler(rotX,0,0));sun.position.copy(sd);
    renderer.render(scene,camera);
    // 標籤位置
    const wp=marker.getWorldPosition(new THREE.Vector3());const facing=wp.clone().normalize().dot(camera.position.clone().sub(wp).normalize())>0.1;
    const sp=wp.project(camera);const hEl=renderer.domElement;labelEl.style.left=((sp.x+1)/2*hEl.clientWidth)+'px';labelEl.style.top=((1-sp.y)/2*hEl.clientHeight)+'px';labelEl.style.display=facing?'block':'none';
  }
  return {init,frame,resize,flyTo,set spin(v){spin=v;dirty=true},set clouds(v){showClouds=v;dirty=true},set season(v){season=v;dirty=true},reset(){tRotY=0;tRotX=0.35;tDist=3.2;},
    paintTexture(c){if(!baseCv)buildBase();paintInto(c,0);}}; // 給「全球氣候事件」頁的地球共用貼圖
})();
