(function(){var c="{{Correct}}";
  @@SAVED@@
  var R=document.querySelectorAll(".jsol li"),good=0;
  for(var i=0;i<R.length;i++){var ok=m&&m.charAt(i)===c.charAt(i);
    if(ok){good++}
    R[i].classList.add(ok?"ok":"bad")}
  var ok=good===R.length,miss="：对了 "+good+"/"+R.length;
  @@SHOW@@
  })();
