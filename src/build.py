import re
src='/home/claude/b/src/'
html=open(src+'page.html').read()
three=open('/home/claude/b/x/three-0.160.0/package/build/three.min.js').read()
app='\n'.join(open(src+f).read() for f in ['data.js','tw_dem.js','core.js','globe.js','water.js','maps.js','typhoon.js','climate.js','impacts.js','realwx.js','windtw.js','main.js'])
html=html.replace('<script>/*THREE*/</script>','<script>'+three.replace('</script','<\\/script')+'</script>').replace('<script>/*APP*/</script>','<script>\n"use strict";\n'+app+'\n</script>')
open('/home/claude/b/out.html','w').write(html)
print(len(html))
