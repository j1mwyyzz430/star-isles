from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').environ.get('BROWSER','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-accelerated-2d-canvas','--use-gl=angle','--disable-gpu-compositing','--disable-gpu-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':960,'height':720},has_touch=True)
 p.on('pageerror',lambda e:print(str(e)[:400]));p.on('console',lambda m:print(m.text[:140]) if True else None)
 p.goto(Path('docs/index.html').absolute().as_uri());p.wait_for_timeout(1300)
 def shot(n):p.screenshot(path=n+'.png')
 shot('start')
 p.locator('#ratio').tap();p.wait_for_timeout(300);shot('short')
 p.locator("#cam").tap();p.locator("#cam").tap();p.wait_for_timeout(450);shot("faceA");p.locator("#ratio").tap();p.wait_for_timeout(450);shot("faceB");p.locator("#reset").tap()
 p.keyboard.down('w');p.wait_for_function("document.querySelector('#count').textContent==='5 / 5'",timeout=60000);p.keyboard.up('w');shot('run');print(p.locator('#count').inner_text())
 p.locator('#cam').tap();shot('high')
 b.close()
