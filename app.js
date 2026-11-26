const initialDirections = [
  { id: crypto.randomUUID(), name: 'Япония', check: 300000, variable: 270000, sales: 17, ltv: 1, crTrafficLead: 24, crLeadQualified: 65, crQualifiedSale: 45 },
  { id: crypto.randomUUID(), name: 'Китай', check: 200000, variable: 150000, sales: 4, ltv: 1, crTrafficLead: 24, crLeadQualified: 65, crQualifiedSale: 45 },
  { id: crypto.randomUUID(), name: 'Южная Корея', check: 250000, variable: 195000, sales: 8, ltv: 1, crTrafficLead: 24, crLeadQualified: 65, crQualifiedSale: 45 },
  { id: crypto.randomUUID(), name: 'Мальдивы', check: 400000, variable: 340000, sales: 5, ltv: 1, crTrafficLead: 24, crLeadQualified: 65, crQualifiedSale: 45 },
  { id: crypto.randomUUID(), name: 'Индонезия', check: 150000, variable: 120000, sales: 4, ltv: 1, crTrafficLead: 24, crLeadQualified: 65, crQualifiedSale: 45 }
];
function loadSavedState(){
  try { const saved=JSON.parse(localStorage.getItem('marketing-unit-economics-v1')||'null'); if(saved && Array.isArray(saved.directions) && saved.directions.length) return saved; } catch(e) {}
  return null;
}
const savedState=loadSavedState();
const currentPeriod = `${new Date().getFullYear()}-${String(new Date().getMonth()+1).padStart(2,'0')}`;
let directions = savedState ? savedState.directions : structuredClone(initialDirections);
const $ = (s) => document.querySelector(s);
const money = (v, digits=0) => Number.isFinite(v) ? new Intl.NumberFormat('ru-RU',{maximumFractionDigits:digits,minimumFractionDigits:digits}).format(v)+' ₽' : '–';
const num = (v,d=1) => Number.isFinite(v) ? new Intl.NumberFormat('ru-RU',{maximumFractionDigits:d}).format(v) : '–';
const safe = (v) => Number.isFinite(v) ? v : 0;
const MONTHS_RU = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
function getReportPeriod(){ const value=$('#reportPeriod')?.value || '2026-11'; const [year,month]=value.split('-').map(Number); return `${MONTHS_RU[(month||1)-1]} ${year||2026}`; }
const esc = (s) => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function calculate(){
  const fixed= Math.max(0,Number($('#fixedCosts').value)||0), target=Math.max(0,Number($('#targetProfit').value)||0);
  const rows=directions.map(d=>{const mp=d.check-d.variable, margin=d.check?mp/d.check*100:0, total=mp*d.sales, ltvTotal=total*d.ltv;return {...d,mp,margin,total,ltvTotal};});
  const totalMP=rows.reduce((s,d)=>s+d.total,0), totalLTV=rows.reduce((s,d)=>s+d.ltvTotal,0);
  const businessShare=totalLTV?(fixed+target)/totalLTV*100:0, marketingShare=100-businessShare, marketingBudget=totalLTV-fixed-target;
  rows.forEach(d=>{d.share=totalLTV?d.ltvTotal/totalLTV*100:0;d.budget=marketingBudget*d.share/100;d.directionMarketingShare=d.ltvTotal?d.budget/d.ltvTotal*100:0;});
  return {rows,fixed,target,totalMP,totalLTV,businessShare,marketingShare,marketingBudget};
}
function metric(label,value,foot,highlight=false){return `<div class="metric-card ${highlight?'highlight':''}"><div class="metric-label">${label}</div><div class="metric-value">${value}</div><div class="metric-foot">${foot||''}</div></div>`;}
function renderUnit(){
 const c=calculate();
 $('#summaryCards').innerHTML=[metric('Общая МП с LTV',money(c.totalLTV),'Портфельная маржинальная прибыль'),metric('Постоянные расходы',money(c.fixed),'Учитываются до маркетинга'),metric('Целевая чистая прибыль',money(c.target),'Резерв собственника'),metric('Чистый бюджет на маркетинг',money(c.marketingBudget),'После расходов и целевой прибыли',true)].join('');
 $('#directionCount').textContent=`${directions.length} направлений`;
 $('#directionsTable tbody').innerHTML=c.rows.map(d=>`<tr data-id="${d.id}"><td><input class="name-input" data-field="name" value="${esc(d.name)}" aria-label="Название направления"></td><td><input data-field="check" type="number" min="0" step="1000" value="${d.check}"></td><td><input data-field="variable" type="number" min="0" step="1000" value="${d.variable}"></td><td class="calc ${d.mp>=0?'positive':''}">${money(d.mp)}</td><td class="calc">${num(d.margin)}%</td><td><input data-field="sales" type="number" min="0" step="1" value="${d.sales}"></td><td><input data-field="ltv" type="number" min="0" step="0.1" value="${d.ltv}"></td><td class="calc">${money(d.total)}</td><td class="calc">${money(d.ltvTotal)}</td><td class="calc">${num(d.share)}%</td><td class="calc">${money(d.budget)}</td><td><button class="remove-row" data-remove="${d.id}" title="Удалить направление">×</button></td></tr>`).join('');
 const deficit=c.marketingBudget<0;
 $('#economicsResults').innerHTML=`<div class="result-line"><span>Общая маржинальная прибыль с учётом LTV</span><strong>${money(c.totalLTV)}</strong></div><div class="result-line"><span>Постоянные расходы</span><strong>− ${money(c.fixed)}</strong></div><div class="result-line"><span>Целевая чистая прибыль</span><strong>− ${money(c.target)}</strong></div><div class="result-line total"><span>Доля бизнеса</span><strong>${num(c.businessShare)}%</strong></div><div class="result-line"><span>Доля маркетинга</span><strong>${num(c.marketingShare)}%</strong></div><div class="result-line ${deficit?'negative':'net'}"><span>${deficit?'Дефицит после обязательств':'Чистый бюджет на маркетинг'}</span><strong>${money(c.marketingBudget)}</strong></div>`;
}
function rateData(d,c){
 const mpDeal=(d.check-d.variable)*d.ltv, cpqlMax=mpDeal*d.crQualifiedSale/100, cplMax=cpqlMax*d.crLeadQualified/100, cpcMax=cplMax*d.crTrafficLead/100;
 const directionMP=mpDeal*d.sales, share=directionMP?d.budget/directionMP*100:0;
 const noBusinessCosts=(c.fixed===0&&c.target===0), tCPQL=noBusinessCosts?null:cpqlMax*share/100, tCPL=noBusinessCosts?null:cplMax*share/100, tCPC=noBusinessCosts?null:cpcMax*share/100;
 const ql=d.crQualifiedSale?d.sales/(d.crQualifiedSale/100):0, leads=d.crLeadQualified?ql/(d.crLeadQualified/100):0, clicks=d.crTrafficLead?leads/(d.crTrafficLead/100):0;
 const checkBudget=tCPQL===null?d.budget:ql*tCPQL;
 return {mpDeal,cpqlMax,cplMax,cpcMax,directionMP,share,tCPQL,tCPL,tCPC,ql,leads,clicks,checkBudget,convergence:checkBudget-d.budget};
}
function renderRates(){
 const c=calculate();
 $('#ratesSummary').innerHTML=[metric('Направлений в расчёте',String(directions.length),'Автоматически синхронизировано'),metric('Общий бюджет маркетинга',money(c.marketingBudget),'После постоянных расходов и прибыли'),metric('Постоянные расходы',money(c.fixed),'Учтены в целевых ставках'),metric('Целевая чистая прибыль',money(c.target),'Учтена в доле бизнеса')].join('');
 $('#ratesContainer').innerHTML=directions.map(d=>{const r=rateData({...d,...c.rows.find(x=>x.id===d.id)},c);const input=(field,label)=>`<label class="rate-input"><span>${label}</span><input type="number" min="0" max="100" step="0.1" data-id="${d.id}" data-rate="${field}" value="${d[field]}"></label>`;const val=x=>x===null?'—':money(x,2);
 return `<article class="rate-card"><div class="rate-head"><h3>${esc(d.name)}</h3><span>Бюджет: ${money(c.rows.find(x=>x.id===d.id).budget)}</span></div><div class="rate-body"><div class="rate-subtitle">КОНВЕРСИИ ВОРОНКИ</div><div class="rate-grid">${input('crTrafficLead','Трафик → лид, %')}${input('crLeadQualified','Лид → КЛ, %')}${input('crQualifiedSale','КЛ → продажа, %')}</div><div class="rate-subtitle">ПОТОЛОК ПО МАРЖИНАЛЬНОЙ ПРИБЫЛИ</div><div class="rate-results"><div class="rate-result"><span>CPQL max</span><b>${money(r.cpqlMax,2)}</b></div><div class="rate-result"><span>CPL max</span><b>${money(r.cplMax,2)}</b></div><div class="rate-result"><span>CPC max</span><b>${money(r.cpcMax,2)}</b></div><div class="rate-result"><span>МП со сделки с LTV</span><b>${money(r.mpDeal,2)}</b></div></div><div class="rate-divider"></div><div class="rate-subtitle">ЦЕЛЕВЫЕ СТАВКИ С УЧЁТОМ ДОЛИ БИЗНЕСА</div><div class="rate-results"><div class="rate-result main"><span>tCPQL</span><b>${val(r.tCPQL)}</b></div><div class="rate-result main"><span>tCPL</span><b>${val(r.tCPL)}</b></div><div class="rate-result main"><span>tCPC</span><b>${val(r.tCPC)}</b></div><div class="rate-result"><span>Доля маркетинга направления</span><b>${num(r.share)}%</b></div></div><div class="rate-divider"></div><div class="rate-subtitle">ПЛАНОВАЯ ПОТРЕБНОСТЬ И ПРОВЕРКА</div><div class="rate-check"><span>Квалифицированные лиды</span><b>${num(r.ql,1)}</b></div><div class="rate-check"><span>Лиды</span><b>${num(r.leads,1)}</b></div><div class="rate-check"><span>Клики</span><b>${num(r.clicks,1)}</b></div><div class="rate-check"><span>Бюджет по проверке</span><b>${money(r.checkBudget,2)}</b></div><div class="rate-check"><span>Сходимость (должна быть около 0)</span><b>${money(r.convergence,2)}</b></div></div></article>`;}).join('');
}
function render(){
  renderUnit();renderRates();
  try { localStorage.setItem('marketing-unit-economics-v1',JSON.stringify({directions,fixedCosts:Number($('#fixedCosts').value)||0,targetProfit:Number($('#targetProfit').value)||0,reportPeriod:$('#reportPeriod').value})); } catch(e) {}
}
function updateDirection(id,field,value){const d=directions.find(x=>x.id===id);if(!d)return;d[field]=field==='name'?value:(Number(value)||0);render();}
$('#directionsTable').addEventListener('change',e=>{const input=e.target.closest('[data-field]');if(!input)return;const tr=input.closest('tr');updateDirection(tr.dataset.id,input.dataset.field,input.value);});
$('#directionsTable').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input'))e.target.blur();});
$('#directionsTable').addEventListener('click',e=>{const b=e.target.closest('[data-remove]');if(!b)return;if(directions.length===1){toast('Нужно оставить хотя бы одно направление');return;}directions=directions.filter(d=>d.id!==b.dataset.remove);render();});
$('#ratesContainer').addEventListener('change',e=>{const input=e.target.closest('[data-rate]');if(!input)return;const d=directions.find(x=>x.id===input.dataset.id);if(!d)return;d[input.dataset.rate]=Math.min(100,Math.max(0,Number(input.value)||0));renderRates();});
$('#addDirectionBtn').addEventListener('click',()=>{directions.push({id:crypto.randomUUID(),name:'Новое направление',check:0,variable:0,sales:0,ltv:1,crTrafficLead:24,crLeadQualified:65,crQualifiedSale:45});render();const last=$('#directionsTable tbody tr:last-child input');last?.focus();last?.select();});
if(savedState){$('#fixedCosts').value=savedState.fixedCosts ?? 300000;$('#targetProfit').value=savedState.targetProfit ?? 250000;$('#reportPeriod').value=savedState.reportPeriod || currentPeriod;} else { $('#reportPeriod').value=currentPeriod; }
$('#reportPeriod').addEventListener('input',()=>{ $('#footerPeriod').textContent=getReportPeriod(); render(); });
$('#footerPeriod').textContent=getReportPeriod();
$('#fixedCosts').addEventListener('input',render);$('#targetProfit').addEventListener('input',render);
document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===btn));$('#unitPanel').classList.toggle('active',btn.dataset.tab==='unit');$('#ratesPanel').classList.toggle('active',btn.dataset.tab==='rates');}));
$('#resetBtn').addEventListener('click',()=>{directions=structuredClone(initialDirections).map(d=>({...d,id:crypto.randomUUID()}));$('#fixedCosts').value=300000;$('#targetProfit').value=250000;$('#reportPeriod').value=currentPeriod;$('#footerPeriod').textContent=getReportPeriod();render();toast('Демо-данные восстановлены');});
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2300);}
function pdf(){
 if(!window.pdfMake){toast('Для PDF нужен доступ к библиотеке pdfmake. Проверьте интернет-соединение.');return;}
 const c=calculate();
 const navy='#303672', muted='#777b91', gold='#b2906a';
 const head=(title,sub)=>({stack:[{text:title,style:'title'},{text:sub,style:'subtitle'}],margin:[0,0,0,12]});
 const table=(headers,body,widths)=>({table:{headerRows:1,widths,body:[headers.map(x=>({text:x,style:'th'})),...body.map(row=>row.map(x=>({text:String(x),style:'td'})))]},layout:{hLineColor:'#e6e8f0',vLineColor:'#e6e8f0',fillColor:(i)=>i===0?'#303672':(i%2===0?'#f7f8fb':null)},margin:[0,0,0,12]});
 const content=[
  {text:'MARKETING ANALYTICS  /  ПЛАНОВАЯ МОДЕЛЬ',style:'eyebrow'},
  {columns:[{width:'*',text:'Алексей Булатов  ·  Автор и разработчик модели',style:'authorLine'},{width:'auto',text:getReportPeriod(),style:'periodLine'}],margin:[0,0,0,8]},
  head('Планирование маркетингового бюджета','Экономика направлений, постоянные расходы, целевая прибыль и рекламные показатели'),
  {columns:[
   {width:'25%',stack:[{text:'ОБЩАЯ МП С LTV',style:'metricLabel'},{text:money(c.totalLTV),style:'metricValue'}]},
   {width:'25%',stack:[{text:'ПОСТОЯННЫЕ РАСХОДЫ',style:'metricLabel'},{text:money(c.fixed),style:'metricValue'}]},
   {width:'25%',stack:[{text:'ЦЕЛЕВАЯ ЧИСТАЯ ПРИБЫЛЬ',style:'metricLabel'},{text:money(c.target),style:'metricValue'}]},
   {width:'25%',stack:[{text:'ЧИСТЫЙ БЮДЖЕТ НА МАРКЕТИНГ',style:'metricLabel'},{text:money(c.marketingBudget),style:'metricValueGreen'}]}
  ],columnGap:10,margin:[0,0,0,16]},
  {text:'1. Маржинальная прибыль и распределение бюджета',style:'h2'},
  table(['Направление','Средний чек','Переменные','МП / сделка','Маржа','Продажи','LTV','Общая МП','МП с LTV','Доля','Бюджет'],c.rows.map(d=>[d.name,money(d.check),money(d.variable),money(d.mp),num(d.margin)+'%',num(d.sales),num(d.ltv),money(d.total),money(d.ltvTotal),num(d.share)+'%',money(d.budget)]),[55,48,48,48,34,32,25,48,48,30,48]),
  {text:'2. Маржа бизнеса и чистый бюджет',style:'h2'},
  table(['Показатель','Значение','Пояснение'],[
   ['Общая маржинальная прибыль с LTV',money(c.totalLTV),'Сумма по всем направлениям'],
   ['Постоянные расходы',money(c.fixed),'Покрываются до формирования бюджета маркетинга'],
   ['Целевая чистая прибыль',money(c.target),'Резервируемая прибыль'],
   ['Доля бизнеса',num(c.businessShare)+'%','Постоянные расходы + целевая прибыль / общая МП с LTV'],
   ['Доля маркетинга',num(c.marketingShare)+'%','Остаток маржинальной прибыли'],
   ['Чистый бюджет на маркетинг',money(c.marketingBudget),'Общая МП с LTV минус постоянные расходы и целевая прибыль']
  ],[75,42,'*']),
  {text:'3. Целевые ставки по направлениям',style:'h2',pageBreak:'before'},
  {text:'Потолки рассчитываются по маржинальной прибыли с учётом конверсий. Целевые ставки учитывают долю маркетинга после покрытия постоянных расходов и целевой прибыли.',style:'smallNote',margin:[0,0,0,9]},
  table(['Направление','CPQL max','CPL max','CPC max','tCPQL','tCPL','tCPC','Конверсии Т→Л / Л→КЛ / КЛ→П'],c.rows.map(d=>{const r=rateData(d,c);return [d.name,money(r.cpqlMax,0),money(r.cplMax,0),money(r.cpcMax,0),r.tCPQL===null?'—':money(r.tCPQL,0),r.tCPL===null?'—':money(r.tCPL,0),r.tCPC===null?'—':money(r.tCPC,0),`${num(d.crTrafficLead)} / ${num(d.crLeadQualified)} / ${num(d.crQualifiedSale)}%`];}),[48,45,45,45,45,45,45,'*']),
  {text:'4. Плановая потребность и проверка бюджета',style:'h2'},
  table(['Направление','Нужно КЛ','Нужно лидов','Нужно кликов','Бюджет направления','Бюджет по проверке','Сходимость'],c.rows.map(d=>{const r=rateData(d,c);return [d.name,num(r.ql,1),num(r.leads,1),num(r.clicks,1),money(d.budget),money(r.checkBudget),money(r.convergence)];}),[45,38,38,38,55,55,48]),
   ];
 const docDefinition={pageSize:'A4',pageOrientation:'landscape',pageMargins:[28,30,28,32],content,defaultStyle:{font:'Roboto',fontSize:8,color:'#34384e'},styles:{eyebrow:{fontSize:7,bold:true,color:gold,characterSpacing:1.3,margin:[0,0,0,7]},authorLine:{fontSize:8,bold:true,color:navy},periodLine:{fontSize:8,bold:true,color:muted},title:{fontSize:21,bold:true,color:navy,margin:[0,0,0,4]},subtitle:{fontSize:9,color:muted},h2:{fontSize:11,bold:true,color:navy,margin:[0,7,0,7]},th:{fontSize:6.5,bold:true,color:'#ffffff',fillColor:navy,margin:[2,3,2,3]},td:{fontSize:6.5,color:'#34384e',margin:[2,3,2,3]},metricLabel:{fontSize:6.5,bold:true,color:muted,margin:[0,0,4,0]},metricValue:{fontSize:12,bold:true,color:navy},metricValueGreen:{fontSize:12,bold:true,color:'#16845c'},smallNote:{fontSize:7,color:muted,italics:true}},footer:(current,total)=>({columns:[{text:`Алексей Булатов  ·  Marketing Analytics  ·  ${getReportPeriod()}`,fontSize:7,color:'#999eae'},{text:`${current} / ${total}`,alignment:'right',fontSize:7,color:'#999eae'}],margin:[28,10,28,0]})};
 window.pdfMake.createPdf(docDefinition).download(`marketing-analytics-${$('#reportPeriod').value || 'report'}.pdf`);toast('PDF сформирован');
}
$('#pdfBtn').addEventListener('click',pdf);
render();
