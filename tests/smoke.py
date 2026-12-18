"""Run from repo root: python tests/smoke.py (needs Playwright + Chromium)."""
import http.server
import os
from pathlib import Path
import threading

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
screens = os.environ.get('VQ_SCREENSHOTS')
if screens:
    Path(screens).mkdir(parents=True,exist_ok=True)
def fits(page, label):
    dims = page.evaluate('''() => {
        const els = [...document.querySelectorAll('dialog[open], #panel:not([hidden]), header, .trail-card')];
        return [document.documentElement.scrollWidth, innerWidth,
          els.filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>e.id||e.className)];
    }''')
    assert dims[0] <= dims[1]+1 and not dims[2], (label,dims)
    assert page.evaluate("""() => {
      const visible = [...document.querySelectorAll('dialog[open] button, #panel button')]
        .filter(e => e.getClientRects().length && !e.disabled);
      return visible.every(e => {
        const r=e.getBoundingClientRect();return r.left>=-1 && r.right<=innerWidth+1;
      });
    }"""), (label,'horizontal button clipping')
    if screens and label in ['welcome','map','study','quiz','review/reward','placement','activities','profile','dictionary','reverse','spelling']:
        page.screenshot(path=Path(screens)/(str(page.viewport_size['width'])+'-'+label.replace('/','-')+'.png'))

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
    for width in (390,768,1440):
        ctx = browser.new_context(viewport={'width':width,'height':850}, reduced_motion='reduce',service_workers='block', accept_downloads=True)
        ctx.route('https://www.gstatic.com/**',lambda r:r.abort())
        ctx.add_init_script('''if(!sessionStorage.getItem('seeded')){
            localStorage.setItem('quest',JSON.stringify({xp:120,miss:['bread'],subject:'พื้นฐาน',unit:1,card:2,best:{'พื้นฐาน':{0:5}}}));
            sessionStorage.setItem('seeded','1');
        }''')
        page = ctx.new_page()
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url)
        page.locator('#guest').wait_for()
        fits(page,'welcome')
        page.locator('#guest').click()
        fits(page,'home')
        assert 'บ้าน' in page.locator('.world-unit').first.inner_text()
        assert page.get_by_role('button', name='practice', exact=True).count()==3
        page.get_by_role('button', name='ครอบครัว', exact=True).click()
        page.get_by_role('button', name='เริ่มบทนี้', exact=True).click()
        assert page.locator('#game h1').inner_text()=='mother'
        page.get_by_role('button', name='พักก่อน', exact=True).click()
        assert page.get_by_role('button', name='กลับไปคำเดิม', exact=True).is_visible()
        page.get_by_role('button', name='คลังบทเรียนเดิม', exact=True).click()
        assert page.locator('#xp').inner_text().endswith('120 XP')
        assert page.locator('.trail-pill').inner_text().strip()=='1 / 200 ผ่าน'
        assert page.locator('.trail-node.is-passed').count()==1
        fits(page,'map')
        page.get_by_role('button',name='ช่วงถัดไป').click()
        assert 'บท 6' in page.locator('.trail-node').first.get_attribute('aria-label')
        page.get_by_role('button',name='ช่วงก่อน').click()
        page.get_by_role('button',name='ค้นหาบท',exact=True).click()
        page.locator('#findLesson').fill('2')
        assert page.locator('#lessons button').count()==1
        fits(page,'legacy search')
        page.locator('#lessons button').click()
        assert page.locator('#game h1').inner_text()=='like'
        fits(page,'study')
        page.get_by_role('button',name='คลังศัพท์').click()
        page.locator('#pop input').fill('bread')
        assert 'bread' in page.locator('#results').inner_text()
        fits(page,'dictionary')
        page.locator('#pop button').first.click()
        page.locator('#who').click()
        assert page.get_by_role('button',name='สำรองข้อมูล').is_visible()
        fits(page,'profile')
        page.keyboard.press('Escape')
        page.get_by_role('button',name='แผนที่บทเรียน',exact=False).first.click()
        page.get_by_role('button',name='C2',exact=True).click()
        assert page.locator('.trail-node').count()==6
        page.locator('.trail-node').first.click()
        page.get_by_role('button',name='ข้ามบทนี้').click()
        page.locator('.study-back').click()
        assert page.locator('.trail-node.is-skipped').count()==1
        assert page.locator('.trail-pill').inner_text().strip()=='0 / 6 ผ่าน'
        page.locator('.trail-node.is-skipped').click()
        for _ in range(4): page.get_by_role('button',name='คำถัดไป',exact=False).click()
        page.get_by_role('button',name='ลองตอบ 5 ข้อ',exact=False).click()
        fits(page,'quiz')
        for j in range(5):
            page.wait_for_function('(j)=>i===j',arg=j)
            idx=page.evaluate('options.indexOf(deck[i])')
            page.locator('#game .grid button').nth(idx).click()
        page.locator('#resultsList').wait_for()
        assert '170 XP' in page.locator('#xp').inner_text()
        assert page.locator('#game .trail-badge').is_visible()
        assert page.locator('#game .trail-badge').evaluate('(e)=>getComputedStyle(e).animationDuration')=='0s'
        fits(page,'review/reward')
        page.locator('.study-back').click()
        assert page.locator('.trail-node.is-skipped').count()==0
        assert page.locator('.trail-pill').inner_text().strip()=='1 / 6 ผ่าน'
        page.get_by_role('button',name='ลองวัดระดับคำศัพท์',exact=False).click()
        fits(page,'placement')
        visited=set()
        for _ in range(20):
            word=page.locator('#placement h2').inner_text()
            assert word not in visited
            visited.add(word)
            correct=page.evaluate('(w)=>wordIndex.get(w)[2]',word)
            page.locator('#placement .stack').get_by_role('button',name=correct,exact=True).click()
        assert 'C2' in page.locator('#placement h2').inner_text()
        fits(page,'placement result')
        page.locator('#placementGo').click()
        assert '170 XP' in page.locator('#xp').inner_text()
        page.locator('#bottomNav button').first.click()
        page.get_by_role('button',name='ฝึกข้อสอบ',exact=True).click()
        fits(page,'activities')
        page.get_by_role('button',name='TOEFL',exact=True).click()
        page.get_by_role('button',name='ชุดที่ 1',exact=True).click()
        fits(page,'TOEFL')
        for j in range(5):
            page.wait_for_function("(j)=>document.querySelector('#lab .row b').textContent.includes((j+1)+'/5')",arg=j)
            page.locator('#lab .stack button').first.click()
        assert page.locator('#lab h2').inner_text().startswith('คะแนน')
        fits(page,'TOEFL results')
        page.get_by_role('button',name='เลือกกิจกรรมใหม่').click()
        page.get_by_role('button',name='ไทย → อังกฤษ',exact=True).click()
        fits(page,'reverse')
        page.keyboard.press('Escape')
        page.locator('#bottomNav button').first.click()
        page.get_by_role('button',name='เกมฝึกศัพท์',exact=True).click()
        page.get_by_role('button',name='สะกดคำอังกฤษ',exact=True).click()
        fits(page,'spelling')
        page.get_by_role('textbox',name='สะกดคำ',exact=True).fill('word')
        page.get_by_role('button',name='ส่งคำตอบ',exact=True).click()
        assert '2/10' in page.locator('#lab .row b').inner_text()
        page.keyboard.press('Escape')
        page.reload()
        page.locator('#bottomNav button').nth(1).click()
        assert page.locator('#xp').inner_text().endswith('170 XP')
        assert page.locator('.trail-pill').inner_text().strip()=='1 / 6 ผ่าน'
        page.locator('.trail-legacy summary').click()
        page.locator('.trail-legacy').get_by_role('button',name='พื้นฐาน',exact=True).click()
        assert page.locator('.trail-pill').inner_text().strip()=='1 / 200 ผ่าน'
        assert not errors,errors
        print(f'PASS {width}px: map, legacy search, study/skip, library, profile, quiz/reward, placement, TOEFL, reload, legacy scores')
        ctx.close()
    browser.close()
server.shutdown()
