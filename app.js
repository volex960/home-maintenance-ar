// سجل صيانة الأجهزة المنزلية — الحسابات (تشتغل على Node)
function dnum(s){var p=String(s||'').split('-');if(p.length!==3)return NaN;return Date.UTC(+p[0],+p[1]-1,+p[2])/86400000;}
function ymd(n){return new Date(n*86400000).toISOString().slice(0,10);}
function nextDue(item){
  var l=dnum(item.last),ev=Math.max(1,Math.floor(Number(item.every)||30));
  if(!isFinite(l))return '';
  return ymd(l+ev);
}
function status(item,today){
  var due=nextDue(item),t=isFinite(dnum(today))?dnum(today):dnum(ymd(Date.now()/86400000));
  if(!due)return {state:'unknown',label:'مفيش تاريخ',days:0,due:''};
  var d=dnum(due)-t;
  if(d<0)return {state:'overdue',label:'متأخر '+Math.abs(d)+' يوم',days:d,due:due};
  if(d===0)return {state:'due',label:'مستحق النهاردة',days:0,due:due};
  if(d<=14)return {state:'soon',label:'باقي '+d+' يوم',days:d,due:due};
  return {state:'ok',label:'باقي '+d+' يوم',days:d,due:due};
}
function sorted(items,today){
  return (items||[]).slice().sort(function(a,b){return status(a,today).days-status(b,today).days;});
}
function summary(items,today){
  var s={count:items.length,due:0,soon:0,spent:0};
  items.forEach(function(i){var st=status(i,today);if(st.days<=0)s.due++;else if(st.days<=14)s.soon++;s.spent+=Number(i.cost)||0;});
  s.spent=Math.round(s.spent*100)/100;
  return s;
}
function toCsv(items,today){
  var out=['الجهاز,آخر صيانة,كل كام يوم,الاستحقاق,الحالة,التكلفة'];
  sorted(items,today).forEach(function(i){
    var st=status(i,today);
    out.push([i.name,i.last,i.every,st.due,st.label,Number(i.cost)||0].join(','));
  });
  return out.join('\n');
}
if(typeof module!=='undefined')module.exports={dnum:dnum,ymd:ymd,nextDue:nextDue,status:status,sorted:sorted,summary:summary,toCsv:toCsv};
