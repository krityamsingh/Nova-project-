import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
export { THREE };

export function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: .5, ...options });
}

export function add(parent, geometry, surface, x, y, z) {
  const mesh = new THREE.Mesh(geometry, surface);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export function box(parent, surface, w, h, d, x, y, z) {
  return add(parent, new THREE.BoxGeometry(w, h, d), surface, x, y, z);
}

export function cylinder(parent, surface, top, bottom, h, x, y, z) {
  return add(parent, new THREE.CylinderGeometry(top, bottom, h, 24), surface, x, y, z);
}

export function sphere(parent, surface, radius, x, y, z) {
  return add(parent, new THREE.SphereGeometry(radius, 18, 12), surface, x, y, z);
}

export function tube(parent, surface, path, radius) {
  const curve = new THREE.CatmullRomCurve3(path.map(point => new THREE.Vector3(...point)));
  return add(parent, new THREE.TubeGeometry(curve, 32, radius, 6), surface, 0, 0, 0);
}

export function profile(parent, surface, points, x, y, z) {
  return add(parent, new THREE.LatheGeometry(points.map(point => new THREE.Vector2(...point)), 48), surface, x, y, z);
}

export function glowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const context = canvas.getContext('2d');
  const fade = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, 'rgba(255,255,255,.96)');
  fade.addColorStop(.22, 'rgba(255,255,255,.5)');
  fade.addColorStop(.55, 'rgba(255,255,255,.18)');
  fade.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = fade;
  context.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

export function group(parent, x=0, y=0, z=0) {
  const node = new THREE.Group();
  node.position.set(x,y,z);
  parent?.add(node);
  return node;
}

export function ring(parent, surface, radius, thickness, x, y, z, horizontal=false) {
  const object = add(parent, new THREE.TorusGeometry(radius, thickness, 8, 32), surface, x, y, z);
  if (horizontal) object.rotation.x = Math.PI / 2;
  return object;
}

export function softBox(parent, surface, w, h, d, x=0, y=0, z=0, round=.08) {
  const r = Math.min(w/2,h/2,d/2,round);
  const shape = new THREE.Shape();
  shape.moveTo(-w/2+r,-h/2);
  shape.lineTo(w/2-r,-h/2);
  shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);
  shape.lineTo(w/2,h/2-r);
  shape.quadraticCurveTo(w/2,h/2,w/2-r,h/2);
  shape.lineTo(-w/2+r,h/2);
  shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);
  shape.lineTo(-w/2,-h/2+r);
  shape.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
  const bevel = r * .46;
  const geometry = new THREE.ExtrudeGeometry(shape,{depth:d - bevel*2, bevelEnabled:true,
    bevelThickness:bevel, bevelSize:bevel, bevelSegments:2, curveSegments:7, steps:1});
  geometry.translate(0,0,-d/2+bevel);
  return add(parent,geometry,surface,x,y,z);
}

export function aimCylinder(parent, surface, radius, from, to, farRadius=radius) {
  const start = new THREE.Vector3(...from), end = new THREE.Vector3(...to);
  const direction = end.clone().sub(start);
  const center = start.clone().addScaledVector(direction,.5);
  const mesh = cylinder(parent,surface,farRadius,radius,direction.length(),center.x,center.y,center.z);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
  return mesh;
}

export function canvasTexture(width, height, draw) {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const context = canvas.getContext('2d');
  function paint() {
    draw(context, canvas);
    texture.needsUpdate = true;
  }
  paint();
  return { texture, paint };
}

export function approach(current, target, delta, direct=false, rate=8) {
  return direct || Math.abs(target-current) < .002 ? target
    : current + (target-current) * (1 - Math.exp(-delta * rate));
}

export function particles(root, { color='#e9eff2', count=12, additive=false }={}) {
  const map = glowTexture();
  const sprites = Array.from({length:count}, () => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map, color, opacity:0, depthWrite:false, blending:additive ? THREE.AdditiveBlending : THREE.NormalBlending
    }));
    sprite.visible = false;
    root.add(sprite);
    return sprite;
  });
  return (enabled, time, layout) => {
    sprites.forEach((sprite,index) => {
      sprite.visible = enabled;
      if (enabled) layout(sprite, (time + index / count) % 1, index);
    });
  };
}

export function ambientTone() {
  let audio, source, harmony, gain;
  return {
    update(enabled, volume) {
      if (!enabled) {
        if (gain && audio.state === 'running') gain.gain.setTargetAtTime(0,audio.currentTime,.06);
        return;
      }
      const Audio = window.AudioContext ?? window.webkitAudioContext;
      if (!Audio) return;
      if (!audio) {
        audio = new Audio();
        gain = audio.createGain();
        gain.gain.value = 0;
        gain.connect(audio.destination);
        source = audio.createOscillator();
        harmony = audio.createOscillator();
        source.type = 'sine'; source.frequency.value = 110;
        harmony.type = 'sine'; harmony.frequency.value = 164.8;
        for (const voice of [source,harmony]) { voice.connect(gain); voice.start(); }
      }
      audio.resume().catch(() => {});
      gain.gain.setTargetAtTime(.022 * volume / 100,audio.currentTime,.09);
    },
    dispose() {
      if (!audio) return;
      source.stop(); harmony.stop();
      audio.close().catch(() => {});
    }
  };
}
