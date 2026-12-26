"use client";

import React, { useEffect, useRef, useState } from "react";
import type * as Three from "three";

// Nền 3D của màn hình LED (three.js / WebGL): cực quang, lụa vàng, thiên hà xoắn ốc.
// three chỉ tải khi màn hình dùng nền 3D. Ảnh thu nhỏ (paused) vẽ một khung, chụp thành ảnh
// rồi trả lại WebGL context, để lưới nhiều thumbnail không vượt giới hạn context của trình duyệt.

export type Led3DTheme = "aurora" | "ribbons" | "cosmos";

/** Giới hạn số điểm ảnh vẽ (~1440p) để máy chiếu / TV box yếu vẫn mượt; shader tự giãn lên khung */
const MAX_PIXELS = 2560 * 1440;

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const NOISE = /* glsl */ `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
/** Chấm sáng tròn, mỗi ô lưới có xác suất (1 - threshold); radius theo phần ô */
float twinkle(vec2 p, float density, float threshold, float radius, float seed) {
  vec2 cell = p * density;
  vec2 g = floor(cell);
  vec2 f = fract(cell) - 0.5;
  float s = hash(g + seed);
  vec2 jitter = vec2(hash(g + 3.1 + seed), hash(g + 7.7 + seed)) - 0.5;
  float d = length(f - jitter * 0.6);
  return step(threshold, s) * smoothstep(radius, 0.0, d);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}`;

/** Cực quang: các màn sáng xanh ngọc / tím uốn lượn, tia dọc lay động, trời sao */
const AURORA = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uRes;
varying vec2 vUv;
${NOISE}
void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec3 col = mix(vec3(0.005, 0.012, 0.04), vec3(0.02, 0.05, 0.12), uv.y);
  float star = twinkle(p, 140.0, 0.993, 0.16, 0.0);
  col += vec3(star * (0.55 + 0.45 * sin(uTime * 1.7 + hash(floor(p * 140.0)) * 50.0)));
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float x = p.x * 0.55 + fi * 1.9;
    float center = 0.5 + fi * 0.06 + 0.11 * sin(x * 1.25 + uTime * 0.12 + fi) + 0.09 * (fbm(vec2(x * 1.4, uTime * 0.04 + fi)) - 0.5);
    float d = uv.y - center;
    float band = d > 0.0 ? exp(-d * (3.2 + fi)) : exp(d * 28.0);
    float rays = 0.45 + 0.55 * fbm(vec2(x * 9.0, uTime * 0.22 + fi * 3.0));
    vec3 c = mix(vec3(0.1, 1.0, 0.62), vec3(0.58, 0.32, 1.0), clamp(fi * 0.45 + 0.25 * sin(uTime * 0.08 + x), 0.0, 1.0));
    col += c * band * rays * 0.5;
  }
  col += vec3(0.02, 0.08, 0.07) * smoothstep(0.35, 0.0, uv.y);
  gl_FragColor = vec4(col, 1.0);
}`;

/** Lụa vàng: các dải lụa uốn và xoắn (đổ sáng giả 3D), kim tuyến lấp lánh trên nền rượu vang */
const RIBBONS = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uRes;
varying vec2 vUv;
${NOISE}
void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec3 col = mix(vec3(0.07, 0.005, 0.02), vec3(0.3, 0.035, 0.09), smoothstep(1.1, 0.0, length((uv - vec2(0.5, 0.55)) * vec2(aspect * 0.6, 1.0))));
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float y = 0.12 + fi * 0.19 + 0.07 * sin(p.x * 1.4 + uTime * 0.3 + fi * 1.3) + 0.035 * sin(p.x * 3.3 - uTime * 0.22 + fi);
    float w = 0.03 + 0.018 * sin(p.x * 1.9 + fi * 2.1 + uTime * 0.18);
    float d = (uv.y - y) / w;
    float m = smoothstep(1.0, 0.7, abs(d));
    float twist = sin(p.x * 2.1 + uTime * 0.35 + fi * 2.0);
    float light = clamp(0.5 + 0.5 * twist * (1.0 - 0.6 * d * d), 0.0, 1.0);
    float spec = pow(max(0.0, 1.0 - abs(d - twist * 0.6)), 10.0) * (0.4 + 0.6 * max(twist, 0.0));
    vec3 gold = mix(vec3(0.42, 0.24, 0.07), vec3(1.0, 0.84, 0.52), light) + vec3(1.0, 0.95, 0.8) * spec * 0.7;
    col = mix(col, gold, m * (0.55 + 0.1 * fi));
    col += vec3(0.9, 0.6, 0.25) * exp(-abs(d) * 1.2) * 0.04;
  }
  float glint = twinkle(p, 90.0, 0.994, 0.14, floor(uTime * 0.5));
  col += vec3(1.0, 0.85, 0.5) * glint * (0.5 + 0.5 * sin(uTime * 6.0 + hash(floor(p * 90.0)) * 80.0));
  gl_FragColor = vec4(col, 1.0);
}`;

export interface SceneHandle {
  render(time: number): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

const quadScene = (THREE: typeof Three, renderer: Three.WebGLRenderer, fragmentShader: string): SceneHandle => {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = { uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) } };
  const material = new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader, uniforms, depthTest: false, depthWrite: false });
  const geometry = new THREE.PlaneGeometry(2, 2);
  scene.add(new THREE.Mesh(geometry, material));
  return {
    render(time) {
      uniforms.uTime.value = time;
      renderer.render(scene, camera);
    },
    resize(width, height) {
      uniforms.uRes.value.set(width, height);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
};

/** Thiên hà: hàng vạn sao trên các nhánh xoắn ốc, lõi vàng ấm, rìa xanh lam, xoay chậm */
const cosmosScene = (THREE: typeof Three, renderer: Three.WebGLRenderer): SceneHandle => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#03030b");
  const camera = new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 100);
  camera.position.set(0, 3.2, 6.4);
  camera.lookAt(0, -0.4, 0);

  const count = 42000;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const inner = new THREE.Color("#ffd9a0");
  const outer = new THREE.Color("#7a8cff");
  const pink = new THREE.Color("#ff9ed8");
  const color = new THREE.Color();
  const arms = 4;
  for (let i = 0; i < count; i += 1) {
    const radius = Math.pow(Math.random(), 1.25) * 5.2;
    const branch = ((i % arms) / arms) * Math.PI * 2;
    const spin = radius * 1.05;
    const spread = 0.35 * (0.3 + radius / 5.2);
    const offset = () => Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * spread * 2;
    positions[i * 3] = Math.cos(branch + spin) * radius + offset();
    positions[i * 3 + 1] = offset() * 0.35;
    positions[i * 3 + 2] = Math.sin(branch + spin) * radius + offset();
    color.copy(inner).lerp(outer, Math.min(1, radius / 4.2));
    if (Math.random() < 0.08) color.lerp(pink, 0.6);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  // Sao tròn, mềm mép
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const ctx = sprite.getContext("2d")!;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.25, "rgba(255,255,255,0.8)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(sprite);

  const material = new THREE.PointsMaterial({
    size: 0.045,
    sizeAttenuation: true,
    // Lõi thiên hà nằm sau tên: dịu bớt để chữ vẫn đọc rõ
    opacity: 0.75,
    vertexColors: true,
    map: texture,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const galaxy = new THREE.Points(geometry, material);
  galaxy.rotation.z = 0.18;
  scene.add(galaxy);

  // Sao nền rải đều phía sau
  const farCount = 2500;
  const far = new Float32Array(farCount * 3);
  for (let i = 0; i < farCount; i += 1) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 30 + Math.random() * 20;
    far[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    far[i * 3 + 1] = r * Math.cos(phi);
    far[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const farGeometry = new THREE.BufferGeometry();
  farGeometry.setAttribute("position", new THREE.BufferAttribute(far, 3));
  const farMaterial = new THREE.PointsMaterial({ size: 0.25, map: texture, transparent: true, depthWrite: false, color: "#cfd8ff", opacity: 0.7 });
  scene.add(new THREE.Points(farGeometry, farMaterial));

  return {
    render(time) {
      galaxy.rotation.y = time * 0.05;
      camera.position.x = Math.sin(time * 0.05) * 0.6;
      camera.lookAt(0, -0.4, 0);
      renderer.render(scene, camera);
    },
    resize(width, height) {
      camera.aspect = width / height;
      // Khung rất rộng (32:9): lùi máy quay cho thiên hà không bị cắt dọc
      camera.position.z = 6.4 * Math.max(1, (16 / 9) / camera.aspect) ** 0.15;
      camera.updateProjectionMatrix();
    },
    dispose() {
      geometry.dispose();
      farGeometry.dispose();
      material.dispose();
      farMaterial.dispose();
      texture.dispose();
    },
  };
};

/** Cảnh 3D trên một renderer có sẵn (màn trình chiếu, xuất video) */
export const createLed3DScene = (THREE: typeof Three, renderer: Three.WebGLRenderer, theme: Led3DTheme): SceneHandle =>
  theme === "cosmos" ? cosmosScene(THREE, renderer) : quadScene(THREE, renderer, theme === "aurora" ? AURORA : RIBBONS);

const FALLBACK: Record<Led3DTheme, string> = {
  aurora: "linear-gradient(180deg, #05112a 0%, #0b2a3a 55%, #12302a 100%)",
  ribbons: "radial-gradient(circle at 50% 55%, #4d0b1d 0%, #12020a 75%)",
  cosmos: "radial-gradient(circle at 50% 55%, #2a2140 0%, #03030b 70%)",
};

export const LedScene3D: React.FC<{ theme: Led3DTheme; paused?: boolean; className?: string }> = ({ theme, paused = false, className = "" }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [snapshot, setSnapshot] = useState<{ key: string; src: string } | null>(null);
  const key = `${theme}`;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const still = paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    let frame = 0;
    let cleanup = () => {};

    void (async () => {
      const THREE = await import("three");
      if (disposed) return;
      let renderer: Three.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: !still, alpha: false, preserveDrawingBuffer: paused, powerPreference: "high-performance" });
      } catch {
        return; // Không có WebGL: giữ nền chuyển màu dự phòng
      }
      const canvas = renderer.domElement;
      canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
      host.appendChild(canvas);
      const handle = createLed3DScene(THREE, renderer, theme);

      const fit = () => {
        const rect = host.getBoundingClientRect();
        const width = Math.max(1, rect.width);
        const height = Math.max(1, rect.height);
        let dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (width * height * dpr * dpr > MAX_PIXELS) dpr = Math.sqrt(MAX_PIXELS / (width * height));
        renderer.setPixelRatio(dpr);
        renderer.setSize(width, height, false);
        handle.resize(width * dpr, height * dpr);
      };
      const observer = new ResizeObserver(fit);
      observer.observe(host);
      fit();

      cleanup = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        handle.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        canvas.remove();
      };

      if (paused) {
        handle.render(6);
        const src = canvas.toDataURL("image/jpeg", 0.86);
        cleanup();
        cleanup = () => {};
        if (!disposed) setSnapshot({ key, src });
        return;
      }
      if (still) {
        handle.render(6);
        return;
      }
      const startedAt = performance.now();
      const loop = (now: number) => {
        handle.render(6 + (now - startedAt) / 1000);
        frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [theme, paused, key]);

  return (
    <div ref={hostRef} aria-hidden className={`absolute inset-0 size-full overflow-hidden ${className}`} style={{ background: FALLBACK[theme] }}>
      {paused && snapshot?.key === key && (
        // eslint-disable-next-line @next/next/no-img-element -- ảnh chụp khung WebGL (data URL)
        <img src={snapshot.src} alt="" className="absolute inset-0 size-full object-cover" draggable={false} />
      )}
    </div>
  );
};
