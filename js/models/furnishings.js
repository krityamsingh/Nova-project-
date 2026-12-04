import { THREE, group, material, box, softBox, cylinder, sphere, ring, profile, add, tube, aimCylinder,
  canvasTexture, approach, particles } from './primitives.js';

const brown='#9e754f';
const pale='#ded1bd';
const stone='#e6ded0';
const dark='#484f47';
const gold='#aa884e';

function texture(kind) {
  return canvasTexture(192,192,(ctx,c)=>{
    const {width:w,height:h}=c;
    ctx.fillStyle='#e4e4e4';ctx.fillRect(0,0,w,h);
    if(kind==='wood') {
      for(let x=1;x<w;x+=2) {
        ctx.strokeStyle=`rgba(44,44,44,${.022+.05*(1+Math.sin(x*.46))/2})`;
        ctx.beginPath();ctx.moveTo(x,0);
        for(let y=8;y<=h;y+=8) ctx.lineTo(x+Math.sin(y*.048+x*.51)*.9+Math.sin(y*.014+x*.13)*1.4,y);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle='rgba(60,60,60,.11)';
      for(let y=0;y<h;y+=3) ctx.fillRect(0,y,w,1);
      ctx.fillStyle='rgba(255,255,255,.31)';
      for(let x=0;x<w;x+=3) ctx.fillRect(x,0,1,h);
    }
  }).texture;
}

const oak=() => material(brown,{map:texture('wood'),roughness:.51});
const cloth=()=>material(pale,{map:texture('cloth'),roughness:.86});
const view=(root,surface,height=1.65,width=2,yaw=-.48,pitch=.26) => ({root,surface,height,width,yaw,pitch,update(){}});

function legs(root,wood,w,d,top,bottom,spread=.07) {
  for(const side of [-1,1]) for(const end of [-1,1]) {
    aimCylinder(root,wood,.038,[side*(w+spread),bottom,end*(d+spread)],[side*w,top,end*d],.061);
  }
}

function table(entry) {
  const root=group(), wood=oak(), fiber=cloth();
  const kind=entry.model;
  if(kind==='island') {
    softBox(root,wood,2.32,.17,1.15,0,.51,0,.038);
    for(const x of [-1.04,1.04]) box(root,wood,.172,1.05,1.12,x,-.064,0);
    box(root,wood,2.01,.99,.105,0,-.057,-.493);
    return view(root,wood,1.70,2.65,-.53,.34);
  }
  const stool=kind==='stool', dining=kind==='diningTable';
  const width=stool?.76:dining?2.08:kind==='sideTable'?.86:1.67;
  const d=dining?1.24:width;
  const top=stool?.41:dining?.48:kind==='sideTable'?.39:.19;
  const bottom=-.66;
  if(dining) softBox(root,wood,width,.122,d,0,top,0,.065);
  else cylinder(root,stool?fiber:wood,width/2,width/2-.027,.095,0,top,0);
  const spread=stool?.06:.075;
  legs(root,wood,width*(dining?.38:.29),d*(dining?.37:.29),top-.039,bottom,spread);
  if(stool) {
    for(const z of [-.26,.26]) aimCylinder(root,wood,.027,[-.26,-.22,z],[.26,-.22,z]);
    for(const x of [-.26,.26]) aimCylinder(root,wood,.027,[x,-.26,-.26],[x,-.26,.26]);
  }
  return view(root,wood,1.49,width+.29,-.51,.34);
}

function seating(entry) {
  const root=group(), fabric=cloth(), wood=oak();
  const variant=entry.model;
  if(variant==='pouf') {
    const form=profile(root,fabric,[[0,-.43],[.49,-.43],[.64,-.35],[.72,-.11],[.70,.13],[.62,.23],[.39,.30],[0,.32]],0,0,0);
    form.scale.z=.92;
    for(let i=0;i<8;i++) ring(root,fabric,.69-Math.abs(i-3)*.017,.011,0,-.30+i*.073,0,true).scale.y=.92;
    return view(root,fabric,1.14,1.68);
  }
  if(variant==='ottoman') {
    softBox(root,fabric,1.59,.39,1.19,0,-.17,0,.15);
    softBox(root,fabric,1.53,.21,1.15,0,.10,0,.137);
    legs(root,wood,.65,.46,-.34,-.49,.01);
    return view(root,fabric,1.17,1.93,-.52,.36);
  }
  if(variant==='sofa') {
    softBox(root,fabric,2.38,.275,.91,0,-.26,-.20,.13);
    softBox(root,fabric,.80,.28,.85,.77,-.26,.54,.13);
    softBox(root,fabric,2.33,.59,.23,0,.054,-.57,.13);
    for(const x of [-1.12,1.12]) softBox(root,fabric,.22,.47,.91,x,-.057,-.18,.12);
    for(const x of [-.72,0,.72]) {
      softBox(root,fabric,.69,.15,x>.5?1.57:.76,x,-.036,x>.5?.20:-.18,.09);
      const pillow=softBox(root,fabric,.67,.47,.19,x,.25,-.48,.12);
      pillow.rotation.x=-.16;
    }
    for(const [x,z] of [[-.98,-.43],[.98,-.43],[-.98,.14],[.98,.76],[.52,.76]]) {
      box(root,wood,.11,.09,.11,x,-.445,z);
    }
    return view(root,fabric,1.43,2.84,-.42,.33);
  }
  const upholstered=variant!=='diningChair';
  const frame=variant==='woodLounge'||!upholstered;
  const w=upholstered?1.01:.73;
  const d=upholstered?.80:.63;
  legs(root,wood,w*.39,d*.39,-.16,-.68,.05);
  softBox(root,frame?wood:fabric,w,.16,d,0,-.19,0,.05);
  softBox(root,upholstered?fabric:wood,w*.91,.17,d*.89,0,-.069,.026,.064);
  if(frame) {
    for(const x of [-w*.45,w*.45]) aimCylinder(root,wood,.036,[x,-.14,-d*.45],[x,.66,-d*.58],.045);
  }
  const back=softBox(root,upholstered?fabric:wood,w*(upholstered?.91:.89),.62,upholstered?.16:.076,0,.31,-d*.45,.078);
  back.rotation.x=-.16;
  if (upholstered) {
    for(const x of [-w*.50,w*.50]) {
      if(frame) aimCylinder(root,wood,.037,[x,-.19,.30],[x,.20,.30]);
      softBox(root,frame?wood:fabric,frame?.09:.17,frame?.083:.31,.73,x,.165,-.03,.046);
    }
  }
  return view(root,upholstered?fabric:wood,1.57,1.37,-.58,.26);
}

function cabinet(entry) {
  const root=group(), wood=oak(), inside=material('#746552',{roughness:.62});
  const brass=material(gold,{metalness:.45,roughness:.31}), light=material('#d7c9b0');
  const books=material('#8a9a8c');
  const kind=entry.model, shelves=['bookshelf','shelves','bookshelfInset'].includes(kind);
  const drawer=['nightstand','drawers','vanity'].includes(kind);
  const tall=['tallCabinet','wardrobe','bookshelf','bookshelfInset'].includes(kind);
  const width=kind==='vanity'||kind==='console'?1.94:tall?1.35:kind==='shelves'?1.65:1.11;
  const height=tall?2.05:kind==='shelves'?1.23:kind==='vanity'?.92:1.19;
  const depth=kind==='shelves'?.36:tall?.65:.69;
  const moving=[];
  if(kind!=='shelves') {
    box(root,inside,width*.95,height*.93,.06,0,0,-depth*.49);
    for(const x of [-width/2,width/2]) box(root,wood,.073,height,depth,x,0,0);
    for(const y of [-height/2,height/2]) box(root,wood,width+.059,.076,depth+.026,0,y,0);
  }
  if(shelves) {
    for(const y of [-.38,0,.39].map(value=>value*height)) {
      box(root,wood,width,.069,depth,0,y,0);
      if(kind==='shelves') {
        for(const x of [-width*.36,width*.36]) box(root,inside,.054,.145,.11,x,y-.065,-.116);
      }
      for(let i=0;i<5;i++) {
        const h=.10+(i*7%5)*.048;
        softBox(root,i%2?light:books,.069,h,.151,-width*.36+i*.072,y+.046+h/2,-.045,.009);
      }
      cylinder(root,light,.10,.09,.106,width*.27,y+.095,.003);
    }
  } else if(drawer) {
    const count=kind==='drawers'?3:2;
    const gap=height*.93/count;
    for(let i=0;i<count;i++) {
      const slide=group(root,0,height*.465-gap*(i+.5),depth*.46);
      slide.userData.extension=.38+i*.13;
      moving.push(slide);
      box(slide,wood,width*.94,gap*.93,.076,0,0,0);
      box(slide,inside,width*.86,.041,depth*.87,0,-gap*.41,-depth*.42);
      for(const x of [-width*.42,width*.42]) box(slide,wood,.033,gap*.58,depth*.87,x,-gap*.10,-depth*.43);
      box(slide,brass,width*.24,.029,.047,0,gap*.23,.059);
    }
  } else {
    if(kind==='wardrobe') {
      aimCylinder(root,brass,.025,[-width*.43,height*.29,0],[width*.43,height*.29,0]);
      for(let i=0;i<4;i++) {
        const x=-width*.27+i*width*.17;
        const hanger=material(['#a09b82','#b7c0a5','#cec0ab','#8d9a9a'][i],{roughness:.85});
        softBox(root,hanger,width*.12,height*.37,.25,x,.04,0,.048);
        ring(root,brass,.037,.008,x,height*.29,.025);
      }
    }
    for(const y of kind==='wardrobe'?[-.77]:[-height*.28,.023,height*.27]) {
      box(root,wood,width*.94,.048,depth*.91,0,y,0);
      for(const x of [-width*.22,width*.19]) {
        softBox(root,light,width*.28,.067,depth*.46,x,y+.06,0,.022);
        softBox(root,books,width*.23,.052,depth*.4,x,y+.11,.019,.018);
      }
    }
    const pair=kind!=='cabinet';
    for (const side of (pair?[-1,1]:[-1])) {
      const pivot=group(root,side*width*.47,0,depth*.5);
      pivot.userData.side=side;
      const leaf=width*(pair?.466:.92);
      const center=-side*leaf*.5;
      softBox(pivot,wood,leaf,height*.947,.055,center,0,0,.018);
      box(pivot,brass,.027,.113,.041,-side*(leaf-.085),.03,.046);
      moving.push(pivot);
    }
  }
  if(['console','nightstand'].includes(kind)) legs(root,wood,width*.41,depth*.38,-height/2,-height/2-.21,.03);
  let open=0;
  return {
    ...view(root,wood,height+.40,width+.56,-.39,.18),
    update(state,visible,_time,delta,reduced) {
      const goal=visible&&state.open?1:0;
      open=approach(open,goal,delta,reduced);
      if (!drawer && !shelves) this.yaw=-.39+open*.36;
      moving.forEach(node=>{
        if(drawer) node.position.z=depth*.46+open*node.userData.extension;
        else node.rotation.y=open*node.userData.side*1.58;
      });
      return open!==goal;
    }
  };
}

function bed() {
  const root=group(), linen=cloth(), wood=oak(), sheet=material('#ebe1d0',{roughness:.86});
  softBox(root,linen,1.56,.97,.18,0,.139,-.93,.095);
  softBox(root,linen,1.57,.30,1.93,0,-.295,.036,.065);
  softBox(root,sheet,1.51,.22,1.86,0,-.038,.041,.10);
  softBox(root,sheet,1.45,.13,1.37,0,.098,.245,.096);
  for(const x of [-.38,.38]) {
    const cushion=softBox(root,linen,.62,.16,.39,x,.145,-.60,.076);
    cushion.rotation.x=-.16;
  }
  legs(root,wood,.65,.81,-.43,-.59,.034);
  return view(root,linen,1.92,2.70,-.61,.48);
}

function fabricSheet(parent,surface,w,depth,y,kind) {
  const geom=new THREE.PlaneGeometry(w,depth,24,22);
  geom.rotateX(-Math.PI/2);
  const pos=geom.attributes.position;
  for(let i=0;i<pos.count;i++) {
    const x=pos.getX(i),z=pos.getZ(i);
    const shift=kind==='rug'?.012:kind==='throw'?.28:.14;
    pos.setY(i,shift*(Math.sin(x*12+z*2)*.22+Math.sin(z*4+x*2)*.24)+(kind==='throw' ? -Math.max(0,z-.19)*.41 : 0));
  }
  geom.computeVertexNormals();
  return add(parent,geom,surface,0,y,0);
}
function textiles(entry) {
  const root=group(), fabric=cloth(), detail=material('#cec1ab',{roughness:.9});
  fabric.side=THREE.DoubleSide;
  const kind=entry.model;
  if(kind==='pillow'||kind==='bedPillow') {
    const w=kind==='bedPillow'?1.36:1.09,h=kind==='bedPillow'?.73:1.02;
    softBox(root,fabric,w,h,.28,0,.025,0,.13);
    tube(root,detail,[[-w*.46,h*.33,.105],[-w*.45,h*.44,.105],[-w*.32,h*.51,.104],[w*.37,h*.50,.106],[w*.49,h*.33,.10]],.008);
    return view(root,fabric,1.34,1.57,-.50,.21);
  }
  if(kind==='curtain') {
    cylinder(root,detail,.032,.032,2.05,0,.94,0).rotation.z=Math.PI/2;
    const panels=[-1,1].map(side=>{
      const pleat=group(root,side*.49,0,0);
      const geom=new THREE.PlaneGeometry(.97,1.81,36,14);
      const pos=geom.attributes.position;
      for(let i=0;i<pos.count;i++) {
        const x=pos.getX(i),y=pos.getY(i);
        pos.setZ(i,.075*Math.sin(x*35)*(1.1-y*.39)+.04*Math.cos(y*2+x*7));
      }
      geom.computeVertexNormals();
      add(pleat,geom,fabric,0,-.023,0);
      for(let n=-2;n<=2;n++) ring(pleat,detail,.036,.010,n*.17,.935,0).rotation.y=Math.PI/2;
      return pleat;
    });
    let open=0;
    return {...view(root,fabric,2.08,2.24,-.23,.06),
      update(state,visible,_time,delta,reduced) {
        const goal=visible&&state.open?1:0;
        open=approach(open,goal,delta,reduced);
        panels.forEach((panel,i)=>{panel.scale.x=1-open*.64;panel.position.x=(i?1:-1)*(.49+open*.31);});
        return open!==goal;
      }
    };
  }
  if(kind==='robe') {
    softBox(root,fabric,.76,1.30,.13,0,-.08,0,.068);
    for(const x of [-1,1]){
      const arm=softBox(root,fabric,.27,.82,.10,x*.48,.04,0,.048);
      arm.rotation.z=x*.24;
      const lapel=softBox(root,detail,.097,.42,.026,x*.092,.35,.08,.015);
      lapel.rotation.z=x*.37;
    }
    box(root,detail,.77,.084,.025,0,-.114,.082);
    return view(root,fabric,1.67,1.43,-.39,.115);
  }
  const width=kind==='runner'?.87:kind==='towel'?.98:kind==='duvet'?1.68:1.64;
  const length=kind==='rug'?1.76:kind==='duvet'?1.83:1.52;
  if(kind==='duvet'||kind==='towel') fabricSheet(root,fabric,width,length,-.068,kind);
  fabricSheet(root,fabric,width,length,.03,kind);
  for(const side of [-1,1]) for(let i=0;i<21;i++) {
    const x=(i/20-.5)*width*.94,z=side*length/2;
    aimCylinder(root,fabric,.006,[x,.019,z],[x+.01*Math.sin(i),.01,z+side*(.067+.019*Math.cos(i))]);
  }
  return view(root,fabric,1.40,width+.41,-.51,.66);
}

function plant(entry) {
  const root=group(), pot=material('#b99874',{roughness:.78});
  const soil=material('#514235');
  const stem=material('#687d46');
  const tall=entry.model==='tree', trailing=entry.model==='trailing', floral=entry.model==='flowers';
  const height=tall?1.98:trailing?1.42:1.65;
  const rim=trailing?.26:.32;
  profile(root,pot,[[0,-.68],[rim*.69,-.68],[rim*.83,-.58],[rim,-.30],[rim*.99,-.26],[rim*.84,-.263],[rim*.80,-.33],[0,-.33]],0,0,0);
  cylinder(root,soil,rim*.84,rim*.81,.027,0,-.331,0);
  const leafShape=new THREE.Shape();
  leafShape.moveTo(0,0);
  leafShape.bezierCurveTo(-.135,.095,-.158,.28,0,.40);
  leafShape.bezierCurveTo(.13,.28,.13,.11,0,0);
  const geometry=new THREE.ShapeGeometry(leafShape,9);
  const greens=['#667f51','#456247','#92a75e','#365e46'].map(color=>material(color,{side:THREE.DoubleSide,roughness:.73}));
  const petals=['#e9d8a1','#e9c9b4','#efe6d4'].map(color=>material(color,{roughness:.72}));
  const branches=tall?17:floral?11:14;
  for(let i=0;i<branches;i++){
    const a=i*2.39996, ring=.28+(i%4)*.09;
    const x=Math.cos(a)*ring,z=Math.sin(a)*ring;
    const y=trailing ? -.31+Math.cos(i*.44)*.07-i*.032 : -.07+i/(branches-1)*(height-.63);
    aimCylinder(root,stem,i<4?.015:.010,[0,-.31,.015],[x,y,z],.006);
    if(floral && i%2===0){
      for(let p=0;p<5;p++) {
        const around=p*2*Math.PI/5;
        sphere(root,petals[i%3],.043,x+Math.sin(around)*.043,y+.027,z+Math.cos(around)*.043);
      }
      sphere(root,stem,.025,x,y+.054,z);
    }
    const leaf=add(root,geometry,greens[i%4],x*.76,y-.06,z*.75);
    leaf.rotation.set((i%3-1)*.29,a,Math.cos(a)*.68);
    leaf.scale.setScalar(tall?1.04:floral?.57:trailing?.61:1.08);
  }
  return view(root,pot,height,1.64,-.41,.17);
}

function ornaments(entry) {
  const root=group(), glaze=material(stone,{roughness:.31}), wood=oak();
  const metal=material('#a48a63',{metalness:.50,roughness:.28});
  const kind=entry.model;
  let surface=glaze,height=1.38,width=1.65, pitch=.28;
  if(kind==='books') {
    const pages=material('#e6d9c0',{roughness:.88});
    for(let i=0;i<5;i++) {
      const book=group(root,0,-.40+i*.17,0);
      book.rotation.y=Math.sin(i*3)*.13;
      const cover=i%2?glaze:material(['#63746a','#a78363','#526b7f'][i/2]);
      softBox(book,cover,1.09-i*.028,.145,.76-i*.019,0,0,0,.022);
      box(book,pages,1.023-i*.028,.103,.73-i*.019,.015,.001,.014);
      box(book,cover,.044,.14,.75-i*.019,-.523+i*.014,0,.005);
    }
  } else if(kind==='basket'){
    surface=cloth();height=1.52;
    profile(root,surface,[[0,-.63],[.42,-.63],[.49,-.54],[.57,.31],[.59,.49],[.54,.51],[.51,.37],[.45,-.52],[0,-.52]],0,0,0);
    for(let i=0;i<13;i++) ring(root,surface,.49+i*.008,.025,0,-.53+i*.078,0,true);
    for(const side of [-1,1]){
      const handle=ring(root,surface,.134,.031,side*.573,.492,0);
      handle.rotation.y=Math.PI/2;
    }
  } else if(kind==='tray'||kind==='boards'){
    surface=wood;
    if(kind==='tray'){
      softBox(root,wood,1.60,.08,.70,0,-.18,0,.032);
      for(const z of [-.345,.345]) box(root,wood,1.60,.108,.045,0,-.11,z);
      for(const x of [-.79,.79]) box(root,wood,.05,.108,.71,x,-.11,0);
    } else {
      for(const x of [-.27,.31]){
        const board=softBox(root,wood,.64,1.10,.059,x,-.1,0,.091);
        board.rotation.z=x*.38;
        ring(root,metal,.057,.014,x,.43,.027);
      }
    }
  } else if(kind==='fruit'){
    const oranges=material('#e2a349'),lime=material('#8ca045');
    profile(root,glaze,[[0,-.30],[.30,-.30],[.51,-.21],[.68,.04],[.66,.10],[.62,.08],[.43,-.12],[.29,-.20],[0,-.20]],0,0,0);
    for(let i=0;i<7;i++) {
      const a=i*2.39996,spread=.19+.04*i;
      const fruit=sphere(root,i%2?oranges:lime,.16,Math.cos(a)*spread,-.055+(i%3)*.05,Math.sin(a)*spread);
      fruit.scale.y=.94;
    }
  } else if(kind==='vase'||kind==='dispenser'||kind==='candle'||kind==='cup'||kind==='utensils'){
    const pump=kind==='dispenser', candle=kind==='candle', cup=kind==='cup', utensils=kind==='utensils';
    const radius=pump?.25:candle?.33:cup?.33:utensils?.36:.42;
    const top=pump?.32:candle?.14:cup?.16:utensils?.13:.48;
    const rim=kind==='vase'?radius*.51:radius;
    profile(root,glaze,[[0,-.46],[radius*.68,-.46],[radius,-.31],[radius*.97,top*.27],[rim,top],[rim*.89,top+.016],[rim*.83,top-.08],[radius*.69,-.35],[0,-.36]],0,0,0);
    if(pump) {
      cylinder(root,metal,.137,.15,.19,0,top+.053,0);
      softBox(root,metal,.42,.062,.09,.10,top+.19,0,.029);
    }
    if(cup) {
      ring(root,glaze,.17,.038,.35,-.11,0);
      cylinder(root,glaze,.53,.48,.057,0,-.472,0);
    }
    if(utensils) {
      for(let i=-2;i<=2;i++){
        const top=[i*.155,.69+Math.sin(i)*.09,i%2*.11];
        aimCylinder(root,i%2?wood:metal,.027,[i*.079,-.16,0],top,.021);
        const spoon=sphere(root,i%2?wood:metal,.087,...top);spoon.scale.set(.65,1.4,.28);
      }
    }
    if(candle) {
      cylinder(root,material('#f1ead4'),radius*.83,radius*.83,.06,0,.048,0);
      cylinder(root,material('#3e3228'),.011,.011,.086,0,.106,0);
      const glow=material('#ffd277',{emissive:'#ff9d2b',emissiveIntensity:2.4});
      const flame=sphere(root,glow,.059,0,.207,0);flame.scale.set(.58,1.36,.58);
      const haze=particles(root,{color:'#ffc887',count:4,additive:true});
      return {...view(root,glaze,1.04,1.16,-.46,.36),
        update(state,visible,time,_delta,reduced) {
          flame.visible=visible&&state.power;
          flame.scale.y=1.36+(reduced?0:.22*Math.sin(time*21));
          haze(flame.visible&&!reduced,time*.78,(sprite,t,i)=>{
            sprite.position.set(Math.sin(i+t)*.023,.21+t*.23,.008);
            sprite.scale.set(.15+t*.09,.20+t*.1,1);
            sprite.material.opacity=Math.sin(t*Math.PI)*.21;
          });
          return flame.visible&&!reduced;
        }
      };
    }
  } else if(kind==='glassware'){
    const glass=material('#b9d8de',{transparent:true,opacity:.54,roughness:.14,side:THREE.DoubleSide});
    for(const [x,z,y] of [[-.43,.07,0],[0,-.14,.08],[.42,.06,0]]){
      profile(root,glass,[[0,-.44],[.15,-.44],[.17,-.36],[.205,.23],[.188,.23],[.16,-.33],[.13,-.42],[0,-.42]],x,y,z);
      ring(root,glaze,.193,.013,x,.23+y,z,true);
    }
  } else {
    for(let i=0;i<5;i++) cylinder(root,glaze,.55-i*.029,.52-i*.028,.055,0,-.36+i*.054,0);
    profile(root,glaze,[[0,-.14],[.26,-.14],[.42,.08],[.46,.27],[.43,.29],[.385,.12],[.25,-.055],[0,-.055]],0,0,0);
  }
  return view(root,surface,height,width,-.43,pitch);
}

function picture(entry) {
  const root=group(), wood=oak();
  const landscape=entry.model==='painting';
  const w=landscape?1.67:1.15,h=landscape?1.10:1.45;
  const artwork=canvasTexture(256,256,(ctx,c)=>{
    const size=c.width;
    const sky=ctx.createLinearGradient(0,0,0,size);
    sky.addColorStop(0,landscape?'#afc3c9':'#f0e2c9');
    sky.addColorStop(1,landscape?'#e9dfcc':'#d5c6a7');
    ctx.fillStyle=sky;ctx.fillRect(0,0,size,size);
    if(landscape){
      for(let i=0;i<4;i++){
        ctx.fillStyle=['#8f9da0','#7d8f91','#607674','#3f6264'][i];
        ctx.beginPath();ctx.moveTo(0,size);
        for(let x=0;x<=size;x+=5) ctx.lineTo(x,size*(.42+i*.15)+Math.sin(x*.041+i)*22+Math.cos(x*.072+i)*11);
        ctx.lineTo(size,size);ctx.closePath();ctx.fill();
      }
    } else {
      ctx.lineWidth=3;ctx.strokeStyle='#73825b';
      ctx.beginPath();ctx.moveTo(119,233);ctx.quadraticCurveTo(116,133,147,56);ctx.stroke();
      for(let i=0;i<7;i++){
        ctx.fillStyle=['#61734e','#889771','#48674b'][i%3];
        ctx.beginPath();ctx.ellipse(125+(i%2?1:-1)*23,187-i*17,25,8,i%2?-.53:.56,0,Math.PI*2);ctx.fill();
      }
    }
  }).texture;
  box(root,wood,w,h,.077,0,0,0);
  add(root,new THREE.PlaneGeometry(w-.095,h-.095),new THREE.MeshBasicMaterial({color:'#e6ddca'}),0,0,.041);
  add(root,new THREE.PlaneGeometry(w-.22,h-.22),new THREE.MeshBasicMaterial({map:artwork}),0,0,.044);
  return view(root,wood,h+.24,w+.24,-.28,.09);
}

function floor(entry){
  const root=group(), base=entry.model==='floor'?oak():material('#e2ddd2');
  if(entry.model==='terrazzo') {
    base.map=canvasTexture(192,192,(ctx,c)=>{
      ctx.fillStyle='#ddd8ce';ctx.fillRect(0,0,c.width,c.height);
      for(let i=0;i<380;i++){
        const x=i*37%192,y=i*73+Math.floor(i/4)*23;
        ctx.fillStyle=['#78756c','#a28b73','#eeece4','#999b90'][i%4];
        ctx.beginPath();ctx.ellipse(x,y%192,1+i%4/2,1+i%3/2,i*.24,0,Math.PI*2);ctx.fill();
      }
    }).texture;
  }
  const tile=entry.model==='terrazzo';
  for(let i=0;i<(tile?4:7);i++){
    if(tile) box(root,base,.826,.065,.826,(i%2-.5)*.845,0,(Math.floor(i/2)-.5)*.845);
    else box(root,base,1.78-(i%3)*.064,.037,.211,Math.sin(i*4)*.037,.03,(i-3)*.216);
  }
  return view(root,base,1.53,2.18,-.39,.79);
}

export const furnishingModels = {
  coffeeTable:table,diningTable:table,island:table,stool:table,sideTable:table,
  sofa:seating,lounge:seating,woodLounge:seating,ottoman:seating,pouf:seating,diningChair:seating,
  console:cabinet,vanity:cabinet,drawers:cabinet,cabinet,tallCabinet:cabinet,wardrobe:cabinet,nightstand:cabinet,
  bookshelf:cabinet,shelves:cabinet,bookshelfInset:cabinet,bed,
  pillow:textiles,bedPillow:textiles,throw:textiles,duvet:textiles,runner:textiles,towel:textiles,robe:textiles,curtain:textiles,rug:textiles,
  plant,tree:plant,trailing:plant,flowers:plant,
  vase:ornaments,art:picture,painting:picture,books:ornaments,crockery:ornaments,glassware:ornaments,fruit:ornaments,boards:ornaments,
  utensils:ornaments,cup:ornaments,basket:ornaments,tray:ornaments,candle:ornaments,dispenser:ornaments,floor,terrazzo:floor
};
