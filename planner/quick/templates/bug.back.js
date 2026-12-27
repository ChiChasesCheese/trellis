(function(){var c="{{Correct}}";
  var o=document.querySelectorAll("#opts .cl");
  @@SAVED@@
  for(var i=0;i<o.length;i++){var k=o[i].getAttribute("data-k");
    if(k===c){o[i].classList.add("ok")}
    if(k===m){o[i].classList.add("sel")}}
  var ok=m===c,miss="：你点了第 "+m+" 行";
  @@SHOW@@
  })();
