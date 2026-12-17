/* ===== 真實天氣：官方連結與離線存檔 ===== */
const RealWx=(()=>{
  const sat={step:6,frames:[],i:0,play:false,acc:0,cache:{}};
  const sfc={frames:[],i:0,play:false,acc:0,cache:{}};
  let sync=true,mode='live',arch=null,archProd=0,request=0;
  const AR='真實天氣存檔/';
  function loadScript(url,ms=12000){return new Promise(res=>{const s=document.createElement('script');let done=false;const fin=v=>{if(done)return;done=true;res(v);};
    s.src=url+(url.includes('?')?'&':'?')+'_='+Date.now();s.onload=()=>fin(true);s.onerror=()=>fin(false);setTimeout(()=>fin(false),ms);document.head.appendChild(s);});}
  function status(html,cls){const b=$('#rStatus');b.className='rstatus '+(cls||'');b.textContent=html;}
  let loadingArchive;
  async function loadArchive(){
    if(!window.CWA_ARCHIVE){
      if(!loadingArchive)loadingArchive=loadScript(AR+'index.js',5000).finally(()=>{loadingArchive=null;});
      await loadingArchive;
    }
    const data=window.CWA_ARCHIVE;
    return data&&['products','sfc','fcst','ty'].every(k=>Array.isArray(data[k]))?data:null;
  }
  function archInfo(){if(!arch)return '本機還沒有存檔。';const n=arch.products.reduce((s,p)=>s+p.frames.length,0)+arch.sfc.length;const all=arch.products.flatMap(p=>p.frames.map(f=>f.t)).concat(arch.sfc.map(f=>f.t)).sort();return `本機存檔共 ${n} 張圖（${all.length?all[0].slice(0,10)+' ～ '+all[all.length-1].slice(0,10):''}），最後更新 ${arch.updated}。`;}
  async function setMode(m){
    mode=m;
    const token=++request, archive=m==='arch';
    $$('#rMode .chip').forEach(b=>b.classList.toggle('on',b.dataset.v===m));
    $('#rOfficial').style.display=archive?'none':'';
    $('#rArchiveViews').style.display='none';
    $('#rReload').hidden=!archive;
    for(const [f,id] of [[sat,'#rSatPlay'],[sfc,'#rSfcPlay']]){
      f.cache={};f.play=false;f.acc=0;f.frames=[];$(id).textContent='▶ 播放';
    }
    if(!archive){
      status('即時天氣請開啟中央氣象署官方圖資。沒有網路時也能用「預測對答案」的教學示例。');
      buildTy();buildCmp();return;
    }
    status('正在讀取本機存檔……','wait');
    const data=await loadArchive();
    if(token!==request)return;
    arch=data;
    if(!arch){
      status('尚未找到可讀的本機存檔。可以改看官方圖資，或到「預測對答案」用離線教學示例。','bad');
      buildTy();buildCmp();return;
    }
    const first=arch.products.findIndex(p=>p.frames.length);
    if(!arch.products[archProd]?.frames.length)archProd=Math.max(0,first);
    $('#rArchiveViews').style.display='';
    status('正在看本機存檔，並非目前的即時天氣。'+archInfo(),'ok');
    buildProdChips();buildSat();buildSfc();buildTy();buildCmp();
  }
  function tp(s){const m=s.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/);return m?new Date(m[1]+'-'+m[2]+'-'+m[3]+'T'+m[4]+':'+m[5]+':00+08:00'):new Date(NaN);}
  function buildProdChips(){const box=$('#rArchProd');box.innerHTML='';arch.products.forEach((p,k)=>{if(!p.frames.length)return;const b=el('button',{class:'chip'+(k===archProd?' on':'')},`${p.name}（${p.frames.length}）`);b.onclick=()=>{archProd=k;buildProdChips();buildSat();};box.appendChild(b);});}
  const dayFmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'});
  function buildDates(){
    const sel=$('#rDate'),seen=new Set();sel.replaceChildren();
    sat.frames.forEach((f,i)=>{const d=dayFmt.format(f.time);if(!seen.has(d)){seen.add(d);sel.add(new Option(d,i));}});
  }
  // ---- 衛星雲圖 ----
  function buildSat(){
    const p=arch?.products[archProd], st=sat.step===1?1:sat.step/6;
    sat.frames=p?p.frames.map(f=>({url:AR+f.f,text:f.t,time:tp(f.t)})).filter(f=>!isNaN(f.time)).filter((f,i,a)=>(+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',timeZone:'Asia/Taipei'}).format(f.time))%st===0||a.length<30):[];
    const s=$('#rSatT');s.max=Math.max(0,sat.frames.length-1);sat.i=Math.max(0,sat.frames.length-1);s.value=sat.i;buildDates();showSat();
  }
  const displayFmt=new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function fmt(d){return displayFmt.format(d)+'（臺灣時間）';}
  function getImg(cache,url){if(!cache[url]){const i=new Image();i.src=url;cache[url]=i;}return cache[url];}
  function showSat(){const f=sat.frames[sat.i];const box=$('#rSatImg');if(!f){box.removeAttribute('src');box.style.display='none';$('#rSatInfo').textContent='本機存檔中沒有這種雲圖。';return;}
    const im=getImg(sat.cache,f.url);box.src=f.url;box.alt='衛星雲圖 '+f.text;box.style.display='block';
    $('#rSatInfo').innerHTML=`<b>${fmt(f.time)}</b>　<span class="tag">本機存檔</span>`;
    // 預先載入下一張
    const n=sat.frames[(sat.i+1)%sat.frames.length];if(n)getImg(sat.cache,n.url);
    if(sync&&sfc.frames.length){let best=-1;sfc.frames.forEach((g,k)=>{if(g.kind==='obs'&&g.time<=f.time)best=k;});if(best>=0&&best!==sfc.i){sfc.i=best;$('#rSfcT').value=best;showSfc();}}
    $('#rSatProdNote').textContent='本機存檔';const ds=$('#rDate');if(ds.options.length){let v=0;for(const o of ds.options)if(+o.value<=sat.i)v=o.value;ds.value=v;}}
  // ---- 地面天氣圖（過去觀測＋未來預測） ----
  function buildSfc(){
    const fr=arch.sfc.map(f=>({url:AR+f.f,time:tp(f.t),kind:'obs'})).filter(f=>!isNaN(f.time)).sort((a,b)=>a.time-b.time);
    const last=fr.at(-1)?.time??new Date(0);
    arch.fcst.at(-1)?.frames.forEach(f=>{const t=tp(f.t);if(t>last)fr.push({url:AR+f.f,time:t,kind:'fcst'});});
    finishSfc(fr);
  }
  function finishSfc(fr){
    sfc.frames=fr;const s=$('#rSfcT');s.max=Math.max(0,fr.length-1);sfc.i=Math.max(0,fr.findLastIndex?fr.findLastIndex(f=>f.kind==='obs'):fr.filter(f=>f.kind==='obs').length-1);s.value=sfc.i;
    // 時間軸刻度
    const nObs=fr.filter(f=>f.kind==='obs').length;$('#rSfcScale').innerHTML=fr.length?`<span style="flex:${nObs}">⬅ 過去 ${nObs} 張（觀測分析）</span><span class="fc" style="flex:${Math.max(1,fr.length-nObs)}">預測 ${fr.length-nObs} 張 ➡</span>`:'';
    showSfc();}
  function showSfc(){const f=sfc.frames[sfc.i];const box=$('#rSfcImg');if(!f){box.removeAttribute('src');box.style.display='none';$('#rSfcInfo').textContent='天氣圖暫時沒有資料。';return;}
    box.src=f.url;box.alt='地面天氣圖';box.style.display='block';getImg(sfc.cache,f.url);const n=sfc.frames[sfc.i+1];if(n)getImg(sfc.cache,n.url);
    const isF=f.kind==='fcst';$('#rSfcImg').parentElement.classList.toggle('fcst',isF);
    $('#rSfcInfo').innerHTML=`<b>${fmt(f.time)}</b>　${isF?'<span class="tag fc">🔮 預測圖：氣象署預測這天的天氣圖</span>':'<span class="tag">📋 分析圖：根據實際觀測畫出來的</span>'}`;}
  // ---- 颱風 ----
  function buildTy(){const box=$('#rTy');
    if(mode==='arch'){const L=arch?arch.ty:[];if(!L.length){box.innerHTML='<h3>🌀 存檔中的颱風</h3><p>本機存檔裡還沒有颱風消息。有颱風時執行存檔，就會存下來。</p>';return;}
      const opts=L.map((t,i)=>`<option value="${i}">${esc(t.time||t.dt)}　${esc((t.typhoons||[]).map(x=>x.name).join('、'))}</option>`).reverse().join('');
      box.innerHTML=`<h3>🌀 存檔中的颱風消息（共 ${L.length} 筆）</h3><select id="rTySel" class="sel">${opts}</select><div id="rTyBody"></div>`;
      const draw=i=>{const t=L[i];$('#rTyBody').innerHTML=`<div class="tyc"><p style="white-space:pre-line">${esc(t.text||'')}</p></div>`+(t.typhoons||[]).filter(x=>x.img).map(x=>`<figure><img src="${esc(AR+t.dir+'/'+x.img)}" alt="${esc(x.name)}"><figcaption>${esc(x.name)}颱風 路徑潛勢預測圖（${esc(t.time||'')}）</figcaption></figure>`).join('');};
      $('#rTySel').onchange=e=>draw(+e.target.value);draw(L.length-1);return;}
    box.innerHTML='<h3>🌀 最新颱風消息</h3><p>本教材不判定目前有無颱風。請查看 <a href="https://www.cwa.gov.tw/V8/C/P/Typhoon/TY_NEWS.html" target="_blank" rel="noopener">中央氣象署颱風消息</a>。</p>';
  }
  function buildCmp(){const box=$('#rCmp');if(mode!=='arch'||!arch||!arch.fcst.some(x=>x.frames.length)){
      box.innerHTML=`<h3>🔮 預測對答案</h3><p><b>離線教學示例（虛構，非氣象署紀錄）：</b>兩張示意圖都對應 5 月 15 日傍晚。先找出冷鋒（藍線），再比一比位置。</p>
      <div class="two">${[['5 月 14 日發出的預測',108],['5 月 15 日的分析',170]].map(([title,y])=>`<figure><svg viewBox="0 0 340 250" role="img" aria-label="${title}：冷鋒位於臺灣${y<145?'北':'南'}方" style="width:100%;background:#edf6ff;border-radius:8px"><path d="M182 116l-15 8-17 33 3 17 13-14 22-35Z" fill="#cde6ad" stroke="#485b38"/><text x="188" y="151" fill="#253545" font-size="18">臺灣</text><path d="M30 ${y}H310" stroke="#1b56a0" stroke-width="4"/><path d="M65 ${y}l11 13 11-13m55 0l11 13 11-13m55 0l11 13 11-13" fill="#1b56a0"/></svg><figcaption>${title}</figcaption></figure>`).join('')}</div>
      <details><summary>看比對結果</summary><p>分析圖上的冷鋒比預測更偏南，表示在這個示例中，冷鋒比預期推得更遠。比對真實圖時也要先確認兩張圖的有效時間相同。</p></details>`;return;}
    const iss=arch.fcst.filter(x=>x.frames.length).reverse();const byT={};arch.sfc.forEach(s=>byT[s.t]=s);
    box.innerHTML=`<h3>🔮 預測對答案</h3><div class="ctl"><label>發布時間</label><select id="rCmpI" class="sel">${iss.map((x,i)=>`<option value="${i}">${esc(x.issue)} 發布</option>`).join('')}</select><span></span></div><div class="chips" id="rCmpD"></div><div class="two" style="margin-top:8px"><div><b>🔮 當時的預測</b><div class="rimg fcst"><img id="rCmpA" alt="預測圖"></div></div><div><b>📋 實際的分析圖</b><div class="rimg" id="rCmpBw"><img id="rCmpB" alt="分析圖"></div></div></div><p id="rCmpN" class="src"></p>`;
    let cur=0,day=0;const draw=()=>{const x=iss[cur];const f=x.frames[Math.min(day,x.frames.length-1)];if(!f)return;$('#rCmpA').src=AR+f.f;const a=byT[f.t];const b=$('#rCmpB');if(a){b.src=AR+a.f;b.style.display='block';$('#rCmpN').innerHTML=`預測 <b>${esc(f.t)}</b> 的天氣圖（${esc(x.issue)} 發布，提前 ${esc(f.day)} 天）↔ 當天實際分析圖。比一比：高低氣壓、鋒面、颱風的位置有沒有一樣？`;}else{b.style.display='none';$('#rCmpN').innerHTML=`<b>${esc(f.t)}</b> 的實際分析圖${tp(f.t)>new Date()?'還沒到，等那天存檔後再回來對答案！':'沒有存到（那幾天可能沒有執行存檔）。'}`;}
      $$('#rCmpD .chip').forEach((c,i)=>c.classList.toggle('on',i===day));};
    const mk=()=>{const x=iss[cur];$('#rCmpD').innerHTML='';x.frames.forEach((f,i)=>{const c=el('button',{class:'chip'},`提前 ${esc(f.day)} 天（${esc(f.t.slice(5,10).replace('-','/'))}）`);c.onclick=()=>{day=i;draw();};$('#rCmpD').appendChild(c);});day=0;draw();};
    $('#rCmpI').onchange=e=>{cur=+e.target.value;mk();};mk();}
  function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  // ---- 播放 ----
  function frame(dt){
    if(sat.play&&sat.frames.length){sat.acc+=dt;const im=sat.cache[sat.frames[(sat.i+1)%sat.frames.length].url];if(sat.acc>0.35&&(!im||im.complete)){sat.acc=0;sat.i=(sat.i+1)%sat.frames.length;$('#rSatT').value=sat.i;showSat();}}
    if(sfc.play&&sfc.frames.length){sfc.acc+=dt;const im=sfc.cache[sfc.frames[(sfc.i+1)%sfc.frames.length].url];if(sfc.acc>1.2&&(!im||im.complete)){sfc.acc=0;sfc.i=(sfc.i+1)%sfc.frames.length;$('#rSfcT').value=sfc.i;showSfc();}}}
  function init(){
    $$('#rStep .chip').forEach(b=>b.onclick=()=>{sat.step=+b.dataset.v;$$('#rStep .chip').forEach(x=>x.classList.toggle('on',x===b));buildSat();});
    $('#rSatT').oninput=e=>{sat.i=+e.target.value;showSat();};$('#rSfcT').oninput=e=>{sfc.i=+e.target.value;showSfc();};
    $('#rSatPlay').onclick=()=>{sat.play=!sat.play;$('#rSatPlay').textContent=sat.play?'⏸ 暫停':'▶ 播放';};
    $('#rSfcPlay').onclick=()=>{sfc.play=!sfc.play;$('#rSfcPlay').textContent=sfc.play?'⏸ 暫停':'▶ 播放';};
    $$('#rMode .chip').forEach(b=>b.onclick=()=>setMode(b.dataset.v));
    $('#rDate').onchange=e=>{sat.i=+e.target.value;$('#rSatT').value=sat.i;showSat();};
    $('#rSync').onchange=e=>sync=e.target.checked;$('#rReload').onclick=()=>setMode('arch');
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
    setMode('live');
  }
  return {init,frame};
})();
