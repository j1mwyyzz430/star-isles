from pathlib import Path
base=Path('validate.py').read_text().split("exec(base+")[0]
exec(base)
exec(base.replace("a02.html","index.html")+"""
 p.evaluate("()=>window.next(20)")
 assert p.locator('#ratio').inner_text().startswith("B")
 p.locator('#ratio').tap()
 assert p.locator('#ratio').inner_text().startswith("A")
 p.locator('#ratio').tap();p.keyboard.down('w')
 p.evaluate("()=>{for(let i=1;i<=96;i++)window.next(20+i*42)}")
 print(p.locator('#count').inner_text());assert p.locator('#count').inner_text()=='5 / 5'
 b.close()
""")
