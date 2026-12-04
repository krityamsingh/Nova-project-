import { ITEMS } from '../nova-products.js';
import { MODELS } from '../nova-models.js';
import { THREE, group, material, add, box, cylinder, softBox, particles, canvasTexture, approach } from './primitives.js';

const radians = degrees => degrees * Math.PI / 180;

export function novaModel(entry) {
  const { index,key } = entry.product;
  const product = ITEMS[index];
  const root=group(), rotor=group(root);
  const adjustable=[], emissive=[];
  const steel=material('#a6adae',{metalness:.44,roughness:.31});
  const indicator=material('#a9f0ce',{emissive:'#a9f0ce',emissiveIntensity:0});
  const sizes={
    glow:[1.94,1.41], vision:[1.87,1.28], secure:[1.96,1.28], connect:[1.53,1.59],
    climate:[1.97,1.97], pure:[2.36,1.43], sense:[1.67,1.70], doorview:[1.98,1.18],
    breeze:[1.58,2.55], hub:[1.3,2.12]
  };
  for (const part of MODELS[index]()) {
    const originalColor=part.col==='F'?product.c[0][1]:part.col;
    const isOldThermostatDisplay=key==='climate'&&part.em&&Math.abs(part.at[0])<.38&&Math.abs(part.at[1])<=.16;
    if (isOldThermostatDisplay) continue;
    const shape=new THREE.BufferGeometry();
    shape.setAttribute('position',new THREE.Float32BufferAttribute(part.P,3));
    shape.setAttribute('normal',new THREE.Float32BufferAttribute(part.N,3));
    shape.setIndex(part.Ix);
    const surface=material(originalColor,{roughness:1-part.gl*.77,metalness:part.gl*.34,
      side:THREE.DoubleSide,emissive:originalColor,emissiveIntensity:0});
    const mount=group(part.spin?rotor:root);
    mount.rotation.y=radians(part.orbit);
    const mesh=add(mount,shape,surface,...part.at);
    mesh.rotation.set(...part.rot.map(radians),'ZYX');
    if(part.col==='F') adjustable.push(surface);
    if(part.em) emissive.push({surface,part});
  }

  if(key==='pure') {
    rotor.position.y=.935;
    cylinder(rotor,steel,.09,.09,.027,0,0,0);
    for(let i=0;i<5;i++){
      const blade=group(rotor);blade.rotation.y=i*Math.PI*2/5;
      const vane=softBox(blade,steel,.19,.015,.074,.153,.002,0,.009);
      vane.rotation.y=.39;
    }
  }
  let shutter, bolt, display, shown='21';
  if(key==='vision'||key==='doorview') {
    const isDoor=key==='doorview', y=isDoor?.48:.12;
    shutter=group(root,0,y+.26,isDoor?.305:.605);
    softBox(shutter,material('#273436'),isDoor?.25:.42,isDoor?.166:.289,.028,0,0,0,.026);
    box(shutter,steel,isDoor?.078:.126,.012,.007,0,0,.018);
  }
  if(key==='secure') bolt=softBox(root,steel,.23,.155,.16,.333,-.21,0,.023);
  if(key==='climate') {
    display=canvasTexture(128,76,(context,canvas)=>{
      context.fillStyle='#11191e';context.fillRect(0,0,canvas.width,canvas.height);
      context.fillStyle='#ecf8ee';context.textAlign='center';context.font='bold 47px sans-serif';
      context.fillText(shown,canvas.width/2,55);
    });
    add(root,new THREE.PlaneGeometry(.63,.37),new THREE.MeshBasicMaterial({map:display.texture,toneMapped:false}),0,0,.212);
  }
  if(key==='hub'||key==='connect') {
    const hub=key==='hub';
    add(root,new THREE.SphereGeometry(.032,12,8),indicator,0,hub?-.063:.273,hub?.883:.408);
  }
  const hasAir=key==='breeze'||key==='pure';
  const air=hasAir?particles(root,{color:'#c4f6ed',count:14,additive:true}):null;
  let lastFinish, lastRing=0, chime, openness=0, rpm=0;
  const [height,width]=sizes[key];

  function chimeOnce() {
    const Audio=window.AudioContext ?? window.webkitAudioContext;
    if(!Audio) return;
    chime?.close().catch(()=>{});
    const audio=new Audio();
    chime=audio;
    const delay=audio.currentTime;
    [659,523].forEach((hz,i)=>{
      const tone=audio.createOscillator(),gain=audio.createGain(),start=delay+i*.26;
      tone.frequency.value=hz;gain.gain.setValueAtTime(.10,start);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.48);
      tone.connect(gain).connect(audio.destination);
      tone.start(start);tone.stop(start+.49);
      if(i===1) tone.onended=()=>{if(chime===audio){audio.close().catch(()=>{});chime=null;}};
    });
    audio.resume().catch(()=>{});
  }
  return {
    root,width,height,center:key==='pure'?.38:key==='breeze'?-.27:0,
    yaw:key==='breeze'?-.29:-.37,pitch:key==='breeze'?-.45:key==='hub'||key==='pure'?.31:.13,
    onChange(state) {
      if(key==='doorview'&&state.power&&state.cycle&&state.cycle!==lastRing) chimeOnce();
      lastRing=state.cycle;
    },
    dispose() { chime?.close().catch(()=>{});chime=null; },
    update(state,visible,time,delta,reduced) {
      const finish=product.c.find(([name])=>name===state.finish)?.[1]??product.c[0][1];
      if(finish!==lastFinish) {
        adjustable.forEach(surface=>surface.color.set(finish));
        lastFinish=finish;
      }
      let active=Boolean(state.power ?? state.locked);
      if(key==='sense') active=active&&state.motion;
      let displayPower=active?1:0;
      if(key==='glow') {
        emissive.forEach(({surface})=>surface.emissive.set(state.color));
        displayPower*=state.brightness/100 * 3;
      }
      if(key==='hub'||key==='pure') displayPower*=Number(state.indicator);
      if(key==='breeze') displayPower=state.light?state.brightness/100*2.5:0;
      if(key==='doorview'&&state.cycle&&Date.now()-state.cycle<2000) displayPower*=reduced?2:1.9+Math.sin(time*18)*.65;
      for(const {surface,part} of emissive) surface.emissiveIntensity=displayPower*part.em*1.45;
      indicator.emissiveIntensity=displayPower*1.7;

      const goal=shutter?(state.privacy||!state.power?1:0):bolt?(state.locked?1:0):0;
      openness=approach(openness,goal,delta,reduced);
      if(shutter) shutter.position.y=(key==='doorview'?.48:.12)+.27*(1-openness);
      if(bolt) bolt.position.x=.346+openness*.103;
      if(display) {
        const next=state.power?state.heat+'°':'–';
        if(next!==shown){shown=next;display.paint();}
      }
      const target=hasAir&&visible&&state.power?state.speed*4:0;
      rpm=approach(rpm,target,delta,reduced);
      if(hasAir) {
        if(!reduced) rotor.rotation.y+=delta*rpm;
        const up=key==='pure'?1:-1;
        air(Boolean(visible&&rpm&&!reduced),time*(.37+rpm*.045),(sprite,t,i)=>{
          const angle=i*2.39996+time*.54,r=(up===1?.17:.34)+t*.50;
          sprite.position.set(Math.cos(angle)*r,(up===1?.93:-.16)+up*t*.79,Math.sin(angle)*r);
          sprite.scale.set(.10+t*.25,.13+t*.21,1);
          sprite.material.opacity=Math.sin(t*Math.PI)*.32;
        });
      }
      const ringing=key==='doorview'&&Boolean(state.cycle)&&Date.now()-state.cycle<2000;
      return openness!==goal||(!reduced&&(rpm>0||ringing));
    }
  };
}
