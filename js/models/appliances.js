import { THREE, group, material, add, softBox, box, cylinder, sphere, ring, profile, aimCylinder,
  canvasTexture, approach, particles, ambientTone } from './primitives.js';

function oven() {
  const root = group();
  const steel = material('#aeb7b9',{metalness:.42,roughness:.26});
  const glass = material('#4f5d62',{roughness:.22,transparent:true,opacity:.4});
  const inside = material('#302c29',{roughness:.57});
  const heating = material('#933b21',{emissive:'#ff6929',emissiveIntensity:0});
  const screws = material('#595f60',{metalness:.5});
  const light = new THREE.PointLight('#ffb06a',0,2);
  light.position.set(0,.2,.17); root.add(light);
  const w=1.8,h=1.67,d=1.14;
  box(root,inside,w,h,.13,0,0,-.53);
  for (const side of [-1,1]) box(root,steel,.16,h,d,side*.82,0,0);
  for (const y of [-.78,.77]) box(root,steel,w,.16,d,0,y,0);
  box(root,steel,1.53,.30,.14,0,.63,.55);
  let display='180°';
  const digits = canvasTexture(192,64,(ctx,c) => {
    ctx.fillStyle='#101a19'; ctx.fillRect(0,0,c.width,c.height);
    ctx.fillStyle='#a7eed6'; ctx.font='bold 37px monospace'; ctx.textAlign='center';
    ctx.fillText(display,c.width/2,45);
  });
  add(root,new THREE.PlaneGeometry(.47,.137),new THREE.MeshBasicMaterial({map:digits.texture}),0,.625,.627);
  for (const x of [-.61,.61]) {
    const dial=cylinder(root,screws,.09,.09,.09,x,.63,.632);
    dial.rotation.x=Math.PI/2;
    box(root,steel,.012,.05,.013,x,.662,.684);
  }
  for (const y of [-.47,-.16,.13]) {
    for (const x of [-.65,.65]) box(root,screws,.034,.025,.77,x,y,-.02);
    for (let i=-5;i<=5;i++) box(root,screws,.012,.012,.76,i*.113,y,-.02);
    box(root,steel,1.31,.015,.035,0,y,.35);
  }
  const heatingLoop=ring(root,heating,.41,.025,0,.295,-.027,true);
  heatingLoop.scale.x=1.35; heatingLoop.scale.y=.71;
  const door=group(root,0,-.73,.58);
  const frame=material('#313a3a',{roughness:.4});
  box(door,glass,1.35,1.09,.055,0,.60,.035);
  for (const y of [.085,1.10]) box(door,frame,1.76,.16,.11,0,y,.04);
  for (const x of [-.786,.786]) box(door,frame,.185,1.17,.11,x,.59,.04);
  box(door,steel,1.31,.058,.07,0,1.04,.137);
  let angle = 0, heat = 0;
  return {
    root, surface:steel, width:2.29,height:2.18,yaw:-.16,pitch:.19, center:-.12, framing:.73,
    update(state, visible, _time, delta, reduced) {
      const target = visible && state.open ? 1.54 : 0;
      const hot = state.power ? state.heat / 140 : 0;
      angle = approach(angle,target,delta,reduced);
      heat = approach(heat,hot,delta,reduced);
      door.rotation.x=angle;
      heating.emissiveIntensity=heat*.9;
      light.intensity=heat*.9+(state.open && visible ? .75 : 0);
      const status = state.timer > Date.now() ? Math.max(1,Math.ceil((state.timer-Date.now())/60000))+'m' : state.power ? state.heat+'°' : 'OFF';
      if (status !== display) { display=status; digits.paint(); }
      return angle!==target || heat!==hot;
    }
  };
}

function cooktop() {
  const root=group();
  const frame=material('#747d7c',{metalness:.44});
  const surface=material('#1a2325',{roughness:.22,metalness:.28});
  const icon=material('#a8b5b4');
  softBox(root,frame,1.88,.16,1.33,0,-.11,0,.045);
  softBox(root,surface,1.84,.08,1.29,0,0,0,.028);
  const zones=['frontLeft','frontRight','rearLeft','rearRight'].map((key,i) => {
    const x=i%2 ? .44 : -.44, z=i<2 ? .27 : -.29;
    const heat=material('#583834',{emissive:'#ff3216',emissiveIntensity:0});
    ring(root,icon,.27,.009,x,.055,z,true);
    ring(root,heat,.225,.014,x,.055,z,true);
    ring(root,heat,.145,.011,x,.055,z,true);
    cylinder(root,icon,.013,.013,.008,x,.056,z);
    return { key,heat };
  });
  for (let i=-2;i<=2;i++) cylinder(root,icon,.014,.014,.009,i*.088,.052,.54);
  return {
    root,width:2.15,height:1.51,yaw:-.30,pitch:.72,framing:.62,
    update(state) {
      zones.forEach(({key,heat}) => { heat.emissiveIntensity=state[key] ? .35+state.heat*.27 : 0; });
    }
  };
}

function hood() {
  const root=group();
  const steel=material('#a9b3b2',{metalness:.48,roughness:.31});
  const filter=material('#454b4b');
  const bulb=material('#f5dfb7',{emissive:'#ffe2a6',emissiveIntensity:0});
  box(root,steel,.50,.99,.47,0,.28,-.13);
  softBox(root,steel,1.77,.21,.90,0,-.27,0,.025);
  for (const x of [-.39,.39]) {
    box(root,filter,.72,.034,.57,x,-.391,-.025);
    for (let row=-4;row<=4;row++) box(root,steel,.67,.012,.013,x,-.415,row*.06);
  }
  const fan=group(root,0,-.426,-.13);
  cylinder(fan,filter,.21,.21,.042,0,0,0);
  for(let i=0;i<4;i++) {
    const blade=group(fan); blade.rotation.y=i*Math.PI/2;
    softBox(blade,steel,.19,.015,.08,.135,-.027,0,.008);
  }
  for(const x of [-.39,.39]) cylinder(root,bulb,.075,.075,.03,x,-.396,.32);
  return {
    root,surface:steel,height:1.50,width:1.96,pitch:-.45,yaw:-.25,
    update(state,visible,_time,delta,reduced) {
      bulb.emissiveIntensity=state.light ? state.brightness/22 : 0;
      if (visible && state.power && !reduced) { fan.rotation.y+=delta*state.speed*4; return true; }
      return false;
    }
  };
}

function beverage(entry) {
  const root=group();
  const body=material('#57635b',{roughness:.35});
  const steel=material('#a7aeac',{metalness:.52,roughness:.27});
  const rubber=material('#25302d');
  const beverage=material('#7c492b',{roughness:.24});
  const indicator=material('#7ea294',{emissive:'#89ffe1',emissiveIntensity:0});
  let stream, cupFill, moving, origin, isKettle=entry.model==='kettle', isToast=entry.model==='toaster';
  if (isKettle) {
    profile(root,body,[[0,-.68],[.42,-.68],[.53,-.58],[.52,-.30],[.46,.16],[.35,.37],[.28,.48],[0,.48]],0,0,0);
    cylinder(root,rubber,.485,.49,.09,0,-.65,0);
    cylinder(root,steel,.27,.29,.04,0,.487,0);
    cylinder(root,steel,.10,.10,.04,0,.54,0);
    aimCylinder(root,steel,.133,[-.43,.1,0],[-.64,.4,0],.092);
    const handle=ring(root,rubber,.34,.061,.46,.02,0); handle.scale.y=1.18;
    sphere(root,indicator,.035,.33,-.53,.33);
    origin=[-.61,.43,.02];
  } else if (isToast) {
    softBox(root,body,1.47,.75,.68,0,-.23,0,.15);
    softBox(root,steel,1.42,.12,.65,0,.2,0,.055);
    moving=group(root,0,.26,0);
    for(const z of [-.145,.145]) {
      softBox(root,rubber,1.05,.016,.102,0,.27,z,.012);
      softBox(moving,beverage,.82,.28,.064,0,.17,z,.032);
    }
    cylinder(root,indicator,.033,.033,.03,.79,-.1,.15).rotation.z=Math.PI/2;
    origin=[0,.28,.03];
  } else {
    softBox(root,body,1.19,.21,.87,0,-.72,.06,.07);
    softBox(root,body,.99,1.27,.40,0,-.03,-.29,.07);
    softBox(root,body,1.20,.46,.76,0,.53,.015,.095);
    box(root,steel,1.03,.029,.66,0,-.599,.125);
    cylinder(root,steel,.21,.17,.21,0,.23,.24);
    cylinder(root,rubber,.041,.041,.15,0,.094,.24);
    const porcelain=material('#eee7d7');
    profile(root,porcelain,[[0,-.58],[.20,-.58],[.225,-.50],[.25,-.25],[.23,-.25],[.20,-.48],[.17,-.53],[0,-.53]],0,0,.24);
    ring(root,porcelain,.114,.028,.254,-.38,.24);
    cupFill=cylinder(root,beverage,.20,.17,.026,0,-.515,.24);
    stream=cylinder(root,beverage,.016,.012,.42,0,-.19,.24);
    sphere(root,indicator,.04,.37,.57,.38);
    origin=[0,-.23,.25];
  }
  const steam=particles(root,{count:10});
  return {
    root,surface:body,width:isKettle?1.63:1.78,height:1.95,yaw:-.31,pitch:.17,
    update(state,visible,time,_delta,reduced) {
      const age=state.cycle ? (Date.now()-state.cycle)/1000 : Infinity;
      const active=visible && age<(isToast?6:7);
      const pouring=active && age>.38 && age<6.45;
      indicator.emissiveIntensity=active?2:0;
      if(stream) {
        stream.visible=pouring;
        stream.position.x=reduced?0:.014*Math.sin(time*20);
        cupFill.visible=state.cycle>0;
        cupFill.position.y=-.52+.225*Math.min(1,age/6.65);
      }
      if(moving) {
        moving.position.y = (active ? Math.max(-.15,.23-age*.48) : .24)+(age>=6&&age<6.45&&!reduced ? .12*Math.sin((age-6)*9) : 0);
        moving.children.forEach(part=>part.material.color.set(state.cycle ? ['#c1914d','#b57b38','#a26936','#945a2f','#804a30','#693921'][state.heat-1] : '#c9a371'));
      }
      steam(active && !reduced && age>.7,time*.52,(sprite,t,i) => {
        sprite.position.set(origin[0]+(i%3-1)*.084+Math.sin(i+t*4)*t*.17,origin[1]+t*.74,origin[2]+(i%2)*.085);
        sprite.scale.set(.18+t*.27,.11+t*.34,1);
        sprite.material.opacity=Math.sin(Math.PI*t)*.27;
      });
      return active || (Boolean(moving) && age>=6 && age<6.45);
    }
  };
}

function television() {
  const root=group();
  const edge=material('#293330',{roughness:.32,metalness:.28});
  softBox(root,edge,2.26,1.29,.109,0,.116,0,.035);
  for (const x of [-.77,.77]) {
    aimCylinder(root,edge,.026,[x*.91,-.49,0],[x,-.739,.27],.021);
    aimCylinder(root,edge,.025,[x*.91,-.49,0],[x*.99,-.739,-.23],.021);
  }
  let mode='Off', motion=0;
  const ink=canvasTexture(384,216,(ctx,c) => {
    const w=c.width,h=c.height;
    ctx.fillStyle='#101b1a'; ctx.fillRect(0,0,w,h);
    if(mode==='Off') return;
    if(mode==='Clock') {
      const bg=ctx.createLinearGradient(0,0,w,h);
      bg.addColorStop(0,'#173f48');bg.addColorStop(1,'#102126');
      ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#d7f9de';ctx.font='56px sans-serif';ctx.textAlign='center';
      ctx.fillText(new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}),w/2,h*.58);
      return;
    }
    if(mode==='Color bars') {
      ['#e1ded0','#e4d967','#6cd8dc','#74d791','#cc86c9','#cc605b','#5d74ac'].forEach((color,index) => {
        ctx.fillStyle=color; ctx.fillRect(index*w/7,0,w/7+1,h*.78);
      });
      return;
    }
    const sky=ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#294f70');sky.addColorStop(.49,'#d4a488');sky.addColorStop(1,'#f2dea8');
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#ffdfa2';
    ctx.beginPath();ctx.arc(w*.72 + Math.sin(motion)*12,h*.43,23,0,Math.PI*2);ctx.fill();
    for(let layer=0;layer<4;layer++) {
      ctx.fillStyle=['#6d7d85','#506f75','#3c5c61','#293f46'][layer];
      ctx.beginPath();ctx.moveTo(0,h);
      for(let x=0;x<=w;x+=8) ctx.lineTo(x,h*(.53+layer*.12)+Math.sin(x*.022+layer+motion*.6)*21 + Math.sin(x*.063+layer)*7);
      ctx.lineTo(w,h);ctx.closePath();ctx.fill();
    }
  });
  add(root,new THREE.PlaneGeometry(2.17,1.19),new THREE.MeshBasicMaterial({map:ink.texture,toneMapped:false}),0,.12,.069);
  const led=material('#9cefc5',{emissive:'#80efbd',emissiveIntensity:.1});
  sphere(root,led,.014,1.037,-.483,.065);
  const sound=ambientTone();
  let stamp=0;
  return {
    root,height:1.63,width:2.45,yaw:-.28,pitch:.105,dispose:sound.dispose,
    onChange(state) { sound.update(state.power && state.sound,state.volume); },
    update(state,visible,time,_delta,reduced) {
      const next=state.power ? state.source : 'Off';
      const animated=visible && next==='Nature' && !reduced;
      led.emissiveIntensity=state.power?2:.12;
      if(next!==mode || (animated && time-stamp>.115)) {
        mode=next;motion=time*.15;stamp=time;ink.paint();
      }
      return animated;
    }
  };
}

function radiator() {
  const root=group(), enamel=material('#e0ddd0'), metal=material('#737e7f',{metalness:.36});
  box(root,enamel,1.94,.84,.18,0,0,0);
  for(let i=-11;i<=11;i++) softBox(root,enamel,.055,.81,.10,i*.08,0,.115,.022);
  for(const x of [-.76,.76]) {
    aimCylinder(root,metal,.035,[x,-.36,-.005],[x,-.59,-.005]);
    cylinder(root,enamel,.064,.064,.085,x,-.52,-.004);
  }
  const valve=cylinder(root,metal,.092,.088,.13,.99,-.20,.015); valve.rotation.z=Math.PI/2;
  const wave=particles(root,{color:'#ffc19a',count:10});
  let power=0;
  return {
    root,surface:enamel,height:1.24,width:2.14,yaw:-.29,pitch:.18,
    update(state,visible,time,delta,reduced) {
      const heat=state.power?(state.heat-15)/15:0;
      power=approach(power,heat,delta,reduced);
      enamel.emissive.set('#ec9258');enamel.emissiveIntensity=power*.20;
      wave(visible && power>.05 && !reduced,time*.44,(sprite,t,i)=>{
        sprite.position.set((i-4.5)*.16,.39+t*.55,Math.sin(i)*.11);
        sprite.scale.set(.12+t*.15,.15+t*.21,1);
        sprite.material.opacity=Math.sin(t*Math.PI)*.20*power;
      });
      return power!==heat || Boolean(visible && heat && !reduced);
    }
  };
}

export const applianceModels = { oven, cooktop, hood, coffee:beverage, kettle:beverage, toaster:beverage, television, radiator };
