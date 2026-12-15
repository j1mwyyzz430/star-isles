from pathlib import Path
src=Path('validate.py').read_text().split("exec(base+")[0]
exec(src)
exec(base+"""
 def advance(n):p.evaluate('(n)=>{window.clock=window.clock||0;while(n--)window.next(window.clock+=42)}',n)
 cd=p.context.new_cdp_session(p)
 def touch(tp,points):cd.send('Input.dispatchTouchEvent',{'type':'touch'+tp,'touchPoints':[{'x':x,'y':y,'id':k} for k,x,y in points]})
 def pos(s):
  r=p.locator(s).bounding_box();return (r['x']+r['width']/2,r['y']+r['height']/2)
 x,y=pos('#pad');u,v=pos('#jump')
 touch('Start',[(1,x,y)]);touch('Move',[(1,x,y-42)])
 for i in range(2):
  advance(17);touch('Start',[(1,x,y-42),(2,u,v)]);advance(6);shot('touch'+str(i))
  touch('End',[(2,u,v)])
  print('stick',p.locator('#knob').get_attribute('style'))
 advance(104);print('end',p.locator('#place').inner_text())
 touch('End',[]);advance(3);b.close()
""")
