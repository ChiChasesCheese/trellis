// A tap on 不会 ends the card as a miss: the back reads "?" and says Again.
function idk(){if(done){return}
  done=true;
  var t=document.querySelectorAll(".tappable");
  for(var i=0;i<t.length;i++){free(t[i])}
  keep("?");
  say(false," · 不会，看答案");
  flip(false)}
window.qkIdk=idk;
