(function(){var c="{{Correct}}",root=document.getElementById("opts"),o=root.querySelectorAll(".cl"),done=false;
  @@TOOLS@@
  function tap(el){if(done){return}
    done=true;
    var k=el.getAttribute("data-k");
    for(var i=0;i<o.length;i++){var x=o[i].getAttribute("data-k");
      if(x===c){o[i].classList.add("ok")}
      if(x===k){o[i].classList.add("sel")}
      free(o[i])}
    keep(k);
    say(k===c,k===c?"":"，错的是第 "+c+" 行");
    flip(k===c)}
  @@CLEAR@@
  @@IDK_JS@@
  window.qkTap=tap;
  arm(o,tap)})();
