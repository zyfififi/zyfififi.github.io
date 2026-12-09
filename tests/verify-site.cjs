const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const base = (process.env.TEST_URL || 'http://127.0.0.1:8771/').replace(/\/?$/, '/');
  const output = path.join(__dirname, 'artifacts');
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  const page = await browser.newPage({viewport: {width:1440,height:1000}});
  const errors = [], failed = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => failed.push(request.url()));
  try {
    for (const width of [1440,1024,768,390,320]) {
      await page.setViewportSize({width,height:1000});
      await page.goto(base, {waitUntil:'networkidle'});
      assert.match(await page.title(), /翟一菲/);
      assert.equal(await page.locator('.project-card').count(), 3);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'homepage overflow at '+width);
      assert.ok(await page.locator('img').evaluateAll(images=>images.every(image=>image.complete && image.naturalWidth>0)), 'loaded photos and previews');
      assert.equal(await page.locator('.carbon-card .project-title-link').getAttribute('href'), 'https://zyfififi.github.io/Where-Carbon-Begins/');
      assert.equal(await page.locator('.compact-card .project-title-link').first().getAttribute('href'), 'projects/zhiyin/');
      assert.equal(await page.locator('.compact-card .project-title-link').last().getAttribute('href'), 'https://ocnwmnyu8yxt.feishu.cn/wiki/XXxkwMtmIiRKx0k5O03cD18zn7c');
      assert.equal(await page.locator('.project-actions .github-link').count(),3);
      if (width === 1440 || width === 390) {
        await page.screenshot({path:path.join(output,'homepage-'+width+'.png'),fullPage:true});
        await page.screenshot({path:path.join(output,'hero-'+width+'.png')});
      }
    }
    await page.setViewportSize({width:1440,height:1000});
    await page.goto(base);
    await page.locator('.site-header nav a[href="#work"]').click();
    await page.waitForURL('**/#work');
    await page.locator('.compact-card .project-title-link').first().click();
    await page.waitForURL('**/projects/zhiyin/**');
    assert.equal(await page.locator('.job-card').count(),7);
    await page.locator('[data-job="enterprise-rag-architect"]').click();
    assert.match(await page.locator('#job-detail h3').textContent(), /RAG/);
    await page.fill('#search','RAG');
    assert.equal(await page.locator('.job-card').count(),3);
    await page.selectOption('#industry','AIGC');
    assert.equal(await page.locator('.job-card').count(),0);
    assert.match(await page.locator('#job-detail').textContent(), /为空/);
    await page.locator('#clear').click();
    assert.equal(await page.locator('.job-card').count(),7);
    await page.selectOption('#industry','AIGC');
    assert.equal(await page.locator('.job-card').count(),1);
    assert.match(await page.locator('#job-detail h3').textContent(),/数字人/);
    await page.locator('#clear').click();
    await page.locator('.sidebar nav a[href="#graph"]').click();
    await page.selectOption('#graph-job','enterprise-rag-architect');
    assert.equal(await page.locator('.skill-node').count(),6);
    assert.match(await page.locator('#graph-name').textContent(),/RAG/);
    await page.locator('#graph-skills [data-skill="Milvus"]').click();
    await page.waitForURL(/#positions$/);
    assert.equal(await page.inputValue('#search'),'Milvus');
    assert.equal(await page.locator('.job-card').count(),1);
    await page.reload();
    assert.equal(await page.inputValue('#search'),'Milvus');
    assert.equal(await page.locator('.job-card').count(),1);
    await page.fill('#search','<img src=x onerror=alert(1)>');
    assert.equal(await page.locator('.job-card').count(),0);
    await page.locator('#clear').click();
    for (const width of [1440,768,390,320]) {
      await page.setViewportSize({width,height:1000});
      for (const id of ['positions','graph','architecture']) {
        await page.locator(`.sidebar nav a[href="#${id}"]`).click();
        await page.waitForFunction(expected => document.querySelector('.sidebar nav [aria-current="page"]')?.hash === '#' + expected, id);
        assert.equal(await page.locator('section.demo-page:not([hidden])').count(),1);
        assert.equal(await page.locator('.sidebar nav [aria-current="page"]').getAttribute('href'),'#'+id);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth), id+' overflow at '+width);
        if (width===1440 || width===390) await page.screenshot({path:path.join(output,`zhiyin-${id}-${width}.png`),fullPage:true});
      }
    }
    await page.locator('.topbar a').click();
    await page.waitForURL(base);
    for (const file of ['assets/resume.pdf','assets/resume.docx','assets/portrait.jpg']) {
      const response=await page.request.get(new URL(file,base).href);
      assert.equal(response.status(),200,file);
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(failed,[]);
    console.log('PASS: responsive homepage, three project targets/GitHub links, local assets, demo search/filter/empty state, source graph and navigation, query reload, no injected HTML, 12 demo layouts, resume downloads and no page errors.');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
