import base64,re
F='/home/claude/t10/node_modules/@fontsource-variable/'
b=lambda p:base64.b64encode(open(F+p,'rb').read()).decode()
R={'latin':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212','latin-ext':'U+0100-02BA,U+1E00-1E9F,U+2C60-2C7F'}
ff=''
for fam,d,w in(('Figtree','figtree','300 900'),('Gabarito','gabarito','400 900')):
    for s,u in R.items(): ff+="@font-face{font-family:%s;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n"%(fam,w,b(f'{d}/files/{d}-{s}-wght-normal.woff2'),u)
o=open('/home/claude/t10/shell.html',encoding='utf-8').read()
for k,v in(('FONTY',ff),('STYL',open('/home/claude/t10/style.css',encoding='utf-8').read()),('DATA',open('/home/claude/t10/data.js',encoding='utf-8').read()),('JADRO',open('/home/claude/t10/jadro.js',encoding='utf-8').read()),('APP',open('/home/claude/t10/app.js',encoding='utf-8').read())):
    assert o.count('/*%s*/'%k)==1; o=o.replace('/*%s*/'%k,v)
open('/home/claude/t10/trpaslik10.html','w',encoding='utf-8').write(o); print(len(o))
