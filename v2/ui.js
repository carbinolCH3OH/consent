'use strict';
const $=id=>document.getElementById(id);
const main=$('content'),glass=$('glass'),overlay=$('overlay');
const shapes={
 play:'<path fill="currentColor" stroke="none" d="M5 2v20l16-10z"/>',
 book:'<path d="M12 6C9 4 5 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15"/>',
 close:'<path d="m5 5 14 14M5 19 19 5"/>',
 check:'<path d="m3 12 6 6L21 5"/>',
 archive:'<path d="M2 4h20v5H2zM4 9v12h16V9m-11 4h6"/>',
 on:'<path d="M2 9h4l5-5v16l-5-5H2zM15 8q4 4 0 8m3-11q7 7 0 14"/>',
 off:'<path d="M2 9h4l5-5v16l-5-5H2zM16 9l6 6m0-6-6 6"/>',
 menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
 file:'<path d="M5 2h10l4 4v16H5zM14 2v5h5M8 11h8m-8 4h8m-8 4h5"/>',
 heart:'<path fill="currentColor" stroke="none" d="M12 22 2 12V5h2V3h6v2h4V3h6v2h2v7z"/>',
 money:'<rect x="1" y="5" width="22" height="14" rx="1"/><circle cx="12" cy="12" r="3.7"/><path d="M4 12h1m14 0h1"/>',
 bulb:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9zm0 3h6m-5 3h4"/>',
 eye:'<path d="M1 12Q12-5 23 12 12 29 1 12Z"/><circle cx="12" cy="12" r="4"/>',
 head:'<path d="M8 22v-4H4v-5H2l3-5C6 0 18-1 21 8q2 6-4 10v4M10 7q2-3 5 0 4 2 0 5-4 2-5-1T13 9"/>',
 bowl:'<path d="M2 11h20c0 12-20 12-20 0zm6 10h8M7 8Q9 6 7 4m5 4q2-2 0-5m5 5q2-2 0-4"/>',
 air:'<path d="M2 8h13a3 3 0 1 0-3-3M1 12h18a3 3 0 1 0-3-3M3 16h9a3 3 0 1 1-3 3"/>',
 phone:'<path d="M3 3h5l2 6-3 2q2 4 6 6l2-3 6 2v5C12 24 0 12 3 3Zm10 0q7 1 8 8m-8-4q3 0 4 4"/>',
 ticket:'<path d="M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM15 5v2m0 4v2m0 4v2"/>',
 people:'<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0m0-17a4 4 0 0 1 0 8m2 2q5 1 5 7"/>',
 trash:'<path d="M2 6h20M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7"/>',
 door:'<path d="M3 21h18M5 21V3h14v18m-4-9h1"/>',
 down:'<path d="m4 9 8 8 8-8"/>',
 history:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6m3-4v6l4 2"/>',
 reset:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+shapes[k]+'</svg>';
const button=(act,label,sym,cl='btn')=>'<button class="'+cl+'" data-do="'+act+'">'+(sym?icon(sym):'')+label+'</button>';
const key='ward7-pages-v2-'+location.pathname.replace(/index[.]html$/,'');
let store={done:[],run:0,current:null,sound:false};
let local=true;
try{let v=JSON.parse(localStorage.getItem(key));if(v&&v.done&&Array.isArray(v.done))store=v}catch{local=false}
function save(){try{localStorage.setItem(key,JSON.stringify(store))}catch{local=false}}
let state=null,ac=null,prevFocus=null,mode='',lock=0;
function soundLabel(){
 $('sound').innerHTML=icon(store.sound?'on':'off')+'<span>'+(store.sound?'ON':'OFF')+'</span>';
 $('sound').setAttribute('aria-label',store.sound?'効果音を切る':'効果音を入れる');
 $('sound').setAttribute('aria-pressed',String(store.sound));
}
function fx(kind){
 if(!store.sound)return;
 try{
 ac=ac||new (window.AudioContext||window.webkitAudioContext)();
 if(ac.state==='suspended')ac.resume();
 const t=ac.currentTime,alarm=kind==='bad',dur=alarm?.32:kind==='ok'?.13:.048;
 const o=ac.createOscillator(),gain=ac.createGain();
 o.type=alarm?'sawtooth':kind==='ok'?'sine':'triangle';o.frequency.setValueAtTime(alarm?112:kind==='ok'?780:530,t);o.frequency.exponentialRampToValueAtTime(alarm?36:kind==='ok'?470:160,t+dur);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(alarm?.04:.085,t+.006);gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(gain);gain.connect(ac.destination);o.start();o.stop(t+dur+.01);
 }catch{}
}
function closeLayer(){
 if(!mode)return;
 mode='';overlay.hidden=true;overlay.innerHTML='';main.inert=false;document.querySelector('header').inert=false;
 if(prevFocus?.isConnected)prevFocus.focus({preventScroll:true});prevFocus=null;
}
function layer(type,title,body){
 if(!mode)prevFocus=document.activeElement;
 mode=type;overlay.hidden=false;main.inert=true;document.querySelector('header').inert=true;
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label',title);
 overlay.innerHTML='<div class="bar"><h2>'+title+'</h2>'+button('close','閉じる','close','bare')+'</div><div class="scroll pop" tabindex="0">'+body+'</div>';
 overlay.querySelector('button').focus({preventScroll:true});
}
function help(){
 layer('help','遊び方',`<div class="help">
 <section><h3>第七病棟から退院する</h3><p>あなたの受付番号は 0716。全３６種類から毎回選ばれる１８件の規約に答え、退院費８０万円を用意してください。元の自分のまま、迎えの人に会えれば最高の結末です。</p></section>
 <section><h3>同意する ／ 同意しない</h3><p>規約は書かれた通りに実行されます。断ると受けられなくなるサービスもあります。長い書面は、本文をスクロールして読めます。</p></section>
 <section><h3>体力と契約履歴</h3><p>体力はハート３つ。０になると審査が終了します。片眼になったときは本文下の視線ボタンで、読む側を切り替えられます。画面下の「契約履歴」では、回答済みの規約や受け取ったものを確認できます。</p></section>
 <section><h3>何度でも挑戦できます</h3><p>特定の契約を結ぶと、次の規約から１件３０秒の制限がつきます。時間切れの処理も規約次第です。メニュー・履歴・結果の表示中は時計が止まります。回答はやり直せませんが、最初から遊び直せます。周回すると順番や条文が変わります。</p></section>
 <small>本作はフィクションです。契約や請求はゲーム内だけのものです。${local?'進行と結末はこのブラウザに自動保存されます。':'この環境では、閉じると進行と結末は保存されません。'}</small></div>`);
}
function archive(){
 layer('archive','結末記録　'+pad(store.done.length)+' / 09',titles.map((name,i)=>store.done.includes(i)?button('show'+i,'<span class="num">'+pad(i+1)+'</span><strong>'+name+'</strong>'+icon('book'),null,'entry'):'<div class="entry locked"><span class="num">'+pad(i+1)+'</span><strong>？？？？</strong>'+icon('lock')+'</div>').join(''));
}
function historyView(){
 let s=state;
 const data=s.memory?s.log.map((r,i)=>`<article class="log"><div class="row"><h3>${pad(i+1)}　${r.title}</h3><small>${r.timeout?'期限・':''}${r.reversed?'反転・':''}${r.yes?'同意':'拒否'}</small></div><p>${r.headline}　${r.changes.map(c=>c.label).join(' ／ ')}</p><details><summary>規約と結果を読む</summary><div>${r.text.replaceAll('#','')}\n\n${r.story}</div></details></article>`).reverse().join('')||'<p>まだ回答はありません。</p>':'<p class="warning">閲覧権は当院に移管されました。</p><p>個人情報の規約により、記憶の返還まで履歴は閲覧できません。</p>';
 layer('log','契約履歴','<div class="help"><h3>受付番号 0716</h3><p>体力 '+s.hp+' / 3　 残高 '+yen(s.cash)+'<br>'+[s.light?'点灯中':'非常灯',s.eye?'両眼あり':'右眼なし',s.memory?'記憶あり':'記憶に欠落',s.ticket?'引換券あり':'',s.proxy?'複製が退院予定':'',(s.deck?s.bill!=null:s.call&&s.log.length<9)?'通話料の請求待ち':'',s.timed?'30秒制限（期限後は'+(s.flags.auto?'同意':'拒否')+'）':'',s.reverse?'左右入替':'',s.invert?'代理署名 残り'+s.invert+'件':'',s.rent?'貸与料３万円／件':''].filter(Boolean).join(' ／ ')+'</p>'+data+'</div>');
}
function menu(){
 layer('menu','メニュー','<div class="menu">'+button('close','審査に戻る','play','btn primary')+button('help','遊び方','book')+button('archive','結末記録','archive')+button('home','タイトルへ戻る')+button('restart','最初からやり直す','reset')+'</div>');
}
function home(){
 stopWatch();closeLayer();state=null;$('menu').hidden=true;main.className='';
 main.innerHTML=`<section class="home">
  <div class="illustration" aria-hidden="true"><div class="ruler">+<i></i>+</div><div class="bracket"></div><div class="eye"></div></div>
  <h1>同意しますか<span>？</span></h1>
  <p class="motto">規約は、一字一句その通りに執行されます。</p>
  <div class="buttons">${button('start',store.current?'続きから':'ゲーム開始','play','btn primary')}${button('help','遊び方','book')}</div>
 </section><footer><div class="serial"><i></i>${store.current?button('restart','最初から','reset',''):'ID : 0716  ·  V2'}</div>${button('archive','結末記録 <strong>'+pad(store.done.length)+' / 09</strong>','archive','')}</footer>`;
}
function hud(s){
 let n=s.i+1,total=s.deck?.length||12;
 return `<div class="hud"><div class="meter"><i style="--v:${n/total*100}%"></i>FILE ${pad(n)} / ${total}</div><div class="group"><div class="stat" aria-label="体力 ${s.hp}"><em>体力</em><div class="heart">${[1,2,3].map(n=>'<span class="'+(n>s.hp?'off':'')+'">'+icon('heart')+'</span>').join('')}</div></div><div class="stat ${s.cash<0?'loss':''}"><em>残高</em><b>${yen(s.cash)}</b></div></div></div>`;
}
function foot(s){
 const t=[!s.light?'非常灯':'',!s.eye?'右眼なし':'',!s.memory?'記憶欠落':'',s.ticket?'引換券':''].filter(Boolean);
 return '<footer class="gamefoot"><div class="trail">'+(t.length?t.join('・'):icon('door')+'退院費 ¥800,000')+'</div>'+button('log','契約履歴','history','')+'</footer>';
}
function scrollCheck(){
 const doc=$('doc');if(!doc)return;
 const long=doc.scrollHeight>doc.clientHeight+3,more=doc.scrollTop+doc.clientHeight<doc.scrollHeight-3;
 $('cue').hidden=!long||!more;$('done').hidden=!long||more;
}
const observer=new ResizeObserver(scrollCheck);
function draw(){
 stopWatch();closeLayer();observer.disconnect();let s=state;
 $('menu').hidden=s.phase==='end';
 main.className=(!s.light?'dim ':'')+(!s.eye?'one':'');
 if(s.phase==='read'){
  let c=contract(s);
  if(s.i===0)c.note='目が覚めると、手首に「0716」のタグ。扉には「退院費 80万円」と書かれている。';
  const mods=[s.invert?'代理署名で回答反転・残り'+s.invert+'件':'',s.rent?'貸与料 −３万円':'',s.timed?'期限後は'+(s.flags.auto?'同意':'拒否'):''].filter(Boolean);
  main.innerHTML=hud(s)+`<article class="paper pop"><div class="tag">${icon('file')} ${mods.length?mods.join(" ／ "):"第七病棟　利用規約　第"+pad(s.i+1)+"号"}</div><h2>${c.title}</h2><div class="reading"><div class="doc scroll" id="doc" tabindex="0" aria-label="規約本文">${c.note?'<p class="note">'+c.note+'</p>':''}${c.text.split('\n').map(line=>line.startsWith('#')?'<h3>'+line.slice(1)+'</h3>':'<p>'+line+'</p>').join('')}</div></div><div class="scrollcue">${!s.eye?button('gaze','視線を右へ','eye','gaze'):''}<button id="cue" data-do="scroll" hidden>${icon('down')}下に続く</button><span id="done" hidden>―　以上　―</span></div></article><div class="actions ${s.reverse?'reversed':''}">${button('no','同意しない','close')}${button('yes','同意する','check','btn primary')}</div>`+foot(s);
  $('doc').addEventListener('scroll',scrollCheck);observer.observe($('doc'));scrollCheck();if(s.timed)startWatch();
 }else if(s.phase==='result'){
  const r=s.log.at(-1);
  main.innerHTML=hud(s)+`<div class="result scroll pop"><section class="receipt"><div class="sigil ${r.bad?'warning':''}">${icon(r.icon)}</div><div class="tag">第${pad(s.i+1)}号　／　${r.yes?'同意':'拒否'}</div><h2 class="${r.bad?'warning':''}">${r.headline}</h2><p>${r.story}</p><div class="changes">${r.changes.map(x=>'<span class="'+(x.neg?'warning':'')+'">'+x.label+'</span>').join('')}</div></section></div><div class="actions">${button('next',s.end===null?'次の規約へ':'結末を見る',null,'btn primary')}</div>`+foot(s);
  if(r.damage){glass.classList.remove('alert');void glass.offsetHeight;glass.classList.add('alert')}
 }else{
  main.className='';
  main.innerHTML='<div class="result scroll pop">'+endingBody(s.end,true)+'</div><footer>'+button('home','タイトルへ',null,'')+button('log','契約履歴','history','')+'</footer>';
 }
}
function endingBody(i,live=false){
 return `<section class="endbody"><div class="hall ${i<5?'bad':''}"></div><div class="tag">END ${pad(i+1)} / 09 ${live&&state.fresh?'　NEW':''}</div><h2>${titles[i]}</h2><p>${endings[i]}</p><div class="buttons">${live?button('new','もう一度','reset','btn primary'):''}${button('archive','結末記録','archive')}</div></section>`;
}
function commit(s){
 state=s;
 if(state.phase==='end'){
  state.fresh=!store.done.includes(state.end);
  if(state.fresh)store.done.push(state.end);
  store.current=null;
 }else store.current=state;
 save();draw();
}
let watchId=null,lastTick=0,lastSaved=0;
const rec=document.querySelector('.rec');
function answer(input,timeout=false){
 const out=decide(state,input,timeout);
 commit(out);
 lock=performance.now()+270;
 fx(out.log.at(-1).damage?'bad':'ok');
}
function stopWatch(){
 clearInterval(watchId);watchId=null;
 rec.className='rec';rec.innerHTML='<i></i>REC';
}
function startWatch(){
 lastTick=lastSaved=performance.now();
 rec.className='rec ticking';
 rec.textContent='00:'+pad(Math.ceil(state.remaining/1000));
 watchId=setInterval(tick,80);
}
function tick(){
 if(watchId===null||!state?.timed||state.phase!=='read')return false;
 const now=performance.now(),dt=now-lastTick;lastTick=now;
 if(mode||document.hidden)return false;
 state.remaining=Math.max(0,state.remaining-dt);
 const secs=Math.ceil(state.remaining/1000);
 rec.textContent='00:'+pad(secs);rec.classList.toggle('urgent',secs<=8);
 if(!secs){answer(state.flags.auto,true);return true}
 if(now-lastSaved>1000){lastSaved=now;save()}
 return false;
}
document.addEventListener('visibilitychange',()=>{lastTick=performance.now();if(document.hidden&&watchId!==null)save()});
window.addEventListener('pagehide',()=>{if(watchId!==null)save()});
function start(){commit(initial(store.run++))}
document.addEventListener('click',e=>{
 let b=e.target.closest('button[data-do]');if(!b)return;
 let a=b.dataset.do;
 if(['yes','no','next'].includes(a)){
  if(performance.now()<lock)return;
  lock=performance.now()+270;
 }
 if(a==='sound'){store.sound=!store.sound;soundLabel();save()}
 if(a==='yes'||a==='no'){
  if(state?.phase!=='read')return;
  if(state.timed&&tick())return;answer(a==='yes');return;
 }
 fx('tap');
 switch(a){
 case 'start':if(store.current)commit(store.current);else start();break;
 case 'next':if(state?.phase==='result')commit(advance(state));break;
 case 'close':closeLayer();break;
 case 'home':if(watchId!==null)save();home();break;
 case 'log':historyView();break;
 case 'help':help();break;
 case 'archive':archive();break;
 case 'menu':menu();break;
 case 'new':start();break;
 case 'restart':layer('restart','最初からやり直す','<div class="help"><p>進行中の回答を破棄します。集めた結末は残ります。</p><div class="menu">'+button('new','やり直す','reset','btn primary')+button('close','キャンセル')+'</div></div>');break;
 case 'gaze':{
   const right=main.classList.toggle('lookRight');
   b.innerHTML=icon('eye')+(right?'視線を左へ':'視線を右へ');
   b.setAttribute('aria-pressed',String(right));break;
  }
 case 'scroll':$('doc')?.scrollBy({top:$('doc').clientHeight*.8,behavior:'smooth'});break;
 default:if(a.startsWith('show'))layer('detail','結末記録',endingBody(Number(a.slice(4))));
 }
});
document.addEventListener('keydown',e=>{
 if(!mode&&$('doc')&&!state.eye&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();if((e.key==='ArrowRight')!==main.classList.contains('lookRight'))document.querySelector('.gaze').click()}
 if(e.key==='Escape'){if(mode)closeLayer();else if(state?.phase!=='end'&&state)menu()}
 if(!mode&&$('doc')&&['PageUp','PageDown','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();$('doc').scrollBy(0,(e.key.includes('Up')?-1:1)*(e.key.startsWith('Page')?$('doc').clientHeight*.85:55))}
});
$('menu').innerHTML=icon('menu');soundLabel();home();
