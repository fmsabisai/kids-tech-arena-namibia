/* Pure logic, no screen code. Used by the game, by the tests, and by the lesson solutions. */
let _nid=1; const nid=()=>_nid++;
const clone=o=>JSON.parse(JSON.stringify(o));
/* ---------- Code Trail ---------- */
function parseSol(s){
  let i=0;const list=()=>{const out=[];while(i<s.length&&s[i]!==')'&&s[i]!==':'){let c=s[i];
    if(/\d/.test(c)){let n='';while(/\d/.test(s[i]))n+=s[i++];i++;const b=list();i++;out.push({k:'rep',n:+n,b});}
    else if(c==='?'){const w=s[i+1];i+=3;const b=list();i++;out.push({k:'if',c:w,b});}
    else if(c==='u'){i+=2;const b=list();i++;out.push({k:'until',b});}
    else{out.push({k:c});i++}}return out};
  const a=list();if(s[i]===':'){i++;return{f:a,m:list()}}return{m:a,f:[]};
}
const countBlocks=l=>(l||[]).reduce((n,b)=>n+1+countBlocks(b.b)+countBlocks(b.e),0);
const DX=[0,1,0,-1],DY=[-1,0,1,0];
function readMap(rows){const g={h:rows.length,w:Math.max(...rows.map(r=>r.length)),rows,items:[]};
  rows.forEach((r,y)=>[...r].forEach((c,x)=>{const d='^>v<'.indexOf(c);if(d>=0)g.start={x,y,d};if(c==='G')g.goal={x,y};if(c==='o')g.items.push(x+','+y)}));
  g.open=(x,y)=>y>=0&&y<g.h&&x>=0&&x<rows[y].length&&rows[y][x]!=='#';return g}
/* yields {t:'move'|'turn'|'bump'|'look', x,y,d, got, id}; returns 'win' | 'end' | 'bump' | 'dizzy' */
function* runTrail(prog,g){
  const s={x:g.start.x,y:g.start.y,d:g.start.d};const left=new Set(g.items);let n=0,depth=0,res=null;
  const at=d=>g.open(s.x+DX[d],s.y+DY[d]);
  const step=function*(d,id,face){
    if(face)s.d=d;
    if(!at(d)){res='bump';yield{t:'bump',...s,id};return}
    s.x+=DX[d];s.y+=DY[d];const key=s.x+','+s.y;const got=left.delete(key)?key:null;
    yield{t:'move',...s,got,id};if(s.x===g.goal.x&&s.y===g.goal.y)res='win'};
  const run=function*(l){for(const b of l||[]){if(res)return;if(++n>900){res='dizzy';return}
    if('UDLR'.includes(b.k))yield* step({U:0,R:1,D:2,L:3}[b.k],b.i,1);
    else if(b.k==='F')yield* step(s.d,b.i);
    else if(b.k==='l'||b.k==='r'){s.d=(s.d+(b.k==='l'?3:1))%4;yield{t:'turn',...s,id:b.i}}
    else if(b.k==='rep')for(let i=0;i<b.n&&!res;i++)yield* run(b.b);
    else if(b.k==='until'){let c=0;while(!res){if(++c>120||!b.b.length){res='dizzy';break}yield* run(b.b)}}
    else if(b.k==='if'){const y=b.c==='b'?!at(s.d):b.c==='l'?at((s.d+3)%4):at((s.d+1)%4);yield{t:'look',...s,yes:y,id:b.i};if(y)yield* run(b.b)}
    else if(b.k==='@'){if(++depth>20){res='dizzy';return}yield* run(prog.f);depth--}
  }};
  yield* run(prog.m);return{res:res||'end',left:left.size,total:g.items.length};
}
function judge(prog,L){let ok=true,left=0,res='win';for(const m of L.maps){const it=runTrail(prog,readMap(m));let r;while(!(r=it.next()).done);if(r.value.res!=='win'){ok=false;res=r.value.res;break}left+=r.value.left}
  const used=countBlocks(prog.m)+countBlocks(prog.f),par=parOf(L);return{ok,res,left,used,par,stars:ok?1+(left===0)+(left===0&&used<=par):0}}
const parOf=L=>{const p=parseSol(L.sol);return countBlocks(p.m)+countBlocks(p.f)};
const bagOf=L=>parOf(L)+(L.w<2?4:L.w===3||L.w===5?1:2);
function trailPython(p){
  const C={b:'tok.something_ahead()',l:'tok.left_is_open()',r:'tok.right_is_open()'};
  const S={F:'tok.forward()',l:'tok.turn_left()',r:'tok.turn_right()',U:'tok.go_up()',D:'tok.go_down()',L:'tok.go_left()',R:'tok.go_right()','@':'my_recipe()'};
  const w=(l,d)=>{const t='    '.repeat(d);if(!l||!l.length)return[t+'pass'];return l.flatMap(b=>b.k==='rep'?[t+`for step in range(${b.n}):`,...w(b.b,d+1)]:b.k==='until'?[t+'while not tok.at_flag():',...w(b.b,d+1)]:b.k==='if'?[t+`if ${C[b.c]}:`,...w(b.b,d+1)]:[t+S[b.k]])};
  return[...(p.f&&p.f.length?['def my_recipe():',...w(p.f,1),'']:[]),...(p.m.length?w(p.m,0):['# add your first block'])].join('\n')}

/* ---------- Build Arena ---------- */
/* World state the parts act on. env = sensor readings, out = what each part is doing. */
function newSim(parts,env){const out={};parts.forEach(p=>out[p.id]=PARTS[p.kind].out?{on:0,a:0,hz:0,txt:'',mv:''}:null);
  return{t:0,out,env:Object.assign({light:60,soil:40,dist:150,temp:24,button:0,pir:0},env||{}),parts,log:[],rover:{x:-3.2,z:2.4,a:0,dist:0,crash:0,turns:0}}}
const ROCKS=[[.2,-.2,.75],[2.7,-2,.55],[-2.5,-2.1,.55],[2.7,2.1,.5]],ARENA_R=4.6;
function roverSense(r){let best=200;for(const o of[-.45,-.2,0,.2,.45])for(let d=.1;d<6;d+=.05){const x=r.x+Math.cos(r.a+o)*d,z=r.z+Math.sin(r.a+o)*d;if(Math.hypot(x,z)>ARENA_R||ROCKS.some(k=>Math.hypot(x-k[0],z-k[1])<k[2]+.1)){best=Math.min(best,d*50);break}}return Math.round(Math.max(2,best-18))}
function senseOf(sim,part){const k=PARTS[part.kind].sense;if(k==='dist'&&sim.parts.some(p=>p.kind==='rover'))return roverSense(sim.rover);return sim.env[k]}
function* runBoard(prog,sim,wired){
  const P=id=>sim.parts.find(p=>p.id===id);
  const run=function*(l){for(const b of l||[]){const o=b.p&&sim.out[b.p],live=b.p?wired(b.p):true;
    if(b.k==='on'){if(o&&live){o.on=b.v}yield{w:0,id:b.i}}
    else if(b.k==='servo'){if(o&&live){o.a=b.a}yield{w:.05,id:b.i}}
    else if(b.k==='beep'){if(o&&live){o.on=1;o.hz=b.hz;sim.log.push([sim.t,b.p,'beep'])}yield{w:.35,id:b.i};if(o){o.on=0;o.hz=0}yield{w:.05,id:b.i}}
    else if(b.k==='wait')yield{w:b.s,id:b.i};
    else if(b.k==='show'){if(o&&live){const q=P(b.src);o.txt=b.src==='hi'?'Hello Namibia':b.src==='open'?'OPEN':b.src==='shut'?'CLOSED':q?senseOf(sim,q)+' '+PARTS[q.kind].unit:''}yield{w:.05,id:b.i}}
    else if(b.k==='drive'){if(o&&live)o.mv=b.d;yield{w:b.d==='stop'?.1:.5,id:b.i};if(o&&b.d!=='go')o.mv=''}
    else if(b.k==='rep')for(let i=0;i<b.n;i++)yield* run(b.b);
    else if(b.k==='ifs'){const q=P(b.p);let y=false;if(q&&live){const v=senseOf(sim,q);y=b.op==='<'?v<b.n:b.op==='>'?v>b.n:b.op==='1'?!!v:!v}yield{w:0,id:b.i,yes:y};yield* run(y?b.b:b.e)}
  }};
  if(!prog.m.length)return;while(true){yield* run(prog.m);yield{w:.05}}
}
function physics(sim,dt){sim.t+=dt;for(const p of sim.parts){const o=sim.out[p.id];if(!o)continue;
  if(p.kind==='pump'&&sim.dyn){sim.env.soil=Math.max(0,Math.min(100,sim.env.soil+(o.on?9:-1.6)*dt))}
  if(p.kind==='rover'&&o.mv&&o.mv!=='stop'){const r=sim.rover;if(o.mv==='left'||o.mv==='right'){r.a+=(o.mv==='left'?-1:1)*dt*Math.PI/2.3;r.turned=(r.turned||0)+dt;if(r.turned>.45){r.turns++;r.turned=0}}
    else{const x=r.x+Math.cos(r.a)*dt*1.1,z=r.z+Math.sin(r.a)*dt*1.1;if(Math.hypot(x,z)>ARENA_R-.05||ROCKS.some(k=>Math.hypot(x-k[0],z-k[1])<k[2]+.24)){r.crash+=dt}else{r.x=x;r.z=z;r.dist+=dt*1.1}}}}}
class Runner{constructor(prog,sim,wired){this.sim=sim;this.it=runBoard(prog,sim,wired);this.wait=0;this.cur=null}
  tick(dt){let left=dt,guard=0;while(left>1e-9){if(this.wait>0||this.done){const d=this.done?left:Math.min(this.wait,left);physics(this.sim,d);this.wait-=d;left-=d;if(this.wait>1e-9||this.done)continue}
    if(++guard>400){physics(this.sim,left);break}
    const r=this.it.next();if(r.done){this.done=true;continue}this.wait=r.value.w;this.cur=r.value.id}}}
/* Run without a screen: script = [[seconds, {env}]...]. Returns samples every 0.1 s */
function trial(prog,parts,script,opt){const sim=newSim(parts,script[0][1]);sim.dyn=opt&&opt.dyn;const r=new Runner(prog,sim,opt&&opt.wired||(()=>true));const s=[];
  for(const [sec,env] of script){Object.assign(sim.env,env);for(let i=0;i<Math.round(sec*10);i++){r.tick(.1);s.push({t:sim.t,env:{...sim.env},o:clone(sim.out),r:{...sim.rover}})}}s.sim=sim;return s}

/* ---------- Real code from the arena blocks ---------- */
function pinRef(board,pin){return BOARDS[board].lang==='c'?pin.replace(/^D/,'').replace(/^GPIO/,''):pin}
function arenaCode(prog,parts,wires,board){return BOARDS[board].lang==='c'?arduinoCode(prog,parts,wires,board):microPython(prog,parts,wires,board)}
function varName(p){return p.id.replace(/(\d)/,'_$1')}
function arduinoCode(prog,parts,wires,board){
  const esp=board==='esp32',L=[],pin=p=>wires[p.id]?pinRef(board,wires[p.id]):null,has=k=>parts.some(p=>p.kind===k),used=parts.filter(p=>pin(p));
  if(has('servo'))L.push(esp?'#include <ESP32Servo.h>':'#include <Servo.h>');if(has('temp'))L.push('#include <DHT.h>');if(has('lcd'))L.push('#include <LiquidCrystal_I2C.h>');
  if(L.length)L.push('');
  for(const p of used){const v=varName(p);if(p.kind==='rover')L.push(`const int ${v}Left = ${pin(p)};   // left wheel`,`const int ${v}Right = ${pinRef(board,secondPin(board,wires,wires[p.id]))};  // right wheel`);else if(p.kind==='lcd')L.push('LiquidCrystal_I2C '+v+'(0x27, 16, 2);');else L.push(`const int ${v}Pin = ${pin(p)};`);
    if(p.kind==='servo')L.push(`Servo ${v};`);if(p.kind==='temp')L.push(`DHT ${v}(${v}Pin, DHT11);`)}
  L.push('','void setup() {');
  for(const p of used){const v=varName(p),K=PARTS[p.kind];if(p.kind==='servo')L.push(`  ${v}.attach(${v}Pin);`);else if(p.kind==='temp')L.push(`  ${v}.begin();`);else if(p.kind==='lcd')L.push(`  ${v}.init();`,`  ${v}.backlight();`);else if(p.kind==='rover')L.push(`  pinMode(${v}Left, OUTPUT);`,`  pinMode(${v}Right, OUTPUT);`);else if(p.kind==='button')L.push(`  pinMode(${v}Pin, INPUT_PULLUP);`);else if(K.out)L.push(`  pinMode(${v}Pin, OUTPUT);`);else if(!K.analog&&p.kind!=='dist')L.push(`  pinMode(${v}Pin, INPUT);`)}
  L.push('}','');
  const full=esp?4095:1023;
  if(used.some(p=>PARTS[p.kind].analog))L.push('int percent(int pin) {',`  return map(analogRead(pin), 0, ${full}, 0, 100);`,'}','');
  if(used.some(p=>p.kind==='dist'))L.push('long distanceCm(int pin) {','  pinMode(pin, OUTPUT);','  digitalWrite(pin, LOW);  delayMicroseconds(2);','  digitalWrite(pin, HIGH); delayMicroseconds(10);','  digitalWrite(pin, LOW);','  pinMode(pin, INPUT);','  return pulseIn(pin, HIGH) / 58;','}','');
  const read=p=>{const v=varName(p);return p.kind==='temp'?`${v}.readTemperature()`:p.kind==='dist'?`distanceCm(${v}Pin)`:PARTS[p.kind].analog?`percent(${v}Pin)`:`digitalRead(${v}Pin)`};
  const w=(l,d)=>{const t='  '.repeat(d);return(l||[]).flatMap(b=>{const p=parts.find(q=>q.id===b.p),v=p&&varName(p);if(p&&!pin(p))return[t+`// ${p.label} is not wired yet`];
    if(b.k==='on')return[t+`digitalWrite(${v}Pin, ${b.v?'HIGH':'LOW'});`];if(b.k==='servo')return[t+`${v}.write(${b.a});`];
    if(b.k==='beep')return[t+`tone(${v}Pin, ${b.hz}, 350);`,t+'delay(400);'];if(b.k==='wait')return[t+`delay(${Math.round(b.s*1000)});`];
    if(b.k==='show'){const q=parts.find(x=>x.id===b.src);return[t+`${v}.setCursor(0, 0);`,t+`${v}.print(${q?(pin(q)?read(q):0):b.src==='hi'?'"Hello Namibia"':b.src==='open'?'"OPEN  "':'"CLOSED"'});`]}
    if(b.k==='drive'){const[a,c]={go:['HIGH','HIGH'],left:['LOW','HIGH'],right:['HIGH','LOW'],stop:['LOW','LOW']}[b.d];return[t+`digitalWrite(${v}Left, ${a});  digitalWrite(${v}Right, ${c});`,t+`delay(${b.d==='stop'?100:500});`]}
    if(b.k==='rep')return[t+`for (int i${d} = 0; i${d} < ${b.n}; i${d}++) {`,...w(b.b,d+1),t+'}'];
    if(b.k==='ifs'){const c=p.kind==='button'?`${read(p)} == ${b.op==='1'?'LOW':'HIGH'}`:b.op==='1'||b.op==='0'?`${read(p)} == ${b.op==='1'?'HIGH':'LOW'}`:`${read(p)} ${b.op} ${b.n}`;return[t+`if (${c}) {`,...w(b.b,d+1),...(b.e&&b.e.length?[t+'} else {',...w(b.e,d+1)]:[]),t+'}']}return[]})};
  L.push('void loop() {',...w(prog.m,1),'}');return L.join('\n')}
function secondPin(board,wires,first){const B=BOARDS[board],taken=new Set(Object.values(wires));const i=B.pins.indexOf(first);for(let k=1;k<B.pins.length;k++){const q=B.pins[(i+k)%B.pins.length];if(!taken.has(q)&&!(B.inOnly||[]).includes(q))return q}return first}
function microPython(prog,parts,wires,board){
  const mb=board==='microbit',L=[],used=parts.filter(p=>wires[p.id]),n=p=>varName(p),has=k=>used.some(p=>p.kind===k);
  const pr=p=>mb?'pin'+wires[p.id].slice(1):wires[p.id].slice(2);
  L.push(mb?'from microbit import *':'from machine import Pin, PWM, ADC, time_pulse_us\nfrom time import sleep, sleep_us');
  if(mb&&has('buzzer'))L.push('import music');if(mb&&has('dist'))L.push('from machine import time_pulse_us','from utime import sleep_us');if(has('temp')&&!mb)L.push('import dht');L.push('');
  if(!mb)for(const p of used){const K=PARTS[p.kind],v=n(p);if(p.kind==='servo'||p.kind==='buzzer')L.push(`${v} = PWM(Pin(${pr(p)}))`,...(p.kind==='servo'?[`${v}.freq(50)`]:[]));else if(p.kind==='temp')L.push(`${v} = dht.DHT11(Pin(${pr(p)}))`);else if(p.kind==='rover')L.push(`${v}_left = Pin(${pr(p)}, Pin.OUT)`,`${v}_right = Pin(${secondPin(board,wires,wires[p.id]).slice(2)}, Pin.OUT)`);else if(p.kind==='lcd')L.push(`# ${p.label}: this screen prints to the computer`);else if(K.analog)L.push(`${v} = ADC(${pr(p)})`);else L.push(`${v} = Pin(${pr(p)}, ${K.out?'Pin.OUT':p.kind==='button'?'Pin.IN, Pin.PULL_UP':p.kind==='dist'?'Pin.OUT':'Pin.IN'})`)}
  const hasA=used.some(p=>PARTS[p.kind].analog);
  if(hasA)L.push('','def percent(sensor):',mb?'    return sensor.read_analog() * 100 // 1023':'    return sensor.read_u16() * 100 // 65535');
  if(has('dist'))L.push('','def distance_cm(sensor):',...(mb?['    sensor.write_digital(1)','    sleep_us(10)','    sensor.write_digital(0)','    sensor.read_digital()','    return time_pulse_us(sensor, 1) // 58']:['    sensor.init(Pin.OUT)','    sensor.value(1)','    sleep_us(10)','    sensor.value(0)','    sensor.init(Pin.IN)','    return time_pulse_us(sensor, 1) // 58']));
  if(has('servo'))L.push('','def turn_to(motor, angle):',mb?'    motor.set_analog_period(20)\n    motor.write_analog(26 + angle * 102 // 180)':'    motor.duty_u16(1638 + angle * 6554 // 180)');
  if(has('buzzer')&&!mb)L.push('','def beep(buzzer, note):','    buzzer.freq(note)','    buzzer.duty_u16(30000)','    sleep(0.35)','    buzzer.duty_u16(0)','    sleep(0.05)');
  if(has('temp')&&!mb)L.push('','def degrees(sensor):','    sensor.measure()','    return sensor.temperature()');
  const o=p=>mb?pr(p):n(p),read=p=>p.kind==='temp'?(mb?'temperature()':`degrees(${n(p)})`):p.kind==='dist'?`distance_cm(${o(p)})`:PARTS[p.kind].analog?`percent(${o(p)})`:mb?`${o(p)}.read_digital()`:`${o(p)}.value()`;
  const set=(x,v)=>mb?`${x}.write_digital(${v})`:`${x}.value(${v})`,slp=s=>mb?`sleep(${Math.round(s*1000)})`:`sleep(${s})`;
  const w=(l,d)=>{const t='    '.repeat(d);if(!l||!l.length)return[t+'pass'];return l.flatMap(b=>{const p=parts.find(q=>q.id===b.p);if(p&&!wires[p.id])return[t+`pass  # ${p.label} is not wired yet`];
    if(b.k==='on')return[t+set(o(p),b.v)];if(b.k==='servo')return[t+`turn_to(${o(p)}, ${b.a})`];if(b.k==='beep')return mb?[t+`music.pitch(${b.hz}, 350, ${o(p)})`,t+'sleep(50)']:[t+`beep(${o(p)}, ${b.hz})`];if(b.k==='wait')return[t+slp(b.s)];
    if(b.k==='show'){const q=parts.find(x=>x.id===b.src);return[t+`${mb?'display.scroll':'print'}(${q?(wires[q.id]?read(q):0):b.src==='hi'?'"Hello Namibia"':b.src==='open'?'"OPEN"':'"CLOSED"'})`]}
    if(b.k==='drive'){const[a,c]={go:[1,1],left:[0,1],right:[1,0],stop:[0,0]}[b.d];const x=mb?pr(p):n(p)+'_left',y=mb?'pin'+secondPin(board,wires,wires[p.id]).slice(1):n(p)+'_right';return[t+set(x,a),t+set(y,c),t+slp(b.d==='stop'?.1:.5)]}
    if(b.k==='rep')return[t+`for i in range(${b.n}):`,...w(b.b,d+1)];
    if(b.k==='ifs'){const c=p.kind==='button'?`${read(p)} == ${b.op==='1'?0:1}`:b.op==='1'||b.op==='0'?`${read(p)} == ${b.op}`:`${read(p)} ${b.op} ${b.n}`;return[t+`if ${c}:`,...w(b.b,d+1),...(b.e&&b.e.length?[t+'else:',...w(b.e,d+1)]:[])]}return[]})};
  L.push('','while True:',...w(prog.m,1));return L.join('\n')}
