from pathlib import Path
import base64
base=Path('test.py').read_text().split(" shot('start')")[0].replace('960','800').replace('720','600').replace(" p.goto", " p.add_init_script('window.requestAnimationFrame=f=>{window.next=f;return 1}')\n p.goto")
Path('frames').mkdir(exist_ok=True)
exec(base+"""
 for i in range(144):
  if i==12:p.keyboard.down('w')
  if i==39:p.keyboard.down('Space')
  if i==40:p.keyboard.up('Space')
  if i==101:p.keyboard.up('w')
  data=p.evaluate('(i)=>{window.next(i*1000/24);return document.querySelector("canvas").toDataURL("image/jpeg",.94)}',i)
  Path(f'frames/{i:03}.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
 print(p.locator('#count').inner_text());b.close()
""")
