const tones=[...document.querySelectorAll('.tone')];
const label=(el,text)=>el.setAttribute('aria-label',text);
const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
let timer;
function toast(text){
  $('status').textContent=text;$('status').classList.add('on');
  clearTimeout(timer);timer=setTimeout(()=>$('status').classList.remove('on'),2250);
}
function light(on,theme=state.theme,show=true){
  state.on=on;state.theme=theme;dirty=true;
  label($('lightBtn'),on?'关闭灯光':'点亮圣诞树');
  pressed($('lightBtn'),on);tones.forEach((el,i)=>pressed(el,on&&i===theme));
  if(!show)return;
  if(on){surge=state.time;burst(tx,topY,21)}
  toast(on?themes[theme].name+'灯光已点亮':'灯光已熄灭');
}
$('lightBtn').onclick=()=>light(!state.on);
tones.forEach((el,i)=>el.onclick=()=>light(true,i));
function snow(on,show=true){
  state.snow=on;dirty=true;pressed($('snowBtn'),on);label($('snowBtn'),on?'关闭飘雪':'开启飘雪');
  if(show)toast(on?'飘雪已开启':'飘雪已暂停');
}
$('snowBtn').onclick=()=>snow(!state.snow);
const music=$('song');
if(music.hasAttribute('src')){
  music.volume=.47;$('musicBtn').hidden=false;
  $('musicBtn').onclick=async()=>{
    try{
      if(music.paused)await music.play();else music.pause();
    }catch{toast('当前浏览器无法播放音乐')}
  };
  const updateMusic=()=>{
    pressed($('musicBtn'),!music.paused);
    label($('musicBtn'),music.paused?'播放音乐':'暂停音乐');
  };
  music.onplay=music.onpause=updateMusic;
}
if(!document.fullscreenEnabled)$('fullBtn').hidden=true;
$('fullBtn').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{toast('当前窗口暂不支持全屏')}
};
document.addEventListener('fullscreenchange',()=>{
  const active=!!document.fullscreenElement;
  label($('fullBtn'),active?'退出全屏':'进入全屏');
  $('fullBtn').querySelector('use').setAttribute('href',active?'#collapse':'#expand');
});
function showWish(){
  $('blessing').textContent=state.wish||initial;
  $('blessing').classList.toggle('personal',!!state.wish);
  $('writeBtn').querySelector('span').textContent=state.wish?'我的心愿':'写下心愿';
}
const box=$('wishBox'),message=$('message');
function count(){
  $('counter').textContent=message.value.length+' / 60';
  message.setCustomValidity(message.value.trim()?'':'写下你的心愿吧');
}
message.addEventListener('input',count);
function writeWish(){
  state.speed=0;
  $('heading').textContent=state.wish?'我的心愿':'写下心愿';
  $('forget').hidden=!state.wish;message.value=state.wish;count();box.showModal();
  message.focus({preventScroll:true});
}
$('writeBtn').onclick=writeWish;
function commitWish(text){
  state.wish=text;
  let saved=true;
  try{
    if(text)localStorage.setItem('winter.wish.2',text);
    else localStorage.removeItem('winter.wish.2');
  }catch{saved=false}
  box.close();showWish();if(focused)setFocus(false);resize();
  if(text){
    state.angle=0;state.speed=0;setSpread(0);light(true,state.theme,false);
    surge=pulse=state.time;
    burst(tx,topY+370*scale,82,230);
    toast(saved?'心愿已挂上，愿它如期实现':'心愿已挂上，仅本次打开有效');
  }else{toast('心愿已摘下')}
}
$('wish').onsubmit=e=>{e.preventDefault();let text=message.value.trim().replace(/\s+/g,' ');if(text)commitWish(text)};
$('forget').onclick=()=>commitWish('');
for(const dlg of document.querySelectorAll('dialog')){
  dlg.querySelector('.close').onclick=()=>dlg.close();
  // Touch browsers may send a synthetic click to an overlay opened by pointerup.
  dlg.addEventListener('pointerdown',e=>{
    if(e.target===dlg){
      let r=dlg.getBoundingClientRect();
      if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)dlg.close();
    }
  });
}
const blessings=[
 '愿你走过再远的路，\n回家时总有一盏灯亮着。',
 '愿你忙着奔赴远方时，\n也有空接住一片雪花。',
 '愿新的一年，\n你的勇气比昨天多一点。',
 '愿你心里惦记的人，\n也刚好在想你。',
 '愿你在平凡的日子里，\n常常有意外的欢喜。',
 '愿每一场久别，\n都迎来一次热气腾腾的重逢。'
];
let giftIndex=Math.floor(rnd()*blessings.length);
function unwrap(){
  $('giftText').textContent=blessings[giftIndex++%blessings.length];
  $('giftBox').showModal();
}
$('acceptGift').onclick=()=>{$('giftBox').close();burst(tx,baseY-60*scale,60,200)};
