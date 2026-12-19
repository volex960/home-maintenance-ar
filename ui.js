(function(){
  var K='vz_home_maint_v1',items=[];
  function $(i){return document.getElementById(i);}
  try{items=JSON.parse(localStorage.getItem(K)||'[]');}catch(e){items=[];}
  function save(){localStorage.setItem(K,JSON.stringify(items));}
  function today(){var d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10);}
  function fmt(n){return (Math.round(n*100)/100).toLocaleString('ar-EG');}
  function render(){
    var t=today(),tb=$('rows');tb.innerHTML='';
    sorted(items,t).forEach(function(it){
      var st=status(it,t),tr=document.createElement('tr');
      tr.innerHTML='<td></td><td></td><td></td><td><span class="tag"></span></td><td><button class="mini">تم</button><button class="mini del">حذف</button></td>';
      tr.children[0].textContent=it.name;
      tr.children[1].textContent=it.last;
      tr.children[2].textContent=st.due||'—';
      var tag=tr.querySelector('.tag');
      tag.textContent=st.label;
      tag.style.cssText='border-radius:6px;padding:1px 7px;font-size:.75rem;'+
        (st.state==='overdue'||st.state==='due'?'background:#fbe9e7;color:#a32a1c':
         st.state==='soon'?'background:#fff5e0;color:#8a6410':'background:#e8f6ec;color:#1c6b32');
      tr.querySelector('button.mini').onclick=function(){it.last=t;save();render();};
      tr.querySelector('button.del').onclick=function(){items=items.filter(function(x){return x.id!==it.id;});save();render();};
      tb.appendChild(tr);
    });
    $('empty').hidden=items.length>0;
    var s=summary(items,t);
    $('s1').textContent=s.count.toLocaleString('ar-EG');
    $('s2').textContent=s.due.toLocaleString('ar-EG');
    $('s3').textContent=s.soon.toLocaleString('ar-EG');
    $('s4').textContent=fmt(s.spent)+' ج.م';
  }
  $('add').onclick=function(){
    var n=$('name').value.trim(),l=$('last').value,ev=Number($('every').value)||90,c=Number($('cost').value)||0;
    var msg=$('msg');
    if(!n||!l){msg.hidden=false;msg.textContent='اكتب اسم الجهاز وتاريخ آخر صيانة.';return;}
    msg.hidden=true;
    items.push({id:'h'+Date.now(),name:n,last:l,every:ev,cost:c});
    $('name').value='';$('cost').value='';save();render();
  };
  $('csv').onclick=function(){
    var blob=new Blob(['\ufeff'+toCsv(items,today())],{type:'text/csv;charset=utf-8'});
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='home-maintenance.csv';a.click();
  };
  document.querySelectorAll('[data-p]').forEach(function(a){
    a.onclick=function(e){e.preventDefault();$('name').value=a.getAttribute('data-p');$('every').value=a.getAttribute('data-e');};
  });
  (function init(){
    $('last').value=today();
    render();
  })();
})();
