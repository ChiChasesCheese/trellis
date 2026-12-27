// What every tapped front needs: keep(v) stores the pick for the back, free(el) takes the options' tap rights away a moment later
// (a client that reads the class after the tap's own handler ran must still see the tap as taken), arm() gives them,
// say() writes the mark, flip() turns the card where the client lets a script do that.
function keep(v){window._qk=v;
  try{sessionStorage.setItem("qk",v)}catch(e){}}
function free(el){setTimeout(function(){el.classList.remove("tappable");
    el.onclick=null;
    el.removeAttribute("onclick")},300)}
function arm(list,fn){for(var i=0;i<list.length;i++){list[i].classList.add("tappable");
    list[i].onclick=function(){fn(this)}}}
function say(ok,t){var e=document.getElementById("fb");
  e.textContent=(ok?"✓ 答对":"✗ 答错")+(t||"");
  e.className="mine "+(ok?"good":"miss")}
function flip(ok){var t=window._qkT;
  setTimeout(function(){if(window._qkT!==t||document.getElementById("answer")||!document.body.contains(root)){return}
    try{if(typeof pycmd!=="undefined"){pycmd("ans");
        return}}catch(e){}
    try{if(typeof showAnswer==="function"){showAnswer();
        return}}catch(e){}
    try{if(window.anki&&window.sendMessage2){window.sendMessage2("ankitap","midCenter")}}catch(e){}},ok?
  @@RIGHT@@
  :
  @@WRONG@@
  )}
