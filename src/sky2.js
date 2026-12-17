/* ===== 看雲猜天氣、高低氣壓、海陸風、世界氣候帶 ===== */

/* ---- 雲的高度大樓：十種雲 ---- */
const CloudAtlas=(()=>{
  let cv,ctx,sel=null,game=null,score=[0,0],amt=4,acv,actx;
  const W=800,H=460,GY=430,KM=33,Y=km=>GY-km*KM;
  const CL={ci:{n:'卷雲',a:'馬尾雲',h:'約 6～12 公里（高雲）',r:[50,95,160,50],look:'白色、細細的一絲一絲，像馬尾巴或羽毛。由<b>冰晶</b>組成，是最高的雲之一。',wx:'單獨出現多半是好天氣；如果越來越多、越來越厚，常常表示鋒面或颱風接近，一兩天後天氣可能變壞。'},
    cc:{n:'卷積雲',a:'魚鱗雲',h:'約 6～12 公里（高雲）',r:[250,140,170,50],look:'很多小小的白色雲片排得整整齊齊，像魚鱗或沙灘上的波紋。',wx:'常出現在天氣變化之前，俗話說「魚鱗天，不雨也風顛」。'},
    cs:{n:'卷層雲',a:'',h:'約 6～12 公里（高雲）',r:[470,85,150,70],look:'薄薄一層白紗，蓋住大半個天空，太陽、月亮還看得到，周圍常出現一圈光環（<b>日暈、月暈</b>）。',wx:'常在暖鋒或颱風前面出現，俗話說「日暈三更雨，月暈午時風」，表示天氣可能轉壞。'},
    ac:{n:'高積雲',a:'羊群雲',h:'約 2～6 公里（中雲）',r:[90,255,190,50],look:'一團一團白色或灰色的雲，比魚鱗雲的雲片大，像一群羊。',wx:'夏天早上看到，下午有可能出現雷陣雨。'},
    as:{n:'高層雲',a:'',h:'約 2～6 公里（中雲）',r:[330,270,220,45],look:'灰色或藍灰色的一大片，太陽像隔著毛玻璃，模模糊糊的。',wx:'如果越來越厚、越來越低，就快要下雨了。'},
    st:{n:'層雲',a:'',h:'0～2 公里（低雲）',r:[30,390,120,30],look:'灰色、平平的一層，最低的雲，像沒有貼到地面的霧；在山上看就是霧。',wx:'可能下毛毛雨。'},
    sc:{n:'層積雲',a:'',h:'0～2 公里（低雲）',r:[160,355,150,40],look:'低低的、一塊一塊灰白色的雲連在一起，中間有縫。',wx:'常見於陰天，冬天東北季風時臺灣北部很常見。'},
    cu:{n:'積雲',a:'棉花糖雲',h:'底部約 0.6～2 公里（低雲）',r:[330,330,120,70],look:'白白胖胖、底部平平的，像棉花糖或花椰菜。',wx:'晴天時常見；如果越長越高、越來越大，可能變成積雨雲。'},
    ns:{n:'雨層雲',a:'',h:'約 0.5～3 公里（低雲，可以很厚）',r:[470,330,140,100],look:'又厚又暗的灰色雲，完全遮住太陽。',wx:'會下<b>持續很久</b>的雨或雪，梅雨、鋒面雨常見。'},
    cb:{n:'積雨雲',a:'雷雨雲',h:'底部約 1 公里，頂端可達 12 公里以上',r:[630,40,165,370],look:'又高又大的雲塔，頂端碰到高空後攤平，像打鐵用的鐵砧。',wx:'會帶來<b>雷雨、閃電、強風</b>，甚至冰雹；夏天午後雷陣雨就是它。'}};
  const KEYS=Object.keys(CL);
  function init(c,a){cv=c;ctx=c.getContext('2d');acv=a;actx=a.getContext('2d');
    const pos=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H];};
    const hit=(x,y)=>{for(const k of ['st','sc','cu','ns','as','ac','cs','cc','ci','cb']){const [a,b,w,h]=CL[k].r;if(x>=a&&x<=a+w&&y>=b&&y<=b+h)return k;}return null;};
    cv.addEventListener('click',e=>{const k=hit(...pos(e));if(k)pick(k);});cv.addEventListener('pointermove',e=>{cv.style.cursor=hit(...pos(e))?'pointer':'default';});
    info();setAmt(4);}
  function pick(k){if(game){score[1]++;const ok=k===game;if(ok)score[0]++;$('#caGame').innerHTML=(ok?`<b class="okc">答對了！</b>這是${CL[k].n}。`:`<b class="noc">再想想：</b>你點的是${CL[k].n}，${CL[game].n}在閃爍的地方。`)+` （${score[0]}／${score[1]}）`;
      sel=game;game=null;$('#caPlay').textContent='▶ 再玩一題';info();return;}sel=k;info();}
  function play(){game=KEYS[Math.floor(Math.random()*KEYS.length)];sel=null;const C=CL[game];$('#caGame').innerHTML=`🎯 請在圖上點出：<b>${C.n}</b>${C.a?`（${C.a}）`:''}`;$('#caPlay').textContent='⏭ 換一題';info();}
  function info(){const box=$('#caInfo');if(!sel){box.innerHTML='<p>👆 點圖上的雲，看看它叫什麼名字、會帶來什麼天氣。也可以按「猜猜我是誰」玩遊戲。</p>';return;}
    const C=CL[sel];box.innerHTML=`<h4>☁️ ${C.n}${C.a?`（${C.a}）`:''}</h4><p><b>高度：</b>${C.h}</p><p><b>樣子：</b>${C.look}</p><p><b>天氣小提示：</b>${C.wx}</p>`;}
  function setAmt(v){amt=v;$('#caAmt').value=v;$('#caAmtv').textContent=`${v} 成`;const [n,d]=v<=1?['快晴','幾乎沒有雲']:v<=8?['晴','有雲，但還看得到很多藍天']:['陰','天空幾乎都被雲遮住'];
    $('#caAmtSay').innerHTML=`雲量 ${v}：<b>${n}</b>（${d}）`;drawAmt();}
  function drawAmt(){fitCanvas(acv);const c=actx,w=400,h=150;c.save();c.scale(acv.width/w,acv.height/h);c.fillStyle='#5aa7e6';c.beginPath();c.ellipse(200,140,190,130,0,Math.PI,0);c.fill();
    c.save();c.clip();let s=7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};const cells=[];for(let i=0;i<10;i++)cells.push(i);
    for(let i=9;i>0;i--){const j=Math.floor(rnd()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]];}
    for(let i=0;i<amt;i++){const k=cells[i],x=20+(k%5)*76+rnd()*10,y=40+Math.floor(k/5)*58+rnd()*8;crPuff(c,x+30,y+20,26,'rgba(250,252,255,.97)');crPuff(c,x+10,y+36,22,'rgba(240,244,250,.97)');crPuff(c,x+52,y+36,22,'rgba(240,244,250,.97)');}
    c.restore();c.strokeStyle='#7aa';c.lineWidth=2;c.beginPath();c.moveTo(10,140);c.lineTo(390,140);c.stroke();c.restore();}
  function wisp(c,x,y,len,t){c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2.5;c.lineCap='round';for(let i=0;i<5;i++){c.beginPath();c.moveTo(x+i*28,y+i*6);c.quadraticCurveTo(x+i*28+len*0.5,y+i*6-14,x+i*28+len,y+i*6-30+Math.sin(t+i)*2);c.stroke();}}
  function frame(t,dt){if(!cv||!OnScreen(cv))return;fitCanvas(cv);const nar=cv.clientWidth<560;const c=ctx;c.save();c.scale(cv.width/W,cv.height/H);
    const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#1f5fa8');g.addColorStop(1,'#a9d4f5');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#5f9e48';c.fillRect(0,GY,W,H-GY);
    c.strokeStyle='rgba(255,255,255,.35)';c.setLineDash([6,6]);c.lineWidth=1;for(const k of [2,6]){c.beginPath();c.moveTo(0,Y(k));c.lineTo(W,Y(k));c.stroke();}c.setLineDash([]);
    c.fillStyle='rgba(255,255,255,.9)';c.font='bold 13px sans-serif';c.textAlign='left';if(!nar){c.fillText('高雲',6,Y(6)-8);c.fillText('中雲',6,Y(2)-8);c.fillText('低雲',6,GY-6);for(const k of [2,6,10])c.fillText(k+' 公里',6,Y(k)+16);}
    // 高雲
    wisp(c,60,Y(9.6),70,t);
    for(let i=0;i<7;i++)for(let j=0;j<3;j++){c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.ellipse(265+i*22+j*8,155+j*13,8,4,0,0,7);c.fill();}
    c.fillStyle='rgba(255,255,255,.35)';roundRect(c,470,95,150,50,20);c.fill();c.strokeStyle='rgba(255,255,220,.8)';c.lineWidth=3;c.beginPath();c.arc(545,120,26,0,7);c.stroke();c.font='22px sans-serif';c.textAlign='center';c.fillText('☀️',545,128);
    // 中雲
    for(let i=0;i<6;i++)crPuff(c,110+i*30,270+(i%2)*14,13,'rgba(245,247,250,.95)');
    c.fillStyle='rgba(190,200,215,.9)';roundRect(c,330,275,220,32,14);c.fill();
    // 低雲
    c.fillStyle='rgba(200,205,212,.95)';roundRect(c,30,395,120,20,10);c.fill();
    for(let i=0;i<5;i++)crPuff(c,175+i*30,375,16,'rgba(215,220,228,.97)');
    crPuff(c,390,372,30,'#fff');crPuff(c,375,352,22,'#fff');
    c.fillStyle='rgba(110,118,130,.97)';roundRect(c,470,330,140,70,22);c.fill();c.strokeStyle='rgba(80,140,220,.8)';c.lineWidth=2;for(let i=0;i<14;i++){const x=480+i*9,ph=(t*1.5+i*0.21)%1;c.beginPath();c.moveTo(x,400+ph*24);c.lineTo(x-2,408+ph*24);c.stroke();}
    // 積雨雲
    for(let y=Y(1.2);y>Y(10);y-=28)crPuff(c,712+Math.sin(y*0.08)*5,y,36,'#f3f5f8');c.fillStyle='#f3f5f8';c.beginPath();c.ellipse(712,Y(10.6),85,20,0,0,7);c.fill();
    c.fillStyle='rgba(90,98,110,.7)';c.beginPath();c.ellipse(712,Y(1.1),55,12,0,0,7);c.fill();if(Math.sin(t*5.1)>0.96){c.strokeStyle='#fff8b0';c.lineWidth=3;c.beginPath();c.moveTo(700,Y(1));c.lineTo(690,GY-12);c.lineTo(705,GY-10);c.lineTo(696,GY);c.stroke();}
    // 名字與選取框
    for(const k of KEYS){const C=CL[k],[a,b,w,h]=C.r,on=k===sel,blink=game===null&&sel===k;
      if(on){c.strokeStyle='#ffd54f';c.lineWidth=4;roundRect(c,a-4,b-4,w+8,h+8,12);c.stroke();}
      if(game&&k===sel)continue;if(!game&&(!nar||on))crPill(c,C.n,a+w/2,k==='cb'?b+20:b+h+(k==='st'?-26:16),on?'#14304f':'#fff',on?'#ffe58a':'rgba(10,30,60,.7)',nar?20:14);}
    if(game){c.strokeStyle=`rgba(255,213,79,${0.4+0.4*Math.sin(t*4)})`;c.lineWidth=3;c.setLineDash([8,6]);for(const k of KEYS){const [a,b,w,h]=CL[k].r;roundRect(c,a-3,b-3,w+6,h+6,10);c.stroke();}c.setLineDash([]);}
    c.restore();}
  return {init,frame,play,setAmt,redraw:drawAmt};
})();

/* ---- 高氣壓晴、低氣壓雨 ---- */
const HiLo=(()=>{
  let cv,ctx,view='side',chain;const parts=[],swH=[],swL=[];
  const W=800,H=400,GY=330;
  function init(c,ch){cv=c;ctx=c.getContext('2d');chain=ch;set('side');}
  function set(v){view=v;$$('#hlView .chip').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
    chain.show(v==='side'?[{i:'⬇️',t:'高氣壓：空氣往下沉'},{i:'🌡️',t:'變暖、變乾',d:'up'},{i:'☀️',t:'雲消失，晴天'},{i:'⬆️',t:'低氣壓：空氣往上升'},{i:'🥶',t:'變冷',d:'down'},{i:'🌧️',t:'凝結成雲，陰雨'}]
      :[{i:'🔵',t:'高氣壓：風往外吹，順時鐘轉'},{i:'🔴',t:'低氣壓：風往中心吹，逆時鐘轉'},{i:'🌀',t:'颱風＝很強的低氣壓'}],v==='side'?'從旁邊看':'從上面看（北半球）');}
  function side(c,t,dt,nar){const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#4f9be0');g.addColorStop(1,'#cfe9fb');c.fillStyle=g;c.fillRect(0,0,W/2,GY);
    const g2=c.createLinearGradient(0,0,0,GY);g2.addColorStop(0,'#55657a');g2.addColorStop(1,'#98a6b6');c.fillStyle=g2;c.fillRect(W/2,0,W/2,GY);c.fillStyle='#5f9e48';c.fillRect(0,GY,W,H-GY);
    c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=2;c.beginPath();c.moveTo(W/2,0);c.lineTo(W/2,H);c.stroke();
    // 粒子沿路徑：高壓 下沉→向外；低壓 向內→上升
    if(Math.random()<dt*16)parts.push({s:0,side:Math.random()<0.5?-1:1,hl:Math.random()<0.5?'H':'L',o:(Math.random()-.5)*50});
    for(const p of parts)p.s+=dt*0.22;while(parts.length&&parts[0].s>1)parts.shift();
    const pt=p=>{const s=p.s,cx=p.hl==='H'?200:600;if(p.hl==='H'){if(s<0.5)return [cx+p.o*0.6,40+s/0.5*(GY-60)];return [cx+p.side*(20+(s-0.5)/0.5*170),GY-20+p.o*0.08];}
      if(s<0.5)return [cx+p.side*(190-s/0.5*170),GY-20+p.o*0.08];return [cx+p.o*0.6,GY-20-(s-0.5)/0.5*(GY-80)];};
    c.lineCap='round';for(const p of parts){const [x,y]=pt(p),q={...p,s:Math.max(0,p.s-0.04)},[x2,y2]=pt(q);c.strokeStyle=p.hl==='H'?'rgba(255,200,120,.95)':'rgba(255,255,255,.95)';c.lineWidth=3;c.beginPath();c.moveTo(x2,y2);c.lineTo(x,y);c.stroke();}
    crArrow(c,200,60,200,200,'rgba(255,255,255,.85)',6);crArrow(c,600,250,600,110,'rgba(255,255,255,.85)',6);
    c.font='40px sans-serif';c.textAlign='center';c.fillText('☀️',90,70);
    for(let i=0;i<5;i++)crPuff(c,520+i*40,70+(i%2)*10,28,'rgba(235,239,245,.97)');c.strokeStyle='rgba(80,140,220,.8)';c.lineWidth=2;for(let i=0;i<20;i++){const x=510+i*9,ph=(t*1.6+i*0.17)%1;c.beginPath();c.moveTo(x,100+ph*(GY-110));c.lineTo(x-3,112+ph*(GY-110));c.stroke();}
    crPill(c,'H 高氣壓',200,GY+40,'#fff','#1e5bd6',nar?22:17);crPill(c,'L 低氣壓',600,GY+40,'#fff','#d32f2f',nar?22:17);
    if(!nar){c.fillStyle='#14304f';c.font='bold 14px sans-serif';c.fillText('空氣往下沉，變暖變乾',200,230);c.fillText('雲消失 → 晴朗',200,250);
      c.fillStyle='#fff';c.fillText('空氣往中間擠、往上升',600,230);c.fillText('變冷 → 凝結成雲 → 下雨',600,250);}}
  function top(c,t,dt,nar){c.fillStyle='#3d78b8';c.fillRect(0,0,W,H);
    const sys=(cx,cy,out,col,lab,sub)=>{c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;for(const r of [50,95,140]){c.beginPath();c.arc(cx,cy,r,0,7);c.stroke();}
      const P=out?swH:swL;while(P.length<36)P.push({r:out?30+Math.random()*120:40+Math.random()*110,a:Math.random()*7});
      for(const p of P){const pr=p.r,pa=p.a;if(out){p.r+=dt*35;p.a+=dt*0.5;if(p.r>150){p.r=30;p.a=Math.random()*7;}}else{p.r-=dt*35;p.a-=dt*0.5;if(p.r<30){p.r=150;p.a=Math.random()*7;}}
        const tr=p.r-(out?1:-1)*8,ta=p.a-(out?1:-1)*0.12;c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2.5;c.beginPath();c.moveTo(cx+Math.cos(ta)*tr,cy+Math.sin(ta)*tr);c.lineTo(cx+Math.cos(p.a)*p.r,cy+Math.sin(p.a)*p.r);c.stroke();}
      c.fillStyle=col;c.font='bold 54px sans-serif';c.textAlign='center';c.fillText(lab,cx,cy+18);crPill(c,sub,cx,cy+190,'#fff','rgba(10,30,60,.8)',nar?20:15);};
    for(let i=0;i<4;i++)crPuff(c,560+i*28,130+(i%2)*40,22,'rgba(240,244,250,.6)');
    sys(200,170,true,'#90caf9','H',nar?'往外、順時鐘':'風往外吹、順時鐘轉');sys(600,170,false,'#ff8a80','L',nar?'往內、逆時鐘':'風往中心吹、逆時鐘轉');
  }
  function frame(t,dt){if(!cv||!OnScreen(cv))return;fitCanvas(cv);const nar=cv.clientWidth<560;const c=ctx;c.save();c.scale(cv.width/W,cv.height/H);c.clearRect(0,0,W,H);
    if(view==='side')side(c,t,dt,nar);else top(c,t,dt,nar);c.restore();}
  return {init,frame,set};
})();

/* ---- 海風和陸風：沙子和水，誰比較快變熱？ ---- */
const SeaLand=(()=>{
  let cv,ctx,hr=14,play=true;const parts=[];
  const W=800,H=360,GY=280;
  const sand=h=>26+8*Math.sin((h-9)/24*Math.PI*2),water=h=>26+1.2*Math.sin((h-11)/24*Math.PI*2);
  function init(c){cv=c;ctx=c.getContext('2d');for(let i=0;i<40;i++)parts.push({s:Math.random(),l:Math.random()});upd();}
  function setH(h){hr=h;play=false;$('#slPlay').textContent='▶ 播放一整天';upd();}
  function toggle(){play=!play;$('#slPlay').textContent=play?'⏸ 停止':'▶ 播放一整天';}
  function upd(){const d=sand(hr)-water(hr);$('#slH').value=Math.round(hr);$('#slHv').textContent=`${String(Math.floor(hr)).padStart(2,'0')}:00`;
    $('#slSay').innerHTML=`沙灘 <b>${sand(hr).toFixed(1)}℃</b>、海水 <b>${water(hr).toFixed(1)}℃</b>。`+(d>0.6?'陸地比較熱，陸地上的熱空氣上升，海上涼空氣吹過來補：吹<b>海風</b>（從海吹向陸地）。':d<-0.6?'陸地冷得比較快，換成海上比較暖、空氣上升，陸地的空氣吹過去補：吹<b>陸風</b>（從陸地吹向海）。':'陸地和海水溫度差不多，風很小（正在轉換風向）。');}
  function frame(t,dt){if(!cv||!OnScreen(cv))return;fitCanvas(cv);const nar=cv.clientWidth<560;if(play){hr=(hr+dt*1.2)%24;upd();}
    const c=ctx;c.save();c.scale(cv.width/W,cv.height/H);const day=hr>6&&hr<18,d=sand(hr)-water(hr),k=clamp(Math.abs(d)/6,0,1),dir=d>0.6?1:d<-0.6?-1:0;
    const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,day?'#4f9be0':'#0f1f3d');g.addColorStop(1,day?'#cfe9fb':'#33476b');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.font='34px sans-serif';c.textAlign='center';c.fillText(day?'☀️':'🌙',W/2,46);
    c.fillStyle='#2d74b8';c.fillRect(0,GY,W/2,H-GY);const sc=Math.round(lerp(200,240,clamp((sand(hr)-18)/16,0,1)));c.fillStyle=`rgb(${sc},${sc-30},${sc-110})`;c.fillRect(W/2,GY-6,W/2,H-GY+6);
    // 環流
    if(dir){for(const p of parts){p.s=(p.s+dt*0.12*k)%1;const s=p.s,L=150+p.l*60,cx=W/2,cy=GY-80,rx=L+60,ry=60+p.l*20;const a=(dir>0?-1:1)*s*Math.PI*2+Math.PI/2;
        const x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry,a2=a-(dir>0?-1:1)*0.15,x2=cx+Math.cos(a2)*rx,y2=cy+Math.sin(a2)*ry;c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3;c.beginPath();c.moveTo(x2,y2);c.lineTo(x,y);c.stroke();}
      crArrow(c,dir>0?W/2-160:W/2+160,GY-24,dir>0?W/2+120:W/2-120,GY-24,dir>0?'#ffd54f':'#90caf9',6);crPill(c,dir>0?'海風 ➜':'⬅ 陸風',W/2,GY-50,'#14304f',dir>0?'#ffd54f':'#90caf9',nar?24:18);}
    else crPill(c,'幾乎沒有風',W/2,GY-50,'#fff','rgba(10,30,60,.75)',nar?22:16);
    const lab=(t2,x,v)=>{crPill(c,`${t2} ${v.toFixed(1)}℃`,x,GY+48,'#fff',v>28?'rgba(229,57,53,.9)':v<24?'rgba(30,136,229,.9)':'rgba(10,30,60,.8)',nar?22:16);};
    lab('海水',W/4,water(hr));lab('沙灘',W*3/4,sand(hr));
    // 小圖：一天的溫度
    if(!nar){const ox=20,oy=70,w=200,h=90;c.fillStyle='rgba(255,255,255,.85)';roundRect(c,ox-8,oy-22,w+16,h+40,10);c.fill();c.fillStyle='#14304f';c.font='bold 12px sans-serif';c.textAlign='left';c.fillText('一天的溫度',ox,oy-8);
      const X=h0=>ox+h0/24*w,Yv=v=>oy+h-(v-16)/20*h;for(const [f,col] of [[sand,'#e8590c'],[water,'#1e88e5']]){c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();for(let h0=0;h0<=24;h0+=0.5){const p=[X(h0),Yv(f(h0))];h0?c.lineTo(...p):c.moveTo(...p);}c.stroke();}
      c.strokeStyle='#444';c.lineWidth=1;c.beginPath();c.moveTo(X(hr),oy);c.lineTo(X(hr),oy+h);c.stroke();c.fillStyle='#e8590c';c.fillText('沙',X(15)+4,Yv(sand(15))+12);c.fillStyle='#1e88e5';c.fillText('水',X(2),Yv(water(2))-4);
      c.fillStyle='#555';c.fillText('0 時',ox,oy+h+12);c.textAlign='right';c.fillText('24 時',ox+w,oy+h+12);}
    c.restore();}
  return {init,frame,setH,toggle};
})();

/* ---- 世界氣候帶 ---- */
const CLIM_CITY={ // 月均溫(℃)、月雨量(毫米)，各國氣象機構 30 年平均的約略值
 臺北:{z:'C',lon:121.5,lat:25.0,t:[16.1,16.5,18.5,21.9,25.2,27.7,29.6,29.2,27.4,24.7,21.8,17.9],r:[95,175,181,180,248,323,246,323,363,147,82,77],d:'北部屬於溫帶（副熱帶溼潤氣候），四季分明、全年有雨；北迴歸線以南的嘉義、高雄、屏東屬於熱帶，冬天比較乾。'},
 新加坡:{z:'A',lon:103.8,lat:1.3,t:[26.5,27.1,27.5,28.0,28.3,28.3,27.9,27.9,27.6,27.6,26.9,26.4],r:[242,162,186,179,172,162,159,176,170,194,257,288],d:'熱帶雨林氣候：一年到頭都熱，每個月都下很多雨，幾乎每天午後都有雷雨。'},
 開羅:{z:'B',lon:31.2,lat:30.0,t:[14.0,15.1,17.6,21.1,24.5,26.9,27.6,27.5,26.0,23.6,19.4,15.6],r:[5,4,4,1,0,0,0,0,0,1,3,6],d:'沙漠氣候：一年只下約 25 毫米的雨，比臺北一場大雨還少；白天很熱、晚上很涼。'},
 東京:{z:'C',lon:139.7,lat:35.7,t:[5.4,6.1,9.4,14.3,18.8,21.9,25.7,26.9,23.3,18.0,12.5,7.7],r:[60,56,118,125,138,168,154,168,210,198,93,51],d:'溫帶溼潤氣候：夏天炎熱多雨、冬天冷而乾，和臺北比冬天冷了 10℃ 左右。'},
 倫敦:{z:'C',lon:-0.1,lat:51.5,t:[5.2,5.3,7.6,9.9,13.3,16.5,18.7,18.5,15.7,12.0,8.0,5.5],r:[55,41,42,44,49,45,45,50,49,69,59,55],d:'溫帶海洋性氣候：緯度比北海道還高，但有暖流經過，冬天不太冷；常常下小雨，每個月雨量差不多。'},
 莫斯科:{z:'D',lon:37.6,lat:55.8,t:[-6.2,-5.9,-0.7,6.9,13.6,17.3,19.7,17.6,11.9,5.8,-0.5,-4.4],r:[53,44,39,36,61,77,84,78,66,70,52,51],d:'冷溫帶（大陸型）氣候：冬天很長、平均氣溫在 0℃ 以下，會積雪好幾個月；夏天短而溫暖。'},
 烏特恰維克:{z:'E',lon:-156.8,lat:71.3,t:[-25,-26,-25,-17,-6,2,5,4,-1,-9,-18,-23],r:[4,4,3,4,4,8,25,26,17,11,6,4],d:'寒帶（苔原）氣候：在美國阿拉斯加北極圈內，只有夏天兩三個月高於 0℃，地底下是永凍土，冬天有一段時間太陽不會升起。'}};
const ClimZones=(()=>{
  const Z={A:['熱帶','#2e9b55'],B:['乾燥帶','#e0a33a'],C:['溫帶','#7cc36b'],D:['冷帶','#5b8fd6'],E:['寒帶','#a58fcf']};
  let map,mctx,gcv,gctx,zimg,base,seen=false,city='臺北';const RINGS=unwrapRings(decodeRings(GEO_WORLD,10));const L0=-25;
  const DES=[[10,24,30,9],[47,22,13,7],[70,28,8,6],[85,42,25,6],[105,42,10,5],[128,-25,14,7],[-111,31,8,7],[-70,-22,3,9],[19,-23,7,5]]; // 沙漠區：[中心經度, 中心緯度, 經度半徑, 緯度半徑]
  function zone(lon,lat){const a=Math.abs(lat);if(lat<-60||(lon>-60&&lon<-20&&lat>60)||a>67)return 'E';
    for(const [x0,y0,rx,ry] of DES)if(((lon-x0)/rx)**2+((lat-y0)/ry)**2<=1)return 'B';
    if(a<20)return 'A';if(a<23.5)return lat>0&&lon>-20&&lon<60?'B':'A';
    if(lat>0){const w=Math.sin(lon*0.15)*2;if(lat>50+w&&!(lon>-12&&lon<25&&lat<62))return 'D';if(lat>45+w&&(lon>40&&lon<140||lon<-60&&lon>-130))return 'D';}
    return 'C';}
  // 氣候帶底圖：每 1° 一格，第一次畫時算一次存成小圖，之後直接貼上
  function zoneImage(){if(zimg)return zimg;const st=1,ZW=360/st,ZH=140/st;zimg=document.createElement('canvas');zimg.width=ZW;zimg.height=ZH;const zc=zimg.getContext('2d'),id=zc.createImageData(ZW,ZH),D=id.data;
    const rgb={};for(const k in Z){const h=Z[k][1];rgb[k]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));}
    for(let j=0;j<ZH;j++)for(let i=0;i<ZW;i++){let lon=L0+(i+0.5)*st;if(lon>180)lon-=360;const c=rgb[zone(lon,80-(j+0.5)*st)],k=(j*ZW+i)*4;D[k]=c[0];D[k+1]=c[1];D[k+2]=c[2];D[k+3]=255;}
    zc.putImageData(id,0,0);return zimg;}
  function init(m,g){map=m;mctx=m.getContext('2d');gcv=g;gctx=g.getContext('2d');
    const box=$('#czCities');Object.keys(CLIM_CITY).forEach(k=>{const b=el('button',{class:'chip','data-c':k},`${k}`);b.onclick=()=>pick(k);box.appendChild(b);});
    $('#czLegend').innerHTML=Object.values(Z).map(([n,col])=>`<span class="lg"><i style="background:${col};width:18px;height:18px;border-radius:4px"></i>${n}</span>`).join('');
    map.addEventListener('click',e=>{const r=map.getBoundingClientRect(),lon=(e.clientX-r.left)/r.width*360+L0,lat=80-(e.clientY-r.top)/r.height*140;let best=null,bd=1e9;
      for(const [k,v] of Object.entries(CLIM_CITY)){let dx=Math.abs(((v.lon-lon)+540)%360-180),dy=v.lat-lat,dd=dx*dx+dy*dy;if(dd<bd){bd=dd;best=k;}}if(bd<200)pick(best);});
    pick('新加坡');
    // 這張卡片在頁面最下面：捲到附近才第一次畫，點分頁時才不會卡住
    if(typeof IntersectionObserver==='undefined'){seen=true;draw();}else new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){o.disconnect();seen=true;draw();}},{rootMargin:'400px'}).observe(map);}
  function pick(k){city=k;$$('#czCities .chip').forEach(b=>b.classList.toggle('on',b.dataset.c===k));const C=CLIM_CITY[k];
    const ty=C.t.reduce((a,b)=>a+b)/12,ry=C.r.reduce((a,b)=>a+b);$('#czSay').innerHTML=`<b style="color:${Z[C.z][1]}">${Z[C.z][0]}</b>｜年均溫約 <b>${ty.toFixed(1)}℃</b>，一年雨量約 <b>${ry.toLocaleString()} 毫米</b>（臺北約 2,440 毫米）。<br>${C.d}`;draw();}
  function draw(){if(!map||!seen)return;fitCanvas(map);const c=mctx,MW=map.width,MH=map.height,d=Math.min(window.devicePixelRatio||1,2);
    const X=lon=>((lon-L0+720)%360)/360*MW,Y=lat=>(80-lat)/140*MH;
    if(!base||base.width!==MW||base.height!==MH){base=document.createElement('canvas');base.width=MW;base.height=MH;const b=base.getContext('2d'); // 海＋陸地上色只在大小改變時畫一次
      b.fillStyle='#bcd9ef';b.fillRect(0,0,MW,MH);b.beginPath();for(const off of [-360,0,360])for(const r of RINGS){r.forEach(([x,y],i)=>{const px=(x+off-L0)/360*MW,py=Y(y);i?b.lineTo(px,py):b.moveTo(px,py);});b.closePath();}b.clip('evenodd');
      b.imageSmoothingEnabled=false;b.drawImage(zoneImage(),0,0,MW,MH);}
    c.drawImage(base,0,0);c.strokeStyle='rgba(255,255,255,.7)';c.setLineDash([4*d,4*d]);c.lineWidth=d;c.font=`${11*d}px sans-serif`;c.fillStyle='#24476b';c.textAlign='left';
    for(const [la,n] of [[23.5,'北迴歸線'],[0,'赤道'],[-23.5,'南迴歸線'],[66.5,'北極圈']]){c.beginPath();c.moveTo(0,Y(la));c.lineTo(MW,Y(la));c.stroke();c.fillText(n,4*d,Y(la)-3*d);}c.setLineDash([]);
    for(const [k,v] of Object.entries(CLIM_CITY)){const on=k===city;c.fillStyle=on?'#d32f2f':'#fff';c.strokeStyle='#222';c.lineWidth=d;c.beginPath();c.arc(X(v.lon),Y(v.lat),(on?6:4)*d,0,7);c.fill();c.stroke();
      c.font=`bold ${(on?13:11)*d}px sans-serif`;c.fillStyle='#111';c.textAlign=v.lon>150?'right':'left';c.fillText(k,X(v.lon)+(v.lon>150?-8:8)*d,Y(v.lat)+4*d);}
    graph();}
  function graph(){fitCanvas(gcv);const c=gctx,W=600,H=300;c.save();c.scale(gcv.width/W,gcv.height/H);
    const dark=matchMedia('(prefers-color-scheme: dark)').matches&&document.documentElement.dataset.theme!=='light';c.fillStyle=dark?'#18212c':'#fff';c.fillRect(0,0,W,H);const ink=dark?'#e6edf5':'#333';
    const L=56,R=540,T=30,B=250,X=i=>L+(i+0.5)*(R-L)/12,YT=v=>B-(v+30)/65*(B-T),YR=v=>B-v/400*(B-T);
    c.font='12px sans-serif';c.strokeStyle='rgba(128,128,128,.25)';c.lineWidth=1;c.textAlign='right';c.fillStyle='#e8590c';for(let v=-30;v<=35;v+=10){c.beginPath();c.moveTo(L,YT(v));c.lineTo(R,YT(v));c.stroke();c.fillText(v+'℃',L-6,YT(v)+4);}
    c.textAlign='left';c.fillStyle='#1e88e5';for(let v=0;v<=400;v+=100)c.fillText(v,R+6,YR(v)+4);c.fillText('毫米',R+6,T-10);
    const tp=CLIM_CITY['臺北'],C=CLIM_CITY[city];
    C.r.forEach((v,i)=>{const bw=(R-L)/12*0.6;c.fillStyle='rgba(30,136,229,.6)';c.fillRect(X(i)-bw/2,YR(Math.min(v,400)),bw,B-YR(Math.min(v,400)));});
    if(city!=='臺北'){c.strokeStyle='rgba(120,120,120,.8)';c.setLineDash([6,4]);c.lineWidth=2;c.beginPath();tp.t.forEach((v,i)=>i?c.lineTo(X(i),YT(v)):c.moveTo(X(i),YT(v)));c.stroke();c.setLineDash([]);}
    c.strokeStyle='#e8590c';c.lineWidth=3;c.beginPath();C.t.forEach((v,i)=>i?c.lineTo(X(i),YT(v)):c.moveTo(X(i),YT(v)));c.stroke();C.t.forEach((v,i)=>{c.fillStyle='#e8590c';c.beginPath();c.arc(X(i),YT(v),3.5,0,7);c.fill();});
    c.fillStyle=ink;c.textAlign='center';c.font='12px sans-serif';for(let i=0;i<12;i++)c.fillText((i+1)+'月',X(i),B+16);
    c.font='bold 15px sans-serif';c.textAlign='left';c.fillText(`${city} 的氣候圖`,L,18);c.font='12px sans-serif';c.fillStyle=dark?'#a5b3c2':'#666';c.fillText(city==='臺北'?'橘線：氣溫　藍柱：雨量':'橘線：氣溫　藍柱：雨量　灰虛線：臺北的氣溫',L,H-14);c.restore();}
  return {init,draw};
})();
