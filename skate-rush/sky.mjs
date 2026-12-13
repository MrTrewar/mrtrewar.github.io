// Pixel panorama: distant silhouettes repeat on a much slower scroll than the course.
export function randomSeed(n) {
  return () => ((n = (Math.imul(1664525,n)+1013904223)>>>0)/4294967296);
}
const palettes = [
 ["#107a95","#ffbd71","#fff2ab","#fb9262","#96a976","#53907a","#286764","#15454c","#0a323e"],
 ["#110f32","#463688","#ff789d","#ee6369","#764e95","#513471","#302357","#201e43","#0b1935"],
 ["#54488a","#fe866a","#ffdf78","#ffab50","#e97c39","#b54937","#794050","#4d2944","#311f3a"],
];
function polygon(ctx,points,c) {
  ctx.fillStyle=c; ctx.beginPath();
  for(const [x,y] of points) ctx.lineTo(Math.round(x),Math.round(y));
  ctx.closePath();ctx.fill();
}
function palm(ctx,x,y,s,c,rng) {
  const lean=(rng()-.5)*.7*s, top=x+lean;
  polygon(ctx,[[x-s*.07,y],[x+lean*.22,y-s*.55],[top-1,y-s],[top+1,y-s],[x+lean*.22+s*.07,y-s*.55],[x+s*.06,y]],c);
  for(let i=0;i<10;i++){
    const dx=(i%2?1:-1)*(.08+Math.floor(i/2)*.1)*s;
    const h=(.16+rng()*.24)*s;
    for(let k=0;k<17;k++){
      const a=k/17,b=(k+1)/17;
      const px=t=>top+dx*t, py=t=>y-s-h*t*(1-t)*3.8+dx*dx/s*t;
      polygon(ctx,[[px(a),py(a)],[px(b),py(b)],[px(b)+dx*.11,py(b)+s*(.07+rng()*.1)*(1-a*.65)],[px(a),py(a)+s*.045]],c);
    }
  }
}
function terrain(theme,layer) {
  const W=900,H=420, c=document.createElement("canvas");
  c.width=W;c.height=H;
  const ctx=c.getContext("2d"),rnd=randomSeed(184+layer*73+theme),colors=palettes[theme];
  const color=colors[layer+4],base=200+layer*46;
  const box=(x,y,w,h,t)=>{ctx.fillStyle=t;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
  for(let x=-60;x<W+60;){
    const width=theme===1?8+rnd()*28:45+rnd()*98;
    const y=base-(.24+rnd()*.73)*(theme===1?125:83)+Math.sin(x*.033)*19;
    if(theme===1){
      box(x,y,width,H,color);
      box(x+2,y-5,width*.4,6,color);
      if(rnd()<.4){box(x+6,y-25,1,24,color);box(x+5,y-25,2,2,"#ff5167")}
      for(let j=x+3;j<x+width-2;j+=4) for(let t=y+4;t<y+95;t+=5) {
        if(rnd()>.7)box(j,t,2,2,rnd()<.6?"#ffc192":"#38e9ed");
      }
      if(layer>=2 && rnd()<.5){
        const neon=rnd()<.5?"#ff5790":"#6de4eb";
        box(x+1,y+6,width-2,10,neon);
        box(x+2,y+7,width-4,8,"#241941");
        ctx.font="bold 7px monospace";ctx.fillStyle=neon;ctx.fillText(["JR","24","GO","SK8"][Math.floor(rnd()*4)],x+3,y+14,width-6);
      }
    } else if(theme===2) {
      const peak=x+width*.5,top=y-35;
      polygon(ctx,[[x,base],[peak,top],[x+width,base],[x+width,H],[x,H]],color);
      polygon(ctx,[[peak,top],[x+width,base],[peak+width*.22,base]],colors[layer+5]);
      for(let j=top+6;j<base;j+=5)box(peak-(j-top)*width*.5/(base-top),j,3,2,color);
      if(layer>1)palm(ctx,x+width*.6,base,25+rnd()*38,color,rnd);
    } else {
      for(let k=0;k<width;k+=3) {
        const top=y+Math.max(0, Math.abs(k/width-.5)-.28)*180+Math.sin(k*.19)*5+rnd()*5;
        box(x+k,top,4,H,color);
        if(rnd()<.36)box(x+k,top+3,2,rnd()*42,colors[layer+5]+"77");
        if(layer>=1 && rnd()<.07)palm(ctx,x+k,top+2,9+rnd()*17,color,rnd);
      }
      if((layer===1 || layer===2) && rnd()<.86){
        const px=x+width*.42;
        for(let k=0;k<16;k++){
          box(px+k,y+5+rnd()*3,1,H,["#57bbbc","#75d6c5","#b9e9cb","#88dfcb"][k%4]);
          box(px+k,y+11+rnd()*18,1,rnd()*19,"#ecffdd88");
        }
      }
    }
    x+=width*(theme===1?.95:.83);
  }
  box(0,base,W,H-base,color);
  if(layer===3 && theme!==1) for(let i=0;i<25;i++)palm(ctx,rnd()*W,base+6,32+rnd()*84,color,rnd);
  return c;
}

export function panorama(canvas) {
  const ctx=canvas.getContext("2d",{alpha:false});
  let stage=-1,layers,back,wind,clouds;
  return (theme,x,t,menu)=>{
    const density=Math.min(1,Math.max(.4,285/innerWidth,215/innerHeight));
    const w=Math.round(innerWidth*density),h=Math.round(innerHeight*density);
    if(theme!==stage || canvas.width!==w || canvas.height!==h){
      stage=theme;canvas.width=w;canvas.height=h;
      ctx.imageSmoothingEnabled=false;
      const c=palettes[stage];
      layers=Array.from({length:4},(_,i)=>terrain(stage,i));
      back=ctx.createLinearGradient(0,0,0,h*.69);
      [0,.39,.61,1].forEach((k,i)=>back.addColorStop(k,c[i]));
      const rng=randomSeed(18);
      wind=Array.from({length:120},()=>[rng(),rng(),rng()]);
      clouds=Array.from({length:42},()=>[rng(),rng()*.45,3+rng()*20]);
    }
    ctx.fillStyle=back;ctx.fillRect(0,0,w,h);
    const sx=w*(menu?.69:.58),sy=h*.305,R=Math.min(h*.146,w*.17);
    const glow=ctx.createRadialGradient(sx,sy,R*.6,sx,sy,R*2.3);
    glow.addColorStop(0,theme===1?"#ff9ed680":"#fff4acaa");glow.addColorStop(1,"#ffffaa00");
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    ctx.fillStyle=theme===1?"#ff99bc":"#fffbd1";
    for(let j=-Math.floor(R);j<R;j++){
      if(j>R*.28 && j%5===0)continue;
      const a=Math.round(Math.sqrt(R*R-j*j));
      ctx.fillRect(Math.round(sx)-a,Math.round(sy)+j,a*2,1);
    }
    ctx.fillStyle=theme===1?"#f6cbff33":"#fff3c855";
    for(const [px,py,s] of clouds) {
      const u=Math.round(((px*w+t*1.1)%(w+100))-60),v=Math.round(py*h);
      ctx.fillRect(u,v,Math.round(s*2.6),2);ctx.fillRect(u+10,v-2,Math.round(s),2);
    }
    if(theme!==1)for(let i=0;i<7;i++){
      const u=Math.floor((w*.43+t*5+i*12)%(w+76)-38);
      const v=Math.floor(h*.218+Math.sin(i*.88+t*.3)*8);
      const flap=Math.round(Math.cos(t*5+i)*2);
      polygon(ctx,[[u-5,v-flap],[u-2,v-1],[u,v],[u+3,v-1],[u+5,v-flap],[u,v+2]],"#294145");
    }
    const scale=Math.max(h/420,w/1150);
    layers.forEach((layer,i)=>{
      const width=900*scale;
      const move=x*(.28+.41*i*i)+i*79;
      const top=h*(.56+i*.09)-(200+i*46)*scale;
      for(let u=-(move%width);u<w;u+=width)ctx.drawImage(layer,Math.floor(u),top,Math.ceil(width)+1,420*scale);
    });
    const water=h*.83;
    const lake=ctx.createLinearGradient(0,water,0,h);
    lake.addColorStop(0,["#30777b","#593584","#9a483a"][theme]);lake.addColorStop(1,palettes[theme][8]);
    ctx.fillStyle=lake;ctx.fillRect(0,water,w,h-water);
    for(const [px,py,k] of wind) {
      const u=(px*w+4*t-x*2.4)%w;
      ctx.fillStyle=k>.55?"#ffe29f44":"#09162277";
      ctx.fillRect(u<0?u+w:u,water+py*h*.18,2+k*18,1);
    }
  };
}
