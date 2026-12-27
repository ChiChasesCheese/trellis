(function(){var root=document.getElementById("pool"),L=root.querySelectorAll(".pl"),seq=[],done=false;
  var N=+(root.querySelector(".pl[data-n]")||{getAttribute:function(){return L.length}}).getAttribute("data-n")||L.length,decoy=N<L.length;
  @@TOOLS@@
  function draw(){for(var i=0;i<L.length;i++){var p=seq.indexOf(L[i].getAttribute("data-i"));
      L[i].querySelector(".n").textContent=p<0?"":(p+1);
      L[i].classList.toggle("sel",p>=0)}}
  function finish(){done=true;
    var ok=true,d=0;
    for(var i=0;i<L.length;i++){var k=L[i].getAttribute("data-i"),p=seq.indexOf(k),x=k.charAt(0)==="x";
      var good=x?p<0:p===+k;
      if(!x){d+=p<0?9:Math.abs(p-(+k))}else if(p>=0){d+=9}
      L[i].classList.add(good?"ok":"bad");
      if(!good){ok=false}
      free(L[i])}
    keep(seq.join(","));
    say(ok,ok?"":(d===2?"，一处相邻颠倒（Hard）":"，翻面看顺序"));
    flip(ok)}
  function tap(el){if(done){return}
    var k=el.getAttribute("data-i"),p=seq.indexOf(k);
    if(p<0){seq.push(k)}else{seq.splice(p)}
    if(!decoy&&seq.length===N-1){for(var i=0;i<L.length;i++){var x=L[i].getAttribute("data-i");
        if(seq.indexOf(x)<0){seq.push(x);
          break}}}
    draw();
    if(seq.length===N){finish()}}
  @@CLEAR@@
  @@IDK_JS@@
  window.qkTap=tap;
  arm(L,tap)})();
