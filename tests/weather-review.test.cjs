const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');

function weather({archive, missing = false} = {}) {
  const nodes = new Map(), scripts = [], modeButtons = ['live', 'arch'].map(v => ({dataset:{v}, classList:{toggle(){}}}));
  const $ = selector => {
    if (!nodes.has(selector)) nodes.set(selector, {
      innerHTML:'',textContent:'',style:{},children:[],options:[],
      classList:{toggle(){}},parentElement:{classList:{toggle(){}}},
      appendChild(n){this.children.push(n);n.parentElement=this;return n;},
      replaceChildren(){this.options=[];},add(o){this.options.push(o);},removeAttribute(k){delete this[k];},
      getContext(){return {fillText(){},beginPath(){},ellipse(){},stroke(){},moveTo(){},lineTo(){},arc(){},fill(){}};}
    });
    return nodes.get(selector);
  };
  const context = vm.createContext({
    $, $$:s=>s==='#rMode .chip'?modeButtons:[],window:archive?{CWA_ARCHIVE:archive}:{},
    document:{createElement:() => ({}),head:{appendChild(s){scripts.push(s.src);if(missing)s.onerror();}}},
    el:()=>$(Symbol()),drawFront(){},drawTyphoonSymbol(){},
    setTimeout(){},Option:function(text,value){Object.assign(this,{text,value});},
    Image:function(){},console
  });
  Object.defineProperty($('#rLegend'),'lastChild',{get(){return this.children.at(-1);}});
  vm.runInContext(fs.readFileSync('src/realwx.js','utf8')+'\nRealWx.init();',context);
  return {$,scripts,modeButtons};
}

test('official landing page loads without reading an external script and provides an offline exercise', () => {
  const {$,scripts}=weather();
  assert.deepEqual(scripts,[]);
  assert.match($('#rStatus').textContent,/中央氣象署官方圖資/);
  assert.match($('#rCmp').innerHTML,/虛構，非氣象署紀錄/);
  assert.match($('#rCmp').innerHTML,/冷鋒/);
  assert.match($('#rTy').innerHTML,/不判定目前有無颱風/);
});
test('missing archive keeps the offline example and does not report no typhoon', async () => {
  const {$,scripts,modeButtons}=weather({missing:true});
  await modeButtons[1].onclick();
  assert.equal(scripts.length,1);
  assert.match($('#rStatus').textContent,/尚未找到可讀/);
  assert.match($('#rCmp').innerHTML,/離線教學示例/);
  assert.doesNotMatch($('#rTy').innerHTML,/目前西北太平洋沒有/);
});
test('compatible archive opens, preserves Taiwan date, and is not labeled live', async () => {
  const when='2026-12-12 00:10';
  const {$,scripts,modeButtons}=weather({archive:{products:[{name:'紅外線',frames:[{f:'a.jpg',t:when}]}],sfc:[{f:'b.jpg',t:when}],fcst:[],ty:[],updated:when}});
  await modeButtons[1].onclick();
  assert.deepEqual(scripts,[]);
  assert.equal($('#rSatImg').src,'真實天氣存檔/a.jpg');
  assert.equal($('#rSfcImg').src,'真實天氣存檔/b.jpg');
  assert.equal($('#rDate').options[0].text,'2026-12-12');
  assert.match($('#rStatus').textContent,/並非目前的即時天氣/);
  assert.match($('#rSatInfo').innerHTML,/00:10/);
  await modeButtons[0].onclick();
  assert.equal($('#rArchiveViews').style.display,'none');
});
test('3D failure falls back to a clickable Taiwan marker and disables 3D-only controls', () => {
  const elements=new Map(), host={};
  const $=s=>{if(!elements.has(s))elements.set(s,{});return elements.get(s);};
  vm.runInNewContext(fs.readFileSync('src/globe.js','utf8')+'\nGlobe.init(host);', {
    host, $, GEO_WORLD:[], decodeRings:()=>[], EA_RINGS:[[[120,24],[121,25],[120,23]]],
    THREE:{WebGLRenderer:class {constructor(){throw new Error('WebGL unavailable');}}}
  });
  assert.match(host.innerHTML,/gTaiwan2D/);
  $('#gTaiwan2D').onclick();
  assert.match($('#gTaiwanLabel').textContent,/太平洋的西側/);
  assert.equal($('#gCloud').disabled,true);
});
