import { CATALOG, ROOM_PHOTOS } from './room-catalog.js';
import { itemState, persistItem, renderItem } from './room-controls.js';

const svgNS = 'http://www.w3.org/2000/svg';
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const smooth = amount => amount ** 2 * (3 - 2 * amount);
const idle = { x: 0, y: 0, zoom: 1, focus: 0, reveal: 0 };
const historyKey = 'novaRoomObject';
const duration = 900;

function area(points) {
  return Math.abs(points.reduce((sum, [x, y], index) => {
    const [nextX, nextY] = points[(index + 1) % points.length];
    return sum + x * nextY - nextX * y;
  }, 0)) / 2;
}

export function createRoomExplorer(root, { motionEnabled, debug, iconFor }) {
  const find = selector => root.querySelector(selector);
  const scene = find('.explore-scene');
  const camera = find('.explore-camera');
  const source = find('.explore-source');
  const photo = find('.explore-photo');
  const spill = find('.explore-spill');
  const polygons = find('.explore-polygons');
  const markers = find('.explore-markers');
  const modelHost = find('.explore-model');
  const modelStatus = find('.explore-model-status');
  const panel = find('.item-panel');
  const heading = find('.item-name');
  const choices = find('.explore-choices');
  const choiceList = find('.item-picker-results');
  const choiceSearch = find('.item-picker-search');
  const noChoices = find('.item-picker-empty');
  const browse = find('.explore-browse');
  const toggle = document.getElementById('show-room-items');
  const roomActions = document.getElementById('room-view-actions');
  const roomTitle = document.getElementById('room-view-title');
  const desktop = matchMedia('(min-width: 901px) and (pointer: fine)');
  const portrait = matchMedia('(max-width: 650px) and (orientation: portrait)');
  const states = new Map(CATALOG.map(item => [item.id, itemState(item)]));
  const hotspots = new Map();

  let room, photoData, item, state, preview, modelModule, returnFocus;
  let view = idle;
  let flight;
  let frame = 0;
  let width = 0, height = 0, imageWidth = 0, imageHeight = 0;
  let positionX = .5, positionY = .5;
  let parallaxX = 0, parallaxY = 0;
  let allShown = false;
  let disposeControls;
  let backPending = false;
  let queuedSelection;
  let focusAfterClose;
  let modelRequest = 0;
  let ignoreClickUntil = 0;

  root.classList.toggle('explore-debug', debug);
  root.classList.toggle('explore-recording', new URLSearchParams(location.search).has('rec'));

  function photoOffset() {
    const x = clamp((width - imageWidth) * positionX + parallaxX, width - imageWidth, 0);
    const y = clamp((height - imageHeight) * positionY + parallaxY, height - imageHeight, 0);
    return { x, y };
  }

  function imagePoint(point, offset, transform = idle) {
    return [
      transform.x + (offset.x + point[0] * imageWidth / photoData.width) * transform.zoom,
      transform.y + (offset.y + point[1] * imageHeight / photoData.height) * transform.zoom
    ];
  }

  function paint() {
    const offset = photoOffset();
    source.style.transform = `translate3d(${offset.x}px,${offset.y}px,0)`;
    camera.style.transform = `translate3d(${view.x}px,${view.y}px,0) scale(${view.zoom})`;
    root.style.setProperty('--focus', view.focus.toFixed(4));
    root.style.setProperty('--panel-reveal', smooth(clamp((view.focus - .30) / .70, 0, 1)).toFixed(4));
    const reveal = smooth(clamp((view.reveal - .41) / .59, 0, 1));
    root.style.setProperty('--reveal', reveal.toFixed(4));
    preview?.setProgress(reveal, !motionEnabled());

    for (const { item: entry, marker } of hotspots.values()) {
      const [x, y] = imagePoint(entry.hotspot.anchor, offset, view);
      marker.style.transform = `translate3d(${x}px,${y}px,0)`;
      marker.classList.toggle('off-frame', x < 16 || x > width - 16 || y < 16 || y > height - 16);
      marker.classList.toggle('label-left', x > width - 147);
      marker.classList.toggle('label-up', y > height - 94);
    }
  }

  function destination(entry) {
    if (!entry || !motionEnabled()) return { ...idle, focus: entry ? 1 : 0, reveal: entry ? 1 : 0 };
    const viewport = modelHost.getBoundingClientRect();
    const offset = photoOffset();
    const [x, y] = imagePoint(entry.hotspot.anchor, offset);
    const targetX = viewport.left + viewport.width * .5;
    const targetY = viewport.top + viewport.height * .49;
    const points = entry.hotspot.polygon;
    const xs = points.map(point => point[0]);
    const ys = points.map(point => point[1]);
    const w = (Math.max(...xs) - Math.min(...xs)) * imageWidth / photoData.width;
    const h = (Math.max(...ys) - Math.min(...ys)) * imageHeight / photoData.height;
    const coverZoom = Math.max(
      targetX / (x - offset.x), (width - targetX) / (offset.x + imageWidth - x),
      targetY / (y - offset.y), (height - targetY) / (offset.y + imageHeight - y)
    );
    const detailZoom = Math.min(viewport.width * .55 / w, viewport.height * .68 / h);
    const zoom = clamp(Math.max(coverZoom, detailZoom), 1.46, 3.5);
    return {
      x: clamp(targetX - x * zoom, width - (offset.x + imageWidth) * zoom, -offset.x * zoom),
      y: clamp(targetY - y * zoom, height - (offset.y + imageHeight) * zoom, -offset.y * zoom),
      zoom, focus: 1, reveal: 1
    };
  }

  function layout() {
    if (root.hidden) return;
    width = scene.clientWidth;
    height = scene.clientHeight;
    const overscan = desktop.matches && motionEnabled() ? 1.052 : 1;
    const scale = Math.max(width / photoData.width, height / photoData.height) * overscan;
    imageWidth = Math.max(width, photoData.width * scale);
    imageHeight = Math.max(height, photoData.height * scale);
    source.style.width = imageWidth + 'px';
    source.style.height = imageHeight + 'px';
    if (item && root.classList.contains('explore-open')) {
      if (flight) flight.to = destination(item);
      else view = destination(item);
    }
    paint();
  }

  function animate(now) {
    frame = 0;
    if (!flight || root.hidden) return;
    const progress = clamp((now - flight.start) / flight.duration, 0, 1);
    const easing = smooth(progress);
    const from = flight.from;
    const to = flight.to;
    view = {
      x: from.x + (to.x - from.x) * easing,
      y: from.y + (to.y - from.y) * easing,
      zoom: from.zoom + (to.zoom - from.zoom) * easing,
      focus: from.focus + (to.focus - from.focus) * easing,
      reveal: from.reveal + (to.reveal - from.reveal) * easing
    };
    paint();
    if (progress < 1) frame = requestAnimationFrame(animate);
    else {
      flight = null;
      if (!to.focus) settleClose();
    }
  }

  function fly(to, milliseconds) {
    cancelAnimationFrame(frame);
    flight = { from: view, to, start: performance.now(), duration: milliseconds };
    frame = requestAnimationFrame(animate);
  }

  function updateSpill(entry) {
    const light = hotspots.get(entry.id)?.spill;
    if (!light) return;
    const state = states.get(entry.id);
    const controlledByLight = typeof state.light === 'boolean';
    const enabled = controlledByLight ? state.light : state.power;
    light.style.setProperty('--spill-color', state.color ?? '#ffe4ad');
    light.style.opacity = enabled ? (state.brightness ?? 75) / 100 * .82 : 0;
  }

  function showModel(entry, nextState) {
    const request = ++modelRequest;
    modelStatus.hidden = true;
    modelModule ??= import('./room-models.js').catch(error => {
      modelModule = null;
      throw error;
    });
    modelModule.then(({ createRoomPreview }) => {
      if (request !== modelRequest || root.hidden || !isOpen()) return;
      preview ??= createRoomPreview(modelHost);
      if (!preview) throw new Error('WebGL 2 unavailable');
      preview.show(entry, nextState);
      preview.setProgress(smooth(clamp((view.reveal - .41) / .59, 0, 1)), !motionEnabled());
    }).catch(() => {
      if (request === modelRequest && !root.hidden && isOpen()) {
        modelStatus.hidden = false;
        root.classList.add('explore-photo-fallback');
      }
    });
  }

  function selectionIndicators(entry) {
    for (const target of hotspots.values()) {
      const active = target.item === entry;
      target.marker.setAttribute('aria-expanded', active);
      target.marker.tabIndex = entry ? -1 : 0;
      target.choice.setAttribute('aria-pressed', active);
      target.polygons.forEach(polygon => polygon.classList.toggle('explore-selected', active));
    }
  }

  function updateChoices() {
    toggle.setAttribute('aria-pressed', allShown);
    root.classList.toggle('explore-show-all', allShown);
    browse.hidden = !isOpen();
    browse.setAttribute('aria-expanded', !choices.hidden);
  }

  function filterChoices() {
    const query = choiceSearch.value.trim().toLocaleLowerCase();
    let found = false;
    for (const section of choiceList.children) {
      let matches = false;
      for (const button of section.querySelectorAll('button')) {
        button.hidden = !button.dataset.search.includes(query);
        matches ||= !button.hidden;
      }
      section.hidden = !matches;
      found ||= matches;
    }
    noChoices.hidden = found;
  }

  function showChoices(show, restoreFocus = false) {
    choices.hidden = !show;
    if (show) {
      choiceSearch.value = '';
      filterChoices();
      if (restoreFocus) choiceSearch.focus({ preventScroll: true });
    } else if (restoreFocus) {
      (isOpen() ? browse : toggle).focus({ preventScroll: true });
    }
    updateChoices();
  }

  function buildChoices() {
    const groups = new Map();
    const ordered = [...hotspots.values()].sort((a, b) => a.item.name.localeCompare(b.item.name));
    for (const { item: entry, choice } of ordered) {
      const title = entry.product ? 'NOVA devices' : entry.category;
      if (!groups.has(title)) groups.set(title, []);
      groups.get(title).push(choice);
    }
    for (const title of [...groups.keys()].sort()) {
      const group = document.createElement('div');
      group.className = 'item-picker-group';
      const heading = document.createElement('h3');
      heading.textContent = title;
      group.append(heading, ...groups.get(title));
      choiceList.append(group);
    }
  }

  const isOpen = () => root.classList.contains('explore-open');

  function select(entry, origin, updateHistory = true) {
    if (backPending && updateHistory) {
      queuedSelection = { entry, origin };
      return;
    }
    if (item === entry && isOpen()) {
      heading.focus({ preventScroll: true });
      return;
    }
    if (updateHistory) {
      const current = history.state ?? {};
      const next = { ...current, [historyKey]: entry.id };
      if (current[historyKey]) history.replaceState(next, '');
      else history.pushState(next, '');
    }

    const target = hotspots.get(entry.id);
    focusAfterClose = null;
    returnFocus = origin === target.choice ? toggle : target.marker;
    allShown = false;
    showChoices(false);
    const switching = isOpen() || view.focus > 0;
    if (switching) view = { ...view, reveal: 0 };
    item = entry;
    state = states.get(item.id);
    for (const control of item.controls) {
      if (control.transient) state[control.key] = control.default;
    }
    root.classList.add('explore-open');
    root.classList.remove('explore-photo-fallback');
    roomTitle.classList.add('room-title-away');
    roomActions.inert = true;
    panel.hidden = false;
    panel.inert = false;
    disposeControls?.();
    disposeControls = renderItem(panel, item, state, patch => {
      Object.assign(state, patch);
      persistItem(entry, state);
      updateSpill(entry);
      preview?.update(patch);
    }, photoData.src);
    selectionIndicators(item);
    updateChoices();
    showModel(item, state);
    heading.focus({ preventScroll: true });
    fly(destination(item), motionEnabled() ? duration : 140);
  }

  function settleClose() {
    ++modelRequest;
    disposeControls?.();
    disposeControls = null;
    preview?.dispose();
    preview = null;
    modelStatus.hidden = true;
    panel.hidden = true;
    root.classList.remove('explore-photo-fallback');
    roomTitle.classList.remove('room-title-away');
    roomActions.inert = false;
    item = state = null;
    selectionIndicators(null);
    updateChoices();
    if (focusAfterClose) {
      const target = focusAfterClose;
      focusAfterClose = null;
      const visible = !target.classList.contains('off-frame') && !target.closest('[hidden]');
      (visible ? target : toggle).focus({ preventScroll: true });
    }
  }

  function beginClose() {
    if (!isOpen()) return;
    focusAfterClose = returnFocus;
    root.classList.remove('explore-open');
    showChoices(false);
    panel.inert = true;
    selectionIndicators(null);
    updateChoices();
    const time = duration * Math.max(.26, view.focus);
    fly(idle, motionEnabled() ? time : 140);
  }

  function popObjectHistory() {
    if (!history.state?.[historyKey] || backPending) return;
    backPending = true;
    history.back();
  }

  function close() {
    if (!isOpen()) {
      if (!choices.hidden) {
        allShown = false;
        showChoices(false, true);
        return true;
      }
      return Boolean(item && flight);
    }
    beginClose();
    popObjectHistory();
    return true;
  }

  addEventListener('popstate', event => {
    backPending = false;
    const queued = queuedSelection;
    queuedSelection = null;
    if (root.hidden) return;
    if (queued) {
      select(queued.entry, queued.origin);
      return;
    }
    const previous = hotspots.get(event.state?.[historyKey]);
    if (previous) select(previous.item, null, false);
    else beginClose();
  });

  function addHotspot(entry) {
    const shapeNodes = entry.hotspot.parts.map(points => {
      const polygon = document.createElementNS(svgNS, 'polygon');
      polygon.setAttribute('points', points.map(point => point.join(',')).join(' '));
      polygon.dataset.item = entry.id;
      if (entry.category === 'Surfaces') polygon.dataset.surface = '';
      if (entry.hotspot.overlay) polygon.dataset.overlay = '';
      return polygon;
    });

    const marker = document.createElement('button');
    marker.type = 'button';
    marker.className = 'explore-marker';
    marker.dataset.item = entry.id;
    marker.setAttribute('aria-label', entry.name);
    marker.setAttribute('aria-controls', panel.id);
    marker.setAttribute('aria-expanded', 'false');
    const dot = document.createElement('span');
    dot.className = 'explore-marker-dot';
    dot.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'explore-marker-label';
    label.textContent = entry.name;
    label.setAttribute('aria-hidden', 'true');
    if (entry.product) {
      marker.classList.add('explore-device');
      dot.innerHTML = iconFor(entry.product.icon);
    }
    marker.append(dot, label);
    markers.append(marker);

    const choice = document.createElement('button');
    choice.type = 'button';
    choice.textContent = entry.name;
    choice.setAttribute('aria-pressed', 'false');
    choice.dataset.search = [entry.name, entry.category, entry.description, entry.product && 'NOVA devices'].filter(Boolean).join(' ').toLocaleLowerCase();

    function highlight() {
      const enabled = marker.matches(':hover, :focus-visible') || shapeNodes.some(polygon => polygon.matches(':hover'));
      shapeNodes.forEach(polygon => polygon.classList.toggle('explore-highlight', enabled));
      marker.classList.toggle('explore-highlight', enabled);
    }

    for (const element of [marker, ...shapeNodes]) {
      element.addEventListener('pointerenter', highlight);
      element.addEventListener('pointerleave', () => requestAnimationFrame(highlight));
      element.addEventListener('click', event => {
        if (!event.detail || performance.now() >= ignoreClickUntil) select(entry, marker);
      });
    }
    marker.addEventListener('focus', () => {
      if (marker.classList.contains('off-frame') && !isOpen() && !flight) {
        const [x, y] = entry.hotspot.anchor;
        positionX = clamp((x * imageWidth / photoData.width - width * .5) / Math.max(1, imageWidth - width), 0, 1);
        positionY = clamp((y * imageHeight / photoData.height - height * .5) / Math.max(1, imageHeight - height), 0, 1);
        paint();
      }
      highlight();
    });
    marker.addEventListener('blur', highlight);
    choice.onclick = () => select(entry, choice);

    let pool;
    if (entry.hotspot.spill) {
      const [x, y] = entry.hotspot.anchor;
      const [w, h, fall] = entry.hotspot.spill;
      pool = document.createElement('i');
      pool.style.left = (x - w / 2) / photoData.width * 100 + '%';
      pool.style.top = (y + fall - h / 2) / photoData.height * 100 + '%';
      pool.style.width = w / photoData.width * 100 + '%';
      pool.style.height = h / photoData.height * 100 + '%';
      spill.append(pool);
    }
    hotspots.set(entry.id, { item: entry, marker, polygons: shapeNodes, choice, spill: pool });
    updateSpill(entry);
  }

  function enter(nextRoom) {
    if (room === nextRoom && !root.hidden) return;
    leave();
    if (!ROOM_PHOTOS[nextRoom]) return;
    room = nextRoom;
    photoData = ROOM_PHOTOS[room];
    positionX = portrait.matches ? photoData.portraitPosition : photoData.position;
    positionY = .5;
    root.dataset.room = room;
    parallaxX = parallaxY = 0;
    photo.src = photoData.src;
    polygons.setAttribute('viewBox', `0 0 ${photoData.width} ${photoData.height}`);
    const entries = CATALOG.filter(entry => entry.room === room);
    entries.sort((a, b) => area(b.hotspot.polygon) - area(a.hotspot.polygon)).forEach(addHotspot);
    const layers = [...hotspots.values()].flatMap(({ item, polygons }) =>
      polygons.map((polygon, index) => ({ polygon, size: area(item.hotspot.parts[index]) })));
    layers.sort((a, b) => b.size - a.size);
    polygons.append(...layers.map(({ polygon }) => polygon));
    buildChoices();
    root.hidden = toggle.hidden = false;
    updateChoices();
    layout();
  }

  function leave() {
    if (root.hidden) return;
    cancelAnimationFrame(frame);
    flight = null;
    view = idle;
    popObjectHistory();
    queuedSelection = null;
    root.classList.remove('explore-open');
    root.hidden = toggle.hidden = true;
    panel.inert = true;
    focusAfterClose = null;
    pointers.clear();
    settleClose();
    allShown = false;
    hotspots.clear();
    polygons.replaceChildren();
    markers.replaceChildren();
    choices.hidden = true;
    choiceList.replaceChildren();
    spill.replaceChildren();
    room = null;
  }

  find('.item-back').onclick = close;
  toggle.onclick = event => {
    allShown = !allShown;
    showChoices(allShown, !event.detail);
  };
  browse.onclick = event => showChoices(choices.hidden, !event.detail);
  find('.item-picker-close').onclick = () => {
    if (!isOpen()) allShown = false;
    showChoices(false, true);
  };
  choiceSearch.oninput = filterChoices;
  root.addEventListener('wheel', event => {
    if (!isOpen() || event.target.closest('.item-panel, .explore-choices')) return;
    if (event.deltaY > 0 || event.ctrlKey) {
      event.preventDefault();
      close();
    }
  }, { passive: false });

  const pointers = new Map();
  let dragX = 0, dragY = 0;
  let pinchDistance = 0;
  const distance = () => {
    const [one, two] = pointers.values();
    return Math.hypot(two.x - one.x, two.y - one.y);
  };
  scene.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY });
    if (pointers.size === 1) { dragX = positionX; dragY = positionY; }
    if (pointers.size === 2) pinchDistance = distance();
  });
  scene.addEventListener('pointermove', event => {
    const pointer = pointers.get(event.pointerId);
    if (!pointer) return;
    if (event.pointerType === 'mouse' && !event.buttons) {
      pointers.delete(event.pointerId);
      return;
    }
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    const dx = pointer.x - pointer.startX;
    const dy = pointer.y - pointer.startY;

    if (isOpen()) {
      const pinching = pointers.size === 2 && pinchDistance > 12 && Math.abs(distance() / pinchDistance - 1) > .14;
      const swiping = event.pointerType === 'touch' && pointers.size === 1 && Math.abs(dy) > 55 && Math.abs(dy) > Math.abs(dx);
      if (pinching || swiping) {
        ignoreClickUntil = performance.now() + 380;
        close();
      }
      return;
    }
    const canPanX = imageWidth - width > 22 && Math.abs(dx) > 10;
    const canPanY = imageHeight - height > 22 && Math.abs(dy) > 10;
    if (flight || pointers.size !== 1 || (!canPanX && !canPanY)) return;
    scene.setPointerCapture(event.pointerId);
    ignoreClickUntil = performance.now() + 380;
    if (canPanX) positionX = clamp(dragX - dx / (imageWidth - width), 0, 1);
    if (canPanY) positionY = clamp(dragY - dy / (imageHeight - height), 0, 1);
    paint();
  });
  function endPointer(event) {
    pointers.delete(event.pointerId);
    if (pointers.size < 2) pinchDistance = 0;
  }
  addEventListener('pointerup', endPointer);
  addEventListener('pointercancel', endPointer);

  new ResizeObserver(layout).observe(root);
  desktop.addEventListener('change', layout);
  portrait.addEventListener('change', () => {
    if (!photoData || root.hidden) return;
    positionX = portrait.matches ? photoData.portraitPosition : photoData.position;
    layout();
  });
  return {
    enter, leave, close, layout,
    parallax(x, y) {
      if (root.hidden || item || flight) return;
      const nextX = desktop.matches && motionEnabled() ? x * 17 : 0;
      const nextY = desktop.matches && motionEnabled() ? y * 11 : 0;
      if (nextX === parallaxX && nextY === parallaxY) return;
      parallaxX = nextX;
      parallaxY = nextY;
      paint();
    }
  };
}
