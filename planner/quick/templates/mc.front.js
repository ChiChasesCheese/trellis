(function(){var c="{{Correct}}",root=document.getElementById("opts"),o=root.querySelectorAll(".opt"),done=false;
  @@TOOLS@@
  function tap(el){if(done){return}
    done=true;
    var k=el.getAttribute("data-k");
    for(var i=0;i<o.length;i++){var x=o[i].getAttribute("data-k");
      o[i].classList.add(x===c?"ok":"bad");
      if(x===k){o[i].classList.add("sel")}
      free(o[i])}
    keep(k);
    say(k===c,k===c?"":"，正确是 "+c);
    flip(k===c)}
  @@CLEAR@@
  @@IDK_JS@@
  window.qkTap=tap;
  arm(o,tap)})();
