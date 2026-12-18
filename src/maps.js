/* ===== 單元 2：衛星雲圖與地面天氣圖 ===== */
// 臺灣中央山脈（簡化）：給定緯度回傳山脊的經度
function ridgeLon(lat){const P=[[25.1,121.7],[24.4,121.35],[23.6,121.05],[22.8,120.85],[21.9,120.75]];if(lat>=P[0][0])return P[0][1];for(let i=0;i<P.length-1;i++){if(lat<=P[i][0]&&lat>=P[i+1][0])return lerp(P[i][1],P[i+1][1],(P[i][0]-lat)/(P[i][0]-P[i+1][0]));}return 120.75;}
const nearTW=(lo,la)=>lo>119.8&&lo<122.3&&la>21.7&&la<25.5;
const band=(d,w)=>1-smooth(clamp((d-w)/0.35,0,1)); // 邊緣清楚的雲帶
// 預報員挑戰：臺灣常見的代表性天氣
const sm=(x,e0,e1)=>smooth(clamp((x-e0)/(e1-e0),0,1)); // 平滑過渡
const nz=(lo,la,s=0.9,o=7)=>2*Noise.fbm(lo*s+o,la*s+o*0.3,3);  // 大尺度起伏（約 ±0.6），讓邊界自然彎曲
const tex=(lo,la)=>0.62+0.75*(0.5+Noise.fbm(lo*2.4+1,la*2.4,4)); // 雲的紋理（有亮有暗）
const lee=(lo,la,latMax,latMin=21)=>sm(ridgeLon(la)-0.1-lo+0.15*nz(lo,la,1.6,2),-0.05,0.35)*sm(latMax-la+0.25*nz(lo,la,1.2,5),-0.1,0.35)*sm(la-latMin,-0.1,0.3); // 山的西側
const leeE=(lo,la,latMax,latMin=21)=>sm(lo-ridgeLon(la)-0.1+0.15*nz(lo,la,1.6,2),-0.05,0.35)*sm(latMax-la+0.25*nz(lo,la,1.2,5),-0.1,0.35)*sm(la-latMin,-0.1,0.3); // 山的東側
const spiral=(lo,la,cx,cy,R)=>{const dx=lo-cx,dy=la-cy,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);return sm(R-d,-0.3,1.2)*(0.45+0.55*sm(Math.sin(a*2+Math.log(d+0.4)*4.2)+0.35*nz(lo,la,1.5,9),-0.6,0.6));};
// 預報員挑戰：臺灣常見的代表性天氣
const WX_TYPES=[
 {k:'ne',name:'東北季風（大陸冷氣團南下）',months:'約 10 月～隔年 3 月',ans:{臺北:1,宜蘭:1,花蓮:1,臺中:0,臺東:0,高雄:0},
  why:'冷空氣從東北方吹來，碰到山就被抬升形成雲。<b>北部、東北部、東部（迎風面）陰雨</b>，山另一邊的<b>中南部（背風面）多半晴朗</b>。',
  st:()=>({highs:[{lon:114,lat:32,p:1032,r:9}],lows:[{lon:132,lat:30,p:1004,r:5}],fronts:[],scatter:0.06,
   extraCloud:(lo,la)=>{const n=nz(lo,la);
     const north=sm((la-24.6)+0.45*(lo-121.3)*0.5+0.35*n,-0.35,0.35);            // 北部海面與北臺灣
     const east=sm(lo-ridgeLon(la)+0.2+0.25*n,-0.25,0.35)*sm(la-23.1+0.4*n,-0.4,0.4); // 東部迎風面
     const streets=sm(Noise.fbm(lo*0.9+la*1.6,la*3.4-lo*1.2,3)+0.05,0,0.35)*sm(lo-121.2,-0.4,0.8)*sm(la-21.4+0.5*n,-0.4,0.6); // 海上的雲街
     return 1.05*Math.max(north*sm(lo-118.8+0.5*n,-0.5,0.8),east,0.85*streets)*tex(lo,la)-1.2*lee(lo,la,24.45);}})},
 {k:'cold',name:'冷鋒正在通過臺灣',months:'約 10 月～隔年 4 月（課本：3 月 3 日～4 日）',ans:{臺北:1,宜蘭:1,花蓮:1,臺中:1,臺東:0,高雄:0},
  why:'鋒面附近有一條雲帶，<b>北部已經在鋒面後方（雲多、下雨、變冷）</b>，鋒面正經過中部；<b>南部還在鋒面前方</b>，暫時晴朗。',
  st:()=>{const fl=lo=>23.8+(lo-121)*0.35;return {highs:[{lon:115,lat:33,p:1028,r:8}],lows:[{lon:131,lat:30,p:1002,r:4}],fronts:[{type:'cold',pts:[[116.5,fl(116.5)],[119,fl(119)],[121,fl(121)],[123,fl(123)],[125.5,fl(125.5)]],flip:true,width:0.01}],scatter:0.06,
   extraCloud:(lo,la)=>{const d=la-fl(lo)+0.22*nz(lo,la,0.8);const bandV=1.15*sm(d,-0.6,-0.2)*sm(0.9-d,-0.2,0.3);const post=0.95*sm(d,0.2,0.8)*(0.8+0.4*Noise.fbm(lo*1.7+5,la*1.7,3))*sm(26.8-la+0.4*nz(lo,la,1,3),-0.3,0.8);return Math.max(bandV,post)*tex(lo,la);}};}},
 {k:'meiyu',name:'梅雨季的滯留鋒',months:'約 5～6 月',ans:{臺北:0,宜蘭:0,花蓮:1,臺中:1,臺東:1,高雄:1},
  why:'滯留鋒停在<b>臺灣中南部</b>上空，好幾天都陰雨，雨量很多；北部離鋒面比較遠，雲比較少。',
  st:()=>{const fl=lo=>23.2+(lo-121)*0.15+0.18*Math.sin(lo*1.3);return {highs:[{lon:118,lat:30,p:1012,r:6},{lon:126,lat:19,p:1010,r:6}],lows:[],fronts:[{type:'stationary',pts:[[116.5,fl(116.5)],[118,fl(118)],[119.5,fl(119.5)],[121,fl(121)],[122.5,fl(122.5)],[124,fl(124)],[125.5,fl(125.5)]],flip:true,width:0.01}],scatter:0.06,
   extraCloud:(lo,la)=>{const d=Math.abs(la-fl(lo)+0.12*nz(lo,la,0.9));const w=1.25+0.25*nz(lo,la,0.5,4)*sm(Math.abs(lo-121)-1.2,0,0.8);return 1.15*sm(w-d,0,0.25)*tex(lo,la)+0.35*sm(Noise.fbm(lo*2,la*2,3),0.1,0.4)*sm(w+0.8-d,0,0.4);}};}},
 {k:'tyse',name:'颱風在臺灣東南方海上',months:'約 7～10 月（夏、秋）',ans:{臺北:0,宜蘭:0,花蓮:1,臺中:0,臺東:1,高雄:1},
  why:'颱風的螺旋雲帶先碰到<b>東部和南部</b>，那裡開始下雨、風變大；北部和中部還在颱風的外圍，暫時沒有下雨。',
  st:()=>({highs:[{lon:128,lat:28,p:1012,r:7}],lows:[],fronts:[],typhoon:{lon:123.5,lat:21.3,v:42,p:tyP(42),r:0.5,cloudR:1.6},scatter:0.05,
   extraCloud:(lo,la)=>{const s=spiral(lo,la,123.5,21.3,3.3);const coast=sm(3.9-Math.hypot(lo-123.5,la-21.3)+0.3*nz(lo,la),0,0.6);
     return 1.1*Math.max(s,0.8*coast)*tex(lo,la)-1.3*sm(la-24.15+0.35*nz(lo,la,1,4)+0.25*(lo-121),-0.25,0.35)-1.3*lee(lo,la,26,23.25);}})},
 {k:'tyne',name:'颱風在臺灣東北方海上',months:'約 7～10 月（夏、秋）',ans:{臺北:1,宜蘭:1,花蓮:1,臺中:0,臺東:0,高雄:0},
  why:'颱風在東北方，<b>北部和東北部</b>被雲帶籠罩、風雨大；中南部在山的另一邊（背風面），天氣反而比較好，有時還很悶熱。',
  st:()=>({highs:[{lon:130,lat:22,p:1012,r:8}],lows:[],fronts:[],typhoon:{lon:123.7,lat:25.9,v:40,p:tyP(40),r:0.5,cloudR:1.6},scatter:0.05,
   extraCloud:(lo,la)=>{const s=spiral(lo,la,123.7,25.9,3.1);const near=sm(3.4-Math.hypot(lo-123.7,la-25.9)+0.3*nz(lo,la),0,0.6);
     return 1.15*Math.max(s,0.8*near)*tex(lo,la)-1.4*lee(lo,la,24.5)-1.4*sm(23.35-la+0.35*nz(lo,la,1,4),-0.25,0.35);}})},
 {k:'sw',name:'西南氣流',months:'約 5～8 月（梅雨季或颱風離開後）',ans:{臺北:0,宜蘭:0,花蓮:0,臺中:1,臺東:0,高雄:1},
  why:'從西南方海上吹來又暖又溼的風，碰到山被抬升，<b>中南部（迎風面）容易下大雨</b>；<b>東部在山的背風面</b>，天氣晴朗。',
  st:()=>({highs:[{lon:132,lat:22,p:1010,r:8}],lows:[{lon:117,lat:27,p:998,r:4}],fronts:[],scatter:0.05,
   extraCloud:(lo,la)=>{const n=nz(lo,la);const west=sm(ridgeLon(la)+0.05-lo+0.2*n,-0.2,0.35)*sm(24.6-la-0.35*(lo-120.5)+0.35*n,-0.3,0.35)*sm(la-20.9+0.4*n,-0.4,0.5);
     const sea=sm(Noise.fbm(lo*1.1+la*0.9,la*2.8-lo*0.7,3)+0.1,0,0.35)*sm(120.4-lo+0.4*n,-0.4,0.8)*sm(24.2-la+0.4*n,-0.4,0.6);
     return 1.1*Math.max(west,0.85*sea)*tex(lo,la)-1.3*leeE(lo,la,26);}})},
 {k:'high',name:'太平洋高氣壓籠罩（夏天）',months:'約 7～8 月',ans:{臺北:0,宜蘭:0,花蓮:0,臺中:0,臺東:0,高雄:0},
  why:'太平洋高氣壓籠罩臺灣，空氣往下沉，<b>各地晴朗炎熱</b>。不過午後山區常因為太陽曬熱、空氣上升，形成<b>午後雷陣雨</b>（看看山上的小雲）。',
  st:()=>({highs:[{lon:126,lat:25,p:1016,r:9}],lows:[],fronts:[],scatter:0.04,
   extraCloud:(lo,la)=>{const d=Math.abs(lo-ridgeLon(la)+0.08*nz(lo,la,2,3));return 0.95*sm(0.26-d,0,0.12)*sm(la-22.3,0,0.3)*sm(24.8-la,0,0.3)*Math.max(0,0.25+Noise.fbm(lo*6,la*6,2))-0.4;}})}
];
const Charts=(()=>{
  let mapEA,mapTW,map,chain,info,scen='a',day=0,flash=null,flashT=0,game=null,lastType=-1;
  const CITIES6=['臺北','宜蘭','花蓮','臺中','臺東','高雄'];
  function init(cv,cb,ib){mapEA=new WeatherMap(cv);mapTW=new WeatherMap(cv,{box:[116.8,125.6,20.6,26.9]});mapEA.cityList=['臺北','臺中','高雄'];mapTW.cityList=CITIES6;map=mapEA;chain=cb;info=ib;setScen('a');}
  function setScen(s){scen=s;day=0;game=null;flash=null;$('#cDay').value=0;map=s==='c'?mapTW:mapEA;
    $$('#cScen .chip').forEach(b=>b.classList.toggle('on',b.dataset.s===s));$$('#cSym .sym').forEach(b=>b.classList.remove('on'));
    $('#cDayBox').style.display=s==='a'?'':'none';$('#cGame').style.display=s==='c'?'':'none';
    if(s==='a'){setView('sat');update();
      info.innerHTML='<h4>看雲圖猜天氣：2 月 27 日 → 2 月 28 日（依課本情境模擬）</h4><p>拖動下方的「日期」滑桿，看看臺灣上空的雲層怎麼變化。<br>雲圖上<b>白色</b>的地方有雲，<b>容易陰天或下雨</b>；看得到地面（深色）的地方<b>雲少、天氣晴朗</b>。</p>';
      chain.show([{i:'🛰️',t:'觀察衛星雲圖'},{i:'☁️',t:'臺灣上空雲層變少',d:'down'},{i:'☀️',t:'隔天可能轉晴'}],'用雲圖預測天氣');}
    if(s==='b'){demoB();setView('blend');$('#cBlend').value=0.5;map.blend=0.5;
      info.innerHTML='<h4>同一時間的衛星雲圖和地面天氣圖（依課本 4 月 10 日情境模擬）</h4><p>拖動「疊圖」滑桿，把兩張圖疊在一起。你會發現：地面天氣圖上<b>畫著鋒面符號的地方</b>，在衛星雲圖上通常就是<b>雲層較多</b>的區域。</p>';
      chain.show([{i:'🗺️',t:'天氣圖上有鋒面'},{i:'🛰️',t:'雲圖上同一位置雲多'},{i:'🌧️',t:'那裡容易下雨'}],'兩種圖比一比');}
    if(s==='c'){newGame();}
  }
  function demoB(){mapEA.state={highs:[{lon:110,lat:36,p:1018,r:9},{lon:147,lat:30,p:1016,r:9},{lon:114,lat:21.5,p:1012,r:5}],lows:[{lon:128,lat:39,p:1002,r:5},{lon:103,lat:30,p:1006,r:4}],
        fronts:[{type:'cold',pts:[[128,39],[125,35],[121,31.5],[116,29.5],[111,28.8]],flip:true,width:1.3},{type:'warm',pts:[[128,39],[132,37.5],[136,35.5],[139,33.5]],flip:false,width:1.6}],scatter:0.6,cityMarks:true};}
  function update(){const d=day;const la=24.5-d*6;
    mapEA.state={highs:[{lon:112+d*6,lat:33-d*4,p:1026-d*2,r:8}],lows:[{lon:140+d*4,lat:34-d*2,p:1004,r:4}],
      fronts:[{type:'cold',pts:[[140+d*4,34-d*2],[132+d*6,29.5-d*4],[124+d*7,la+0.5],[115+d*8,la-1.5],[108+d*8,la-2.5]],flip:true,width:1.7}],scatter:0.35,cityMarks:true};
    $('#cDayv').textContent=d<0.5?'2 月 27 日':'2 月 28 日';}
  function setView(v){map.mode=v;$$('#cView .chip').forEach(b=>b.classList.toggle('on',b.dataset.v===v));$('#cBlendBox').style.display=v==='blend'?'':'none';if(v==='blend')map.blend=+$('#cBlend').value;}
  const SYM={
    H:['高氣壓中心（H）','在這個範圍內的氣壓比周圍高，<b>越接近中心氣壓越高</b>。高氣壓籠罩的地方，天氣通常比較晴朗。'],
    L:['低氣壓中心（L）','在這個範圍內的氣壓比周圍低，<b>越接近中心氣壓越低</b>。低氣壓附近空氣上升，容易形成雲和雨。'],
    iso:['等壓線','把<b>氣壓值相同</b>的點連起來形成的封閉曲線，氣壓單位是<b>百帕</b>。相鄰兩條線通常相差 4 百帕；線越密，風越強。'],
    cold:['冷鋒','<b>冷氣團勢力較強</b>，往暖氣團推擠，迫使暖氣團後退。三角形尖端指向鋒面移動的方向。冷鋒通過的地區雲多、容易下雨，<b>氣溫會降低</b>。'],
    warm:['暖鋒','<b>暖氣團勢力較強</b>，往冷氣團推擠，迫使冷氣團後退。半圓形指向鋒面移動的方向。暖鋒通過的地區，<b>氣溫會升高</b>。'],
    stat:['滯留鋒','冷、暖氣團<b>勢均力敵</b>、互相推擠，鋒面在原地徘徊。常帶來<b>陰雨連綿</b>的天氣。每年 5、6 月的梅雨季就是滯留鋒造成的。'],
    occ:['囚錮鋒（課本補充）','移動比較快的冷鋒<b>追上暖鋒</b>時形成，用<b>紫色</b>的三角形和半圓交錯表示。囚錮鋒所在的地區冷暖溫差不明顯，雲量和降雨會逐漸減少。'],
    ty:['颱風','在地面天氣圖上是<b>等壓線非常密集的低氣壓</b>，用颱風符號標示中心；在衛星雲圖上是<b>螺旋狀的濃密雲團</b>。']};
  function showSym(k){const[t,d]=SYM[k];scen='sym';game=null;map=mapEA;
    $$('#cScen .chip').forEach(b=>b.classList.remove('on'));$('#cDayBox').style.display='none';$('#cGame').style.display='none';
    $$('#cSym .sym').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
    info.innerHTML=`<h4>📖 符號圖鑑：${t}</h4><p>${d}</p><p class="src">地圖上閃爍的地方就是這個符號。想回到活動，請點上方的活動按鈕。</p>`;
    if(k==='stat'){mapEA.state={highs:[{lon:113,lat:36,p:1018,r:8},{lon:140,lat:20,p:1012,r:8}],lows:[],fronts:[{type:'stationary',pts:[[106,23],[113,24],[121,25],[130,27.5],[140,30.5]],flip:true,width:1.8}],scatter:0.4,cityMarks:true};}
    else if(k==='ty'){mapEA.state={highs:[{lon:140,lat:30,p:1014,r:10}],lows:[],fronts:[],typhoon:{lon:128,lat:21,p:945,v:43,r:0.9,cloudR:4.5},scatter:0.4,cityMarks:true};}
    else if(k==='occ'){mapEA.state={highs:[{lon:112,lat:34,p:1020,r:8}],lows:[{lon:129,lat:41,p:996,r:5}],fronts:[{type:'occluded',pts:[[129,41],[131.5,39.5],[134.5,37.5]],flip:false,width:1.4},{type:'cold',pts:[[134.5,37.5],[131,33],[126,29.5],[120,27.5]],flip:true,width:1.3},{type:'warm',pts:[[134.5,37.5],[138,36],[142,34.5]],flip:false,width:1.4}],scatter:0.4,cityMarks:true};}
    else demoB();
    setView('chart');flash=k;flashT=0;chain.show([{i:'📖',t:'看符號'},{i:'🗺️',t:'在天氣圖上找到它'},{i:'🛰️',t:'切換雲圖看那裡的天氣'}],'符號圖鑑');}
  function drawFlash(ctx,m){if(!flash||scen!=='sym')return;flashT+=0.016;if(flashT>5){flash=null;return;}const a=0.5+0.5*Math.sin(flashT*6);ctx.save();ctx.strokeStyle=`rgba(255,160,0,${a})`;ctx.lineWidth=Math.max(4,m.W/150);
    const ring=(lo,la,r)=>{ctx.beginPath();ctx.arc(m.px(lo),m.py(la),r*m.scale,0,7);ctx.stroke();};
    const s=m.state;if(flash==='H')s.highs.forEach(h=>ring(h.lon,h.lat,1.8));if(flash==='L')s.lows.forEach(h=>ring(h.lon,h.lat,1.8));
    if(flash==='ty'&&s.typhoon)ring(s.typhoon.lon,s.typhoon.lat,2.2);
    const want={cold:'cold',warm:'warm',stat:'stationary',occ:'occluded'}[flash];
    if(want)for(const f of s.fronts){if(f.type===want){ctx.beginPath();f.pts.forEach(([lo,la],i)=>{const x=m.px(lo),y=m.py(la);i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.lineWidth=Math.max(18,m.W/40);ctx.strokeStyle=`rgba(255,180,0,${a*0.35})`;ctx.stroke();}}
    ctx.restore();}
  // 預報員挑戰（臺灣周邊地圖）
  function newGame(){map=mapTW;setView('sat');let k;do{k=Math.floor(Math.random()*WX_TYPES.length);}while(k===lastType&&WX_TYPES.length>1);lastType=k;
    const T=WX_TYPES[k];mapTW.state=Object.assign({cityMarks:true},T.st());game={type:T,answers:{},revealed:false,t:performance.now()/1000};
    info.innerHTML='<h4>🎯 預報員挑戰（臺灣附近的衛星雲圖）</h4><p>只看衛星雲圖，猜猜看這 6 個地方現在是<b>晴天</b>還是<b>陰雨</b>？<br>提示：白色的雲蓋住的地方比較可能陰雨；也想一想<b>山的哪一邊</b>比較容易下雨。</p>';
    const box=$('#cGameQ');box.innerHTML='';CITIES6.forEach(c=>{const row=el('div',{class:'grow'},`<b>${c}</b>`);['☀️ 晴','🌧️ 陰雨'].forEach((o,i)=>{const b=el('button',{class:'chip'},o);b.onclick=()=>{if(game.revealed)return;game.answers[c]=i;$$('button',row).forEach(x=>x.classList.remove('on'));b.classList.add('on');};row.appendChild(b);});box.appendChild(row);});
    $('#cGameR').innerHTML='';chain.show([{i:'🛰️',t:'看雲在哪裡'},{i:'⛰️',t:'想想山的迎風面、背風面'},{i:'🌦️',t:'判斷各地天氣'}],'預報員的思考步驟');}
  function reveal(){if(!game)return;game.revealed=true;let ok=0;const T=game.type;const res=CITIES6.map(c=>{const truth=T.ans[c];const g=game.answers[c];if(g===truth)ok++;return `${c}：${truth?'🌧️ 陰雨':'☀️ 晴'}${g==null?'（未作答）':g===truth?' ✅':' ❌'}`;});
    $('#cGameR').innerHTML=`<p>${res.join('　')}</p><p><b>答對 ${ok} ／ 6</b>　${ok===6?'太厲害了，你是小小氣象預報員！':''}</p><div class="tyc"><b>這是「${T.name}」</b>　<span class="tag">常見：${T.months}</span><p>${T.why}</p></div>`;
    setView('blend');$('#cBlend').value=0.55;map.blend=0.55;
    chain.show([{i:'🛰️',t:'雲圖上的雲層'},{i:'🗺️',t:'對照天氣圖的鋒面、高低氣壓'},{i:'⛰️',t:'山的迎風面、背風面'},{i:'🌦️',t:'各地天氣'}],'預報員的思考步驟');}
  function cloudAt(c){const[lo,la]=CITIES[c];let v=0;for(let dx=-0.06;dx<=0.061;dx+=0.06)for(let dy=-0.06;dy<=0.061;dy+=0.06)v+=mapTW.cloud(lo+dx,la+dy,game?game.t:0);return v/9;}
  function frame(t){if(fitCanvas(map.cv)){mapEA.resize();mapTW.resize();}map.overlays=[drawFlash];map.draw(scen==='c'&&game?game.t:t);}
  return {init,setScen,setView,showSym,frame,newGame,reveal,cloudAt,set day(v){day=v;update();},set blend(v){map.blend=v;},get map(){return map},get game(){return game},WX_TYPES};
})();

/* ===== 單元 3：氣團與鋒面（鋒面由兩個氣團的勢力範圍決定） ===== */
const Fronts=(()=>{
  let map,xs,xctx,chain,info,scen='free',S=null,hours=0,play=false,lastType='',rain={},drag=null,showMass=true,massCv=null,front=[],frontType='stationary',userTouched=false;
  const ST=['臺北','宜蘭','臺中','高雄'];
  const SCEN={
    free:{months:'任何季節都可以試試看',date:[4,15],C:{lon:113,lat:40,S:5},W:{lon:140,lat:22,S:5},lows:[],drift:{C:[0.05,-0.05],W:[-0.02,0.015]},T:null,
      txt:'<h4>自由實驗</h4><p>調整<b>大陸冷氣團</b>和<b>太平洋暖氣團</b>的勢力，也可以<b>拖曳地圖上的 H 和 L</b>（滑鼠或手指都可以），看看鋒面會停在哪裡、變成哪一種鋒面。按「播放」看時間往前走。</p>'},
    coldpass:{months:'約 10 月～隔年 4 月（課本例子：3 月 3 日～4 日）',date:[3,3],C:{lon:104,lat:44,S:7.5},W:{lon:143,lat:19,S:4},lows:[{lon:134,lat:37,p:1002,r:4}],drift:{C:[0.14,-0.14],W:[0.01,0]},T:{臺北:[24.6,20.6],宜蘭:[24.4,21.8],臺中:[26.0,22.2],高雄:[27.0,23.8]},
      txt:'<h4>冷鋒過境（課本 3 月 3 日 → 3 月 4 日）</h4><p>移動性的<b>大陸冷高壓</b>從華北往東南移動，冷氣團勢力較強，冷鋒<b>往南移動</b>，鋒面北端連著日本附近的低氣壓。按「播放」：冷鋒通過前較溫暖，經過時雲多下雨，<b>通過後氣溫下降</b>。</p><table class="mini"><tr><th>地區</th><th>3/3 全日平均</th><th>3/4 全日平均</th></tr><tr><td>臺北</td><td>23.5℃</td><td>21.1℃</td></tr><tr><td>臺中</td><td>25.1℃</td><td>22.9℃</td></tr><tr><td>宜蘭</td><td>23.7℃</td><td>22.4℃</td></tr></table><p class="src">表格數值取自課本第 29 頁（中央氣象署觀測）。</p>'},
    meiyu:{months:'約 5～6 月',date:[6,2],C:{lon:115,lat:34,S:5},W:{lon:137,lat:19,S:5},lows:[{lon:129,lat:28.5,p:1004,r:3}],drift:{C:[0,0],W:[0,0]},osc:true,T:{臺北:[29,26.5],宜蘭:[28,26],臺中:[30,27.5],高雄:[31,28.5]},type:'stationary',
      txt:'<h4>梅雨季的滯留鋒（課本 6 月 2 日～6 月 4 日）</h4><p>春夏交替時，北方的冷氣團和南方的<b>太平洋暖氣團勢均力敵</b>，鋒面在華南、臺灣到日本南方一帶徘徊，鋒面上還常有小低氣壓。好幾天<b>陰晴不定、經常下雨</b>，叫做<b>梅雨季節</b>，也是臺灣重要的水源。</p>'},
    warmpass:{months:'臺灣少見；春季常出現在日本、韓國附近',date:[4,15],C:{lon:128,lat:45,S:4},W:{lon:136,lat:23,S:7},lows:[{lon:118,lat:36,p:1000,r:4}],drift:{C:[0.03,0.02],W:[-0.02,0.05]},T:null,type:'warm',
      txt:'<h4>暖鋒北上（臺灣較少見）</h4><p><b>臺灣很少受到暖鋒直接影響</b>，暖鋒常出現在<b>日本、韓國附近</b>，連在低氣壓的東側。暖氣團勢力較強，把冷氣團往北推，暖鋒<b>往北移動</b>，通過的地方<b>氣溫會升高</b>。這裡用韓國、日本的例子示範。</p>'},
    winter:{months:'約 12 月～隔年 2 月（東北季風約 10 月～隔年 3 月）',date:[1,10],C:{lon:108,lat:43,S:10},W:{lon:150,lat:16,S:2},lows:[{lon:151,lat:46,p:992,r:6}],drift:{C:[0.03,-0.02],W:[0,0]},T:{臺北:[19,13],宜蘭:[19,14],臺中:[21,15],高雄:[24,18]},type:'cold',
      txt:'<h4>冬季：大陸冷氣團、東北季風</h4><p>冬天<b>蒙古、西伯利亞一帶有很強的冷高壓</b>，東方海上有低氣壓，等壓線變成東北—西南走向，吹<b>東北季風</b>。冷氣團勢力遠比暖氣團強，鋒面被推到很南邊，臺灣<b>氣溫下降</b>；北部、東北部在迎風面，常常<b>溼冷下雨</b>，中南部多半晴朗。</p>'},
    summer:{months:'約 7～8 月',date:[7,20],C:{lon:115,lat:48,S:2},W:{lon:140,lat:29,S:9},lows:[{lon:106,lat:30,p:998,r:6}],drift:{C:[0.02,0],W:[0,0]},T:{臺北:[33,30],宜蘭:[32,29],臺中:[33,30],高雄:[32,29]},type:'stationary',
      txt:'<h4>夏季：太平洋暖氣團（太平洋高壓）</h4><p>夏天<b>太平洋高氣壓往西伸展</b>，籠罩臺灣，大陸上反而因為很熱形成<b>低氣壓</b>。暖氣團勢力很強，鋒面被推到日本北方，臺灣<b>炎熱、潮溼</b>，常有午後雷陣雨。</p>'}};
  function init(cv,xcv,cb,ib){map=new WeatherMap(cv,{box:[100,152,8,50]});map.cityList=ST;xs=xcv;xctx=xs.getContext('2d');chain=cb;info=ib;massCv=document.createElement('canvas');
    cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);window.addEventListener('pointerup',()=>{if(drag){drag=null;map.showProbe=true;}});
    setScen('free');}
  function R(h,isC){return isC?9+h.S*0.9:11+h.S*1.1;}
  function phi(lon,lat){const c=S.C,w=S.W;const dc=((lon-c.lon)**2+(lat-c.lat)**2)/R(c,1)**2,dw=((lon-w.lon)**2+(lat-w.lat)**2)/R(w,0)**2;return c.S*Math.exp(-dc)-w.S*Math.exp(-dw)+0.12*(lat-30);}
  function setScen(s){scen=s;const c=SCEN[s];S={C:{...c.C},W:{...c.W},lows:c.lows.map(l=>({...l}))};hours=0;play=false;rain={};ST.forEach(k=>rain[k]=0);userTouched=false;lastType='';
    $('#fCold').value=S.C.S;$('#fWarm').value=S.W.S;info.innerHTML=c.txt+`<p><span class="tag">📅 常見月份：${c.months}</span></p>`;updPlay();
    $$('#fScen .chip').forEach(b=>b.classList.toggle('on',b.dataset.s===s));build();stations();}
  function build(){
    // 1) 找鋒面：冷暖場 phi = 0 的等值線
    const [x0,x1,y0,y1]=map.box;const nx=90,ny=80;const G=[];for(let j=0;j<=ny;j++){G.push([]);for(let i=0;i<=nx;i++)G[j].push(phi(x0+(x1-x0)*i/nx,y0+(y1-y0)*j/ny));}
    const segs=[];const P=(i,j)=>[x0+(x1-x0)*i/nx,y0+(y1-y0)*j/ny];
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=G[j][i],b=G[j][i+1],c=G[j+1][i+1],d=G[j+1][i];const pts=[];
      const e=(p,q,A,B)=>{if((p<0)!==(q<0)){const t=p/(p-q);pts.push([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t]);}};
      e(a,b,P(i,j),P(i+1,j));e(b,c,P(i+1,j),P(i+1,j+1));e(d,c,P(i,j+1),P(i+1,j+1));e(a,d,P(i,j),P(i,j+1));
      if(pts.length>=2)segs.push([pts[0],pts[1]]);if(pts.length===4)segs.push([pts[2],pts[3]]);}
    // 串成折線
    const key=p=>p[0].toFixed(4)+','+p[1].toFixed(4);const adj=new Map();segs.forEach((s,k)=>{for(const p of s){const kk=key(p);if(!adj.has(kk))adj.set(kk,[]);adj.get(kk).push(k);}});
    const used=new Set();let best=[];
    for(let k=0;k<segs.length;k++){if(used.has(k))continue;used.add(k);let line=[segs[k][0],segs[k][1]];
      for(const dir of [1,0]){let guard=0;while(guard++<5000){const end=dir?line[line.length-1]:line[0];const nb=(adj.get(key(end))||[]).find(n=>!used.has(n));if(nb==null)break;used.add(nb);const s=segs[nb];const nxt=key(s[0])===key(end)?s[1]:s[0];if(dir)line.push(nxt);else line.unshift(nxt);}}
      if(line.length>best.length)best=line;}
    // 平滑、抽稀
    // 冷暖場整片同號時找不到鋒面線（best 少於 2 點），不畫鋒面，避免後面讀到 undefined 而當掉
    let pts=best.length<2?[]:best.filter((p,i)=>i%2===0||i===best.length-1);for(let it=0;it<2&&pts.length>=2;it++){const q=[pts[0]];for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]];q.push([a[0]*0.75+b[0]*0.25,a[1]*0.75+b[1]*0.25],[a[0]*0.25+b[0]*0.75,a[1]*0.25+b[1]*0.75]);}q.push(pts[pts.length-1]);pts=q;}
    if(pts.length&&pts[0][0]>pts[pts.length-1][0])pts.reverse();
    front=pts.filter((p,i)=>i%3===0||i===pts.length-1);
    // 2) 鋒面種類
    const c=SCEN[scen];const d=S.C.S-S.W.S;frontType=(!userTouched&&c.type)?c.type:(d>1?'cold':d<-1?'warm':'stationary');
    // 3) 地圖狀態
    const lows=S.lows.map(l=>({...l}));
    map.state={highs:[{lon:S.C.lon,lat:S.C.lat,p:1012+S.C.S*2.3,r:R(S.C,1)*0.62,tag:'c'},{lon:S.W.lon,lat:S.W.lat,p:1006+S.W.S*1.4,r:R(S.W,0)*0.62,tag:'w'}],lows,
      fronts:front.length>3?[{type:frontType,pts:front,width:frontType==='stationary'?1.6:1.3,field:true}]:[],scatter:0.25,cityMarks:true};
    drawMass();
    if(frontType!==lastType){lastType=frontType;
      if(frontType==='cold')chain.show([{i:'🥶',t:'冷氣團勢力較強',d:'up'},{i:'⬇️',t:'冷鋒往南移'},{i:'🌧️',t:'經過時雲多、下雨'},{i:'🌡️',t:'通過後氣溫下降',d:'down'}],'冷氣團 ＞ 暖氣團');
      if(frontType==='warm')chain.show([{i:'🥵',t:'暖氣團勢力較強',d:'up'},{i:'⬆️',t:'暖鋒往北移'},{i:'🌦️',t:'經過時有雲雨'},{i:'🌡️',t:'通過後氣溫升高',d:'up'}],'暖氣團 ＞ 冷氣團');
      if(frontType==='stationary')chain.show([{i:'⚖️',t:'冷、暖氣團勢均力敵'},{i:'↔️',t:'鋒面原地徘徊'},{i:'🌧️',t:'連續多天下雨'},{i:'💧',t:'雨量越積越多',d:'up'}],'勢均力敵');}}
  function drawMass(){const W=map.W,H=map.H;const cw=Math.ceil(W/6),ch=Math.ceil(H/6);massCv.width=cw;massCv.height=ch;const c=massCv.getContext('2d');const img=c.createImageData(cw,ch);const D=img.data;
    for(let j=0;j<ch;j++){const la=map.lat(j*6+3);for(let i=0;i<cw;i++){const lo=map.lon(i*6+3);const v=phi(lo,la);const k=(j*cw+i)*4;
      if(v>0){D[k]=40;D[k+1]=110;D[k+2]=235;D[k+3]=clamp(v/3.5,0,1)*120;}else{D[k]=255;D[k+1]=120;D[k+2]=40;D[k+3]=clamp(-v/3.5,0,1)*120;}}}
    c.putImageData(img,0,0);}
  function overlay(ctx,m){
    if(showMass){ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(massCv,0,0,m.W,m.H);ctx.restore();}
    // 鋒面（依冷暖場決定符號朝向）
    if(front.length>3){const scr=front.map(([lo,la])=>[m.px(lo),m.py(la)]);drawFrontField(ctx,scr,frontType,Math.max(9,m.W/55),(x,y)=>phi(m.lon(x),m.lat(y)));}
    // 可拖曳的把手與氣團名稱
    const fs=Math.max(13,m.W/60);ctx.font=`bold ${fs}px sans-serif`;
    const pill=(x,y,t,col)=>{const w=ctx.measureText(t).width+14;ctx.fillStyle=col;roundRect(ctx,x-w/2,y-fs,w,fs*1.5,fs*0.6);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(t,x,y+fs*0.2);ctx.textAlign='left';};
    const hd=(lo,la,col)=>{ctx.save();ctx.setLineDash([5,4]);ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(m.px(lo),m.py(la),fs*2.1,0,7);ctx.stroke();ctx.restore();};
    hd(S.C.lon,S.C.lat,'#1f5fd6');hd(S.W.lon,S.W.lat,'#e8590c');S.lows.forEach(l=>hd(l.lon,l.lat,'#d12a2a'));
    pill(m.px(S.C.lon),m.py(S.C.lat)-fs*2.8,'大陸冷氣團','#1f5fd6');pill(m.px(S.W.lon),m.py(S.W.lat)-fs*2.8,'太平洋暖氣團','#e8590c');
    if(!drag&&hours===0){ctx.fillStyle='rgba(0,0,0,.55)';const t='✋ 可以拖曳 H 和 L 改變位置';const w=ctx.measureText(t).width+16;roundRect(ctx,8,8,w,fs*1.7,8);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(t,16,8+fs*1.2);}}
  function evPos(e){const r=map.cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*map.cv.width,(e.clientY-r.top)/r.height*map.cv.height];}
  function down(e){const[x,y]=evPos(e);const cand=[S.C,S.W,...S.lows];let best=null,bd=1e9;for(const h of cand){const d=Math.hypot(map.px(h.lon)-x,map.py(h.lat)-y);if(d<bd){bd=d;best=h;}}
    if(best&&bd<map.W/18){drag=best;map.showProbe=false;e.preventDefault();map.cv.setPointerCapture&&map.cv.setPointerCapture(e.pointerId);}}
  function move(e){if(!drag)return;const[x,y]=evPos(e);const[x0,x1,y0,y1]=map.box;drag.lon=clamp(map.lon(x),x0+1,x1-1);drag.lat=clamp(map.lat(y),y0+1,y1-1);userTouched=true;build();stations();}
  function fLat(lon){let best=null;for(let i=0;i<front.length-1;i++){const[a,b]=[front[i],front[i+1]];if((a[0]-lon)*(b[0]-lon)<=0&&a[0]!==b[0]){const la=a[1]+(b[1]-a[1])*(lon-a[0])/(b[0]-a[0]);if(best==null||Math.abs(la-24)<Math.abs(best-24))best=la;}}return best;}
  function stationTemp(k){const[lo,la]=CITIES[k];const v=phi(lo,la);const kc=smooth(clamp(v*0.9+0.5,0,1));const c=SCEN[scen];
    let wT,cT;if(c.T&&!userTouched){[wT,cT]=c.T[k];}else{const mo=c.date[0];const sb=mo<=2||mo===12?20:mo>=6&&mo<=9?31:26;wT=sb+(S.W.S-5)*0.4;cT=wT-2.5-S.C.S*0.7;}
    return lerp(wT,cT,kc);}
  function wx(k){const[lo,la]=CITIES[k];const d=front.length?Math.min(...front.slice(0,-1).map((p,i)=>distToLine(lo,la,[p,front[i+1]]))):9;const v=phi(lo,la);
    if(d<0.8)return{ic:frontType==='stationary'?'🌧️':'🌦️',rain:(frontType==='stationary'?5.5:frontType==='cold'?4:2.5)*(1-d/0.8)+0.5,why:'鋒面附近'};
    if(v>0.6&&S.C.S>=7&&(k==='臺北'||k==='宜蘭'))return{ic:'🌧️',rain:1.2,why:'東北季風迎風面'};
    return{ic:v>0?'🌥️':'☀️',rain:0,why:v>0?'冷氣團籠罩':'暖氣團籠罩'};}
  function stations(){const box=$('#fStations');box.innerHTML=ST.map(k=>{const w=wx(k);const T=stationTemp(k);
    return `<div class="stn"><b>${k}</b><span class="ico">${w.ic}</span><span class="tmp">${T.toFixed(1)}℃</span><span class="rn">${w.why}</span><span class="rn">累積雨量 ${Math.round(rain[k])} 毫米</span></div>`;}).join('');
    const c=SCEN[scen];const dd=new Date(2025,c.date[0]-1,c.date[1],0);dd.setHours(dd.getHours()+hours);
    $('#fTime').textContent=`${dd.getMonth()+1} 月 ${dd.getDate()} 日 ${String(dd.getHours()).padStart(2,'0')} 時`+(hours?`（經過 ${Math.floor(hours/24)} 天 ${hours%24} 小時）`:'');
    $('#fType').innerHTML=`現在的鋒面：<b style="color:${frontType==='cold'?'#1f5fd6':frontType==='warm'?'#d8262b':'#8a3ab9'}">${frontType==='cold'?'冷鋒':frontType==='warm'?'暖鋒':'滯留鋒'}</b>`;}
  let acc=0;
  function tick(dt){if(!play)return;acc+=dt;while(acc>0.12){acc-=0.12;hours++;const c=SCEN[scen];
      S.C.lon+=c.drift.C[0];S.C.lat+=c.drift.C[1];S.W.lon+=c.drift.W[0];S.W.lat+=c.drift.W[1];
      if(c.osc)S.C.lat+=Math.sin(hours/10)*0.06;
      S.lows.forEach(l=>{if(scen==='coldpass'){l.lon+=0.06;l.lat+=0.01;}if(scen==='warmpass'){l.lon+=0.05;l.lat+=0.02;}});
      build();for(const k of ST){rain[k]+=wx(k).rain*(0.6+Math.random()*0.8);}
      if(hours>=72){play=false;updPlay();}stations();}}
  function updPlay(){$('#fPlay').textContent=play?'⏸ 暫停':'▶ 播放（每秒約 8 小時）';}
  function drawX(){fitCanvas(xs);const W=xs.width,H=xs.height,c=xctx;c.clearRect(0,0,W,H);c.save();c.scale(W/800,H/260);
    const tp=frontType;const X=la=>(la-14)/(38-14)*800;let fl=fLat(121);if(fl==null){fl=phi(121,24)>0?14:38;}
    const g=c.createLinearGradient(0,0,0,220);g.addColorStop(0,'#bfe0ff');g.addColorStop(1,'#eaf5ff');c.fillStyle=g;c.fillRect(0,0,800,220);
    c.fillStyle='rgba(255,150,80,.28)';c.fillRect(0,0,800,220);
    const fx=X(fl);c.fillStyle='rgba(60,120,230,.55)';c.beginPath();c.moveTo(fx,220);
    if(tp==='cold'){c.bezierCurveTo(fx+10,150,fx+40,110,fx+130,70);}else{c.lineTo(fx+(tp==='warm'?400:200),220-(tp==='warm'?100:120));}
    c.lineTo(800,40);c.lineTo(800,220);c.closePath();c.fill();
    const cl=(x,y,r)=>{c.fillStyle='rgba(255,255,255,.95)';for(let i=0;i<4;i++){c.beginPath();c.arc(x+(i-1.5)*r*0.8,y-Math.sin(i)*r*0.4,r*0.6,0,7);c.fill();}};
    if(fx>-50&&fx<850){if(tp==='cold'){cl(fx+10,120,40);cl(fx+30,80,35);}else for(let i=0;i<5;i++)cl(fx+30+i*70,190-i*28,26);
      c.strokeStyle='#3b82f6';c.lineWidth=2;const rx0=tp==='cold'?fx-30:fx;const rx1=tp==='cold'?fx+60:fx+220;for(let x=rx0;x<rx1;x+=12){c.beginPath();c.moveTo(x,150+(x%24));c.lineTo(x-4,165+(x%24));c.stroke();}}
    c.fillStyle='#7a9a5a';c.fillRect(0,220,800,40);
    const tw=X(23.7);c.fillStyle='#2e7d32';c.fillRect(X(22),216,X(25.3)-X(22),8);c.fillStyle='#fff';c.font='bold 16px sans-serif';c.fillText('臺灣',tw-16,248);
    c.fillStyle='#1d3f8a';c.font='bold 18px sans-serif';c.fillText('冷氣團（北方）',640,70);c.fillStyle='#a3410f';c.fillText('暖氣團（南方）',20,62);
    const arr=(x,y,dir,len,col)=>{c.strokeStyle=col;c.fillStyle=col;c.lineWidth=8;c.beginPath();c.moveTo(x,y);c.lineTo(x+dir*len,y);c.stroke();c.beginPath();c.moveTo(x+dir*(len+18),y);c.lineTo(x+dir*len,y-12);c.lineTo(x+dir*len,y+12);c.fill();};
    const ax=clamp(fx,120,680);arr(ax+200,180,-1,20+S.C.S*10,'#1f5fd6');arr(ax-200,180,1,20+S.W.S*10,'#d8262b');
    c.fillStyle='#333';c.font='14px sans-serif';c.fillText('← 南',8,212);c.fillText('北 →',750,212);
    c.fillStyle='#111';c.font='bold 16px sans-serif';c.fillText((tp==='cold'?'冷鋒：冷空氣像楔子鑽到暖空氣下方，暖空氣被迫快速上升':tp==='warm'?'暖鋒：暖空氣沿著冷空氣緩緩爬升':'滯留鋒：冷暖空氣互相推擠，鋒面停在原地')+`（東經 121 度，鋒面約在北緯 ${fl.toFixed(0)} 度）`,20,20);
    c.restore();}
  function frame(t,dt){tick(dt);if(fitCanvas(map.cv)){map.resize();drawMass();}map.mode=$('#fView').dataset.v||'chart';map.blend=0.55;
    const saved=map.state.fronts;map.state.fronts=saved.map(f=>({...f,type:'__hidden'}));map.overlays=[overlay];map.draw(t);map.state.fronts=saved;drawX();}
  return {init,setScen,frame,phi,get map(){return map},get front(){return front},get type(){return frontType},get S(){return S},
    set cold(v){S.C.S=v;userTouched=true;build();stations();},set warm(v){S.W.S=v;userTouched=true;build();stations();},
    set mass(v){showMass=v;},reset(){setScen(scen);},
    toggle(){play=!play;if(play&&hours>=72){setScen(scen);play=true;}updPlay();}};
})();
