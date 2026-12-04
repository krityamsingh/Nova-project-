const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export function rgbFromTemperature(kelvin) {
  const k = kelvin / 100;
  const red = k <= 66 ? 255 : 329.6987 * (k - 60) ** -.1332048;
  const green = k <= 66 ? 99.4708 * Math.log(k) - 161.1196 : 288.1222 * (k - 60) ** -.0755148;
  const blue = k >= 66 ? 255 : k <= 19 ? 0 : 138.5177 * Math.log(k - 10) - 305.0448;
  return hex([red, green, blue].map(value => clamp(value, 0, 255) / 255));
}

function hex(channels) {
  return '#' + channels.map(value => Math.round(value * 255).toString(16).padStart(2, '0')).join('');
}

export function rgbFromWheel(hue, saturation) {
  return hex([5, 3, 1].map(offset => {
    const sector = (offset + hue / 60) % 6;
    return 1 - saturation * Math.max(0, Math.min(sector, 4 - sector, 1));
  }));
}

export function wheelFromRgb(color) {
  const [r, g, b] = [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16) / 255);
  const high = Math.max(r, g, b);
  const delta = high - Math.min(r, g, b);
  if (!delta) return [0, 0];
  const hue = high === r ? (g - b) / delta : high === g ? 2 + (b - r) / delta : 4 + (r - g) / delta;
  return [(hue * 60 + 360) % 360, delta / high];
}
