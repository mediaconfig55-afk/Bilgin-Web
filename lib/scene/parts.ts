import * as THREE from "three";
import type { World } from "../worlds";

export interface Device {
  group: THREE.Group;
  screen: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  mask: THREE.Mesh;
  open: { value: number };
  width: number;
  height: number;
}

function roundedRect<T extends THREE.Path>(path: T, w: number, h: number, r: number): T {
  const x = -w / 2;
  const y = -h / 2;
  path.moveTo(x + r, y);
  path.lineTo(x + w - r, y);
  path.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  path.lineTo(x + w, y + h - r);
  path.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  path.lineTo(x + r, y + h);
  path.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(x, y + r);
  path.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return path;
}

/** Ortası delik, kenarı pahlı çerçeve. Hem cihazlar hem tünel kaburgaları bundan yapılıyor. */
export function frameGeometry(
  w: number,
  h: number,
  r: number,
  border: number,
  depth: number,
  bevel: number,
) {
  const shape = roundedRect(new THREE.Shape(), w, h, r);
  shape.holes.push(
    roundedRect(new THREE.Path(), w - border * 2, h - border * 2, Math.max(0.02, r - border)),
  );
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 4,
    curveSegments: 14,
  });
  geometry.translate(0, 0, -depth);
  return geometry;
}

/** Yuvarlak köşeli ekran yüzeyi; doku koordinatları 0-1 aralığına getiriliyor. */
function screenGeometry(w: number, h: number, r: number) {
  const geometry = new THREE.ShapeGeometry(roundedRect(new THREE.Shape(), w, h, r), 14);
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  }
  return geometry;
}

export function createDevice(kind: World["device"]): Device {
  const phone = kind === "phone";
  const width = phone ? 2 : 5.2;
  const height = phone ? 4 : 3.25;
  const radius = phone ? 0.3 : 0.16;
  const group = new THREE.Group();

  const metal = new THREE.MeshStandardMaterial({
    color: phone ? "#c9cfcd" : "#e8ebe8",
    metalness: phone ? 0.95 : 0.55,
    roughness: phone ? 0.24 : 0.34,
  });
  const glass = new THREE.MeshStandardMaterial({
    color: "#07100f",
    metalness: 0.2,
    roughness: 0.18,
  });

  const rim = phone ? 0.075 : 0.07;
  const bezel = phone ? 0.07 : 0.03;
  const outerW = width + (rim + bezel) * 2;
  const outerH = height + (rim + bezel) * 2;
  const outerR = radius + rim + bezel;
  const depth = phone ? 0.3 : 0.2;

  group.add(
    new THREE.Mesh(frameGeometry(outerW, outerH, outerR, rim, depth, phone ? 0.032 : 0.022), metal),
  );
  const inner = new THREE.Mesh(
    frameGeometry(width + bezel * 2, height + bezel * 2, radius + bezel, bezel, depth * 0.8, 0.004),
    glass,
  );
  inner.position.z = 0.012;
  group.add(inner);

  if (phone) {
    const key = new THREE.BoxGeometry(0.05, 0.46, 0.1);
    for (const [x, y, s] of [
      [outerW / 2 + 0.012, 0.55, 1],
      [-outerW / 2 - 0.012, 0.85, 0.7],
      [-outerW / 2 - 0.012, 0.35, 0.7],
    ]) {
      const button = new THREE.Mesh(key, metal);
      button.position.set(x, y, -depth / 2);
      button.scale.y = s;
      group.add(button);
    }
  }

  const surface = screenGeometry(width, height, radius);
  const screen = new THREE.Mesh(
    surface,
    new THREE.MeshBasicMaterial({ color: "#0a1413", transparent: true, fog: false }),
  );
  // Ekran ortasından açılıyor: open büyüdükçe delik genişliyor, ardındaki dünya görünüyor.
  const open = { value: 0 };
  screen.material.onBeforeCompile = (shader) => {
    shader.uniforms.open = open;
    shader.uniforms.size = { value: new THREE.Vector2(width / height, 1) };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 face;")
      .replace("#include <uv_vertex>", "#include <uv_vertex>\nface = uv - 0.5;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec2 face; uniform float open; uniform vec2 size;",
      )
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        vec2 q = abs(face * size) - vec2(open * size.x, open) + open * 0.45;
        float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - open * 0.45;
        diffuseColor.a *= open > 0.0 ? smoothstep(-0.003, 0.003, edge) : 1.0;`,
      );
  };
  screen.layers.enable(1);

  // Görünmez maske: ekranın kapladığı pikselleri işaretliyor, sonraki dünya yalnızca oraya çiziliyor.
  const mask = new THREE.Mesh(
    surface,
    new THREE.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
      fog: false,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: THREE.AlwaysStencilFunc,
      stencilZPass: THREE.ReplaceStencilOp,
    }),
  );
  mask.renderOrder = 10;
  screen.renderOrder = 11;
  group.add(screen, mask);

  // Zemine oturmasını sağlayan yumuşak gölge.
  const shade = new THREE.Mesh(
    new THREE.PlaneGeometry(outerW * 1.9, outerH * 1.6),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { extent: { value: new THREE.Vector2(outerW / 2, outerH / 2) } },
      vertexShader:
        "varying vec2 at; void main(){ at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying vec2 at; uniform vec2 extent;
        void main(){
          vec2 q = abs(at) - extent * 0.86;
          float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
          gl_FragColor = vec4(0.03, 0.13, 0.12, 0.3 * pow(1.0 - smoothstep(-0.25, 0.95, d), 2.0));
        }`,
    }),
  );
  shade.position.set(0.12, -0.3, -depth - 0.25);
  group.add(shade);

  return { group, screen, mask, open, width: outerW, height: outerH };
}
