"""Run at repository root with Playwright Python and Chrome installed."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, tempfile

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

host=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=host.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/'%host.server_port
out=Path(tempfile.gettempdir())/'tides-check'
out.mkdir(exist_ok=True)
errors=[]
def monitor(p):
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("console",lambda m:errors.append(m.text[:400]) if m.type=='error' else None)
    p.set_default_timeout(22000)
def snap(name):
    p.wait_for_timeout(650)
    p.screenshot(path=out/(str(name)+'.jpg'),quality=86)
    print(name,errors[:3])
def go(floor):
    p.locator('#lift').click()
    p.locator('.levels button').nth(4-floor).click()
    p.get_by_text('Enter floor',exact=True).click()
    p.wait_for_load_state('networkidle')

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    p=browser.new_page(viewport={'width':1440,'height':900})
    monitor(p)
    p.goto(url)
    assert not p.locator('a[href*="palace-of-tides/"]').count()
    assert p.goto(url+'palace-of-tides/').ok
    p.wait_for_selector('#flyout-nav.is-ready',state='attached')
    assert not p.locator('#flyout-panel a[href*="palace-of-tides/"]').count()
    snap('guide')
    try:
        p.keyboard.press('w')
        assert not p.locator('#hud').is_visible()
        p.locator('#instruction-close').click(timeout=5000)
        p.wait_for_load_state('networkidle')
        snap('lake')
        for q in map(int,(arg for arg in sys.argv[1:] if arg not in ['check','stairs'])):
            go(q)
            snap(q)
        if 'stairs' in sys.argv:
            # The last stop in this gallery faces left. Use the view drag
            # to look down the hall, then head to the up and down portals.
            for direction,number in [('a','0'),('d','−2')]:
                p.locator('#lift').click()
                p.locator('.levels button').nth(5).click()
                p.locator('.tiles button').last.click()
                p.mouse.move(820,425)
                p.mouse.down()
                p.mouse.move(472,425,steps=3)
                p.mouse.up()
                p.keyboard.down('w')
                p.wait_for_selector('#target',state='hidden')
                p.wait_for_timeout(2400)
                p.keyboard.up('w')
                p.keyboard.down(direction)
                p.wait_for_function("document.querySelector('#target').textContent.startsWith('Go to')")
                p.keyboard.up(direction)
                snap('stairs'+direction)
                p.keyboard.down('w')
                p.wait_for_function("n=>document.querySelector('#number').textContent===n",arg=number)
                p.keyboard.up('w')
            print('Walked up and down')
        if 'check' in sys.argv:
            p.keyboard.press('r')
            p.keyboard.press('g')
            p.wait_for_selector('#panel:visible')
            assert p.locator('#heading').text_content()=='Hydrogen'
            for title in ['Oxygen','Carbon']:
                p.get_by_text('Next stop →',exact=True).click()
                p.wait_for_selector('#panel:visible')
                assert p.locator('#heading').text_content()==title
            p.keyboard.press('Escape')
            p.keyboard.press('r')
            p.keyboard.down('w')
            p.wait_for_selector('#target:visible')
            p.keyboard.up('w')
            p.keyboard.press('e')
            snap('detail')
            p.locator('#close').click()
            p.keyboard.press('m')
            assert p.locator('#sound').get_attribute('aria-pressed')=='false'
            p.keyboard.press('m')
            p.keyboard.press('Slash')
            p.locator('#instruction-close').click()
            p.keyboard.press('l')
            snap('lift')
            p.locator('.levels button').nth(5).click()
            p.locator('.tiles button').nth(7).click()
            snap('nitrate')
            p.keyboard.press('e')
            snap('ion')
            p.locator('.compare button').first.click()
            assert p.locator('#heading').text_content().startswith('Nitr')
            p.keyboard.press('Escape')
            for i in range(5):
                p.keyboard.press('p')
                p.locator('.choices button').nth(i).click()
                if i==4:
                    p.locator('.choices button').first.click()
                    p.get_by_text('I got it',exact=True).click()
                else:
                    p.locator('.choices button').first.click()
                    assert p.locator('.choices .ok').count()==1
                if i==2:snap('quiz')
                if i==4:
                    for j in range(4):
                        p.get_by_text('Continue →',exact=True).click()
                        p.locator('.choices button').first.click()
                        p.get_by_text('I got it',exact=True).click()
                    p.get_by_text('Continue →',exact=True).click()
                    assert '5 of 5' in p.locator('#heading').text_content()
                p.keyboard.press('Escape')
            p.reload()
            p.wait_for_selector('#lift:visible')
            assert not p.locator('#instruction-modal').is_visible()
            p.close()
            p=browser.new_page(viewport={'width':667,'height':375},is_mobile=True,has_touch=True)
            monitor(p)
            p.goto(url+'palace-of-tides/')
            snap('phone-guide')
            assert p.locator('.touch').is_visible()
            p.locator('#instruction-close').tap()
            p.wait_for_selector('#visit:visible')
            for w,h in [(667,375),(740,390),(844,390)]:
                p.set_viewport_size({'width':w,'height':h})
                snap(w)
                area=p.locator('canvas').bounding_box()
                left=p.locator('.virtual-joystick').bounding_box()
                right=p.locator('#visit').bounding_box()
                print(area,left,right)
                assert left['x']+left['width']<=area['x']+1 and right['x']>=area['x']+area['width']-1
            touch=p.context.new_cdp_session(p)
            def move(kind,dx=0,dy=0):
                pt={'x':left['x']+63+dx,'y':left['y']+63+dy}
                touch.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':[pt] if kind in ['Start','Move'] else []})
            stick=p.locator('.virtual-joystick')
            move('Start',0,-42)
            p.wait_for_selector('#target:visible')
            move('Move',37,-37)
            p.wait_for_selector('[data-joystick-vector="0.707,-0.707"]')
            move('Move')
            p.wait_for_selector('[data-joystick-vector="0.000,0.000"]')
            move('End')
            assert 'is-active' not in stick.get_attribute('class')
            assert not stick.evaluate("el=>el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))")
            p.locator('.vibecade-mobile-restart').tap()
            p.locator('#touch-lift').tap()
            p.locator('.levels button').nth(5).tap()
            p.get_by_text('Enter floor',exact=True).tap()
            snap('reef-mobile')
            p.locator('#visit').tap()
            p.wait_for_selector('#target:visible')
            p.locator('#visit').tap()
            snap('mobile-detail')
            p.locator('#close').tap()
            p.set_viewport_size({'width':390,'height':844})
            p.wait_for_selector('#portrait:visible')
    finally:print(errors[:4])
    browser.close()
    assert not errors,errors
