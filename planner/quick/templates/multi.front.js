(function(){var c="{{Correct}}",root=document.getElementById("opts"),o=root.querySelectorAll(".opt"),pick={},done=false;
  @@TOOLS@@
  function tap(el){if(done){return}
    var k=el.getAttribute("data-k");
    if(pick[k]){delete pick[k];
      el.classList.remove("sel")}else{pick[k]=1;
      el.classList.add("sel")}}
  function go(){if(done){return}
    done=true;
    var s="";
    for(var i=0;i<o.length;i++){var x=o[i].getAttribute("data-k");
      o[i].classList.add(c.indexOf(x)>=0?"ok":"bad");
      if(pick[x]){s+=x}
      free(o[i])}
    var b=document.getElementById("go");
    b.style.display="none";
    keep(s);
    say(s===c,s===c?"":"，正确是 "+c);
    flip(s===c)}
  @@CLEAR@@
  @@IDK_JS@@
  window.qkTap=tap;
  window.qkGo=go;
  arm(o,tap)})();
