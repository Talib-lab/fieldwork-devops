import http from 'node:http';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const items = [['01','Canvas tote',490],['02','Field journal',320],['03','Steel flask',790],['04','Desk lamp',1290]].map(([id,name,price])=>({id,name,price}));
export function createShop(){
 const orders = new Map();
 let count=0, errors=0;
 return http.createServer(async(req,res)=>{
  count++;
  function send(status,data,type='application/json'){
   if(status>=400)errors++;
   res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; frame-ancestors 'none'"});
   res.end(type==='application/json'?JSON.stringify(data):data);
  }
  const url=req.url;
  if(req.method==='GET'){
   if(url==='/health')return send(200,{status:'ok'});
   if(url==='/metrics')return send(200,{requests:count,errors,orders:orders.size});
   if(url==='/api/items')return send(200,items);
   const page=new Map([['/',['index.html','text/html; charset=utf-8']],['/app.js',['app.js','text/javascript']],['/style.css',['style.css','text/css']] ]).get(url);
   if(page)return send(200,readFileSync(new URL('../frontend/'+page[0],import.meta.url)),page[1]);
   return send(404,{error:'Missing route'});
  }
  if(req.method!=='POST'||url!=='/api/orders')return send(405,{error:'Unsupported method'});
  if(req.headers['content-type']!=='application/json')return send(415,{error:'Expected JSON'});
  try{
   let raw='';req.setEncoding('utf8');
   for await (const chunk of req){raw+=chunk;if(raw.length>4096)return send(413,{error:'Too large'});}
   const {cart,key}=JSON.parse(raw);
   if(typeof key!=='string'||!/^[a-zA-Z0-9-]{8,64}$/.test(key)||!cart||Array.isArray(cart)||typeof cart!=='object'||!Object.keys(cart).length)throw Error();
   let total=0;
   for(const [id,n] of Object.entries(cart)){
    const item=items.find(p=>p.id===id);
    if(!item||!Number.isInteger(n)||n<1||n>10)throw Error();
    total+=item.price*n;
   }
   const signature=JSON.stringify(Object.entries(cart).sort());
   const old=orders.get(key);
   if(old)return old.signature===signature?send(200,old.receipt):send(409,{error:'Key already used'});
   const receipt={id:randomUUID(),total};
   orders.set(key,{signature,receipt});return send(201,receipt);
  }catch{return send(400,{error:'Invalid order'});}
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 createShop().listen(4173,process.env.LAB_HOST||'127.0.0.1',()=>console.log('Open http://127.0.0.1:4173'));
