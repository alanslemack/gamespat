import type { FilterId, FilterPreset } from '@/lib/photobooth/types';

export const FILTER_PRESETS: FilterPreset[] = [
  {
    id: 'clean-glow',
    label: 'Clean Glow',
    shortLabel: 'Glow',
    badgeColor: '#34D399',
    cssFilter: 'brightness(1.07) contrast(1.04) saturate(1.08)',
  },
  {
    id: 'digicam-2000s',
    label: 'Digicam 2000s',
    shortLabel: 'Digicam',
    badgeColor: '#38BDF8',
    cssFilter: 'contrast(1.16) saturate(1.1) hue-rotate(-6deg)',
  },
  {
    id: 'warm-disposable',
    label: 'Warm Disposable',
    shortLabel: 'Warm',
    badgeColor: '#F59E0B',
    cssFilter: 'sepia(0.22) contrast(1.08) saturate(1.15) brightness(1.03)',
  },
  {
    id: 'flash-night',
    label: 'Flash Night Dreamy',
    shortLabel: 'Dreamy',
    badgeColor: '#C084FC',
    cssFilter: 'contrast(1.18) brightness(1.08) saturate(1.12)',
  },
  {
    id: 'bw-classic',
    label: 'B&W Classic',
    shortLabel: 'B&W',
    badgeColor: '#E2E8F0',
    cssFilter: 'grayscale(1) contrast(1.25) brightness(1.04)',
  },
];

const FILTER_INDEX: Record<FilterId, number> = {
  'clean-glow': 0,
  'digicam-2000s': 1,
  'warm-disposable': 2,
  'flash-night': 3,
  'bw-classic': 4,
};

const VERTEX_SHADER_SRC = `
attribute vec2 a_position;
attribute vec2 a_texCoord;
varying vec2 v_texCoord;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
  v_texCoord = a_texCoord;
}
`;

const FRAGMENT_SHADER_SRC = `
precision mediump float;
uniform sampler2D u_texture;
uniform int u_filter;
uniform float u_fisheye;
uniform float u_mirror;
uniform float u_seed;
varying vec2 v_texCoord;

float rand(vec2 co) {
  return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 uv = v_texCoord;
  if (u_mirror > 0.5) {
    uv.x = 1.0 - uv.x;
  }

  // Barrel distortion (Lensa Fisheye / Cembung 0.5x, k = 0.30) dengan auto-zoom anti-sudut hitam
  if (u_fisheye > 0.5) {
    vec2 p = uv * 2.0 - 1.0;
    float k = 0.30;
    float zoom = 1.0 / (1.0 + k * 0.72);
    p *= zoom;
    float r2 = dot(p, p);
    p = p * (1.0 + k * r2);
    uv = clamp(p * 0.5 + 0.5, 0.001, 0.999);
  }

  vec4 color = texture2D(u_texture, uv);
  vec3 rgb = color.rgb;

  if (u_filter == 0) {
    // clean-glow: cerah natural untuk aula malam
    rgb = (rgb - 0.5) * 1.05 + 0.5 + vec3(0.035, 0.032, 0.025);
    float lum = dot(rgb, vec3(0.299, 0.587, 0.114));
    rgb = mix(vec3(lum), rgb, 1.08);
  } else if (u_filter == 1) {
    // digicam-2000s: tone CCD sejuk & kontras retro
    rgb = (rgb - 0.5) * 1.18 + 0.5;
    rgb += vec3(-0.02, 0.01, 0.045);
    float lum = dot(rgb, vec3(0.299, 0.587, 0.114));
    rgb = mix(vec3(lum), rgb, 1.12);
  } else if (u_filter == 2) {
    // warm-disposable: hangat keemasan + film grain halus
    rgb = (rgb - 0.5) * 1.08 + 0.5;
    rgb.r *= 1.08;
    rgb.g *= 1.02;
    rgb.b *= 0.88;
    float grain = (rand(uv * 320.0 + u_seed) - 0.5) * 0.055;
    rgb += grain;
  } else if (u_filter == 3) {
    // flash-night: kontras tajam + soft bloom cahaya malam
    vec3 s1 = texture2D(u_texture, clamp(uv + vec2(0.004, 0.0), 0.0, 1.0)).rgb;
    vec3 s2 = texture2D(u_texture, clamp(uv - vec2(0.004, 0.0), 0.0, 1.0)).rgb;
    vec3 s3 = texture2D(u_texture, clamp(uv + vec2(0.0, 0.004), 0.0, 1.0)).rgb;
    vec3 s4 = texture2D(u_texture, clamp(uv - vec2(0.0, 0.004), 0.0, 1.0)).rgb;
    vec3 blur = (s1 + s2 + s3 + s4) * 0.25;
    vec3 bloom = max(blur - 0.55, 0.0) * 0.48;
    rgb = (rgb - 0.5) * 1.16 + 0.52 + bloom;
  } else if (u_filter == 4) {
    // bw-classic: hitam-putih kontras tinggi
    float lum = dot(rgb, vec3(0.299, 0.587, 0.114));
    lum = (lum - 0.5) * 1.28 + 0.52;
    rgb = vec3(lum);
  }

  gl_FragColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export interface WebGLPipeline {
  render: (
    source: TexImageSource,
    width: number,
    height: number,
    opts: { filter: FilterId; fisheye: boolean; mirror: boolean; flipY?: boolean }
  ) => void;
  destroy: () => void;
}

/**
 * Membuat renderer WebGL untuk preview 60fps maupun pemrosesan full-resolution.
 */
export function createWebGLPipeline(
  canvas: HTMLCanvasElement
): WebGLPipeline | null {
  const gl =
    canvas.getContext('webgl', { preserveDrawingBuffer: true }) ||
    (canvas.getContext('experimental-webgl', {
      preserveDrawingBuffer: true,
    }) as WebGLRenderingContext | null);

  if (!gl) return null;

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const posBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const texBuffer = gl.createBuffer();
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const aPos = gl.getAttribLocation(program, 'a_position');
  const aTex = gl.getAttribLocation(program, 'a_texCoord');
  const uFilter = gl.getUniformLocation(program, 'u_filter');
  const uFisheye = gl.getUniformLocation(program, 'u_fisheye');
  const uMirror = gl.getUniformLocation(program, 'u_mirror');
  const uSeed = gl.getUniformLocation(program, 'u_seed');

  const render: WebGLPipeline['render'] = (source, width, height, opts) => {
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    gl.viewport(0, 0, width, height);
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const texCoords = opts.flipY
      ? new Float32Array([0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0])
      : new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]);

    gl.bindBuffer(gl.ARRAY_BUFFER, texBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, texCoords, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(aTex);
    gl.vertexAttribPointer(aTex, 2, gl.FLOAT, false, 0, 0);

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, opts.flipY ? 0 : 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);

    gl.uniform1i(uFilter, FILTER_INDEX[opts.filter] ?? 0);
    gl.uniform1f(uFisheye, opts.fisheye ? 1 : 0);
    gl.uniform1f(uMirror, opts.mirror ? 1 : 0);
    gl.uniform1f(uSeed, (Date.now() % 1000) / 1000);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  const destroy = () => {
    if (texture) gl.deleteTexture(texture);
    if (posBuffer) gl.deleteBuffer(posBuffer);
    if (texBuffer) gl.deleteBuffer(texBuffer);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.deleteProgram(program);
  };

  return { render, destroy };
}

/**
 * Fallback Canvas 2D pixel-remap untuk Barrel Distortion (Fisheye 0.5x)
 * jika WebGL tidak tersedia di perangkat.
 */
function applyFisheye2DFallback(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
) {
  const srcData = ctx.getImageData(0, 0, width, height);
  const dstData = ctx.createImageData(width, height);
  const src = srcData.data;
  const dst = dstData.data;

  const k = 0.3;
  const zoom = 1 / (1 + k * 0.72);
  const halfW = width / 2;
  const halfH = height / 2;

  for (let y = 0; y < height; y++) {
    const ny = ((y - halfH) / halfH) * zoom;
    for (let x = 0; x < width; x++) {
      const nx = ((x - halfW) / halfW) * zoom;
      const r2 = nx * nx + ny * ny;
      const factor = 1 + k * r2;

      const sx = Math.min(
        width - 1,
        Math.max(0, Math.round((nx * factor + 1) * halfW))
      );
      const sy = Math.min(
        height - 1,
        Math.max(0, Math.round((ny * factor + 1) * halfH))
      );

      const dstIdx = (y * width + x) * 4;
      const srcIdx = (sy * width + sx) * 4;
      dst[dstIdx] = src[srcIdx];
      dst[dstIdx + 1] = src[srcIdx + 1];
      dst[dstIdx + 2] = src[srcIdx + 2];
      dst[dstIdx + 3] = src[srcIdx + 3];
    }
  }

  ctx.putImageData(dstData, 0, 0);
}

/**
 * Memproses sumber video/canvas menjadi canvas full-res dengan filter + fisheye.
 */
export function renderProcessedFrameToCanvas(
  source: HTMLVideoElement | HTMLCanvasElement,
  width: number,
  height: number,
  opts: { filter: FilterId; fisheye: boolean; mirror: boolean }
): HTMLCanvasElement {
  const outCanvas = document.createElement('canvas');
  outCanvas.width = width;
  outCanvas.height = height;

  const pipeline = createWebGLPipeline(outCanvas);
  if (pipeline) {
    pipeline.render(source, width, height, { ...opts, flipY: false });
    pipeline.destroy();
    return outCanvas;
  }

  // Fallback Canvas 2D
  const ctx = outCanvas.getContext('2d');
  if (!ctx) return outCanvas;

  const preset = FILTER_PRESETS.find((f) => f.id === opts.filter);
  ctx.save();
  ctx.filter = preset?.cssFilter ?? 'none';
  if (opts.mirror) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, 0, 0, width, height);
  ctx.restore();

  if (opts.fisheye) {
    applyFisheye2DFallback(ctx, width, height);
  }

  return outCanvas;
}

/**
 * Menerapkan distorsi Barrel Fisheye (k = 0.30) murni tanpa mengubah filter warna
 * (dipakai oleh Desain 5 jika foto belum menggunakan lensa fisheye saat dijepret).
 */
export function applyPureFisheyeToImage(
  img: HTMLImageElement
): HTMLCanvasElement {
  const width = img.naturalWidth || img.width || 1080;
  const height = img.naturalHeight || img.height || 1440;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0, width, height);
  applyFisheye2DFallback(ctx, width, height);
  return canvas;
}
