// The back reads the pick from sessionStorage, or from the global for clients that keep one page per card pair, and gives up the tap rights.
window._qkT=(window._qkT||0)+1;
var m=null;
try{m=sessionStorage.getItem("qk")}catch(e){}
if(m===null&&typeof window._qk==="string"){m=window._qk}
var t=document.querySelectorAll(".tappable");
for(var i=0;i<t.length;i++){t[i].classList.remove("tappable");
  t[i].onclick=null;
  t[i].removeAttribute("onclick")}
