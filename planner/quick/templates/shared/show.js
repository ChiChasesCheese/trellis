if(m==="?"){ok=false;
  miss="：不会"}
if(m){var e=document.getElementById("mine"),g=document.getElementById("grade");
  e.textContent=ok?"✓ 答对":"✗ 答错"+miss;
  e.className="mine "+(ok?"good":"miss");
  if(g){g.textContent=ok?"答对 → Good（蒙对的按 Again）":"答错 → Again"}}
