/* Teaching diagrams share the talk's archived trajectories and audio clock. */
'use strict';
window.initRhythmTeaching=function({D,demos,pauseEverything,context}){
const TAU=2*Math.PI,C={ink:'#efe9de',muted:'#bcb4a8',gold:'#c7a779',blue:'#a8bdc8',line:'#68615a'};
function text(g,s,x,y,size=30,color=C.ink,align='left'){g.fillStyle=color;g.font=size+'px "Microsoft YaHei",sans-serif';g.textAlign=align;g.fillText(s,x,y)}
function line(g,x,y,xx,yy,color=C.line,width=2){g.beginPath();g.strokeStyle=color;g.lineWidth=width;g.moveTo(x,y);g.lineTo(xx,yy);g.stroke()}
function dot(g,x,y,r=4,color=C.gold){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function arrow(g,x,y,xx,yy,color=C.gold,width=2){line(g,x,y,xx,yy,color,width);const a=Math.atan2(yy-y,xx-x);g.beginPath();g.strokeStyle=color;g.moveTo(xx-11*Math.cos(a-.45),yy-11*Math.sin(a-.45));g.lineTo(xx,yy);g.lineTo(xx-11*Math.cos(a+.45),yy-11*Math.sin(a+.45));g.stroke()}
function hand(g,x,y,r,a,color=C.ink,w=3){line(g,x,y,x+r*Math.cos(a),y-r*Math.sin(a),color,w);dot(g,x,y,3,C.gold)}
function clock(g,x,y,r,a,label='',speed=1,color=C.ink,rotation=true){
 g.beginPath();g.strokeStyle=C.line;g.lineWidth=1.8;g.arc(x,y,r,0,TAU);g.stroke();hand(g,x,y,r*.82,a,color,3);
 if(rotation){const start=-.08,end=start-1.35*speed,rr=r+15;g.beginPath();g.strokeStyle=C.gold;g.lineWidth=2;g.arc(x,y,rr,start,end,true);g.stroke();const xx=x+rr*Math.cos(end),yy=y+rr*Math.sin(end),a2=Math.atan2(-Math.cos(end),Math.sin(end));arrow(g,xx-9*Math.cos(a2),yy-9*Math.sin(a2),xx,yy,C.gold,2)}
 if(label)text(g,label,x,y+r+48,28,C.muted,'center');
}
function sample(data,t){const ts=data.t;t=Math.max(ts[0],Math.min(ts[ts.length-1],t));let lo=0,hi=ts.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(ts[m]<=t)lo=m;else hi=m}const u=(t-ts[lo])/(ts[hi]-ts[lo]);return data.theta[lo].map((v,j)=>v*(1-u)+data.theta[hi][j]*u)}
function events(data,gates=1){const out=[],step=TAU/gates;for(let j=0;j<data.theta[0].length;j++)for(let k=0;k<data.t.length-1;k++){const a=data.theta[k][j],b=data.theta[k+1][j];for(let q=Math.floor(a/step)+1;q<=Math.floor(b/step);q++){const t=data.t[k]+(q*step-a)/(b-a)*(data.t[k+1]-data.t[k]);out.push({t,j})}}return out.sort((a,b)=>a.t-b.t)}
const single={...D.E0_pair_K0,theta:D.E0_pair_K0.theta.map(row=>[row[0]])};
const fixed={...single,theta:single.theta.map(row=>[row[0],row[0]+Math.PI/2])};
const comparison=window.PARTIAL_COMPARISON;
function differencePlot(g,d,label){const data=d.data,begin=data.t[0],end=Number(d.seek.max),max=d.kind==='coupled'?.25:6.2;line(g,105,455,810,455);line(g,105,385,105,455);g.beginPath();g.strokeStyle=C.gold;g.lineWidth=3;for(let k=0;k<data.t.length&&data.t[k]<=d.time;k++){const x=105+705*(data.t[k]-begin)/end,y=455-65*(data.theta[k][1]-data.theta[k][0])/max;if(k===0)g.moveTo(x,y);else g.lineTo(x,y)}g.stroke();text(g,label,450,505,28,C.muted,'center')}
function draw(d){const g=d.canvas.getContext('2d'),t=d.time;g.clearRect(0,0,900,520);
 if(d.kind==='phase'||d.kind==='gates'){
  const ph=sample(single,t)[0],gates=d.gates||1;clock(g,205,235,112,ph,'相位：周期中的位置');
  for(let q=0;q<gates;q++){const a=TAU*q/gates;dot(g,205+112*Math.cos(a),235-112*Math.sin(a),6,C.gold)}
  const distance=((ph%(TAU/gates))+(TAU/gates))%(TAU/gates);if(distance<.18)dot(g,205+112*Math.cos(ph),235-112*Math.sin(ph),13,C.gold);
  text(g,'θ',205+140*Math.cos(ph),235-140*Math.sin(ph),30,C.gold);text(g,'一个完整周期',615,115,30,C.muted,'center');line(g,410,260,825,260);
  g.beginPath();g.strokeStyle=C.ink;g.lineWidth=3;for(let j=0;j<=200;j++){const x=410+415*j/200,y=260-78*Math.cos(TAU*j/200);if(j===0)g.moveTo(x,y);else g.lineTo(x,y)}g.stroke();const x=410+415*((ph%TAU+TAU)%TAU)/TAU;dot(g,x,260-78*Math.cos(ph),8,C.gold);text(g,'开始',410,395,27,C.muted,'center');text(g,'再开始',825,395,27,C.muted,'right');
 }else if(d.kind==='fixed'){
  const pp=sample(fixed,t);clock(g,245,190,87,pp[0],'钟 A');clock(g,655,190,87,pp[1],'钟 B');clock(g,450,406,54,pp[0],'',1,C.gold,false);hand(g,450,406,44,pp[1],C.blue,3);g.beginPath();g.strokeStyle=C.gold;g.lineWidth=2;g.arc(450,406,35,-pp[0],-pp[1],true);g.stroke();text(g,'同一时刻的夹角',570,415,28,C.muted);text(g,'一样快，固定错开四分之一圈',450,55,30,C.ink,'center');
 }else if(d.kind==='pair'||d.kind==='coupled'){
  const pp=sample(d.data,t),lo=Math.max(d.data.t[0],t-.05),hi=Math.min(d.data.t.at(-1),t+.05),p0=sample(d.data,lo),p1=sample(d.data,hi),v=p1.map((p,i)=>(p-p0[i])/(hi-lo));clock(g,245,190,90,pp[0],'自然速度 1',v[0]);clock(g,655,190,90,pp[1],'自然速度 1.12',v[1]);
  if(d.kind==='coupled'){arrow(g,365,165,530,165,C.gold);arrow(g,530,215,365,215,C.blue)}
  differencePlot(g,d,d.kind==='pair'?'相对位置的差别，逐渐积累':'相对位置逐渐稳定');
 }else if(d.kind==='pulse'){
  ['E0_pulse_phase0.00','E0_pulse_phase3.14'].forEach((key,i)=>{const data=D[key],cx=245+410*i,p=sample(data,t)[0],base=data.theta[0][0]+t;clock(g,cx,210,86,p,t<4?'输入尚未到达':i===0?'下一拍延后':'下一拍提前');g.setLineDash([8,8]);line(g,cx,210,cx+70*Math.cos(base),210-70*Math.sin(base),C.blue,3);g.setLineDash([]);if(t>=4&&t<5){arrow(g,cx,40,cx,100);text(g,'输入到达',cx,24,26,C.gold,'center')}});text(g,'实线：调整之后    虚线：原来的走法',450,465,28,C.muted,'center');
 }else if(d.kind==='network'){
  const pp=sample(D['E1_s103_K0.6'],t),spread=[[205,125],[585,110],[720,305],[430,365],[120,315]],pos=spread.map((p,i)=>{const a=-Math.PI/2+TAU*i/5;return d.arrange==='ring'?[450+170*Math.cos(a),235+170*Math.sin(a)]:p});
  for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)line(g,...pos[i],...pos[j],'#514b45',1.5);pos.forEach(([x,y],i)=>clock(g,x,y,40,pp[i],String.fromCharCode(65+i)));text(g,'连线：相互影响    小指针：各自的相位',450,510,27,C.muted,'center');
 }else if(d.kind==='partial-preview'){
  const data=comparison,mt=data.start+t,pp=sample(data,mt),p0=data.theta[0];
  text(g,'同一段轨迹：模拟时间 600–1200',450,40,28,C.muted,'center');
  [0,1,2].forEach(i=>{const x=180+270*i,color=[C.ink,C.gold,C.blue][i],relative=pp[i]-pp[0]+Math.PI/2;clock(g,x,180,75,relative,['参考钟','稳定组的另一只钟','另一组的一只钟'][i],1,color,false);const delta=((pp[i]-pp[0])-(p0[i]-p0[0]))/TAU;text(g,delta.toFixed(2)+' 圈',x,360,31,color,'center')});
  text(g,'相对参考钟，多走的圈数',450,412,27,C.muted,'center');
  const x0=100,x1=800,y=466,toX=mt=>x0+(x1-x0)*(mt-data.start)/(data.end-data.start);
  g.fillStyle='#5b4c39';g.fillRect(toX(data.short_window[0]),y-7,toX(data.short_window[1])-toX(data.short_window[0]),14);line(g,x0,y,x1,y,C.line,2);
  text(g,'局部放大',toX(660),443,22,C.gold,'center');text(g,'当前时间 '+mt.toFixed(1),800,443,23,C.muted,'right');
  line(g,toX(mt),y-13,toX(mt),y+13,C.ink,3);text(g,'600',x0,510,25,C.muted,'center');text(g,'1200',x1,510,25,C.muted,'center');
 }
}
function beep(d,e,when){
 const ac=context(),f=e.j?220:146.832;
 // One struck sound per archived crossing. Fixed harmonics clarify the attack;
 // each clock retains its pitch. Two simultaneous strikes peak below 0.68.
 for(const [ratio,level,decay,duration] of [[1,.26,.075,.30],[2,.052,.028,.15],[6,.025,.008,.065]]){
  const osc=ac.createOscillator(),gain=ac.createGain();osc.type='sine';osc.frequency.value=f*ratio;
  gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(level,when+.002);
  gain.gain.exponentialRampToValueAtTime(level/Math.E,when+.002+decay);
  gain.gain.exponentialRampToValueAtTime(.0001,when+duration-.008);
  gain.gain.linearRampToValueAtTime(0,when+duration);
  osc.connect(gain);gain.connect(ac.destination);osc.start(when);osc.stop(when+duration);
  d.oscillators.push(osc);osc.onended=()=>{osc.disconnect();gain.disconnect();const i=d.oscillators.indexOf(osc);if(i>=0)d.oscillators.splice(i,1)};
 }
}
document.querySelectorAll('[data-demo]').forEach(el=>{
 const kind=el.dataset.demo,d={el,kind,canvas:el.querySelector('canvas'),play:el.querySelector('[data-play]'),seek:el.querySelector('[data-seek]'),sound:el.dataset.sound==='true',oscillators:[],playing:false,time:0,gates:1,arrange:'spread',speed:['pair','coupled','gates'].includes(kind)?2:kind==='partial-preview'?comparison.playback_speed:1};
 d.data=kind==='fixed'?fixed:kind==='pair'?D.E0_pair_K0:kind==='coupled'?D['E0_pair_K0.6']:kind==='partial-preview'?comparison:single;d.events=d.sound?events(d.data,d.gates):[];
 d.play.onclick=async()=>{if(d.playing){pauseEverything();draw(d);return}pauseEverything();if(d.time>=Number(d.seek.max)-.01)d.time=0;d.playing=true;d.baseModel=d.time;d.baseWall=performance.now();d.eventIndex=d.events.findIndex(e=>e.t>d.time+.001);if(d.eventIndex<0)d.eventIndex=d.events.length;if(d.sound){const ac=context();await ac.resume();d.baseAudio=ac.currentTime+.08}d.play.textContent='暂停'};
 el.querySelector('[data-reset]').onclick=()=>{pauseEverything();d.time=0;d.seek.value=0;draw(d)};d.seek.oninput=()=>{pauseEverything();d.time=Number(d.seek.value);draw(d)};
 el.querySelectorAll('[data-gates]').forEach(b=>b.onclick=()=>{pauseEverything();d.gates=Number(b.dataset.gates);d.events=events(d.data,d.gates);el.querySelectorAll('[data-gates]').forEach(q=>q.setAttribute('aria-pressed',q===b));draw(d)});
 el.querySelectorAll('[data-arrange]').forEach(b=>b.onclick=()=>{d.arrange=b.dataset.arrange;el.querySelectorAll('[data-arrange]').forEach(q=>q.setAttribute('aria-pressed',q===b));draw(d)});
 demos.push(d);draw(d);
});
function animate(now){for(const d of demos){if(!d.playing)continue;if(d.sound){const ac=context();d.time=Math.max(d.baseModel,d.baseModel+(ac.currentTime-d.baseAudio)*d.speed);while(d.eventIndex<d.events.length){const e=d.events[d.eventIndex],when=d.baseAudio+(e.t-d.baseModel)/d.speed;if(when>ac.currentTime+.12||e.t>Number(d.seek.max))break;if(when>=ac.currentTime)beep(d,e,when);d.eventIndex++}}else d.time=d.baseModel+(now-d.baseWall)/1000*d.speed;if(d.time>=Number(d.seek.max)){d.time=Number(d.seek.max);d.playing=false;d.play.textContent=d.sound?'播放与发声':'播放'}d.seek.value=d.time;draw(d)}requestAnimationFrame(animate)}requestAnimationFrame(animate);
document.querySelectorAll('[data-static]').forEach(canvas=>{
 const g=canvas.getContext('2d'),kind=canvas.dataset.static;
 if(kind==='frequency'){
  for(const [row,f] of [[0,2],[1,6]]){const y=165+row*200;text(g,f+' 次',45,y,30,C.gold);line(g,160,y,830,y);g.beginPath();g.strokeStyle=C.ink;g.lineWidth=3;for(let j=0;j<=500;j++){const x=160+670*j/500,yy=y-48*Math.cos(TAU*f*j/500);if(j===0)g.moveTo(x,yy);else g.lineTo(x,yy)}g.stroke();line(g,160,y-70,160,y+70);line(g,830,y-70,830,y+70)}text(g,'一秒钟',495,60,32,C.muted,'center');text(g,'0',160,480,27,C.muted,'center');text(g,'1 秒',830,480,27,C.muted,'center');
 }else if(kind==='local-unit'){
  const pos=Array.from({length:7},(_,i)=>[145+67*Math.cos(TAU*i/7),230+67*Math.sin(TAU*i/7)]);for(let i=0;i<7;i++){line(g,...pos[i],...pos[(i+2)%7]);dot(g,...pos[i],7,C.ink)}
  arrow(g,250,230,315,230);g.beginPath();g.strokeStyle=C.ink;g.lineWidth=3;for(let j=0;j<=160;j++){const x=345+190*j/160,y=230-48*Math.cos(TAU*2*j/160);if(j===0)g.moveTo(x,y);else g.lineTo(x,y)}g.stroke();arrow(g,560,230,625,230);clock(g,735,230,72,.8,'',1,C.ink);text(g,'局部群体',145,390,29,C.muted,'center');text(g,'重复活动',440,390,29,C.muted,'center');text(g,'一个节律单元',735,390,29,C.gold,'center');
 }else if(kind==='coherence'){
  const angles=[Array.from({length:12},(_,i)=>.2+.08*i),[.3,4.2,1.2,5.5,2.4,.8,3.5,4.8,2.8,6.1,1.7,3.9],Array.from({length:12},(_,i)=>TAU*i/12)];angles.forEach((aa,k)=>{const cx=200+400*k;text(g,['方向接近','方向分散','依次错开'][k],cx,55,32,C.ink,'center');aa.forEach((a,i)=>clock(g,cx-100+(i%4)*67,145+Math.floor(i/4)*62,20,a,'',1,C.ink,false));const re=aa.reduce((s,a)=>s+Math.cos(a),0)/12,im=aa.reduce((s,a)=>s+Math.sin(a),0)/12;text(g,'R = '+Math.hypot(re,im).toFixed(2),cx,370,34,C.gold,'center')});
 }else if(kind==='modules'){
  const p=D['E5_validation_dt0.01'].theta[0],centres=[145,450,755];for(let k=0;k<2;k++)line(g,centres[k]+95,220,centres[k+1]-95,220,'#625a51',1);centres.forEach((cx,k)=>{const ids=Array.from({length:6},(_,j)=>k*32+j*5),pos=ids.map((id,j)=>[cx+91*Math.cos(TAU*j/6-Math.PI/2),220+91*Math.sin(TAU*j/6-Math.PI/2)]);for(let i=0;i<6;i++)line(g,...pos[i],...pos[(i+2)%6],'#9a8c7c',2);pos.forEach(([x,y],i)=>clock(g,x,y,14,p[ids[i]],'',1,C.ink,false));const z=p.slice(k*32,k*32+32).reduce((s,a)=>[s[0]+Math.cos(a)/32,s[1]+Math.sin(a)/32],[0,0]);clock(g,cx,220,45,Math.atan2(z[1],z[0]),'',1,C.gold,false);text(g,['D','F','A'][k],cx,375,35,C.gold,'center')});text(g,'中央指针：这一群的平均方向',450,460,29,C.muted,'center');
 }else if(kind==='neighbours'){
  for(const [k,radius] of [[0,2],[1,30]]){const cx=240+420*k,cy=235,r=135;for(let i=0;i<96;i++){const a=TAU*i/96-Math.PI/2,active=i<=radius||i>=96-radius;if(active&&i!==0&&i%Math.max(1,Math.round(radius/4))===0)line(g,cx,cy-r,cx+r*Math.cos(a),cy+r*Math.sin(a),'#8e7c63',1.5);dot(g,cx+r*Math.cos(a),cy+r*Math.sin(a),i===0?7:active?3.7:2.2,i===0?C.ink:active?C.gold:'#57514c')}text(g,k===0?'两侧的近邻':'两侧一段邻居',cx,445,30,C.muted,'center')}
 }else if(kind==='initial'){
  text(g,'起点',200,30,27,C.muted,'center');text(g,'计算之后',680,30,27,C.muted,'center');['E3_long_aligned','E3_long_random','E3_long_twisted'].forEach((name,row)=>{const y=125+row*155,data=D[name];text(g,['接近同向','不同方向','依次错开'][row],65,y-42,27,C.gold);for(let i=0;i<6;i++){clock(g,75+i*52,y,21,data.theta0[i*16],'',1,C.ink,false);clock(g,535+i*52,y,21,data.final[i*16],'',1,C.ink,false)}arrow(g,405,y,465,y)});
 }else if(kind==='response'){
  for(let row=0;row<2;row++){const y=155+220*row;text(g,row===0?'规则一':'偏移后',55,y,29,C.gold);clock(g,260,y,50,.8,'',1,C.ink,false);arrow(g,345,y,455,y);clock(g,550,y,50,0,'',1,C.ink,false);text(g,row===0?'稍加快':'稍减慢',680,y+10,31,row===0?C.gold:C.blue)}text(g,'两排时钟，具有相同的相位差',450,510,27,C.muted,'center');
 }else if(kind==='extensions'){
  clock(g,170,100,40,1,'',1,C.ink,false);arrow(g,250,100,650,100);[310,440,570].forEach(x=>dot(g,x,100,5,C.gold));clock(g,735,100,40,.4,'',1,C.ink,false);text(g,'输入需要时间到达',450,40,28,C.muted,'center');
  g.beginPath();g.strokeStyle=C.ink;g.lineWidth=2.5;for(let i=0;i<=180;i++){const x=120+650*i/180,y=280-22*Math.sin(i*.13)-7*Math.sin(i*2.31)-5*Math.sin(i*4.11);if(i===0)g.moveTo(x,y);else g.lineTo(x,y)}g.stroke();text(g,'转动中有小幅扰动',450,345,28,C.muted,'center');
  clock(g,170,435,40,.7,'',1,C.ink,false);clock(g,735,435,40,1.3,'',1,C.ink,false);line(g,250,435,390,435,C.gold,1);line(g,390,435,520,435,C.gold,3);line(g,520,435,650,435,C.gold,5);text(g,'作用强度缓慢变化',450,510,28,C.muted,'center');
 }else if(kind==='electrodes'){
  text(g,'电极顺序示意',450,32,27,C.muted,'center');line(g,90,95,810,95);for(let i=0;i<7;i++)dot(g,90+120*i,95,7,C.gold);text(g,'F4',90,160,29,C.ink,'center');text(g,'…',450,160,29,C.muted,'center');text(g,'O2',810,160,29,C.ink,'center');
 }
});
};
