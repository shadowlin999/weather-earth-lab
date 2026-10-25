# 組裝 src/ 內的 page.html、three.js 與各單元 .js，產出倉庫根目錄的 index.html
# 用法：python3 src/build.py
from pathlib import Path

src = Path(__file__).resolve().parent
out = src.parent / 'index.html'
html = (src / 'page.html').read_text(encoding='utf-8')
three = (src / 'vendor' / 'three.min.js').read_text(encoding='utf-8')
app = '\n'.join((src / f).read_text(encoding='utf-8') for f in ['data.js','tw_dem.js','core.js','globe.js','water.js','maps.js','typhoon.js','climate.js','impacts.js','realwx.js','windtw.js','world.js','cloudrain.js','station.js','sky2.js','safety.js','main.js'])
html = html.replace('<script>/*THREE*/</script>', '<script>' + three.replace('</script', '<\\/script') + '</script>').replace('<script>/*APP*/</script>', '<script>\n"use strict";\n' + app + '\n</script>')
with open(out, 'w', encoding='utf-8', newline='') as f:  # 保持 \n 換行，Windows 上重建結果也一致
    f.write(html)
print(out, len(html))
