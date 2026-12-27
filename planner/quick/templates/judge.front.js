(function(){var c="{{Correct}}",root=document.getElementById("opts"),R=root.querySelectorAll(".jr"),B=root.querySelectorAll(".jb"),pick={},done=false;
  @@TOOLS@@
  function tap(el){if(done){return}
    var r=el.parentNode,i=r.getAttribute("data-i");
    pick[i]=el.getAttribute("data-v");
    var bs=r.querySelectorAll(".jb");
    for(var j=0;j<bs.length;j++){bs[j].classList.toggle("sel",bs[j]===el)}
    var n=0;
    for(var k in pick){n++}
    if(n===R.length){finish()}}
  function finish(){done=true;
    var s="",good=0;
    for(var i=0;i<R.length;i++){var v=pick[i],ok=v===c.charAt(i);
      s+=v;
      if(ok){good++}
      R[i].classList.add(ok?"ok":"bad")}
    for(var j=0;j<B.length;j++){free(B[j])}
    keep(s);
    say(good===R.length,good===R.length?"":"：对了 "+good+"/"+R.length);
    flip(good===R.length)}
  @@CLEAR@@
  @@IDK_JS@@
  window.qkTap=tap;
  arm(B,tap)})();
