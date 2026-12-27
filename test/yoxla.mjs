// Oyunu real brauzerdə açır, sürür, bütün kəndlərə keçir və səhv olub-olmadığını yoxlayır.
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const file = path.resolve(process.argv[2] || 'beyleqan-serbest-surus.html');
mkdirSync('sekiller', { recursive: true });
const errors = [], net = [], fails = [];
const ok = (cond, msg) => { console.log((cond ? 'OK    ' : 'SƏHV  ') + msg); if (!cond) fails.push(msg); };

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
// Toxunma ekranı rejimi oyunu aşağı qrafika ilə açır, serverdə video kart yoxdur.
const page = await browser.newPage({ viewport: { width: 640, height: 360 }, hasTouch: true, isMobile: true });
page.setDefaultTimeout(240000);
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
page.on('request', r => { if (/^(https?|wss?):/.test(r.url())) net.push(r.url()); });

await page.goto(pathToFileURL(file).href);
await page.waitForFunction(() => { const g = document.getElementById('go'); return !g.disabled || g.textContent.startsWith('Xəta'); }, null, { polling: 500 });
ok((await page.textContent('#go')) === 'Sürməyə başla', 'oyun yükləndi: ' + await page.textContent('#go'));

// Öz dövrəsini dayandırıb addımları özümüz veririk ki, nəticə serverin sürətindən asılı olmasın.
await page.evaluate(() => { window.__stop = true; });
await page.evaluate(() => document.getElementById('go').click());
ok(await page.evaluate(() => document.body.classList.contains('play')), 'oyun başladı');

const shot = async name => {
  const v = await page.evaluate(() => {
    __g.draw();
    const c = document.createElement('canvas'); c.width = 64; c.height = 36;
    const x = c.getContext('2d'); x.drawImage(document.getElementById('c'), 0, 0, 64, 36);
    const d = x.getImageData(0, 0, 64, 36).data; const s = new Set(); let sum = 0;
    for (let i = 0; i < d.length; i += 4) { s.add((d[i] >> 3) + ',' + (d[i + 1] >> 3) + ',' + (d[i + 2] >> 3)); sum += d[i] + d[i + 1] + d[i + 2]; }
    return { rəng: s.size, parlaqlıq: Math.round(sum / (64 * 36 * 3)), png: document.getElementById('c').toDataURL('image/jpeg', .6) };
  });
  writeFileSync(`sekiller/${name}.jpg`, Buffer.from(v.png.split(',')[1], 'base64'));
  if (process.env.GITHUB_ACTIONS) console.log(`::group::${name}.jpg (base64)\n${v.png.split(',')[1]}\n::endgroup::`);
  ok(v.rəng > 25, `${name}: şəkil çəkilir (${v.rəng} rəng, parlaqlıq ${v.parlaqlıq})`);
};
const run = (sec) => page.evaluate(s => { for (let t = 0; t < s; t += 1 / 30) __g.step(1 / 30); }, sec);

await page.evaluate(() => __g.setHour(12.5));
await page.evaluate(() => { for (let i = 0; i < 15; i++) __g.step(1 / 30); });
await shot('1-gunduz-arxadan');

await run(1);
const drive = (sec) => page.evaluate(s => {
  const u = [], x = __g.st.x, z = __g.st.z;
  for (let i = 0; i < s * 30; i++) { __g.step(1 / 30); if (i % 15 === 14) u.push(Math.round(__g.st.u * 3.6)); }
  return { u, m: Math.hypot(__g.st.x - x, __g.st.z - z) };
}, sec);
await page.evaluate(() => { __g.key.g = 1; });
const b = await drive(3);
ok(b.m > 5 && Math.max(...b.u) > 15 && b.u.at(-1) > 15, `qaz: 3 saniyədə ${b.m.toFixed(0)} m, sürət km/saat: ${b.u.join(' ')}`);
await page.evaluate(() => { __g.key.g = 0; __g.key.b = 1; });
const c = await drive(1);
ok(c.u.at(-1) < b.u.at(-1) - 5, `əyləc: sürət km/saat: ${c.u.join(' ')}`);
await page.evaluate(() => { __g.key.b = 0; });

await page.evaluate(() => __g.act('KeyC')); await run(.2); await shot('2-salon');
await page.evaluate(() => __g.act('KeyC'));
await page.evaluate(() => __g.act('KeyM'));
ok(await page.evaluate(() => !document.getElementById('big').hidden && document.querySelectorAll('#vl > *').length > 20), 'xəritə və kənd siyahısı açılır');
await page.evaluate(() => __g.act('KeyM'));

// Qaraj: hər maşın seçilir, sürülür, xüsusiyyətləri bir-birindən fərqlidir.
await page.evaluate(() => __g.act('KeyV'));
ok(await page.evaluate(() => !document.getElementById('gar').hidden && document.querySelectorAll('#gl .gk').length === __g.CARS.length), 'qaraj açılır');
await run(.5); await shot('5-qaraj');
await page.evaluate(() => __g.act('KeyV'));
const cars = await page.evaluate(() => {
  const bad = [], set = new Set();
  for (const c of __g.CARS) {
    __g.setCar(c.id); __g.goTo(1290, -1600); for (let i = 0; i < 10; i++) __g.step(1 / 30);
    __g.key.g = 1; for (let i = 0; i < 60; i++) __g.step(1 / 30); __g.key.g = 0;
    if (__g.car.id !== c.id || !(__g.st.u > 1)) bad.push(c.n);
    set.add([c.f.top, c.f.t100, c.f.grip].join());
  }
  __g.setCar(__g.CARS[0].id);
  return { n: __g.CARS.length, bad, fərqli: set.size };
});
ok(cars.n >= 16 && !cars.bad.length && cars.fərqli === cars.n, `${cars.n} maşının hamısı sürülür və fərqlidir` + (cars.bad.length ? ', alınmayan: ' + cars.bad.join(', ') : ''));

// Yeni ərazi: yollar suya girmir, Araz və Ağgöl yerindədir.
const land = await page.evaluate(() => ({
  su: __g.EDGES.filter(e => e.pts.some(p => __g.wet(p[0], p[1]) < e.w / 2 + 1)).map(e => e.a + '-' + e.b),
  yer: ['Araz çayı', 'Ağgöl', 'Pambıq zavodu'].filter(n => !__g.PLC.some(p => p[0] === n)),
}));
ok(!land.su.length && !land.yer.length, 'Araz və Ağgöl yerindədir, yollar suya girmir ' + [...land.su, ...land.yer].join(', '));

const vil = await page.evaluate(() => {
  const bad = [];
  for (const v of __g.VIL) {
    __g.goTo(v.x, v.z);
    for (let i = 0; i < 20; i++) __g.step(1 / 30);
    if (![__g.st.x, __g.st.y, __g.st.z, __g.st.u].every(Number.isFinite) || Math.hypot(__g.st.x - v.x, __g.st.z - v.z) > 1500) bad.push(v.name);
  }
  return { n: __g.VIL.length, bad };
});
ok(vil.n >= 40 && !vil.bad.length, `${vil.n} kənd və qəsəbənin hamısına keçmək olur` + (vil.bad.length ? ', alınmayan: ' + vil.bad.join(', ') : ''));

await page.evaluate(() => { const v = __g.VIL.find(v => v.name === 'Dünyamalılar') || __g.VIL[0]; __g.goTo(v.x, v.z); }); await run(1); await shot('3-kend');
await page.evaluate(() => __g.goTo(1880, 2950)); await run(1); await shot('7-araz');
await page.evaluate(() => { __g.setHour(22); __g.act('KeyF'); }); await run(1); await shot('4-gece');

// Ekran görünüşü: telefon eninə, telefon dikinə və kompüter. Düymələrə əsl toxunma və klik.
const ekran = async (p, name) => {
  await p.evaluate(() => new Promise(r => requestAnimationFrame(() => { __g.draw(); r(); })));
  await p.waitForTimeout(700);
  const b = await p.screenshot({ type: 'jpeg', quality: 60 });
  writeFileSync(`sekiller/${name}.jpg`, b);
  if (process.env.GITHUB_ACTIONS) console.log(`::group::${name}.jpg (base64)\n${b.toString('base64')}\n::endgroup::`);
};
for (const [ad, opt] of [
  ['telefon-enine', { viewport: { width: 812, height: 375 }, hasTouch: true, isMobile: true }],
  ['telefon-dikine', { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }],
  ['komputer', { viewport: { width: 1280, height: 720 } }],
]) {
  const p = await browser.newPage(opt), tel = !!opt.isMobile, bas = s => (tel ? p.tap(s) : p.click(s));
  p.setDefaultTimeout(240000);
  p.on('pageerror', e => errors.push(ad + ' pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push(ad + ' console: ' + m.text()); });
  p.on('request', r => { if (/^(https?|wss?):/.test(r.url())) net.push(r.url()); });
  await p.goto(pathToFileURL(file).href);
  await p.waitForFunction(() => !document.getElementById('go').disabled, null, { polling: 500 });
  await p.evaluate(() => { window.__stop = true; });
  await ekran(p, ad + '-1-giris');
  await bas('#go');
  const addim = s => p.evaluate(s => { __g.setQ(0); for (let t = 0; t < s; t += 1 / 30) __g.step(1 / 30); }, s);
  await p.evaluate(() => __g.setHour(10)); await addim(1);
  await ekran(p, ad + '-2-surus');
  await bas('#bt [data-k=KeyV]'); await addim(1);
  const q = await p.evaluate(() => {
    const g = document.getElementById('gar').getBoundingClientRect(), l = document.getElementById('gl');
    const tas = [...document.querySelectorAll('#gl .gk, #gl .gk *, #gh button')].filter(e => { const r = e.getBoundingClientRect(); return r.left < g.left - 1 || r.right > g.right + 1; });
    return { içində: g.left >= -1 && g.top >= -1 && g.right <= innerWidth + 1 && g.bottom <= innerHeight + 1, daşan: tas.length, sürüşür: l.scrollHeight > l.clientHeight };
  });
  ok(q.içində && !q.daşan && q.sürüşür, `${ad}: qaraj ekrana sığır ` + JSON.stringify(q));
  await ekran(p, ad + '-3-qaraj');
  for (const [i, id] of [[2, 'universal'], [14, 'gt']]) {
    const k = p.locator('#gl .gk').nth(i + 1);
    await k.scrollIntoViewIfNeeded(); await (tel ? k.tap() : k.click()); await addim(.5);
    const cur = await p.evaluate(() => __g.car.n);
    ok((await p.locator('#gl .gk.on strong').textContent()) === cur, `${ad}: toxunanda maşın dəyişir: ${cur}`);
  }
  await ekran(p, ad + '-4-qaraj-muasir');
  await bas('#gx');
  ok(await p.evaluate(() => document.getElementById('gar').hidden), `${ad}: qaraj "Sür" ilə bağlanır`);
  await p.evaluate(() => { __g.setCar('col'); __g.goTo(1917, 3018); const s = __g.st; s.x = 1917; s.z = 3018; s.yaw = .3; }); await addim(1.5);
  await ekran(p, ad + '-5-araz');
  await p.evaluate(() => { __g.setCar('biznes'); __g.goTo(690, -3040); const s = __g.st; s.x = 660; s.z = -3075; s.yaw = -2.2; }); await addim(1.5);
  await ekran(p, ad + '-6-aggol');
  if (tel) await bas('#bt [data-k=KeyM]'); else await p.keyboard.press('m');
  await ekran(p, ad + '-7-xerite');
  await p.close();
}

ok(!errors.length, 'səhv mesajı yoxdur' + (errors.length ? ':\n' + [...new Set(errors)].slice(0, 10).join('\n') : ''));
ok(!net.length, 'internetsiz işləyir' + (net.length ? ': ' + net.slice(0, 5).join(' ') : ''));
await browser.close();
if (fails.length) { console.log(`\n${fails.length} yoxlama keçmədi`); process.exit(1); }
console.log('\nBütün yoxlamalar keçdi');
