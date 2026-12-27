from pathlib import Path
import os
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parent
out=Path(os.environ.get('FRACTION_SCREENSHOTS', root / 'shots'))
out.mkdir(exist_ok=True, parents=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/opt/google/chrome/google-chrome'), args=['--no-sandbox','--disable-dev-shm-usage'])
    errors=[]
    network=[]
    for width,height in [(1280,900),(390,1050),(320,900)]:
        context=browser.new_context(viewport={'width':width,'height':height},offline=True,device_scale_factor=1)
        page=context.new_page()
        page.on('pageerror',lambda err: errors.append(str(err)))
        page.on('request',lambda req: network.append(req.url) if not req.url.startswith('file:') else None)
        page.goto((root/'index.html').as_uri())
        expect(page.get_by_role('heading',name='Add the fractions')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
        answer=page.get_by_label('Your answer')
        feedback=page.locator('#feedback')
        if width==1280:
            page.screenshot(path=out/'01-start.png')
        answer.fill('3/7'); answer.press('Enter')
        expect(feedback).to_have_attribute('data-kind','hint')
        expect(feedback).to_contain_text('Adding the denominators')
        expect(page.locator('#worked')).not_to_be_visible()
        if width==1280:
            page.screenshot(path=out/'02-hint.png')
        if width==390:
            page.screenshot(path=out/'mobile.png',full_page=True)
        answer.fill('14/24'); answer.press('Enter'); expect(feedback).to_have_attribute('data-kind','correct')
        if width==1280:
            page.screenshot(path=out/'03-correct.png')
        answer.fill('1/0'); answer.press('Enter');expect(answer).to_have_attribute('aria-invalid','true'); expect(feedback).to_have_attribute('data-kind','invalid')
        page.get_by_role('button',name='Next problem').click()
        expect(answer).to_have_value('');expect(page.get_by_role('button',name='Problem 2')).to_have_attribute('aria-current','true')
        page.get_by_role('button',name='Try 2/4',exact=True).click()
        expect(feedback).to_contain_text('more than one shortcut')
        if width==1280:
            page.screenshot(path=out/'04-ambiguous.png')
        page.get_by_role('button',name='Show a worked solution').click()
        expect(page.locator('#worked')).to_be_visible();expect(page.locator('#worked')).to_contain_text('3/4')
        if width==1280:
            page.screenshot(path=out/'05-work.png')
        page.get_by_role('button',name='Hide worked solution').click();expect(page.locator('#worked')).not_to_be_visible()
        for j in [4,3,1]:
            page.get_by_role('button',name=f'Problem {j}').click()
            expect(page.get_by_role('button',name=f'Problem {j}')).to_have_attribute('aria-current','true')
        page.get_by_role('button',name='Try 2/5',exact=True).click();expect(feedback).to_have_attribute('data-kind','uncertain')
        page.get_by_text('How the hint model works').click();expect(page.get_by_text('Real student accuracy is unknown.',exact=False)).to_be_visible()
        assert not errors, errors
        assert not network, network
        context.close()
    browser.close()
print('Offline browser checks passed at 1280 px, 390 px, and 320 px; no errors or network requests.')
