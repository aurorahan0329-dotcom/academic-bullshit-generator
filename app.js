(() => {
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const node=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
const btn=(txt,fn)=>{const b=node('button',txt);b.onclick=fn;return b};
const key='aurora.abg.local.1.';
function read(k,fb){try{return JSON.parse(localStorage.getItem(key+k))??fb}catch{return fb}}
function write(k,v){try{localStorage.setItem(key+k,JSON.stringify(v));return true}catch{return false}}
let msgTimer;
function toast(s){clearTimeout(msgTimer);$('#toast').textContent=s;$('#toast').hidden=false;msgTimer=setTimeout(()=>$('#toast').hidden=true,2700)}
const S=[
 ['顶刊编辑部',1355,247,181,'JOURNAL OF ACADEMIC NONSENSE','VOL. 03　 /　无用发明局学报','提交审稿 →','点点审稿鸽，可以催稿。'],
 ['实验记录本',1180,848,330,'FIELD NOTES　 /　NO. 02','实验目的　让一句话看起来很有道理。','记入实验本','小鼠在值夜班，别忘了看看浮萍。'],
 ['像素实验室',1068,256,238,'','','开始炼制','摸摸猫、戳戳烧瓶，或者给幼苗浇水。'],
 ['精神状态良好',1238,241,278,'','','⚡ 编，接着编','把浓度拉满，看看研究员还好吗。'],
 ['赛博科研中心',1180,224,310,'','','▶ 启动分析','点水母发射声呐，调浓度增强荧光。'],
 ['极简翻译器',726,220,164,'ACADEMIC TRANSLATE　 /　β','让每一句「不知道」都有机会通过同行评议。','翻译一下 →','回形针偶尔会擅离职守。']
];
const images=["journal.webp","notebook.webp","pixel.webp","mood.webp","ocean.webp","minimal.webp","researcher.webp"];
images.forEach((url,i)=>document.documentElement.style.setProperty('--art'+(i+1),'url("'+url+'")'));
const tiles=S.map(([name,x,y,h],i)=>{
 const b=btn('',()=>select(i+1));b.className='tile';
 const thumb=node('span',null,'art'),img=new Image();img.alt='';img.src=images[i];
 img.style.cssText='height:'+102400/h+'%;top:'+(-100*y/h+50)+'%;left:50%;transform:translateX('+(-x/15.36)+'%)';
 const caption=node('span',null,'tilehead');caption.append(node('small','0'+(i+1)),name,node('b','↗'));
 thumb.append(img);b.append(thumb,caption);$('#tiles').append(b);return b
});
const tones=['冷幽默型','学术讽刺型','嘴贱型','发疯型','地狱科研型'];
const reverseTones=['直译','潜台词','恶意揣测'];
const samples=['我今天不想去实验室。','我不知道为什么没长出来。','这个实验又失败了。','我的论文还没写。','我忘了。','这篇文献我没看懂。','两组数据没有显著差异。','我只做了一次。','我刚考完肿瘤生物学，感觉被创飞了。','我没做实验。','导师又让我改图。','我不想开组会。'];
const academia=['造成这一现象的潜在机制仍有待阐明。','受限于现有研究条件，本研究尚存在一定局限性。','The underlying mechanisms responsible for the observed growth inhibition remain to be elucidated.','两组间未观察到统计学显著差异。','这个结果很有意思，你再重复一下。','未来仍需进一步研究。'];
const formulas={'经典配方':[75,40,65,20],'甩锅大法':[30,100,10,0],'云里雾里':[45,0,100,25],'彻底发疯':[10,0,20,100],'自定义配方':null};
const ingredients={'rigor':'严谨','blame':'甩锅','fog':'模糊','drama':'戏剧'};
const field=$('#text'),voice=$('#voice'),dose=$('#dose'),modal=$('#modal');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches||!!read('paused',false),skin=0,character=null,mode='trans',isReverse=false;
let seed=0,record=null,shelf=read('likes',[]),remember='';
if(!Array.isArray(shelf))shelf=[];
const prefs={trans:'随机口吻',reverse:'直译',roles:'全部对比',brew:'经典配方'};
let mix=Object.fromEntries(Object.keys(ingredients).map((k,i)=>[k,formulas['经典配方'][i]]));
const pixel=window.pixelSceneFactory($,v=>changeDose(v)),sea=window.seaSceneFactory($);
const rnd=n=>Math.floor(Math.random()*n);
function movement(){
 const stop=paused||document.hidden||$('#app').hidden||modal.open;
 document.body.classList.toggle('paused',stop);
 $('#pause').textContent=paused?'▷':'Ⅱ';
 $('#pause').title=paused?'播放动效':'暂停动效';$('#pause').setAttribute('aria-label',$('#pause').title);
 character?.setPaused(stop);pixel.setPaused(stop||skin!==3);sea.setPaused(stop||skin!==5)
}
$('#pause').onclick=()=>{paused=!paused;write('paused',paused);movement()};
document.addEventListener('visibilitychange',movement);
reduced.addEventListener('change',()=>{paused=reduced.matches;movement()});
function picker(){
 $('#app').hidden=true;$('#picker').hidden=false;$('#back').hidden=!skin;
 document.body.dataset.s='';
 tiles.forEach((b,i)=>{b.setAttribute('aria-pressed',i+1===skin);b.querySelector('b').textContent=i+1===skin?'✓':'↗'});
 movement();window.scrollTo(0,0)
}
$('#skin').onclick=picker;$('#back').onclick=()=>select(skin);
$('#roll').onclick=()=>{let list=[1,2,3,4,5,6].filter(i=>i!==skin);select(list[rnd(list.length)])};
function select(i){
 if(!S[i-1])return picker();
 pixel.setPaused(true);sea.setPaused(true);character?.destroy();character=null;
 $('#guest').replaceChildren();skin=i;const s=S[i-1];document.body.dataset.s=String(i);
 $('#picker').hidden=true;$('#app').hidden=false;
 $('#kicker').textContent=s[4];$('#sub').textContent=s[5];$('#hint').textContent=s[7];
 if([1,2,6].includes(i))character=mountCharacter($('#guest'),i,toast);
 pixel.show(i===3);sea.show(i===5);
 motionDose(+dose.value);movement();controls();render();
 if(!write('skin',skin))toast('浏览器没有开放本地存储，偏好只在这次打开时生效。');
 window.scrollTo(0,0)
}
function motionDose(n){
 const k=n===100?5:n>=95?4:n>=75?3:n>=50?2:n>=25?1:0;
 $('#mood').dataset.step=k;
 $('#actor').style.backgroundPosition=(k%3)*50+'% '+(k>=3?100:0)+'%';
 $('#bubble').textContent=['开工！','先来一杯','还醒着','改第八版','要截稿了！','我很好'][k];
 $('#value').value=n+'%';$('#max').textContent=n===100?'归零':'拉满';
 $('#max').title=n===100?'浓度归零':'一键拉满';
 document.body.style.setProperty('--fill',n+'%');
 document.body.style.setProperty('--mix',['#4ee5fa','#52efab','#cd85ff','#ff9857','#ff9857','#ff517a'][k]);
 if(skin===3)pixel.setDose(n);if(skin===5)sea.setDose(n);character?.setDose(n)
}
function changeDose(n){
 dose.value=n;motionDose(+dose.value);
 if(record&&record.input===field.value.trim())generate('adjust');
}
dose.oninput=()=>changeDose(+dose.value);$('#max').onclick=()=>changeDose(+dose.value===100?0:100);
const context=()=>isReverse?'reverse':mode;
function controls(){
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
 $('#direction').hidden=mode!=='trans';$('#modeTitle').hidden=mode==='trans';
 $('#modeTitle').textContent=mode==='roles'?'科研嘴替 · 换个人说':'炼丹室 · 自定义配方';
 const pair=all('#direction span');pair[0].textContent=isReverse?'学术黑话':'大白话';pair[1].textContent=isReverse?'大白话':'学术黑话';
 field.placeholder=isReverse?'贴一句学术黑话，看看它到底在说什么……':'写下你真正想说的话……';
 $('#doseName').textContent=isReverse?'脑补浓度':'废话浓度';
 const list={trans:['随机口吻',...tones],reverse:reverseTones,roles:['全部对比',...ABG.roles,'组会汇报'],brew:Object.keys(formulas)}[context()];
 voice.replaceChildren(...list.map(n=>new Option(n,n)));voice.value=prefs[context()];
 $('#sliders').hidden=mode!=='brew';
 $('#generate').textContent=isReverse?'说人话 →':mode==='brew'?'开始炼制':mode==='roles'?'请他们发言':S[skin-1]?.[6]||'生成';
 count();renderMix()
}
function renderMix(){
 Object.entries(mix).forEach(([k,v])=>{const el=$('#'+k);el.value=v;el.nextElementSibling.value=v});
}
for(const [k,title] of Object.entries(ingredients)){
 const l=node('label',title),range=node('input');range.type='range';range.id=k;range.setAttribute('aria-label',title);
 range.oninput=()=>{mix[k]=+range.value;prefs.brew=voice.value='自定义配方';renderMix();if(record)generate('adjust')};
 l.append(range,node('output'));$('#sliders').append(l)
}
voice.onchange=()=>{
 prefs[context()]=voice.value;
 if(mode==='brew'&&formulas[voice.value]){Object.keys(mix).forEach((k,i)=>mix[k]=formulas[voice.value][i]);renderMix()}
 if(field.value.trim())generate('new')
};
function switchMode(next,flip=false){
 if(!flip&&next===mode)return;
 if(flip){
  if(!isReverse){
   remember=field.value;
   if(record&&record.output.length<=500)field.value=record.output;
   else if(record){field.value='';toast('这段结果超过了 500 字。请粘贴想要解读的片段。')}
  }
  else {field.value=remember||record?.output?.slice(0,500)||samples[0];remember=''}
  isReverse=!isReverse
 }else if(isReverse){field.value=remember||field.value;remember='';isReverse=false}
 mode=next;record=null;controls();if(field.value.trim())generate('new');else render()
}
all('[data-mode]').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode));
$('#direction').onclick=()=>switchMode('trans',true);
$('#sample').onclick=()=>{const bank=isReverse?academia:samples;field.value=bank[(bank.indexOf(field.value)+1)%bank.length];count();generate('new')};
function count(){
 $('#count').textContent=field.value.length+' / 500';$('#clear').hidden=!field.value;
 $('#generate').disabled=!field.value.trim()
}
field.oninput=()=>{count();if(record){record=null;render()}};
field.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();generate('new')}};
$('#clear').onclick=()=>{field.value='';field.oninput();field.focus()};
function roleLine(text,name,n,s){
 if(name==='组会汇报'){
  if(n===0)return text;
  if(/没.{0,4}长出/.test(text)&&s%2===0)return '目前初步推测可能存在多个因素的共同影响，后续需要进一步优化实验条件。';
  return ['这周的进展是，','先汇报一下目前的情况。'][s%2]+ABG.forward(text,'学术讽刺型',Math.min(n,65),s)+(n>75?'这部分下周再展开。':'')
 }
 return ABG.role(text,name,n,s)
}
const group=()=>[...ABG.roles.slice(0,4),'导师','组会汇报',...ABG.roles.slice(5)];
function generate(how='new'){
 const input=field.value.trim();if(!input){record=null;render();return}
 const n=+dose.value,kind=context(),choice=voice.value,random=kind==='trans'&&choice==='随机口吻';
 let tone=choice,s=how==='adjust'&&record?record.seed:seed++,output='',rows;
 if(random){
  let bag=tones.filter(t=>t!==record?.tone);tone=how==='adjust'&&record?record.tone:bag[rnd(bag.length)]
 }
 for(let attempt=0;attempt<5;attempt++){
  if(kind==='trans')output=ABG.forward(input,tone,n,s);
  if(kind==='reverse')output=ABG.reverse(input,tone,n,s);
  if(kind==='brew')output=ABG.brew(input,mix,n,s);
  if(kind==='roles'){
   if(choice==='全部对比'){
    rows=group().map(name=>[name,roleLine(input,name,n,s)]);
    output=rows.map(([a,b])=>a+'　'+b).join('\n\n');
   }else output=roleLine(input,choice,n,s)
  }
  if(how==='adjust'||output!==record?.output||n===0||attempt===4)break;
  s++
 }
 if(how!=='adjust'&&output===record?.output)toast(n===0?'浓度为零，保留原句。':'这个说法暂时没有更多变体，试试换口吻或提高浓度。');
 record={input,output,kind,tone,choice,dose:n,seed:s,rows,mix:{...mix}};
 render()
}
$('#generate').onclick=$('#redo').onclick=()=>generate();
const isLiked=r=>shelf.findIndex(o=>o.input===r.input&&o.output===r.output);
function render(){
 const out=$('#response'),r=record;out.replaceChildren();out.scrollTop=0;
 for(const id of ['copyBtn','poster','fav','redo','audit'])$('#'+id).disabled=!r;
 $('#fav').setAttribute('aria-pressed',!!r&&isLiked(r)>=0);
 $('#tag').textContent=r?(r.choice==='随机口吻'?'本次抽中 · ':'')+r.tone:'等待生成';
 $('#metrics').textContent='';$('#reaction').textContent='';out.className='';
 if(!r){
  out.className='empty';out.textContent=field.value.trim()?'写好了就点「'+$('#generate').textContent+'」。':'先输入一句话，或者换个例句。';return
 }
 if(r.rows){
  out.className='compare';
  r.rows.forEach(([label,line])=>{const p=node('p');p.append(node('b',label),line);out.append(p)})
 }else{
  out.textContent=r.output;if(r.output.length>70)out.className='long'
 }
 const ratio=(r.output.length/r.input.length).toFixed(1);
 $('#metrics').textContent=r.rows?r.rows.length+' 种说法':r.input.length+' 字 → '+r.output.length+' 字　× '+ratio;
 const k=+$('#mood').dataset.step;
 const text=[
   r.dose>=90?'MAJOR REVISION':'ACCEPTED',
   ['阅。','那你明天呢？','样本量呢？','再补两组。','你自己读一遍。','重做！'][k],
   ['清水对照','冒泡中','反应加速','高能预警','即将溢出','实验室申请重建'][k],
   ['情绪稳定','还能再改','我没事','真的没事','还有五分钟','我很好！'][k],
   r.dose>89?'信号过载':'SCAN　/　'+r.dose+'%',
   ''
 ];
 $('#reaction').textContent=text[skin-1]||''
}

async function copyText(s){
 try{await navigator.clipboard.writeText(s);toast('已复制')}
 catch{
  const area=node('textarea');area.value=s;area.readOnly=true;
  (modal.open?$('#content'):document.body).append(area);area.select();
  let ok=false;try{ok=document.execCommand('copy')}catch{}
  area.remove();if(!ok){const q=document.createRange();q.selectNodeContents($('#response'));window.getSelection().removeAllRanges();window.getSelection().addRange(q)}
  toast(ok?'已复制':'请选择结果文字，按 Ctrl+C 复制')
 }
}
$('#copyBtn').onclick=()=>{if(record)copyText(record.output)};
function saveShelf(){
 if(!write('likes',shelf))toast('本机未允许保存，收藏只在当前页面保留。');
 render()
}
$('#fav').onclick=()=>{
 if(!record)return;
 const index=isLiked(record);
 if(index>=0){shelf.splice(index,1);toast('已取消收藏')}
 else{shelf.unshift(record);toast('已放进收藏夹')}
 saveShelf()
};
function openModal(title){
 $('#modalTitle').textContent=title;$('#content').replaceChildren();
 if(!modal.open)modal.showModal();modal.scrollTop=0;
 movement();return $('#content')
}
modal.onclose=()=>movement();
$('#close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()};
function restore(r){
 modal.close();mode=r.kind==='reverse'?'trans':r.kind;isReverse=r.kind==='reverse';remember='';
 prefs[r.kind]=r.choice;field.value=r.input;mix={...r.mix};dose.value=r.dose;record=r;
 seed=r.seed+1;motionDose(r.dose);controls();render()
}
function showLikes(){
 const c=openModal('收藏夹 · '+shelf.length);
 if(!shelf.length)c.append(node('p','看到喜欢的说法，点结果右上角的书签就可以收藏。收藏只保存在当前浏览器里。'));
 for(const r of shelf){
  const art=node('article'),bar=node('div',null,'chiprow');
  art.append(node('small',r.tone+'　/　'+r.dose+'%'),node('p',r.input),node('p',r.output));
  bar.append(btn('取消收藏',()=>{shelf=shelf.filter(v=>v!==r);saveShelf();showLikes()}),btn('复制',()=>copyText(r.output)),btn('放回实验台',()=>restore(r)));
  art.append(bar);c.append(art)
 }
}
$('#library').onclick=showLikes;
$('#tips').onclick=()=>{
 const c=openModal('无用发明局 · 使用说明');
 for(const [a,b] of [
 ['翻译器','写一句话，点生成或按 Ctrl + Enter。随机口吻会从五种风格里抽取，也可以固定一种。点双箭头把学术黑话翻回大白话，再点一次回到原句。'],
 ['科研嘴替','点「全部对比」看同一句话的十种说法，也可以只看导师、组会或论文英文。英文版只覆盖部分常见情境。'],
 ['炼丹室','选一种配方，或者亲手调整严谨、甩锅、模糊、戏剧四种成分。拉满总浓度，观察不同皮肤的反应。'],
 ['本地版的边界','浏览器本地生成，使用预设语料、关键词匹配和句式改写。冷门话题或多个意思混在一起时可能会理解错。潜台词、英文和吐槽都只供娱乐。'],
 ['保存与分享','只有收藏的内容、皮肤选择和动效偏好会保存在当前浏览器。点击图片图标可预览并下载结果卡片。分享图包含你写的原句。']
 ])c.append(node('b',a),node('p',b))
};
function measures(r){
 const unit=Array.from(r.output).length/Math.max(1,Array.from(r.input).length);
 const ornaments=(r.output.match(/进一步|潜在|有待|评估|本研究|现阶段|相关|可能|因素|未能|尚|初步|后续|研究|建议|分析|鉴于|表明|目前|观察|考虑到|导致|一定程度|普遍|综合|现有/g)||[]).length;
 const fluff=Math.min(99,Math.round(r.dose*.62+Math.min(19,Math.max(0,(unit-1)*4))+Math.min(20,ornaments*5)));
 return {unit,ornaments,fluff}
}
$('#audit').onclick=()=>{
 if(!record)return;
 const r=record,{unit,ornaments,fluff}=measures(r);
 const c=openModal('学术废话鉴定报告');
 c.append(node('small','无用发明局　/　语言样品 '+String(r.seed+1).padStart(4,'0')));
 const lines=[
  ['送检原句',r.input],
  ['字数变化',r.rows?'共收到 '+r.rows.length+' 份独立答复。':unit.toFixed(2)+' 倍'+(unit>4?'。原句已具备独立申报课题的体量。':unit<1?'。这次确实省了几个字。':'。篇幅还在可控范围内。')],
  ['学术套话',ornaments+' 处。'+(ornaments>1?'审稿人正在寻找主语。':'请珍惜这段清醒的表达。')],
  ['废话纯度（娱乐估算）',fluff+'%　'+(fluff>=80?'建议直接送往组会，切勿继续浓缩。':fluff>=45?'导师已读，回复了一个问号。':'样品尚可辨认，建议保留原话。')]
 ];
 for(const [a,b] of lines)c.append(node('b',a),node('p',b));
 c.append(node('small','字数按实际文本计算。纯度由浓度、篇幅和套话命中数换算，仅供娱乐。'));
 const bar=node('div',null,'chiprow');bar.append(btn('生成分享图',()=>poster(r)));c.append(bar)
};
function poster(r){
 const colors=[['#fffdf8','#261919','#a31d21'],['#fffae9','#194936','#7d8c43'],['#eee5ff','#321b61','#7040c4'],['#eeff38','#14130e','#171714'],['#061629','#f0fdff','#40eacd'],['#ffffff','#0f1c3a','#244dff']];
 const [bg,ink,accent]=colors[skin-1],cv=node('canvas'),c=cv.getContext('2d');
 const font=(n,w=700)=>w+' '+n+'px "Microsoft YaHei",sans-serif';
 function wrap(text,sz,w=700){
  c.font=font(sz,w);const lines=[];
  for(const part of text.split('\n')){
   let s='';for(const ch of part){
    if(s&&c.measureText(s+ch).width>908){lines.push(s);s=''}s+=ch
   }lines.push(s)
  }return lines
 }
 const small=r.output.length>420,sz=small?32:r.output.length>130?40:54;
 const src=wrap(r.input,32,500),res=wrap(r.output,sz);
 cv.width=1080;cv.height=435+src.length*49+res.length*Math.ceil(sz*1.52);
 if(cv.height>15000){toast('这张图太长了，先选一个角色单独保存吧。');return}
 c.fillStyle=bg;c.fillRect(0,0,cv.width,cv.height);c.fillStyle=accent;c.fillRect(0,0,cv.width,14);
 c.font=font(35);c.fillText('无用发明局　/　学术废话生成器',72,92);c.font=font(28);c.textAlign='right';c.fillText('NO. 03',1000,92);c.textAlign='left';
 c.fillRect(72,126,936,3);c.fillStyle=ink;c.font=font(32,500);
 let y=205;for(const s of src){c.fillText(s,76,y);y+=49}
 c.fillStyle=accent;c.font=font(31);c.fillText(r.tone+'　/　'+(r.kind==='reverse'?'脑补':'废话')+'浓度 '+r.dose+'%',76,y+30);
 y+=126;c.fillStyle=ink;c.font=font(sz);
 for(const s of res){c.fillText(s,76,y);y+=Math.ceil(sz*1.52)}
 c.fillStyle=accent;c.fillRect(72,cv.height-112,936,2);c.font=font(26);c.fillText('废话纯度 '+measures(r).fluff+'%　·　仅供娱乐',76,cv.height-51);
 c.textAlign='right';c.fillText(S[skin-1][0],1003,cv.height-51);
 const url=cv.toDataURL('image/png'),img=new Image();img.alt='分享图预览';img.src=url;
 const link=node('a','下载 PNG');link.href=url;link.download='学术废话生成器-'+r.tone+'.png';
 const row=node('div',null,'chiprow');row.append(link);openModal('分享图预览').append(img,row)
}
$('#poster').onclick=()=>{if(record)poster(record)};
field.value=samples[0];controls();generate();
const first=read('skin',0);
if(Number.isInteger(first)&&first>=1&&first<=6)select(first);else picker()
})();
