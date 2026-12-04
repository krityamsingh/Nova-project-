import { THREE, group, material, add, softBox, box, cylinder, sphere, ring, profile, tube, aimCylinder,
  approach, particles } from './primitives.js';

function lamp(entry) {
  const root=group();
  const brass=material('#ab8a52',{metalness:.49,roughness:.32});
  const glass=material('#f0e5d0',{roughness:.30,emissive:'#ffb16e',emissiveIntensity:0});
  const filament=material('#ffe9c4',{emissive:'#ffb16e',emissiveIntensity:0});
  const lower=group(root,0,.06,0);
  const variant=entry.model;
  const light=new THREE.PointLight('#ffb16e',0,2.3);
  if(variant==='sconce') {
    const plate=cylinder(root,brass,.29,.28,.08,-.27,0,-.19);
    plate.rotation.x=Math.PI/2;
    aimCylinder(root,brass,.066,[-.27,0,-.19],[0,.045,.08]);
    cylinder(lower,brass,.113,.129,.11,0,.28,0);
    sphere(lower,glass,.325,0,-.065,0);
    cylinder(lower,filament,.042,.042,.072,0,-.08,.266);
    light.position.set(0,-.05,.19);
  } else {
    const table=variant==='tableLamp';
    const shade=material(table?'#efece0':'#424441',{side:THREE.DoubleSide,roughness:.31});
    if(table) {
      profile(root,glass,[[0,-.76],[.23,-.76],[.27,-.64],[.256,-.47],[.14,-.28],[.10,-.13],[0,-.13]],0,0,0);
      cylinder(root,brass,.108,.12,.21,0,-.15,0);
    } else {
      const rosette=cylinder(root,brass,.18,.18,.08,-.30,.17,-.27); rosette.rotation.x=Math.PI/2;
      tube(root,brass,[[-.29,.13,-.24],[-.28,.50,-.15],[-.03,.54,0],[.04,.33,.16]],.039);
      lower.rotation.z=.18; lower.position.set(.065,.06,.13);
    }
    const r=table?.52:.41;
    profile(lower,shade,[[r,-.09],[r,-.02],[r*.92,.13],[r*.7,.25],[r*.42,.34],[.105,.365]],0,0,0);
    ring(lower,brass,r,.011,0,-.091,0,true);
    cylinder(lower,brass,.065,.069,.085,0,.365,0);
    const bulb=sphere(lower,glass,.12,0,-.12,0); bulb.scale.y=1.24;
    tube(lower,filament,[[-.046,-.13,.096],[-.032,-.195,.11],[0,-.216,.12],[.034,-.194,.11],[.046,-.128,.095]],.008);
    light.position.set(0,-.16,.05);
  }
  lower.add(light);
  let energy=0;
  return {
    root,height:variant==='tableLamp'?1.55:1.25,width:1.15,yaw:-.32,pitch:-.15,center:variant==='tableLamp'?-.16:0,
    update(state,visible,_time,delta,reduced) {
      const goal=visible && state.power ? state.brightness/100 : 0;
      energy=approach(energy,goal,delta,reduced,12);
      glass.emissive.set(state.color);glass.emissiveIntensity=energy*2.1;
      filament.emissive.set(state.color);filament.emissiveIntensity=energy*4;
      light.color.set(state.color);light.intensity=energy*2.2;
      return energy!==goal;
    }
  };
}

function taps(entry) {
  const root=group();
  const brass=material('#ab8b54',{metalness:.58,roughness:.27});
  const dark=material('#4d5957',{metalness:.32});
  const water=material('#abdeff',{roughness:.16,metalness:.12,transparent:true,opacity:.63});
  const shower=entry.model==='shower', wall=entry.model==='wallTap';
  let start,end,valve;
  if(shower) {
    const mount=cylinder(root,brass,.19,.19,.064,0,.49,-.095);
    mount.rotation.x=Math.PI/2;
    tube(root,dark,[[.04,-.34,.14],[.17,-.72,.12],[.04,-.91,.02],[-.23,-.77,-.08],[-.25,-.25,-.095],[-.12,.34,-.095]],.027);
    aimCylinder(root,brass,.052,[.035,-.37,.145],[.047,.36,.165]);
    const head=cylinder(root,brass,.16,.153,.077,.052,.46,.17);
    head.rotation.x=Math.PI*.38;
    for(let i=0;i<9;i++) {
      const x=Math.sin(i*2.4)*.102,y=Math.cos(i*2.4)*.08;
      sphere(root,dark,.012,.052+x,.43+y,.21);
    }
    start=[.048,.41,.23];end=[.16,-.62,.66];
  } else if(wall) {
    for(const x of [-.48,0,.48]) {
      const disk=cylinder(root,brass,.145,.145,.085,x,.09,-.28);
      disk.rotation.x=Math.PI/2;
    }
    tube(root,brass,[[0,.08,-.28],[0,.08,-.13],[0,.05,.14],[0,0,.33],[0,-.10,.37]],.060);
    for(const x of [-.48,.48]) {
      valve=group(root,x,.09,-.19);
      aimCylinder(valve,brass,.038,[0,0,-.04],[0,0,.16]);
      box(valve,brass,.20,.055,.053,0,0,.14);
    }
    start=[0,-.13,.37];end=[0,-.75,.37];
  } else {
    cylinder(root,brass,.28,.28,.08,0,-.67,0);
    cylinder(root,brass,.094,.132,.27,0,-.52,0);
    tube(root,brass,[[0,-.49,0],[0,.40,0],[0,.61,.12],[0,.59,.34],[0,.46,.44],[0,.24,.46]],.052);
    cylinder(root,dark,.051,.048,.052,0,.255,.46);
    valve=group(root,.10,-.48,0);
    box(valve,brass,.24,.055,.056,.12,0,0);
    start=[0,.22,.46];end=[0,-.69,.46];
  }
  const streams=Array.from({length:shower?12:1},(_,i)=>{
    const spread=shower?(i-5.5)*.025:0;
    return aimCylinder(root,water,shower?.006:.018,[start[0]+spread,start[1],start[2]],
      [end[0]+spread*3,end[1]+Math.sin(i)*.05,end[2]],shower?.004:.012);
  });
  const drops=particles(root,{color:'#a6e2fb',count:11,additive:true});
  const steam=particles(root,{color:'#f0f1ea',count:7});
  return {
    root,surface:brass,height:1.86,width:wall?1.64:1.23,yaw:-.44,pitch:.095,
    update(state,visible,time,_delta,reduced) {
      const enabled=visible && state.running;
      const strength=state.flow/100;
      if(valve) valve.rotation.z=enabled?-.42:0;
      water.color.set(state.waterTemp>37?'#b9e8e8':'#9cdbf4');
      water.opacity=.41+strength*.42;
      streams.forEach((stream,i)=>{
        stream.visible=enabled;
        const width=.43+strength*.63+(reduced?0:Math.sin(time*27+i)*.13);
        stream.scale.set(width,1,width);
      });
      drops(enabled&&!reduced,time*1.6,(sprite,t,i)=>{
        sprite.position.set(start[0]+(end[0]-start[0])*t+(i%3-1)*(shower?.10:.025),start[1]+(end[1]-start[1])*t,start[2]+(end[2]-start[2])*t);
        sprite.scale.set(.041,.09,1);sprite.material.opacity=Math.sin(t*Math.PI)*strength*.75;
      });
      steam(enabled&&!reduced&&state.waterTemp>38,time*.61,(sprite,t,i)=>{
        sprite.position.set(end[0]+(i%3-1)*.09,end[1]+t*.48,end[2]+.05);
        sprite.scale.set(.15+.20*t,.11+.20*t,1);
        sprite.material.opacity=Math.sin(Math.PI*t)*.19;
      });
      return enabled&&!reduced;
    }
  };
}

function vessel(entry) {
  const root=group(), enamel=material('#f0eae0',{roughness:.25,side:THREE.DoubleSide});
  const chrome=material('#a0a9a9',{metalness:.55,roughness:.27});
  const water=material('#95d9eb',{transparent:true,opacity:.73,metalness:.2,roughness:.21,side:THREE.DoubleSide,depthWrite:false});
  const isTub=entry.model==='tub';
  const span=isTub?1.24:1.02;
  const depth=isTub?.53:.72;
  const shell=profile(root,enamel,[[0,-.58],[span*.57,-.58],[span*.75,-.47],[span*.88,-.31],[span*.98,-.02],[span,.14],[span*.967,.19],[span*.91,.16],[span*.89,.04],[span*.78,-.21],[span*.62,-.46],[0,-.46]],0,0,0);
  shell.scale.z=depth;
  if (!isTub && entry.room==='kitchen') {
    softBox(root,enamel,1.42,.29,.09,0,-.233,.689,.04);
  }
  const plug=cylinder(root,chrome,.07,.07,.018,0,-.451,0);
  const pool=add(root,new THREE.CircleGeometry(1,52),water,0,-.44,0);
  pool.rotation.x=-Math.PI/2;
  const ripples=Array.from({length:3},(_,i)=> {
    const surface=material('#d7faff',{transparent:true,opacity:0,depthWrite:false});
    const ripple=ring(root,surface,1,.012,.32,-.43,0,true);
    return [ripple,surface,i];
  });
  const steam=particles(root,{color:'#eef2ee',count:12});
  let level=0;
  const jet=aimCylinder(root,water,.016,[.52,.33,-.20],[.52,-.30,-.20],.012);
  if (isTub) {
    const spout=material('#a8adac',{metalness:.58});
    tube(root,spout,[[.59,-.3,-.40],[.59,.41,-.40],[.56,.45,-.30],[.52,.34,-.20]],.025);
  }
  return {
    root,surface:enamel,height:isTub?1.61:1.53,width:2.76,yaw:-.29,pitch:.52,center:-.15,
    update(state,visible,time,delta,reduced) {
      const goal=state.open ? 0 : (state.running && isTub ? Math.max(state.level/100,.95) : state.level/100);
      const change=isTub && state.running ? 1.05 : 5.8;
      level=approach(level,goal,delta,reduced,change);
      const y=-.438+level*.57;
      const fillRadius=span*(.60+.27*level);
      pool.visible=level>.012;pool.position.y=y;pool.scale.set(fillRadius,fillRadius*depth,1);
      plug.position.y=state.open?-.44:-.454;
      jet.visible=Boolean(isTub&&visible&&state.running&&level<.94);
      const active=visible&&isTub&&level>.03&&state.waterTemp>=36&&!reduced;
      steam(active,time*.49,(sprite,t,i)=>{
        sprite.position.set(Math.sin(i*2.4)*.8+t*.1,y+t*.6,Math.cos(i*3.3)*.29);
        sprite.scale.set(.18+t*.33,.13+t*.31,1);
        sprite.material.opacity=Math.sin(t*Math.PI)*(.15+(state.waterTemp-36)*.026);
      });
      ripples.forEach(([mesh,surface,i])=>{
        const p=(time*.87+i/3)%1;
        mesh.visible=jet.visible&&!reduced&&level>.09;
        mesh.position.y=y+.003;
        mesh.scale.set(.08+p*.37,.048+p*.25,1);
        surface.opacity=(1-p)*.40;
      });
      return level!==goal || active || jet.visible&&!reduced;
    }
  };
}

function openingFrame(entry) {
  const root=group();
  const wood=material('#dcdcd0',{roughness:.44});
  const glass=material('#abd5de',{roughness:.18,transparent:true,opacity:.43,side:THREE.DoubleSide});
  const shadow=material('#54605c');
  const brass=material('#9a7b4d',{metalness:.51});
  const door=entry.model==='door';
  const width=door?1.14:1.82,height=door?2.03:1.52;
  for(const side of [-1,1]) {
    box(root,wood,.092,height,.16,side*width/2,0,0);
    box(root,wood,width,.09,.16,0,side*height/2,0);
  }
  const pivot=group(root,-width*.487,0,.095);
  const center=width*.482;
  if(door&&!entry.appearance?.glass) {
    softBox(pivot,wood,width*.95,height*.93,.079,center,0,0,.035);
    for (const y of [-.44,.37]) box(pivot,shadow,width*.74,height*.355,.006,center,y,.042);
    for (const y of [-.44,.37]) box(pivot,wood,width*.712,height*.333,.009,center,y,.045);
  } else {
    box(pivot,glass,width*.94,height*.91,.034,center,0,0);
    for(const y of [-height*.46,0,height*.46]) box(pivot,wood,width*.95,.046,.07,center,y,.003);
    for(const x of [.02,width*.94]) box(pivot,wood,.049,height*.93,.071,x,0,.003);
    if(!door) box(pivot,wood,.048,height*.92,.067,width*.50,0,.003);
  }
  box(pivot,brass,.055,.12,.041,width*.86,-.04,.065);
  box(pivot,brass,.16,.028,.035,width*.79,-.036,.094);
  let angle=0;
  return {
    root,surface:wood,height:height*1.16,width:width*1.15,yaw:-.36,pitch:.06,
    update(state,visible,_time,delta,reduced) {
      const goal=visible&&state.open?(door?-1.33:-.81):0;
      angle=approach(angle,goal,delta,reduced);pivot.rotation.y=angle;
      return angle!==goal;
    }
  };
}

function wallFixture(entry) {
  const root=group(), metal=material('#9b855b',{metalness:.53,roughness:.29});
  const neutral=material('#eeeae0');
  let status;
  if(entry.model==='mirror') {
    const mirror=material('#a1c3ce',{metalness:.66,roughness:.17});
    const pane=cylinder(root,mirror,.68,.68,.043,0,0,0);
    pane.rotation.x=Math.PI/2;
    ring(root,metal,.685,.035,0,0,.032);
    const strike=add(root,new THREE.PlaneGeometry(.083,1.18),material('#ebf8fa',{transparent:true,opacity:.22,depthWrite:false}),-.31,.025,.029);
    strike.rotation.z=-.31;
  } else if(entry.model==='socket') {
    softBox(root,neutral,.96,1.03,.12,0,0,0,.071);
    const opening=material('#303d3e');
    const disk=cylinder(root,neutral,.34,.34,.055,0,-.017,.07);disk.rotation.x=Math.PI/2;
    for(const x of [-.14,.14]) cylinder(root,opening,.049,.049,.02,x,-.025,.104).rotation.x=Math.PI/2;
    box(root,opening,.11,.029,.014,0,-.18,.111);
    status=material('#a2f6c6',{emissive:'#a2f6c6'});
    sphere(root,status,.025,.223,.31,.083);
  } else {
    for(const x of [-.69,.69]) {
      const cap=cylinder(root,metal,.111,.111,.043,x,.04,-.21);
      cap.rotation.x=Math.PI/2;
      aimCylinder(root,metal,.034,[x,.04,-.21],[x,.04,.16]);
    }
    aimCylinder(root,metal,.045,[-.73,.04,.16],[.73,.04,.16]);
  }
  return {
    root,surface:entry.model==='socket'?neutral:metal,height:1.43,width:1.70,yaw:-.31,pitch:.13,
    update(state) { if(status) status.emissiveIntensity=state.power?2.4:.03; }
  };
}

export const fixtureModels = {
  tableLamp:lamp,sconce:lamp,readingLamp:lamp,
  tap:taps,wallTap:taps,shower:taps,sink:vessel,tub:vessel,
  window:openingFrame,door:openingFrame,
  mirror:wallFixture,socket:wallFixture,rail:wallFixture
};
