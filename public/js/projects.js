/* Boards, parts and the ten Build Arena projects. */
const BOARDS={
 uno:{name:'Arduino Uno',lang:'c',about:'The classic first board. Big, blue and friendly.',color:'#0b7d8c',size:[3.4,2.4],
  pins:['D2','D3','D4','D5','D6','D7','D8','D9','D10','D11','D12','D13','A0','A1','A2','A3','A4','A5'],analog:['A0','A1','A2','A3','A4','A5'],pwm:['D3','D5','D6','D9','D10','D11'],top:12},
 esp32:{name:'ESP32',lang:'c',about:'Small and strong, with Wi-Fi inside.',color:'#23262b',size:[3.2,1.6],
  pins:['GPIO23','GPIO22','GPIO21','GPIO19','GPIO18','GPIO17','GPIO16','GPIO4','GPIO34','GPIO35','GPIO32','GPIO33','GPIO25','GPIO26','GPIO27','GPIO14'],analog:['GPIO32','GPIO33','GPIO34','GPIO35'],inOnly:['GPIO34','GPIO35'],top:8},
 pico:{name:'Raspberry Pi Pico',lang:'py',about:'A tiny green board that speaks Python.',color:'#1d8a4a',size:[3.2,1.4],
  pins:['GP0','GP1','GP2','GP3','GP4','GP5','GP6','GP7','GP15','GP16','GP17','GP18','GP26','GP27','GP28'],analog:['GP26','GP27','GP28'],top:8},
 microbit:{name:'BBC micro:bit',lang:'py',about:'Made for children, with lights and buttons on it.',color:'#2b2f36',size:[2.8,2.2],
  pins:['P0','P1','P2','P8','P12','P13','P14','P15','P16'],analog:['P0','P1','P2'],top:0}
};
const PARTS={
 led:{name:'Lamp (LED)',out:1,does:'shines when you switch it on'},
 buzzer:{name:'Buzzer',out:1,does:'makes a beep'},
 servo:{name:'Servo motor',out:1,pwm:1,does:'turns to the angle you choose'},
 pump:{name:'Water pump',out:1,does:'pushes water'},
 fan:{name:'Fan',out:1,does:'blows cool air'},
 rover:{name:'Rover wheels',out:1,does:'drives and turns'},
 lcd:{name:'Screen',out:1,does:'shows words and numbers'},
 button:{name:'Push button',sense:'button',digital:1,unit:'',does:'feels when you press it',yes:'is pressed',no:'is not pressed'},
 light:{name:'Light sensor',sense:'light',analog:1,unit:'%',min:0,max:100,does:'sees how bright it is',low:'Night',high:'Noon'},
 soil:{name:'Soil sensor',sense:'soil',analog:1,unit:'%',min:0,max:100,does:'feels how wet the soil is',low:'Dry',high:'Wet'},
 dist:{name:'Distance sensor',sense:'dist',unit:'cm',min:2,max:200,does:'measures how far something is, like a bat',low:'Near',high:'Far'},
 temp:{name:'Heat sensor',sense:'temp',unit:'°C',min:5,max:45,does:'measures the temperature',low:'Cool',high:'Hot'},
 pir:{name:'Movement sensor',sense:'pir',digital:1,unit:'',does:'notices when something moves',yes:'sees movement',no:'sees nothing'}
};
const COLORS={red:'#ff3b30',yellow:'#ffc400',green:'#19c25f',white:'#fff3c4',blue:'#2f7fff'};
/* wiring rule: returns '' when fine, or a helpful sentence */
function wireProblem(board,kind,pin){const B=BOARDS[board],P=PARTS[kind];
  if(P.analog&&!B.analog.includes(pin))return`The ${P.name.toLowerCase()} gives numbers, so it needs an analog pin: ${B.analog.join(', ')}.`;
  if(P.pwm&&B.pwm&&!B.pwm.includes(pin))return`The servo needs a pin with a wave (~): ${B.pwm.join(', ')}.`;
  if(P.out&&(B.inOnly||[]).includes(pin))return`${pin} can only listen. Choose another pin for something that acts.`;return''}
const on=(p,v)=>({k:'on',p,v}),wait=s=>({k:'wait',s}),beep=(p,hz)=>({k:'beep',p,hz}),servo=(p,a)=>({k:'servo',p,a}),drive=(p,d)=>({k:'drive',p,d}),
 when=(p,op,n,b,e)=>({k:'ifs',p,op,n,b,e:e||[]});
const any=(s,f)=>s.some(f),last=(s,a,b)=>s.filter(x=>x.t>a&&x.t<=b+.001),every=(s,f)=>s.length>0&&s.every(f);
const PROJECTS=[
 {id:'a1',scene:'house',name:'Light for Tok’s house',place:'Sossusvlei',grade:'Grade 1 to 3',job:'Electrician',
  story:'It is dark in the dunes. Make Tok’s lamp blink so that friends can find the way.',learn:'Output: a computer can switch something on and off.',
  parts:[{id:'lamp',kind:'led',color:'white',label:'Tok’s lamp'}],pal:['on','wait'],env:{light:10},
  sol:[on('lamp',1),wait(1),on('lamp',0),wait(1)],
  check:(p,q)=>{const s=trial(p,q,[[10,{light:10}]]);let f=0;s.forEach((x,i)=>{if(i&&x.o.lamp.on!==s[i-1].o.lamp.on)f++});return[['The lamp switches on',any(s,x=>x.o.lamp.on)],['The lamp switches off again',s.some((x,i)=>i&&!x.o.lamp.on&&s[i-1].o.lamp.on)],['It blinks again and again',f>=5&&f<=60]]}},
 {id:'a2',scene:'robot',name:'The robot at the crossing',place:'Ongwediva',grade:'Grade 2 to 4',job:'Traffic engineer',
  story:'In Namibia we call a traffic light a robot. The crossing is busy. Make the robot work!',learn:'Sequence and timing: one light at a time, in the right order.',
  parts:[{id:'red',kind:'led',color:'red',label:'Red light'},{id:'yellow',kind:'led',color:'yellow',label:'Yellow light'},{id:'green',kind:'led',color:'green',label:'Green light'}],pal:['on','wait'],env:{},
  sol:[on('red',1),wait(3),on('red',0),on('green',1),wait(3),on('green',0),on('yellow',1),wait(1),on('yellow',0)],
  check:(p,q)=>{const s=trial(p,q,[[30,{}]]),L=['red','green','yellow'],seq=[];s.forEach(x=>{const u=L.filter(l=>x.o[l].on);if(u.length===1&&seq[seq.length-1]!==u[0])seq.push(u[0])});
   const all=L.every(l=>any(s,x=>x.o[l].on));return[['Red, yellow and green all shine',all],['Only one light at a time',all&&!any(s,x=>L.filter(l=>x.o[l].on).length>1)],['Green comes after red, then yellow',seq.length>=4&&seq.every((c,i)=>!i||c===L[(L.indexOf(seq[i-1])+1)%3])]]}},
 {id:'a3',scene:'gate',name:'Kraal doorbell',place:'Omusati',grade:'Grade 3 to 4',job:'Alarm installer',
  story:'Visitors stand at the homestead gate and nobody hears them. Build a bell!',learn:'Input: a computer can feel a button and answer.',
  parts:[{id:'button',kind:'button',label:'Gate button'},{id:'bell',kind:'buzzer',label:'Bell'},{id:'lamp',kind:'led',color:'green',label:'Welcome lamp'}],pal:['ifs','beep','on','wait'],env:{button:0},
  sol:[when('button','1',0,[on('lamp',1),beep('bell',880)],[on('lamp',0)])],
  check:(p,q)=>{const s=trial(p,q,[[4,{button:0}],[4,{button:1}],[4,{button:0}]]);const a=last(s,0,4),b=last(s,4,8),c=last(s,9.5,12);return[['Press the button and the bell rings',any(b,x=>x.o.bell.on)],['No press, no noise',any(b,x=>x.o.bell.on)&&!any(a,x=>x.o.bell.on)&&!any(c,x=>x.o.bell.on)],['The lamp shines for visitors only',any(b,x=>x.o.lamp.on)&&!any(a,x=>x.o.lamp.on)&&!any(c,x=>x.o.lamp.on)]]}},
 {id:'a4',scene:'yard',name:'The lamp that knows night',place:'Oshakati',grade:'Grade 4 to 5',job:'Solar technician',
  story:'Nobody wants to walk outside to switch on the yard lamp. Let the lamp do it alone when night comes.',learn:'Decision: if it is dark, then lamp on, else lamp off.',
  parts:[{id:'eye',kind:'light',label:'Light sensor'},{id:'lamp',kind:'led',color:'white',label:'Yard lamp'}],pal:['ifs','on','wait'],env:{light:80},
  sol:[when('eye','<',30,[on('lamp',1)],[on('lamp',0)])],
  check:(p,q)=>{const s=trial(p,q,[[4,{light:90}],[4,{light:8}],[4,{light:85}],[4,{light:5}]]);const d1=last(s,2.5,4),n=last(s,6.5,8),d2=last(s,10.5,12),n2=last(s,14.5,16);return[['The lamp shines at night',every(n,x=>x.o.lamp.on)],['The lamp is off by day',any(s,x=>x.o.lamp.on)&&every(d1,x=>!x.o.lamp.on)],['It works every day again',every(d2,x=>!x.o.lamp.on)&&every(n2,x=>x.o.lamp.on)]]}},
 {id:'a5',scene:'boom',name:'Etosha gate',place:'Etosha',grade:'Grade 4 to 6',job:'Automation technician',
  story:'Cars wait at the park gate. When a car is near, lift the pole. When it has gone, close it so animals stay safe.',learn:'Sensor plus motor: measure, decide, move.',
  parts:[{id:'eye',kind:'dist',label:'Car sensor'},{id:'gate',kind:'servo',label:'Gate motor'}],pal:['ifs','servo','wait'],env:{dist:180},
  sol:[when('eye','<',50,[servo('gate',90)],[servo('gate',0)])],
  check:(p,q)=>{const s=trial(p,q,[[3,{dist:180}],[4,{dist:20}],[4,{dist:180}]]);const f=last(s,2,3),n=last(s,5.5,7),g=last(s,9.8,11);return[['The pole lifts for a car',every(n,x=>x.o.gate.a>=60)],['The pole is down when nobody is there',any(s,x=>x.o.gate.a>=60)&&every(f,x=>x.o.gate.a<=15)],['It closes after the car has left',every(g,x=>x.o.gate.a<=15)&&any(n,x=>x.o.gate.a>=60)]]}},
 {id:'a6',scene:'class',name:'Cool classroom',place:'Rundu',grade:'Grade 4 to 6',job:'Air-conditioning technician',
  story:'It is 38 degrees and the class is melting. Make a fan that starts by itself when it gets hot.',learn:'Choosing a number to decide with: the threshold.',
  parts:[{id:'heat',kind:'temp',label:'Heat sensor'},{id:'fan',kind:'fan',label:'Fan'},{id:'lamp',kind:'led',color:'red',label:'Hot lamp'}],pal:['ifs','on','wait'],env:{temp:24},
  sol:[when('heat','>',30,[on('fan',1),on('lamp',1)],[on('fan',0),on('lamp',0)])],
  check:(p,q)=>{const s=trial(p,q,[[4,{temp:22}],[4,{temp:38}],[4,{temp:20}]]);const a=last(s,2.5,4),b=last(s,6.5,8),c=last(s,10.5,12);return[['The fan starts when it is 38 degrees',every(b,x=>x.o.fan.on)],['The fan rests when it is cool',any(s,x=>x.o.fan.on)&&every(a.concat(c),x=>!x.o.fan.on)],['The red lamp warns when it is hot',every(b,x=>x.o.lamp.on)&&every(a.concat(c),x=>!x.o.lamp.on)]]}},
 {id:'a7',scene:'field',name:'Thirsty mahangu',place:'Oshana',grade:'Grade 5 to 7',job:'Irrigation engineer',
  story:'Water is precious. Give the mahangu a drink only when the soil is dry.',learn:'Feedback: the machine changes the world, then measures it again.',
  parts:[{id:'soil',kind:'soil',label:'Soil sensor'},{id:'pump',kind:'pump',label:'Water pump'}],pal:['ifs','on','wait'],env:{soil:45},dyn:1,
  sol:[when('soil','<',35,[on('pump',1)],[on('pump',0)])],
  check:(p,q)=>{const s=trial(p,q,[[60,{soil:30}]],{dyn:1}),w=trial(p,q,[[5,{soil:85}]]);const ran=any(s,x=>x.o.pump.on);return[['The pump helps when the soil is dry',ran],['No water wasted on wet soil',ran&&every(last(w,1,5),x=>!x.o.pump.on)],['After one minute the plants are happy',ran&&every(last(s,15,60),x=>x.env.soil>=20&&x.env.soil<=90)]]}},
 {id:'a8',scene:'tank',name:'Water tank watcher',place:'Kunene',grade:'Grade 5 to 7',job:'Water technician',
  story:'The village tank runs dry and nobody notices. A sensor in the lid measures how far down the water is.',learn:'Choices inside choices: more than two answers.',
  parts:[{id:'eye',kind:'dist',label:'Water sensor'},{id:'green',kind:'led',color:'green',label:'Full lamp'},{id:'red',kind:'led',color:'red',label:'Empty lamp'},{id:'bell',kind:'buzzer',label:'Alarm'}],pal:['ifs','on','beep','wait'],env:{dist:40},
  sol:[when('eye','<',60,[on('green',1),on('red',0)],[on('green',0),on('red',1),when('eye','>',150,[beep('bell',440)])])],
  check:(p,q)=>{const s=trial(p,q,[[3,{dist:15}],[3,{dist:110}],[4,{dist:190}],[3,{dist:15}]]);const a=last(s,1.8,3),m=last(s,5,6),e=last(s,7,10),z=last(s,12,13);return[['Water near the lid: green lamp only',every(a.concat(z),x=>x.o.green.on&&!x.o.red.on)],['Water far down: red lamp only',every(e.concat(m),x=>x.o.red.on&&!x.o.green.on)],['The alarm beeps only when it is nearly empty',any(e,x=>x.o.bell.on)&&!any(a.concat(m,z),x=>x.o.bell.on)]]}},
 {id:'a9',scene:'elephant',name:'Elephant alarm',place:'Zambezi',grade:'Grade 5 to 7',job:'Conservation technologist',
  story:'Elephants visit the garden at night. A flashing light and a beep ask them kindly to walk on, and nobody gets hurt.',learn:'Combining ideas: sense, repeat, flash, beep.',
  parts:[{id:'watch',kind:'pir',label:'Movement sensor'},{id:'lamp',kind:'led',color:'yellow',label:'Flash lamp'},{id:'horn',kind:'buzzer',label:'Horn'}],pal:['ifs','on','beep','wait','rep'],env:{pir:0,light:12},
  sol:[when('watch','1',0,[{k:'rep',n:3,b:[on('lamp',1),beep('horn',660),on('lamp',0),wait(.5)]}],[on('lamp',0)])],
  check:(p,q)=>{const s=trial(p,q,[[4,{pir:0}],[6,{pir:1}],[8,{pir:0}]]);const a=last(s,0,4),b=last(s,4,10),c=last(s,15,18);let f=0;b.forEach((x,i)=>{if(i&&x.o.lamp.on!==b[i-1].o.lamp.on)f++});return[['The lamp flashes when something moves',f>=4],['The horn beeps too',any(b,x=>x.o.horn.on)],['Quiet and dark when nobody is there',f>0&&!any(a.concat(c),x=>x.o.lamp.on||x.o.horn.on)]]}},
 {id:'a10',scene:'rover',name:'Dune rover',place:'Namib Desert',grade:'Grade 6 to 7',job:'Robotics engineer',
  story:'Your rover explores the desert alone. It must see the rocks and drive around them.',learn:'Autonomy: a robot that decides for itself, again and again.',
  parts:[{id:'eye',kind:'dist',label:'Rover eye'},{id:'wheels',kind:'rover',label:'Rover wheels'}],pal:['ifs','drive','wait','rep'],env:{},
  sol:[when('eye','<',50,[drive('wheels','right')],[drive('wheels','go')])],
  check:(p,q)=>{const s=trial(p,q,[[45,{}]]),r=s[s.length-1].r;return[['The rover explores 10 metres or more',r.dist>=10],['It turns away from rocks',r.turns>=3&&r.dist>2],['It never bumps into anything',r.dist>2&&r.crash<.01]]}}
];
PROJECTS.push({id:'free',scene:'free',name:'My own invention',place:'Your imagination',grade:'All grades',job:'Inventor',free:1,story:'Choose your own parts. What does your home, your school or your village need?',learn:'Inventing: a problem, an idea, a machine.',parts:[{id:'lamp1',kind:'led',color:'red',label:'Lamp 1'},{id:'button1',kind:'button',label:'Button 1'}],pal:['on','ifs','wait','rep','beep','servo','show'],env:{light:70},sol:[when('button1','1',0,[on('lamp1',1)],[on('lamp1',0)])]});
const projById=id=>PROJECTS.find(p=>p.id===id);
