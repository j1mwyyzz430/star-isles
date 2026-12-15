from pathlib import Path
base=Path('test.py').read_text().split(" shot('start')")[0].replace('960','800').replace('720','600').replace(" p.goto"," p.add_init_script('window.requestAnimationFrame=f=>{window.next=f;return 1}')\n p.goto").replace("docs/index.html","docs/a02.html")
exec(base+'''
 def step(n):
  p.evaluate("(n)=>{window.cl=window.cl||0;for(let i=0;i<n;i++){window.next(window.cl+=42)}}",n)
 def place():return p.locator('#place').inner_text()
 step(3);shot('town');print(place())
 p.locator('#gear').tap();p.locator('#quick').tap();p.locator('#save').tap();p.locator('#restore').tap();p.locator('#load').tap()
 assert p.locator('#t-run').input_value()=='7.4'
 p.locator('#restore').tap();shot('settings');p.locator('#close').tap()
 p.keyboard.down('w');step(34);p.keyboard.press('Space');step(9);shot('hop');step(57);shot('gate');step(24);print(place());shot('sand');step(22);print(place());shot('swim')
 p.keyboard.up('w');p.keyboard.down('d');step(65);p.keyboard.up('d');p.keyboard.down('s');step(85);print(place());shot('shore');p.keyboard.up('s')
 p.locator('#reset').tap();step(8);p.locator('#cam').tap();step(1);shot("overlook");p.locator('#cam').tap();step(133);shot("hello")
 b.close()
''')
