(function(){var n=document.querySelectorAll("ol.steps li").length;
  @@SAVED@@
  var want=[];
  for(var i=0;i<n;i++){want.push(i)}
  var got=m&&m!=="?"?m.split(","):[],d=0;
  for(var i=0;i<n;i++){var p=got.indexOf(String(i));
    d+=p<0?9:Math.abs(p-i)}
  for(var j=0;j<got.length;j++){if(got[j].charAt(0)==="x"){d+=9}}
  var ok=d===0,miss=m==="?"?"：不会":(d===2?"：一处相邻颠倒":"");
  @@SHOW@@
  var g=document.getElementById("grade");
  if(g&&m&&d===2){g.textContent="一处相邻颠倒 → Hard"}})();
