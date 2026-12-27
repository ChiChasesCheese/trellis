(function(){var c="{{Correct}}";
  var o=document.querySelectorAll("#opts .opt");
  @@SAVED@@
  for(var i=0;i<o.length;i++){var k=o[i].getAttribute("data-k");
    o[i].classList.add(c.indexOf(k)>=0?"ok":"bad");
    if(m&&m.indexOf(k)>=0){o[i].classList.add("sel")}}
  var ok=m===c,miss="：你选了 "+(m||"（无）");
  @@SHOW@@
  })();
