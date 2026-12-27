(function(){var root=document.getElementById("mcols"),L=root.querySelectorAll("#ml .mit"),R=root.querySelectorAll("#mr .mit");
  var pair={},act=null,done=false;
  @@TOOLS@@
  function at(list,i){for(var j=0;j<list.length;j++){if(list[j].getAttribute("data-i")===i){return list[j]}}}
  function count(){var n=0;
    for(var l in pair){n++}
    return n}
  function next(){act=null;
    for(var j=0;j<L.length;j++){var i=L[j].getAttribute("data-i");
      if(!(i in pair)){act=i;
        return}}}
  function mark(el,cls,t){el.className="mit tappable"+cls;
    el.querySelector(".badge").textContent=t}
  function draw(){var j;
    for(j=0;j<L.length;j++){mark(L[j],"","")}
    for(j=0;j<R.length;j++){mark(R[j],"","")}
    var n=0;
    for(var l in pair){n++;
      mark(at(L,l)," paired c"+n,n);
      mark(at(R,pair[l])," paired c"+n,n)}
    if(act!==null){at(L,act).classList.add("active")}}
  function finish(){done=true;
    var good=0,n=0,s=[];
    for(var l in pair){n++;
      var ok=pair[l]===l;
      if(ok){good++}
      s.push(l+pair[l]);
      at(L,l).classList.add(ok?"ok":"bad");
      at(R,pair[l]).classList.add(ok?"ok":"bad")}
    for(var j=0;j<L.length;j++){free(L[j]);
      free(R[j])}
    keep(s.join(","));
    say(good===n,good===n?"":"：对了 "+good+"/"+n);
    flip(good===n)}
  function tap(el){if(done){return}
    var i=el.getAttribute("data-i");
    if(el.parentNode.id==="ml"){delete pair[i];
      act=i;
      draw();
      return}
    for(var l in pair){if(pair[l]===i){delete pair[l]}}
    if(act===null){next()}
    if(act!==null){pair[act]=i;
      next()}
    if(count()===L.length-1&&act!==null){var used={}
      ;
      for(var q in pair){used[pair[q]]=1}
      for(var j=0;j<R.length;j++){var r=R[j].getAttribute("data-i");
        if(!used[r]){pair[act]=r;
          break}}
      act=null}
    draw();
    if(count()===L.length){finish()}}
  @@CLEAR@@
  window.qkTap=tap;
  next();
  draw();
  arm(L,tap);
  arm(R,tap)})();
