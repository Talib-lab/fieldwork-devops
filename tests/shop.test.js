import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {createShop} from '../backend/server.js';
const app=createShop();
await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
after(()=>app.close());
const url='http://127.0.0.1:'+app.address().port;
const post=(cart,key='local-key')=>fetch(url+'/api/orders',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({cart,key,total:1})});
test('catalog',async()=>assert.equal((await (await fetch(url+'/api/items')).json()).length,4));
test('server totals and retries',async()=>{
 const a=await post({'01':2,'02':1});assert.equal(a.status,201);
 const receipt=await a.json();assert.equal(receipt.total,1300);
 const b=await post({'02':1,'01':2});assert.equal(b.status,200);assert.deepEqual(await b.json(),receipt);
 assert.equal((await post({'02':2})).status,409);
});
for(const cart of [{},{'01':-1},{'01':0},{'01':11},{'01':1.5},{'01':'2'},{unknown:2},null])
 test('reject '+JSON.stringify(cart),async()=>assert.equal((await post(cart)).status,400));
test('concurrent replay',async()=>assert.deepEqual((await Promise.all([1,2].map(()=>post({'04':1},'duplicate')))).map(r=>r.status).sort(),[200,201]));
test('health and metrics',async()=>{assert.equal((await fetch(url+'/health')).status,200);assert.equal((await (await fetch(url+'/metrics')).json()).orders,2)});
