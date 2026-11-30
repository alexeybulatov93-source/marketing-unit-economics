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
  const romi=marketingBudget>0?((totalLTV-marketingBudget)/marketingBudget)*100:null;
  rows.forEach(d=>{d.share=totalLTV?d.ltvTotal/totalLTV*100:0;d.budget=marketingBudget*d.share/100;d.directionMarketingShare=d.ltvTotal?d.budget/d.ltvTotal*100:0;});
  return {rows,fixed,target,totalMP,totalLTV,businessShare,marketingShare,marketingBudget,romi};
}
function metric(label,value,foot,highlight=false){return `<div class="metric-card ${highlight?'highlight':''}"><div class="metric-label">${label}</div><div class="metric-value">${value}</div><div class="metric-foot">${foot||''}</div></div>`;}
function renderUnit(){
 const c=calculate();
 $('#summaryCards').innerHTML=[metric('Общая МП с LTV',money(c.totalLTV),'Портфельная маржинальная прибыль'),metric('Постоянные расходы',money(c.fixed),'Учитываются до маркетинга'),metric('Целевая чистая прибыль',money(c.target),'Резерв собственника'),metric('Чистый бюджет на маркетинг',money(c.marketingBudget),'После расходов и целевой прибыли',true)].join('');
 $('#directionCount').textContent=`${directions.length} направлений`;
 $('#directionsTable tbody').innerHTML=c.rows.map(d=>`<tr data-id="${d.id}"><td><input class="name-input" data-field="name" value="${esc(d.name)}" aria-label="Название направления"></td><td><input data-field="check" type="number" min="0" step="1000" value="${d.check}"></td><td><input data-field="variable" type="number" min="0" step="1000" value="${d.variable}"></td><td class="calc ${d.mp>=0?'positive':''}">${money(d.mp)}</td><td class="calc">${num(d.margin)}%</td><td><input data-field="sales" type="number" min="0" step="1" value="${d.sales}"></td><td><input data-field="ltv" type="number" min="0" step="0.1" value="${d.ltv}"></td><td class="calc">${money(d.total)}</td><td class="calc">${money(d.ltvTotal)}</td><td class="calc">${num(d.share)}%</td><td class="calc">${money(d.budget)}</td><td><button class="remove-row" data-remove="${d.id}" title="Удалить направление">×</button></td></tr>`).join('');
 const deficit=c.marketingBudget<0;
 $('#economicsResults').innerHTML=`<div class="result-line"><span>Общая маржинальная прибыль с учётом LTV</span><strong>${money(c.totalLTV)}</strong></div><div class="result-line"><span>Постоянные расходы</span><strong>− ${money(c.fixed)}</strong></div><div class="result-line"><span>Целевая чистая прибыль</span><strong>− ${money(c.target)}</strong></div><div class="result-line total"><span>Доля бизнеса</span><strong>${num(c.businessShare)}%</strong></div><div class="result-line"><span>Доля маркетинга</span><strong>${num(c.marketingShare)}%</strong></div><div class="result-line ${deficit?'negative':'net'}"><span>${deficit?'Дефицит после обязательств':'Чистый бюджет на маркетинг'}</span><strong>${money(c.marketingBudget)}</strong></div><div class="result-line"><span>ROMI по маржинальной прибыли</span><strong>${c.romi===null?'—':num(c.romi,1)+'%'}</strong></div>`;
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
document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===btn));document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p.id===btn.dataset.tab+'Panel'));$('#pdfBtn').textContent='Скачать PDF';}));
$('#resetBtn').addEventListener('click',()=>{directions=structuredClone(initialDirections).map(d=>({...d,id:crypto.randomUUID()}));$('#fixedCosts').value=300000;$('#targetProfit').value=250000;$('#reportPeriod').value=currentPeriod;$('#footerPeriod').textContent=getReportPeriod();salesRows.splice(0,salesRows.length,...structuredClone(defaultExtraArrays.salesRows));eventCosts.splice(0,eventCosts.length,...structuredClone(defaultExtraArrays.eventCosts));eventPackages.splice(0,eventPackages.length,...structuredClone(defaultExtraArrays.eventPackages));b2bCosts.splice(0,b2bCosts.length,...structuredClone(defaultExtraArrays.b2bCosts));persistExtraArrays();render();calculateSales();calculateEvent();calculateB2B();toast('Демо-данные восстановлены');});
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2300);}
function pdfUnit(){
 if(!window.pdfMake){toast('Для PDF нужен доступ к библиотеке pdfmake. Проверьте интернет-соединение.');return;}
 const c=calculate();
 const navy='#303672', muted='#777b91', gold='#b2906a';
 const head=(title,sub)=>({stack:[{text:title,style:'title'},{text:sub,style:'subtitle'}],margin:[0,0,0,12]});
 const table=(headers,body,widths)=>({table:{headerRows:1,widths,body:[headers.map(x=>({text:x,style:'th'})),...body.map(row=>row.map(x=>({text:String(x),style:'td'})))]},layout:{hLineColor:'#e6e8f0',vLineColor:'#e6e8f0',fillColor:(i)=>i===0?'#303672':(i%2===0?'#f7f8fb':null)},margin:[0,0,0,12]});
 const content=[
  {text:'MARKETING ANALYTICS  /  ПЛАНОВАЯ МОДЕЛЬ',style:'eyebrow'},
  {text:getReportPeriod(),style:'periodLine',alignment:'right',margin:[0,0,0,8]},
  head('Маркетинговая аналитика','Экономика направлений, постоянные расходы, целевая прибыль и рекламные показатели'),
  {columns:[
   {width:'25%',stack:[{text:'ОБЩАЯ МП С LTV',style:'metricLabel'},{text:money(c.totalLTV),style:'metricValue'}]},
   {width:'25%',stack:[{text:'ПОСТОЯННЫЕ РАСХОДЫ',style:'metricLabel'},{text:money(c.fixed),style:'metricValue'}]},
   {width:'25%',stack:[{text:'ЦЕЛЕВАЯ ЧИСТАЯ ПРИБЫЛЬ',style:'metricLabel'},{text:money(c.target),style:'metricValue'}]},
   {width:'25%',stack:[{text:'ЧИСТЫЙ БЮДЖЕТ НА МАРКЕТИНГ',style:'metricLabel'},{text:money(c.marketingBudget),style:'metricValueGreen'}]}
  ],columnGap:10,margin:[0,0,0,16]},
  {text:'1. Маржинальная прибыль и распределение бюджета',style:'h2'},
  table(['Направление','Средний чек','Переменные','МП / сделка','Маржа','Продажи','LTV','Общая МП','МП с LTV','Доля','Бюджет'],c.rows.map(d=>[d.name,money(d.check),money(d.variable),money(d.mp),num(d.margin)+'%',num(d.sales),num(d.ltv),money(d.total),money(d.ltvTotal),num(d.share)+'%',money(d.budget)]),[55,48,48,48,34,32,25,48,48,30,48]),
  {text:'2. Финансовая структура бюджета',style:'h2'},
  table(['Показатель','Значение'],[
   ['Общая маржинальная прибыль с LTV',money(c.totalLTV)],
   ['Постоянные расходы',money(c.fixed)],
   ['Целевая чистая прибыль',money(c.target)],
   ['Доля бизнеса',num(c.businessShare)+'%'],
   ['Доля маркетинга',num(c.marketingShare)+'%'],
   ['Чистый бюджет на маркетинг',money(c.marketingBudget)],
   ['ROMI по маржинальной прибыли',c.romi===null?'—':num(c.romi,1)+'%']
  ],[100,'*']),
  {text:'3. Целевые ставки по направлениям',style:'h2',pageBreak:'before'},
  {text:'Потолки рассчитываются по маржинальной прибыли с учётом конверсий. Целевые ставки учитывают долю маркетинга после покрытия постоянных расходов и целевой прибыли.',style:'smallNote',margin:[0,0,0,9]},
  table(['Направление','CPQL max','CPL max','CPC max','tCPQL','tCPL','tCPC','Конверсии: трафик-лид / лид-КЛ / КЛ-продажа'],c.rows.map(d=>{const r=rateData(d,c);return [d.name,money(r.cpqlMax,0),money(r.cplMax,0),money(r.cpcMax,0),r.tCPQL===null?'—':money(r.tCPQL,0),r.tCPL===null?'—':money(r.tCPL,0),r.tCPC===null?'—':money(r.tCPC,0),`${num(d.crTrafficLead)}% / ${num(d.crLeadQualified)}% / ${num(d.crQualifiedSale)}%`];}),[48,45,45,45,45,45,45,'*']),
  {text:'4. Плановая потребность и проверка бюджета',style:'h2'},
  table(['Направление','Нужно КЛ','Нужно лидов','Нужно кликов','Бюджет направления','Бюджет по проверке','Сходимость'],c.rows.map(d=>{const r=rateData(d,c);return [d.name,num(r.ql,1),num(r.leads,1),num(r.clicks,1),money(d.budget),money(r.checkBudget),money(r.convergence)];}),[45,38,38,38,55,55,48]),
   ];
 const docDefinition={pageSize:'A4',pageOrientation:'landscape',pageMargins:[28,30,28,32],content,defaultStyle:{font:'Roboto',fontSize:8,color:'#34384e'},styles:{eyebrow:{fontSize:7,bold:true,color:gold,characterSpacing:1.3,margin:[0,0,0,7]},authorLine:{fontSize:8,bold:true,color:navy},periodLine:{fontSize:8,bold:true,color:muted},title:{fontSize:21,bold:true,color:navy,margin:[0,0,0,4]},subtitle:{fontSize:9,color:muted},h2:{fontSize:11,bold:true,color:navy,margin:[0,7,0,7]},th:{fontSize:6.5,bold:true,color:'#ffffff',fillColor:navy,margin:[2,3,2,3]},td:{fontSize:6.5,color:'#34384e',margin:[2,3,2,3]},metricLabel:{fontSize:6.5,bold:true,color:muted,margin:[0,0,4,0]},metricValue:{fontSize:12,bold:true,color:navy},metricValueGreen:{fontSize:12,bold:true,color:'#16845c'},smallNote:{fontSize:7,color:muted,italics:true}},footer:(current,total)=>({columns:[{text:`MARKETING ANALYTICS  ·  АЛЕКСЕЙ БУЛАТОВ  ·  ${getReportPeriod()}`,fontSize:7,color:'#999eae'},{text:`${current} / ${total}`,alignment:'right',fontSize:7,color:'#999eae'}],margin:[28,10,28,0]})};
 window.pdfMake.createPdf(docDefinition).download(`marketing-analytics-${$('#reportPeriod').value || 'report'}.pdf`);toast('PDF сформирован');
}

// Дополнительные калькуляторы. Формулы перенесены из исходного Excel без изменения логики.
const salesRows = [
 {name:'Япония',check:300000,variable:270000},
 {name:'Китай',check:200000,variable:150000},
 {name:'Южная Корея',check:250000,variable:210000},
 {name:'Индонезия',check:400000,variable:340000}
];
const eventCosts = [{name:'Аренда площадки',value:1200000},{name:'Кейтеринг',value:1250000},{name:'Спикеры',value:220000}];
const eventPackages = [
 {name:'Платинум',price:600000,qty:1,cost:100000},
 {name:'Голд',price:400000,qty:5,cost:50000},
 {name:'Сильвер',price:152000,qty:5,cost:0},
 {name:'Платное участие',price:15000,qty:55,cost:0}
];
const b2bCosts = [{name:'Аренда площадки',value:200000},{name:'Кейтеринг (еда/напитки)',value:50000},{name:'Полиграфия / мерч / каталоги',value:45000}];
const defaultExtraArrays={salesRows:structuredClone(salesRows),eventCosts:structuredClone(eventCosts),eventPackages:structuredClone(eventPackages),b2bCosts:structuredClone(b2bCosts)};
const extraDefaults={salesFixed:55000,salesTarget:900000,eventTarget:900000,eventMarketing:300000,b2bInvited:60,b2bAttend:50,b2bContract:30,b2bActive:50,b2bCheck:300000,b2bVariable:270000,b2bTours:4};
try{const saved=JSON.parse(localStorage.getItem('marketing-analytics-extra-arrays-v1')||'null');if(saved){if(Array.isArray(saved.salesRows)&&saved.salesRows.length)salesRows.splice(0,salesRows.length,...saved.salesRows);if(Array.isArray(saved.eventCosts)&&saved.eventCosts.length)eventCosts.splice(0,eventCosts.length,...saved.eventCosts);if(Array.isArray(saved.eventPackages)&&saved.eventPackages.length)eventPackages.splice(0,eventPackages.length,...saved.eventPackages);if(Array.isArray(saved.b2bCosts)&&saved.b2bCosts.length)b2bCosts.splice(0,b2bCosts.length,...saved.b2bCosts);}}catch(e){}
function setDefaultInputs(){
 let savedB2B={};
 try { savedB2B=JSON.parse(localStorage.getItem('marketing-analytics-b2b-v1')||'{}')||{}; } catch(e) {}
 Object.entries(extraDefaults).forEach(([id,v])=>{const el=$('#'+id);if(el && !el.dataset.ready){el.value=Object.prototype.hasOwnProperty.call(savedB2B,id)?savedB2B[id]:v;el.dataset.ready='1';}});
}
function renderSimpleCostTable(id,items,prefix){
 $(id+' tbody').innerHTML=items.map((x,i)=>`<tr><td><input class="name-input" data-${prefix}-name="${i}" value="${esc(x.name)}"></td><td><input type="number" min="0" step="1000" data-${prefix}-value="${i}" value="${x.value}"></td><td><button class="remove-row" data-array-remove="${prefix}" data-index="${i}" title="Удалить строку">×</button></td></tr>`).join('');
}
function calculateSales(){
 const fixed=Math.max(0,Number($('#salesFixed').value)||0), target=Math.max(0,Number($('#salesTarget').value)||0);
 const rows=salesRows.map(x=>({...x,mp:x.check-x.variable}));
 const avg=rows.length?rows.reduce((s,x)=>s+x.mp,0)/rows.length:0;
 const count=avg>0?Math.ceil((fixed+target)/avg):0, mp=count*avg, profit=mp-fixed;
 $('#salesSummary').innerHTML=[metric('Необходимо продаж',num(count,0)+' шт.','Для достижения целевой прибыли',true),metric('Средняя МП со сделки',money(avg),'Простое среднее по направлениям'),metric('Маржинальная прибыль при плане',money(mp),'Количество продаж × средняя МП'),metric('Прибыль после постоянных расходов',money(profit),'Сравнение с целевым значением')].join('');
 $('#salesResults').innerHTML=`<div class="result-line"><span>Необходимо продаж, шт.</span><strong>${num(count,0)}</strong></div><div class="result-line"><span>Маржинальная прибыль при плане</span><strong>${money(mp)}</strong></div><div class="result-line"><span>Прибыль после постоянных расходов</span><strong>${money(profit)}</strong></div><div class="result-line total ${avg<=0?'negative':profit>=target?'net':'negative'}"><span>Проверка целевой прибыли</span><strong>${avg<=0?'ПРОВЕРЬТЕ МАРЖУ':profit>=target?'ЦЕЛЬ ДОСТИГНУТА':'ЦЕЛЬ НЕ ДОСТИГНУТА'}</strong></div>`;
 $('#salesTable tbody').innerHTML=rows.map((x,i)=>`<tr><td><input class="name-input" data-sales-name="${i}" value="${esc(x.name)}"></td><td><input type="number" min="0" step="1000" data-sales-check="${i}" value="${x.check}"></td><td><input type="number" min="0" step="1000" data-sales-variable="${i}" value="${x.variable}"></td><td class="calc positive">${money(x.mp)}</td><td><button class="remove-row" data-array-remove="sales" data-index="${i}" title="Удалить направление">×</button></td></tr>`).join('');
 $('#salesAverage').textContent='Средняя МП: '+money(avg);
 return {fixed,target,rows,avg,count,mp,profit};
}
function calculateEvent(){
 const direct=eventCosts.reduce((s,x)=>s+x.value,0);
 const revenue=eventPackages.reduce((s,x)=>s+x.price*x.qty,0);
 const variable=eventPackages.reduce((s,x)=>s+x.cost*x.qty,0);
 const target=Math.max(0,Number($('#eventTarget').value)||0), marketing=Math.max(0,Number($('#eventMarketing').value)||0);
 const limit=revenue-variable-direct-target, profit=revenue-variable-direct-marketing;
 const totalCosts=direct+variable+marketing;
 const ros=revenue>0?profit/revenue*100:0;
 const roi=totalCosts>0?profit/totalCosts*100:0;
 $('#eventSummary').innerHTML=[metric('Прогнозная выручка',money(revenue),'По плану продаж пакетов'),metric('Остаток на маркетинг',money(limit),'Лимит после целевой прибыли',true),metric('Прибыль с фактическим маркетингом',money(profit),'После прямых и переменных расходов'),`<div class="metric-card"><div class="metric-label">ROS / ROI мероприятия</div><div class="metric-value">${num(ros)}% / ${num(roi)}%</div><div class="metric-foot">Рентабельность продаж / затрат</div></div>`].join('');
 renderSimpleCostTable('#eventCostsTable',eventCosts,'ecost');
 $('#eventPackagesTable tbody').innerHTML=eventPackages.map((x,i)=>{const margin=x.price?(x.price-x.cost)/x.price*100:0;return `<tr><td><input class="name-input" data-ep-name="${i}" value="${esc(x.name)}"></td><td><input type="number" min="0" step="1000" data-ep-price="${i}" value="${x.price}"></td><td><input type="number" min="0" step="1" data-ep-qty="${i}" value="${x.qty}"></td><td class="calc">${money(x.price*x.qty)}</td><td><input type="number" min="0" step="1000" data-ep-cost="${i}" value="${x.cost}"></td><td class="calc">${num(margin)}%</td><td><button class="remove-row" data-array-remove="ep" data-index="${i}" title="Удалить пакет">×</button></td></tr>`;}).join('');
 $('#eventResults').innerHTML=`<div class="result-line"><span>Прогнозная выручка</span><strong>${money(revenue)}</strong></div><div class="result-line"><span>Постоянные (прямые) расходы</span><strong>− ${money(direct)}</strong></div><div class="result-line"><span>Переменные расходы</span><strong>− ${money(variable)}</strong></div><div class="result-line total ${limit<0?'negative':'net'}"><span>Остаток на маркетинг (лимит)</span><strong>${money(limit)}</strong></div><div class="result-line"><span>Фактический бюджет на маркетинг</span><strong>− ${money(marketing)}</strong></div><div class="result-line total ${profit<0?'negative':'net'}"><span>Прибыль от мероприятия с учётом маркетинга</span><strong>${money(profit)}</strong></div><div class="result-line"><span>ROS мероприятия (прибыль / выручка)</span><strong>${num(ros)}%</strong></div><div class="result-line"><span>ROI мероприятия (прибыль / все расходы)</span><strong>${num(roi)}%</strong></div>`;
 return {direct,revenue,variable,target,marketing,limit,profit,ros,roi,totalCosts};
}
function calculateB2B(){
 const direct=b2bCosts.reduce((s,x)=>s+x.value,0), invited=Math.max(0,Number($('#b2bInvited').value)||0);
 const attend=Number($('#b2bAttend').value)||0, contract=Number($('#b2bContract').value)||0, active=Number($('#b2bActive').value)||0;
 const came=invited*attend/100, contracts=came*contract/100, agents=contracts*active/100;
 const check=Math.max(0,Number($('#b2bCheck').value)||0), variable=Math.max(0,Number($('#b2bVariable').value)||0), tours=Math.max(0,Number($('#b2bTours').value)||0);
 const mp=check-variable, agentMP=mp*tours, totalMP=agents*agentMP, profit=totalMP-direct, romi=direct?profit/direct*100:0, cac=agents?direct/agents:0;
 $('#b2bSummary').innerHTML=[metric('Активные агенты',num(agents,1),'Прогноз по воронке',true),metric('Общая МП за год',money(totalMP),'От всех активных агентов'),metric('Прибыль от мероприятия',money(profit),'Годовая МП минус затраты'),metric('ROMI мероприятия',num(romi)+'%','Прибыль / затраты')].join('');
 renderSimpleCostTable('#b2bCostsTable',b2bCosts,'bcost');
 $('#b2bFunnel').innerHTML=`<div class="result-line"><span>Приглашённые агенты</span><strong>${num(invited,0)}</strong></div><div class="result-line"><span>Пришедшие участники</span><strong>${num(came,1)}</strong></div><div class="result-line"><span>Заключённые договоры</span><strong>${num(contracts,1)}</strong></div><div class="result-line total"><span>Активные агенты</span><strong>${num(agents,1)}</strong></div>`;
 $('#b2bResults').innerHTML=`<div class="result-line"><span>Средний чек тура</span><strong>${money(check)}</strong></div><div class="result-line"><span>Переменные расходы / себестоимость</span><strong>− ${money(variable)}</strong></div><div class="result-line"><span>МП с одного тура</span><strong>${money(mp)}</strong></div><div class="result-line"><span>Туров в год на одного активного агента</span><strong>${num(tours,1)}</strong></div><div class="result-line"><span>МП с одного активного агента за год</span><strong>${money(agentMP)}</strong></div><div class="result-line"><span>Общая МП от всех активных агентов за год</span><strong>${money(totalMP)}</strong></div><div class="result-line"><span>Затраты на мероприятие</span><strong>− ${money(direct)}</strong></div><div class="result-line total ${profit<0?'negative':'net'}"><span>Прибыль от мероприятия</span><strong>${money(profit)}</strong></div><div class="result-line"><span>ROMI мероприятия</span><strong>${num(romi)}%</strong></div><div class="result-line"><span>CAC активного агента</span><strong>${money(cac)}</strong></div><div class="result-line total ${profit>0?'net':'negative'}"><span>Статус мероприятия</span><strong>${profit>0?'ОКУПАЕТСЯ':'УБЫТОЧНО'}</strong></div>`;
 return {direct,invited,attend,contract,active,came,contracts,agents,check,variable,tours,mp,agentMP,totalMP,profit,romi,cac};
}
function renderExtras(){
 setDefaultInputs();
 const s=calculateSales(),e=calculateEvent(),b=calculateB2B();
}
$('#salesPanel').addEventListener('change',e=>{if(e.target.matches('input')){const i=Number(e.target.dataset.salesName??e.target.dataset.salesCheck??e.target.dataset.salesVariable);if(Number.isInteger(i)&&salesRows[i]){if(e.target.dataset.salesName!==undefined)salesRows[i].name=e.target.value;if(e.target.dataset.salesCheck!==undefined)salesRows[i].check=Number(e.target.value)||0;if(e.target.dataset.salesVariable!==undefined)salesRows[i].variable=Number(e.target.value)||0;}persistExtraArrays();calculateSales();}});
$('#salesFixed').addEventListener('input',calculateSales);$('#salesTarget').addEventListener('input',calculateSales);
function updateArrayFromInput(e,items,prefix,fields){
 const el=e.target;for(const [key,field] of Object.entries(fields)){const attr=`data-${prefix}-${key}`;if(el.hasAttribute(attr)){const i=Number(el.getAttribute(attr));if(items[i])items[i][field]=key==='name'?el.value:(Number(el.value)||0);return true;}}return false;
}
$('#eventPanel').addEventListener('change',e=>{if(updateArrayFromInput(e,eventCosts,'ecost',{name:'name',value:'value'})||updateArrayFromInput(e,eventPackages,'ep',{name:'name',price:'price',qty:'qty',cost:'cost'}))persistExtraArrays();calculateEvent();});
$('#eventTarget').addEventListener('input',calculateEvent);$('#eventMarketing').addEventListener('input',calculateEvent);
$('#b2bPanel').addEventListener('change',e=>{if(updateArrayFromInput(e,b2bCosts,'bcost',{name:'name',value:'value'}))persistExtraArrays();calculateB2B();});
function persistExtraArrays(){try{localStorage.setItem('marketing-analytics-extra-arrays-v1',JSON.stringify({salesRows,eventCosts,eventPackages,b2bCosts}));}catch(e){}}
function addArrayRow(arr,row,renderFn){arr.push(row);persistExtraArrays();renderFn();}
$('#addSalesRow').addEventListener('click',()=>addArrayRow(salesRows,{name:'Новое направление',check:0,variable:0},calculateSales));
$('#addEventCost').addEventListener('click',()=>addArrayRow(eventCosts,{name:'Новая статья расходов',value:0},calculateEvent));
$('#addEventPackage').addEventListener('click',()=>addArrayRow(eventPackages,{name:'Новый пакет',price:0,qty:0,cost:0},calculateEvent));
$('#addB2BCost').addEventListener('click',()=>addArrayRow(b2bCosts,{name:'Новая статья расходов',value:0},calculateB2B));
function removeDynamicRow(prefix,index){const map={sales:[salesRows,calculateSales],ecost:[eventCosts,calculateEvent],bcost:[b2bCosts,calculateB2B],ep:[eventPackages,calculateEvent]};const item=map[prefix];if(!item)return;if(item[0].length<=1){toast('Нужно оставить хотя бы одну строку');return;}item[0].splice(index,1);persistExtraArrays();item[1]();}
document.addEventListener('click',e=>{const b=e.target.closest('[data-array-remove]');if(b)removeDynamicRow(b.dataset.arrayRemove,Number(b.dataset.index));});
['b2bInvited','b2bAttend','b2bContract','b2bActive','b2bCheck','b2bVariable','b2bTours'].forEach(id=>$('#'+id).addEventListener('input',()=>{
  try { const state=Object.fromEntries(['b2bInvited','b2bAttend','b2bContract','b2bActive','b2bCheck','b2bVariable','b2bTours'].map(key=>[key,Number($('#'+key).value)||0])); localStorage.setItem('marketing-analytics-b2b-v1',JSON.stringify(state)); } catch(e) {}
  calculateB2B();
}));
function printReportFallback(title,subtitle,rows){
 const body=rows.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('');
 const frame=document.createElement('iframe');
 frame.setAttribute('title',`Отчёт: ${title}`);
 frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;background:#fff;z-index:999999;';
 const html=`<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
 @page{size:A4;margin:18mm}*{box-sizing:border-box}body{font:12px Arial,sans-serif;color:#34384e;margin:0}
 .brand{font-size:9px;font-weight:bold;letter-spacing:1.5px;color:#b2906a;margin-bottom:12px}
 .period{text-align:right;color:#777b91;font-size:10px;margin-bottom:14px}
 h1{font-size:24px;color:#303672;margin:0 0 7px}p{font-size:12px;color:#777b91;margin:0 0 22px}
 table{width:100%;border-collapse:collapse}td{padding:9px 10px;border-bottom:1px solid #e6e8f0;vertical-align:top}
 td:first-child{width:44%;color:#666d82}td:last-child{font-weight:bold;text-align:right}
 footer{position:fixed;bottom:0;left:0;right:0;border-top:1px solid #e6e8f0;padding-top:8px;color:#999eae;font-size:9px}
 </style></head><body><div class="brand">MARKETING ANALYTICS</div><div class="period">${esc(getReportPeriod())}</div><h1>${esc(title)}</h1><p>${esc(subtitle)}</p><table>${body}</table><footer>MARKETING ANALYTICS · АЛЕКСЕЙ БУЛАТОВ · ${esc(getReportPeriod())}</footer></body></html>`;
 frame.srcdoc=html;
 document.body.appendChild(frame);
 const runPrint=()=>{
   try{
     frame.contentWindow.focus();
     frame.contentWindow.onafterprint=()=>frame.remove();
     frame.contentWindow.print();
     toast('Отчёт подготовлен. В окне печати выберите «Сохранить как PDF».');
   }catch(err){console.error('Print fallback error:',err);frame.remove();toast('Не удалось открыть печать отчёта. Разрешите печать для сайта и повторите попытку.');}
 };
 frame.addEventListener('load',runPrint,{once:true});
}
function reportBase(title,subtitle,rows){
 const p=getReportPeriod();
 const fallback=()=>printReportFallback(title,subtitle,rows);
 if(!window.pdfMake || typeof window.pdfMake.createPdf!=='function'){
   fallback();
   return;
 }
 const body=rows.map(r=>[{text:r[0],style:'td'},{text:String(r[1]),style:'td'}]);
 const doc={pageSize:'A4',pageMargins:[36,40,36,42],content:[{text:'MARKETING ANALYTICS',style:'eyebrow'},{text:p,alignment:'right',style:'period'},{text:title,style:'title'},{text:subtitle,style:'sub'},{table:{headerRows:0,widths:['*','auto'],body},layout:{hLineColor:'#e6e8f0',vLineColor:'#e6e8f0',paddingLeft:8,paddingRight:8,paddingTop:7,paddingBottom:7}}],defaultStyle:{font:'Roboto',fontSize:10,color:'#34384e'},styles:{eyebrow:{fontSize:8,bold:true,color:'#b2906a',characterSpacing:1.2},period:{fontSize:9,color:'#777b91',margin:[0,0,0,12]},title:{fontSize:22,bold:true,color:'#303672',margin:[0,0,0,6]},sub:{fontSize:10,color:'#777b91',margin:[0,0,0,20]},td:{fontSize:9,margin:[3,4,3,4]}},footer:(cur,total)=>({columns:[{text:`MARKETING ANALYTICS · АЛЕКСЕЙ БУЛАТОВ · ${p}`,fontSize:7,color:'#999eae'},{text:`${cur} / ${total}`,alignment:'right',fontSize:7,color:'#999eae'}],margin:[36,12,36,0]})};
 const filename=`marketing-analytics-${title.toLowerCase().replace(/[^a-zа-я0-9]+/gi,'-')}-${$('#reportPeriod').value||'report'}.pdf`;
 try{
   const pdfDoc=window.pdfMake.createPdf(doc);
   if(typeof pdfDoc.getBlob==='function'){
     pdfDoc.getBlob(blob=>{
       if(!blob || !blob.size){fallback();return;}
       const url=URL.createObjectURL(blob),a=document.createElement('a');
       a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
       setTimeout(()=>URL.revokeObjectURL(url),30000);
       toast('PDF сформирован и загружен.');
     });
   }else if(typeof pdfDoc.download==='function'){
     pdfDoc.download(filename,()=>toast('PDF сформирован и загружен.'));
   }else fallback();
 }catch(err){console.error('PDFMake generation error, using print fallback:',err);fallback();}
}
function pdfExtra(tab){
 if(tab==='sales'){const x=calculateSales();reportBase('План продаж для достижения целевой прибыли','Расчёт необходимого количества продаж по средней маржинальной прибыли',[
 ['Отчётный период',getReportPeriod()],['Постоянные расходы',money(x.fixed)],['Целевая прибыль',money(x.target)],['Средняя МП со сделки',money(x.avg)],...x.rows.map(r=>[r.name,`Чек ${money(r.check)} · Переменные ${money(r.variable)} · МП ${money(r.mp)}`]),['Необходимо продаж, шт.',num(x.count,0)],['Маржинальная прибыль при плане',money(x.mp)],['Прибыль после постоянных расходов',money(x.profit)],['Проверка целевой прибыли',x.avg<=0?'ПРОВЕРЬТЕ МАРЖУ':x.profit>=x.target?'ЦЕЛЬ ДОСТИГНУТА':'ЦЕЛЬ НЕ ДОСТИГНУТА']]);}
 if(tab==='event'){const x=calculateEvent();reportBase('Рентабельность собственного мероприятия','Выручка, прямые и переменные расходы, бюджет на маркетинг и прибыль',[
 ['Отчётный период',getReportPeriod()],...eventCosts.map(r=>[r.name,money(r.value)]),...eventPackages.map(r=>[r.name,`${num(r.qty,0)} шт. × ${money(r.price)} · выручка ${money(r.price*r.qty)} · переменные ${money(r.cost*r.qty)}`]),['Прогнозная выручка',money(x.revenue)],['Постоянные прямые расходы',money(x.direct)],['Переменные расходы',money(x.variable)],['Целевая прибыль',money(x.target)],['Остаток на маркетинг (лимит)',money(x.limit)],['Фактический бюджет на маркетинг',money(x.marketing)],['Прибыль с учётом маркетинга',money(x.profit)],['ROS (прибыль / выручка)',num(x.ros)+'%'],['ROI (прибыль / все расходы)',num(x.roi)+'%']]);}
 if(tab==='b2b'){const x=calculateB2B();reportBase('Окупаемость B2B-мероприятия','Прогноз привлечения активных агентов и годовой маржинальной прибыли',[
 ['Отчётный период',getReportPeriod()],...b2bCosts.map(r=>[r.name,money(r.value)]),['Приглашённые агенты',num(x.invited,0)],['Пришедшие участники',num(x.came,1)],['Заключённые договоры',num(x.contracts,1)],['Активные агенты',num(x.agents,1)],['Конверсии',`${num(x.attend)}% / ${num(x.contract)}% / ${num(x.active)}%`],['Средний чек тура',money(x.check)],['Переменные расходы',money(x.variable)],['МП с одного тура',money(x.mp)],['Туров в год на агента',num(x.tours,1)],['Общая МП за год',money(x.totalMP)],['Затраты на мероприятие',money(x.direct)],['Прибыль от мероприятия',money(x.profit)],['ROMI мероприятия',num(x.romi)+'%'],['CAC активного агента',money(x.cac)],['Статус',x.profit>0?'ОКУПАЕТСЯ':'УБЫТОЧНО']]);}
}
function pdf(){
 const active=document.querySelector('.tab.active')?.dataset.tab||'unit';
 try{if(active==='unit'||active==='rates'){if(!window.pdfMake){toast('Для этого отчёта требуется подключение к библиотеке PDF.');return;}pdfUnit();}else pdfExtra(active);}catch(err){console.error('PDF generation error:',err);toast('Не удалось сформировать PDF. Попробуйте ещё раз.');}
}

$('#pdfBtn').addEventListener('click',pdf);
render();
renderExtras();
