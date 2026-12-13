const goals={
住宅:'我在南法的海边别墅醒来。拱门外是无边泳池，橘猫睡在橄榄树下，夕阳把客厅照成金色。',
财富:'我的第一间画廊开业了。客人刚刚买走一幅油画，阳光穿过玻璃屋顶，桌上放着一束白玫瑰。',
事业:'我在巴黎的独立设计工作室，窗前摆着丝绸、手稿和一杯咖啡。窗外刚下过雨。',
感情:'冬日的木屋里，我与爱人刚刚做完晚餐，餐桌上有两份意面，壁炉里火光轻轻跳动。',
旅行:'我站在冰岛黑沙滩上，远处有覆雪的群山，天空中第一次浮现绿色的极光。',
自由创作:''}
let category,story,idx=0,found=new Set(),pending=false;
for(let [name,text] of Object.entries(goals)){
let b=document.createElement('button');b.textContent=name;b.onclick=()=>{category=name;for(let o of $('tabs').children)o.classList.toggle('active',o===b);$('wish').value=text;$('wish').placeholder='写下想进入的世界，地点、人物、光线和你正在做的事…'};$('tabs').append(b)}
$('tabs').firstChild.click()
const demo={title:goals.住宅,demo:true,scenes:[villaImage,roomImage]}
const clues=[[[.899,.645,'找到躺椅上的橘猫','它打了个哈欠，又把头靠回了爪子上。'],[.69,.463,'看一眼落日','海平面上还留着一道金线。']],[[.293,.746,'找出茶几上的手账','你在第一页写下了今天的日期。'],[.866,.458,'寻找餐桌上的花','今天的花，是你早上从集市带回来的。']]]
function modal(s,t){$('subject').textContent=s;$('body').replaceChildren();line(t);if(!$('panel').open)$('panel').showModal()}
function line(t){let p=document.createElement('p');p.textContent=t;$('body').append(p)}
function action(t,f){let b=document.createElement('button');b.textContent=t;b.onclick=f;$('body').append(b)}
$('close').onclick=()=>$('panel').close()
function points(){return story.demo?clues[idx]:[[.32,.51,'找到一处让你安心的细节','你希望在这里多停留多久？'],[.68,.48,'留意光线从哪里来','想象一下，这一刻周围有什么声音？']]}
function hud(note){
$('pins').replaceChildren();let list=points(),left=list.findIndex((p,j)=>!found.has(idx+'-'+j))
$('progress').textContent=(story.demo?['露台','客厅'][idx]:'场景 '+(idx+1))+'　·　'+found.size+' / '+story.scenes.length*2
$('task').textContent=note||(left<0?(found.size===story.scenes.length*2?'每个瞬间都已收集，可以收藏这段旅程。':'这一处已探索完，去下一处看看。'):'拖动环看，'+list[left][2])
$('focus').textContent=left<0?'重新探索':'寻找线索'
$('focus').onclick=()=>{if(left<0){found.delete(idx+'-0');found.delete(idx+'-1');hud();return}zoom=1.6;yaw=(list[left][0]-.5)*Math.PI;pitch=(.5-list[left][1])*Math.PI/2;render()}
list.forEach(([x,y,t,msg],j)=>{let key=idx+'-'+j;if(found.has(key))return;let b=document.createElement('button');b.className='pin';b.textContent='✧';b.ariaLabel=t;b.dataset.u=x;b.dataset.v=y;b.onclick=()=>{found.add(key);hud(msg);let s=story,pos=idx;setTimeout(()=>{if(story===s&&pos===idx)hud()},3200)};$('pins').append(b)})
$('step').textContent=story.demo?(idx?'回到露台':'前往客厅'):'其他视点';render()}
async function enter(s,i=0,progress=[]){
try{await panorama(s.scenes[i]);story=s;idx=i;found=new Set(progress);$('start').hidden=true;$('play').hidden=false;document.body.classList.add('in');$('panel').close();hud()}catch{modal('画面暂时无法打开','请刷新页面或重新选择已收藏的场景。')}}
$('demo').onclick=()=>enter(demo)
$('exit').onclick=()=>{story=null;$('play').hidden=true;$('start').hidden=false;$('pins').replaceChildren();document.body.classList.remove('in');panorama(villaImage)}
$('step').onclick=()=>{if(story.demo)return enter(story,1-idx,found);modal('继续探索',story.title);story.scenes.forEach((s,i)=>action('视点 '+(i+1),()=>enter(story,i,found)));line('想去同一个世界的哪里？下一张画面会重新生成，细节可能变化。');let input=document.createElement('textarea');input.placeholder='例如，走进二楼的海景书房';$('body').append(input);action('生成下一处',()=>{if(input.value.trim())ask(story.title,input.value.trim())})}
function ask(text,next=''){
if(!text.trim())return modal('先描述一下','写下你想看到的地方，或挑选一个主题。')
if(pending)return modal('正在生成','上一幅场景完成后即可继续。')
modal('生成写实视点',text+' '+next);line('将把这段描述发给 Puter，使用你的账号调用 GPT Image 2 生成一张宽幅图。需要登录并消耗额度，可能收费。请勿输入隐私信息。')
action('取消',()=>$('panel').close());action('确认生成一张',()=>create(text,next))}
$('generate').onclick=()=>ask($('wish').value)
function sdk(){if(window.puter)return Promise.resolve();return new Promise((resolve,reject)=>{let s=document.createElement('script');s.src='https://js.puter.com/v2/';s.onload=resolve;s.onerror=reject;document.head.append(s);setTimeout(reject,16000)})}
async function create(text,next){
if(pending)return;pending=true;let base=story;modal('正在连接 Puter','请保持页面打开。')
try{await sdk();if(!puter.auth.isSignedIn()){await new Promise((ok,fail)=>{modal('登录后继续','请允许打开 Puter 登录窗口。');action('登录 Puter',()=>puter.auth.signIn().then(ok,fail));$('panel').addEventListener('close',fail,{once:true})})}
if(!puter.auth.isSignedIn())throw Error()
modal('正在生成','请稍候，生成期间可以关闭此面板，但请勿刷新网页。')
let img=await puter.ai.txt2img('Photorealistic first-person wide 180-degree cylindrical panorama, exact 2:1, immersive editorial photography, natural materials, physically plausible light. Horizon at middle. No text, no collage, no overlay. World description: '+text+(next?' Move camera to this new location within that same world: '+next:''),{model:'gpt-image-2',quality:'medium',ratio:{w:2,h:1}})
await img.decode();let c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);let src=c.toDataURL('image/jpeg',.94)
let s=next?{...base,scenes:[...base.scenes,src]}:{title:text,scenes:[src]};await enter(s,s.scenes.length-1,next?found:[])
}catch{modal('没有打开新画面','请检查 Puter 连接、登录窗口和额度。若已经提交请求，请先核对用量，避免重复扣费。');action('免费试玩',()=>enter(demo))}finally{pending=false}}
function database(){return new Promise((ok,no)=>{let r=indexedDB.open('reverie-worlds',1);r.onupgradeneeded=()=>r.result.createObjectStore('worlds',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=no})}
async function data(method,arg){let db=await database();return new Promise((ok,no)=>{let tx=db.transaction('worlds','readwrite'),r=tx.objectStore('worlds')[method](arg);tx.oncomplete=()=>{db.close();ok(r.result)};tx.onabort=no})}
$('keep').onclick=async()=>{try{story.id??=Date.now();await data('put',{id:story.id,s:story.demo?null:story,i:idx,f:[...found]});hud('已收藏到此浏览器，可从「我的世界」继续。')}catch{hud('本机存储空间不足或不可用。')}}
$('shelf').onclick=async()=>{try{let all=await data('getAll');modal('我的世界',all.length?'保存在当前浏览器。':'探索时点击「收藏」，下次就能从这里继续。');for(let {id,s,i,f} of all.reverse()){line((s||demo).title);action('继续探索',()=>enter(s||demo,i,f));action('删除',async()=>{await data('delete',id);$('shelf').click()})}}catch{modal('无法读取','请允许浏览器本地存储。')}}
window.onkeydown=e=>{if($('panel').open||e.target.tagName==='TEXTAREA')return;let k=e.key;if(k==='ArrowLeft')yaw-=.12;if(k==='ArrowRight')yaw+=.12;if(k==='ArrowUp')pitch+=.1;if(k==='ArrowDown')pitch-=.1;render()}
panorama(villaImage)
