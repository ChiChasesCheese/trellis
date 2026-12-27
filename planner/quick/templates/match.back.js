(function(){var n=document.querySelectorAll("table.sol tr").length;
  @@SAVED@@
  var good=0,ps=m?m.split(","):[];
  for(var i=0;i<ps.length;i++){if(ps[i].charAt(0)===ps[i].charAt(1)){good++}}
  var ok=good===n,miss="：对了 "+good+"/"+n;
  @@SHOW@@
  })();
