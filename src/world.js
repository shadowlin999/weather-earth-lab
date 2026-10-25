/* ===== 延伸單元：全球近年氣候事件（世界地圖、前後對比、聖嬰實驗室） ===== */
const EV_TYPES={heat:{n:'熱浪高溫',i:'🔥',c:'#e53935'},rain:{n:'暴雨洪水',i:'🌧️',c:'#1e6fd9'},dry:{n:'乾旱野火',i:'🏜️',c:'#e67700'},
  ice:{n:'冰雪融化',i:'🧊',c:'#0097a7'},storm:{n:'強烈風暴',i:'🌀',c:'#8e24aa'},ocean:{n:'海洋變暖',i:'🌊',c:'#00897b'}};
// 事件資料：數字依各國氣象單位、WMO、NOAA、NASA、Copernicus 公布值整理（見老師頁資料來源）
const EV_LIST=[
 {id:'canada',y:2023,m:6,when:'2023 年 5～10 月',place:'加拿大',lon:-105,lat:57,k:'dry',i:'🔥',t:'加拿大史上最大的野火季',
  big:'燒掉約 1,800 萬公頃森林',cmp:'大約是 <b>5 個臺灣</b> 那麼大的面積',
  what:'從春天一路燒到秋天，同時有上千個火場。濃煙飄到幾千公里外的美國紐約，2023 年 6 月 7 日紐約的天空整片變成橘色。',
  why:'春天雪太早融化，天氣又熱又乾，森林變得像一堆乾柴，一道閃電就能點燃。氣溫越高，容易起火的季節就越長。',
  tw:'煙和空氣汙染不分國界。每年春天，中南半島燒稻草、森林的煙也會被西風吹到臺灣上空。',ba:'smoke'},
 {id:'amazon',y:2023,m:10,when:'2023 年 10 月（2024 年又更低）',place:'巴西・亞馬遜',lon:-60,lat:-3.1,k:'dry',i:'🏞️',t:'亞馬遜河乾到看見河底',
  big:'內格羅河水位 12.70 公尺',cmp:'1902 年有紀錄以來最低；2024 年又降到 <b>12.11 公尺</b>，再創新低',
  what:'世界上水量最大的河流，船卻卡在沙洲上，很多村莊送不進食物和飲用水。有一座湖的水溫接近 40℃，上百隻亞馬遜河豚死亡。',
  why:'2023 年的<b>聖嬰現象</b>讓亞馬遜少下雨，全球暖化又讓天氣更熱、水分蒸發更快。',
  tw:'很像臺灣 2021 年的百年大旱：雨太少，河流和水庫就乾了。',ba:'amazon',enso:1,go:['s5','看臺灣的百年大旱']},
 {id:'zambia',y:2024,m:2,when:'2024 年 1～3 月',place:'尚比亞、辛巴威（南部非洲）',lon:27,lat:-16.5,k:'dry',i:'🌽',t:'南部非洲大旱',
  big:'雨季幾乎不下雨',cmp:'卡里巴水庫水位太低，水力發電廠幾乎停擺，有些地方<b>一天停電超過 20 小時</b>',
  what:'本來應該下雨的季節卻很少下雨，田裡的玉米枯死，好幾個國家宣布進入災難狀態，上千萬人糧食不夠。',
  why:'<b>聖嬰現象</b>常讓南部非洲在雨季變乾，氣溫升高又讓土壤乾得更快。',
  tw:'臺灣 2021 年大旱時也要限水。水庫不只供應喝的水，也供應農田灌溉和工廠用水。',enso:1},
 {id:'dubai',y:2024,m:4,when:'2024 年 4 月 16 日',place:'阿拉伯聯合大公國・杜拜',lon:55.3,lat:25.2,k:'rain',i:'🌧️',t:'沙漠城市杜拜淹大水',
  big:'一天下了約 160 毫米',cmp:'杜拜平常<b>一整年</b>只下約 100 毫米，等於一天下了一年半的雨；附近有地方超過 250 毫米，是 1949 年有紀錄以來最多',
  what:'機場跑道變成河，汽車泡在水裡，學校停課、航班取消。',
  why:'一個移動很慢的低氣壓帶來大量水氣。空氣越暖，能裝的水蒸氣越多，下起雨來就越猛烈。',
  tw:'160 毫米在臺灣只是「大雨」等級，還不到豪雨。杜拜的排水系統是為了很少下雨而設計的，所以淹得特別嚴重。',go:['s5','用雨量等級計比一比']},
 {id:'mecca',y:2024,m:6,when:'2024 年 6 月 17 日',place:'沙烏地阿拉伯・麥加',lon:39.8,lat:21.4,k:'heat',i:'🌡️',t:'麥加熱到 51.8℃',
  big:'51.8℃',cmp:'比臺北有紀錄以來最熱的 39.7℃（2020 年）還高 <b>12℃</b>',
  what:'上百萬人到麥加朝聖時遇上熱浪，在大太陽下走路、排隊，很多人中暑。',
  why:'沙漠本來就很熱，全球暖化讓熱浪更熱、更常發生，持續的時間也更久。',
  tw:'臺灣的夏天也越來越熱。天氣很熱時要多喝水、避開中午的大太陽、注意中暑。'},
 {id:'reef',y:2024,m:4,when:'2023～2025 年',place:'澳洲・大堡礁（全世界）',lon:147,lat:-18,k:'ocean',i:'🪸',t:'全世界的珊瑚大白化',
  big:'約 84% 的珊瑚礁受到影響',cmp:'有紀錄以來<b>規模最大</b>的一次全球珊瑚白化（第 4 次）',
  what:'五顏六色的珊瑚變成白色，像生病了一樣。海水如果一直太熱，珊瑚會死掉，住在珊瑚礁的魚也會失去家。',
  why:'珊瑚身體裡住著幫它製造養分、也讓它有顏色的藻類。海水太熱時藻類會離開，珊瑚就變白、變虛弱。',
  tw:'臺灣墾丁、綠島的珊瑚也發生過白化。海洋變暖不只影響颱風，也影響海裡的生物。',ba:'coral'},
 {id:'sahara',y:2024,m:9,when:'2024 年 9 月',place:'摩洛哥・撒哈拉沙漠',lon:-6.3,lat:29.9,k:'rain',i:'🏜️',t:'撒哈拉沙漠出現湖泊',
  big:'兩天下了超過 100 毫米',cmp:'比當地平常<b>一整年</b>的雨還多；伊里基湖乾了大約 50 年，第一次重新裝滿水',
  what:'衛星照片裡，黃色的沙漠中間出現了藍色的湖和一個個水塘。',
  why:'一個很少見的溫帶氣旋把水氣帶進沙漠。科學家說，地上的水蒸發後可能讓之後幾個月出現更多雲和雨。',
  tw:'降雨越來越不平均：本來很乾的地方突然下大雨，本來雨多的地方反而缺水。',ba:'sahara'},
 {id:'valencia',y:2024,m:10,when:'2024 年 10 月 29 日',place:'西班牙・瓦倫西亞',lon:-0.6,lat:39.4,k:'rain',i:'🌊',t:'西班牙瓦倫西亞大洪水',
  big:'8 小時下了 491 毫米',cmp:'差不多是當地<b>一整年</b>的雨，在臺灣已經接近「超大豪雨」（500 毫米）',
  what:'大水沖進城鎮，路上的汽車被沖走、疊在一起，是西班牙幾十年來最嚴重的洪水。',
  why:'高空有一團冷空氣停著不走，底下的地中海海水又特別溫暖、提供大量水氣。上冷下暖，雲就長得又高又猛。',
  tw:'臺灣的午後雷陣雨也是暖空氣往上衝形成的。海水和空氣越熱，雨下起來越兇。'},
 {id:'la',y:2025,m:1,when:'2025 年 1 月',place:'美國・洛杉磯',lon:-118.4,lat:34.1,k:'dry',i:'🔥',t:'洛杉磯大火',
  big:'超過 1 萬 6 千棟建築被燒毀',cmp:'強風時速超過 100 公里，把火星吹到很遠的地方',
  what:'大火從山區一路燒進城市的住宅區，很多人緊急撤離。',
  why:'前兩年雨多，草長得很茂盛；後來半年多幾乎沒下雨，草全乾了。這時又吹起從山上往下衝的「聖塔安娜風」，又乾又強。',
  tw:'從山上往下吹的風會變熱、變乾，很像臺灣的<b>焚風</b>和<b>落山風</b>！',go:['sw','去「臺灣的風」看焚風']},
 {id:'arctic',y:2025,m:3,when:'2025 年 3 月',place:'北極海',lon:-30,lat:84,k:'ice',i:'🧊',t:'北極海冰：冬天最多的時候也創新低',
  big:'約 1,433 萬平方公里',cmp:'比 1981～2010 年的平均少了約 130 萬平方公里，大約是 <b>36 個臺灣</b>',
  what:'北極的海冰每年 3 月最多、9 月最少。2025 年連最多的時候都是 1979 年衛星觀測以來最少。北極熊需要海冰當作打獵的平台。',
  why:'北極暖化的速度大約是全球平均的 3～4 倍。白色的冰會把陽光反射回去；冰變少，深色的海水吸收更多陽光，又更暖。',
  tw:'冰融化會讓海平面上升，臺灣是島嶼，沿海低窪的地方要特別注意。',go:['s0','去地球頁看北極海冰']},
 {id:'blatten',y:2025,m:5,when:'2025 年 5 月 28 日',place:'瑞士・布拉滕村',lon:7.82,lat:46.42,k:'ice',i:'🏔️',t:'冰河崩塌，埋住整個村莊',
  big:'村子大約九成被埋',cmp:'幾分鐘內，冰、泥和石頭衝下山，還把河流堵成一座湖',
  what:'村子上方的冰河突然崩塌，冰和岩石衝進山谷。好消息是：科學家<b>提早 9 天</b>發現山在移動，先讓 300 位村民撤離。',
  why:'暖化讓高山上原本一直結凍的地層（永凍土）融化，岩石鬆動、掉到冰河上，冰河撐不住就崩下來。',
  tw:'臺灣沒有冰河，但颱風、豪雨時山區也會有土石流和堰塞湖（例如 2025 年花蓮馬太鞍溪）。監測和提早撤離能救命！',ba:'glacier'},
 {id:'japan',y:2025,m:8,when:'2025 年 8 月 5 日',place:'日本・群馬縣伊勢崎',lon:139.2,lat:36.3,k:'heat',i:'🌡️',t:'日本 41.8℃，打破全國紀錄',
  big:'41.8℃',cmp:'日本有紀錄以來的最高溫；2025 年夏天也是日本有紀錄以來最熱的夏天',
  what:'很多城市超過 40℃，很多人因為中暑被送到醫院。',
  why:'太平洋高氣壓特別強，一直罩在日本上空，空氣往下沉、天氣晴朗又悶熱；全球暖化讓氣溫的「起點」越來越高。',
  tw:'臺灣的夏天也受太平洋高氣壓（暖氣團）影響，晴朗又炎熱。',go:['s3','去「氣團與鋒面」看太平洋暖氣團']},
 {id:'melissa',y:2025,m:10,when:'2025 年 10 月 28 日',place:'牙買加（加勒比海）',lon:-77.6,lat:18.1,k:'storm',i:'🌀',t:'五級颶風梅莉莎',
  big:'風速每秒約 82 公尺',cmp:'臺灣「強烈颱風」的門檻是每秒 51 公尺，梅莉莎大約是它的 <b>1.6 倍</b>；是牙買加有紀錄以來最強的',
  what:'颶風就是大西洋的颱風。梅莉莎在海上一天多就從比較弱變成最強的五級，登陸時掀掉屋頂，造成嚴重淹水和停電。',
  why:'加勒比海的海水比平常熱很多，像一個超大的能量補給站，讓颶風「快速增強」。',
  tw:'和颱風頁的「颱風實驗室」一樣：海水越熱，颱風越容易變強！',go:['s4','去颱風實驗室試試']},
 {id:'europe',y:2026,m:6,when:'2026 年 5～8 月',place:'西歐（英國、法國等）',lon:0,lat:49,k:'heat',i:'🥵',t:'西歐有紀錄以來最熱的夏天',
  big:'英國 5 月就熱到 35.1℃',cmp:'舊的 5 月紀錄是 32.8℃（1922 年），一下子高了 <b>2℃ 多</b>',
  what:'從 5 月開始一波又一波熱浪，萊茵河、多瑙河的水位很低，船很難通行，也發生多起野火。2026 年 8 月和 2023 年 7 月並列<b>全球有紀錄以來最熱的月份</b>。',
  why:'高氣壓停在上空不走，像一個蓋子把熱空氣悶住（「熱穹頂」），陽光一直曬，再加上全球暖化。',
  tw:'熱浪不只讓人不舒服，也會讓河流和水庫變乾，影響用水和用電。'},
 {id:'enso',y:2026,m:9,when:'2026 年 9 月（還在增強）',place:'赤道太平洋',lon:-140,lat:0,k:'ocean',i:'🌊',t:'有紀錄以來最強的聖嬰現象',
  big:'海水比平常高 3.11℃',cmp:'2026 年 9 月打破 2015 年的紀錄（3.08℃），科學家預估冬天可能更強',
  what:'赤道太平洋中部和東部的海水變得特別熱。聖嬰會改變全世界的風和雨：有的地方大旱、有的地方淹水。',
  why:'平常「信風」把溫暖的海水往西吹到印尼附近；信風變弱時，溫暖的海水往東流回來，就是聖嬰現象。',
  tw:'聖嬰年的冬天和春天，臺灣常常比較暖、春雨比較多；颱風生成的位置也常偏東南。往下到「聖嬰實驗室」自己試試！',enso:1}
];
EV_LIST.sort((a,b)=>a.y-b.y||a.m-b.m);

/* ---- A：世界氣候地圖（3D 地球＋圖釘） ---- */
const WorldGlobe=(()=>{
  let renderer,scene,camera,group,host,pinBox,twLabel,ok=false,pins=[],onPick=null;
  let rotY=-1.2,rotX=0.3,tRotY=null,tRotX=null,dist=3.4,tDist=3.4,spin=true,last=0;
  const v3=(lon,lat,r=1)=>{const phi=(lon+180)/180*Math.PI,la=lat*Math.PI/180;return new THREE.Vector3(-Math.cos(phi)*Math.cos(la)*r,Math.sin(la)*r,Math.sin(phi)*Math.cos(la)*r);};
  function init(h,pick){host=h;onPick=pick;pinBox=$('.wpins',host);
    if(typeof THREE==='undefined'){host.insertAdjacentHTML('beforeend','<p style="padding:2em;color:#fff">此瀏覽器無法載入 3D 地球。</p>');return;}
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch(e){host.insertAdjacentHTML('beforeend','<p style="padding:2em;color:#fff">這台電腦不支援 3D 繪圖（WebGL），請直接看下方的事件卡片。</p>');return;}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));host.prepend(renderer.domElement);
    scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(40,1,0.1,100);camera.position.set(0,0,dist);
    const sg=new THREE.BufferGeometry();const sp=[];for(let i=0;i<1200;i++){const v=new THREE.Vector3().randomDirection().multiplyScalar(40+Math.random()*10);sp.push(v.x,v.y,v.z);}
    sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:0.08,transparent:true,opacity:.7})));
    group=new THREE.Group();scene.add(group);
    const cv=document.createElement('canvas');cv.width=2048;cv.height=1024;Globe.paintTexture(cv.getContext('2d'));
    const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    group.add(new THREE.Mesh(new THREE.SphereGeometry(1,96,64),new THREE.MeshPhongMaterial({map:tex,shininess:14,specular:new THREE.Color(0x335577)})));
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.08,64,48),new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:'varying vec3 vN;varying vec3 vP;void main(){vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader:'varying vec3 vN;varying vec3 vP;void main(){float i=clamp(pow(1.0-abs(dot(vN,normalize(-vP))),2.5),0.,1.);gl_FragColor=vec4(0.35,0.65,1.0,1.0)*i*1.3;}'})));
    // 光從觀看者這一側照過來：轉到哪裡都是白天，圖釘才看得清楚
    scene.add(new THREE.AmbientLight(0x445566,1.1));const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(1.2,1,3);scene.add(sun);
    EV_LIST.forEach(e=>{const T=EV_TYPES[e.k];const b=el('button',{class:'wpin',style:`--c:${T.c}`,'aria-label':e.t},`${e.i}<span class="wpl">${e.y}｜${e.place}</span>`);
      b.onclick=()=>onPick(e.id);pinBox.appendChild(b);pins.push({e,b,v:v3(e.lon,e.lat,1.01),on:true});});
    twLabel={v:v3(121,23.7,1.005),b:el('div',{class:'globe-label wtw'},'臺灣')};pinBox.appendChild(twLabel.b);
    let drag=null;const cvs=renderer.domElement;
    const pinch=addPinch(cvs,k=>{tDist=clamp(tDist*k,1.6,5);});
    cvs.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];cvs.setPointerCapture(e.pointerId);tRotY=tRotX=null;spin=false;});
    cvs.addEventListener('pointermove',e=>{if(!drag||pinch.active)return;rotY+=(e.clientX-drag[0])*0.006;rotX=clamp(rotX+(e.clientY-drag[1])*0.006,-1.3,1.3);drag=[e.clientX,e.clientY];});
    cvs.addEventListener('pointerup',()=>drag=null);
    cvs.addEventListener('wheel',e=>{e.preventDefault();tDist=clamp(tDist+e.deltaY*0.002,1.6,5);},{passive:false});
    ok=true;resize();}
  function resize(){if(!ok)return;const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
  function flyTo(lon,lat,d=2.3){if(!ok)return;const v=v3(lon,lat);let ty=Math.atan2(-v.x,v.z);while(ty-rotY>Math.PI)ty-=2*Math.PI;while(ty-rotY<-Math.PI)ty+=2*Math.PI;
    tRotY=ty;tRotX=clamp(lat,-70,70)*Math.PI/180;tDist=d;spin=false;}
  function setVisible(f){pins.forEach(p=>{p.on=f(p.e);p.b.classList.toggle('off',!p.on);});}
  function mark(id){pins.forEach(p=>p.b.classList.toggle('pick',p.e.id===id));}
  function place(o,wp,cam){const n=wp.clone().normalize();const face=n.dot(cam.clone().sub(wp).normalize());const s=wp.clone().project(camera);
    o.style.left=((s.x+1)/2*host.clientWidth)+'px';o.style.top=((1-s.y)/2*host.clientHeight)+'px';return face;}
  function frame(){if(!ok||!OnScreen(host))return;const now=performance.now();const dt=Math.min(0.05,(now-last)/1000||0);last=now;
    const kk=1-Math.exp(-dt*3.5);if(tRotY!=null){rotY+=(tRotY-rotY)*kk;rotX+=(tRotX-rotX)*kk;if(Math.abs(tRotY-rotY)<1e-3&&Math.abs(tRotX-rotX)<1e-3)tRotY=tRotX=null;}
    else if(spin)rotY+=dt*0.1;
    dist+=(tDist-dist)*kk;camera.position.z=dist;group.rotation.set(rotX,rotY,0,'XYZ');
    renderer.render(scene,camera);group.updateMatrixWorld();const cam=camera.position;
    for(const p of pins){if(!p.on)continue;const wp=p.v.clone().applyMatrix4(group.matrixWorld);const f=place(p.b,wp,cam);
      p.b.style.opacity=f>0.12?1:0;p.b.style.pointerEvents=f>0.12?'auto':'none';}
    const f=place(twLabel.b,twLabel.v.clone().applyMatrix4(group.matrixWorld),cam);twLabel.b.style.display=f>0.1?'block':'none';}
  return {init,resize,frame,flyTo,setVisible,mark,reset(){tRotY=-1.2;tRotX=0.3;tDist=3.4;spin=true;},get ok(){return ok}};
})();

/* ---- 暖化條紋：一條代表一年 ---- */
const Stripes=(()=>{
  const PAL=['#08306b','#08519c','#2171b5','#4292c6','#6baed6','#9ecae1','#c6dbef','#deebf7','#fee0d2','#fcbba1','#fc9272','#fb6a4a','#ef3b2c','#cb181d','#a50f15','#67000d'];
  let cv,hover=null;
  const col=a=>PAL[clamp(Math.round((a+0.55)/1.85*(PAL.length-1)),0,PAL.length-1)];
  function draw(){fitCanvas(cv);const c=cv.getContext('2d'),W=cv.width,H=cv.height,d=Math.min(window.devicePixelRatio||1,2);const T=DATA_GLOBAL.temp,n=T.length,y0=DATA_GLOBAL.y0;
    const axis=22*d,top=24*d,sw=W/n;c.clearRect(0,0,W,H);
    T.forEach((v,i)=>{c.fillStyle=col(v-14);c.fillRect(Math.floor(i*sw),top,Math.ceil(sw)+1,H-axis-top);});
    c.fillStyle=getComputedStyle(document.body).getPropertyValue('--ink2')||'#555';c.font=`${12*d}px sans-serif`;c.textAlign='center';
    c.textAlign='left';c.fillText(y0,0,H-6*d);c.textAlign='center';for(const y of [1920,1960,2000])c.fillText(y,(y-y0+0.5)*sw,H-6*d);c.textAlign='right';c.fillText(y0+n-1,W-2*d,H-6*d);
    const mk=(y,t)=>{const x=(y-y0+0.5)*sw;c.strokeStyle='#ffd54f';c.lineWidth=2*d;c.strokeRect(x-sw/2,top,sw,H-axis-top);c.fillStyle='#c62828';c.font=`bold ${13*d}px sans-serif`;c.textAlign='right';c.fillText(t,x+sw/2,top-7*d);};
    mk(2024,'2024 年 最熱 ▾');
    if(hover!=null){const x=(hover-y0+0.5)*sw;c.strokeStyle='#111';c.lineWidth=2*d;c.strokeRect(x-sw/2,top,sw,H-axis-top);}
    const i=(hover??2024)-y0,a=T[i]-13.8;
    $('#gsRead').innerHTML=`西元 <b>${y0+i}</b> 年：全球平均氣溫約 <b>${T[i].toFixed(2)}℃</b>，比工業革命前（約 1880 年）${a>=0?'高':'低'} <b style="color:${a>0.5?'#c62828':'#1e5bd6'}">${Math.abs(a).toFixed(2)}℃</b>`;}
  function init(c){cv=c;const at=e=>{const r=cv.getBoundingClientRect();const n=DATA_GLOBAL.temp.length;hover=clamp(DATA_GLOBAL.y0+Math.floor((e.clientX-r.left)/r.width*n),DATA_GLOBAL.y0,DATA_GLOBAL.y0+n-1);draw();};
    cv.addEventListener('pointermove',at);cv.addEventListener('pointerdown',at);cv.addEventListener('mouseleave',()=>{hover=null;draw();});draw();}
  return {init,draw};
})();

/* ---- B：前後對比（拖動中間的線） ---- */
const BeforeAfter=(()=>{
  const rnd=s=>()=>{s=(s*16807)%2147483647;return s/2147483647;};
  const SC={};
  // 每個場景都畫在 400×240 的座標裡；k=0 之前、k=1 之後
  SC.smoke=(c,k)=>{const g=c.createLinearGradient(0,0,0,240);if(k){g.addColorStop(0,'#b5651d');g.addColorStop(.6,'#e09a4f');g.addColorStop(1,'#d9a066');}else{g.addColorStop(0,'#4f9be8');g.addColorStop(1,'#cfe8ff');}c.fillStyle=g;c.fillRect(0,0,400,240);
    if(k){c.fillStyle='rgba(255,90,40,.85)';c.beginPath();c.arc(320,58,15,0,7);c.fill();}else{const s=c.createRadialGradient(320,50,4,320,50,40);s.addColorStop(0,'#fffbe0');s.addColorStop(1,'rgba(255,240,150,0)');c.fillStyle=s;c.beginPath();c.arc(320,50,40,0,7);c.fill();}
    const r=rnd(7);let x=0;c.fillStyle=k?'#5b4636':'#2d3e55';
    while(x<400){const w=14+r()*22,h=50+r()*90;c.fillRect(x,200-h,w,h+5);if(x>150&&x<175){c.fillRect(x+w/2-3,200-h-40,6,40);c.fillRect(x+w/2-8,200-h-14,16,14);}x+=w+1;}
    c.fillStyle=k?'#9c6b3c':'#3a78b5';c.fillRect(0,200,400,40);
    if(k){c.fillStyle='rgba(200,110,50,.45)';c.fillRect(0,0,400,240);}};
  SC.amazon=(c,k)=>{const g=c.createLinearGradient(0,0,0,90);g.addColorStop(0,'#7fb8ef');g.addColorStop(1,'#d8ecff');c.fillStyle=g;c.fillRect(0,0,400,90);
    c.fillStyle='#2f6b2a';c.beginPath();c.moveTo(0,95);for(let x=0;x<=400;x+=12)c.lineTo(x,78+Math.sin(x*0.13)*6+Math.sin(x*0.05)*5);c.lineTo(400,100);c.fill();
    const wl=k?205:112; // 水面高度
    c.fillStyle='#b48a5a';c.fillRect(0,95,400,145);c.strokeStyle='rgba(90,60,30,.5)';c.lineWidth=1;
    if(k){const r=rnd(3);for(let i=0;i<26;i++){const x=r()*400,y=120+r()*80;c.beginPath();c.moveTo(x,y);c.lineTo(x+8+r()*10,y+r()*6-3);c.lineTo(x+14+r()*10,y+r()*6);c.stroke();}}
    const wg=c.createLinearGradient(0,wl,0,240);wg.addColorStop(0,'#5d8f73');wg.addColorStop(1,'#3a6455');c.fillStyle=wg;c.fillRect(0,wl,400,240-wl);
    // 高腳屋
    for(const hx of [40,96]){c.fillStyle='#6b4a2b';for(const lx of [4,26])c.fillRect(hx+lx,100,3,120);c.fillStyle='#a0703f';c.fillRect(hx,86,34,16);c.fillStyle='#7a3b1e';c.beginPath();c.moveTo(hx-4,88);c.lineTo(hx+17,72);c.lineTo(hx+38,88);c.fill();}
    // 船
    const boat=(x,y,a)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#e9e2d0';c.beginPath();c.moveTo(-34,0);c.lineTo(34,0);c.lineTo(24,12);c.lineTo(-24,12);c.closePath();c.fill();c.fillStyle='#2a6fb0';c.fillRect(-12,-12,24,12);c.restore();};
    if(k){boat(250,186,0.22);boat(330,170,-0.12);}else{boat(250,wl-2,0);boat(330,wl+8,0);}};
  SC.sahara=(c,k)=>{c.fillStyle='#e7c48a';c.fillRect(0,0,400,240);
    const dune=(y,a,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,240);for(let x=0;x<=400;x+=8)c.lineTo(x,y+Math.sin(x*0.03+a)*14+Math.sin(x*0.011+a*2)*10);c.lineTo(400,240);c.fill();};
    dune(40,0,'#dcb273');dune(95,1.3,'#d4a865');
    if(k){c.fillStyle='#2f78b7';c.beginPath();c.ellipse(205,160,130,34,-0.05,0,7);c.fill();c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.ellipse(185,152,70,8,-0.05,0,7);c.fill();
      c.fillStyle='#3d7fb8';for(const [x,y,r] of [[60,205,16],[350,200,12],[320,120,9]]){c.beginPath();c.ellipse(x,y,r*1.8,r*0.6,0,0,7);c.fill();}
      c.fillStyle='#6f9a3a';for(const [x,y] of [[80,140],[330,175],[110,200],[290,214]]){c.beginPath();c.arc(x,y,5,0,7);c.arc(x+6,y+2,4,0,7);c.fill();}}
    dune(200,2.4,'#c99a55');
    c.fillStyle='rgba(255,255,255,.65)';c.font='bold 13px sans-serif';c.fillText('▲ 從衛星往下看（示意）',8,18);};
  SC.glacier=(c,k)=>{const g=c.createLinearGradient(0,0,0,120);g.addColorStop(0,'#7db6ea');g.addColorStop(1,'#d9ecfb');c.fillStyle=g;c.fillRect(0,0,400,240);
    c.fillStyle='#7c7f86';c.beginPath();c.moveTo(0,170);c.lineTo(70,40);c.lineTo(120,80);c.lineTo(180,18);c.lineTo(250,90);c.lineTo(310,50);c.lineTo(400,120);c.lineTo(400,240);c.lineTo(0,240);c.fill();
    c.fillStyle='#eef6fb';c.beginPath();c.moveTo(180,18);c.lineTo(150,45);c.lineTo(162,48);c.lineTo(205,40);c.fill(); // 山頂積雪
    c.fillStyle='#6aa84f';c.beginPath();c.moveTo(0,200);c.quadraticCurveTo(200,170,400,195);c.lineTo(400,240);c.lineTo(0,240);c.fill();
    if(!k){c.fillStyle='#e8f4fb';c.beginPath();c.moveTo(175,30);c.quadraticCurveTo(140,90,150,140);c.lineTo(185,140);c.quadraticCurveTo(195,90,205,40);c.fill();c.strokeStyle='#b8d6ea';c.lineWidth=1.5;for(let i=0;i<4;i++){c.beginPath();c.moveTo(160+i*7,60+i*18);c.lineTo(185+i*3,58+i*18);c.stroke();}}
    else{c.fillStyle='#e8f4fb';c.beginPath();c.moveTo(178,30);c.quadraticCurveTo(165,55,168,70);c.lineTo(190,70);c.quadraticCurveTo(195,50,203,40);c.fill();}
    // 河流與村莊
    c.fillStyle='#4a90c8';c.beginPath();c.moveTo(0,222);c.quadraticCurveTo(200,205,400,218);c.lineTo(400,226);c.quadraticCurveTo(200,213,0,230);c.fill();
    const r=rnd(11);for(let i=0;i<11;i++){const x=110+i*16+r()*6,y=192+r()*10;c.fillStyle='#f3ead8';c.fillRect(x,y,11,9);c.fillStyle='#b23a2a';c.beginPath();c.moveTo(x-2,y);c.lineTo(x+5.5,y-6);c.lineTo(x+13,y);c.fill();}
    c.fillStyle='#f3ead8';c.fillRect(196,180,8,20);c.fillStyle='#555';c.beginPath();c.moveTo(194,180);c.lineTo(200,166);c.lineTo(206,180);c.fill();
    if(k){c.fillStyle='#8b7d6b';c.beginPath();c.moveTo(150,70);c.quadraticCurveTo(130,150,90,210);c.quadraticCurveTo(180,236,300,206);c.quadraticCurveTo(230,150,195,70);c.fill();
      const r2=rnd(5);c.fillStyle='#6e6355';for(let i=0;i<40;i++){c.beginPath();c.arc(110+r2()*170,150+r2()*60,2+r2()*4,0,7);c.fill();}
      c.fillStyle='#3d7fb8';c.beginPath();c.ellipse(345,214,40,8,0,0,7);c.fill();}};
  SC.coral=(c,k)=>{const g=c.createLinearGradient(0,0,0,240);g.addColorStop(0,'#3fa9d6');g.addColorStop(1,'#0b4f7a');c.fillStyle=g;c.fillRect(0,0,400,240);
    c.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<4;i++){c.beginPath();c.moveTo(60+i*90,0);c.lineTo(100+i*90,0);c.lineTo(40+i*90,240);c.lineTo(10+i*90,240);c.fill();}
    c.fillStyle='#d8c79a';c.beginPath();c.moveTo(0,215);c.quadraticCurveTo(200,195,400,212);c.lineTo(400,240);c.lineTo(0,240);c.fill();
    const W=k?['#f4f1ea','#e9e4d8','#fbf9f4','#ece6da']:['#ff6f91','#ff9f43','#b06ab3','#ffd166'];
    const branch=(x,y,len,a,d,col)=>{if(d===0||len<4)return;const x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len;c.strokeStyle=col;c.lineWidth=d*1.8;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();branch(x2,y2,len*0.72,a-0.45,d-1,col);branch(x2,y2,len*0.72,a+0.4,d-1,col);};
    branch(70,215,34,-Math.PI/2,5,W[0]);branch(300,212,30,-Math.PI/2-0.1,5,W[2]);
    c.fillStyle=W[1];c.beginPath();c.ellipse(170,205,34,22,0,Math.PI,0);c.fill();c.strokeStyle=k?'#d8d0c0':'#d9772c';c.lineWidth=2;for(let i=0;i<4;i++){c.beginPath();c.ellipse(170,205,30-i*7,19-i*4.5,0,Math.PI,0);c.stroke();}
    c.fillStyle=W[3];c.beginPath();c.ellipse(372,190,16,30,0.1,0,7);c.fill();c.fillStyle=W[1];c.beginPath();c.ellipse(232,208,18,10,0,Math.PI,0);c.fill();
    const fish=(x,y,s,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,9*s,5*s,0,0,7);c.fill();c.beginPath();c.moveTo(x+8*s,y);c.lineTo(x+15*s,y-5*s);c.lineTo(x+15*s,y+5*s);c.fill();c.fillStyle='#111';c.beginPath();c.arc(x-5*s,y-1*s,1.2*s,0,7);c.fill();};
    if(k)fish(240,120,1,'#8aa0ad');else{fish(120,110,1.1,'#ffb703');fish(150,80,0.9,'#fb8500');fish(250,130,1.2,'#219ebc');fish(330,100,1,'#ff5d8f');fish(210,60,0.8,'#ffd166');}};
  const LAB={smoke:['平常的紐約','2023 年 6 月 7 日：野火的煙'],amazon:['水量正常的河','2023 年 10 月：乾到見底'],sahara:['平常的沙漠','2024 年 9 月：出現湖泊'],glacier:['崩塌之前','2025 年 5 月：冰河崩塌'],coral:['健康的珊瑚','海水太熱：珊瑚白化']};
  const items=[];
  function add(cv,key){const it={cv,key,x:0.5,a:null,b:null,w:0};items.push(it);
    const set=e=>{const r=cv.getBoundingClientRect();it.x=clamp((e.clientX-r.left)/r.width,0.02,0.98);draw(it);};let dn=false;
    cv.addEventListener('pointerdown',e=>{dn=true;set(e);});cv.addEventListener('pointermove',e=>{if(dn||e.pointerType==='mouse'&&e.buttons)set(e);});
    window.addEventListener('pointerup',()=>dn=false);cv.addEventListener('pointercancel',()=>dn=false);
    const rg=cv.parentElement.querySelector('input[type=range]');if(rg)rg.oninput=()=>{it.x=+rg.value/100;draw(it,true);};
    draw(it);return it;}
  function render(key,W,H,k){const o=document.createElement('canvas');o.width=W;o.height=H;const c=o.getContext('2d');c.scale(W/400,H/240);SC[key](c,k);return o;}
  function draw(it,fromRange){const ch=fitCanvas(it.cv);const W=it.cv.width,H=it.cv.height;if(ch||!it.a||it.w!==W){it.a=render(it.key,W,H,0);it.b=render(it.key,W,H,1);it.w=W;}
    const c=it.cv.getContext('2d'),d=Math.min(window.devicePixelRatio||1,2),X=it.x*W;
    c.drawImage(it.a,0,0);c.save();c.beginPath();c.rect(X,0,W-X,H);c.clip();c.drawImage(it.b,0,0);c.restore();
    c.fillStyle='#fff';c.fillRect(X-1.5*d,0,3*d,H);c.beginPath();c.arc(X,H/2,15*d,0,7);c.fill();c.fillStyle='#333';c.font=`bold ${15*d}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('⇆',X,H/2+1*d);
    const [l,r]=LAB[it.key];c.font=`bold ${13*d}px sans-serif`;c.textBaseline='alphabetic';
    const tag=(t,x,al)=>{const w=c.measureText(t).width+14*d;const x0=al==='left'?x:x-w;c.fillStyle='rgba(0,0,0,.6)';roundRect(c,x0,H-30*d,w,22*d,8*d);c.fill();c.fillStyle='#fff';c.textAlign='left';c.fillText(t,x0+7*d,H-14*d);};
    if(X>90*d)tag('◀ '+l,6*d,'left');if(W-X>90*d)tag(r+' ▶',W-6*d,'right');
    if(!fromRange){const rg=it.cv.parentElement.querySelector('input[type=range]');if(rg)rg.value=Math.round(it.x*100);}}
  function redraw(){items.forEach(it=>draw(it));}
  function show(key){const it=items.find(i=>i.key===key);if(!it)return;it.cv.closest('.card').scrollIntoView({behavior:'smooth',block:'center'});
    // 自動拉一次：先看之前，再慢慢看到之後
    let t0=null;const go=t=>{if(t0==null)t0=t;const p=Math.min(1,(t-t0)/1800);it.x=0.95-0.9*smooth(p);draw(it);if(p<1)requestAnimationFrame(go);};setTimeout(()=>requestAnimationFrame(go),500);}
  return {add,redraw,show};
})();

/* ---- C：聖嬰實驗室（赤道太平洋剖面） ---- */
const Enso=(()=>{
  let cv,ctx,s=1,shown=1,parts=[],drops=[],chain,map,lastState='';
  const W=800,H=440;
  const anom=v=>(1-v)*2.6;                        // 赤道中東太平洋（尼諾 3.4 區）海溫距平，s=1 正常
  const ys=(u,v)=>172-7*v*(1-2*u);                 // 海面高度：信風強時西邊海面堆高
  const yt=(u,v)=>clamp(270+v*72*(1-2*u),ys(u,v)+3,432); // 溫暖海水層的底
  const sst=(u,v)=>29.5-4.6*u*u+anom(v)*Math.exp(-(((u-0.62)/0.3)**2));
  const TST=[[30,80,170],[60,150,210],[120,200,200],[250,220,120],[245,140,60],[215,40,40]];
  const tcolA=t=>{const k=clamp((t-22)/9,0,1);const f=k*(TST.length-1),i=Math.min(TST.length-2,Math.floor(f)),r=f-i;return TST[i].map((a,j)=>lerp(a,TST[i+1][j],r));};
  // 溫暖海水層：先在小圖上逐點上色，信風改變時才重算，再整張貼上（不再一條一條畫，比較快也不會有直條紋）
  const WX=200,WY=145,WY0=150;let wcv,wctx,wimg,wv=null;
  function warm(v){if(!wcv){wcv=document.createElement('canvas');wcv.width=WX;wcv.height=WY;wctx=wcv.getContext('2d');wimg=wctx.createImageData(WX,WY);}
    if(wv!==null&&Math.abs(wv-v)<0.002)return wcv;wv=v;const D=wimg.data;
    for(let i=0;i<WX;i++){const u=(i+0.5)/WX,a=ys(u,v),b=yt(u,v),s0=sst(u,v),c0=tcolA(s0),c1=tcolA(s0-3.5);
      for(let j=0;j<WY;j++){const y=WY0+(j+0.5)*2,f=clamp((y-a)/(b-a),0,1),k=(j*WX+i)*4;
        D[k]=lerp(c0[0],c1[0],f);D[k+1]=lerp(c0[1],c1[1],f);D[k+2]=lerp(c0[2],c1[2],f);D[k+3]=255*clamp(Math.min(y-a,b-y)/2+0.5,0,1);}}
    wctx.putImageData(wimg,0,0);return wcv;}
  function state(v){const a=anom(v);return a>=2.3?['超強聖嬰','#b71c1c']:a>=0.5?['聖嬰現象','#e65100']:a<=-0.5?['反聖嬰（拉尼娜）','#1565c0']:['正常年','#2e7d32'];}
  function init(c,ch,mapCv){cv=c;ctx=c.getContext('2d');chain=ch;map=mapCv;for(let i=0;i<70;i++)parts.push({u:Math.random(),d:Math.random()});set(1);}
  function set(v){s=v;const rg=$('#enWind');if(rg)rg.value=Math.round(v*100);
    const a=anom(v),[n,c]=state(v);const wind=v>1.3?'很強':v>0.8?'正常':v>0.3?'變弱':v>0?'很弱':'反過來吹西風';
    $('#enWindv').textContent=wind;$('#enState').innerHTML=`<b style="color:${c}">${n}</b>`;$('#enSST').innerHTML=`<b style="color:${a>0.4?'#c62828':a<-0.4?'#1565c0':'inherit'}">${a>=0?'+':''}${a.toFixed(1)}℃</b>`;
    $('#enWho').innerHTML=a>=0.5?'印尼、澳洲<b>少雨、野火</b>｜秘魯<b>豪雨</b>':a<=-0.5?'印尼、澳洲<b>多雨</b>｜秘魯<b>更乾冷</b>':'印尼附近多雨｜秘魯乾燥';
    if(n!==lastState){lastState=n;
      if(a>=0.5)chain.show([{i:'💨',t:'信風',d:'down'},{i:'🌊',t:'暖水往東流'},{i:'🌡️',t:'東太平洋海水',d:'up'},{i:'☁️',t:'下雨的地方往東移'},{i:'🔥',t:'印尼、澳洲乾旱'},{i:'🌧️',t:'秘魯淹水'}],'聖嬰的連環影響');
      else if(a<=-0.5)chain.show([{i:'💨',t:'信風',d:'up'},{i:'🌊',t:'暖水堆在西邊'},{i:'🧊',t:'東太平洋海水',d:'down'},{i:'🌧️',t:'印尼、澳洲多雨'},{i:'🏜️',t:'美洲西岸更乾'}],'反聖嬰的連環影響');
      else chain.show([{i:'💨',t:'信風往西吹'},{i:'🌊',t:'溫暖海水堆在印尼附近'},{i:'☁️',t:'印尼上空多雲多雨'},{i:'🐟',t:'秘魯冷水上湧、魚多'}],'正常年的太平洋');}
    drawMap();}
  function cloud(x,y,r,a){ctx.fillStyle=`rgba(245,248,252,${a})`;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.arc(x-r*.9,y+r*.35,r*.7,0,7);ctx.arc(x+r*.9,y+r*.35,r*.75,0,7);ctx.arc(x,y-r*.6,r*.75,0,7);ctx.fill();}
  function arrow(x1,y1,x2,y2,col,w){const c=ctx;c.strokeStyle=c.fillStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();const a=Math.atan2(y2-y1,x2-x1);c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-12*Math.cos(a-0.45),y2-12*Math.sin(a-0.45));c.lineTo(x2-12*Math.cos(a+0.45),y2-12*Math.sin(a+0.45));c.fill();}
  function frame(t,dt){if(!cv||!OnScreen(cv))return;fitCanvas(cv);const nar=cv.clientWidth<560;shown+=(s-shown)*Math.min(1,dt*3);const v=shown,c=ctx;c.save();c.scale(cv.width/W,cv.height/H);
    const sky=c.createLinearGradient(0,0,0,175);sky.addColorStop(0,'#5b9bd8');sky.addColorStop(1,'#cfe6fa');c.fillStyle=sky;c.fillRect(0,0,W,H);
    // 海洋：溫暖海水層（依海溫上色）＋冰冷深層
    const deep=c.createLinearGradient(0,200,0,H);deep.addColorStop(0,'#1f4f8a');deep.addColorStop(1,'#0b2340');c.fillStyle=deep;c.fillRect(0,150,W,H-150);
    c.imageSmoothingEnabled=true;c.drawImage(warm(v),0,WY0,W,WY*2);
    c.strokeStyle='rgba(255,255,255,.55)';c.setLineDash([6,5]);c.lineWidth=1.5;c.beginPath();for(let x=0;x<=W;x+=10){const y=yt(x/W,v);x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();c.setLineDash([]);
    c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;c.beginPath();for(let x=0;x<=W;x+=10){const y=ys(x/W,v)+Math.sin(x*0.08+t*2)*1.2;x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
    // 表層海流的小粒子：信風推著往西走
    c.fillStyle='rgba(255,255,255,.75)';for(const p of parts){p.u-=dt*0.03*v;if(p.u<0.08)p.u=0.86;if(p.u>0.88)p.u=0.09;const x=p.u*W,a=ys(p.u,v),b=yt(p.u,v);c.fillRect(x,a+4+p.d*(b-a-8),3,2);}
    // 秘魯沿岸冷水上湧
    if(v>0.55){const k=clamp((v-0.55)/0.8,0,1);for(let i=0;i<3;i++){const x=640+i*30,yy=360-((t*30+i*40)%80)*k;arrow(x,yy+40,x,yy,`rgba(140,210,255,${0.35+0.5*k})`,3);}
      if(!nar){c.font='bold 13px sans-serif';c.textAlign='right';c.fillStyle=`rgba(190,230,255,${0.5+0.5*k})`;c.fillText('冷水上湧：深層冷水往上冒 ➜',628,392);}
      c.font='22px sans-serif';for(let i=0;i<Math.round(1+k*3);i++)c.fillText('🐟',600+i*30,ys(0.78,v)+28+(i%2)*14);}
    // 陸地：西邊印尼／澳洲，東邊南美洲
    const a0=anom(v);const dryW=clamp(a0/2.4,0,1),wetE=clamp((a0-0.8)/1.8,0,1);
    c.fillStyle=`rgb(${Math.round(lerp(60,170,dryW))},${Math.round(lerp(130,130,dryW))},${Math.round(lerp(60,70,dryW))})`;c.beginPath();c.moveTo(0,ys(0,v)+30);c.lineTo(0,140);c.quadraticCurveTo(40,128,70,ys(0.09,v));c.lineTo(80,ys(0.1,v)+40);c.lineTo(0,ys(0,v)+60);c.fill();
    c.fillStyle='#8a6b4a';c.beginPath();c.moveTo(W,H);c.lineTo(W,60);c.lineTo(775,70);c.lineTo(755,130);c.lineTo(735,ys(0.92,v));c.lineTo(722,H);c.fill();
    c.fillStyle='#eef3f6';c.beginPath();c.moveTo(775,70);c.lineTo(790,64);c.lineTo(800,62);c.lineTo(800,80);c.lineTo(782,84);c.fill();
    // 對流雲：跟著暖水中心移動
    const uc=clamp(0.13+(1-v)*0.42,0.08,0.68),xc=uc*W,big=0.75+0.35*clamp(sst(uc,v)-28,0,2)/2;
    c.fillStyle='rgba(120,140,170,.25)';c.fillRect(xc-55,70,110,ys(uc,v)-70);
    for(let i=0;i<3;i++)cloud(xc+(i-1)*40,62-i%2*18,24*big,0.95);
    c.strokeStyle='rgba(60,110,200,.75)';c.lineWidth=2;for(let i=0;i<22;i++){const x=xc-50+(i*37%100),y0=95+((t*160+i*41)%(ys(uc,v)-95));c.beginPath();c.moveTo(x,y0);c.lineTo(x-2,y0+9);c.stroke();}
    if(wetE>0){for(let i=0;i<2;i++)cloud(740+i*30,70,18*wetE+6,0.9*wetE);c.strokeStyle=`rgba(60,110,200,${0.7*wetE})`;for(let i=0;i<10;i++){const x=720+(i*23%70),y0=90+((t*150+i*37)%80);c.beginPath();c.moveTo(x,y0);c.lineTo(x-2,y0+9);c.stroke();}}
    if(dryW>0.35){c.font='24px sans-serif';c.globalAlpha=clamp((dryW-0.35)/0.4,0,1);c.fillText('🔥',18,132);c.fillText('☀️',30,40);c.globalAlpha=1;}
    // 大氣的風（沃克環流）：海面的信風往西、高空往東、東邊下沉
    const wv=v;if(wv>0.05){const n=Math.round(2+wv*2.2);for(let i=0;i<n;i++){const x=W*0.86-i*(W*0.62/n);const L=26+wv*30;arrow(x,150,x-L,150,'rgba(255,255,255,.95)',3+wv);}
      const ux=Math.min(W*0.85,xc+260);arrow(xc+70,40,ux,40,'rgba(255,255,255,.75)',2.5);arrow(W*0.9,55,W*0.9,120,'rgba(255,255,255,.75)',2.5);
      if(!nar){c.font='bold 13px sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText('空氣在高空往東回去',(xc+70+ux)/2,60);c.textAlign='right';c.fillText('空氣往下沉：',W*0.9-8,92);c.fillText('晴朗少雨',W*0.9-8,108);c.textAlign='left';c.fillText('⬆ 空氣上升：',xc+62,96);c.fillText('多雲多雨',xc+62,112);}}
    else{for(let i=0;i<3;i++){const x=W*0.2+i*90;arrow(x,150,x+40,150,'rgba(255,220,120,.95)',3);}}
    // 文字標籤
    c.font='bold 15px sans-serif';c.textAlign='left';c.fillStyle='#173a5e';c.fillText('印尼・澳洲',6,112);c.textAlign='right';c.fillText('南美洲（秘魯）',W-4,34);
    c.textAlign='center';c.fillStyle='rgba(255,255,255,.95)';c.font='bold 14px sans-serif';c.fillText(wv>0.05?'⬅ 信風（從東往西吹）':'風反過來往東吹 ➡',W*0.5,140);
    c.fillText('溫暖的海水',W*0.3,Math.min(yt(0.3,v)-10,ys(0.3,v)+40));c.fillStyle='rgba(200,225,255,.85)';c.fillText('冰冷的深層海水',W*0.5,415);
    if(!nar){c.font='13px sans-serif';const tw=c.measureText('赤道太平洋：從側面切開來看（示意）').width+16;c.fillStyle='rgba(20,55,95,.5)';roundRect(c,W*0.5-tw/2,6,tw,20,9);c.fill(); // 聖嬰時雲會飄到中間，墊底色字才看得清楚
      c.fillStyle='rgba(255,255,255,.95)';c.fillText('赤道太平洋：從側面切開來看（示意）',W*0.5,20);}
    // 尼諾 3.4 區
    const xa=0.5*W,xb=0.74*W;c.strokeStyle='#ffd54f';c.lineWidth=2;c.setLineDash([4,4]);c.strokeRect(xa,ys(0.62,v)-4,xb-xa,30);c.setLineDash([]);c.fillStyle='#ffd54f';c.font='bold 13px sans-serif';c.fillText('科學家量海溫的地方',(xa+xb)/2,ys(0.62,v)+42);
    c.restore();}
  // 全球影響地圖（聖嬰年典型的影響，依 NOAA 整理簡化）
  const RINGS=unwrapRings(decodeRings(GEO_WORLD,10));const L0=-25;
  const IMP=[[120,-3,26,11,'dry','乾旱、野火'],[145,-27,12,9,'dry',''],[28,-18,12,9,'dry','乾旱'],[-60,-4,13,8,'dry','乾旱',8],[78,21,9,8,'dry','季風雨變少'],
    [-80,-4,6,7,'wet','豪雨',-15],[-105,32,17,6,'wet','冬天多雨'],[-56,-30,8,6,'wet','多雨'],[40,-1,7,8,'wet','多雨']];
  function drawMap(){if(!map)return;fitCanvas(map);const c=map.getContext('2d'),MW=map.width,MH=map.height,d=Math.min(window.devicePixelRatio||1,2);
    const X=lon=>((lon-L0+720)%360)/360*MW,Y=lat=>(80-lat)/140*MH;
    c.fillStyle='#bcd9ef';c.fillRect(0,0,MW,MH);
    c.fillStyle='#e9e3d4';for(const off of [-360,0,360]){c.beginPath();for(const r of RINGS){r.forEach(([x,y],i)=>{const px=(x+off-L0)/360*MW,py=Y(y);i?c.lineTo(px,py):c.moveTo(px,py);});c.closePath();}c.fill('evenodd');}
    const a=anom(s),k=clamp(Math.abs(a)/2.4,0,1),nino=a>0;
    // 尼諾 3.4 區
    c.fillStyle=a>0.4?`rgba(220,40,40,${0.25+0.6*k})`:a<-0.4?`rgba(30,90,200,${0.25+0.6*k})`:'rgba(255,255,255,.4)';c.fillRect(X(-170),Y(5),X(-120)-X(-170),Y(-5)-Y(5));
    c.font=`bold ${12*d}px sans-serif`;c.textAlign='center';c.fillStyle='#24476b';c.fillText('科學家量海溫的地方',X(-145),Y(-5)+16*d);
    c.font=`bold ${12*d}px sans-serif`;c.textAlign='center';
    if(Math.abs(a)>=0.5){for(const [lon,lat,rx,ry,t,lab,dx] of IMP){const dry=(t==='dry')===nino;c.fillStyle=dry?`rgba(230,110,0,${0.25+0.5*k})`:`rgba(30,110,220,${0.25+0.5*k})`;
        c.beginPath();c.ellipse(X(lon),Y(lat),rx/360*MW,ry/140*MH,0,0,7);c.fill();
        const L=nino?lab:(lab?(dry?'偏乾':'偏多雨'):'');if(L){c.fillStyle='#222';c.fillText((dry?'☀️ ':'🌧️ ')+L,X(lon+(dx||0)),Y(lat)+4*d);}}}
    // 臺灣
    c.fillStyle='#d32f2f';c.beginPath();c.arc(X(121),Y(23.7),4*d,0,7);c.fill();c.textAlign='left';c.fillStyle='#b71c1c';c.font=`bold ${13*d}px sans-serif`;
    c.fillText(a>=0.5?'臺灣：冬天偏暖、春雨偏多':a<=-0.5?'臺灣：冬天偏冷、秋冬偏乾':'臺灣',X(121)+7*d,Y(23.7)-6*d);
    c.fillStyle='rgba(255,255,255,.75)';c.fillRect(0,MH-28*d,MW,28*d);c.textAlign='left';c.fillStyle='#173a5e';c.font=`bold ${13*d}px sans-serif`;
    c.fillText(a>=0.5?'🟠 比平常乾　🔵 比平常多雨（聖嬰年常見的影響）':a<=-0.5?'🟠 比平常乾　🔵 比平常多雨（反聖嬰年常見的影響）':'正常年：沒有特別的乾、溼變化。試試把信風調弱或調強！',8*d,MH-10*d);
    // 聖嬰相關的真實事件
    if(nino){c.font=`${12*d}px sans-serif`;c.fillStyle='#4a2a00';c.textAlign='center';c.fillText('2023 亞馬遜河乾',X(-52),Y(-4)+22*d);c.fillText('2024 南部非洲大旱',X(28),Y(-18)+26*d);}}
  return {init,set,frame,drawMap,get s(){return s}};
})();


/* ---- 信風是什麼？（三步驟動畫，上北下南、左西右東） ---- */
const TradeWind=(()=>{
  let cv,ctx,stepN=1,auto=true,tAcc=0,parts=[],ship=0;
  const W=800,H=400,Y=lat=>200-lat*170/35;
  const CAP={1:'① 太陽直射赤道附近，海面和地面最熱，空氣受熱<b>往上升</b>，在赤道上空排成一整排雲（所以赤道附近常下雨）。',
    2:'② 赤道的空氣往上走了，南北兩邊比較涼的空氣就<b>往赤道補過來</b>：北半球的風往南吹，南半球的風往北吹。',
    3:'③ 可是地球在自轉！就像颱風頁學過的：<b>北半球往右偏、南半球往左偏</b>。兩邊的風都被偏成<b>從東往西吹</b>，這就是<b>信風</b>（北邊叫東北信風，南邊叫東南信風）。以前的帆船靠它橫越大海做買賣，所以英文叫 trade wind（貿易風）。'};
  function init(c){cv=c;ctx=c.getContext('2d');for(let i=0;i<46;i++)parts.push(spawn(Math.random()));set(1,true);}
  function spawn(r){const n=Math.random()<0.5?1:-1;return {x:40+Math.random()*720,lat:n*(14+(r??0)*16+Math.random()*2),n};}
  function set(k,keepAuto){stepN=k;tAcc=0;if(!keepAuto)auto=false;$$('#twdSteps .chip').forEach(b=>b.classList.toggle('on',+b.dataset.s===k));$('#twdCap').innerHTML=CAP[k];
    $('#twdAuto').textContent=auto?'⏸ 停止自動播放':'▶ 自動播放';}
  function cloud(x,y,r){const c=ctx;c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.arc(x,y,r,0,7);c.arc(x-r*.9,y+r*.3,r*.7,0,7);c.arc(x+r*.9,y+r*.3,r*.7,0,7);c.fill();}
  function arrow(x1,y1,x2,y2,col,w,cx,cy){const c=ctx;c.strokeStyle=c.fillStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);if(cx!=null)c.quadraticCurveTo(cx,cy,x2,y2);else c.lineTo(x2,y2);c.stroke();
    const a=cx!=null?Math.atan2(y2-cy,x2-cx):Math.atan2(y2-y1,x2-x1);c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-16*Math.cos(a-0.45),y2-16*Math.sin(a-0.45));c.lineTo(x2-16*Math.cos(a+0.45),y2-16*Math.sin(a+0.45));c.fill();}
  function frame(t,dt){if(!cv||!OnScreen(cv))return;fitCanvas(cv);const nar=cv.clientWidth<560;if(auto){tAcc+=dt;if(tAcc>7)set(stepN%3+1,true);}
    const c=ctx;c.save();c.scale(cv.width/W,cv.height/H);
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2d6fae');g.addColorStop(.5,'#3f8fd0');g.addColorStop(1,'#2d6fae');c.fillStyle=g;c.fillRect(0,0,W,H);
    const hot=c.createLinearGradient(0,Y(12),0,Y(-12));hot.addColorStop(0,'rgba(255,120,60,0)');hot.addColorStop(.5,'rgba(255,120,60,.45)');hot.addColorStop(1,'rgba(255,120,60,0)');c.fillStyle=hot;c.fillRect(0,Y(12),W,Y(-12)-Y(12));
    c.strokeStyle='rgba(255,255,255,.5)';c.setLineDash([6,6]);c.lineWidth=1.5;for(const la of [30,-30]){c.beginPath();c.moveTo(0,Y(la));c.lineTo(W,Y(la));c.stroke();}c.setLineDash([]);
    c.strokeStyle='rgba(255,230,120,.9)';c.lineWidth=2.5;c.beginPath();c.moveTo(0,Y(0));c.lineTo(W,Y(0));c.stroke();
    c.font='bold 14px sans-serif';c.textAlign='left';c.fillStyle='#fff';c.fillText('北緯 30°',8,Y(30)+(nar?30:-6));c.fillText('南緯 30°',8,Y(-30)+(nar?-10:18));c.fillStyle='#ffe58a';c.fillText('赤道（最熱）',8,Y(0)-8);
    if(!nar){c.fillStyle='rgba(255,255,255,.75)';c.fillText('北半球',8,24);c.fillText('南半球',8,H-10);}
    c.textAlign='center';c.fillStyle='#fff';c.font='bold 13px sans-serif';const cx0=nar?W-120:W-60;c.fillText('北 ↑',cx0,22);c.fillText('西 ←　→ 東',cx0,42);
    // ① 上升＋雲
    const sx=W*0.5;if(stepN===1){c.font='34px sans-serif';c.fillText('☀️',sx,Y(0)-118);c.strokeStyle='rgba(255,230,120,.6)';c.lineWidth=2;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(sx+i*14,Y(0)-100);c.lineTo(sx+i*60,Y(0)-24);c.stroke();}}
    for(let x=170;x<W;x+=95)cloud(x+Math.sin(t+x)*3,Y(0),stepN===1?16:12);
    if(stepN===1){c.fillStyle='#fff';c.font='bold 15px sans-serif';for(let x=215;x<W;x+=190){const b=Math.sin(t*3+x)*3;c.beginPath();c.arc(x,Y(0)+b,13,0,7);c.strokeStyle='#fff';c.lineWidth=2;c.stroke();c.fillText('⬆',x,Y(0)+5+b);}
      c.fillStyle='#ffe58a';c.fillText(nar?'熱空氣往上升':'熱空氣往上升 ⬆（從地面往天空，所以畫成圓圈）',W*0.5,Y(0)+(nar?70:44));}
    // ② ③ 空氣流向赤道
    if(stepN>=2){const sp=34*dt,dfl=stepN===3;
      c.lineCap='round';for(const p of parts){const a=Math.abs(p.lat);const vy=sp*0.9,vx=dfl?-sp*2.2*clamp((32-a)/12,0.25,1):0;
        const ox=p.x,oy=Y(p.lat);p.lat-=p.n*vy*(35/170);p.x+=vx;if(p.x<0)p.x+=W;
        if(Math.abs(p.lat)<3){Object.assign(p,spawn(1));continue;}
        const nx=p.x,ny=Y(p.lat),dx=nx-ox,dy=ny-oy;if(Math.abs(dx)>50)continue;c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2.5;c.beginPath();c.moveTo(nx-dx*7,ny-dy*7);c.lineTo(nx,ny);c.stroke();}
      if(!dfl){for(const x of [200,400,600]){arrow(x,Y(28),x,Y(8),'rgba(255,255,255,.95)',4);arrow(x,Y(-28),x,Y(-8),'rgba(255,255,255,.95)',4);}
        c.font='bold 15px sans-serif';const pl=(t,x,y)=>{const w=c.measureText(t).width+18;c.fillStyle='rgba(10,40,80,.75)';roundRect(c,x-w/2,y-17,w,24,9);c.fill();c.fillStyle='#fff';c.fillText(t,x,y);};pl('涼空氣往赤道補過來',W*0.5,Y(18));pl('涼空氣往赤道補過來',W*0.5,Y(-18)+5);}
      else{for(const x of [300,520,740]){arrow(x,Y(28),x-150,Y(7),'#ffd54f',5,x-20,Y(10));arrow(x,Y(-28),x-150,Y(-7),'#ffd54f',5,x-20,Y(-10));}
        c.font='bold 17px sans-serif';const pill=(t,x,y)=>{const w=c.measureText(t).width+20;c.fillStyle='rgba(10,40,80,.75)';roundRect(c,x-w/2,y-19,w,27,10);c.fill();c.fillStyle='#ffe58a';c.fillText(t,x,y);};pill('東北信風（北半球：往右偏）',W*0.5,Y(24));pill('東南信風（南半球：往左偏）',W*0.5,Y(-24)+8);
        ship=(ship-dt*40+W)%W;c.font='26px sans-serif';c.fillText('⛵',ship,Y(16)+8);}}
    c.restore();}
  return {init,frame,set,toggle(){auto=!auto;tAcc=0;set(stepN,true);}};
})();

/* ---- 名詞小辭典：點一下名詞跳出白話解釋 ---- */
const GLOSS={
 '信風':'赤道兩旁一年到頭都在吹的風，從東往西吹（北半球從東北吹來、南半球從東南吹來）。以前的帆船靠它橫越大海做買賣，英文叫 trade wind（貿易風）。',
 '聖嬰現象':'信風變弱，原本堆在西太平洋的溫暖海水往東流，讓赤道中、東太平洋的海水比平常熱，全世界的風和雨都跟著改變。秘魯漁民常在聖誕節前後發現海水變暖，就用西班牙文的「小男孩（聖嬰）」來稱呼它。',
 '反聖嬰':'也叫「拉尼娜」（西班牙文的小女孩），和聖嬰相反：信風特別強，東太平洋的海水比平常冷，印尼、澳洲一帶雨變多。',
 '冷水上湧':'海面的水被風吹走後，底下冰冷、養分多的深層海水會往上冒出來補充。養分讓浮游生物變多，魚也跟著變多，所以秘魯外海是有名的漁場。',
 '溫帶氣旋':'在中緯度、比較冷的地方形成的低氣壓，常常和鋒面一起出現，會帶來大風和下雨。它和颱風不一樣：颱風是在熱帶溫暖的海上形成的。',
 '永凍土':'高山或很冷的地方，連續兩年以上都結凍的土壤和岩石。冰像水泥一樣把石頭黏在一起，融化以後石頭就容易鬆動、崩落。',
 '熱穹頂':'高氣壓在同一個地方停很久，像一個大鍋蓋罩住天空：空氣往下沉、雲很少、太陽一直曬，熱氣散不出去，就變成持續好幾天的熱浪。',
 '颶風':'在大西洋和東北太平洋形成的熱帶氣旋，和颱風是同一種天氣系統，只是發生在不同的海洋，名字就不同（在印度洋叫「氣旋」）。',
 '1.5℃':'2015 年的《巴黎協定》中，世界各國約定要盡量把全球升溫控制在「比工業革命前高 1.5℃」以內，因為超過越多，熱浪、暴雨、乾旱就越嚴重。2024 年第一次整年超過，但科學家是看 20 年的平均，所以還不算正式突破。',
 '工業革命前':'大約 1850～1900 年，人類還沒有大量燒煤、石油的時候。科學家用那段時間的平均氣溫當作「起點」，來比較現在熱了多少。'};
const Gloss=(()=>{let tip;
  function wrap(html,used){for(const k of Object.keys(GLOSS)){if(used.has(k))continue;const i=html.indexOf(k);if(i<0)continue;used.add(k);html=html.slice(0,i)+`<button class="gterm" data-g="${k}">${k}</button>`+html.slice(i+k.length);}return html;}
  function show(btn){const k=btn.dataset.g;tip.innerHTML=`<b>📖 ${k}</b><br>${GLOSS[k]}`;tip.classList.add('on');const r=btn.getBoundingClientRect(),w=Math.min(340,innerWidth-24);tip.style.width=w+'px';
    tip.style.left=clamp(r.left+r.width/2-w/2,12,innerWidth-w-12)+'px';const h=tip.offsetHeight;tip.style.top=(r.bottom+8+h<innerHeight?r.bottom+8:Math.max(8,r.top-h-8))+'px';}
  function init(box){tip=el('div',{id:'glTip'});document.body.appendChild(tip);
    Object.keys(GLOSS).forEach(k=>box.appendChild(el('button',{class:'chip gterm-chip','data-g':k},k)));
    document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#sg [data-g]');if(b){show(b);e.stopPropagation();return;}if(!e.target.closest('#glTip'))tip.classList.remove('on');},true);
    window.addEventListener('scroll',()=>tip.classList.remove('on'),{passive:true});}
  return {init,wrap};
})();

/* ---- 組裝本頁 ---- */
const World=(()=>{
  let types=new Set(Object.keys(EV_TYPES)),year='all',sel=null,tour=null,chain;
  function list(){return EV_LIST.filter(e=>types.has(e.k)&&(year==='all'||e.y===+year));}
  function apply(){WorldGlobe.setVisible(e=>types.has(e.k)&&(year==='all'||e.y===+year));$('#wgCount').textContent=`地球上有 ${list().length} 個事件`;}
  function card(e){const box=$("#wgCard");
    if(!e){box.innerHTML=`<h3>👆 點地球上的圖示</h3><p>每一個圖示是 2023～2026 年發生的一個有名的氣候事件。點一下，地球會轉過去，這裡會告訴你<b>發生什麼</b>、<b>為什麼</b>，還有<b>和臺灣有什麼關係</b>。</p>
      <div class="legend">${Object.values(EV_TYPES).map(t=>`<span class="lg" style="--c:${t.c}"><i>${t.i}</i>${t.n}</span>`).join('')}</div>`;return;}
    const T=EV_TYPES[e.k],btn=[];if(e.ba)btn.push(`<button class="btn small" data-ba="${e.ba}">📸 看前後對比</button>`);if(e.enso)btn.push(`<button class="btn small alt" data-en="1">🌊 去聖嬰實驗室</button>`);if(e.go)btn.push(`<button class="btn small ghost" data-go="${e.go[0]}">➡ ${e.go[1]}</button>`);
    box.innerHTML=`<div class="evhead"><span class="evico" style="--c:${T.c}">${e.i}</span><div><h3>${e.t}</h3><div class="src">📅 ${e.when}｜📍 ${e.place}｜<span style="color:${T.c};font-weight:bold">${T.n}</span></div></div></div>
      <div class="bignum">${e.big}</div><p class="cmpb">${e.cmp}</p>
      ${(()=>{const u=new Set();return `<p><b>📍 發生什麼事？</b>${Gloss.wrap(e.what,u)}</p><p><b>🔍 為什麼會這樣？</b>${Gloss.wrap(e.why,u)}</p><p class="twb"><b>📍 和臺灣有什麼關係？</b>${Gloss.wrap(e.tw,u)}</p>`;})()}
      <div class="chips" style="margin-top:8px">${btn.join('')}</div>
      <div class="chips" style="margin-top:8px"><button class="btn small ghost" data-nav="-1">◀ 上一個</button><button class="btn small ghost" data-nav="1">下一個 ▶</button></div>`;
    $$('[data-ba]',box).forEach(b=>b.onclick=()=>BeforeAfter.show(b.dataset.ba));$$('[data-en]',box).forEach(b=>b.onclick=()=>{$('#enCard').scrollIntoView({behavior:'smooth',block:'start'});Enso.set(-0.2);});
    $$('[data-go]',box).forEach(b=>b.onclick=()=>show(b.dataset.go));$$('[data-nav]',box).forEach(b=>b.onclick=()=>{stopTour();step(+b.dataset.nav);});}
  function pick(id,fromTour){const e=EV_LIST.find(x=>x.id===id);if(!e)return;if(!fromTour)stopTour();sel=id;WorldGlobe.mark(id);WorldGlobe.flyTo(e.lon,e.lat,TOUCH||innerWidth<700?2.5:2.3);card(e);
    const T=EV_TYPES[e.k];chain.show([{i:e.i,t:`${e.y} ${e.place}`},{i:T.i,t:T.n},{i:'🔍',t:e.enso?'聖嬰現象＋全球暖化':'全球暖化讓極端天氣更常見'},{i:'📍',t:'想想臺灣'}],'這個事件');}
  function step(k){const L=list();if(!L.length)return;let i=L.findIndex(e=>e.id===sel);i=i<0?(k>0?0:L.length-1):(i+k+L.length)%L.length;pick(L[i].id,!!tour);}
  function stopTour(){if(tour){clearInterval(tour);tour=null;$('#wgTour').textContent='▶ 依時間順序看一遍';}}
  function init(){chain=makeChain($('#wgChain'));
    chain.show([{i:'🏭',t:'溫室氣體增加',d:'up'},{i:'🌡️',t:'全球變暖',d:'up'},{i:'🌍',t:'各地的極端天氣更常見',d:'up'}],'為什麼世界各地都出現極端天氣？');
    WorldGlobe.init($('#wgHost'),pick);Stripes.init($('#gsCv'));
    const tb=$('#wgTypes');Object.entries(EV_TYPES).forEach(([k,T])=>{const b=el('button',{class:'chip tchip on',style:`--c:${T.c}`},`${T.i} ${T.n}`);
      b.onclick=()=>{if(types.has(k)&&types.size===Object.keys(EV_TYPES).length){types=new Set([k]);}else if(types.has(k)){types.delete(k);if(!types.size)types=new Set(Object.keys(EV_TYPES));}else types.add(k);
        $$('.tchip',tb).forEach((x,i)=>x.classList.toggle('on',types.has(Object.keys(EV_TYPES)[i])));apply();};tb.appendChild(b);});
    $$('#wgYears .chip').forEach(b=>b.onclick=()=>{$$('#wgYears .chip').forEach(x=>x.classList.remove('on'));b.classList.add('on');year=b.dataset.y;apply();
      const L=list();if(year!=='all'&&L.length)pick(L[0].id);});
    $('#wgTour').onclick=()=>{if(tour){stopTour();return;}$('#wgTour').textContent='⏸ 停止';sel=null;step(1);tour=setInterval(()=>step(1),9000);};
    $('#wgReset').onclick=()=>{stopTour();sel=null;WorldGlobe.mark(null);WorldGlobe.reset();card(null);};
    card(null);apply();
    $$('.bacv').forEach(c=>BeforeAfter.add(c,c.dataset.k));
    Enso.init($('#enCv'),makeChain($('#enChain')),$('#enMap'));Gloss.init($('#glChips'));
    TradeWind.init($('#twdCv'));$$('#twdSteps .chip').forEach(b=>b.onclick=()=>TradeWind.set(+b.dataset.s));$('#twdAuto').onclick=()=>TradeWind.toggle();
    $$('[data-twd]').forEach(b=>b.onclick=()=>$('#twdCard').scrollIntoView({behavior:'smooth',block:'start'}));
    $('#enWind').oninput=e=>Enso.set(+e.target.value/100);$$('#enPre .chip').forEach(b=>b.onclick=()=>Enso.set(+b.dataset.v));}
  function frame(t,dt){WorldGlobe.frame();Enso.frame(t,dt);TradeWind.frame(t,dt);}
  function resize(){WorldGlobe.resize();Stripes.draw();BeforeAfter.redraw();Enso.drawMap();}
  return {init,frame,resize};
})();
