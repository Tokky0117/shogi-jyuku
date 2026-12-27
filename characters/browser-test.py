from playwright.sync_api import sync_playwright
from pathlib import Path
import json
import os
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv("BROWSER_PATH"),args=["--no-sandbox","--disable-dev-shm-usage"])
    c=b.new_context(viewport={"width":1200,"height":950},accept_downloads=True)
    page=c.new_page()
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(os.getenv("APP_URL","http://127.0.0.1:8081/"))
    frame=page.frame_locator("#preview")
    frame.locator("canvas.puppet").wait_for()
    assert frame.locator("#board .cell").count()==81
    print("initial",frame.locator("#ply").inner_text(),frame.locator("#name").inner_text())
    page.locator("#hand").check()
    frame.locator("#upper button").wait_for()
    assert frame.locator("#lower button").count()==1
    page.locator("#hand").uncheck()
    for i in range(8):
        page.select_option("#who",str(i))
        page.select_option("#rank",str(i))
        page.wait_for_timeout(250)
        print("character",i,frame.locator("#name").inner_text(),frame.locator("#backdrop .actor").count())
        assert frame.locator("#backdrop .actor").count()==1
    page.select_option("#who","0")
    frame.locator("canvas.puppet").wait_for()
    page.locator("#x").fill("20")
    page.locator("#mirror").check()
    page.wait_for_timeout(300)
    print("transform",frame.locator(".actor").evaluate("(e)=>e.style.transform"))
    assert "20%" in frame.locator(".actor").evaluate("(e)=>e.style.transform")
    page.locator('[data-action="win"]').click()
    frame.locator(".final-pose").wait_for()
    frame.locator("canvas.puppet").wait_for(timeout=7000)
    page.select_option("#device","844,390")
    page.wait_for_timeout(250)
    assert frame.locator("#board .cell").count()==81
    with page.expect_download() as info:page.click("#export")
    payload=json.loads(Path(info.value.path()).read_text())
    assert payload["characters"]["澪"]["x"]==20
    page.reload()
    assert page.locator("#x").input_value()=="20"
    page.click("#reset")
    assert page.locator("#x").input_value()=="0"
    page.locator("#file").set_input_files({"name":"test.json","mimeType":"application/json","buffer":json.dumps(payload).encode()})
    page.wait_for_function("document.querySelector('#x').value === '20'")
    page.evaluate("navigator.serviceWorker.ready")
    page.wait_for_function("!!navigator.serviceWorker.controller")
    c.set_offline(True)
    page.reload()
    frame.locator("canvas.puppet").wait_for()
    assert frame.locator("#board .cell").count()==81
    print("offline OK; errors",errors)
    assert not errors
    c.set_offline(False)
    page.set_viewport_size({"width":390,"height":844})
    page.wait_for_timeout(250)
    assert page.locator("#viewport").is_visible()
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    b.close()
