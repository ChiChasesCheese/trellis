(function(){var c="{{Correct}}";
  var o=document.querySelectorAll("#opts .opt");
  @@SAVED@@
  for(var i=0;i<o.length;i++){var k=o[i].getAttribute("data-k");
    o[i].classList.add(k===c?"ok":"bad");
    if(k===m){o[i].classList.add("sel")}}
  var ok=m===c,miss="：你选了 "+m;
  @@SHOW@@
  })();
