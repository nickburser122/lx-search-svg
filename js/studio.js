(() => {
  const field = document.getElementById('search-input');
  const examples = document.querySelector('.examples');
  const paths = [
    'M20 12v9H4v-9M2 8h20v4H2zM12 8v13M12 8C1 8 5-2 10 4l2 4c11 0 7-10 2-4z',
    'M3 7q0-2 2-2h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2zM3 10h18M7 15h3',
    'M3 4h9l9 9-8 8-10-10zM8 8h.2',
    'M20 5Q16 1 12 7Q8 1 4 5Q-1 11 12 21Q25 11 20 5M3 12h5l2-3 3 6 2-3h6',
    'M4 3v5a5 5 0 0 0 10 0V3M4 3h2m6 0h2M9 13v2a5 5 0 0 0 10 0v-2m0 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4'
  ];
  examples.querySelectorAll('button').forEach((button,i)=>button.insertAdjacentHTML('afterbegin',`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9"><path d="${paths[i]}"/></svg>`));
  examples.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    field.value = button.textContent;
    field.focus({preventScroll:true});
    field.dispatchEvent(new Event('input',{bubbles:true}));
  });
  const small = matchMedia('(max-width:610px)'), placeholder = field.placeholder;
  const resize = () => field.placeholder = small.matches ? 'Search medications…' : placeholder;
  resize(); small.addEventListener('change',resize);

  // One static print, drawn once. A seeded silhouette keeps the mountains identical on reload.
  const canvas = document.createElement('canvas');
  canvas.className = 'valley'; canvas.setAttribute('aria-hidden','true');
  document.body.prepend(canvas);
  const c = canvas.getContext('2d');
  function paint(){
    const W = Math.min(2160, Math.max(640, Math.round(innerWidth / innerHeight * 900)));
    const scale = Math.min(2,Math.max(1,innerHeight*devicePixelRatio/900));
    canvas.width = W*scale; canvas.height = 900*scale;
    c.scale(scale,scale);
    let seed = 961;
    const rand = () => (seed = seed*16807%2147483647)/2147483647;
    function wash(top,bottom,...colors){
      const g=c.createLinearGradient(0,top,0,bottom);
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color)); return g;
    }
    const sun=W*.795;
    const glow=c.createRadialGradient(sun,625,0,sun,625,265);
    glow.addColorStop(0,'#ffbd846e');glow.addColorStop(1,'#ffbd8400');
    c.fillStyle=glow;c.fillRect(0,0,W,740);
    c.fillStyle='#fffce3';c.beginPath();c.arc(sun,631,51,0,7);c.fill();
    // Thin sunlit cloud banks
    for(const [x,y,w] of [[.04,464,155],[.13,511,100],[.94,422,148],[.84,552,98],[.68,601,65],[.29,591,94],[.05,566,87]]){
      c.fillStyle=wash(y-32,y,'#fffaf5be','#fff6f44d');c.beginPath();
      for(let i=0;i<22;i++){
        const r=rand()*14+4, a=(rand()-.5)*w;
        c.moveTo(x*W+a,y);c.ellipse(x*W+a,y,2*r,r*(1-Math.abs(a/w)),0,Math.PI,Math.PI*2);
      }c.fill();
    }
    for(const [x,y,k] of [[.145,579,1],[.17,563,.72],[.193,578,.53],[.114,558,.48],[.705,632,.52],[.724,620,.37]]){
      c.save();c.translate(x*W,y);c.scale(k,k);c.fillStyle='#686398';c.fill(new Path2D('M-13 -5Q-5 -5 0 1Q3 -6 13 -7Q5 -4 0 5Q-5 -2 -13 -5'));c.restore();
    }
    function ridge(points,color,rough,trees=0){
      const line=[];
      function segment(x,y,X,Y,a){
        if(X-x<2){line.push([x,y]);return;}
        const m=(x+X)/2,n=(y+Y)/2+(rand()-.5)*a;
        segment(x,y,m,n,a*.59);segment(m,n,X,Y,a*.59);
      }
      for(let i=1;i<points.length;i++) segment(points[i-1][0]*W,points[i-1][1],points[i][0]*W,points[i][1],rough);
      const start=points[0],end=points.at(-1);
      c.fillStyle=color;c.beginPath();c.moveTo(start[0]*W,start[1]);
      for(const [x,y] of line)c.lineTo(x,y);
      c.lineTo(end[0]*W,end[1]);
      if(start[0]>0)c.lineTo(W,start[1]+9);
      else if(end[0]<1)c.lineTo(0,end[1]+8);
      else {c.lineTo(W,901);c.lineTo(0,901);}
      c.fill();
      if(!trees)return;
      c.beginPath();
      for(const [x,y] of line){
        const h=trees*(.08+rand()**3)*Math.min(1,Math.max(0,(Math.abs(x/W-.5)-.14)*3));
        if(h<1)continue;
        c.moveTo(x,y-h);
        for(const side of [-1,1]){
          for(let i=1;i<=7;i++){
            const b=side<0?i:8-i, a=b*.018*h*side;
            c.lineTo(x+a*(side<0?1:.5),y-h+b*h*.14);
            c.lineTo(x+a*(side<0?.5:1),y-h+b*h*.14);
          }
          if(side<0)c.lineTo(x,y+4);
        }c.closePath();
      }c.fill();
    }
    ridge([[0,497],[.13,602],[.2,633],[.26,614],[.34,661],[.41,646],[.5,698],[.64,626],[.71,662],[.78,651],[.86,622],[.94,560],[1,530]],wash(570,748,'#c8bde9','#ffdbd6'),30);
    ridge([[0,552],[.12,629],[.17,615],[.31,706],[.46,682],[.53,711],[.62,698],[.71,671],[.75,686],[.88,624],[1,580]],wash(575,752,'#a8a5e5','#ead0e8'),32);
    ridge([[0,603],[.1,657],[.18,665],[.34,715],[.43,710],[.51,738],[.6,716],[.76,702],[.9,644],[1,632]],wash(625,742,'#9295db','#c7bce9'),18,6);
    c.fillStyle=wash(739,900,'#ffeadc','#bebdf0','#818bda');c.fillRect(0,739,W,162);
    for(let i=0;i<590;i++){
      const x=rand()*W,y=rand()*160;
      c.fillStyle=rand()>.45?'#fffaf471':'#897abe32';c.fillRect(x,740+y,rand()*56,rand()*2);
    }
    ridge([[0,638],[.11,686],[.22,703],[.27,728],[.43,749],[.5,755],[.59,756],[.61,771]],wash(650,775,'#777dcb','#aaa7e4'),12,17);
    ridge([[.65,763],[.74,748],[.84,734],[.92,682],[1,662]],wash(665,765,'#8383ca','#a7a4e2'),12,18);
    ridge([[0,698],[.13,722],[.24,764],[.35,780],[.39,794],[.51,803]],wash(706,810,'#676fc1','#8285d0'),11,42);
    ridge([[.62,807],[.72,791],[.85,766],[1,699]],'#747ac2',11,43);
    ridge([[0,744],[.12,784],[.27,822],[.49,870],[.69,842],[.82,818],[.94,761],[1,749]],wash(730,893,'#575fac','#393e80'),15,85);
  }
  paint();let timer;
  window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(paint,220)});
})();