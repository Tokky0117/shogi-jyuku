import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv("BROWSER_PATH"),args=["--no-sandbox","--disable-dev-shm-usage"])
    context=browser.new_context(viewport={"width":1200,"height":950},accept_downloads=True)
    page=context.new_page()
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(os.getenv("APP_URL","http://localhost:8081/"))
    expect(page.locator(".character-card")).to_have_count(28)
    page.locator('a[href="#character/character-hayato"]').click()
    expect(page.locator("#rank")).to_have_value("初段")
    expect(page.locator("#attribute")).to_have_value("猪突の槍士 / 男 / 人間")
    expect(page.locator("#notes")).to_have_value("性格：活発\n将棋モチーフ・戦法・特徴：香車（槍・直線突破）端攻め、猪突猛進")
    expect(page.locator("#current-portrait")).to_have_css("background-size","contain")
    page.locator("#edit-view .back").click()
    page.locator(".character-card").first.click()
    expect(page.locator("#name")).to_have_value("澪")
    expect(page.locator("#rank")).to_have_value("")
    expect(page.locator("#rank option")).to_have_count(7)
    expect(page.locator("#tendency option")).to_have_count(9)
    expect(page.locator("#type option")).to_have_count(3)
    page.fill("#name","澪・編集")
    page.fill("#attribute","属性テスト")
    page.fill("#notes","備考テスト")
    page.select_option("#rank","六段")
    page.select_option("#tendency","特殊戦法タイプ")
    page.select_option("#type","冷静型")
    page.locator('input[name="illustration"]').nth(1).check()
    page.locator("#character-form button[type=submit]").click()
    expect(page.locator("#character-status")).to_have_text("保存しました")
    page.locator("#edit-view .back").click()
    expect(page.locator(".character-card").first).to_contain_text("澪・編集")
    page.locator('a[href="#types"]').click()
    expect(page.locator("#type-rows tr")).to_have_count(10)
    expect(page.locator("#type-rows textarea")).to_have_count(30)
    first=page.locator("#type-rows textarea").first
    expect(first).to_have_value("物静か")
    first.fill("新しい性格")
    page.locator("#type-form button[type=submit]").click()
    expect(page.locator("#type-status")).to_have_text("保存しました")
    page.locator("#types-view .back").click()
    page.click("#export")
    data=json.loads(page.locator("#export-text").input_value())
    assert len(data["characters"])==28
    assert data["characters"][0]["name"]=="澪・編集"
    assert data["characters"][0]["notes"]=="備考テスト"
    assert data["characters"][0]["illustrationId"]=="illustration-2"
    assert data["typeTable"][0]["definitions"]["冷静型"]=="新しい性格"
    with page.expect_download() as info:page.click("#download")
    assert json.loads(Path(info.value.path()).read_text())==data
    page.click("#close-export")
    page.evaluate("navigator.serviceWorker.ready")
    page.wait_for_function("!!navigator.serviceWorker.controller")
    context.set_offline(True)
    page.reload()
    expect(page.locator(".character-card").first).to_contain_text("澪・編集")
    page.locator('a[href="#types"]').click()
    expect(page.locator("#type-rows textarea").first).to_have_value("新しい性格")
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    page.locator("#types-view .back").click()
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    page.locator(".character-card").first.click()
    expect(page.locator("#name")).to_have_value("澪・編集")
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    assert not errors,errors
    print("28 characters, edits, 30 table cells, export, offline and mobile layout OK")
    browser.close()
