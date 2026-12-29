// Self-contained, offline companions for the journal, notebook and minimal skins.
(function () {
'use strict';
const commonStyle = `
 * {box-sizing:border-box}
 [hidden] {display:none!important}
 .scene {width:100%;height:100%;position:relative;container-type:size;isolation:isolate;overflow:hidden}
 svg {display:block;touch-action:manipulation}
 button {font:600 13px/1.5 "Microsoft YaHei",sans-serif;touch-action:manipulation;border:none;padding:0;background:none;color:inherit;cursor:pointer}
 button:focus-visible,[role=button]:focus-visible {outline:2px dashed currentColor;outline-offset:-2px}
 [role=button]{cursor:pointer}
`;
const active = new WeakMap();
window.mountCharacter = function (host,id,onMessage) {
 const make = {1:pigeon,2:mouse,6:clip}[id];
 if (!make) throw new TypeError('Unknown character '+id);
 active.get(host)?.destroy();
 const anchor = document.createElement('div');
 anchor.style.cssText='width:100%;height:100%;display:block;min-width:0';
 const root = anchor.attachShadow({mode:'open'});
 host.replaceChildren(anchor);
 const mount = (css,html) => {
   root.innerHTML='<style>'+commonStyle+css+'</style><div class="scene">'+html+'</div>';
 };
 const message = txt=>{if (typeof onMessage==='function') onMessage(txt)};
 const $ = id => root.getElementById(id);
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let dead=false,frame=0,last=null,dose=-1;
 const character=make($,mount,message,paused);
 function loop(ms){
   frame=0;
   if(dead||paused||document.hidden)return;
   if(last===null||ms-last>=24){
     character.animate(last===null?0:Math.min(50,ms-last));
     last=ms;
   }
   if(!dead&&!paused&&character.active())frame=requestAnimationFrame(loop);
 }
 function sync(){
   if(dead)return;
   cancelAnimationFrame(frame);
   last=null;
   if(!paused&&!document.hidden&&character.active())frame=requestAnimationFrame(loop);
 }
 character.sync=sync;
 const observer=new ResizeObserver(()=>{if(!dead)character.render()});
 observer.observe(anchor);
 document.addEventListener('visibilitychange',sync);
 const api={
   setDose(n){
     if(dead)return;
     const amount=Math.max(0,Math.min(100,Number(n)||0));
     if(amount===dose)return;
     dose=amount;
     character.setDose(amount);
     if(!frame)sync();
   },
   setPaused(v){
     if(dead||paused===!!v)return;
     paused=!!v;
     character.pause(paused);
     sync();
   },
   destroy(){
     if(dead)return;
     dead=true;
     cancelAnimationFrame(frame);
     document.removeEventListener('visibilitychange',sync);
     observer.disconnect();
     anchor.remove();
     active.delete(host);
   }
 };
 active.set(host,api);
 api.setDose(0);
 return api;
};

function pigeon($,mount,message,paused){
 mount(`
 .scene {--red:#930b14;color:#1b1714}
 #runway {position:absolute;inset:0 2px 29px}
 #bird {position:absolute;bottom:0;padding:0;width:min(100cqw,calc(100cqh - 29px));aspect-ratio:1;-webkit-tap-highlight-color:transparent}
 #bird svg{width:100%;height:100%;pointer-events:none}
 #absent{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-5deg);font:bold 14px/1.4 Georgia,SimSun,serif;letter-spacing:.15em;padding:8px 14px;border:3px double var(--red);color:var(--red);white-space:nowrap}
 nav{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:6px;height:28px}
 nav button{color:var(--red);padding:2px 10px;border:1px solid #940e1744;font-size:12px;background:#fff}
 nav button:hover{background:#930b14;color:white}
 `,`<div id="runway"><div hidden id="absent">审稿人暂时失联</div>
<button type="button" id="bird" aria-label="戳一戳审稿鸽，催审稿件" title="戳一戳，催审">
<svg viewBox="0 0 260 260" fill="none" stroke="#1d1d1b" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
<defs>
<pattern id="slash" patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(31)"><path d="M0 0V4" stroke-width="1.4"/></pattern>
<pattern id="cross" patternUnits="userSpaceOnUse" width="6" height="5" patternTransform="rotate(-25)"><path d="M0 0H6M0 0V5" stroke-width=".85"/></pattern>
<linearGradient id="grey" x2="0.8" y2=".55"><stop stop-color="#fff"/><stop offset=".42" stop-color="#dddcd7"/><stop offset="1" stop-color="#6f706e"/></linearGradient>
<path id="form" d="M72 97C65 117 42 142 59 171Q73 208 132 206Q167 206 192 182L247 198L252 188L205 158Q194 122 139 97Z"/>
<path id="wing" d="M126 141Q135 110 167 120Q187 124 203 153L235 184Q205 187 155 169L111 164Z"/>
<path id="skull" d="M67 111Q76 89 57 75Q42 55 59 32Q79 5 117 17C155 25 143 78 156 110L111 130Z"/>
</defs>
<ellipse cx="132" cy="253" rx="93" ry="5" fill="url(#slash)" stroke="none" opacity=".36"/>
<g id="facing">
<g id="leg0"><path stroke-width="5"/><path stroke-width="2" stroke="#bbb3a4"/></g><g id="leg1"><path stroke-width="5"/><path stroke-width="2" stroke="#bbb3a4"/></g>
<g id="body">
<use href="#form" fill="url(#grey)"/><use href="#form" fill="url(#cross)"/>
<path d="M67 110Q47 179 102 197L137 114Z" fill="white"/>
<path d="M61 112L56 142L65 141L55 147L92 200L75 117M149 107L138 138L130 137L135 146L93 200L110 122" fill="#c1c1bd"/>
<path d="M65 116L90 137L97 123L109 141L139 111" fill="#fff"/>
<path d="M92 200L93 205M102 163H97M188 167L240 190M193 164L243 187M182 173L241 194" stroke-width="1.2"/>
<g id="head">
<use href="#skull" fill="url(#grey)"/>
<use href="#skull" fill="url(#slash)"/>
<path d="M60 43Q93-9 129 34Q91 20 76 56Z" fill="#fdfcf8" stroke="none" opacity=".72"/>
<path d="M64 81Q96 113 136 81L147 103L112 121L73 106Z" fill="url(#cross)" stroke="none"/>
<path d="M124 80q4 8 14 2M102 88q5 7 12 1M93 100q8 9 17 2M115 99q6 6 15-1M79 89q5 6 12 3M129 91l9 1M111 29Q90 19 69 39M118 32Q79 9 61 41" stroke-width="1.1"/>
<ellipse cx="51" cy="58" rx="14" ry="20" fill="#fafaf8"/>
<path d="M34 58L29 69L53 71" fill="#ddd"/>
<g id="jaw"><path d="M67 65L27 74Q53 92 67 75Z" fill="#aaa9a5"/></g>
<path d="M68 71Q52 39 23 78Q40 69 68 73Z" fill="#f8f7f2"/>
<path d="M57 63Q61 54 68 72Q58 66 52 66M41 66L48 64" fill="#ccc" stroke-width="1.4"/>
<circle cx="96" cy="61" r="24" fill="#f9f9f7" stroke-width="3.2"/>
<path d="M72 59Q66 51 60 57M120 58L141 51" stroke-width="3"/>
<g id="eyes">
<path d="M80 62Q95 47 110 62Q95 76 80 62Z" fill="#fff"/>
<circle cx="91" cy="61" r="7" fill="#161616"/><circle cx="89" cy="59" r="2" stroke="none" fill="#fff"/>
<path d="M84 72Q96 81 107 71M82 68Q95 77 109 67M44 54Q50 49 53 57" stroke-width="1.2"/>
<ellipse cx="47" cy="56" rx="3" ry="4" fill="#111"/>
</g>
<path id="brow" d="M80 49Q96 44 112 52" stroke-width="5"/>
<path id="left" d="M40 45L53 44" stroke-width="4"/>
<path d="M74 115L83 102L103 112L137 102L127 122L101 113L76 127Z" fill="#99091a"/>
<path d="M78 112L100 114L126 112M119 117L104 114L83 119" stroke-width="1.5"/>
<rect x="94" y="107" width="13" height="14" rx="3" fill="#c9202c"/>
</g>
<g id="paper">
<path d="M75 184L18 123L79 126L128 184Z" fill="#fff"/>
<path d="M33 132L76 134M40 139L72 140M47 146L79 148M54 154L85 155M61 161L89 161" stroke-width="1.15"/>
<path d="M38 132L61 133" stroke-width="2.5"/>
<path d="M79 144L96 149L83 133" stroke="#970c13" stroke-width="2.4"/>
</g>
<use href="#wing" fill="url(#grey)"/><use href="#wing" fill="url(#cross)"/>
<path d="M154 137Q131 151 99 158L84 154L94 164L79 170L100 172L93 179L110 180Q135 185 166 161" fill="#babbb7"/>
<path d="M177 141Q133 161 99 164M171 146Q149 171 103 170M167 153Q142 177 110 175M175 159L215 177M180 155L222 178M181 151L219 172M132 132Q146 117 169 126" stroke-width="1.3"/>
</g></g></svg></button></div>
 <nav><button id="poke" type="button">催稿</button><button type="button" id="hide">隐身</button></nav>`);
 let running=!paused,phase=0,x=.56,dir=-1,t=0,k=0,c=0,rem=0;
 function pose(){
 const a=Math.cos(phase),rise=Math.sin(phase*2)*2.4;
 $('bird').style.left=x*($('runway').clientWidth-$('bird').offsetWidth)+'px';
 $('facing').setAttribute('transform',dir===1?'translate(260 0) scale(-1 1)':'');
 $('body').setAttribute('transform','translate(0 '+(rise-4*rem)+')');
 $('head').setAttribute('transform','translate('+(-4*Math.sin(phase*2))+',0) rotate('+(3*a+5*c-12*rem)+' 98 111)');
 $('paper').setAttribute('transform','rotate('+(2*a-3*rem)+' 106 166)');
 $('jaw').setAttribute('transform','rotate('+(-13*rem)+' 60 68)');
 $('eyes').setAttribute('transform',running&&t%3.4>3.25?'translate(0 61) scale(1 .1) translate(0 -61)':'');
 for(let j=0;j<2;j++){
 const u=phase+j*Math.PI,dx=16*Math.cos(u),h=Math.max(0,Math.sin(u))*11,b=119+25*j,f=b+dx,l=249-h,y=193+rise;
 const d='M'+b+' '+y+' L'+(b+dx*.42+7)+' '+(220-h*.4)+' L'+f+' '+(l-4)+' l-17 4 m17 -4 l-8 6 m8 -6 l7 4';
 for(const part of $('leg'+j).children)part.setAttribute('d',d);
 }
}
function animate(ms){
 const dt=ms/1000;t+=dt;
 const walk=t%8<5.5;
 if(walk&&rem===0){
 const speed=(1+c*.9);phase+=dt*6*speed;
 const lane=$('runway').clientWidth-$('bird').offsetWidth;
 const stride=$('bird').offsetWidth*.24;
 x+=dir*dt*speed*Math.min(.35,stride/Math.max(1,lane));
 if(x<.01||x>.99){dir*=-1;x=Math.max(.01,Math.min(.99,x))}
 }else{
 const rest=Math.round(phase/(2*Math.PI))*2*Math.PI;
 phase+=(rest-phase)*Math.min(1,dt*13);
 }
 rem=Math.max(0,rem-dt*1.45);pose();
}

 function setDose(v){
   c=v/100;
   $('brow').setAttribute('d','M80 '+(45+c*15)+' Q96 '+(39+c*14)+' 110 '+(48-c*5));
   $('left').setAttribute('d','M43 '+(47-c*2)+' L56 '+(45+13*c));
   pose();
 }
 const control={
   render:pose,animate,setDose,
   active:()=>!$('bird').hidden,
   pause(v){running=!v;rem=0;pose()}
 };
 $('bird').onclick=$('poke').onclick=()=>{
   rem=running?1:0;
   message(['咕？我昨天才收到的。','已阅。阅的是你的催稿信。','再催就给你加个审稿人。','咕。决定延长审稿周期。'][k++%4]);
 };
 $('hide').onclick=()=>{
   const absent=!$('bird').hidden;
   $('bird').hidden=$('poke').hidden=absent;
   $('absent').hidden=!absent;
   $('hide').textContent=absent?'召回审稿鸽':'隐身';
   pose();control.sync();
 };
 return control;
}

function mouse($,mount,message,paused) {
 mount(`
 .scene{display:grid;grid-template-rows:minmax(0,1fr) 30px;align-items:center;color:#31533b}
 svg{width:100%;height:100%;overflow:visible}
 nav{display:flex;align-items:center;justify-content:center;gap:clamp(3px,1.8cqw,10px);height:30px}
 button{font-size:clamp(11px,4cqw,13px);padding:2px min(2.45cqw,12px);background:#fff9e4;border:1px solid #40623f;border-radius:8px 5px 8px 5px;box-shadow:0 1px #355135;white-space:nowrap}
 button:hover,button:first-child{background:#31533b;color:#fff}
 button:active{box-shadow:none;transform:translateY(1px)}
 button:focus-visible{outline-offset:1px;outline-color:#a45622}
 `,`<svg viewBox="91 0 738 275" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#6c5038" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
<defs>
<radialGradient id="cream" cx=".39" cy=".26" r=".77">
 <stop stop-color="#fffefb"/><stop offset=".68" stop-color="#fffaf1"/><stop offset=".91" stop-color="#f7e8da"/><stop offset="1" stop-color="#efcfb9"/>
</radialGradient>
<radialGradient id="inner" cx=".45" cy=".63" r=".65">
 <stop stop-color="#ffe0ce"/><stop offset=".64" stop-color="#ffbaa9"/><stop offset="1" stop-color="#ef9b8d"/>
</radialGradient>
<radialGradient id="rouge"><stop stop-color="#ff917e" stop-opacity=".8"/><stop offset=".64" stop-color="#ffa192" stop-opacity=".49"/><stop offset="1" stop-color="#ffbb9f" stop-opacity="0"/></radialGradient>
<linearGradient id="inkEye" x2="0" y2="1"><stop stop-color="#32222a"/><stop offset=".58" stop-color="#422c2a"/><stop offset="1" stop-color="#9c5741"/></linearGradient>
<pattern id="quilt" patternUnits="userSpaceOnUse" width="34" height="34" patternTransform="rotate(-15)">
 <rect width="34" height="34" stroke="none" fill="#a9ceaa"/>
 <path d="M7 0V34M0 7H34" stroke="#588e78" opacity=".45" stroke-width="12"/>
 <path d="M24 0V34M0 24H34" stroke="#ffefbd" stroke-width="2" opacity=".83"/>
</pattern>
<g id="roundEar">
 <path fill="url(#cream)" d="M-26 21C-55-6-31-46 1-40C28-38 42-12 32 14C21 41-6 39-26 21Z"/>
 <path fill="url(#inner)" stroke="#de9580" stroke-width="1.7" d="M-21 12C-36-12-17-35 4-30C26-26 30 1 18 17C11 28-13 26-21 12Z"/>
 <path d="M-21-8Q-19-21-6-24" stroke="#ffe6ce" stroke-width="3"/>
</g>
<g id="dozyEye">
 <path d="M-7 0Q-8 10-1 10Q6 10 6 0Z" fill="#4c3028" stroke="#4c3028" stroke-width="1.3"/>
 <path d="M-15 0Q-4-1 14 0" stroke="#583127" stroke-width="2.7"/>
 <circle cx="-4" cy="3" r="1" fill="#ecbb98" stroke="none"/>
</g>
<g id="toe">
 <path d="M-13-11C-25-5-21 1-12 1H8C21 0 16-14 11-17Q0-21-13-11Z" fill="#ffc7b8" stroke-width="2.2"/>
 <path d="M-12-1l2-4m4 5 2-4" stroke="#b37967" stroke-width="1.4"/>
</g>
<g id="mitt">
 <path d="M-15 1C-15-13 2-18 12-10C23 1 13 10 1 10C-8 10-16 8-15 1Z" fill="url(#cream)" stroke-width="2.3"/>
 <path d="M-6 8l2-5m5 6 2-5" stroke="#b98974" stroke-width="1.5"/>
</g>
<path id="twinkle" d="M0-10Q1-2 8 0Q1 1 0 10Q-2 1-8 0Q-1-2 0-10Z" fill="#ffe092" stroke="#be8033" stroke-width="1.6"/>
<g id="petal">
 <path d="M0 0Q-16-12-20-5C-28 10-4 7 0 0M1-1Q12-17 19-8C26 3 11 5 1-1" fill="#9bba69" stroke="#506644" stroke-width="2"/>
 <path d="M-11-1L0 0 11-5" stroke="#697d46" stroke-width="1.4"/>
</g>
<pattern id="rules" width="23" height="10" patternUnits="userSpaceOnUse"><path stroke="#bc976888" stroke-width="1" d="M0 1H23"/></pattern>
<g id="leaf"><path d="M0 3Q-6 29 3 44M3 12Q14 26 5 32" stroke="#8b8a37" stroke-width="1.4"/><ellipse rx="14" ry="6" fill="#acc93c" stroke="#67812e"/><path d="M-6 0H8" stroke="#eeef8a"/></g>
</defs>
<ellipse cx="479" cy="244" rx="353" ry="17" stroke="none" fill="#ac6e3722"/>
<g id="book" role="button" tabindex="0" aria-label="翻记录本">
<path d="M170 183Q290 168 462 180Q580 169 730 181L798 244Q600 239 453 259Q347 239 120 246Z" fill="#8c5939"/>
<path d="M178 166Q320 139 458 173Q519 149 720 163L784 234Q610 222 455 250Q287 225 136 236Z" fill="#f5d69b"/>
<path d="M179 164Q320 138 458 173Q519 149 720 163L782 223Q590 212 456 242Q338 213 136 224Z" fill="#fff8dc"/>
<path d="M179 164Q320 138 458 173Q519 149 720 163L782 223Q590 212 456 242Q338 213 136 224Z" fill="url(#rules)" stroke="none"/>
<path d="M458 174L456 241M147 230Q259 220 394 235M491 239Q574 219 771 229" stroke-width="1.4"/>
<path d="M319 232l-15 31 17-5 11 6 11-30" fill="#b95135"/>
<g id="sketch" transform="translate(220 169)" stroke="#546f46" stroke-width="2" fill="#97ae62"><path d="M0 44Q16 14 61-3M21 20Q26-2 47 2Q44 12 21 20M19 21Q47 10 53 23Q30 34 19 21M8 32Q9 18-5 15Q-11 24 8 32"/></g>
<text x="300" y="207" transform="rotate(3 300 207)" id="page" font-size="20" letter-spacing="2" fill="#997053" stroke="none" font-family="Georgia" font-style="italic">P. 01</text>
<path id="sheet" fill="#fffef1"/>
</g>
<g id="jar" role="button" tabindex="0" aria-label="看看浮萍" transform="translate(167 129) rotate(-3)">
<ellipse cy="89" rx="53" ry="12" fill="#8b784428" stroke="none"/>
<path d="M-39-20Q-43-10-42 78C-41 98 45 95 43 78L40-20" fill="#d9ece6" fill-opacity=".75"/>
<path d="M-38 22C-35 8 39 7 38 22V75C39 90-36 90-38 75Z" fill="#afcdaf99" stroke="#779175"/>
<ellipse cy="-20" rx="43" ry="9" fill="#fff5da"/><ellipse cy="-18" rx="37" ry="6" stroke-width="1.2"/>
<g id="weed"><use href="#leaf" x="-21" y="20"/><use href="#leaf" x="11" y="16"/><use href="#leaf" x="23" y="26"/><use href="#leaf" x="-5" y="30"/></g>
<path stroke="white" stroke-width="5" d="M-32-3V52M31 44V68"/><path stroke-width="1.3" d="M21-1H36M26 8H36M21 17H36"/>
</g>
<g id="pencil" pointer-events="none" stroke="none" fill="#b2351f" font-size="30" font-weight="bold" font-family="KaiTi,STKaiti,serif">
 <text id="a" x="127" y="57" transform="rotate(-6 127 57)">↳ 那明天呢？</text>
 <text id="b" x="323" y="92" transform="rotate(4 323 92)">样本量？</text>
 <text id="c" x="727" y="68" transform="rotate(-13 727 68)">重做！</text>
</g>
<g id="animal" role="button" aria-label="叫醒或哄睡小鼠" tabindex="0" stroke="#754b3e" stroke-width="2.8">
 <ellipse id="shade" cx="0" cy="2" rx="112" ry="10" fill="#a16e4c42" stroke="none"/>
 <g id="tail"><path id="tailLine" stroke="#9d604e" stroke-width="8"/><path id="tailPink" stroke="#ffb7a4" stroke-width="4.8"/></g>
 <g id="rearFoot"><use href="#toe"/></g>
 <g id="trunk">
  <path d="M-62-37C-62-86-12-113 38-109C74-110 113-80 111-42C111-5 72-2 29-3C-22-4-62 0-62-37Z" fill="url(#cream)"/>
  <ellipse cx="23" cy="-34" ry="26" rx="43" fill="#fffdf3" stroke="none"/>
  <path d="M94-49C86-79 45-64 46-35Q46-12 68-7" stroke="#dcbca4" stroke-width="2.2"/>
  <path d="M-38-58Q0-36 26-67L35-55Q10-27-32-41Z" stroke="#4b654c" fill="#85b89b"/>
  <path d="M15-47Q34-55 38-37L20-34Q25-24 19-18L3-37" stroke="#527257" fill="#78a57c"/>
  <g transform="translate(7 -43)"><circle r="9" stroke="#ab663d" stroke-width="2" fill="#ffce67"/><path d="M-5 1H5M0 1V6" stroke-width="1.8"/><circle cy="4" r="2" stroke="none" fill="#89502e"/></g>
 </g>
 <g id="frontFoot"><use href="#toe"/></g>
</g>
<g id="bed" style="cursor:pointer" stroke="#665440">
 <g id="blanket">
  <path d="M-72-54C-55-92-10-105 18-105C71-105 104-76 117-33Q122-11 146-5Q123 10 99 0Q88 8 64 4Q31 0 9 4L-44 2Z" fill="url(#quilt)"/>
  <path d="M-52-86C-29-89 27-32 6 3L-13 4C-1-21-36-65-63-72Z" stroke="#826a4a" fill="#ffe6ad"/>
  <path d="M-47-80Q6-53-3 0M16-3Q27-15 24-25M88 1L78-15M116 2Q101-7 102-17" stroke="#775134" opacity=".51" stroke-width="2"/>
  <path d="M67-75L72-65L84-63L75-54L77-43L66-49L56-44L58-56L50-64L61-65Z" fill="#ffe192" stroke="#875a39" stroke-width="2"/>
  <path d="M63-58v1m7-1v1" stroke-width="2.5"/>
 </g>
</g>
<g id="upper" stroke="#754b3e" stroke-width="2.8" style="cursor:pointer">
 <g id="arms"><path id="leftArm" fill="url(#cream)"/><path id="rightArm" fill="url(#cream)"/></g>
 <g id="head">
  <g id="earL"><use href="#roundEar"/></g>
  <path id="face" fill="url(#cream)" d="M-75-6C-62-45-35-59-4-60C-12-66-7-78 4-80Q-3-73 1-66Q7-82 19-81Q11-76 10-67Q19-76 28-70Q21-69 18-61C52-58 72-29 80 7C89 42 61 55 16 57Q10 61 6 60Q8 58 6 57C-42 59-85 57-84 24Q-84 11-75-6Z"/>
  <path d="M-3-59Q3-64 8-61" stroke="#d8ab8b" stroke-width="1.5"/>
  <g id="features">
   <g stroke="none" fill="url(#rouge)" opacity=".82"><ellipse cx="-47" cy="16" rx="23" ry="15"/><ellipse cx="46" cy="17" rx="23" ry="16"/></g>
   <g fill="#8e604b" stroke="none">
    <path d="M-42-23Q-37-31-26-30Q-23-30-22-28Q-34-29-42-23"/>
    <path d="M20-28Q29-32 40-22Q30-28 20-27Z"/>
   </g>
   <g id="sleepyLeft"><use href="#dozyEye"/></g>
   <g id="sleepyRight"><use href="#dozyEye"/></g>
   <path id="lid" d="M-43 0Q-31 9-18 1M16 1Q30 9 43 1" stroke-width="2.9" stroke="#5b382f"/>
   <path d="M-5 10Q-6 7 0 7Q7 7 5 10L1 13Q-1 15-5 10Z" stroke-width="1.3" fill="#ee9380" stroke="#a95644"/>
   <path d="M-3 9h2" stroke="#ffceb3" stroke-width="1.4"/>
   <path d="M-3 22Q1 21 5 22" stroke="#643b2d" stroke-width="2"/>
   <g stroke-width="1.5" stroke="#95634d">
    <path d="M-58 10Q-76 4-93 10M-56 16Q-76 13-91 25M-57 20Q-78 22-84 35M59 10Q76 5 94 11M56 16Q75 15 90 26M57 21Q77 23 83 34"/>
   </g>
  </g>
  <g id="earR">
   <path d="M-4-3C13-23 49-17 63 8C77 33 54 46 34 40C16 35 9 15-4-3Z" stroke-width="2.6" fill="url(#cream)"/>
   <path d="M13-8Q35-17 52 4" stroke="#fff" stroke-width="3.2" opacity=".7"/>
  </g>
  <g id="sprout" transform="translate(39 -54) rotate(22)">
    <use href="#petal"/>
    <g fill="#ffdc63" stroke="#a36b34" stroke-width="1.5"><path d="M-4-5C-8-16 7-16 5-6C16-10 15 5 7 4C12 15-2 16-2 7C-10 16-16 5-8 1C-19-3-10-13-4-5Z"/></g>
    <circle r="3.5" fill="#fff7cb" stroke="#bb8140" stroke-width="1.2"/>
  </g>
 </g>
 <path id="pageEdge" pointer-events="none" fill="#fffbde" stroke="#916037" stroke-width="2"/>
 <g id="pawL"><use href="#mitt"/></g><g id="pawR"><use href="#mitt"/></g>
 <g id="zzz" stroke="none" font-family="Georgia,serif" font-weight="bold" font-style="italic" fill="#557860"><text x="0" y="0" font-size="19">z</text><text x="-17" y="-14" font-size="26">z</text><text x="-38" y="-33" font-size="32">Z</text></g>
 <g id="surprise"><use href="#twinkle" x="70" y="-144"/><use href="#twinkle" x="90" y="-164"/></g>
</g>
</svg>
 <nav><button type="button" id="wake">叫醒它</button><button type="button" id="walk">走一圈</button><button type="button" id="flip">翻记录本</button><button type="button" id="tuck">掀被子</button></nav>`);
 const tr=(id,t)=>$(id).setAttribute('transform',t),vis=(id,on)=>$(id).style.visibility=on?'visible':'hidden';
 const sin=Math.sin,pi=Math.PI,cos=Math.cos;
const lim=x=>Math.min(1,Math.max(0,x)),ease=x=>.5-.5*cos(pi*lim(x));
let rest=true,clock=0,start=-9999,act='',page=1,changed=false;
let pose={x:630,dir:1,rise:0,bed:1},from={...pose},jarStart=-5000;
function action(x){
 if(x==='jar'){
  jarStart=clock;
  message('浮萍：我都分裂两次了，你还没下班？');
  if(paused){jarStart-=480;draw()}
  return;
 }
 from={...pose};start=clock;act=x;changed=false;
 if(x==='wake')rest=!rest;
 if(x==='walk'||x==='flip')rest=false;
 if(x==='tuck')rest=true;
 $('wake').textContent=rest?'叫醒它':'哄它睡';
 message(({walk:'去看看隔壁的浮萍睡着了没有。',flip:'翻一页。实验做完了吗？',wake:rest?'下班。剩下的交给明天的小鼠。':'嗯……已经到明天了吗？',tuck:'被窝以外的地方，都是远方。'})[x]);
 if(paused){clock+=x==='flip'?2160:x==='walk'?2450:x==='tuck'?1070:980;draw()}
}
for(const id of ['wake','walk','flip','tuck','animal','upper','bed','jar','book']){
 $(id).onclick=()=>action(({animal:'wake',upper:'wake',bed:'tuck',book:'flip'})[id]||id);
 if($(id).getAttribute('role')==='button')$(id).onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();$(id).onclick()}};
}
const put=(id,x,y,angle=0,sx=1,sy=1)=>tr(id,'translate('+x+' '+y+') rotate('+angle+') scale('+sx+' '+sy+')');
function draw(){
 const t=clock-start,sec=clock/1000,walk=act==='walk',flip=act==='flip',tuck=act==='tuck';
 const rise=from.rise+((rest?0:1)-from.rise)*ease((t-(rest?100:0))/600);
 const bed=from.bed+((rest?1:0)-from.bed)*ease((t-(rest?330:0))/630);
 const lift=tuck?sin(pi*lim((t-330)/1480)):0;
 const out=walk?ease((t-590)/1710)-ease((t-3080)/1750):flip?ease((t-610)/770)-ease((t-2820)/840):0;
 const x=from.x+(630-from.x)*ease(t/800)-out*(walk?265:flip?80:0);
 const turn=walk?ease((t-2670)/390)-ease((t-4830)/420):0;
 const dir=from.dir+(1-from.dir)*ease(t/500)-turn*2;
 pose={x,dir,rise,bed};
 const moving=walk?lim(Math.min((t-500)/350,(2400-t)/370))+lim(Math.min((t-3000)/350,(4960-t)/390)):flip?lim(Math.min((t-520)/250,(1480-t)/240))+lim(Math.min((t-2720)/250,(3800-t)/240)):0;
 const gait=sin((t-550)*pi/230)*moving,hop=gait*gait*6;
 const breath=sin(sec*2.65),bob=breath*1.35-hop;
 const y=212-out*5,side=Math.abs(dir);
 const u=flip?lim((t-1420)/1280):0,pageLift=sin(u*pi);
 const peek=walk?sin(pi*lim((t-2230)/550)):0;
 const blink=1-lim(1-Math.abs((clock+2514)%4050-90)/84);
 const awake=lim((rise-.32)*2+lift*1.4);
 const faceY=-58-37*rise+bob+peek*10-pageLift*4;
 const cheek=-28*dir;
 const tilt=-6*dir+rise*(4*dir+2.4*gait+sin(sec*2)*1.8)+peek*-11+pageLift*8;
 put('animal',x,y);put('upper',x,y);
 put('shade',0,0,0,.81+.16*side-.05*hop/6,1);
 const end=127+sin(sec*2)*4;
 const tailPath='M68 -22C100 -53 124 7 153 -19S'+end+' '+(-76+12*breath-6*gait)+' '+(end+18)+' '+(-42+7*breath);
 ['tailLine','tailPink'].forEach(id=>$(id).setAttribute('d',tailPath));
 put('tail',0,bob,0,dir*(.93+.07*rise),.69+.3*rise);
 put('trunk',0,bob-3*rise,0,dir<0?-(.62+.38*side):(.62+.38*side),.86+.16*rise-.018*breath);
 put('rearFoot',dir*37+25-gait*12,-1-Math.max(gait,0)*12,7*gait);
 put('frontFoot',dir*28-25+gait*12,-1+Math.min(0,gait)*12,-7*gait);
 put('bed',630,212);
 put('blanket',138*(1-bed),3+breath-41*lift,19*lift+3*(1-bed),.2+.8*bed,.25+.74*bed-.015*breath);
 vis('bed',bed>.02);$('bed').style.opacity=lim(bed*3);
 const doze=act===''?1-ease(((clock+800)%5600-4150)/300)+ease(((clock+800)%5600-5050)/500):0;
 const open=Math.max(awake,doze)*blink;
 put('head',cheek,faceY,tilt+6+2.2*doze,1-.08*rise,.89+.09*rise-.013*breath);
 put('features',-9*dir,1-2*rise,0,.97,1);
 put('earL',-49,-47+breath,-14-4*gait-sin(sec*2)*2,.97,.96);
 const flop=4*gait+sin(sec*2.6)*1.8-14*lift-9*peek;
 put('earR',44,-51,4+flop,.97,1);
 put('sprout',44,-53,20+flop*.5+3*gait,1.06,1.06);
 put('sleepyLeft',-30,-4,-7,1,open);
 put('sleepyRight',29,-3,6,1,open);
 vis('sleepyLeft',open>.14);vis('sleepyRight',open>.14);vis('lid',open<=.14);
 const fy=-4-rise*16+bob*.45;
 const px=cheek-32+gait*8-28*pageLift,py=fy-12*Math.max(0,gait)-30*pageLift;
 const rx=cheek+29-gait*8,ry=fy+12*Math.min(0,gait)-lift*15;
 const arm=(id,cx,cy,s)=>{
  const ax=cheek+s*16,ay=-43+bob;
  $(id).setAttribute('d','M'+(ax-13)+' '+ay+' Q'+(cx-14)+' '+(cy-13)+' '+(cx-12)+' '+cy+' Q'+cx+' '+(cy+7)+' '+(cx+12)+' '+cy+' Q'+(ax+13)+' '+(ay+22)+' '+(ax+13)+' '+ay);
 };
 arm('leftArm',px,py,-1);arm('rightArm',rx,ry,1);
 vis('arms',rise>.08);
 const pageCurl=pageLift*54;
 vis('pageEdge',pageLift>.01);
 if(pageLift>.01)$('pageEdge').setAttribute('d','M'+(458-x)+' '+(239-y)+' Q'+(467-x)+' '+(232-y-pageCurl)+' '+(px+5)+' '+py+' Q'+(px+26)+' '+(py+25)+' '+(458-x)+' '+(239-y)+'Z');
 put('pawL',px,py,-10+10*gait-34*pageLift);
 put('pawR',rx,ry,10+10*gait);
 vis('zzz',open<.1&&rise<.2);
 put('zzz',-147,-86+sin(sec*2)*5,-4+sin(sec)*5);
 vis('surprise',peek>.15||(act==='wake'&&!rest&&t>400&&t<1800)||lift>.5);
 put('surprise',0,10+4*sin(sec*5));
 vis('sheet',u>0&&u<1);
 if(u>0&&u<1){
  const edge=458-210*cos(u*pi),h=pageLift*85;
  $('sheet').setAttribute('d','M458 173Q'+(edge+12)+' '+(127-h)+' '+edge+' '+(164-h)+'l-15 62Q'+(edge+25)+' '+(216-h)+' 456 242Z');
 }
 if(flip&&t>=2060&&!changed){changed=true;$('page').textContent='P. '+String(++page).padStart(2,'0');tr('sketch','translate(220 169) rotate('+(page%4*12)+' 19 20)')}
 const jar=clock-jarStart;
 put('weed',0,jar<1800?-Math.abs(sin(jar/155))*(1-jar/1800)*43:sin(sec*2)*1.6);
}

 return {
   render:draw,
   active:()=>true,
   animate(ms){clock+=ms;draw()},
   pause(v){paused=v},
   setDose(v){
    vis('a',v>=20);vis('b',v>=55);vis('c',v>=90);draw();
   }
 };
}

function clip($,mount,message,pause) {
 mount(`
 .scene {--blue:#2444f6;display:block}
 #track {position:absolute;inset:0;overflow:hidden}
 #mascot{position:absolute;left:0;bottom:47%;width:min(40cqw,90cqh,182px);aspect-ratio:1;will-change:transform;color:var(--blue);border-radius:48%;-webkit-tap-highlight-color:transparent}
 #mascot svg{width:100%;overflow:visible}
 #mascot:hover #shadow{fill:#a0b0ff}
 #remark{position:absolute;top:41%;left:44%;transform:translateY(-50%);background:#eff3ff;padding:10px 13px;color:#1934c3;border-radius:16px 16px 16px 4px;font:600 clamp(12px,3.7cqw,15px)/1.5 "Microsoft YaHei",sans-serif;max-width:54%;pointer-events:none}
 #remark:before{content:"";position:absolute;border:8px solid transparent;border-right-color:#eff3ff;bottom:0;left:-13px;border-bottom-color:#eff3ff}
 #remark:empty{display:none}
 #return{position:absolute;bottom:8%;left:50%;transform:translateX(-50%);font-size:13px;color:white;background:#2444f6;padding:5px 12px;border-radius:8px;white-space:nowrap}
 #return:focus-visible{outline-color:white}
 #return:hover{background:#1d32c2}
 #track:has(#return:not([hidden])) #remark{max-width:84%;top:35%}
 `,`<div id="track">
<button type="button" id="mascot" aria-label="戳戳回形针">
<svg viewBox="0 0 180 180" aria-hidden="true">
<ellipse id="shadow" cx="90" cy="157" rx="42" ry="6" fill="#e3e9ff"/>
<g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
<g id="legs"><path id="leg1"/><path id="leg2"/></g>
<g id="body">
<path d="M115 79V54a25 25 0 0 0-50 0v72a25 25 0 0 0 50 0V92a11 11 0 0 0-22 0v31a4 4 0 0 1-8 0V84" fill="white"/>
<g stroke="#111421" stroke-width="4.6" id="eyes"><path id="left"/><path id="right"/><path id="mouth" stroke-width="3"/></g>
<g id="blush" stroke="none" fill="#ffafbd"><ellipse cx="73" cy="66" rx="5" ry="3"/><ellipse cx="107" cy="66" rx="5" ry="3"/></g>
</g>
</g>
<g id="zz" fill="currentColor" font-family="Consolas,monospace" font-weight="bold"><text font-size="14" x="130" y="53">z</text><text font-size="19" x="143" y="43">z</text><text font-size="24" x="157" y="30">z</text></g>
<path id="shock" d="M130 34l8-14m0 23 16-9m-10 20 14 2" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>
</svg></button>
<div id="remark" role="status"></div>
</div><button type="button" hidden id="return">↶ 召回回形针</button>`);
 const stages=['嘘，正在做梦。','嗯？要开组会了？','这是在请假吗？','这也能算结论？！','别编了，我夹不住了！','先走一步，你慢慢编。'];
 let time=0,start=0,flee=false,stage=-1,poke=-100,phrase=0,recalled=false;
 function el(id,att,s){$(id).setAttribute(att,s)}
 function visible(id,on){$(id).style.display=on?'':'none'}
 function say(s){if($('remark').textContent!==s)$('remark').textContent=s}
 function draw(){
 const t=time,age=t-start,touch=t-poke,playful=!pause&&touch<1.65;
 const walk=flee&&!pause&&age>.34,legPhase=walk?(age-.34)*22:0;
 const z=stage===0&&!playful;
 const swing=Math.sin(t*2.8);
 const jog=walk?Math.abs(Math.sin(legPhase)):0;
 const hop=playful?Math.max(0,Math.sin(touch*8))*Math.exp(-touch*2.4)*32:0;
 const lift=walk?30+6*jog:stage===4?10:hop;
 const distance=walk?Math.min(1,(age-.34)/1.35):0;
 const width=$('track').clientWidth;
 const x=distance*(width+20);
 $('mascot').style.transform='translate('+x+'px,50%)';
 visible('mascot',!flee||(!pause&&distance<1));
 const lean=walk?16:playful?-11+Math.sin(touch*12)*10:stage===4?11+Math.sin(t*31)*2:z?21+swing*2:stage===1?8:stage===3?-9:0;
 el('body','transform','translate(90 '+(151-lift)+') rotate('+lean+') scale(1 '+(1+(z ? .023 : .009)*swing)+') translate(-90 -151)');
 el('shadow','rx',39-lift*.37);
 visible('zz',z);el('zz','transform','translate(16 '+(swing*3+1)+')');
 visible('legs',walk||stage===4);
 for(let k=0;k<2;k++){
  const sign=k?1:-1,s=sign*Math.sin(legPhase),c=sign*Math.cos(legPhase);
  const hip=90+sign*9,knee=hip+16*s+9,foot=hip+32*s;
  const floor=154-(walk?Math.max(0,c)*19:0);
  el('leg'+(k+1),'d','M'+hip+' '+(143-lift)+' Q'+knee+' '+(149-lift*.5-8*Math.max(0,c))+' '+foot+' '+floor+' l10 -1');
 }
 visible('blush',playful);visible('shock',stage>=3&&!playful);
 const shut=z||t%3.75>3.58;
 for(let i=0;i<2;i++){
  const x=i?100:80;el(i?'right':'left','d',playful?'M'+(x-4)+' 58q4 -8 8 0':shut?'M'+(x-4)+' 55q4 8 8 0':'M'+x+' 54v'+(stage>=3?7:4));
 }
 el('mouth','d',playful?'M86 66q4 5 8 0':stage>=3?'M87 69a3 4 0 1 1 6 0a3 4 0 1 1 -6 0':'');
 if(!playful&&touch>1.65&&stage!==5&&!recalled)say(stages[stage]);
 if(flee){
 const gone=pause||distance>=1;
 $('remark').style.left=gone?'8%':'';
 $('remark').style.visibility=!gone&&walk?'hidden':'';
 $('return').hidden=!gone;
 }else{$('return').hidden=true;$('remark').style.left='';$('remark').style.visibility=''}
}

 const control={
   render:draw,
   active:()=>!flee||time-start<1.71,
   animate(ms){time+=ms/1000;draw()},
   pause(v){pause=v;if(pause&&flee)start=time-5;draw()},
   setDose(v){
     const n=v<25?0:v<50?1:v<75?2:v<95?3:v<100?4:5;
     if(stage!==n){
       stage=n;poke=-100;flee=n===5;
       recalled=false;
       if(flee)start=time;
       say(stages[n]);
     }
     draw();
   }
 };
 $('mascot').onclick=()=>{
   if(flee)return;
   poke=time;recalled=false;
   say(['我只夹纸，不背锅。','加班？我只是个文具。','别戳了，我装睡的。'][phrase++%3]);
   draw();
 };
 $('return').onclick=()=>{
   flee=false;recalled=true;poke=time;
   say('我回来了。说好的不加班呢？');
   draw();control.sync();
 };
 return control;
}
})();

