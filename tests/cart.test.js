import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createShop} from '../backend/server.js';
class Element {
 children=[];
 append(x){this.children.push(x)}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this[k]=v}
 querySelector(){return this.button??=new Element()}
}
test('add, remove and checkout against live HTTP API with simulated DOM',async t=>{
 const api=createShop();
 await new Promise(resolve=>api.listen(0,'127.0.0.1',resolve));
 const original=global.fetch;
 t.after(()=>{api.close();global.fetch=original;delete global.document});
 global.fetch=(path,opts)=>original('http://127.0.0.1:'+api.address().port+path,opts);
 const root=new Element();
 const nodes={};
 const $=s=>nodes[s]??=new Element();
 global.document={createElement:()=>new Element(),querySelector:$};
 await import('../frontend/app.js');
 assert.equal($('#checkout').disabled,true);
 const card=$('#grid').children[0];
 card.button.onclick();card.button.onclick();
 assert.match($('#total').textContent,/980/);
 $('#bag').children[0].children[0].onclick();
 assert.match($('#total').textContent,/490/);
 await $('#checkout').onclick();
 assert.match($('output').textContent,/confirmed.*490/);
 assert.equal($('#checkout').disabled,true);
});
