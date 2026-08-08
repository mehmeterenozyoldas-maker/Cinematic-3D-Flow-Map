// Enhanced 2D Pseudo-Noise implementation for realistic terrain topology

const random = (x: number, y: number) => {
  const sin = Math.sin(x * 12.9898 + y * 78.233);
  return (sin * 43758.5453123) % 1;
};

const mix = (a: number, b: number, t: number) => {
  return a * (1 - t) + b * t;
};

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

export const noise2D = (x: number, y: number) => {
  const i_x = Math.floor(x);
  const i_y = Math.floor(y);
  const f_x = x - i_x;
  const f_y = y - i_y;

  const a = random(i_x, i_y);
  const b = random(i_x + 1, i_y);
  const c = random(i_x, i_y + 1);
  const d = random(i_x + 1, i_y + 1);

  const u_x = smoothstep(0, 1, f_x);
  const u_y = smoothstep(0, 1, f_y);

  return mix(a, b, u_x) + (c - a) * u_y * (1 - u_x) + (d - b) * u_x * u_y;
};

// Fractal Brownian Motion
export const fbm = (x: number, y: number, octaves = 5) => {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  let max = 0;

  for (let i = 0; i < octaves; i++) {
    val += noise2D(x * freq, y * freq) * amp;
    max += amp;
    amp *= 0.5;
    freq *= 2.0;
  }
  return val / max;
};

// Ridged noise for sharp mountain spines
export const ridgedNoise = (x: number, y: number) => {
  const n = noise2D(x, y);
  return 1.0 - Math.abs(n * 2.0 - 1.0);
};

export const getTerrainHeight = (x: number, z: number, width: number, depth: number) => {
  const nx = x / width;
  const nz = z / depth;

  // Base elevation FBM
  const base = fbm(nx * 4.5 + 1.2, nz * 4.5 + 3.4, 5);
  
  // Sharp ridges
  const ridge = ridgedNoise(nx * 8.0 + 5.1, nz * 8.0 + 2.7);

  // Combine
  let elevation = base * 0.7 + ridge * ridge * 0.35;

  // Island dropoff mask so edges blend into water/ocean level
  const u = (x + width / 2) / width;
  const v = (z + depth / 2) / depth;
  const dist = Math.sqrt((u - 0.5) ** 2 + (v - 0.5) ** 2) * 2.0;
  const mask = 1.0 - smoothstep(0.45, 0.95, dist);

  // Power curve for natural valley & peak contrast
  elevation = Math.pow(elevation, 1.4) * mask * 18.0;

  // Water level floor
  return Math.max(0.2, elevation);
};
