import { I18N } from "./i18n.ts";

export function pageHtml(): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 1045 — Drinking Water Monitor</title><style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;background:radial-gradient(1000px 520px at 15% -10%,#0e7490,#04202a 62%);color:#e6fffb;min-height:100vh}
.wrap{max-width:1060px;margin:auto;padding:22px}header{display:flex;flex-wrap:wrap;gap:14px;justify-content:space-between;align-items:center}
h1{margin:0;font-size:clamp(26px,4vw,42px)}.sub{color:#9adcd4;max-width:620px}
.lang{display:flex;gap:6px}.lang button{background:#ffffff14;border:1px solid #ffffff2b;color:#e6fffb;border-radius:999px;padding:8px 14px;cursor:pointer}
.lang button.on{background:#0d9488;font-weight:700}
.gauges{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin:18px 0}
.gauge{border:1px solid #ffffff24;border-radius:24px;background:linear-gradient(160deg,#ffffff17,#ffffff05);backdrop-filter:blur(14px);padding:18px}
.gauge b{font-size:44px;display:block}.bar{height:12px;border-radius:999px;background:#ffffff1c;overflow:hidden;margin-top:10px}
.fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#14b8a6,#2dd4bf);transition:width .4s}
.fill.warn{background:linear-gradient(90deg,#f59e0b,#fbbf24)}.fill.alert{background:linear-gradient(90deg,#e11d48,#fb7185)}
input{width:100%;margin-top:12px;background:#04202acc;border:1px solid #ffffff33;color:#e6fffb;border-radius:12px;padding:10px;font-size:16px}
.panel{border:1px solid #ffffff24;border-radius:24px;background:#ffffff10;padding:20px}
.big{font-size:clamp(48px,8vw,84px);font-weight:800;color:#5eead4}
button.act{background:#0d9488;color:white;border:0;border-radius:999px;padding:11px 20px;cursor:pointer;font-weight:700;margin-right:8px}
.note{color:#9adcd4;font-size:14px}li{margin:6px 0}
</style></head><body><div class="wrap">
<header><div><h1 data-i="title"></h1><p class="sub" data-i="subtitle"></p></div>
<div class="lang"><button data-lang="en">EN</button><button data-lang="pt">PT</button><button data-lang="es">ES</button></div></header>
<section class="gauges" id="gauges"></section>
<section class="panel"><span data-i="score"></span><div class="big"><span id="score">–</span><small style="font-size:24px">/100</small></div>
<p id="overall" style="font-weight:700"></p><h2 data-i="alerts"></h2><ul id="alerts"></ul>
<button class="act" id="go" data-i="evaluate"></button><button class="act" id="reset" data-i="demo"></button></section>
<p class="note" data-i="note"></p><p class="note" data-i="local"></p>
</div><script>
const I18N=${JSON.stringify(I18N)};
let lang=localStorage.getItem('ara1045-lang')||'en';if(!I18N[lang])lang='en';
let last=null;const $=id=>document.getElementById(id);
const FIELDS=[['chlorine','chlorine_mg_l','mg/L',0.6,0.1],['ph','ph','',7.2,0.1],['turbidity','turbidity_ntu','NTU',0.8,0.1],['coliforms','coliforms_cfu_100ml','CFU/100mL',0,1]];
$('gauges').innerHTML=FIELDS.map(f=>'<div class="gauge" id="g-'+f[0]+'"><span data-i="'+f[0]+'"></span><b id="v-'+f[0]+'">–</b><span>'+f[2]+'</span><div class="bar"><div class="fill" id="f-'+f[0]+'"></div></div><small id="r-'+f[0]+'"></small><input id="in-'+f[1]+'" type="number" step="'+f[4]+'" min="0" value="'+f[3]+'"></div>').join('');
function applyLang(){document.documentElement.lang=lang==='pt'?'pt-BR':lang;
 document.querySelectorAll('[data-i]').forEach(e=>e.textContent=I18N[lang][e.dataset.i]);
 document.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===lang));
 localStorage.setItem('ara1045-lang',lang);if(last)render(last)}
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;applyLang()});
function render(r){last=r;$('score').textContent=r.score;$('overall').textContent=I18N[lang][r.overall];
 r.params.forEach(p=>{$('v-'+p.key).textContent=p.value;
  const fill=$('f-'+p.key);fill.className='fill '+(p.level==='ok'?'':p.level);
  fill.style.width=Math.min(100,15+p.value*35)+'%';
  $('r-'+p.key).textContent=I18N[lang].reference+': '+p.range+' '+p.unit});
 $('alerts').innerHTML=r.alerts.length?r.alerts.map(a=>'<li>'+(I18N[lang][a]||a)+'</li>').join(''):'<li>'+I18N[lang].none+'</li>'}
async function run(){const body={};FIELDS.forEach(f=>body[f[1]]=parseFloat($('in-'+f[1]).value)||0);
 const r=await fetch('/api/evaluate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 render(await r.json())}
$('go').onclick=run;
$('reset').onclick=()=>{FIELDS.forEach(f=>$('in-'+f[1]).value=f[3]);run()};
applyLang();run();
</script></body></html>`;
}
