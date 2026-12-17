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
    assert p.locator('#educational a[href="palace-of-tides/"]').count() == 1
    assert p.goto(url+'palace-of-tides/').ok
    p.wait_for_selector('#flyout-nav.is-ready',state='attached')
    assert p.locator('#flyout-panel a[href="../palace-of-tides/"]').count() == 1
    snap('guide')
    try:
        p.keyboard.press('w')
        assert not p.locator('#hud').is_visible()
        p.locator('#instruction-close').click(timeout=5000)
        p.wait_for_load_state('networkidle')
        snap('lake')
        for q in map(int,(arg for arg in sys.argv[1:] if arg not in ['check','stairs','portraits','scenes','routes'])):
            go(q)
            snap(q)
        if 'routes' in sys.argv:
            for floor,place in [(-1,'castle'),(-1,'ship'),(-1,'ladders'),(-1,'moon'),(2,'forge'),(2,'silver'),(2,'lift'),(-2,'wave')]:
                p.keyboard.press('l')
                p.locator('.levels button').nth(4-floor).click()
                if place=='ladders':
                    p.locator('[data-landmark="ladders"]').scroll_into_view_if_needed()
                    snap('directory')
                p.locator(f'[data-landmark="{place}"]').click()
                snap('path-'+place)
                assert not p.locator('#target').is_visible(),place
            p.keyboard.press('l')
            p.locator('.levels button').nth(5).click()
            p.locator('[data-stop="87"]').click()
            p.wait_for_selector('#target:visible')
            p.keyboard.press('e')
            p.get_by_text('Next stop →',exact=True).click()
            p.wait_for_selector('#panel:visible',timeout=36000)
            assert p.locator('#heading').text_content()=='Hypochlorite'
            p.keyboard.press('Escape')
            p.keyboard.press('b')
            p.keyboard.press('l')
            p.locator('.levels button').nth(5).click()
            assert 'Hypochlorite' not in p.locator('#content').text_content()
            p.keyboard.press('Escape')
            p.keyboard.press('b')
        if 'scenes' in sys.argv:
            for floor,stop_id,name in [(-1,89,'castle'),(-1,40,'triangle'),(-1,44,'pirate'),(2,66,'nickel'),(2,70,'twins'),(-3,97,'citrus'),(-4,99,'fireworks'),(4,77,'tango')]:
                p.keyboard.press('l')
                p.locator('.levels button').nth(4-floor).click()
                p.locator(f'[data-stop="{stop_id}"]').click()
                p.wait_for_selector('#target:visible')
                if name=='castle':
                    p.mouse.move(720,460)
                    p.mouse.down()
                    p.mouse.move(444,460,steps=3)
                    p.mouse.up()
                    snap('castle')
                    continue
                p.keyboard.press('e')
                p.wait_for_selector('#panel:visible')
                snap(name+'-card')
                p.get_by_text('Watch scene',exact=True).click()
                p.wait_for_selector('#target:visible')
                snap(name)
        if 'portraits' in sys.argv:
            p.keyboard.press('l')
            p.locator('.levels button').nth(4).click()
            p.locator('[data-stop="7"]').click()
            p.wait_for_selector('#target:visible')
            p.keyboard.press('e')
            snap('neon')
            p.keyboard.press('Escape')
            p.keyboard.press('p')
            p.get_by_text('Picture round',exact=True).click()
            snap('picture')
            p.get_by_text('Give me a clue',exact=True).click()
            p.locator('.choices button').first.click()
            assert p.locator('.choices .ok').count()==1
            p.keyboard.press('Escape')
            p.keyboard.press('l')
            p.locator('.levels button').nth(5).click()
            p.locator('[data-stop="37"]').click()
            p.wait_for_selector('#target:visible')
            for prefix in ['Reveal stop','Visit Nitrate']:
                p.keyboard.press('b')
                p.wait_for_function("prefix=>document.querySelector('#target').textContent.startsWith(prefix)",arg=prefix)
            p.keyboard.press('e')
            snap('nitrate-card')
            p.get_by_text('Watch scene',exact=True).click()
            for label in ['N   ·   1 of 1','O   ·   1 of 3','O   ·   2 of 3','O   ·   3 of 3','Charge   ·   −','Nitrate   ·   NO₃⁻']:
                p.wait_for_function("x=>document.querySelector('#target').textContent===x",arg=label)
            p.wait_for_selector('#target.counting',state='detached')
            p.wait_for_selector('#target:visible')
            # Contact sheet made from the same studio renderer as practice.
            p.keyboard.press('p')
            p.evaluate("""async () => {
                const {stops,level,sign}=await import('./chemistry.js');
                const {world}=await import('./world.js');
                const studio=world(document.createElement('canvas'));
                const sheet=document.createElement('canvas');
                sheet.width=1600;sheet.height=1800;
                const c=sheet.getContext('2d');
                c.fillStyle='#153d47';c.fillRect(0,0,1600,1800);
                c.textAlign='center';c.fillStyle='white';c.font='18px sans-serif';
                for(const s of stops){
                    let x=s.id%10*160,y=Math.floor(s.id/10)*180;
                    c.drawImage(studio.portrait(s),x,y,160,160);
                    c.fillText(s.id+'  '+s.formula,x+80,y+170);
                }
                window.sheet=sheet.toDataURL('image/jpeg',.93).split(',')[1];
                sheet.width=3040;sheet.height=3550;
                c.fillStyle='#061c28';c.fillRect(0,0,sheet.width,sheet.height);
                c.fillStyle='#fff7dc';c.font='bold 60px Georgia';c.fillText('Palace of Tides',32,81);
                c.font='34px Arial';c.textAlign='right';
                c.fillText('100 memory pictures    /    Read the floor from the charge. Cover the words and try again.',3008,78);
                c.textAlign='center';
                [...stops].sort((a,b)=>b.q-a.q||a.index-b.index).forEach((s,i)=>{
                    const x=i%10*300+170,y=Math.floor(i/10)*340+120;
                    c.fillStyle=s.q>0?'#433735':s.q<0?'#103947':'#193e38';
                    c.beginPath();c.roundRect(x-145,y,290,330,18);c.fill();
                    c.drawImage(studio.portrait(s),x-106,y,212,212);
                    c.fillStyle=s.q>0?'#ffc977':s.q<0?'#8aeaff':'#aff2c9';
                    c.font='bold 39px Arial';c.fillText(s.formula,x,y+237,264);
                    c.font='bold 27px Arial';c.fillStyle='#fff9ed';c.fillText(s.name,x,y+273,264);
                    c.font='22px Arial';c.fillStyle='#cddfe5';c.fillText(s.cue,x,y+308,266);
                });
                window.guideData=sheet.toDataURL('image/jpeg',.93).split(',')[1];

                // A study sheet for the two longest walks. Every pair has
                // the same left/right placement as it does in the palace.
                sheet.width=2240;sheet.height=2850;
                c.fillStyle='#081c28';c.fillRect(0,0,sheet.width,sheet.height);
                function label(str,x,y,font,color,max){
                    c.fillStyle=color;c.font=font;c.fillText(str,x,y,max);
                }
                label('Palace of Tides',54,90,'bold 72px Georgia','#ffdb99',900);
                c.textAlign='right';
                label('Begin at the top. Follow each path down, keeping left and right in mind.',2186,84,'34px Arial','#e1eff0',1300);
                for(const [q,x] of [[2,575],[-1,1665]]){
                    const f=level(q),warm=q>0,ink=warm?'#ffcf8c':'#8de6ed';
                    const height=warm?232:116;
                    c.fillStyle=warm?'#2b3030':'#102f40';
                    c.beginPath();c.roundRect(x-526,153,1052,2650,28);c.fill();
                    c.textAlign='center';
                    label(sign(q)+'    '+f.name,x,254,'bold 58px Georgia',ink,930);
                    let y=317;
                    for(const zone of f.sections){
                        c.fillStyle=warm?'#544434':'#1a4758';
                        c.beginPath();c.roundRect(x-488,y,976,67,12);c.fill();
                        c.textAlign='center';
                        label(zone.name,x,y+46,'bold 36px Georgia',ink,925);
                        y+=80;
                        for(let j=0;j<zone.ids.length;j+=2){
                            const cy=y+height*.5;
                            c.fillStyle=ink;c.fillRect(x-2,y,4,height);
                            c.beginPath();c.arc(x,cy,8,0,Math.PI*2);c.fill();
                            for(const k of [-1,1]){
                                const s=stops[zone.ids[j+(k===1?1:0)]];
                                if(!s)continue;
                                const size=warm?162:113;
                                const pos=x+k*(size/2+27);
                                c.drawImage(studio.portrait(s),pos-size/2,cy-size/2,size,size);
                                c.textAlign=k===1?'left':'right';
                                const tx=pos+k*(size/2+18);
                                label(s.formula,tx,cy-2,'bold 42px Arial','#fffbed',257);
                                label(s.name,tx,cy+36,'28px Arial','#d5e8e6',warm?259:303);
                            }
                            y+=height;
                        }
                    }
                    if(y>2800)throw Error('Route sheet too short');
                }
                window.routeData=sheet.toDataURL('image/jpeg',.94).split(',')[1];
            }""")
            import base64
            (out/'memory-guide.jpg').write_bytes(base64.b64decode(p.evaluate('window.guideData')))
            (out/'walking-map.jpg').write_bytes(base64.b64decode(p.evaluate('window.routeData')))
            (out/'cast.jpg').write_bytes(base64.b64decode(p.evaluate('window.sheet')))
            p.keyboard.press('Escape')
        if 'stairs' in sys.argv:
            # The last stop in this gallery faces right. Use the view drag
            # to look down the hall, then head to the up and down portals.
            for direction,number in [('a','0'),('d','−2')]:
                p.locator('#lift').click()
                p.locator('.levels button').nth(5).click()
                p.locator('.tiles button').last.click()
                p.mouse.move(820,425)
                p.mouse.down()
                p.mouse.move(1096,425,steps=3)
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
            p.locator('[data-stop="37"]').click()
            snap('nitrate')
            p.keyboard.press('e')
            snap('ion')
            assert p.locator('.compare button canvas').count()==4
            p.locator('.compare button').first.click()
            assert p.locator('#heading').text_content()=='Nitrite'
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
            saved=p.evaluate("JSON.parse(localStorage.getItem('tides-notebook-1')).visited")
            assert 37 in saved and 36 in saved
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
            p.get_by_text('Watch scene',exact=True).tap()
            snap('mobile-show')
            p.locator('#target.counting').tap()
            p.wait_for_selector('#panel:visible')
            p.locator('#close').tap()
            p.locator('#touch-quiz').tap()
            p.get_by_text('Picture round',exact=True).tap()
            snap('picture-mobile')
            p.locator('.choices button').first.tap()
            p.get_by_text('Continue →',exact=True).tap()
            p.locator('#close').tap()
            p.set_viewport_size({'width':390,'height':844})
            p.wait_for_selector('#portrait:visible')
    finally:print(errors[:4])
    browser.close()
    assert not errors,errors
