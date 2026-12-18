import base64,re,html
s=open('/tmp/pf/print-src.html').read()
w=open('/tmp/pf/src.html').read()
summ=re.search(r'id="sumtext">(.*?)</p>',w,re.S).group(1).strip()
s=s.replace('{{SUMMARY}}',summ)
for k,f in [('HERO','img/hero.webp'),('CHECK','img/06_check.webp'),('DRAW','img/draw.webp'),('HUB','img/12_tablet_hub.webp')]:
  s=s.replace('{{%s}}'%k,'data:image/webp;base64,'+base64.b64encode(open('/tmp/pf/'+f,'rb').read()).decode())
open('/tmp/pf/print.html','w').write(s)
