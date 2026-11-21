export interface RGBColor {
  r: number;
  g: number;
  b: number;
}

export interface HSVColor {
  h: number; // 0 - 360
  s: number; // 0 - 1
  v: number; // 0 - 1
}

export function rgbToHsv(r: number, g: number, b: number): HSVColor {
  const rNorm = r / 255;
  const gNorm = g / 255;
  const bNorm = b / 255;

  const max = Math.max(rNorm, gNorm, bNorm);
  const min = Math.min(rNorm, gNorm, bNorm);
  const delta = max - min;

  let h = 0;
  let s = max === 0 ? 0 : delta / max;
  let v = max;

  if (delta !== 0) {
    if (max === rNorm) {
      h = ((gNorm - bNorm) / delta) % 6;
    } else if (max === gNorm) {
      h = (bNorm - rNorm) / delta + 2;
    } else {
      h = (rNorm - gNorm) / delta + 4;
    }
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }

  return {
    h: Math.round(h * 10) / 10,
    s: Math.round(s * 1000) / 1000,
    v: Math.round(v * 1000) / 1000,
  };
}

export function calculateDecolorizationIndex(r: number, g: number, b: number): number {
  const sum = r + g + b + 0.0001;
  const blueRatio = b / sum;
  // During reduction, blue drops, so decolorization index rises towards 1.0
  const di = 1.0 - blueRatio;
  return Math.max(0, Math.min(1, Math.round(di * 1000) / 1000));
}

export function calculateColorRatios(r: number, g: number, b: number) {
  const eps = 0.001;
  return {
    blueRedRatio: Math.round((b / (r + eps)) * 100) / 100,
    blueGreenRatio: Math.round((b / (g + eps)) * 100) / 100,
  };
}
