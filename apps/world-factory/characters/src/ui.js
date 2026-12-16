export const $=id=>document.getElementById(id)
export const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const two=n=>String(n).padStart(2,'0')
const paths={
 map:'<path d="M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17M15 5v17"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 book:'<path d="M4 4h14a2 2 0 0 1 2 2v15H6a2 2 0 0 1-2-2zM5 17h15M8 4v13M12 8h4"/>',
 photo:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
 fly:'<path d="m2 10 20-8-8 20-3-9zM11 13 22 2"/>',
 view:'<path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.4"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 5 2.2Q12 12 12 14m0 3v.1"/>',
 bag:'<path d="M5 8h14l2 13H3zM9 10V5a3 3 0 1 1 6 0v5"/>',
 star:'<path d="M12 1 15 9 23 12 15 15 12 23 9 15 1 12 9 9Z"/>',
 quit:'<path d="M5 5l14 14M19 5 5 19"/>',
 fullscreen:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 rand:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8v.2m8-.2v.2m-4 3.8v.2m-4 3.8v.2m8-.2v.2" stroke-width="3"/>',
 back:'<path d="m10 5-7 7 7 7M4 12h17"/>',
 train:'<rect x="5" y="2" width="14" height="16" rx="3"/><path d="M6 10h12M8 14h1m6 0h1M9 18l-4 4m10-4 4 4"/>'
}
export const ico=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(paths[k]||paths.star)+'</svg>'
export const btn=(txt,act,cls='',icon='')=>'<button class="'+cls+'" data-do="'+act+'">'+(icon?ico(icon):'')+txt+'</button>'
export const circle=(title,act,icon=act,key='')=>'<button class="circle" data-do="'+act+'" title="'+title+(key?' ['+key+']':'')+'" aria-label="'+title+'">'+ico(icon)+'</button>'
export const logo='<div class="logo"><div>海梦星城</div><span>✦</span><em>DREAMSEA &nbsp; STAR &nbsp; CITY</em></div>'
export function base(){
 $('ui').innerHTML='<div id="page"></div><div id="labels"></div><div id="overlay"></div><aside id="toast"></aside><div id="flash"></div>'
}
export function landing(saved){
 $('page').innerHTML='<div class="splash">'+logo+'<div class="spotTop">'+circle('切换远景','sweep','view')+circle('全屏','full','fullscreen')+circle('操作说明','help')+'</div><div class="landing">'+btn(saved?'继续旅程':'进入星城','start','enter','star')+btn('角色工作室','editor','make','user')+'</div><div class="foot"><span>TAOWIND &nbsp; / &nbsp; '+(saved?'本地存档':'自由探索')+'</span>'+btn('切换航拍','sweep','','view')+'</div></div>'
}
export function hud(){
 $('page').innerHTML='<div id="hud"><div class="topL"><button id="compass" data-do="map" title="群岛地图 M"><canvas id="mini" width="292" height="292"></canvas><i>N</i></button><div class="where"><strong id="district"></strong><span id="status"></span></div></div><div class="spotTop">'+circle('群岛地图','map','map','M')+circle('角色工作室','editor','user','C')+circle('居民手册','people','book','J')+circle('随身背包','bag','bag','B')+circle('摄影','photo','photo','P')+circle('操作说明','help','help','?')+'</div><div id="quest"></div><div id="prompt"></div><div class="controls" id="tips"></div><div class="spotBottom">'+circle('视角','view','view','V')+circle('飞行','fly','fly','F')+circle('音乐','audio','mute')+'</div><div id="stick"><i></i></div><div id="updown">'+btn('↑','rise')+btn('↓','sink')+'</div></div>'
}
export function head(title,sub='DREAMSEA STAR CITY'){return '<div class="head"><div><small>'+sub+'</small><h2>'+title+'</h2></div>'+circle('关闭','close','quit')+'</div>'}
export const tag=t=>'<span class="tag">'+t+'</span>'
export const row=t=>'<div class="row">'+t+'</div>'
export const block=(s)=>'<div class="copy">'+s+'</div>'
export const hint=(s)=>'<p class="hint">'+s+'</p>'
