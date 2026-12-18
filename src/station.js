/* ===== 小小氣象站：觀測儀器、蒲福風級、天氣日記 ===== */
const WX8={N:['北',0],NE:['東北',45],E:['東',90],SE:['東南',135],S:['南',180],SW:['西南',225],W:['西',270],NW:['西北',315]};
const BF=[ // [名稱, 最小風速, 最大風速(公尺/秒), 陸上看得到的現象, 海浪約幾公尺]
 ['無風',0,0.2,'煙直直往上飄',0],['軟風',0.3,1.5,'煙會往一邊飄，看得出風向；風向計還不會動',0.1],['輕風',1.6,3.3,'臉上感覺有風，樹葉沙沙響，風向計開始轉動',0.2],
 ['微風',3.4,5.4,'樹葉和小樹枝一直搖動，旗子展開',0.6],['和風',5.5,7.9,'灰塵和紙屑被吹起來，小樹枝搖動',1],['清風',8.0,10.7,'有葉子的小樹會搖擺，池塘水面起小波浪',2],
 ['強風',10.8,13.8,'大樹枝搖動，電線發出呼呼聲，很難撐傘',3],['疾風',13.9,17.1,'整棵樹都在搖，逆著風走路很吃力',4],['大風',17.2,20.7,'小樹枝被吹斷，幾乎沒辦法往前走',5.5],
 ['烈風',20.8,24.4,'屋頂瓦片、招牌被吹落，房屋輕微損壞',7],['狂風',24.5,28.4,'樹被連根拔起，房屋嚴重損壞（陸地上少見）',9],['暴風',28.5,32.6,'到處都有嚴重災害（陸地上很少見）',11.5],
 ['颶風',32.7,36.9,'破壞力非常大，只有很強的颱風才會帶來',14],['13 級',37.0,41.4,'中度颱風等級的風',14],['14 級',41.5,46.1,'中度颱風等級的風',14],['15 級',46.2,50.9,'中度颱風等級的風',14],
 ['16 級',51.0,56.0,'強烈颱風等級的風',14],['17 級',56.1,61.2,'強烈颱風等級的風',14]];
const Wx={dir:'NE',lv:3,on:[],set(k,v){this[k]=v;this.on.forEach(f=>f());}}; // 這一頁共用的風

/* ---- 校園氣象站：點儀器看說明 ---- */
const Station=(()=>{
  let cv,ctx,sel=null,open=false,doorA=0,spin=0,rainMM=0,shownMM=0,hover=null,dry=26,wet=24;
  const W=800,H=480,GY=370,PX=520;
  const SPOTS={box:[100,165,160,130],thermo:[128,186,40,100],psy:[186,186,52,100],rain:[340,280,60,92],vane:[440,55,160,85],cup:[455,140,130,55],baro:[650,190,100,90]};
  const INST={
   box:{i:'🏠',n:'百葉箱',p:'<p>量氣溫和溼度的「小房子」。要量的是<b>空氣</b>的溫度，所以要放在<b>陰影裡、通風好</b>的地方。</p><ul><li><b>白色</b>：反射陽光，箱子不容易變熱。</li><li><b>百葉窗</b>：空氣可以流進流出，又能擋住陽光和雨。</li><li>放在<b>草地</b>上，溫度計大約離地 1.25～2 公尺（世界氣象組織的建議），不會被地面的熱影響。</li><li>門朝<b>北</b>開：在北半球，打開門時太陽不會直接照到溫度計。</li></ul><p>👆 箱子打開了，點裡面的儀器看看。</p>',diy:'用紙箱塗成白色，四面剪出斜斜的縫，就是簡易百葉箱。'},
   thermo:{i:'🌡️',n:'溫度計',p:'<p>量<b>氣溫</b>，單位是 <b>℃</b>（攝氏度）。</p><p>為什麼不能拿到太陽下量？太陽直接照，溫度計自己會變熱，量到的比空氣還高。</p><p>氣象站還有「最高最低溫度計」，可以記下一天裡最熱和最冷的溫度。</p>',diy:'每天固定時間、固定地點（陰影下）量氣溫，記在下面的天氣日記。'},
   psy:{i:'💧',n:'乾溼球溼度計',p:'<p>兩支溫度計，一支是普通的（<b>乾球</b>），另一支的玻璃球包著溼紗布（<b>溼球</b>）。</p><p>水<b>蒸發</b>時會帶走熱，所以溼球比較冷。空氣越乾，水蒸發得越快，兩支溫度計<b>差越多</b>，溼度就越低。</p><p>量到的「相對溼度」，就是空氣裡的水蒸氣「裝了幾成滿」，之後在「💧 水循環」的「空氣的水杯」會學到原理。</p>',calc:1,diy:'洗完手不擦乾，手會覺得涼，就是蒸發帶走熱。'},
   rain:{i:'🌧️',n:'雨量筒',p:'<p>量<b>下了多少雨</b>，單位是<b>毫米</b>。雨量是「雨水沒有流走、也沒有滲進土裡時，在地上積的深度」。</p><p>1 毫米的雨：每 1 平方公尺的地面接到 <b>1 公升</b>的水。</p>',rain:1,diy:'把寶特瓶上半部剪下來倒過來當漏斗，瓶身要上下一樣粗，貼上尺就能量雨。'},
   vane:{i:'🧭',n:'風向計',p:'<p>箭頭會轉到<b>風吹來的方向</b>。風向用「從哪裡吹來」命名：從北方吹來的風叫<b>北風</b>。</p><p>臺灣冬天常吹<b>東北季風</b>，夏天常吹<b>西南季風</b>。</p>',dir:1,diy:'吸管一頭貼三角形紙片當箭頭、另一頭貼大一點的尾翼，用大頭針插在鉛筆的橡皮擦上。'},
   cup:{i:'🌀',n:'風速計',p:'<p>杯子被風推著轉，<b>風越強轉得越快</b>。風速的單位是<b>公尺／秒</b>：每秒鐘空氣跑幾公尺。</p><p>沒有風速計時，可以看樹和旗子估計「風級」，往下看<b>蒲福風級</b>。</p>',cup:1,diy:'4 個紙杯黏在十字吸管上，插在鉛筆上，數 10 秒轉幾圈，比一比哪裡風比較大。'},
   baro:{i:'⏲️',n:'氣壓計',p:'<p>量<b>空氣壓下來的力量</b>（氣壓），單位是<b>百帕</b>。海平面平均大約 1013 百帕。</p><p>氣壓一直<b>下降</b>，常常表示低氣壓或颱風接近、天氣要變壞；颱風中心的氣壓可以低到 900 多百帕。天氣圖上的等壓線，就是用各地的氣壓畫出來的。</p><p>氣壓到底是什麼？之後在「☁️ 雲和雨」的「高低氣壓」會學到。</p>',diy:'氣壓計放在室內也能量，因為空氣到處都有。'}};
  function init(c){cv=c;ctx=c.getContext('2d');
    const pos=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H];};
    const hit=(x,y)=>{for(const k of ['thermo','psy','box','rain','cup','vane','baro']){if((k==='thermo'||k==='psy')&&!open)continue;const [a,b,w,h]=SPOTS[k];if(x>=a&&x<=a+w&&y>=b&&y<=b+h)return k;}return null;};
    cv.addEventListener('click',e=>{const k=hit(...pos(e));if(k)pick(k);});
    cv.addEventListener('pointermove',e=>{hover=hit(...pos(e));cv.style.cursor=hover?'pointer':'default';});
    Wx.on.push(()=>{if(sel==='vane'||sel==='cup')info();});info();}
  function pick(k){if(k==='box'||k==='thermo'||k==='psy')open=true;sel=k;info();}
  function psyRH(){const e=esatH(wet)-0.00066*(1+0.00115*wet)*1013*(dry-wet);return clamp(e/esatH(dry)*100,0,100);}
  function rainLv(mm){return mm>=500?'超大豪雨':mm>=350?'大豪雨':mm>=200?'豪雨':mm>=80?'大雨':mm>0?'下雨':'沒有下雨';}
  function info(){const box=$('#smInfo');
    if(!sel){box.innerHTML=`<h3>👆 點校園裡的儀器</h3><p>氣象站要每天在固定的時間、用一樣的方法觀測，記錄<b>氣溫、溼度、雨量、風向、風速、氣壓</b>，才能比較天氣的變化。</p><div class="chips">${Object.entries(INST).map(([k,v])=>`<button class="chip" data-in="${k}">${v.i} ${v.n}</button>`).join('')}</div>`;}
    else{const I=INST[sel];let x='';
      if(I.calc)x=`<div class="ctl"><label>乾球</label><input type="range" id="psD" min="5" max="38" step="1" value="${dry}"><output id="psDv"></output></div><div class="ctl"><label>溼球</label><input type="range" id="psW" min="0" max="38" step="1" value="${wet}"><output id="psWv"></output></div>
        <div class="data"><div><span>兩支相差</span><b id="psDiff"></b></div><div><span>相對溼度</span><b id="psRH"></b></div></div><p class="src" id="psSay"></p>`;
      if(I.rain)x=`<div class="ctl"><label>雨量</label><input type="range" id="smRain" min="0" max="600" step="10" value="${rainMM}"><output id="smRainv"></output></div><p id="smRainSay"></p><p class="src">臺灣的雨量分級（24 小時累積）：80 毫米以上是<b>大雨</b>、200 以上<b>豪雨</b>、350 以上<b>大豪雨</b>、500 以上<b>超大豪雨</b>。</p>`;
      if(I.dir)x=`<div class="chips" id="smDir">${Object.entries(WX8).map(([k,[n]])=>`<button class="chip${k===Wx.dir?' on':''}" data-d="${k}">${n}風</button>`).join('')}</div><p>現在吹<b>${WX8[Wx.dir][0]}風</b>：風從${WX8[Wx.dir][0]}方吹來，箭頭指向${WX8[Wx.dir][0]}方。</p>`;
      if(I.cup){const b=BF[Wx.lv];x=`<p>現在：<b>${Wx.lv} 級 ${b[0]}</b>，風速約 ${b[1]}～${b[2]} 公尺／秒。</p><button class="btn small" id="smGoBf">💨 去蒲福風級改變風的大小</button>`;}
      box.innerHTML=`<h3>${I.i} ${I.n}</h3>${I.p}${x}<p class="src">🛠️ 自己做做看：${I.diy}</p><button class="btn small ghost" id="smAll">看全部儀器</button>`;
      if(I.calc){const u=()=>{dry=+$('#psD').value;wet=Math.min(+$('#psW').value,dry);$('#psW').value=wet;$('#psDv').textContent=dry+'℃';$('#psWv').textContent=wet+'℃';$('#psDiff').textContent=(dry-wet)+'℃';const rh=psyRH();$('#psRH').textContent=rh.toFixed(0)+'%';
        $('#psSay').innerHTML=dry===wet?'兩支一樣：空氣已經裝滿水蒸氣（100%），水蒸發不了，常常是下雨或起霧的時候。':rh<50?'差很多：空氣很乾，溼紗布的水蒸發得很快。':'差一點點：空氣比較潮溼。';};$('#psD').oninput=$('#psW').oninput=u;u();}
      if(I.rain){const u=()=>{rainMM=+$('#smRain').value;$('#smRainv').textContent=rainMM+' 毫米';$('#smRainSay').innerHTML=`雨量筒的水深 ${rainMM} 毫米：<b>${rainLv(rainMM)}</b>。一個籃球場（約 420 平方公尺）會接到大約 <b>${(rainMM*420/1000).toFixed(0)} 公噸</b>的水。`;};$('#smRain').oninput=u;u();}
      if(I.dir)$$('#smDir .chip').forEach(b=>b.onclick=()=>Wx.set('dir',b.dataset.d));
      if(I.cup)$('#smGoBf').onclick=()=>Subs.reveal($('#bfCard'));
      $('#smAll').onclick=()=>{sel=null;info();};}
    $$('[data-in]',box).forEach(b=>b.onclick=()=>pick(b.dataset.in));}
  function therm(c,x,y,h,v,lab,wetBulb){c.fillStyle='#fff';roundRect(c,x-5,y,10,h,5);c.fill();c.beginPath();c.arc(x,y+h,8,0,7);c.fill();const lv=clamp(v/40,0,1)*(h-10);
    c.fillStyle='#e53935';c.fillRect(x-2.5,y+h-lv,5,lv);c.beginPath();c.arc(x,y+h,5.5,0,7);c.fill();if(wetBulb){c.fillStyle='rgba(120,190,255,.9)';c.beginPath();c.arc(x,y+h,9,0,7);c.fill();}
    if(lab&&!cv._nar){c.fillStyle='#14304f';c.font='bold 12px sans-serif';c.textAlign='center';c.fillText(lab,x,y-6);}}
  function frame(t,dt){if(!cv||!OnScreen(cv))return;fitCanvas(cv);const nar=cv._nar=cv.clientWidth<560;const c=ctx;c.save();c.scale(cv.width/W,cv.height/H);
    const b=BF[Wx.lv],v=(b[1]+b[2])/2,ang=WX8[Wx.dir][1]*Math.PI/180;doorA+=((open?1:0)-doorA)*Math.min(1,dt*5);spin+=dt*v*0.9;shownMM+=(rainMM-shownMM)*Math.min(1,dt*4);
    const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#5aa7e6');g.addColorStop(1,'#cfe9fb');c.fillStyle=g;c.fillRect(0,0,W,GY);c.fillStyle='#6fae4f';c.fillRect(0,GY,W,H-GY);
    // 風的線條（往風吹去的方向）
    const wx=-Math.sin(ang),wy=Math.cos(ang)*0.35;c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=2;
    for(let i=0;i<Math.min(28,4+v*1.2);i++){const ph=(t*(0.15+v*0.03)+i*0.137)%1;const x=((i*131)%W)+wx*ph*300,y=40+((i*57)%300)+wy*ph*300;c.beginPath();c.moveTo(x,y);c.lineTo(x-wx*26,y-wy*26);c.stroke();}
    // 教室和氣壓計
    c.fillStyle='#e9dcc3';c.fillRect(620,120,180,GY-120);c.fillStyle='#b5523b';c.beginPath();c.moveTo(605,125);c.lineTo(710,70);c.lineTo(815,125);c.fill();c.fillStyle='#9ec9e8';c.fillRect(650,190,100,90);c.strokeStyle='#7a6a55';c.lineWidth=4;c.strokeRect(650,190,100,90);
    c.fillStyle='#fff';c.beginPath();c.arc(700,235,30,0,7);c.fill();c.strokeStyle='#333';c.lineWidth=2;c.stroke();const pa=-Math.PI*0.75+(1008-960)/100*Math.PI*1.5;c.beginPath();c.moveTo(700,235);c.lineTo(700+Math.cos(pa)*24,235+Math.sin(pa)*24);c.stroke();
    if(!nar){c.fillStyle='#333';c.font='10px sans-serif';c.textAlign='center';c.fillText('百帕',700,256);}
    // 百葉箱
    c.fillStyle='#f4f4f4';for(const lx of [115,245])c.fillRect(lx,290,8,GY-290);c.fillStyle='#fafafa';c.fillRect(100,170,160,120);c.fillStyle='#ddd';c.beginPath();c.moveTo(92,172);c.lineTo(180,145);c.lineTo(268,172);c.fill();
    c.strokeStyle='#c8c8c8';c.lineWidth=2;for(let y=180;y<285;y+=9){c.beginPath();c.moveTo(104,y);c.lineTo(256,y+4);c.stroke();}
    if(doorA>0.02){c.fillStyle='#5b6f85';c.fillRect(112,178,136,104);therm(c,148,196,74,dry,'溫度計');therm(c,198,196,74,dry,'');therm(c,224,196,74,wet,'',true);if(!nar){c.fillStyle='#14304f';c.font='bold 12px sans-serif';c.fillText('乾溼球',211,190);}
      c.fillStyle='#f0f0f0';c.beginPath();c.moveTo(112,178);c.lineTo(112-60*doorA,186);c.lineTo(112-60*doorA,290);c.lineTo(112,282);c.fill();c.strokeStyle='#ccc';c.stroke();}
    // 雨量筒
    const gx=370;c.fillStyle='#cfd8dc';c.fillRect(gx-22,300,44,GY-300);c.beginPath();c.ellipse(gx,300,22,7,0,0,7);c.fill();c.fillStyle='#90a4ae';c.beginPath();c.ellipse(gx,300,18,5,0,0,7);c.fill();
    if(sel==='rain'){c.fillStyle='rgba(255,255,255,.9)';c.fillRect(gx+30,240,16,GY-240);const lh=clamp(shownMM/600,0,1)*(GY-250);c.fillStyle='#1e88e5';c.fillRect(gx+32,GY-lh,12,lh);
      if(rainMM>0){c.strokeStyle='rgba(60,120,200,.7)';c.lineWidth=2;for(let i=0;i<12;i++){const ph=(t*1.4+i*0.083)%1;const x=gx-60+(i*37)%120,y=180+ph*120;c.beginPath();c.moveTo(x,y);c.lineTo(x-2,y+10);c.stroke();}}}
    // 風向風速計
    c.fillStyle='#78909c';c.fillRect(PX-3,90,6,GY-50);
    c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2;c.beginPath();c.ellipse(PX,GY+40,90,26,0,0,7);c.stroke();c.fillStyle='#fff';c.font='bold 15px sans-serif';c.textAlign='center';
    [['北',0,-1],['東',1,0],['南',0,1],['西',-1,0]].forEach(([s,x,y])=>c.fillText(s,PX+x*104,GY+40+y*36+5));
    const vx=Math.sin(ang),vy=-Math.cos(ang)*0.35,L=60;c.strokeStyle='#37474f';c.lineWidth=4;c.beginPath();c.moveTo(PX-vx*L,95-vy*L);c.lineTo(PX+vx*L,95+vy*L);c.stroke();
    c.fillStyle='#e53935';c.beginPath();c.moveTo(PX+vx*(L+16),95+vy*(L+16));c.lineTo(PX+vx*L-vy*10*2.8,95+vy*L+vx*10*0.35);c.lineTo(PX+vx*L+vy*10*2.8,95+vy*L-vx*10*0.35);c.fill();
    c.fillStyle='#455a64';c.beginPath();c.moveTo(PX-vx*L,95-vy*L-14);c.lineTo(PX-vx*(L-22),95-vy*(L-22)-2);c.lineTo(PX-vx*(L-22),95-vy*(L-22)+2);c.lineTo(PX-vx*L,95-vy*L+14);c.fill();
    for(let k=0;k<3;k++){const a=spin+k*Math.PI*2/3,x=PX+Math.cos(a)*48,y=160+Math.sin(a)*12;c.strokeStyle='#546e7a';c.lineWidth=3;c.beginPath();c.moveTo(PX,160);c.lineTo(x,y);c.stroke();c.fillStyle=Math.sin(a)>0?'#eceff1':'#b0bec5';c.beginPath();c.arc(x,y,11,0,7);c.fill();}
    // 熱點提示
    for(const [k,[a,bb,w,h]] of Object.entries(SPOTS)){if((k==='thermo'||k==='psy')&&doorA<0.9)continue;const on=k===sel,hv=k===hover;if(!on&&!hv&&sel)continue;
      c.strokeStyle=on?'#ffd54f':`rgba(255,213,79,${hv?1:0.45+0.35*Math.sin(t*3)})`;c.lineWidth=on?4:2.5;c.setLineDash(on?[]:[7,5]);roundRect(c,a-4,bb-4,w+8,h+8,10);c.stroke();c.setLineDash([]);}
    const lab=(t2,x,y)=>crPill(c,t2,x,y,'#fff','rgba(10,30,60,.75)',nar?20:14);
    if(!nar||!sel){lab('百葉箱',180,138);lab('雨量筒',370,272);lab('風向計',PX+(nar?0:110),70);lab('風速計',PX+(nar?110:120),170);lab('氣壓計',700,182);}
    crPill(c,`${WX8[Wx.dir][0]}風 ${Wx.lv} 級`,90,36,'#14304f','#ffe58a',nar?22:16);
    c.restore();}
  return {init,frame,pick};
})();

/* ---- 蒲福風級：看樹和旗子估計風的大小 ---- */
const Beaufort=(()=>{
  let cv,ctx,leaves=[];const W=800,H=360,GY=300;
  function init(c){cv=c;ctx=c.getContext('2d');Wx.on.push(upd);upd();}
  function upd(){const L=Wx.lv,b=BF[L];$('#bfLv').value=L;$('#bfLvv').textContent=`${L} 級`;
    $('#bfName').textContent=`${L} 級 ${b[0]}`;$('#bfSpd').textContent=`${b[1]}～${b[2]} 公尺／秒`;$('#bfKmh').textContent=`約 ${Math.round(b[1]*3.6)}～${Math.round(b[2]*3.6)} 公里／小時`;
    const ty=b[1]>=51?['強烈颱風','#d32f2f']:b[1]>=32.7?['中度颱風','#1b9e3e']:b[1]>=17.2?['輕度颱風','#1e5bd6']:null;
    $('#bfSee').innerHTML=`👀 ${b[3]}。`+(ty?`<br>🌀 颱風近中心的風達到這個強度，就是<b style="color:${ty[1]}">${ty[0]}</b>（8 級以上的風才算颱風）。`:L>=6?'<br>⚠️ 6、7 級的風：熱帶性低氣壓也可能帶來這麼強的風。':'');}
  function frame(t,dt){if(!cv||!OnScreen(cv))return;fitCanvas(cv);const nar=cv.clientWidth<560;const c=ctx;c.save();c.scale(cv.width/W,cv.height/H);
    const L=Wx.lv,b=BF[L],v=(b[1]+b[2])/2,k=clamp(v/30,0,1),dark=clamp((L-7)/8,0,0.6);
    const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,`rgb(${lerp(90,70,dark)|0},${lerp(160,85,dark)|0},${lerp(225,110,dark)|0})`);g.addColorStop(1,`rgb(${lerp(200,120,dark)|0},${lerp(230,135,dark)|0},${lerp(250,150,dark)|0})`);c.fillStyle=g;c.fillRect(0,0,W,GY);
    c.fillStyle='#6fae4f';c.fillRect(0,GY,520,H-GY);
    // 海浪
    const wh=b[4],amp=clamp(wh*2.6,0,34);c.fillStyle='#2d74b8';c.beginPath();c.moveTo(520,H);for(let x=520;x<=W;x+=4)c.lineTo(x,GY-4-amp*0.5+Math.sin(x*0.06-t*(2+k*4))*amp*0.5+Math.sin(x*0.13-t*3)*amp*0.15);c.lineTo(W,H);c.fill();
    if(L>=4){c.fillStyle='rgba(255,255,255,.9)';for(let x=540;x<W;x+=46){const y=GY-4-amp*0.5+Math.sin(x*0.06-t*(2+k*4))*amp*0.5;if(Math.sin(x*0.06-t*(2+k*4))<-0.5){c.beginPath();c.arc(x,y-amp*0.5,3+amp*0.12,0,7);c.fill();}}}
    // 風線
    c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;for(let i=0;i<Math.round(L*2.2);i++){const ph=(t*(0.25+k*1.4)+i*0.173)%1;const x=ph*W*1.2-60,y=30+(i*53)%240;c.beginPath();c.moveTo(x,y);c.lineTo(x+20+k*50,y);c.stroke();}
    // 煙囪的煙
    c.fillStyle='#8d6e63';c.fillRect(40,GY-120,26,120);c.fillStyle='rgba(120,120,120,.5)';for(let i=0;i<9;i++){const s=(t*0.6+i/9)%1,ang=Math.PI/2*clamp(L/4,0,0.95);c.beginPath();c.arc(53+Math.sin(ang)*s*170+Math.sin(t*2+i)*3,GY-130-Math.cos(ang)*s*150,6+s*14,0,7);c.fill();}
    // 樹
    const sway=Math.sin(t*(1.5+k*5))*(0.03+k*0.12),bend=clamp(k*0.55,0,0.55)+sway,tx=190;c.save();c.translate(tx,GY);c.rotate(L>=10?0.5+sway:bend*0.4);c.fillStyle='#6d4c41';c.fillRect(-7,-110,14,110);
    c.translate(0,-110);c.rotate(bend*0.6);c.fillStyle='#2e7d32';const cr=L>=8?40:52;c.beginPath();c.ellipse(10*bend*3,-30,cr*1.1,cr,0,0,7);c.fill();c.restore();
    if(L>=7&&Math.random()<dt*(L-5)*3)leaves.push({x:tx+20,y:GY-150,vx:60+v*10,vy:-10});for(const l of leaves){l.x+=l.vx*dt;l.y+=l.vy*dt;l.vy+=30*dt;}leaves=leaves.filter(l=>l.x<W&&l.y<H);
    c.fillStyle='#388e3c';for(const l of leaves){c.beginPath();c.ellipse(l.x,l.y,5,3,l.x*0.1,0,7);c.fill();}
    // 旗子
    const fx=320,fy=GY-150;c.fillStyle='#ccc';c.fillRect(fx-2,fy,4,150);const fa=Math.PI/2*(1-clamp(L/4,0,1))*0.9,flap=(0.05+k*0.25);c.fillStyle='#e53935';c.beginPath();c.moveTo(fx,fy);
    for(let s=0;s<=1.001;s+=0.1){const x=fx+Math.cos(fa)*s*70,y=fy+Math.sin(fa)*s*70+Math.sin(s*6-t*(4+k*14))*s*flap*40;c.lineTo(x,y);}for(let s=1;s>=0;s-=0.1){const x=fx+Math.cos(fa)*s*70,y=fy+Math.sin(fa)*s*70+Math.sin(s*6-t*(4+k*14))*s*flap*40+34;c.lineTo(x,y);}c.fill();
    // 撐傘的人
    const px=430;c.font='38px sans-serif';c.textAlign='center';c.save();c.translate(px,GY-4);c.rotate(clamp(k*0.6,0,0.35));c.fillText('🧍',0,0);c.restore();
    c.save();c.translate(px+14,GY-62);c.rotate(0.15+k*0.9+Math.sin(t*6)*k*0.1);c.strokeStyle='#333';c.lineWidth=2.5;c.beginPath();c.moveTo(0,0);c.lineTo(0,-40);c.stroke();c.fillStyle=L>=7?'#ff8f00':'#1e88e5';c.beginPath();
    if(L>=7){c.moveTo(-30,-58);c.quadraticCurveTo(0,-30,30,-58);c.lineTo(0,-40);}else{c.moveTo(-32,-40);c.quadraticCurveTo(0,-72,32,-40);}c.fill();c.restore();
    if(L>=9){c.font='28px sans-serif';c.fillText('🪧',470+(t*v*8)%300,GY-60-Math.sin(t*5)*20);}
    crPill(c,`${L} 級 ${b[0]}`,nar?120:100,34,'#14304f','#ffe58a',nar?24:18);
    if(!nar){c.fillStyle='#fff';c.font='bold 14px sans-serif';c.textAlign='center';c.fillText('煙',53,GY+22);c.fillText('樹',tx,GY+22);c.fillText('旗子',fx,GY+22);c.fillText('撐傘',px,GY+22);c.fillText('海浪',660,GY+40);}
    c.restore();}
  return {init,frame};
})();

/* ---- 天氣日記：記錄一週的天氣，自動畫成圖表 ---- */
const Diary=(()=>{
  const IC=[['☀️','晴'],['⛅','多雲'],['☁️','陰'],['🌧️','雨'],['⛈️','雷雨']],KEY='wel-diary',N=7;
  const SAMPLE=[[0,29,0,'S',2],[1,30,0,'SW',2],[2,28,2,'W',3],[3,22,18,'NE',4],[2,21,6,'NE',4],[1,23,0,'NE',3],[0,25,0,'E',2]];
  let rows=[],cv,ctx;
  function blank(){return Array.from({length:N},(_,i)=>({d:`第 ${i+1} 天`,w:0,t:'',r:'',wd:'',wl:''}));}
  // 讀存檔時逐列檢查，壞掉或被改過的列換成空白列，頁面才不會因為一筆壞資料而打不開
  function fixRow(r,i){const b=blank()[i];if(!r||typeof r!=='object')return b;
    const w=Number.isInteger(r.w)&&r.w>=0&&r.w<IC.length?r.w:0;
    const d=typeof r.d==='string'||typeof r.d==='number'?String(r.d).slice(0,8):b.d;
    const nv=v=>typeof v==='number'&&isFinite(v)?v:typeof v==='string'&&v.length<=12?v:'';
    const wd=r.wd==='0'||(typeof r.wd==='string'&&WX8[r.wd])?r.wd:'';
    const wl=r.wl!==''&&r.wl!=null&&/^[0-8]$/.test(String(r.wl))?String(r.wl):'';
    return {d,w,t:nv(r.t),r:nv(r.r),wd,wl};}
  function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(s)&&s.length===N)return s.map(fixRow);}catch(e){}return blank();}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(rows));}catch(e){}}
  function init(tbl,c){cv=c;ctx=c.getContext('2d');rows=load();build(tbl);
    $('#dySample').onclick=()=>{rows=SAMPLE.map((s,i)=>({d:['週一','週二','週三','週四','週五','週六','週日'][i],w:s[0],t:s[1],r:s[2],wd:s[3],wl:s[4]}));build(tbl);changed();};
    $('#dyClear').onclick=()=>{rows=blank();build(tbl);changed();};
    $('#dySave').onclick=()=>{draw(true);const a=el('a',{href:cv.toDataURL('image/png'),download:'天氣日記.png'});document.body.appendChild(a);a.click();a.remove();draw();};
    changed();}
  function build(tbl){const dirOpt=v=>`<option value="">－</option><option value="0"${v==='0'?' selected':''}>無風</option>`+Object.entries(WX8).map(([k,[n]])=>`<option value="${k}"${v===k?' selected':''}>${n}</option>`).join('');
    const lvOpt=v=>`<option value="">－</option>`+[...Array(9).keys()].map(i=>`<option value="${i}"${String(v)===String(i)?' selected':''}>${i}</option>`).join('');
    tbl.innerHTML=`<tr><th>日期</th><th>天氣</th><th>氣溫 ℃</th><th>雨量 mm</th><th>風向</th><th>風級</th></tr>`+rows.map((r,i)=>`<tr data-i="${i}"><td><input class="dyIn" data-f="d" value="${escHTML(r.d)}" maxlength="8"></td><td><button class="chip dyW" title="點一下換天氣">${IC[r.w][0]} ${IC[r.w][1]}</button></td>
      <td><input class="dyIn" data-f="t" type="number" min="-5" max="40" step="0.5" value="${escHTML(r.t)}"></td><td><input class="dyIn" data-f="r" type="number" min="0" max="999" step="0.5" value="${escHTML(r.r)}"></td><td><select data-f="wd">${dirOpt(r.wd)}</select></td><td><select data-f="wl">${lvOpt(r.wl)}</select></td></tr>`).join('');
    $$('tr[data-i]',tbl).forEach(tr=>{const r=rows[+tr.dataset.i];$('.dyW',tr).onclick=e=>{r.w=(r.w+1)%IC.length;e.target.textContent=`${IC[r.w][0]} ${IC[r.w][1]}`;changed();};
      $$('[data-f]',tr).forEach(inp=>inp.oninput=inp.onchange=()=>{r[inp.dataset.f]=inp.value;changed();});});}
  function changed(){save();draw();observe();}
  // 數值限制在合理範圍：手動打進 1e9 這種數字時，畫刻度的迴圈才不會跑上億次而卡死
  const T_RANGE=[-50,60],R_RANGE=[0,2000];
  function num(v,[lo,hi]){if(v===''||v==null)return null;const x=+v;return isFinite(x)?clamp(x,lo,hi):null;}
  function draw(forSave){if(!cv)return;fitCanvas(cv);const c=ctx,W=800,H=380,nar=!forSave&&cv.clientWidth<560;c.save();c.scale(cv.width/W,cv.height/H);
    const dark=!forSave&&matchMedia('(prefers-color-scheme: dark)').matches&&document.documentElement.dataset.theme!=='light';const ink=dark?'#e6edf5':'#1c2733',sub=dark?'#a5b3c2':'#51606f';
    c.fillStyle=dark?'#18212c':'#fff';c.fillRect(0,0,W,H);
    const L=nar?84:60,R=nar?720:740,T=86,B=280,X=i=>L+(i+0.5)*(R-L)/N,ts=rows.map(r=>num(r.t,T_RANGE)),rs=rows.map(r=>num(r.r,R_RANGE));
    const tv=ts.filter(v=>v!=null),tmin=Math.floor(Math.min(15,...tv)/5)*5,tmax=Math.ceil(Math.max(30,...tv)/5)*5,rmax=Math.max(20,...rs.filter(v=>v!=null))*1.1;
    const YT=v=>B-(v-tmin)/(tmax-tmin)*(B-T),YR=v=>B-v/rmax*(B-T);
    c.strokeStyle='rgba(128,128,128,.25)';c.lineWidth=1;c.font='13px sans-serif';c.fillStyle='#e8590c';c.textAlign='right';for(let v=tmin;v<=tmax;v+=5){c.beginPath();c.moveTo(L,YT(v));c.lineTo(R,YT(v));c.stroke();c.fillText(v+'℃',L-6,YT(v)+4);}
    c.fillStyle='#1e88e5';c.textAlign='left';if(!nar){c.fillText('雨量',R+8,T-8);c.fillText(Math.round(rmax)+'mm',R+6,T+4);}c.fillText('0',R+6,B+4);
    rs.forEach((v,i)=>{if(v==null||v<=0)return;const bw=(R-L)/N*0.5;c.fillStyle='rgba(30,136,229,.55)';c.fillRect(X(i)-bw/2,YR(v),bw,B-YR(v));c.fillStyle='#1e88e5';c.textAlign='center';c.font='bold 13px sans-serif';c.fillText(v,X(i),YR(v)-4);});
    c.strokeStyle='#e8590c';c.lineWidth=3;c.beginPath();let pen=false;ts.forEach((v,i)=>{if(v==null){pen=false;return;}pen?c.lineTo(X(i),YT(v)):c.moveTo(X(i),YT(v));pen=true;});c.stroke();
    ts.forEach((v,i)=>{if(v==null)return;c.fillStyle='#e8590c';c.beginPath();c.arc(X(i),YT(v),5,0,7);c.fill();c.font='bold 14px sans-serif';c.textAlign='center';c.fillText(v+'℃',X(i),YT(v)-10);});
    rows.forEach((r,i)=>{c.font='26px sans-serif';c.textAlign='center';c.fillText(IC[r.w][0],X(i),38);c.fillStyle=ink;c.font='bold 14px sans-serif';c.fillText(r.d,X(i),B+22);
      if(r.wd&&r.wd!=='0'&&WX8[r.wd]){const a=WX8[r.wd][1]*Math.PI/180,x=X(i),y=B+48,dx=-Math.sin(a)*14,dy=Math.cos(a)*14;crArrow(c,x-dx,y-dy,x+dx,y+dy,'#2e7d32',3);}
      c.fillStyle=sub;c.font='12px sans-serif';const ws=r.wd==='0'?'無風':r.wd&&WX8[r.wd]?`${WX8[r.wd][0]}${r.wl!==''?' '+r.wl+'級':''}`:'';if(ws&&!nar)c.fillText(ws,X(i),B+80);});
    if(!nar){c.fillStyle=sub;c.font='12px sans-serif';c.textAlign='left';c.fillText('橘線：氣溫　藍柱：雨量　綠箭頭：風吹去的方向',L,H-6);}c.restore();}
  function observe(){const ts=rows.map(r=>num(r.t,T_RANGE)),rs=rows.map(r=>num(r.r,R_RANGE)),out=[];const tv=ts.filter(v=>v!=null);
    if(tv.length<2){$('#dyObs').innerHTML='<p>填入至少兩天的氣溫，這裡會幫你找出天氣的變化。</p>';return;}
    const mx=Math.max(...tv),mn=Math.min(...tv);out.push(`🌡️ 最高 <b>${mx}℃</b>（${escHTML(rows[ts.indexOf(mx)].d)}），最低 <b>${mn}℃</b>（${escHTML(rows[ts.indexOf(mn)].d)}），相差 ${+(mx-mn).toFixed(1)}℃。`);
    const rt=rs.reduce((a,v)=>a+(v||0),0),rd=rs.filter(v=>v>0).length;out.push(rd?`🌧️ 一共有 ${rd} 天下雨，累積 <b>${+rt.toFixed(1)} 毫米</b>。`:'☀️ 這幾天都沒有下雨。');
    for(let i=1;i<N;i++){const a=ts[i-1],b=ts[i];if(a==null||b==null)continue;const wd=rows[i].wd;const north=['N','NE','NW'].includes(wd);
      if(a-b>=4)out.push(`❄️ ${escHTML(rows[i].d)}比前一天<b>降了 ${+(a-b).toFixed(1)}℃</b>${north?`，又吹${WX8[wd][0]}風`:''}${(rs[i]||0)>0?'，還下了雨':''}。${north?'很可能是<b>冷鋒通過</b>或<b>東北季風</b>增強！到「氣團與鋒面」頁看看冷鋒過境。':'想一想：是什麼讓氣溫突然下降？'}`);
      if(b-a>=4)out.push(`🔥 ${escHTML(rows[i].d)}比前一天<b>升高 ${+(b-a).toFixed(1)}℃</b>。`);}
    $('#dyObs').innerHTML=out.map(s=>`<p>${s}</p>`).join('');}
  return {init,draw};
})();
