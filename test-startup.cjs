const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map();let host;
class El {
 constructor(){this.style={};this.classList={toggle(){},remove(){}};this.events={};this.isConnected=false;}
 append(el){el.isConnected=true;if(el.id)elements.set(el.id,el);}
 attachShadow(){const children=new Map();return this.shadowRoot={innerHTML:'',querySelector(selector){if(!children.has(selector))children.set(selector,new El());return children.get(selector);}};}
 addEventListener(name,handler){this.events[name]=handler;}
 setAttribute(){}
}
const document={getElementById:id=>elements.get(id),createElement:()=>host=new El(),body:new El(),addEventListener(){},querySelectorAll:()=>[]};
const context={document,HTMLAudioElement:class{},URL,Blob,Int16Array,Int8Array,Float32Array,Math,Promise,setTimeout,setInterval(){}};
vm.createContext(context);vm.runInContext('let busy = true;',context);
const path=__dirname+'/envato-preview-downloader.user.js';const code=fs.readFileSync(path,'utf8');
vm.runInContext(code,context);assert.ok(elements.get('tm-envato-preview-downloader'));
assert.match(host.shadowRoot.innerHTML,/Convert to MP3/);assert.match(host.shadowRoot.innerHTML,/↓ Original/);
assert.match(host.shadowRoot.innerHTML,/aria-label="Open Envato Preview Deck on GitHub"/);
assert.match(host.shadowRoot.innerHTML,/https:\/\/github.com\/foxcornlab\/envato-preview-deck/);
const initial=host;vm.runInContext(code,context);assert.equal(host,initial);
assert.equal(context.lamejs,undefined);assert.ok(!code.includes('// @require'));
console.log('PASS: full bundled script creates panel with both buttons; pre-existing busy declaration does not collide; repeat injection is safe; no encoder/CDN global required at startup.');
