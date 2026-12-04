import { THREE, material, add, box, cylinder, sphere, tube, profile, glowTexture } from './models/primitives.js';
import { applianceModels } from './models/appliances.js';
import { fixtureModels } from './models/fixtures.js';
import { furnishingModels } from './models/furnishings.js';
import { novaModel } from './models/nova.js';

function fridge() {
  const root = new THREE.Group();
  const steel = material('#aeb9b5', { metalness: .37, roughness: .26 });
  const darkSteel = material('#53605f', { metalness: .46, roughness: .38 });
  const gasket = material('#2b3533');
  const liner = material('#d6e0df', { roughness: .35 });
  const glass = material('#b6d7d7', { roughness: .2, transparent: true, opacity: .62 });
  const trim = material('#e2ebe8', { metalness: .22, roughness: .29 });
  const strip = material('#d3f5ff', { emissive: '#bceeff', emissiveIntensity: 0 });

  box(root, darkSteel, 1.46, 2.62, .095, 0, 0, -.45);
  for (const side of [-1, 1]) {
    box(root, steel, .065, 2.62, .96, side * .695, 0, 0);
    box(root, liner, .032, 2.47, .84, side * .648, 0, -.015);
    box(root, gasket, .045, .055, .14, side * .52, -1.337, .29);
    box(root, liner, .018, 2.47, .027, side * .631, 0, .398);
  }
  box(root, liner, 1.28, 2.49, .045, 0, 0, -.385);
  for (const y of [-1.278, -.49, 1.275]) box(root, steel, 1.39, .075, .96, 0, y, 0);
  box(root, strip, .94, .018, .056, 0, 1.218, -.075);
  box(root, strip, .77, .018, .045, 0, -.55, -.06);

  const fridgeLight = new THREE.PointLight('#d4eeff', 0, 2.5, 2);
  fridgeLight.position.set(0, 1.06, .25);
  const freezerLight = new THREE.PointLight('#b2dcff', 0, 1.8, 2);
  freezerLight.position.set(0, -.62, .24);
  root.add(fridgeLight, freezerLight);
  for (const y of [-.2, .22, .66]) {
    box(root, glass, 1.25, .027, .75, 0, y, -.012);
    box(root, trim, 1.26, .028, .034, 0, y, .36);
  }
  for (const x of [-.325, .325]) {
    box(root, liner, .606, .24, .70, x, -.36, -.035);
    box(root, glass, .593, .14, .018, x, -.317, .33);
    box(root, trim, .26, .027, .014, x, -.26, .343);
  }
  for (const y of [-.756, -1.065]) {
    box(root, liner, 1.22, .17, .73, 0, y, -.018);
    box(root, glass, 1.22, .096, .028, 0, y + .057, .356);
    box(root, trim, .35, .026, .016, 0, y + .092, .377);
    for (const x of [-.37, 0, .37]) {
      const pack = box(root, material(x ? '#a4c4ce' : '#c8d7ce'), .24, .052, .22, x, y + .11, .06);
      pack.rotation.y = x * .22;
    }
  }

  function door(top, bottom) {
    const pivot = new THREE.Group();
    const height = top - bottom;
    const center = (top + bottom) / 2;
    pivot.position.set(.71, center, .46);
    root.add(pivot);
    box(pivot, gasket, 1.405, height - .037, .041, -.71, 0, -.014);
    box(pivot, darkSteel, 1.446, height, .105, -.71, 0, .055);
    box(pivot, steel, 1.426, height - .012, .024, -.71, 0, .116);
    box(pivot, trim, .022, height - .08, .016, -.022, 0, .116);
    box(pivot, liner, 1.28, height - .14, .046, -.71, 0, -.038);
    const handleLength = Math.min(.48, height * .6);
    const handleY = -height / 2 + handleLength / 2 + .095;
    const handle = cylinder(pivot, darkSteel, .022, .022, handleLength, -1.317, handleY, .164);
    sphere(handle, darkSteel, .022, 0, handleLength / 2, 0);
    for (const y of [handleY - handleLength * .4, handleY + handleLength * .4]) {
      box(pivot, darkSteel, .034, .034, .052, -1.317, y, .144);
    }
    return pivot;
  }
  const freshDoor = door(1.316, -.455);
  const iceDoor = door(-.49, -1.308);
  for (const y of [-.59, -.12, .36]) {
    box(freshDoor, liner, 1.16, .039, .19, -.71, y, -.126);
    box(freshDoor, glass, 1.16, .091, .018, -.71, y + .042, -.219);
    for (const x of [-1.272, -.148]) box(freshDoor, liner, .044, .102, .19, x, y + .038, -.128);
  }

  const milk = material('#f1eee2');
  const green = material('#4c7867');
  const orange = material('#d88b45');
  const red = material('#a35140');
  const leaf = material('#66864a');
  const amber = material('#b8a069');
  function jar(parent, body, x, y, z, size = 1) {
    cylinder(parent, body, .079 * size, .082 * size, .142 * size, x, y + .072 * size, z);
    cylinder(parent, trim, .084 * size, .084 * size, .032 * size, x, y + .159 * size, z);
  }
  function bottle(parent, body, x, y, z, size = 1) {
    profile(parent, body, [[0,0],[.067,0],[.069,.152],[.059,.179],[.033,.216],[.031,.252],[0,.252]]
      .map(([r, h]) => [r * size, h * size]), x, y, z);
    cylinder(parent, milk, .034 * size, .034 * size, .027 * size, x, y + .25 * size, z);
  }

  jar(root, red, -.43, .676, .05, 1.17);
  jar(root, amber, -.23, .676, .095);
  bottle(root, green, .13, .676, .016, 1.5);
  bottle(root, milk, .37, .676, .045, 1.38);
  for (const x of [-.43, -.24]) {
    box(root, milk, .14, .218, .12, x, .344, .018);
    box(root, green, .143, .063, .125, x, .293, .018);
    box(root, trim, .108, .028, .104, x, .46, .018);
  }
  jar(root, orange, .25, .235, .103, 1.22);
  jar(root, green, .45, .235, .04, .9);
  for (const [x, y, z, color] of [
    [-.38, -.127, .16, leaf], [-.48, -.142, -.055, leaf], [-.25, -.136, -.02, leaf],
    [.15, -.132, .09, orange], [.28, -.136, .04, orange], [.42, -.127, .173, orange],
    [.43, -.13, -.05, red], [.25, -.126, .235, red]
  ]) sphere(root, color, .069, x, y, z);
  for (const [x, y, color] of [[-.97, -.56, milk], [-.73, -.56, green], [-.43, -.56, red], [-.92, -.095, amber], [-.68, -.095, red]]) {
    bottle(freshDoor, color, x, y, -.135, .88);
  }

  const mistMap = glowTexture();
  const mist = Array.from({ length: 12 }, () => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: mistMap, color: '#d8f0fb', opacity: 0, depthWrite: false
    }));
    root.add(sprite);
    sprite.visible = false;
    return sprite;
  });
  const angles = [0, 0];
  let vaporStart = -Infinity;
  let previousDoors = [0, 0];
  let fogHeight = 0;

  return {
    root, height: 2.77, width: 2.7, yaw: -.15, pitch: .041, framing: .645,
    update(state, visible, time, delta, reduced) {
      const goals = [state.fridgeDoor && visible ? 1.82 : 0, state.freezerDoor && visible ? 1.73 : 0];
      const opened = goals.findIndex((goal, index) => goal && !previousDoors[index]);
      if (opened !== -1) {
        vaporStart = time;
        fogHeight = opened === 0 ? -.27 : -.75;
      }
      previousDoors = goals;
      for (let index = 0; index < angles.length; index++) {
        const distance = goals[index] - angles[index];
        angles[index] = reduced || Math.abs(distance) < .003 ? goals[index]
          : angles[index] + distance * (1 - Math.exp(-delta * 7.2));
      }
      freshDoor.rotation.y = angles[0];
      iceDoor.rotation.y = angles[1];
      fridgeLight.intensity = angles[0] * .74;
      freezerLight.intensity = angles[1] * .63;
      strip.emissiveIntensity = Math.max(...angles) * .63;

      const fogTime = time - vaporStart;
      const misting = goals.some(Boolean) && !reduced && fogTime < 3.25;
      mist.forEach((puff, index) => {
        const t = (fogTime - index * .125) / 1.9;
        puff.visible = misting && t > 0 && t < 1;
        if (!puff.visible) return;
        const spread = ((index * 7) % 13 - 6) / 14;
        puff.position.set(spread * (.65 + t * 1.32), fogHeight - t * .5 + (index % 3) * .1, .43 + t * .82);
        puff.scale.set(.28 + t * .91, .14 + t * .37, 1);
        puff.material.opacity = Math.sin(t * Math.PI) * .40;
      });
      return misting || angles.some((angle, index) => angle !== goals[index]);
    }
  };
}

function pendant() {
  const root = new THREE.Group();
  const ceramic = material('#eeeae0', { roughness: .33, side: THREE.DoubleSide });
  const brass = material('#b89a60', { metalness: .53, roughness: .31 });
  const cord = material('#8b7f68');
  const porcelain = material('#f7edda', { metalness: .12, roughness: .25 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#fbf2e0', opacity: .26, transparent: true, roughness: .12, depthWrite: false, clearcoat: 1
  });
  const filament = material('#ffe6ac', { emissive: '#ffb16e', emissiveIntensity: 1 });
  cylinder(root, brass, .19, .19, .069, 0, .887, 0);
  cylinder(root, porcelain, .158, .18, .033, 0, .836, 0);
  cylinder(root, cord, .013, .013, .59, 0, .523, 0);
  cylinder(root, brass, .098, .115, .105, 0, .267, 0);
  profile(root, ceramic, [[.669,-.357],[.678,-.346],[.671,-.272],[.646,-.139],
    [.603,-.028],[.538,.061],[.453,.135],[.346,.19],[.236,.218],[.112,.228]], 0, 0, 0);
  const rim = add(root, new THREE.TorusGeometry(.669, .014, 8, 56), porcelain, 0, -.356, 0);
  rim.rotation.x = -Math.PI / 2;
  cylinder(root, brass, .09, .09, .18, 0, -.067, 0);
  profile(root, glass, [[0,-.61],[.09,-.596],[.153,-.54],[.175,-.47],[.17,-.37],
    [.116,-.27],[.083,-.201],[.08,-.144]], 0, 0, 0);
  tube(root, brass, [[-.028,-.21,0],[-.052,-.365,0],[-.057,-.464,0]], .0065);
  tube(root, brass, [[.027,-.21,0],[.052,-.365,0],[.057,-.464,0]], .0065);
  for (const z of [-.023, .023]) {
    const points = Array.from({ length: 24 }, (_, index) => {
      const x = index / 23;
      return [-.058 + .116 * x, -.455 - Math.sin(x * Math.PI) * .069 + .005 * Math.sin(index * 2), z];
    });
    tube(root, filament, points, .009);
  }
  const light = new THREE.PointLight('#ffb16e', 1, 3, 2);
  light.position.set(0, -.415, 0);
  root.add(light);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture(), color: '#ffb16e', opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  halo.position.y = -.476;
  halo.scale.set(.88, .73, 1);
  root.add(halo);
  let power = 0;
  return {
    root, height: 1.72, width: 1.57, yaw: -.31, pitch: -.208, center: .113,
    update(state, visible, _time, delta, reduced) {
      const target = state.power && visible ? state.brightness / 100 : 0;
      const change = target - power;
      power = reduced || Math.abs(change) < .002 ? target : power + change * (1 - Math.exp(-delta * 12));
      filament.color.set(power ? state.color : '#82643c');
      filament.emissive.set(state.color);
      filament.emissiveIntensity = power * 4.8;
      glass.color.set(power ? state.color : '#eae1cd');
      light.color.set(state.color);
      light.intensity = power * 3.3;
      halo.material.color.set(state.color);
      halo.material.opacity = power * .67;
      return power !== target;
    }
  };
}

const models = { fridge, pendant, ...applianceModels, ...fixtureModels, ...furnishingModels, nova: novaModel };

function disposeObject(root) {
  const resources = new Set();
  root.traverse(object => {
    if (object.geometry) resources.add(object.geometry);
    if (!object.material) return;
    for (const surface of [].concat(object.material)) {
      resources.add(surface);
      for (const value of Object.values(surface)) {
        if (value?.isTexture) resources.add(value);
      }
    }
  });
  resources.forEach(resource => resource.dispose());
}

export function createRoomPreview(host) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return null;

  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  host.append(canvas);

  const scene = new THREE.Scene();
  const hemi = new THREE.HemisphereLight('#f5fbff', '#9a846c', 1.63);
  const key = new THREE.DirectionalLight('#ffefcf', 2.02);
  const edge = new THREE.DirectionalLight('#cde8ff', 1.24);
  const fill = new THREE.DirectionalLight('#f5fff6', .78);
  edge.position.set(2, 2.3, -2);
  fill.position.set(3, -.5, 3);
  scene.add(hemi, key, edge, fill);
  const roomLight = {
    kitchen: ['#ffefcf', '#9a846c', -3],
    living: ['#fff1cb', '#ae8e65', -3],
    bathroom: ['#edfbff', '#9f9a8d', 3],
    bedroom: ['#fff1d7', '#a58a6d', 3]
  };

  const camera = new THREE.PerspectiveCamera(33, 1, .05, 25);
  let current, state, entry, finish, since;
  let lastRotation, turn;
  let activation = 0;
  let progress = 0;
  let reduced = false;
  let frame = 0;
  let previousTime = 0;
  const aim = new THREE.Vector3();

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function draw(time) {
    frame = 0;
    if (!current || document.hidden) {
      previousTime = 0;
      return;
    }
    const delta = previousTime ? Math.min(.09, (time - previousTime) / 1000) : 1 / 60;
    if (current.surface && state.finish !== finish) {
      const palette = entry.controls.find(control => control.type === 'swatches');
      const swatch = palette?.options.find(([name]) => name === state.finish);
      if (swatch) current.surface.color.set(swatch[1]);
      finish = state.finish;
    }
    if (state.rotation !== lastRotation) {
      lastRotation = state.rotation;
      if (state.rotation) since = Infinity;
    }
    const ready = progress >= activation;
    if (ready && since === null) since = time;
    const elapsed = since === null || since === Infinity ? 0 : (time - since) / 1000;
    const turning = ready && entry.animation.turntable && !reduced && since !== Infinity && elapsed < 8.5;
    const sweep = entry.animation.turntable && !reduced && since !== Infinity ? Math.min(8.5, elapsed) * .25 : 0;
    const angle = (state.rotation ?? 0) * Math.PI / 180 + sweep;
    turn = reduced || Math.abs(turn-angle)<.005 ? angle : turn + (angle-turn)*(1-Math.exp(-delta*9));
    current.root.rotation.y = turn;
    const keepDrawing = current.update(state, ready, time / 1000, delta, reduced) || turning || turn!==angle;
    const center = current.center ?? 0;
    aim.set(0, center, 0);
    const view = Math.max(current.height, current.width / camera.aspect);
    const distance = view * (current.framing ?? .56) / Math.tan(camera.fov * Math.PI / 360);
    const yaw = current.yaw + (reduced ? 0 : (1 - progress) * -.26);
    camera.position.set(Math.sin(yaw) * distance, center + current.pitch * distance, Math.cos(yaw) * distance);
    camera.lookAt(aim);
    renderer.render(scene, camera);
    previousTime = keepDrawing ? time : 0;
    if (keepDrawing) schedule();
  }

  const observer = new ResizeObserver(() => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    schedule();
  });
  observer.observe(host);
  document.addEventListener('visibilitychange', schedule);

  function removeModel() {
    if (!current) return;
    scene.remove(current.root);
    current.dispose?.();
    disposeObject(current.root);
    current = null;
  }

  return {
    show(item, nextState) {
      removeModel();
      entry = item;
      current = models[item.model](item);
      activation = item.animation.activateAt;
      state = nextState;
      finish = null;
      lastRotation = state.rotation;
      turn = (state.rotation ?? 0) * Math.PI / 180;
      since = state.rotation || state.open ? Infinity : null;
      const [color, ground, x] = roomLight[item.room];
      key.color.set(color);
      key.position.set(x,3.5,3);
      hemi.groundColor.set(ground);
      scene.add(current.root);
      current.onChange?.(state);
      previousTime = 0;
      schedule();
    },
    setProgress(next, reduceMotion) {
      if (next === progress && reduceMotion === reduced) return;
      progress = next;
      reduced = reduceMotion;
      schedule();
    },
    update(patch) {
      if (Object.hasOwn(patch, 'rotation') || patch.open) since = Infinity;
      current?.onChange?.(state);
      schedule();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', schedule);
      removeModel();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    }
  };
}
