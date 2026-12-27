(function(){var root=document.getElementById("opts");
  if(!root){return}
  var c=root.getAttribute("data-c");
  var o=root.querySelectorAll(".opt");
  @@SAVED@@
  for(var i=0;i<o.length;i++){var k=o[i].getAttribute("data-k");
    o[i].classList.add(k===c?"ok":"bad");
    if(k===m){o[i].classList.add("sel")}}
  var ok=m===c,miss="：你选了 "+m;
  @@SHOW@@
  })();
