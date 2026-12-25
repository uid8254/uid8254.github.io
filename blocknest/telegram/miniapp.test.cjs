const test = require("node:test");
const assert = require("node:assert/strict");
const {validScore,bestScore,challengeScore,challengeLink,shareUrl,init}=require("./miniapp.js");
test("Only valid local integer scores are shared",()=>{
  assert.equal(bestScore({getItem:key=>{assert.equal(key,"flutter.best_score");return "2325"}}),2325);
  for(const x of [null,"-1","2.5","\"200\"","not json"]) assert.equal(bestScore({getItem:()=>x}),0);
  assert.equal(bestScore({getItem:()=>{throw Error("blocked storage")}}),0);
});
test("Challenge and Telegram links are safe and user-readable",()=>{
  assert.equal(challengeScore("r_2325"),2325);
  for(const x of ["r_-4","r_2.5","<script>","r_9999999999999999",null]) assert.equal(challengeScore(x),0);
  assert.equal(challengeLink("BlockNestTestBot",2325),"https://t.me/BlockNestTestBot?startapp=r_2325");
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
  assert.equal(new URL(calls[3]).searchParams.get("url"), "https://t.me/BlockNestGameBot?startapp=r_2325");
});
