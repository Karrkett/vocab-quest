"""Regression checks for per-track bookmarks, map bounds and all three KMITL-TEP sets."""
from pathlib import Path
import http.server,threading,os
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as a:
 b=a.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 for width in [390,768,1440]:
  p=b.new_page(viewport={'width':width,'height':844},service_workers='block')
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('https://**',lambda r:r.abort())
  p.set_default_timeout(5000)
  p.goto('http://127.0.0.1:'+str(sv.server_port))
  p.click('#guest')
  p.evaluate("trailCourse('A2');trailLesson(2);learn(3);trailBack();trailCourse('B1')")
  p.reload()
  p.locator('#bottomNav button').nth(1).click()
  p.evaluate("trailCourse('A2')")
  assert p.evaluate('[state.subject,state.unit,state.card]')==['A2',2,3]
  assert p.evaluate('new Set(trailLevels.flatMap(k=>sets[k])).size')==180
  assert p.evaluate("""trailLevels.every(k=>[0,5].every(offset=>{
    trailCourse(k);trailOffset=offset;trailHome()
    const a=document.querySelector('#trailPath').getBoundingClientRect()
    return [...document.querySelectorAll('.trail-caption')].every(c=>{
     const r=c.getBoundingClientRect();return r.bottom<=a.bottom && r.left>=a.left && r.right<=a.right
    })
  }))""")
  for part in range(3):
   p.locator('#bottomNav button').first.click()
   p.get_by_role('button',name='ฝึกข้อสอบ',exact=True).click()
   p.get_by_role('button',name='KMITL-TEP',exact=True).click()
   p.locator('#lab .stack button').nth(part).click()
   for j in range(5):
    p.wait_for_function('(j)=>document.querySelector("#lab .row b")?.textContent.includes((j+1)+"/5")',arg=j)
    if not part:
     p.click('#lab summary')
     assert p.inner_text('#lab details p')
    assert p.evaluate('lab.scrollWidth<=lab.clientWidth+1')
    p.locator('#lab .stack button').first.click()
   p.wait_for_selector('#lab h2')
   assert p.locator('#lab article').count()==5
   p.keyboard.press('Escape')
  assert not errors,errors
  print('PASS',width,flush=True)
  p.close()
 b.close()
sv.shutdown()
