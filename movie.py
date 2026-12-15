from pathlib import Path
import base64
base=Path('validate.py').read_text().split("exec(base+")[0]
exec(base)
Path('replay').mkdir(exist_ok=True)
exec(base.replace('800','720').replace('600','540')+"""
 for i in range(310):
  if i==6:p.keyboard.down('w')
  if i in [35,117]:p.keyboard.press('Space')
  if i==152:p.keyboard.up('w');p.keyboard.down('d')
  if i==178:p.keyboard.press("Space")
  if i==214:p.keyboard.up('d');p.keyboard.down('s')
  if i==297:p.keyboard.up('s')
  if i in [167,193,215]:p.mouse.move(600,280);p.mouse.down();p.mouse.move(424,280);p.mouse.up()
  if i in [167,193,215]:
   for k in list(['w','a','s','d']):p.keyboard.up(k)
   if i==167:p.keyboard.down('w');p.keyboard.down('d')
   if i==193:p.keyboard.down('w')
   if i==215:p.keyboard.down('w')
  if i==297:p.keyboard.up('w')
  data=p.evaluate('(i)=>{window.next(i*1000/24);return document.querySelector("canvas").toDataURL("image/jpeg",.95)}',i)
  Path(f'replay/{i:03}.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
  if i%30==0: print(i,p.locator('#place').inner_text())
 b.close()
""")
