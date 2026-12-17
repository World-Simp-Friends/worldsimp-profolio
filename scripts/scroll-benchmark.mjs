// Run against a local preview with playwright-core and a Chromium browser.
// Usage: BROWSER=/path/to/chrome node scripts/scroll-benchmark.mjs http://127.0.0.1:4176/
import {strict as assert} from 'node:assert';
import {chromium} from 'playwright-core';

const url = process.argv[2] || 'http://127.0.0.1:4176/';
const browser = await chromium.launch({executablePath:process.env.BROWSER});

// A row entering the viewport should travel exactly as far as the page.
async function checkWorksScroll(page) {
  const positions = await page.evaluate(async () => {
    await document.fonts.ready;
    const card = document.querySelector('.event');
    const start = card.getBoundingClientRect().top + scrollY - innerHeight;
    const positions = [];
    for (const offset of [30, 100, 200, 30]) {
      window.scrollTo({top:start + offset, behavior:'instant'});
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      positions.push(card.getBoundingClientRect().top + scrollY);
    }
    return positions;
  });
  assert(Math.max(...positions) - Math.min(...positions) < 1, 'Works card drifted during scrolling');
}

async function sample(page, deltas, interval = 0) {
  await page.evaluate(() => window.scrollTo({top:0, behavior:'instant'}));
  await page.waitForTimeout(200);
  await page.evaluate(() => {
    const inputs = [], changes = [];
    const controller = new AbortController();
    const options = {passive:true, signal:controller.signal};
    window.addEventListener('wheel', e => {
      inputs.push({time:e.timeStamp, y:scrollY, blocked:e.defaultPrevented});
    }, options);
    window.addEventListener('scroll', () => changes.push(performance.now()), options);
    window.collect = () => {
      controller.abort();
      return {inputs, changes, y:scrollY};
    };
  });
  for (const delta of deltas) {
    await page.mouse.wheel(0, delta);
    if (interval) await page.waitForTimeout(interval);
  }
  await page.waitForTimeout(300);
  const {inputs, changes, y} = await page.evaluate(() => window.collect());
  assert(inputs.length && changes.length, 'No scrolling detected');
  // DOM event timing, not hardware input-to-display latency.
  return {
    y, start:inputs.at(-1).y, intercepted:inputs.filter(e => e.blocked).length,
    firstMs:Math.round(changes[0] - inputs[0].time),
    endMs:Math.round(changes.at(-1) - inputs.at(-1).time),
    updates:changes.length,
    longestGapMs:Math.round(Math.max(0, ...changes.slice(1).map((t, i) => t - changes[i])))
  };
}

try {
  for (const [deviceScaleFactor, reducedMotion] of [[1,'no-preference'],[2,'no-preference'],[2,'reduce']]) {
    const page = await browser.newPage({viewport:{width:1440, height:900}, deviceScaleFactor, reducedMotion});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.mouse.move(700, 410);
    await page.waitForTimeout(900);
    const results = {
      continuous:await sample(page, Array(42).fill(120), 26),
      burst:await sample(page, Array(6).fill(120)),
      notch:await sample(page, [120]),
      mixed:await sample(page, [120, 10]),
      fine:await sample(page, [4, 10, 28, 66, 50, 22, 5, 1]),
      reverse:await sample(page, [240, -50], 30)
    };
    console.log(browser.version(), reducedMotion, 'DPR', deviceScaleFactor);
    console.table(results);
    assert.equal(results.continuous.y, 5040);
    assert.equal(results.burst.y, 720);
    assert.equal(results.notch.y, 120);
    assert.equal(results.mixed.y, 130);
    assert.equal(results.fine.y, 186);
    assert.equal(results.reverse.y, 190);
    for (const result of Object.values(results)) assert.equal(result.intercepted, 0);
    await checkWorksScroll(page);
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
