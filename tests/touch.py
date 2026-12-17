"""Keep the cursor over an old answer, then check the next question on mouse and touch."""
import http.server,os,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as a:
 b=a.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 for width in (390,768,1440):
  p=b.new_page(viewport={'width':width,'height':850},has_touch=width<1000,is_mobile=width<1000)
  p.route('https://**',lambda r:r.abort())
  p.set_default_timeout(4500)
  p.goto('http://127.0.0.1:'+str(server.server_port))
  p.click('#guest')
  p.evaluate("trailCourse('A1');trailLesson(0);practice()")
  for selector in ('#game .grid button','#lab .stack button','#placement .stack button'):
   if 'lab' in selector:p.evaluate('activities();run(1)')
   if 'placement' in selector:p.evaluate('lab.close();placementStart()')
   for idx in (1,2,1):
    items=p.locator(selector)
    assert items.count()==4
    button=items.nth(idx)
    handle=button.element_handle()
    if width<1000:button.tap()
    else:button.click()
    if 'placement' not in selector:
     assert button.evaluate("b=>getComputedStyle(b).backgroundColor")=='rgb(32, 108, 84)'
    p.wait_for_function('b=>!b.isConnected',arg=handle)
    colors=items.evaluate_all('bs=>bs.map(b=>getComputedStyle(b).backgroundColor)')
    assert colors==['rgb(255, 255, 255)']*4,(selector,colors)
  print('PASS',width,flush=True)
  p.close()
 b.close()
server.shutdown()
