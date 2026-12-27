// A QA note hosts a choice card only when its Question field holds the options: without them this script does nothing.
(function(){var root=document.getElementById("opts");
  if(!root){return}
  var c=root.getAttribute("data-c"),o=root.querySelectorAll(".opt"),done=false;
  document.getElementById("qkx").style.display="";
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
