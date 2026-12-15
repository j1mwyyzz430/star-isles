from pathlib import Path
base=Path('test.py').read_text().split(" shot('start')")[0].replace('960','640').replace('720','480')
exec(base+'''
 cd=p.context.new_cdp_session(p)
 def touch(tp,points):cd.send('Input.dispatchTouchEvent',{'type':'touch'+tp,'touchPoints':[{'x':x,'y':y,'id':k} for k,x,y in points]})
 def pos(s):
  r=p.locator(s).bounding_box();return (r["x"]+r["width"]/2,r["y"]+r["height"]/2)
 x,y=pos("#pad");u,v=pos("#jump")
 touch("Start",[(1,x,y)])
 touch("Move",[(1,x,y-40)])
 touch("Start",[(1,x,y-40),(2,u,v)])
 p.wait_for_timeout(270);shot("leap")
 touch("End",[]);touch("Start",[(1,x,y)]);touch("Move",[(1,x,y-40)])
 p.wait_for_function("document.querySelector('#count').textContent==='5 / 5'",timeout=45000)
 touch("End",[]);print('touch complete')
 p.locator("#reset").tap()
 assert p.locator("#count").inner_text()=="0 / 5"
 print('reset pass')
 touch("Start",[(1,310,250)]);touch("Move",[(1,530,220)]);touch("End",[])
 p.wait_for_timeout(350);shot("orbit");b.close()
''')
