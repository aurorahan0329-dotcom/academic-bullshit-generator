// Pixel bench and deep sea canvas layers adapted from the approved offline motion studies.
window.pixelSceneFactory=function($,onDose){
const colors=['#4ee5fa','#52efab','#cd85ff','#ff9857','#ff517a'];
let sample=0,dose=35,step=1,t=0,prev=0,frame=0,pop=-5,water=-8,boost=-6,cat=-6,auto=0,clock=0,sayTimer,meows=0;
let paused=true,live=false;
function say(text,x=55){
 const s=$('#speech');clearTimeout(sayTimer);s.textContent=text;s.hidden=false;
 s.style.left=Math.max(2,Math.min(x,98-100*s.offsetWidth/$('#sky').clientWidth))+'%';
 sayTimer=setTimeout(()=>s.hidden=true,2600)
}

function update(n){
 const old=dose;dose=n;step=n===100?4:n>=75?3:n>=50?2:n>=25?1:0;
 if(n===100&&old!==100&&live){pop=t;say('轰！实验室申请重建。',36)}
 if(n!==100&&old===100){pop=-5;$('#speech').hidden=true}
 if(paused&&live)draw()
}
$('#cat').onclick=()=>{cat=t;say(['喵。今天轮到你值班。','已读，明天复现。','别戳了，我是阴性对照。','你看，我一动，变量就多了。'][meows++%4],3)};
$('#plant').onclick=()=>{water=t;say('我先开花，你慢慢写。',38)};
$('#flask').onclick=()=>{boost=t;auto=0;onDose(Math.min(100,dose+10));if(dose!==100)say('加料成功！废话浓度 +10%',31)};
$('#student').onclick=()=>say('别叫我，我在做双盲实验。',53);
const c=$('#pixelScene').getContext('2d'),v=$('#vial').getContext('2d'),fx=$('#fx').getContext('2d');
const sin=Math.sin,cos=Math.cos,ink='#29144c';
function rect(ctx,x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function dot(ctx,x,y,r,col){
 rect(ctx,x-r,y-r+1,r*2+1,r*2-1,col);rect(ctx,x-r+1,y-r,r*2-1,r*2+1,col);
 rect(ctx,x-r+1,y-r+1,Math.max(1,r-1),1,'#fff')
}
function spark(ctx,x,y,r,color){
 r=Math.round(r);rect(ctx,x-r,y,2*r+1,1,color);rect(ctx,x,y-r,1,r*2+1,color);rect(ctx,x-1,y-1,3,3,'#fff')
}
function liquid(){
 v.clearRect(0,0,40,45);const color=colors[step];
 rect(v,5,42,30,2,'#20145235');
 for(let y=12;y<=41;y++){
  const size=y<21?5:y<32?6+Math.floor((y-21)*.85):y<38?15:y<40?13:10;
  rect(v,20-size,y,size*2,1,ink);
  if(y<40&&y>13)rect(v,22-size,y,size*2-4,1,y<29-dose/17+sin(t*3)?'#d7f4ff':y>=37?'#8a529f':color);
 }
 rect(v,12,11,16,6,ink);rect(v,14,13,12,2,'#eeeaff');rect(v,17,17,2,6,'#fff');
 rect(v,9,31,2,4,'white');rect(v,11,29,2,2,'white');
 for(let i=0;i<5;i++){
  const z=(i*.2+t*(.22+dose*.002))%1;
  rect(v,11+i*4,36-z*6,2,2,'#fff')
 }
 for(let i=0;i<3;i++){let p=(i/3+t*(.55+dose/100))%1;
 dot(v,19+sin(i*7+p*4)*4,10-8*p,1+i%2,color)}
}
function draw(){
 liquid();c.clearRect(0,0,768,145);
 const col=colors[step],p=dose/100;
 // Coordinates in the original image begin at y=89 in the cropped window.
 c.save();c.translate(0,-44.5);
 for(let i=0;i<30;i++){
  let x=268+i,y=156+Math.round(sin(t*5+i*.32)*(1+2*p));
  const floor=168-Math.max(0,Math.abs(i-15)-9);
  rect(c,x,y,1,floor-y,col);rect(c,x,y,1,1,'#ffffffaa')
 }
 for(let i=0;i<7;i++){
  rect(c,273+(i*3.25)+sin(i*2+t),165-((t*(5+p*12)+i*9)%9),2,2,'#fff')
 }
 let count=4+Math.floor(8*p)+(t-boost<1.5?12:0);
 for(let i=0;i<count;i++){
  const u=(i*.618+t*(.35+p*.4+.1*cos(i)))%1;
  const x=284+sin(i*4+u*5)*(3+u*(12+p*13))+u*u*42,y=135-u*(25+p*23);
  c.globalAlpha=Math.min(1,(1-u)*1.75);let r=1+i%3;
  dot(c,x,y,r+1,'#ffffff');dot(c,x,y,r,col);
 }
 c.globalAlpha=1;
 for(let i=0;i<4;i++){
  const u=(t*.47+i/4)%1;
  for(let j=0;j<10;j++){
   c.globalAlpha=(1-u)*.7;
   rect(c,602+i%2*4+sin(u*6+j*.2+i)*3,164-u*30-j*.5,2,2,'#fff')
  }
 }
 c.globalAlpha=1;
 for(let i=0;i<6;i++)if(sin(t*3+i*9)>0.25)spark(c,[421,434,43,656,606,302][i],[73,94,93,100,65,143][i],3+2*sin(t*3+i*9),'#fffa94');
 // New leaves, stem and flowering response
 let grow=Math.max(Math.min(1,(dose-25)/65),Math.min((t-water)*1.8,1,(5-t+water)*1.8));
 if(grow>0){
 const top=155-37*grow;
 for(let y=155;y>top;y--){let x=357+sin(t*2+y/9)*(155-y)*.06;rect(c,x-2,y,4,1,ink);rect(c,x-1,y,2,1,'#9bbe12')}
 for(let j=0;j<2&&grow>.4;j++)for(let i=1;i<9;i++){
   const x=357+(j?1:-1)*i,y=top+10+j*5-i*.75,h=2+Math.round(2*sin(i*.4));
   rect(c,x,y,1,h+2,ink);rect(c,x,y+1,1,h,'#84db2d')
 }
 if(grow>.8){
  for(let i=0;i<5;i++)dot(c,357+cos(i*1.257+t*.25)*5,top+sin(i*1.257+t*.25)*5,3,'#fd86d2');
  dot(c,357,top,3,'#ffe146')
 }}
 if(t-cat<1.7)for(let j=0;j<3;j++){
 const x=65+j*16,y=152-(t-cat)*11+sin(t*4+j)*3;
 rect(c,x-4,y-2,4,2,'#ff6798');rect(c,x+2,y-2,4,2,'#ff6798');
 for(let i=0;i<5;i++)rect(c,x-4+i,y+i,10-2*i,1,'#ff6798')
 }
 c.restore();const width=fx.canvas.width,height=fx.canvas.height;
 fx.clearRect(0,0,width,height);
 if(paused||t-pop>2.4)return;
 const z=t-pop,origin=width<355?width*.46:width*.37,oy=width<355?width*.198:width*.143;
 for(let i=0;i<116;i++){
  const a=i*2.39996,velocity=30+Math.pow(sin(i*27.2),2)*178;
  const x=origin+cos(a)*velocity*z,y=oy+sin(a)*velocity*z+88*z*z;
  const color=['#ff5285','#ffb637','#ffec5a','#fcf3ff','#ae67ff','#18e7bb'][i%6];
  if(i%6===0)spark(fx,x,y,4,color);else rect(fx,x,y,3+i%3,3,color);
 }
 if(z<.64){
 for(let i=0;i<12;i++){
  const x=origin+cos(i*2.4)*z*100,y=oy+sin(i*2.4)*z*90;
  const s=Math.floor(Math.max(1,sin(z*4.9)*(22+i%4*3)));
  for(let j=0;j<3;j++){
    const r=Math.max(1,s-4*j);for(let dy=-r;dy<=r;dy+=2){
     const dx=Math.round(Math.sqrt(r*r-dy*dy));
     rect(fx,x-dx,y+dy,dx*2,2,['#ff4888','#ff9d28','#fff49a'][j])
    }
  }
 }}
}
function resize(){fx.canvas.width=Math.floor($('.stage').clientWidth/2);fx.canvas.height=Math.floor($('.stage').clientHeight/2);draw()}
new ResizeObserver(()=>{if(live)resize()}).observe($('.stage'));
function loop(now){
 frame=0;if(document.hidden||paused)return;
 if(prev&&now-prev<32){frame=requestAnimationFrame(loop);return}
 t+=prev?Math.min(.06,(now-prev)*.001):0;prev=now;

 draw();frame=requestAnimationFrame(loop)
}

return {setDose:update,setPaused(stop){paused=stop;cancelAnimationFrame(frame);prev=0;pop=-5;if(live)resize();if(!paused&&live)frame=requestAnimationFrame(loop)},show(yes){live=yes;if(!live){clearTimeout(sayTimer);$('#speech').hidden=true;pop=-5;frame=0} else resize()}}

}
window.seaSceneFactory=function($){
const scene=$('#ocean'),canvas=$('#sonar'),ctx=canvas.getContext('2d');
let energy=.45,paused=true,ready=false,time=1.65,frame,prev=0;
const W=1536,H=1024,tau=Math.PI*2;
const clamp=n=>Math.min(1,Math.max(0,n));
let field={left:775,right:1515,top:68,bottom:378,cx:1210,cy:181};
let deepSea=true;
const floats=Array.from({length:116},()=>({
  u:Math.random(),v:Math.random(),z:Math.random()**1.7,phase:Math.random()*tau,
  color:Math.random()<.73?'#75fff6':'#cd9eff'
}));
const focus={x:field.cx,y:field.cy,in:false};
let pings=[];
function resize(){
  if(!ready)return;
  const scale=Math.min(1.5,devicePixelRatio*scene.clientWidth/W);
  const {left,right,top,bottom}=field, w=right-left,h=bottom-top;
  Object.assign(canvas.style,{left:left/W*100+'%',top:(top-67)/310*100+'%',width:w/W*100+'%',height:h/310*100+'%'});
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  ctx.translate(-left,-top);
  render();
}
new ResizeObserver(resize).observe(scene);
function glow(x,y,size,color,opacity){
  const g=ctx.createRadialGradient(x,y,0,x,y,size);
  g.addColorStop(0,color);g.addColorStop(.26,color+'68');g.addColorStop(1,color+'00');
  ctx.fillStyle=g;ctx.globalAlpha=clamp(opacity);ctx.fillRect(x-size,y-size,size*2,size*2);
}
function ellipse(x,y,rx,ry,angle,stroke,opacity,line=1){
  ctx.globalAlpha=clamp(opacity);ctx.strokeStyle=stroke;ctx.lineWidth=line;
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,tau);ctx.stroke();
}
function render(){
  const {left,right,top,bottom,cx,cy}=field,w=right-left,h=bottom-top;
  ctx.clearRect(0,0,W,H);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.beginPath();ctx.rect(left,top,w,h);ctx.clip();
  const u=(time%6.6)/6.6, sweep=top+h*(.5-.5*Math.cos(Math.PI*clamp(u/.8)));
  const scan=clamp(Math.sin(Math.PI*clamp(u/.8))*2);
  // Slowly shifting shafts through the water.
  ctx.save(); ctx.translate(cx,top);ctx.transform(1,0,-.5,1,0,0);
  for(let i=-2;i<=2;i++){
    const x=i*83+Math.sin(time*.4+i)*25;
    const light=ctx.createLinearGradient(x-57,0,x+57,0);
    light.addColorStop(0,'#4edbff00');light.addColorStop(.5,'#4edbff');light.addColorStop(1,'#4edbff00');
    ctx.globalAlpha=.022+.012*Math.sin(i*3+time);ctx.fillStyle=light;ctx.fillRect(x-57,0,114,h);
  }
  ctx.restore();
  glow(cx,cy,184,'#58fded',.04+energy**2*.56+energy*.09*Math.cos(time*1.8));
  glow(cx-120,cy+78,135,'#9e67ff',.08+energy**2*.68+.06*Math.sin(time*1.25));
  if(energy>.74)for(let i=0;i<3;i++){
    const t=(time*.36+i/3)%1;
    ellipse(cx,cy,136+t*244,54+t*117,.35,i%2?'#ff56ce':'#68fff2',(energy-.74)*2.6*(1-t),1.8);
  }
  // Track the two tilted rings of the deep-sea instrument.
  if(deepSea)for(const [ox,oy,rx,ry,angle,phase,speed,color] of [
    [1230,151,261,79,.251,0,1.08,'#6efbff'],
    [1188,266,264,75,.134,2.15,-.88,'#ff81f0']
  ]){
    for(let j=0;j<19;j++){
      const a=phase+(time-j*.011)*speed,dx=rx*Math.cos(a),dy=ry*Math.sin(a);
      const x=ox+dx*Math.cos(angle)-dy*Math.sin(angle),y=oy+dx*Math.sin(angle)+dy*Math.cos(angle);
      if(j===0)glow(x,y,19,color,.95);
      ctx.fillStyle=j===0?'#ffffff':color;
      ctx.globalAlpha=(1-j/19)**2;
      ctx.beginPath();ctx.arc(x,y,j===0?3:1.85,0,tau);ctx.fill();
    }
  }
  // The scan traces a thin optical cross section, softly fading at both ends.
  if(scan>0){
    const pulse=ctx.createLinearGradient(left,0,right,0);
    pulse.addColorStop(0,'#967dff00');pulse.addColorStop(.3,'#91a4ff80');
    pulse.addColorStop(.67,'#afffff');pulse.addColorStop(1,'#40ffe000');
    ctx.fillStyle=pulse;
    for(const [width,amount] of [[34,.018],[12,.04],[5,.1],[1.3,.76]]){
      ctx.globalAlpha=scan*amount;ctx.fillRect(left,sweep-width/2,w,width);
    }
    const mark=cx+Math.cos(u*11)*108;
    glow(mark,sweep,23,'#afffff',scan*.65);
    ctx.globalAlpha=scan*.72;ctx.fillStyle='#bbffff';ctx.fillRect(mark-1,sweep-5,2,10);
  }
  for(const p of floats){
    const a=p.phase+time*(.3+p.z*.4);
    let x=left+p.u*w+Math.sin(a)*17;
    let y=bottom-((p.v*h+time*(5+19*p.z))%h);
    const dx=focus.x-x,dy=focus.y-y;
    const near=focus.in?clamp(1-Math.hypot(dx,dy)/168):0;
    x+=dx*near*.42;y+=dy*near*.42;
    let light=0;
    for(const ping of pings){
      const dist=Math.hypot(x-ping.x,y-ping.y),r=(time-ping.t)*330;
      const rise=clamp(1-Math.abs(dist-r)/46)*clamp(1-r/510);
      light+=rise;
      x+=rise*10*(x-ping.x)/(dist+1);y+=rise*10*(y-ping.y)/(dist+1);
    }
    const edge=clamp(Math.min(x-left,right-x,bottom-y,y-top)/28);
    const shine=edge*(.22+p.z*.35+.12*Math.sin(p.phase+time*2)+near+light+scan*clamp(1-Math.abs(sweep-y)/29));
    const radius=.5+p.z*1.52+near+light*2;
    if(radius>1.15)glow(x,y,radius*5,p.color,shine*.45);
    ctx.globalAlpha=clamp(shine);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(x,y,radius,0,tau);ctx.fill();
  }
  if(focus.in)glow(focus.x,focus.y,58,'#76fbff',.22);
  for(const ping of pings){
    const delta=time-ping.t, d=clamp(1-delta/1.65);
    glow(ping.x,ping.y,140,'#64fff1',d**8);
    for(let i=0;i<3;i++){
      const r=1+delta*330-i*32;
      if(r>0)ellipse(ping.x,ping.y,r,r,0,i===1?'#b992ff':'#a0fff2',d*d*(i?.65:1),1.6);
    }
  }
  // Fade out light and wavefronts before they touch the top navigation or the controls.
  ctx.globalCompositeOperation='destination-in';ctx.globalAlpha=1;
  for(const [dx,dy] of [[w,0],[0,h]]){
    const fade=ctx.createLinearGradient(left,top,left+dx,top+dy);
    fade.addColorStop(0,'transparent');fade.addColorStop(.07,'#fff');
    fade.addColorStop(.93,'#fff');fade.addColorStop(1,'transparent');
    ctx.fillStyle=fade;ctx.fillRect(left,top,w,h);
  }
  ctx.restore();
}
function loop(now){
  frame=null;
  if(prev)time+=Math.min(.065,(now-prev)/1000)*(.46+energy*1.4+energy**6*1.45);
  prev=now;
  pings=pings.filter(p=>time-p.t<1.65);
  render();schedule();
}
function schedule(){
  if(!frame&&ready&&!paused&&!document.hidden)frame=requestAnimationFrame(loop);
}
function point(event){
  const r=scene.getBoundingClientRect();
  const x=(event.clientX-r.left)/r.width*W, y=67+(event.clientY-r.top)/r.height*310;
  return {x,y,in:x>field.left&&x<field.right&&y>field.top&&y<field.bottom};
}
scene.onpointermove=e=>Object.assign(focus,point(e));
scene.onpointerleave=()=>focus.in=false;
scene.onclick=e=>{
  if(paused)return;
  const p=point(e);
  pings.push({x:p.in?p.x:field.cx,y:p.in?p.y:field.cy,t:time});
  if(pings.length>4)pings.shift();
};

return {show(yes){ready=yes;if(ready)resize()},setPaused(stop){paused=stop;cancelAnimationFrame(frame);frame=null;prev=0;schedule()},setDose(n){const old=energy;energy=n/100;if(energy===1&&old!==1&&ready&&!paused)pings.push({x:field.cx,y:field.cy,t:time});if(ready)render()}}

}
