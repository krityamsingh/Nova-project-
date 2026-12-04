import { rgbFromTemperature, rgbFromWheel, wheelFromRgb } from './room-light.js';

const storageKey = item => 'nova.room.' + item.id;

export function itemState(item) {
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem(storageKey(item))) ?? {}; } catch {}
  const entries = item.controls.filter(control => control.key).map(control => {
    const saved = stored[control.key];
    let valid;
    switch (control.type) {
      case 'range': valid = Number.isFinite(saved) && saved >= control.min && saved <= control.max; break;
      case 'color': valid = typeof saved === 'string' && /^#[\da-f]{6}$/i.test(saved); break;
      case 'switch': valid = typeof saved === 'boolean'; break;
      case 'select': valid = control.options.includes(saved); break;
      case 'swatches': valid = control.options.some(([name]) => saved === name); break;
      case 'timer': valid = Number.isFinite(saved) && saved > Date.now() && saved <= Date.now() + 7_200_000; break;
      default: valid = false;
    }
    return [control.key, valid && !control.transient ? saved : control.default];
  });
  return Object.fromEntries(entries);
}

export function persistItem(item, state) {
  const controls = item.controls.filter(control => control.key && !control.transient);
  try {
    localStorage.setItem(storageKey(item), JSON.stringify(Object.fromEntries(
      controls.map(({ key }) => [key, state[key]])
    )));
  } catch {}
}

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

function make(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

function switchControl(row, control, state, set) {
  const value = make('span', 'item-value');
  value.setAttribute('aria-hidden', 'true');
  const button = make('button', 'item-switch');
  button.type = 'button';
  button.setAttribute('role', 'switch');
  button.setAttribute('aria-label', control.label);
  button.onclick = () => {
    const enabled = !state[control.key];
    const extra = enabled ? control.onEnable?.(state) : null;
    set({ ...extra, [control.key]: enabled });
  };
  row.append(value, button);
  return () => {
    const on = state[control.key];
    button.setAttribute('aria-checked', on);
    value.textContent = on ? (control.on ?? 'On') : (control.off ?? 'Off');
  };
}

function rangeControl(row, control, state, set) {
  const value = make('output', 'item-value');
  value.setAttribute('aria-hidden', 'true');
  const input = make('input', 'item-range');
  Object.assign(input, {
    type: 'range', min: control.min, max: control.max, step: control.step ?? 1
  });
  input.setAttribute('aria-label', control.label);
  input.oninput = () => {
    const patch = { [control.key]: input.valueAsNumber };
    if (control.colorTemperature) patch.color = rgbFromTemperature(input.valueAsNumber);
    set(patch);
  };
  row.append(value, input);
  return () => {
    const current = state[control.key];
    value.textContent = current + control.unit;
    input.value = current;
    input.setAttribute('aria-valuetext', value.textContent);
    input.style.setProperty('--amount', 100 * (current - control.min) / (control.max - control.min) + '%');
  };
}

function colorControl(row, control, state, set) {
  const wheel = make('div', 'item-wheel');
  wheel.tabIndex = 0;
  wheel.setAttribute('role', 'slider');
  wheel.setAttribute('aria-label', control.label);
  wheel.setAttribute('aria-valuemin', '0');
  wheel.setAttribute('aria-valuemax', '359');
  wheel.setAttribute('aria-describedby', 'item-wheel-help');
  const cursor = make('span', 'item-wheel-cursor');
  wheel.append(cursor);
  const help = make('span', 'item-wheel-help', 'Left and right change hue. Up and down change saturation.');
  help.id = 'item-wheel-help';
  const swatch = make('span', 'item-color');
  swatch.setAttribute('aria-hidden', 'true');
  row.append(help, swatch, wheel);

  function pick(event) {
    const bounds = wheel.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    const hue = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
    set({ [control.key]: rgbFromWheel(hue, Math.min(1, Math.hypot(x, y) * 2)) });
  }

  wheel.onpointerdown = event => {
    if (event.button !== 0) return;
    wheel.setPointerCapture(event.pointerId);
    wheel.focus({ preventScroll: true });
    pick(event);
  };
  wheel.onpointermove = event => {
    if (wheel.hasPointerCapture(event.pointerId)) pick(event);
  };
  wheel.onkeydown = event => {
    const adjustsHue = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
    const adjustsSaturation = event.key === 'ArrowUp' || event.key === 'ArrowDown';
    if (!adjustsHue && !adjustsSaturation) return;
    event.preventDefault();
    const [hue, saturation] = wheelFromRgb(state[control.key]);
    const direction = event.key === 'ArrowRight' || event.key === 'ArrowUp' ? 1 : -1;
    const nextHue = adjustsHue ? (hue + direction * 10 + 360) % 360 : hue;
    const nextSaturation = adjustsSaturation
      ? Math.max(0, Math.min(1, saturation + direction * .1)) : Math.max(saturation, .12);
    set({ [control.key]: rgbFromWheel(nextHue, nextSaturation) });
  };

  return () => {
    const color = state[control.key];
    const [hue, saturation] = wheelFromRgb(color);
    const angle = hue * Math.PI / 180;
    wheel.setAttribute('aria-valuenow', Math.floor(hue));
    wheel.setAttribute('aria-valuetext', color + ', saturation ' + Math.round(saturation * 100) + '%');
    cursor.style.left = 50 + Math.sin(angle) * saturation * 43 + '%';
    cursor.style.top = 50 - Math.cos(angle) * saturation * 43 + '%';
    swatch.style.setProperty('--swatch', color);
    swatch.textContent = color.toUpperCase();
  };
}

function presetControl(row, control, state, set) {
  const choices = make('div', 'item-presets');
  const buttons = control.options.map(option => {
    const button = make('button', '', option.name);
    button.type = 'button';
    button.onclick = () => set(option.patch);
    choices.append(button);
    return button;
  });
  row.append(choices);
  return () => control.options.forEach((option, index) => {
    buttons[index].setAttribute('aria-pressed',
      Object.entries(option.patch).every(([key, value]) => state[key] === value));
  });
}

function selectControl(row, control, state, set) {
  const input = make('select', 'item-select');
  input.setAttribute('aria-label', control.label);
  input.append(...control.options.map(option => new Option(option)));
  input.onchange = () => set({ [control.key]: input.value });
  row.append(input);
  return () => { input.value = state[control.key]; };
}

function surfaceControl(row, control, state, set) {
  const value = make('output', 'item-value');
  const chips = make('div', 'item-swatches');
  const buttons = control.options.map(([name, color]) => {
    const button = make('button', 'item-swatch');
    button.type = 'button';
    button.style.setProperty('--swatch', color);
    button.title = name;
    button.setAttribute('aria-label', name);
    button.onclick = () => set(control.changesLight ? { [control.key]: name, color } : { [control.key]: name });
    chips.append(button);
    return button;
  });
  row.append(value, chips);
  return () => {
    value.textContent = state[control.key];
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', state[control.key] === control.options[index][0]));
  };
}

function cycleControl(row, control, state, set) {
  const status = make('output', 'item-value');
  const button = make('button', 'item-command', control.label);
  button.type = 'button';
  button.onclick = () => {
    const start = state[control.key];
    const active = start > 0 && Date.now() - start < control.seconds * 1000;
    set({ [control.key]: active ? 0 : Date.now() });
  };
  row.append(status, button);
  return () => {
    const start = state[control.key];
    const left = Math.max(0, control.seconds - Math.floor((Date.now() - start) / 1000));
    status.textContent = start ? (left ? left + ' s remaining' : 'Complete') : 'Ready';
    button.textContent = start && left ? 'Stop' : control.label;
  };
}

function timerControl(row, control, state, set) {
  const status = make('output', 'item-value');
  const button = make('button', 'item-command', 'Start timer');
  button.type = 'button';
  button.onclick = () => {
    const deadline = state[control.key];
    set({ [control.key]: deadline > Date.now() ? 0 : Date.now() + state[control.minutesKey] * 60_000 });
  };
  row.append(status, button);
  return () => {
    const deadline = state[control.key];
    const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    status.textContent = remaining ? Math.floor(remaining / 60) + ':' + String(remaining % 60).padStart(2, '0')
      : deadline ? 'Time is up' : 'Ready';
    button.textContent = remaining ? 'Cancel timer' : 'Start timer';
  };
}

function actionControl(row, control, state, set) {
  const button = make('button', 'item-command', control.label);
  button.type = 'button';
  button.onclick = () => set(control.patch);
  row.append(button);
  return () => {};
}

const renderControl = {
  switch: switchControl, range: rangeControl, color: colorControl, presets: presetControl,
  select: selectControl, swatches: surfaceControl, timer: timerControl, cycle: cycleControl, action: actionControl
};

export function renderItem(panel, item, state, set, roomPhoto) {
  panel.querySelector('.item-category').textContent = item.category;
  panel.querySelector('.item-name').textContent = item.name;
  panel.querySelector('.item-price').textContent = money.format(item.price) + (item.priceUnit ? ' ' + item.priceUnit : '') + (item.product ? '' : ' demo price');
  panel.querySelector('.item-description').textContent = item.description;
  const studio = panel.querySelector('.item-studio-link');
  studio.hidden = !item.product;
  if (item.product) studio.href = './products.html?device=' + item.product.key;
  const specs = panel.querySelector('.item-specs dl');
  specs.replaceChildren(...item.specs.map(([label, value]) => {
    const row = make('div', 'item-spec');
    row.append(make('dt', '', label), make('dd', '', value));
    return row;
  }));

  const feed = panel.querySelector('.item-feed');
  const feedPhoto = feed.querySelector('img');
  const feedStatus = feed.querySelector('.item-feed-status');
  feed.hidden = !item.product?.showsCamera;
  feed.open = false;
  feed.dataset.camera = item.product?.key ?? '';
  function updateFeed() {
    if (feed.hidden) return;
    const visible = Boolean(feed.open && state.power && !state.privacy);
    feedPhoto.hidden = !visible;
    if (visible) feedPhoto.src = roomPhoto;
    else feedPhoto.removeAttribute('src');
    feedStatus.textContent = !state.power ? 'Camera is off' : state.privacy ? 'Privacy shutter is closed' : 'Room photo · demo feed';
  }
  feed.ontoggle = updateFeed;
  updateFeed();

  const group = panel.querySelector('.item-controls');
  const updates = [];
  group.replaceChildren(...item.controls.map((control, index) => {
    const row = make('div', 'item-row item-row-' + control.type);
    row.style.setProperty('--row', index);
    if (!['action', 'cycle'].includes(control.type)) row.append(make('span', 'item-label', control.label));
    updates.push(renderControl[control.type](row, control, state, patch => {
      set(patch);
      updates.forEach(update => update());
      updateFeed();
    }));
    return row;
  }));
  updates.forEach(update => update());
  panel.scrollTop = 0;
  const timed = updates.filter((_, index) => ['cycle', 'timer'].includes(item.controls[index].type));
  const ticker = timed.length ? setInterval(() => {
    if (!document.hidden) timed.forEach(update => update());
  }, 250) : 0;
  return () => clearInterval(ticker);
}
