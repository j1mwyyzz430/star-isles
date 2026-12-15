export function tuning(note){
const $=id=>document.getElementById(id),panel=$('panel'),key='star-isles.a02.saved'
const spec={walk:['慢走速度',2.45,1,4,.05],run:['奔跑速度',6.7,4,10,.1],acc:['加速反應',10,3,24,1],stop:['停止慣性（秒）',.09,.03,.4,.01],turn:['轉身反應',16,4,32,1],height:['跳高',1.44,.65,2.5,.01],time:['滯空（秒）',.81,.45,1.35,.01],swing:['動作幅度',1,.2,1.4,.05],lean:['前傾程度',1,0,1.8,.05],distance:['鏡頭距離',7.7,4,13,.1],eye:['鏡頭焦點高度',1.58,1,2.5,.02],follow:['鏡頭追蹤反應',13,4,25,1],swim:['游泳速度',4.7,2,8,.1]}
let conf={},defaults={}
panel.innerHTML='<div id="tools">手感試驗　<button id="quick">輕快</button> <button id="restore">預設</button> <button id="close">收起</button></div><section></section><footer><button id="save">記錄</button><button id="load">讀取</button><button id="copy">複製回報</button></footer><textarea id="report" hidden readonly rows="6"></textarea>'
for(const [k,[name,value,min,max,step]] of Object.entries(spec)){
 defaults[k]=value
 let row=document.createElement('label')
 row.innerHTML=name+'<output></output><input type="range" min="'+min+'" max="'+max+'" step="'+step+'">'
 panel.querySelector('section').append(row)
 let el=row.querySelector('input')
 el.id='t-'+k
 el.oninput=()=>{conf[k]=Number(el.value);row.querySelector('output').value=el.value;$('report').hidden=true}
}
function apply(o){for(let k in defaults){let el=$('t-'+k);el.value=o[k]??defaults[k];el.oninput()}}
apply(defaults)
$('quick').onclick=()=>apply({...defaults,acc:19,stop:.045,turn:24,time:.68,run:7.4,swing:1.18})
$('restore').onclick=()=>apply(defaults)
$('gear').onclick=()=>$('panel').hidden=!panel.hidden
$('close').onclick=()=>panel.hidden=true
$('save').onclick=()=>{try{localStorage.setItem(key,JSON.stringify(conf));note('已在此裝置記錄一組設定')}catch{note('請改用複製回報')}}
$('load').onclick=()=>{try{let data=JSON.parse(localStorage.getItem(key));if(data){apply(data);note('已讀取')}else note('未有記錄')}catch{note('未能讀取')}}
$('copy').onclick=async()=>{const text='Star Isles A02 · '+$('ratio').textContent+' · '+$('place').textContent+'\n'+JSON.stringify(conf)
let el=$('report');el.hidden=false;el.value=text;el.select()
try{await navigator.clipboard.writeText(text);note('已複製設定')}catch{el.scrollIntoView();note('請長按複製設定')}}
return conf
}
