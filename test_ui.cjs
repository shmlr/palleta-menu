const fs=require('fs'),vm=require('vm'),assert=require('assert');const basedir=__dirname+'/';const core=require('./core.js');const p=JSON.parse(fs.readFileSync(basedir+'products.json')),r=JSON.parse(fs.readFileSync(basedir+'recipes.json'));
function run(saved=null){const elems={};const storage={data:saved,getItem(){return this.data},setItem(key,value){this.data=value}};const app={html:'',_cache:{},get innerHTML(){return this.html},set innerHTML(v){this.html=v;this._cache={}},querySelectorAll(sel){if(this._cache[sel])return this._cache[sel];if(sel==='[data-answer]')return this._cache[sel]= [...this.html.matchAll(/data-answer="([^"]+)"/g)].map(m=>({dataset:{answer:m[1]},set onclick(f){this.on=f},click(){this.on?.()}}));if(sel==='[data-slot]'||sel==='[data-ingredient]')return [];return []}};const document={getElementById:id=>id==='app'?app:(elems[id]??={id,click(){this.onclick?.()}})};const fetch=async url=>({ok:true,json:async()=>url.includes('products')?p:r});const ctx={window:{PalletaCore:core,fetch,scrollTo(){},prompt(){},localStorage:storage},document,navigator:{clipboard:{writeText:async()=>{}}},fetch,console};vm.runInNewContext(fs.readFileSync(basedir+'app.js','utf8'),ctx);return {app,document,storage};}
(async()=>{const t=run();await new Promise(resolve=>setImmediate(resolve));assert(t.app.innerHTML.includes('Что приготовить на этой неделе?'),t.app.innerHTML.slice(0,400));assert(t.app.innerHTML.includes('Составить меню'));assert(t.app.innerHTML.includes('Выберите количество людей, время и ограничения.'),'grammatical plural on home');assert(!t.app.innerHTML.includes('Выберите количество человек, время и ограничения.'),'no outdated wording');t.document.getElementById('start-menu').click();assert(t.app.innerHTML.includes('На сколько дней составить меню?'));function answer(v){const el=t.app.querySelectorAll('[data-answer]').find(x=>x.dataset.answer===String(v));assert(el,'missing option '+v);el.click();}answer(3);assert(t.app.innerHTML.includes('На сколько человек'));answer(4);console.log('SECOND QUESTION',t.app.html.slice(0,900));answer(60);answer(12000);t.document.getElementById('next').click();assert(t.app.innerHTML.includes('Семейное меню на 3 дня'));assert.strictEqual((t.app.innerHTML.match(/class="slot"/g)||[]).length,9);assert(t.app.innerHTML.includes('Список покупок в Паллете'));assert(t.app.innerHTML.includes('data-wish='),'product-level preference input available');assert(t.app.innerHTML.includes('id="budget-progress"'),'budget-linked order status available');
assert(!t.app.innerHTML.includes('id="berbena-recipes-referral"'),'no repeated PROРЕЦЕПТЫ upsell inside generated menu');
assert(!/berbena\.pro|recipes_to_berbena|79637940001|local.?point/i.test(t.app.innerHTML),'no referrals in generated menu');
assert(!t.app.innerHTML.includes('Ссылка не гарантирует наличие выбранного блюда'),'duplicate detailed promo removed, footer remains');assert(t.app.innerHTML.includes('Дома или купить отдельно'));assert(t.app.innerHTML.includes('shopping-check'));assert(t.app.innerHTML.includes('data-home='));assert(!t.app.innerHTML.includes('вес. позиции'));assert(t.app.innerHTML.includes('Заменить на аналог'));assert(t.app.innerHTML.includes('id="whatsapp"'));assert(t.app.innerHTML.includes('https://wa.me/79882040001?text='));assert(t.app.innerHTML.includes('Отправить список в WhatsApp'));
assert(t.app.innerHTML.includes('Кто ест дома?'));
assert.equal((t.app.innerHTML.match(/data-attendance="/g)||[]).length,9,'editable attendance on all 3-day meals');
assert.equal((t.app.innerHTML.match(/class="meal-attendance-details"/g)||[]).length,9,'disclosure on every meal, without 9 open dropdowns');
t.document.getElementById('attendance-weekday').click();
assert(t.app.innerHTML.includes('6 из 6 домашних блюд'),'weekdays home lunch can be skipped');
assert(t.storage.data.includes('"attendance"'),'attendance must persist in saved plan');
t.document.getElementById('attendance-all').click();
assert(t.app.innerHTML.includes('9 из 9 домашних блюд'),'one-click restore all meals');
console.log('PASS: 3-day attendance presets, safe default and WhatsApp');
t.document.getElementById('home-from-result').click();
assert(t.app.innerHTML.includes('Продолжить сохранённое меню'));
t.document.getElementById('continue-menu').click();
assert(t.app.innerHTML.includes('Семейное меню на 3 дня'));
const revisit=run(t.storage.data);
await new Promise(resolve=>setImmediate(resolve));
assert(revisit.app.innerHTML.includes('Что приготовить на этой неделе?'),'on reload always show home');
assert(revisit.app.innerHTML.includes('Продолжить сохранённое меню'),'saved plan accessible');
assert(!revisit.app.innerHTML.includes('class="slot"'),'do not auto-open old menu');
revisit.document.getElementById('continue-menu').click();
assert(revisit.app.innerHTML.includes('Семейное меню на 3 дня'));
console.log('PASS: 3-day menu persists and loads via home');
const seven=run();await new Promise(resolve=>setImmediate(resolve));
seven.document.getElementById('start-menu').click();
const pick=v=>{const el=seven.app.querySelectorAll('[data-answer]').find(x=>x.dataset.answer===String(v));assert(el);el.click();};
pick(7);pick(4);pick(60);pick(12000);seven.document.getElementById('next').click();
assert(seven.app.innerHTML.includes('Семейное меню на 7 дней'));
assert.strictEqual((seven.app.innerHTML.match(/class="slot"/g)||[]).length,21);
assert(seven.app.innerHTML.includes('В выходные обед-пикник'),'weekend picnic preset');
seven.document.getElementById('attendance-picnic').click();
assert(seven.app.innerHTML.includes('19 из 19 домашних блюд'),'picnic excludes Saturday/Sunday home lunch');
assert(seven.app.innerHTML.includes('Пикник: продукты рассчитайте отдельно'));
seven.document.getElementById('attendance-weekday').click();
assert(seven.app.innerHTML.includes('14 из 14 домашних блюд'),'weekday and weekend presets must compose, not erase each other');
assert(seven.app.innerHTML.includes('Пикник: продукты рассчитайте отдельно'),'weekday preset must retain picnic setting');
seven.document.getElementById('attendance-all').click();
assert(seven.app.innerHTML.includes('21 из 21 домашних блюд'),'weekend default can be restored');
console.log('PASS: 7-day home weekends and picnic preset');
})();
// PWA installation and local checklist contract: offline assets and install metadata must exist.
const index=fs.readFileSync(basedir+'index.html','utf8');
const manifest=JSON.parse(fs.readFileSync(basedir+'manifest.webmanifest','utf8'));
const sw=fs.readFileSync(basedir+'sw.js','utf8');
assert(index.includes('rel="manifest"'));
for(const file of ['index.html','start.html']){
 const source=fs.readFileSync(basedir+file,'utf8');
 assert(!/berbena\.pro|local.?point|79637940001|t\.me\/Local_01/i.test(source),'no external promotion in '+file);
 assert(!source.includes('—'),'no long dash in static page '+file);
}
assert(manifest.display==='standalone');
assert(manifest.icons.length>=2);
assert(sw.includes('products.json')&&sw.includes('recipes.json'));
assert(fs.readFileSync(basedir+'app.js','utf8').includes('shopping-check'));
console.log('PASS: installable application, offline cache, local shopping checklist');

assert(!fs.readFileSync(basedir+'app.js','utf8').includes('Какие SKU стоит проверить'),'internal buyer-facing SKU text removed');
assert(!fs.readFileSync(basedir+'app.js','utf8').includes('Учтена в группе «Рынок 2»'),'internal 1C group removed');

const tabIcon=fs.readFileSync(basedir+'assets/palleta-favicon-32.png');
const pwa192=fs.readFileSync(basedir+'assets/app-icon-192.png');
const pwa512=fs.readFileSync(basedir+'assets/app-icon-512.png');
const ico=fs.readFileSync(basedir+'favicon.ico');
for(const [x,side] of [[tabIcon,32],[pwa192,192],[pwa512,512]]){
 assert.deepStrictEqual([...x.subarray(0,8)],[137,80,78,71,13,10,26,10]);
 assert.strictEqual(x.readUInt32BE(16),side);
 assert.strictEqual(x.readUInt32BE(20),side);
}
assert.strictEqual(ico.readUInt16LE(2),1);
assert(index.includes('palleta-favicon-32.png?v=20261014-final'));
assert(manifest.icons.some(x=>x.sizes==='192x192')&&manifest.icons.some(x=>x.sizes==='512x512'));
assert(sw.includes('favicon.ico'));
console.log('PASS: approved Palleta favicon and PWA icon dimensions');
