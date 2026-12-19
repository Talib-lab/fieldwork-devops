const $=s=>document.querySelector(s);
const items=await fetch('/api/items').then(r=>r.json());
let cart={},key=crypto.randomUUID();
const money=n=>'₹'+n.toLocaleString('en-IN');
function draw(){
 let total=0;
 $('#bag').replaceChildren();
 for(const {id,name,price} of items){
  const n=cart[id];if(!n)continue;
  total+=price*n;
  const row=document.createElement('div');row.textContent=name+' × '+n+'  '+money(price*n);
  const minus=document.createElement('button');minus.textContent='−';minus.setAttribute('aria-label','Remove one '+name);
  minus.onclick=()=>{if(!--cart[id])delete cart[id];key=crypto.randomUUID();draw()};row.append(minus);$('#bag').append(row);
 }
 if(!total)$('#bag').textContent='Your bag is empty.';
 $('#total').textContent='Total  '+money(total);$('#checkout').disabled=!total;
}
for(const {id,name,price} of items){
 const card=document.createElement('article');
 card.innerHTML='<b>'+id+'</b><h2>'+name+'</h2>'+money(price)+' <button>Add +</button>';
 card.querySelector('button').onclick=()=>{if(cart[id]===10)return;cart[id]=(cart[id]||0)+1;key=crypto.randomUUID();$('output').textContent='';draw()};
 $('#grid').append(card);
}
$('#checkout').onclick=async()=>{
 const request={key,cart};$('main').inert=true;
 try{
  const res=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request)});
  if(!res.ok)throw Error();
  const data=await res.json();$('output').textContent='Demo order '+data.id.slice(0,8)+' confirmed · '+money(data.total);
  cart={};key=crypto.randomUUID();draw();
 }catch{$('output').textContent='Order not confirmed. Retry with the same bag.'}
 finally{$('main').inert=false;}
};
draw();
