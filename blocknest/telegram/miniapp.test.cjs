const test = require("node:test");
const assert = require("node:assert/strict");
const {validScore,bestScore,challengeScore,challengeLink,shareUrl,configureFullscreen,init}=require("./miniapp.js");
test("Only valid local integer scores are shared",()=>{
  assert.equal(bestScore({getItem:key=>{assert.equal(key,"flutter.best_score");return "2325"}}),2325);
  for(const x of [null,"-1","2.5","\"200\"","not json"]) assert.equal(bestScore({getItem:()=>x}),0);
  assert.equal(bestScore({getItem:()=>{throw Error("blocked storage")}}),0);
});
test("Challenge and Telegram links are safe and user-readable",()=>{
  assert.equal(challengeScore("r_2325"),2325);
  for(const x of ["r_-4","r_2.5","<script>","r_9999999999999999",null]) assert.equal(challengeScore(x),0);
  assert.equal(challengeLink("BlockNestTestBot",2325),"https://t.me/BlockNestTestBot?startapp=r_2325&mode=fullscreen");
  assert.equal(challengeLink("",2325),"https://uid8254.github.io/blocknest/telegram/?challenge=r_2325");
  assert.equal(challengeLink("bad/redirect",0),"https://uid8254.github.io/blocknest/telegram/");
  const url=new URL(shareUrl("BlockNestTestBot",2325));
  assert.equal(url.origin,"https://t.me");
  assert.equal(url.searchParams.get("text"),"My Block Nest best is 2325. Can you beat it?");
  assert.match(new URL(shareUrl("",0)).searchParams.get("text"),/Try Block Nest/);
});
test("Telegram shell initializes and opens share UI only after click",()=>{
  const calls=[]; const elements={};
  for(const id of ["challenge","best","share","game"]) elements[id]={addEventListener:(k,fn)=>{elements[id][k]=fn},hidden:true};
  const d={getElementById:id=>elements[id],addEventListener:()=>{}};
  const app={initData:"test",initDataUnsafe:{start_param:"r_500"},ready:()=>calls.push("ready"),expand:()=>calls.push("expand"),isVersionAtLeast:()=>true,disableVerticalSwipes:()=>calls.push("disableSwipe"),setHeaderColor:()=>{},setBackgroundColor:()=>{},openTelegramLink:url=>calls.push(url)};
  const w={Telegram:{WebApp:app},location:{search:""},localStorage:{getItem:()=>"2325"},addEventListener:()=>{}};
  init(w,d);assert.deepEqual(calls,["ready","expand","disableSwipe"]);
  assert.equal(elements.best.textContent,"Your best: 2,325");assert.equal(elements.challenge.hidden,false);
  assert.equal(elements.share.textContent,"Share record");
  elements.share.click();assert.match(calls[3],/^https:\/\/t.me\/share\/url\?/);
  assert.equal(new URL(calls[3]).searchParams.get("url"), "https://t.me/BlockNestGameBot?startapp=r_2325&mode=fullscreen");
});

test("Fullscreen is requested once on supported clients; exit stays respected",()=>{
  const calls=[], handlers={}, classes=new Set();
  const d={body:{classList:{toggle(k,on){if(on)classes.add(k);else classes.delete(k);}}}};
  const app={isVersionAtLeast:v=>v==="8.0",isFullscreen:false,requestFullscreen:()=>calls.push("request"),onEvent:(k,fn)=>handlers[k]=fn};
  configureFullscreen(app,d);
  assert.deepEqual(calls,["request"]);assert.equal(classes.has("tg-fullscreen"),false);
  app.isFullscreen=true;handlers.fullscreenChanged();assert.equal(classes.has("tg-fullscreen"),true);
  app.isFullscreen=false;handlers.fullscreenChanged();assert.equal(classes.has("tg-fullscreen"),false);
  assert.deepEqual(calls,["request"]);
  configureFullscreen({isVersionAtLeast:()=>false,requestFullscreen:()=>calls.push("bad")},d);
  assert.deepEqual(calls,["request"]);
});
test("A native fullscreen deep link is not requested again",()=>{
  const classes=new Set();
  const d={body:{classList:{toggle(k,on){if(on)classes.add(k);}}}};
  configureFullscreen({isVersionAtLeast:()=>true,isFullscreen:true,requestFullscreen:()=>assert.fail("duplicate request")},d);
  assert.ok(classes.has("tg-fullscreen"));
});

test("Fullscreen launch does not first expand the sheet",()=>{
  const calls=[], elements={};
  for(const id of ["challenge","best","share","game"]) elements[id]={addEventListener:()=>{},hidden:true};
  const d={getElementById:id=>elements[id],addEventListener:()=>{},body:{classList:{toggle(){}}}};
  const app={platform:"ios",initData:"",isFullscreen:false,ready:()=>calls.push("ready"),expand:()=>calls.push("expand"),requestFullscreen:()=>calls.push("fullscreen"),isVersionAtLeast:()=>true,onEvent:()=>{},setHeaderColor:()=>{},setBackgroundColor:()=>{}};
  init({Telegram:{WebApp:app},location:{search:""},localStorage:{getItem:()=>"0"},addEventListener:()=>{}},d);
  assert.deepEqual(calls,["ready","fullscreen"]);
});
