const test=require("node:test");
const assert=require("node:assert/strict");
const {init}=require("./loading.js");
function setup(state="loading"){
  const els={};
  for(const id of ["game","game-shell","loading","loading-status","loading-retry"])els[id]={hidden:false,addEventListener(k,fn){this[k]=fn;},setAttribute(k,v){this[k]=v;}};
  els.game.contentWindow={blockNestStartup:state};els.game.getAttribute=()=>"/frame";
  const classes=new Set(), handlers={},timers=new Map();let seq=0;
  const w={location:{origin:"https://example.com"},setTimeout(fn){timers.set(++seq,fn);return seq},clearTimeout(id){timers.delete(id)},addEventListener(k,fn){handlers[k]=fn}};
  const d={getElementById:id=>els[id],body:{classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)}}};
  init(w,d);return{els,handlers,timers,classes};
}
test("Loader remains for an ordinary iframe load and rejects unrelated messages",()=>{
  const {els,handlers}=setup();
  els.game.load();assert.equal(els.loading.hidden,false);
  handlers.message({origin:"https://elsewhere.com",source:els.game.contentWindow,data:{type:"blocknest:flutter-ready"}});
  handlers.message({origin:"https://example.com",source:{},data:{type:"blocknest:flutter-ready"}});
  assert.equal(els.loading.hidden,false);
  handlers.message({origin:"https://example.com",source:els.game.contentWindow,data:{type:"blocknest:flutter-ready"}});
  assert.equal(els.loading.hidden,true);assert.equal(els["game-shell"]["aria-busy"],"false");
});
test("Cached first frame and error paths are handled",()=>{
  assert.equal(setup("ready").els.loading.hidden,true);
  const {els,handlers}=setup();
  handlers.message({origin:"https://example.com",source:els.game.contentWindow,data:{type:"blocknest:flutter-error"}});
  assert.equal(els["loading-retry"].hidden,false);assert.match(els["loading-status"].textContent,/Could not start/);
  els["loading-retry"].click();assert.equal(els["loading-retry"].hidden,true);assert.equal(els.game.src,"/frame");
});
test("Long waits provide an honest retry, never a fabricated percentage",()=>{
 const {els,timers}=setup();for(const fn of timers.values())fn();assert.equal(els.loading.hidden,false);assert.equal(els["loading-retry"].hidden,false);
});
