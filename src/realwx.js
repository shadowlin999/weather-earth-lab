/* ===== 真實天氣：中央氣象署即時圖資（需要網路） ===== */
const RealWx=(()=>{
  const BASE='https://www.cwa.gov.tw';
  const PROD={irgray:{tab:'Tab3',n:'紅外線黑白（白天晚上都能看）'},ircolor:{tab:'Tab1',n:'紅外線彩色（顏色越紅，雲頂越高越冷）'},true:{tab:'Tab4',n:'真實色彩（只有白天看得到）'},vis:{tab:'Tab0',n:'可見光黑白（只有白天看得到）'}};
  const AREA={LCC:'Area1',TWI:'Area2',FDK:'Area0'};
  let sat={prod:'irgray',area:'LCC',step:6,frames:[],i:0,play:false,acc:0,cache:{}};
  let sfc={frames:[],i:0,play:false,acc:0,cache:{}};
  let online=null,loadedAt=null,sync=true,mode='live',arch=null,archProd=0;
  const AR='真實天氣存檔/';
  function loadScript(url,ms=12000){return new Promise(res=>{const s=document.createElement('script');let done=false;const fin=v=>{if(done)return;done=true;res(v);};
    s.src=url+(url.includes('?')?'&':'?')+'_='+Date.now();s.onload=()=>fin(true);s.onerror=()=>fin(false);setTimeout(()=>fin(false),ms);document.head.appendChild(s);});}
  function loadImg(url,ms=15000){return new Promise(res=>{const i=new Image();let d=false;const f=v=>{if(!d){d=true;res(v?i:null);}};i.onload=()=>f(true);i.onerror=()=>f(false);setTimeout(()=>f(false),ms);i.src=url;});}
  function status(html,cls){const b=$('#rStatus');b.className='rstatus '+(cls||'');b.innerHTML=html;}
  async function loadArchive(){if(window.CWA_ARCHIVE){arch=window.CWA_ARCHIVE;return true;}const ok=await loadScript(AR+'index.js',5000);arch=ok&&window.CWA_ARCHIVE?window.CWA_ARCHIVE:null;return !!arch;}
  function archInfo(){if(!arch)return '本機還沒有存檔。';const n=arch.products.reduce((s,p)=>s+p.frames.length,0)+arch.sfc.length;const all=arch.products.flatMap(p=>p.frames.map(f=>f.t)).concat(arch.sfc.map(f=>f.t)).sort();return `本機存檔共 ${n} 張圖（${all.length?all[0].slice(0,10)+' ～ '+all[all.length-1].slice(0,10):''}），最後更新 ${arch.updated}。`;}
  function setMode(m){mode=m;$$('#rMode .chip').forEach(b=>b.classList.toggle('on',b.dataset.v===m));$('#rLiveOnly').style.display=m==='live'?'':'none';$('#rArchOnly').style.display=m==='arch'?'':'none';
    $$('#rStep .chip[data-v="1"]').forEach(b=>b.style.display=m==='live'?'':'none');if(m==='arch'&&sat.step===1){sat.step=6;$$('#rStep .chip').forEach(b=>b.classList.toggle('on',b.dataset.v==='6'));} // 存檔模式沒有每 10 分鐘，改回每 1 小時
    sat.cache={};sfc.cache={};
    if(m==='arch'){if(!arch){status('💾 本機還沒有存檔。請先在 <b>單元一</b> 資料夾按兩下「真實天氣_立即存檔.bat」（需要網路），之後沒網路也能看。','bad');sat.frames=[];sfc.frames=[];showSat();showSfc();buildTy(false);buildCmp();return;}
      status('💾 正在看<b>本機存檔</b>（不需要網路）。'+archInfo(),'ok');buildProdChips();buildSat();buildSfc();buildTy(true);buildCmp();}
    else refresh();}
  async function refresh(){
    await loadArchive();
    if(mode==='arch'){setMode('arch');return;}
    status('⏳ 正在連線到中央氣象署，下載最新的衛星雲圖和天氣圖……','wait');
    const [a,b,c,d]=await Promise.all([loadScript(BASE+'/Data/js/obs_img/Observe_sat.js'),loadScript(BASE+'/Data/js/fcst/MFC_SFCcombo_C_Data.js'),loadScript(BASE+'/Data/js/fcst/MFC_weekfcst_Data.js'),loadScript(BASE+'/Data/js/typhoon/TY_NEWS-Data.js')]);
    online=a||b||c;loadedAt=new Date();
    if(!online){
      if(arch){setMode('arch');status('📴 現在連不上中央氣象署，已自動改成看<b>本機存檔</b>。'+archInfo(),'ok');return;}
      const test=await loadImg(BASE+'/V8/assets/img/cwb/earthquake/Processing.jpg',8000);
      status(test?'⚠️ 已連上中央氣象署網站，但資料清單讀不到（網站可能改版）。請改用下方「開啟氣象署網頁」按鈕，或先用模擬頁練習。':'📴 目前沒有網路（或學校網路擋住了氣象署網站），而且本機還沒有存檔。<br>請先到 <a href="#" data-go="s2">🛰️ 雲圖與天氣圖</a> 用模擬圖練習；有網路時按兩下「真實天氣_立即存檔.bat」，以後沒網路也能看。','bad');
      $$('#rStatus [data-go]').forEach(x=>x.onclick=e=>{e.preventDefault();show(x.dataset.go);});
      $('#rSatInfo').textContent='';$('#rSfcInfo').textContent='';$('#rTy').innerHTML='<h3>🌀 目前的颱風</h3><p>需要網路或本機存檔才能查看。</p>';buildCmp();return;}
    status(`✅ 已取得中央氣象署最新資料（${loadedAt.getHours()}:${String(loadedAt.getMinutes()).padStart(2,'0')} 更新）。圖片版權屬中央氣象署。`+(arch?'　'+archInfo():''),'ok');
    buildSat();buildSfc();buildTy(d);buildCmp();
  }
  function tp(s){const m=s.match(/(\d+)-(\d+)-(\d+) (\d+):(\d+)/);return new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]);}
  function buildProdChips(){const box=$('#rArchProd');box.innerHTML='';arch.products.forEach((p,k)=>{if(!p.frames.length)return;const b=el('button',{class:'chip'+(k===archProd?' on':'')},`${p.name}（${p.frames.length}）`);b.onclick=()=>{archProd=k;buildProdChips();buildSat();};box.appendChild(b);});}
  function buildDates(){const sel=$('#rDate');const ds=[...new Set(sat.frames.map(f=>f.time.toDateString()))];sel.innerHTML=sat.frames.length?ds.map(d=>{const i=sat.frames.findIndex(f=>f.time.toDateString()===d);const x=sat.frames[i].time;return `<option value="${i}">${x.getFullYear()}/${x.getMonth()+1}/${x.getDate()}（${'日一二三四五六'[x.getDay()]}）</option>`;}).join(''):'';}
  // ---- 衛星雲圖 ----
  function buildSat(){if(mode==='arch'){const p=arch&&arch.products[archProd];const st=sat.step===1?1:sat.step/6;sat.frames=p?p.frames.map(f=>({url:AR+f.f,text:f.t,time:tp(f.t)})).filter((f,i,a)=>f.time.getHours()%st===0||a.length<30):[];const s=$('#rSatT');s.max=Math.max(0,sat.frames.length-1);sat.i=sat.frames.length-1;s.value=sat.i;buildDates();showSat();return;}
    try{
      const t=PROD[sat.prod].tab,a=AREA[sat.area];const node=SatImg[t][a];const list=(node.size1||node.size0).C;
      const all=Object.keys(list).map(k=>list[k]).reverse(); // 由舊到新
      sat.frames=all.filter((f,i)=>(all.length-1-i)%sat.step===0).map(f=>({url:BASE+'/Data/satellite/'+f.img,text:f.text,time:parseT(f.text)}));
    }catch(e){sat.frames=[];}
    const s=$('#rSatT');s.max=Math.max(0,sat.frames.length-1);sat.i=sat.frames.length-1;s.value=sat.i;buildDates();showSat();}
  function parseT(t){const m=t.match(/(\d+)\/(\d+)\/(\d+) (\d+):(\d+)/);return m?new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]):null;}
  function fmt(d){const w='日一二三四五六'[d.getDay()];return `${d.getMonth()+1} 月 ${d.getDate()} 日（${w}）${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;}
  function ago(d){const h=(Date.now()-d)/3600000;return h<1?'約 1 小時內':h<24?`約 ${Math.round(h)} 小時前`:`約 ${Math.floor(h/24)} 天 ${Math.round(h%24)} 小時前`;}
  function getImg(cache,url){if(!cache[url]){const i=new Image();i.src=url;cache[url]=i;}return cache[url];}
  function showSat(){const f=sat.frames[sat.i];const box=$('#rSatImg');if(!f){box.removeAttribute('src');box.style.display='none';$('#rSatInfo').textContent=mode==='arch'?'本機存檔中沒有這種雲圖。':'這個種類的雲圖暫時沒有資料。';return;}
    const im=getImg(sat.cache,f.url);box.src=f.url;box.alt='衛星雲圖 '+f.text;box.style.display='block';
    $('#rSatInfo').innerHTML=`<b>${fmt(f.time)}</b>　${sat.i===sat.frames.length-1&&mode==='live'?'<span class="tag now">最新</span>':'<span class="tag">'+ago(f.time)+'</span>'}`;
    // 預先載入下一張
    const n=sat.frames[(sat.i+1)%sat.frames.length];if(n)getImg(sat.cache,n.url);
    if(sync&&sfc.frames.length){let best=-1;sfc.frames.forEach((g,k)=>{if(g.kind==='obs'&&g.time<=f.time)best=k;});if(best>=0&&best!==sfc.i){sfc.i=best;$('#rSfcT').value=best;showSfc();}}
    $('#rSatProdNote').textContent=mode==='arch'?'本機存檔':PROD[sat.prod].n;const ds=$('#rDate');if(ds.options.length){let v=0;for(const o of ds.options)if(+o.value<=sat.i)v=o.value;ds.value=v;}}
  // ---- 地面天氣圖（過去觀測＋未來預測） ----
  function buildSfc(){const fr=[];
    if(mode==='arch'){(arch?arch.sfc:[]).forEach(f=>fr.push({url:AR+f.f,time:tp(f.t),kind:'obs'}));const last=fr.length?fr[fr.length-1].time:new Date(0);const iss=arch&&arch.fcst.length?arch.fcst[arch.fcst.length-1]:null;if(iss)iss.frames.forEach(f=>{const t=tp(f.t);if(t>last)fr.push({url:AR+f.f,time:t,kind:'fcst'});});return finishSfc(fr);}
    try{for(const k in SFCcombo)fr.push({url:BASE+SFCcombo[k],time:parseT(k),kind:'obs'});}catch(e){}
    fr.sort((a,b)=>a.time-b.time);
    const lastObs=fr.length?fr[fr.length-1].time:new Date();
    try{weekfcst.forEach((p,n)=>{const m=p.match(/(\d{4})-(\d\d)(\d\d)-(\d\d)(\d\d)_A01(\d)HD/);if(!m)return;const d0=new Date(+m[1],m[2]-1,+m[3],8,0);const d=new Date(d0.getTime()+(+m[6]-1)*86400000);
        if(d>lastObs)fr.push({url:BASE+p.replace('_small',''),time:d,kind:'fcst'});});}catch(e){}
    finishSfc(fr);}
  function finishSfc(fr){
    sfc.frames=fr;const s=$('#rSfcT');s.max=Math.max(0,fr.length-1);sfc.i=Math.max(0,fr.findLastIndex?fr.findLastIndex(f=>f.kind==='obs'):fr.filter(f=>f.kind==='obs').length-1);s.value=sfc.i;
    // 時間軸刻度
    const nObs=fr.filter(f=>f.kind==='obs').length;$('#rSfcScale').innerHTML=fr.length?`<span style="flex:${nObs}">⬅ 過去 ${nObs} 張（觀測分析）</span><span class="fc" style="flex:${Math.max(1,fr.length-nObs)}">預測 ${fr.length-nObs} 張 ➡</span>`:'';
    showSfc();}
  function showSfc(){const f=sfc.frames[sfc.i];const box=$('#rSfcImg');if(!f){box.removeAttribute('src');box.style.display='none';$('#rSfcInfo').textContent='天氣圖暫時沒有資料。';return;}
    box.src=f.url;box.alt='地面天氣圖';box.style.display='block';getImg(sfc.cache,f.url);const n=sfc.frames[sfc.i+1];if(n)getImg(sfc.cache,n.url);
    const isF=f.kind==='fcst';$('#rSfcImg').parentElement.classList.toggle('fcst',isF);
    $('#rSfcInfo').innerHTML=`<b>${fmt(f.time)}</b>　${isF?'<span class="tag fc">🔮 預測圖：氣象署預測這天的天氣圖</span>':'<span class="tag">📋 分析圖：根據實際觀測畫出來的</span>'}${isF||mode==='arch'?'':'　'+ago(f.time)}`;}
  // ---- 颱風 ----
  function buildTy(ok){const box=$('#rTy');
    if(mode==='arch'){const L=arch?arch.ty:[];if(!L.length){box.innerHTML='<h3>🌀 存檔中的颱風</h3><p>本機存檔裡還沒有颱風消息。有颱風時執行存檔，就會存下來。</p>';return;}
      const opts=L.map((t,i)=>`<option value="${i}">${esc(t.time||t.dt)}　${esc((t.typhoons||[]).map(x=>x.name).join('、'))}</option>`).reverse().join('');
      box.innerHTML=`<h3>🌀 存檔中的颱風消息（共 ${L.length} 筆）</h3><select id="rTySel" class="sel">${opts}</select><div id="rTyBody"></div>`;
      const draw=i=>{const t=L[i];$('#rTyBody').innerHTML=`<div class="tyc"><p style="white-space:pre-line">${esc(t.text||'')}</p></div>`+(t.typhoons||[]).filter(x=>x.img).map(x=>`<figure><img src="${AR+t.dir+'/'+x.img}" alt="${esc(x.name)}"><figcaption>${esc(x.name)}颱風 路徑潛勢預測圖（${esc(t.time||'')}）</figcaption></figure>`).join('');};
      $('#rTySel').onchange=e=>draw(+e.target.value);draw(L.length-1);return;}
    let names=[];try{names=Object.keys(TYPHOON||{});}catch(e){}
    if(!ok||!names.length){box.innerHTML='<h3>🌀 目前的颱風</h3><p>目前西北太平洋沒有中央氣象署發布消息的颱風。颱風季（夏、秋）時再回來看看！</p>';return;}
    let txt='';try{const doc=new DOMParser().parseFromString(TY_LIST_1['C'],'text/html');txt=[...doc.querySelectorAll('.panel')].map(p=>{const h=p.querySelector('.panel-title');const b=p.querySelector('.panel-body');return `<div class="tyc"><b>${esc(h?h.textContent.replace(/\s+/g,' ').trim():'')}</b><p>${esc(b?b.textContent.trim():'')}</p></div>`;}).join('');}catch(e){}
    // 氣象署網頁的變數名稱如果改版或不見，不要讓整頁出錯，改顯示提示文字
    let dp,dt,tt;try{dp=DataPath;dt=TY_DataTime;tt=TY_TIME;}catch(e){box.innerHTML='<h3>🌀 目前的颱風</h3><p>暫時讀不到中央氣象署的颱風資料，請稍後再試，或直接到中央氣象署網站查看。</p>';return;}
    const imgs=names.map(n=>{const nm=esc((TYPHOON[n].Name&&TYPHOON[n].Name.C)||n);const u=`${BASE}/Data/${dp}PTA_${dt}-96_${encodeURIComponent(n)}_zhtw.png`;return `<figure><img src="${u}" alt="${nm}颱風潛勢路徑圖" loading="lazy" onerror="this.parentElement.style.display='none'"><figcaption>${nm}颱風 路徑潛勢預測圖（白色圓圈越來越大，表示越久以後的位置越難預測）</figcaption></figure>`;}).join('');
    box.innerHTML=`<h3>🌀 目前的颱風（中央氣象署 ${esc(tt&&tt.C||'')}）</h3>${txt}${imgs}<p class="src">試試看：對照課本「颱風行進路線圖」，這個颱風是往哪個方向走？強度是輕度、中度還是強烈？</p>`;}
  function buildCmp(){const box=$('#rCmp');if(!arch||!arch.fcst.length){box.innerHTML='<h3>🔮 預測對答案</h3><p>每天存檔後，這裡可以把「氣象署幾天前的預測圖」和「當天真正的分析圖」並排比較，看看預測準不準。現在本機存檔還不夠，請持續每天存檔。</p>';return;}
    const iss=arch.fcst.slice().reverse();const byT={};arch.sfc.forEach(s=>byT[s.t]=s);
    box.innerHTML=`<h3>🔮 預測對答案</h3><div class="ctl"><label>發布時間</label><select id="rCmpI" class="sel">${iss.map((x,i)=>`<option value="${i}">${x.issue} 發布</option>`).join('')}</select><span></span></div><div class="chips" id="rCmpD"></div><div class="two" style="margin-top:8px"><div><b>🔮 當時的預測</b><div class="rimg fcst"><img id="rCmpA" alt="預測圖"></div></div><div><b>📋 實際的分析圖</b><div class="rimg" id="rCmpBw"><img id="rCmpB" alt="分析圖"></div></div></div><p id="rCmpN" class="src"></p>`;
    let cur=0,day=0;const draw=()=>{const x=iss[cur];const f=x.frames[Math.min(day,x.frames.length-1)];if(!f)return;$('#rCmpA').src=AR+f.f;const a=byT[f.t];const b=$('#rCmpB');if(a){b.src=AR+a.f;b.style.display='block';$('#rCmpN').innerHTML=`預測 <b>${f.t}</b> 的天氣圖（${x.issue} 發布，提前 ${f.day} 天）↔ 當天實際分析圖。比一比：高低氣壓、鋒面、颱風的位置有沒有一樣？`;}else{b.style.display='none';$('#rCmpN').innerHTML=`<b>${f.t}</b> 的實際分析圖${tp(f.t)>new Date()?'還沒到，等那天存檔後再回來對答案！':'沒有存到（那幾天可能沒有執行存檔）。'}`;}
      $$('#rCmpD .chip').forEach((c,i)=>c.classList.toggle('on',i===day));};
    const mk=()=>{const x=iss[cur];$('#rCmpD').innerHTML='';x.frames.forEach((f,i)=>{const c=el('button',{class:'chip'},`提前 ${f.day} 天（${f.t.slice(5,10).replace('-','/')}）`);c.onclick=()=>{day=i;draw();};$('#rCmpD').appendChild(c);});day=0;draw();};
    $('#rCmpI').onchange=e=>{cur=+e.target.value;mk();};mk();}
  function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  // ---- 播放 ----
  function frame(dt){
    if(sat.play&&sat.frames.length){sat.acc+=dt;const im=sat.cache[sat.frames[(sat.i+1)%sat.frames.length].url];if(sat.acc>0.35&&(!im||im.complete)){sat.acc=0;sat.i=(sat.i+1)%sat.frames.length;$('#rSatT').value=sat.i;showSat();}}
    if(sfc.play&&sfc.frames.length){sfc.acc+=dt;const im=sfc.cache[sfc.frames[(sfc.i+1)%sfc.frames.length].url];if(sfc.acc>1.2&&(!im||im.complete)){sfc.acc=0;sfc.i=(sfc.i+1)%sfc.frames.length;$('#rSfcT').value=sfc.i;showSfc();}}}
  function init(){
    $$('#rProd .chip').forEach(b=>b.onclick=()=>{sat.prod=b.dataset.v;$$('#rProd .chip').forEach(x=>x.classList.toggle('on',x===b));buildSat();});
    $$('#rArea .chip').forEach(b=>b.onclick=()=>{sat.area=b.dataset.v;$$('#rArea .chip').forEach(x=>x.classList.toggle('on',x===b));buildSat();});
    $$('#rStep .chip').forEach(b=>b.onclick=()=>{sat.step=+b.dataset.v;$$('#rStep .chip').forEach(x=>x.classList.toggle('on',x===b));buildSat();});
    $('#rSatT').oninput=e=>{sat.i=+e.target.value;showSat();};$('#rSfcT').oninput=e=>{sfc.i=+e.target.value;showSfc();};
    $('#rSatPlay').onclick=()=>{sat.play=!sat.play;$('#rSatPlay').textContent=sat.play?'⏸ 暫停':'▶ 播放';};
    $('#rSfcPlay').onclick=()=>{sfc.play=!sfc.play;$('#rSfcPlay').textContent=sfc.play?'⏸ 暫停':'▶ 播放';};
    $$('#rMode .chip').forEach(b=>b.onclick=()=>setMode(b.dataset.v));
    $('#rDate').onchange=e=>{sat.i=+e.target.value;$('#rSatT').value=sat.i;showSat();};
    $('#rSync').onchange=e=>sync=e.target.checked;$('#rReload').onclick=()=>{sat.cache={};sfc.cache={};window.CWA_ARCHIVE=null;arch=null;$$('script[src*="index.js"]').forEach(s=>s.remove());refresh();};
    $('#rSatImg').onerror=()=>{$('#rSatInfo').innerHTML+='　<span class="tag bad">這張圖載入失敗</span>';};
    $('#rSfcImg').onerror=()=>{$('#rSfcInfo').innerHTML+='　<span class="tag bad">這張圖載入失敗</span>';};
    // 符號小抄
    const syms=[['H','高氣壓','氣壓比周圍高，天氣多半晴朗'],['L','低氣壓','氣壓比周圍低，容易有雲雨'],['cold','冷鋒','藍色三角形，冷氣團推著走，過境後變冷'],['warm','暖鋒','紅色半圓，暖氣團推著走，過境後變暖'],['stationary','滯留鋒','紅藍相間，冷暖勢均力敵，常下雨'],['occ','囚錮鋒','紫色三角＋半圓，冷鋒追上暖鋒形成'],['ty','颱風','颱風符號，四周等壓線很密'],['iso','等壓線','黃色（或黑色）曲線，氣壓相同的點連成']];
    const box=$('#rLegend');syms.forEach(([k,n,d])=>{const c=el('canvas',{width:120,height:56});const x=c.getContext('2d');x.lineWidth=3;
      if(k==='H'||k==='L'){x.font='bold 40px sans-serif';x.fillStyle=k==='H'?'#1a56c4':'#d12a2a';x.textAlign='center';x.fillText(k,60,44);}
      else if(k==='iso'){x.strokeStyle='#d9b400';for(let i=0;i<3;i++){x.beginPath();x.ellipse(60,28,14+i*14,8+i*7,0,0,7);x.stroke();}}
      else if(k==='ty')drawTyphoonSymbol(x,60,28,18,'#d12a2a');
      else if(k==='occ'){x.strokeStyle='#8e24aa';x.fillStyle='#8e24aa';x.lineWidth=3;x.beginPath();x.moveTo(6,36);x.lineTo(114,36);x.stroke();for(let i=0;i<4;i++){const cx=18+i*28;x.beginPath();if(i%2===0){x.moveTo(cx-7,36);x.lineTo(cx,24);x.lineTo(cx+7,36);}else{x.arc(cx,36,7,Math.PI,0);}x.fill();}}
      else drawFront(x,[[6,38],[114,38]],k,11,k!=='warm');
      box.appendChild(el('div',{class:'lg'},'').appendChild(c).parentElement);const last=box.lastChild;last.appendChild(el('b',{},n));last.appendChild(el('span',{},d));});
    refresh();
  }
  return {init,frame,refresh};
})();
