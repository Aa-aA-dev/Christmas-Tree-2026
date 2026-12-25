async function saveCard(){
  $('saveBtn').disabled=true;state.speed=0;
  try{
    await $('script').decode();
    const density=Math.min(3,Math.max(1,2560/Math.max(W,H)),Math.sqrt(13500000/(W*H)));
    const c=sheet(W,H,density);
    sky(c);paintScene(c);
    if(!focused && state.spread < .58){
    const rect=$('script').getBoundingClientRect();
    c.drawImage($('script'),rect.x,rect.y,rect.width,rect.height);
    const el=$('blessing'),r=el.getBoundingClientRect(),css=getComputedStyle(el);
    const size=parseFloat(css.fontSize),lh=parseFloat(css.lineHeight),ls=parseFloat(css.letterSpacing)||0;
    c.font=css.fontWeight+' '+size+'px '+css.fontFamily;
    c.fillStyle='#fff2d9';c.textAlign='center';c.textBaseline='middle';
    c.shadowBlur=8*density;c.shadowColor='#040e22';
    if('letterSpacing' in c)c.letterSpacing=ls+'px';
    const chars=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('zh').segment(el.textContent),p=>p.segment):Array.from(el.textContent),rows=[];
    let line='',limit=r.width-size*.4;
    for(const ch of chars){
      if(line&&c.measureText(line+ch).width>limit&&!/[，。、！？；：）”]/.test(ch)){rows.push(line);line=''}
      line+=ch;
    }
    if(line)rows.push(line);
    rows.forEach((line,i)=>c.fillText(line,titleX,r.top+lh*(i+.55),limit));
    }
    const blob=await new Promise(resolve=>c.canvas.toBlob(resolve,'image/png'));
    if(!blob)throw Error('empty');
    let url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download='冬夜星愿-粒子版.png';document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),45000);
    toast('贺卡已生成');
  }catch{toast('贺卡生成失败，请重试')}
  finally{$('saveBtn').disabled=false}
}
$('saveBtn').onclick=saveCard;
