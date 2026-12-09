'use strict';
const $ = id => document.getElementById(id);
const dayMs = 86400000;
const hourMs = 3600000;
const phaseNames = ['Trăng mới', 'Thượng huyền', 'Trăng tròn', 'Hạ huyền'];
const betweenNames = ['Trăng lưỡi liềm', 'Trăng khuyết đang lớn', 'Trăng khuyết đang tàn', 'Lưỡi liềm cuối tháng'];
const descriptions = [
  'Mặt hướng về Trái Đất gần như chìm trong bóng tối. Một tuần trăng mới bắt đầu.',
  'Nửa phải của đĩa trăng sáng lên. Phần sáng tiếp tục lớn dần trong những đêm tới.',
  'Gần như toàn bộ mặt hướng về Trái Đất được Mặt Trời chiếu sáng.',
  'Mặt Trăng đi qua phần tư cuối của chu kỳ. Phần được chiếu sáng đang thu hẹp.'
];
const betweenText = [
  'Một lưỡi sáng mảnh xuất hiện ở rìa trăng và lớn dần sau mỗi đêm.',
  'Hơn nửa đĩa trăng đã sáng. Mặt Trăng đang tiến gần đến kỳ trăng tròn.',
  'Sau đêm trăng tròn, đường ranh sáng tối dần lấn qua bề mặt Mặt Trăng.',
  'Phần sáng chỉ còn một lưỡi liềm mảnh trước khi tuần trăng mới bắt đầu.'
];
const phases = MOON_DATA.phases.map(([iso, q]) => ({date:new Date(iso), q, name:phaseNames[q]}));
const eclipses = MOON_DATA.eclipses.map(([iso, name]) => ({date:new Date(iso), q:2, name, eclipse:true}));
const events = [...phases, ...eclipses].sort((a,b) => a.date-b.date);
const pad = x => String(x).padStart(2,'0');
const dateKey = d => [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const clock = d => d.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});
const number = n => n.toLocaleString('vi-VN',{maximumFractionDigits:1});
let selected = null, activeHour = '', lastRender = '';
const supportedYears = {2026:'a005500/a005587',2027:'a005600/a005691'};

function situation(d) {
  const nextIndex = phases.findIndex(e => e.date > d);
  const last = nextIndex > 0 ? phases[nextIndex-1] : null;
  const next = phases[nextIndex];
  const mean = (((d-Date.UTC(2000,0,6,18,14))/dayMs)%29.530588+29.530588)%29.530588;
  let turn = mean/29.530588;
  if (last && next) turn = (last.q + (d-last.date)/(next.date-last.date))/4;
  const newMoon = phases.filter(e => !e.q && e.date<=d).at(-1);
  const nearby = [last,next].find(e=> e && Math.abs(d-e.date)<dayMs*.55);
  const quadrant = Math.floor(turn*4)%4;
  const data = MOON_DATA.frames[d.toISOString().slice(0,13)];
  const exact = Boolean(data);
  return {phase:nearby?.name ?? betweenNames[quadrant],
    desc:nearby ? descriptions[nearby.q] : betweenText[quadrant],
    age:exact ? data.age : last && newMoon ? (d-newMoon.date)/dayMs : mean,
    percent:exact ? data.phase : (1-Math.cos(turn*2*Math.PI))*50,
    waxing:turn<.5, exact};
}
const texture = new Image();
texture.src='assets/surface.jpg';
texture.onload=()=>{if(currentState) drawDisc(currentState)};
let currentState;
function drawDisc(state){
  const canvas=$('disc'), ctx=canvas.getContext('2d'), size=canvas.width;
  const radius=size*.45, shade=ctx.createImageData(size,size);
  const sz=2*state.percent/100-1, sx=(state.waxing?1:-1)*Math.sqrt(Math.max(0,1-sz*sz));
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){
    const u=(x-size/2)/radius, v=(y-size/2)/radius, squared=u*u+v*v;
    if(squared>1) continue;
    const light=Math.max(0,u*sx+Math.sqrt(1-squared)*sz);
    const i=4*(size*y+x), level=32+215*Math.pow(light,.55);
    shade.data[i]=level;shade.data[i+1]=level+5;shade.data[i+2]=level+10;shade.data[i+3]=255;
  }
  ctx.putImageData(shade,0,0);
  if(texture.complete && texture.naturalWidth){
    ctx.save();ctx.beginPath();ctx.arc(size/2,size/2,radius,0,2*Math.PI);ctx.clip();
    ctx.globalCompositeOperation='multiply';
    ctx.drawImage(texture,0,0,size,size);ctx.restore();
  }
}
function setImage(d,state){
  const iso=d.toISOString().slice(0,13);
  if(iso===activeHour)return;
  activeHour=iso;currentState=state;drawDisc(state);
  const img=$('photo'), fallback=$('disc');
  img.hidden=true;fallback.hidden=false;
  $('credit').textContent='Mô phỏng pha · địa hình NASA';
  const localFrame='2026-12-09T14';
  function display(src,label){
    const candidate=new Image();
    candidate.onload=()=>{
      if(activeHour!==iso)return;
      img.src=src;img.hidden=false;fallback.hidden=true;
      img.style.filter=state.percent<2?'brightness(2.5)':'none';
      $('credit').textContent=label;
    };
    candidate.onerror=()=>{
      if(activeHour!==iso || iso.slice(0,10)!==localFrame.slice(0,10) || src.startsWith('assets/'))return;
      display('assets/2026-12-09-14.jpg','NASA SVS · 14:00 UTC · 09/12');
    };
    candidate.src=src;
  }
  const year=d.getUTCFullYear(), catalog=supportedYears[year];
  if(catalog && !state.exact){
    fetch('https://svs.gsfc.nasa.gov/api/dialamoon/'+iso+':00', {signal:AbortSignal.timeout(9000)})
      .then(response=>response.ok ? response.json() : null)
      .then(record=>{
        if(!record || !Number.isFinite(record.phase) || !Number.isFinite(record.age))return;
        MOON_DATA.frames[iso]={phase:record.phase,age:record.age};
        if(activeHour===iso){
          currentState=situation(d);drawDisc(currentState);
          lastRender='';render();
        }
      }).catch(()=>{ /* Keep the locally calculated values when offline. */ });
  }
  if(iso===localFrame) display('assets/2026-12-09-14.jpg','NASA SVS · 14:00 UTC');
  else if(catalog){
    const frame=1+Math.floor((d-Date.UTC(year,0,1))/hourMs);
    display('https://svs.gsfc.nasa.gov/vis/a000000/'+catalog+'/frames/730x730_1x1_30p/moon.'+String(frame).padStart(4,'0')+'.jpg','NASA SVS · '+pad(d.getUTCHours())+':00 UTC');
  }
}
function starField(){
  const c=$('stars'),ctx=c.getContext('2d'),w=c.width=c.clientWidth*1.5,h=c.height=c.clientHeight*1.5;
  let seed=627;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<w*h/3100;i++){
    const x=rand()*w,y=rand()*h,r=.3+rand()*1.1;
    ctx.fillStyle='rgba(206,233,235,'+(.15+.5*rand())+')';
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    if(i%47===0){ctx.fillRect(x-4,y-.5,8,1);ctx.fillRect(x-.5,y-4,1,8)}
  }
}
function eventRow(e,clickable=false){
  const row=document.createElement('div');row.className='row';
  const icon=document.createElement('i');icon.className='glyph q'+e.q;icon.ariaHidden='true';
  const name=document.createElement(clickable?'button':'span');name.textContent=e.name;
  if(clickable)name.onclick=()=>choose(dateKey(e.date));
  const t=document.createElement('time');t.dateTime=e.date.toISOString();
  t.textContent=pad(e.date.getDate())+'/'+pad(e.date.getMonth()+1)+' · '+clock(e.date);
  row.append(icon,name,t);return row;
}
function render(){
  const now=new Date();$('clock').textContent=now.toLocaleTimeString('vi-VN');
  const d=selected?new Date(selected+'T12:00:00'):now;
  const stamp=d.toISOString().slice(0,16)+(selected||'live')+d.getTimezoneOffset();
  if(stamp===lastRender)return;
  lastRender=stamp;
  const key=dateKey(d), state=situation(d);
  $('title').textContent=selected?'Mặt Trăng theo ngày':'Mặt Trăng hôm nay';
  $('date').textContent=d.toLocaleDateString('vi-VN',{weekday:'short',day:'numeric',month:'long',year:'numeric'});
  $('phase').textContent=state.phase;$('description').textContent=state.desc;
  $('lit').innerHTML=(state.exact?'':'≈ ')+number(state.percent)+' <em>%</em>';
  $('age').innerHTML=(state.exact?'':'≈ ')+number(state.age)+' <em>ngày</em>';
  setImage(d,state);
  const today=events.filter(e=>dateKey(e.date)===key);
  const group=$('todayEvents');group.replaceChildren();
  const inCatalog=key>='2026-01-01' && key<='2027-12-31';
  if(!today.length){
    const h=document.createElement('h3');h.textContent=inCatalog?'Giữa hai kỳ trăng':'Ngoài phạm vi lịch';
    const p=document.createElement('p');p.textContent=inCatalog?'Hôm nay không có mốc pha chính hay cực đại nguyệt thực trong lịch.':'Lịch pha và nguyệt thực bao phủ năm 2026–2027.';
    group.append(h,p);
  }
  for(const e of today){
    const h=document.createElement('h3');h.textContent=e.name;
    const p=document.createElement('p');p.textContent=e.eclipse?'Thời điểm cực đại trên toàn cầu. Khả năng quan sát tùy nơi.':['Bắt đầu một chu kỳ Mặt Trăng.','Mốc một phần tư của tuần trăng.','Đĩa trăng đạt pha tròn.','Mốc ba phần tư của tuần trăng.'][e.q];
    const t=document.createElement('span');t.className='eventtime';t.textContent=clock(e.date)+' · giờ địa phương';
    group.append(h,p,t);
  }
  const upcoming=events.filter(e=>e.date>d).slice(0,3);
  $('upcoming').replaceChildren(...upcoming.map(e=>eventRow(e,true)));
  if(!upcoming.length)$('upcoming').textContent='Đã đến cuối lịch đã lưu.';
  $('zone').textContent='Giờ địa phương · '+Intl.DateTimeFormat().resolvedOptions().timeZone;
}
function choose(key){
  selected=key===dateKey(new Date())?null:key;
  $('almanac').close();lastRender='';render();
}
function monthList(){
  const key=$('chosen').value;
  const entries=key?events.filter(e=>dateKey(e.date).slice(0,7)===key.slice(0,7)):[];
  $('monthlist').replaceChildren(...entries.map(e=>eventRow(e,true)));
  if(!entries.length)$('monthlist').textContent='Chưa có sự kiện trong lịch tháng này.';
}
function openCalendar(){
  $('chosen').value=selected||dateKey(new Date());monthList();$('almanac').showModal();
}
$('pick').onclick=openCalendar;$('calendar').onclick=openCalendar;
$('close').onclick=()=>$('almanac').close();
$('chosen').oninput=monthList;
$('apply').onclick=()=>{if($('chosen').value)choose($('chosen').value)};
$('reset').onclick=()=>choose(dateKey(new Date()));
$('expand').hidden=!document.fullscreenEnabled;
$('expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('expand').title='Toàn màn hình chưa khả dụng'}};
document.onfullscreenchange=()=>{const label=document.fullscreenElement?'Thoát toàn màn hình':'Toàn màn hình';$('expand').setAttribute('aria-label',label);$('expand').title=label};
new ResizeObserver(starField).observe($('stars').parentElement);
render();setInterval(render,1000);

