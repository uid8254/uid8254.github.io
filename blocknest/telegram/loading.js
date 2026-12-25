/* Keep the splash until Flutter really renders its first frame. */
(function(root){
  "use strict";
  function init(w,d){
    const frame=d.getElementById("game"), shell=d.getElementById("game-shell"), cover=d.getElementById("loading"), status=d.getElementById("loading-status"), retry=d.getElementById("loading-retry");
    let ready=false, slowTimer, retryTimer;
    function clear(){w.clearTimeout(slowTimer);w.clearTimeout(retryTimer);}
    function showReady(){
      if(ready)return;
      ready=true;clear();cover.hidden=true;retry.hidden=true;
      shell.setAttribute("aria-busy","false");
      d.body.classList.remove("loading-game");
    }
    function showError(){
      if(ready)return;
      clear();status.textContent="Could not start the game. Please try again.";
      retry.hidden=false;
    }
    function start(){
      clear();ready=false;cover.hidden=false;retry.hidden=true;
      status.textContent="Loading your game…";
      shell.setAttribute("aria-busy","true");d.body.classList.add("loading-game");
      slowTimer=w.setTimeout(()=>{if(!ready)status.textContent="Still loading… First launch can take a moment.";},10000);
      retryTimer=w.setTimeout(()=>{if(!ready){status.textContent="Taking longer than expected. You can retry.";retry.hidden=false;}},30000);
    }
    function checkFrame(){
      try{
        const state=frame.contentWindow.blockNestStartup;
        if(state==="ready")showReady();
        if(state==="error")showError();
      }catch(_){}
    }
    w.addEventListener("message",function(e){
      if(e.origin!==w.location.origin || e.source!==frame.contentWindow || !e.data)return;
      if(e.data.type==="blocknest:flutter-ready")showReady();
      if(e.data.type==="blocknest:flutter-error")showError();
    });
    frame.addEventListener("load",checkFrame);
    retry.addEventListener("click",function(){start();frame.src=frame.getAttribute("src");});
    start();checkFrame();
  }
  if(typeof module!=="undefined"&&module.exports)module.exports={init};
  else if(root.document)init(root,root.document);
}(typeof window!=="undefined"?window:globalThis));
