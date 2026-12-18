// A still landscape of translucent folded ribbons. No animation loop.
(() => {
  const canvas = document.querySelector('.valley canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let last = '';
  function draw(){
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const d = Math.min(2, devicePixelRatio || 1, Math.sqrt(3200000/(w*h)));
    const size = `${w}:${h}:${d}`;
    if (size === last) return;
    last = size;
    canvas.width = w*d;
    canvas.height = h*d;
    ctx.scale(d,d);
    const gradient = (colors,y1,y2) => {
      const g = y1 === undefined ? ctx.createLinearGradient(0,0,w,0) : ctx.createLinearGradient(0,h*y1,0,h*y2);
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
      return g;
    };
    // Two connected cubic curves, with a shared tangent at the fold.
    function trace(a){
      ctx.beginPath();
      ctx.moveTo(-1,a[0]*h);
      ctx.bezierCurveTo(.19*w,a[1]*h,.32*w,a[2]*h,.5*w,a[3]*h);
      ctx.bezierCurveTo(.68*w,(2*a[3]-a[2])*h,.81*w,a[4]*h,w+1,a[5]*h);
    }
    function sheet(curve,colors,shade,edge){
      trace(curve);
      ctx.lineTo(w+1,h+1);ctx.lineTo(-1,h+1);ctx.closePath();
      ctx.fillStyle = gradient(colors);ctx.fill();
      ctx.fillStyle = gradient(shade,Math.min(...curve),1);ctx.fill();
      trace(curve);ctx.strokeStyle=gradient(edge);ctx.lineWidth=1.2;ctx.stroke();
    }
    function threads(a,b,n,colors,alpha){
      ctx.strokeStyle=gradient(colors);
      ctx.lineWidth=w<600?.55:.78;
      for(let i=0;i<n;i++){
        const t=i/n;
        trace(a.map((p,j)=>p+(b[j]-p)*(t*.56+t*t*.44)));
        ctx.globalAlpha=alpha*(1-t*.87);
        ctx.stroke();
      }
      ctx.globalAlpha=1;
    }
    const whites=['#ffffffee','#ffffff','#fff7ff55','#ffffffbb','#ffffff'];
    const a=[.18,.21,.66,.62,.17,.29];
    const b=[.36,.23,.46,.61,.28,.13];
    const c=[.29,.4,.81,.67,.34,.47];
    const e=[.61,.41,.64,.7,.52,.32];
    const f=[.47,.72,.87,.78,.53,.62];
    const low=[.84,.83,.64,.83,.91,.74];
    threads([.08,.18,.65,.58,.08,.22],b,15,whites,.73);
    sheet(a,['#9cd6ffb8','#bdd1ff8c','#fff4f799','#e5b2ff9c','#f1bfffdb'],['#ffffff4f','#c5a4ff44','#7670ff99'],whites);
    threads(a,c,28,whites,.8);
    sheet(b,['#8686ff9e','#9ac8ff77','#f3e6ffbb','#ffbcf19c','#d7a8ffca'],['#ffffff40','#a283fa33','#6758ff80'],whites);
    threads(b,e,40,['white','#cdfaff','#fffbff','#fff3f9','white'],.85);
    sheet(c,['#699dff','#8e97ff','#c8bcff','#a585ff','#d693ff'],['#89efff88','#ede3ff1c','#6546edac'],whites);
    threads(c,low,36,['#e3ffff','#bfe9ff','#fff','#edd2ff','#fff'],.68);
    sheet(e,['#6750efbb','#85b6ffdc','#a3a3ffe6','#9469fadd','#9760ff'],['#fbdfff60','#734afb22','#4329caac'],whites);
    threads(e,[.76,.38,.76,.74,.93,.52],46,whites,.65);
    sheet(f,['#676eff','#6961fa','#977fff','#6c5aee','#7766ff'],['#ffe2ff33','#6754ef55','#4234bf'],whites);
    threads(f,low,29,['#dccaff','#81dfff','#ede3ff','#c3caff','#ffeaff'],.55);
    threads([.77,.65,.67,.76,.66,.43],[.89,.78,.6,.81,.97,.75],21,whites,.46);
    // Seeded pinpoints of light stay in place on resize.
    let seed=877;
    function rand(){seed=(seed*16807)%2147483647;return seed/2147483647;}
    ctx.fillStyle='white';
    for(let i=0;i<w*.19;i++){
      const x=rand()*w,y=(.16+.66*rand())*h;
      ctx.globalAlpha=.25+.7*rand();
      ctx.beginPath();ctx.arc(x,y,.35+rand()**4*1.6,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  draw();
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(canvas);
  else window.addEventListener('resize',draw);
})();
