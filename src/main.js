/* ===== 主程式：組裝各單元 ===== */
let current='s0';
const inited={};
function show(p){current=p;$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.p===p));$$('#menuList button').forEach(b=>b.classList.toggle('on',b.dataset.p===p));$$('.page').forEach(s=>s.classList.toggle('on',s.id===p));
  closeMenu();const nb=$(`#nav button[data-p="${p}"]`);if(nb)$('#menuBtn').textContent='☰ '+nb.textContent.trim();initPage(p);leanPass(p);setTimeout(()=>{window.dispatchEvent(new Event('resize'));leanPass(p);},30);window.scrollTo({top:0});}
$$('#nav button').forEach(b=>b.onclick=()=>show(b.dataset.p));

/* ---- 單元選單（平板／手機：☰ 選單元） ---- */
$$('#nav button').forEach(b=>{const t=b.textContent.trim();const sp=t.indexOf(' ');
  const mb=el('button',{'data-p':b.dataset.p});mb.innerHTML=`<span class="e">${t.slice(0,sp)}</span><span>${t.slice(sp+1)}</span>`;
  mb.onclick=()=>show(b.dataset.p);$('#menuList').appendChild(mb);});
function openMenu(){$('#menuMask').classList.add('on');}
function closeMenu(){$('#menuMask').classList.remove('on');}
$$('#menuList button').forEach(b=>b.classList.toggle('on',b.dataset.p===current));
$('#menuBtn').onclick=openMenu;$('#menuClose').onclick=closeMenu;
$('#menuMask').onclick=e=>{if(e.target.id==='menuMask')closeMenu();};
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});

/* ---- 說明文字預設收合（平板）：點一下展開 ---- */
const LEAN_IDS=['wInfo','cInfo','fInfo','tInfo','wtInfo','rCmp'];
function leanPass(p){const sec=document.getElementById(p);if(!sec)return;
  sec.querySelectorAll('.card').forEach(c=>{
    if(c.classList.contains('lean')||c.dataset.nolean)return;
    if(LEAN_IDS.includes(c.id)){c.classList.add('lean');return;}
    if(c.querySelector('input,button,canvas,select,textarea,.chips'))return;
    if(c.textContent.trim().length>80)c.classList.add('lean');});}
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.card.lean');
  if(c&&!e.target.closest('button,a,input,select'))c.classList.toggle('open');});
$('#gCo2').onclick=()=>show('s5');
function updG(){$('#gCo2').textContent=`🏭 二氧化碳 ${Math.round(G.co2)} ppm`;$('#gTmp').textContent=`🌡️ 全球平均 ${G.temp.toFixed(1)}℃`;}
G.on(updG);updG();

function initPage(p){if(inited[p])return;inited[p]=1;
 if(p==='s0'){Globe.init($('#globeHost'));const ch=makeChain($('#gChain'));
   ch.show([{i:'☀️',t:'太陽加熱海洋'},{i:'💨',t:'水蒸發成水蒸氣'},{i:'☁️',t:'形成雲'},{i:'🌬️',t:'風把雲帶著走'},{i:'🌦️',t:'各地天氣改變'}],'天氣為什麼會變？');
   $('#gFly').onclick=()=>{Globe.flyTo(121,23.7,1.75);ch.show([{i:'🔍',t:'放大到臺灣'},{i:'🛰️',t:'從太空拍下雲的照片＝衛星雲圖'},{i:'➡️',t:'到「雲圖與天氣圖」頁看看'}],'下一步');};
   $('#gReset').onclick=()=>{Globe.reset();Globe.spin=true;$('#gSpin').checked=true;};
   $('#gSpin').onchange=e=>Globe.spin=e.target.checked;$('#gCloud').onchange=e=>Globe.clouds=e.target.checked;
   $$('#gSeason .chip').forEach(b=>b.onclick=()=>{$$('#gSeason .chip').forEach(x=>x.classList.remove('on'));b.classList.add('on');const s=+b.dataset.s;Globe.season=s;
     if(s===1)ch.show([{i:'☀️',t:'太陽直射北半球'},{i:'🌡️',t:'北半球變熱',d:'up'},{i:'🌊',t:'海水溫暖、蒸發旺盛',d:'up'},{i:'⛈️',t:'午後雷陣雨、颱風季'}],'夏天');
     else if(s===-1)ch.show([{i:'🌤️',t:'太陽直射南半球'},{i:'🌡️',t:'北半球變冷',d:'down'},{i:'🥶',t:'大陸冷氣團變強',d:'up'},{i:'❄️',t:'冷鋒、寒流南下臺灣'}],'冬天');
     else ch.show([{i:'🌸',t:'太陽直射赤道附近'},{i:'⚖️',t:'南北半球冷熱差不多'},{i:'🌦️',t:'冷暖空氣交替，天氣多變'}],'春天、秋天');});}
 if(p==='s1'){const ch=makeChain($('#wChain'));Water.init($('#wCv'),ch,$('#wInfo'));Cups.init($('#cupCv'));Water.setMode('cloud');
   $('#wT').oninput=e=>{Water.setT(+e.target.value);Water.updLabels();};$('#wSun').oninput=e=>{Water.sun=+e.target.value;Water.updLabels();};$('#wWind').oninput=e=>{Water.wind=+e.target.value;Water.updLabels();};
   $$('#wModes .chip').forEach(b=>b.onclick=()=>Water.setMode(b.dataset.m));$('#cupGo').onclick=()=>Cups.start();Water.updLabels();G.on(()=>Water.updLabels());
   makeQuiz($('#q1'),'q1',[
    {q:'清晨到山上露營，發現草葉上有許多小水珠，這最可能是什麼？',o:['霧','露','霜','雪'],a:1,w:'夜晚氣溫下降，水蒸氣遇到較冷的草葉凝結成小水滴，就是露。'},
    {q:'雨和雪最主要的差別是什麼？',o:['形成的位置不同','掉落到地面時的形態不同','顏色不同','形成的季節不同'],a:1,w:'雨和雪都從雲中掉落，差別在落到地面時是液態的水還是固態的冰晶。'},
    {q:'下列關於水循環的說法，哪一個正確？',o:['地下水不屬於水循環','植物會把水分蒸散到空氣中','霜是液態的水','雲只由水蒸氣組成，看不見'],a:1,w:'植物會蒸散水分；地下水也是水循環的一部分；霜是固態；雲是小水滴或冰晶。'},
    {q:'鋼杯實驗中，加了冰塊和食鹽的丙杯，杯外出現白色固體，它像哪一種天氣現象？',o:['露','霧','霜','雨'],a:2,w:'杯壁低於 0℃，水蒸氣直接變成冰晶附著，就像霜的形成。'}]);}
 if(p==='s2'){const ch=makeChain($('#cChain'));Charts.init($('#cCv'),ch,$('#cInfo'));
   $$('#cScen .chip').forEach(b=>b.onclick=()=>Charts.setScen(b.dataset.s));$$('#cView .chip').forEach(b=>b.onclick=()=>Charts.setView(b.dataset.v));
   $('#cBlend').oninput=e=>Charts.blend=+e.target.value;$('#cDay').oninput=e=>Charts.day=+e.target.value;$('#cReveal').onclick=()=>Charts.reveal();$('#cNew').onclick=()=>Charts.newGame();
   const syms=[['H','高氣壓'],['L','低氣壓'],['iso','等壓線'],['cold','冷鋒'],['warm','暖鋒'],['stat','滯留鋒'],['occ','囚錮鋒'],['ty','颱風']];
   syms.forEach(([k,n])=>{const b=el('button',{class:'sym','data-k':k});const c=el('canvas',{width:108,height:60});b.append(c,document.createTextNode(n));b.onclick=()=>Charts.showSym(k);$('#cSym').appendChild(b);
     const im=new Image();im.onload=()=>c.getContext('2d').drawImage(im,0,0,108,60);im.src=symImg({stat:'stationary',ty:'typhoon'}[k]||k,108,60);});
   const I=k=>`<img src="${symImg(k)}" alt="">`;
   makeQuiz($('#q2s'),'q2s',[
    {q:`這個符號叫什麼？${I('H')}`,o:['低氣壓中心','高氣壓中心','颱風','等壓線'],a:1,w:'藍色的 H 是高氣壓中心，越接近中心氣壓越高，天氣多半晴朗。'},
    {q:'哪一個是「低氣壓中心」的符號？',o:[I('H'),I('typhoon'),I('L'),I('iso')],a:2,w:'紅色的 L 是低氣壓中心，越接近中心氣壓越低，容易有雲雨。'},
    {q:`這些封閉的曲線叫什麼？${I('iso')}`,o:['鋒面','等壓線','颱風路徑','河流'],a:1,w:'把氣壓相同的點連起來的封閉曲線叫等壓線，單位是百帕。'},
    {q:`藍色線上有三角形，這是什麼鋒面？${I('cold')}`,o:['暖鋒','滯留鋒','冷鋒','囚錮鋒'],a:2,w:'冷鋒是藍色三角形，三角形尖端指向鋒面前進的方向。'},
    {q:'哪一個是「暖鋒」的符號？',o:[I('cold'),I('warm'),I('stationary'),I('occ')],a:1,w:'暖鋒是紅色半圓形，半圓指向鋒面前進的方向。'},
    {q:`紅藍相間、三角形和半圓在兩側，這是什麼鋒面？${I('stationary')}`,o:['滯留鋒','冷鋒','暖鋒','颱風'],a:0,w:'滯留鋒是冷、暖氣團勢均力敵形成的，常常陰雨連綿，梅雨季就是它造成的。'},
    {q:'哪一個是「囚錮鋒」的符號？',o:[I('stationary'),I('cold'),I('occ'),I('warm')],a:2,w:'囚錮鋒是紫色的，三角形和半圓交錯在同一側，冷鋒追上暖鋒時形成。'},
    {q:'地面天氣圖上，哪一個符號代表「颱風」的中心？',o:[I('L'),I('typhoon'),I('H'),I('iso')],a:1,w:'颱風用這個像漩渦的符號標示中心，四周的等壓線非常密集。'},
    {q:`颱風路線圖上的這個符號代表什麼？${I('td')}`,o:['強烈颱風','輕度颱風','熱帶性低氣壓','高氣壓'],a:2,w:'圓圈裡有叉叉（紫色）是熱帶性低氣壓，風還沒有強到颱風的程度。'},
    {q:'哪一個是「輕度颱風」的符號？',o:[I('sty'),I('ty'),I('td'),I('ts')],a:3,w:'輕度颱風是藍色、空心的颱風符號。'},
    {q:`這個綠色實心的颱風符號代表什麼？${I('ty')}`,o:['輕度颱風','中度颱風','強烈颱風','熱帶性低氣壓'],a:1,w:'綠色實心是中度颱風（近中心最大風速每秒 32.7～50.9 公尺）。'},
    {q:'哪一個是「強烈颱風」的符號？',o:[I('ty'),I('ts'),I('sty'),I('td')],a:2,w:'紅色實心是強烈颱風（近中心最大風速每秒 51.0 公尺以上）。'}],'✏️ 天氣符號小測驗');
   makeQuiz($('#q2'),'q2',[
    {q:'衛星雲圖上顏色偏白的地方，代表什麼？',o:['天氣晴朗','有雲層分布，有機會下雨','高氣壓中心','那裡是海洋'],a:1,w:'白色是雲，雲多的地方容易陰天或下雨。'},
    {q:'地面天氣圖上的「H」代表什麼？',o:['低氣壓中心，越接近中心氣壓越低','高氣壓中心，越接近中心氣壓越高','颱風中心','氣溫最高的地方'],a:1,w:'H 是高氣壓中心，範圍內氣壓比周圍高，越接近中心越高。'},
    {q:'「等壓線」是什麼？',o:['把氣溫相同的點連起來的線','把雨量相同的點連起來的線','把氣壓值相同的點連起來的線','鋒面的另一個名字'],a:2,w:'等壓線是氣壓相同的點連成的封閉曲線，單位是百帕。'},
    {q:'比較同一時間的雲圖和天氣圖，天氣圖上畫著鋒面的地方，雲圖上通常是？',o:['沒有雲','雲層較多','一片黑色的陸地','颱風眼'],a:1,w:'冷暖空氣交界處水蒸氣凝結，形成雲帶，所以鋒面附近雲多。'}]);}
 if(p==='s3'){const ch=makeChain($('#fChain'));Fronts.init($('#fCv'),$('#fX'),ch,$('#fInfo'));
   const lab=()=>{$('#fColdv').textContent=$('#fCold').value;$('#fWarmv').textContent=$('#fWarm').value;};
   $('#fCold').oninput=e=>{Fronts.cold=+e.target.value;lab();};$('#fWarm').oninput=e=>{Fronts.warm=+e.target.value;lab();};
   $$('#fScen .chip').forEach(b=>b.onclick=()=>{Fronts.setScen(b.dataset.s);lab();});$('#fPlay').onclick=()=>Fronts.toggle();$('#fReset').onclick=()=>{Fronts.reset();lab();};$('#fMass').onchange=e=>Fronts.mass=e.target.checked;
   $('#fView').onclick=e=>{const b=e.target;b.dataset.v=b.dataset.v==='chart'?'sat':b.dataset.v==='sat'?'blend':'chart';b.textContent='切換：'+{chart:'地面天氣圖',sat:'衛星雲圖',blend:'疊在一起'}[b.dataset.v];};lab();
   makeQuiz($('#q3'),'q3',[
    {q:'冷氣團勢力較強，往暖氣團推擠，迫使暖氣團後退，形成的是哪一種鋒面？',o:['暖鋒','冷鋒','滯留鋒','颱風'],a:1,w:'冷氣團推著暖氣團走，形成冷鋒。'},
    {q:'冷鋒通過臺灣以後，氣溫通常會怎麼變化？',o:['升高','降低','不會改變','一定下雪'],a:1,w:'冷鋒通過後，換成冷氣團籠罩，氣溫降低（課本：臺北 23.5℃ → 21.1℃）。'},
    {q:'每年 5、6 月的梅雨季，主要是哪一種鋒面造成的？',o:['冷鋒','暖鋒','滯留鋒','沒有鋒面'],a:2,w:'冷暖氣團勢均力敵，滯留鋒在臺灣附近徘徊，經常下雨。'},
    {q:'夏天時，臺灣主要受到哪一個氣團影響？',o:['大陸冷氣團','太平洋暖氣團','北極冷氣團','沙漠乾燥氣團'],a:1,w:'夏季受太平洋暖氣團影響，天氣溫暖、潮溼。'}]);}
 if(p==='s4'){const ch=makeChain($('#tChain'));Typhoon.init($('#tCv'),ch,$('#tInfo'));
   $$('#tMode .chip').forEach(b=>b.onclick=()=>Typhoon.setMode(b.dataset.m));$('#tIdx').oninput=e=>Typhoon.setIdx(+e.target.value);$('#tPlay').onclick=()=>Typhoon.togglePlay();
   const lab=()=>{$('#tSSTv').textContent=`${(+$('#tSST').value).toFixed(1)}℃`+(Math.abs(G.dT)>0.05?`（暖化 ${G.dT>0?'+':''}${(G.dT*0.8).toFixed(1)}）`:'');$('#tHighv').textContent=['很弱','','弱','','','普通','','強','','','很強'][+$('#tHigh').value]||$('#tHigh').value;};
   $('#tSST').oninput=e=>{Typhoon.sst=+e.target.value;lab();};$('#tHigh').oninput=e=>{Typhoon.high=+e.target.value;lab();};G.on(lab);lab();
   $('#tQuick').onclick=()=>Typhoon.quick();$('#tShowSST').onchange=e=>Typhoon.showSST=e.target.checked;$('#tShowHigh').onchange=e=>Typhoon.showHigh=e.target.checked;
   LeeExplain.init($('#tLeeCv'),makeChain($('#tLeeChain')));$$('#tLeeSteps .chip').forEach(b=>b.onclick=()=>{LeeExplain.setAuto(false);LeeExplain.step(+b.dataset.s);});
   $('#tLeeAuto').onclick=()=>LeeExplain.setAuto(!LeeExplain.auto);$('#tLeeGo3D').onclick=()=>{show('sw');setTimeout(()=>{try{WindTW.setTopic('foehn');}catch(e){}},120);};
   SpinExplain.init($('#tSpinCv'),makeChain($('#tSpinChain')));$$('#tSpinTabs .chip').forEach(b=>b.onclick=()=>SpinExplain.setTab(b.dataset.t));
   $('#tSpinHemi').onclick=()=>SpinExplain.setHemi(-SpinExplain.hemi);$('#tSpinFour').onclick=()=>SpinExplain.four();$('#tSpinRot').onchange=e=>SpinExplain.spin=e.target.checked;
   $('#tSpinClear').onclick=()=>SpinExplain.spin=$('#tSpinRot').checked;$('#tSpinChampi').onclick=()=>SpinExplain.champi();
   $('#tLeeSpin').onclick=()=>{SpinExplain.setTab('c');$('#tSpinCard').scrollIntoView({behavior:'smooth',block:'start'});};
   $$('#tZoom .chip').forEach(b=>b.onclick=()=>Typhoon.zoom(b.dataset.z));$('#tShowYL').onchange=e=>Typhoon.showYL=e.target.checked;
   $('#tView').onclick=e=>{const b=e.target;b.dataset.v=b.dataset.v==='sat'?'chart':'sat';b.textContent='切換：'+(b.dataset.v==='sat'?'地面天氣圖':'衛星雲圖');};
   makeQuiz($('#q4'),'q4',[
    {q:'在衛星雲圖上，颱風看起來是什麼樣子？',o:['一條細長的雲帶','螺旋狀的濃密雲團','完全沒有雲','一個大大的 H'],a:1,w:'颱風在雲圖上是螺旋狀的濃密雲團，有時看得到颱風眼。'},
    {q:'在地面天氣圖上，颱風的特徵是什麼？',o:['等壓線分布非常密集的低氣壓','等壓線很稀疏的高氣壓','一條藍色三角形的線','沒有等壓線'],a:0,w:'颱風是等壓線非常密集的低氣壓。'},
    {q:'想知道颱風生成後往哪裡走、強度怎麼變，最適合看哪一種資料？',o:['累積雨量圖','颱風行進路線圖','溫度計','星座盤'],a:1,w:'颱風行進路線圖可以看出生成和消散地點、路線和強度變化。'},
    {q:'某颱風近中心最大風速是每秒 40 公尺，它屬於哪一級？',o:['輕度颱風','中度颱風','強烈颱風','熱帶性低氣壓'],a:1,w:'32.7～50.9 公尺／秒是中度颱風。'},
    {q:'北半球颱風的風為什麼是逆時鐘方向旋轉？',o:['因為海水是逆時鐘流動的','因為往中心吹的風，受地球自轉影響往右偏','因為月亮把它轉起來','每個颱風都不一樣，隨便轉'],a:1,w:'空氣往低氣壓中心擠，在北半球一路往右偏（科氏力），就繞成逆時鐘的漩渦；南半球相反，是順時鐘。'},
    {q:'颱風的風「逆時鐘轉」，跟薔琵打轉有什麼關係？',o:['逆時鐘轉會讓颱風自己繞圈圈','逆時鐘的風決定臺灣吹西風，在花東形成背風低壓把颱風拉住','兩者完全沒有關係','逆時鐘轉讓颱風變成順時鐘'],a:1,w:'颱風自己旋轉不會讓它繞圈。颱風在東北方時，逆時鐘的風讓臺灣吹西風，翻過中央山脈在花東形成背風低壓；推力又弱，才被拉住繞了一圈。'},
    {q:'2026 年薔琵颱風在宜蘭外海「繞了一圈」，主要原因是什麼？',o:['海水突然結冰','太平洋高氣壓的推力變弱，又被花東的背風低壓拉住','颱風迷路了','颱風眼不見了'],a:1,w:'推力（引導氣流）弱的時候，背風低壓的拉力就占上風，颱風在原地打轉。'},
    {q:'颱風的風從西邊翻過中央山脈往下吹，為什麼臺東會變得又熱又乾？',o:['空氣下山時溫度升高，水分已經在山的西邊下成雨了','太陽突然變大','海水變得很熱','颱風眼剛好經過'],a:0,w:'爬山變冷下雨、下山變熱變乾，這就是焚風。'},
    {q:'颱風登陸臺灣之後，強度通常會？',o:['變得更強','減弱','完全不變','變成冷鋒'],a:1,w:'高山破壞颱風結構，陸地也沒有溫暖海水供應水蒸氣，所以會減弱。'}]);}
 if(p==='s5'){const ch=makeChain($('#kChain'));Climate.init($('#gCv'),$('#twCv'),$('#ghCv'),ch);
   ch.show([{i:'🏭',t:'二氧化碳增加',d:'up'},{i:'🌫️',t:'溫室效應增強',d:'up'},{i:'🌡️',t:'全球氣溫上升',d:'up'}],'科學家的發現');
   $('#kCo2').oninput=e=>Climate.setCo2(+e.target.value);$$('#s5 .chip[data-c]').forEach(b=>b.onclick=()=>Climate.setCo2(clamp(G.co2+ +b.dataset.c,280,800),b.dataset.w));
   $$('#s5 .chip[data-set]').forEach(b=>b.onclick=()=>Climate.setCo2(+b.dataset.set,+b.dataset.set===280?'回到過去：二氧化碳':'二氧化碳'));
   $('#kT').onchange=$('#kC').onchange=()=>Climate.drawGlobal();$('#kRain').oninput=e=>Climate.rainGauge(+e.target.value);Climate.rainGauge(120);$$('#s5 .chip[data-r]').forEach(b=>b.onclick=()=>{$('#kRain').value=b.dataset.r;Climate.rainGauge(+b.dataset.r);});
   Climate.updImpacts();setTimeout(()=>{Climate.drawGlobal();Climate.drawTaiwan();},50);
   window.addEventListener('resize',()=>{if(current==='s5'){Climate.drawGlobal();Climate.drawTaiwan();Climate.updImpacts();}});
   makeQuiz($('#q5'),'q5',[
    {q:'「天氣」和「氣候」有什麼不同？',o:['兩個意思完全一樣','天氣是短時間的大氣變化；氣候是長時間天氣的平均狀態和趨勢','天氣只看溫度，氣候只看雨量','氣候是每天的天氣預報'],a:1,w:'天氣看短時間，氣候看很長時間的平均和趨勢。'},
    {q:'下列哪一種氣體「不是」溫室氣體？',o:['二氧化碳','水蒸氣','甲烷','氧氣'],a:3,w:'二氧化碳、水蒸氣、甲烷都能吸收熱能，氧氣不是溫室氣體。'},
    {q:'觀察這一百多年的圖表，全球平均氣溫和二氧化碳濃度有什麼關係？',o:['二氧化碳增加，氣溫也跟著上升','二氧化碳增加，氣溫下降','兩者都沒有改變','氣溫上升讓二氧化碳消失'],a:0,w:'兩條線都一起往上升，科學家發現氣候變遷和溫室氣體增加有關。'},
    {q:'在臺灣，24 小時內累積雨量超過多少毫米，稱為豪雨？',o:['50 毫米','80 毫米','200 毫米','1000 毫米'],a:2,w:'24 小時累積 200 毫米以上（或 3 小時 100 毫米以上）稱為豪雨。'},
    {q:'下列哪一種做法，對減少碳足跡比較有幫助？',o:['多吃牛肉','使用一次性餐具','多搭乘大眾運輸工具','把冷氣開到最冷'],a:2,w:'搭大眾運輸能減少燃燒化石燃料產生的二氧化碳。'}]);}
 if(p==='sg'){World.init();
   makeQuiz($('#qg'),'qg',[
    {q:'看「暖化條紋」，到 2025 年為止，全球有紀錄以來最熱的是哪一年？',o:['1880 年','1998 年','2016 年','2024 年'],a:3,w:'2024 年是有紀錄以來最熱的一年，也是第一次整年比工業革命前高出超過 1.5℃。'},
    {q:'2024 年杜拜一天下了約 160 毫米的雨，為什麼淹得那麼嚴重？',o:['因為 160 毫米是臺灣的超大豪雨','杜拜平常一年只下約 100 毫米，排水系統不是為大雨設計的','因為杜拜在海底','因為下的是冰雹'],a:1,w:'160 毫米在臺灣只是大雨等級，但杜拜很少下雨，一天就下了一年半的雨量，排水來不及。'},
    {q:'「聖嬰現象」是怎麼發生的？',o:['北極的冰全部融化','赤道太平洋的信風變弱，溫暖的海水往東流','月亮離地球太近','臺灣的颱風太多'],a:1,w:'信風變弱，原本堆在印尼附近的溫暖海水往東流回來，下雨的地方也跟著往東移。'},
    {q:'聖嬰年時，下列哪一個地方比較容易發生乾旱、野火？',o:['印尼和澳洲','秘魯沿海','美國南部','東非'],a:0,w:'暖水和雨雲往東移，印尼、澳洲一帶就少雨，容易乾旱和野火。'},
    {q:'2025 年颶風梅莉莎一天多就變成最強的五級，最主要的原因是什麼？',o:['加勒比海的海水特別熱','颶風碰到高山','冬天的冷氣團','月亮的引力'],a:0,w:'海水越熱，提供颶風（颱風）越多能量，就越容易快速增強，和颱風頁的實驗一樣。'},
    {q:'2025 年洛杉磯大火時，從山上往下衝、又乾又熱的聖塔安娜風，很像臺灣的哪一種風？',o:['海風','焚風','梅雨','東北季風帶來的雨'],a:1,w:'空氣從山上往下衝會變熱、變乾，和臺灣的焚風、落山風很像。'},
    {q:'珊瑚為什麼會「白化」？',o:['被魚吃掉顏色','海水太熱，住在珊瑚裡的藻類離開了','太陽太大把珊瑚曬白','海水太冷'],a:1,w:'珊瑚的顏色和養分大多來自共生的藻類，海水太熱時藻類離開，珊瑚就變白、變虛弱。'},
    {q:'2025 年瑞士冰河崩塌埋住村莊，但大部分村民平安，是因為什麼？',o:['運氣好','科學家監測到山在移動，提早讓村民撤離','冰河會先發出警報聲','村民剛好去旅行'],a:1,w:'持續監測和提早撤離能救命，就像臺灣颱風、豪雨時山區的預防性撤離。'}],'✏️ 全球氣候事件小測驗');}
 if(p==='sr'){RealWx.init();}
 if(p==='sw'){const ch=makeChain($('#wtChain'));WindTW.init($('#wtHost'),ch,$('#wtInfo'),$('#wtProf'),$('#wtCause'));
   makeQuiz($('#qw'),'qw',[
    {q:'冬天臺灣吹東北季風，哪裡比較容易下雨？',o:['中南部','北部和東北部（迎風面）','澎湖','全臺灣都不下雨'],a:1,w:'東北季風碰到山被抬升形成雲雨，北部、東北部是迎風面。'},
    {q:'為什麼冬天吹東北季風、夏天吹西南季風？',o:['因為地球自轉方向改變','因為陸地和海洋冷熱變化的速度不同','因為月亮的引力','因為颱風太多'],a:1,w:'陸地熱得快也冷得快：冬天大陸冷形成高氣壓，夏天大陸熱形成低氣壓，風向就跟著季節改變。'},
    {q:'新竹的米粉、柿餅常利用哪一種風來風乾？',o:['焚風','落山風','九降風','海風'],a:2,w:'九降風是東北季風經過臺灣海峽漏斗般的地形後變強，又乾又強，適合風乾食物。'},
    {q:'焚風為什麼又熱又乾？',o:['因為它從沙漠吹來','空氣爬山時水氣變成雨掉光了，下山時又一路變熱','因為太陽特別大','因為它經過火山'],a:1,w:'爬山時變冷、水氣凝結下雨；翻過山後的乾空氣往下衝，每下降 100 公尺約熱 1℃。'},
    {q:'晴朗的白天，海邊通常吹哪一種風？',o:['陸風（從陸地吹向海）','海風（從海吹向陸地）','完全沒有風','焚風'],a:1,w:'白天陸地熱得快，陸上熱空氣上升，海上涼空氣吹過來補充，就是海風。'},
    {q:'恆春半島的落山風最常出現在什麼時候？',o:['夏天午後','颱風眼經過時','約 10 月到隔年 4 月東北季風強時','每天早上'],a:2,w:'東北季風翻過中央山脈南端較低的山頭，沿坡往下衝，形成強勁的落山風。'}],'✏️ 臺灣的風小測驗');}
 updateScore();
}
window.addEventListener('resize',()=>{Globe.resize();if(inited.sw)WindTW.resize();if(inited.sg)World.resize();});
let lastT=performance.now();
function loop(now){const dt=Math.min(0.05,(now-lastT)/1000);lastT=now;const t=now/1000;
  try{
  if(current==='s0')Globe.frame(now);
  if(current==='s1'){Water.step(dt);Water.draw(t);Cups.draw(dt);}
  if(current==='s2')Charts.frame(t);
  if(current==='s3')Fronts.frame(t,dt);
  if(current==='s4')Typhoon.frame(t,dt);
  if(current==='s5'){Climate.drawGH(t,dt);Impacts.frame(dt);Impacts.drawRain(dt);}
  if(current==='sr')RealWx.frame(dt);
  if(current==='sg')World.frame(t,dt);
  if(current==='sw')WindTW.frame(t,dt);
  }catch(e){console.error(e);}
  requestAnimationFrame(loop);}
$$('img[data-sym]').forEach(i=>i.src=symImg(i.dataset.sym));
initPage('s0');requestAnimationFrame(loop);
