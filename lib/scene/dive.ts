// Ana sayfanın 3B sahnesi. Kamera kaydırmayla ilerliyor ve her cihazın ekranından içeri giriyor.
//
// Bir karede en çok iki dünya çiziliyor: içinde bulunulan ve ekranın ardındaki. İkincisi yalnızca
// ekranın kapladığı piksellere düşüyor (stencil). Yaklaştıkça ekran görüntüsü saydamlaşıyor ve
// ardındaki dünya açılıyor; kamera ekranı geçince o dünya "içinde bulunulan" oluyor.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { beat, ground, outro, worlds, type World } from "../worlds";
import { createDevice, type Device } from "./parts";

const SPACING = 17; // iki cihaz arasındaki mesafe
const NEAR = 0.05;
const FOV = 35;

interface Stage {
  scene: THREE.Scene;
  device?: Device;
  materials: THREE.Material[];
}

export interface DiveOptions {
  canvas: HTMLCanvasElement;
  track: HTMLElement;
  captions: HTMLElement[];
  reduced: boolean;
  onReady: () => void;
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

/** Sayfayı kilitlememek için ağır adımların arasında tarayıcıya sıra veriyor. */
const pause = () => new Promise<void>((resolve) => setTimeout(resolve));

export async function createDive({ canvas, track, captions, reduced, onReady }: DiveOptions) {
  await pause();
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    stencil: true,
    powerPreference: "high-performance",
  });
  renderer.autoClear = false;
  renderer.toneMapping = THREE.NoToneMapping;

  await pause();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0, 0.1, 100, { size: 64 }).texture;
  pmrem.dispose();
  await pause();

  const camera = new THREE.PerspectiveCamera(FOV, 1, NEAR, 60);
  const loader = new THREE.TextureLoader();

  // Zemin: düz renk değil, ekranın bulunduğu yerden yayılan ışık.
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        base: { value: new THREE.Color(ground.base) },
        glow: { value: new THREE.Color(ground.light) },
        center: { value: new THREE.Vector2() },
        aspect: { value: 1 },
      },
      vertexShader: `varying vec2 p; void main(){ p = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }`,
      fragmentShader: `
        varying vec2 p; uniform vec3 base; uniform vec3 glow; uniform vec2 center; uniform float aspect;
        float noise(vec2 v){ return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          vec2 d = (p - center) * vec2(aspect, 1.0);
          float light = exp(-dot(d, d) * 0.85);
          vec3 c = mix(base, glow, light);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
          gl_FragColor.rgb += (noise(gl_FragCoord.xy) - 0.5) / 255.0;
        }`,
    }),
  );
  backdrop.frustumCulled = false;
  const backdropScene = new THREE.Scene();
  backdropScene.add(backdrop);
  const uniforms = backdrop.material.uniforms;

  const buildStage = (world: World | null, index: number): Stage => {
    const scene = new THREE.Scene();
    scene.environment = environment;
    scene.environmentIntensity = 0.75;
    const sun = new THREE.DirectionalLight("#ffffff", 2.2);
    sun.position.set(4, 6, 7);
    scene.add(sun);

    let device: Device | undefined;
    if (world) {
      device = createDevice(world.device);
      device.group.position.z = -index * SPACING;
      scene.add(device.group);
    }

    const materials = new Set<THREE.Material>();
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh && object !== device?.mask) {
        materials.add(object.material as THREE.Material);
      }
    });
    return { scene, device, materials: [...materials] };
  };
  const stages: Stage[] = [];
  for (const [index, world] of [...worlds, null].entries()) {
    stages.push(buildStage(world, index));
    await pause();
  }

  const loadTexture = (index: number) => {
    const device = stages[index]?.device;
    if (!device || device.screen.userData.loading) return Promise.resolve();
    device.screen.userData.loading = true;
    return loader.loadAsync(worlds[index].texture).then((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      device.screen.material.map = texture;
      device.screen.material.color.set("#ffffff");
      device.screen.material.needsUpdate = true;
      invalidate();
    });
  };

  /** Sonraki dünyanın malzemeleri yalnızca ekran maskesinin içine çizer. */
  const confine = (materials: THREE.Material[], inside: boolean) => {
    for (const material of materials) {
      material.stencilWrite = inside;
      material.stencilRef = 1;
      material.stencilFunc = inside ? THREE.EqualStencilFunc : THREE.AlwaysStencilFunc;
    }
  };

  let width = 1;
  let height = 1;
  let wide = true;
  let restAt: number[] = [];
  let ratio = Math.min(devicePixelRatio, innerWidth < 800 ? 1.5 : 1.75);

  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    wide = width / height > 1;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    // Cihaz, metne yer bırakacak kadar uzakta duruyor.
    const half = Math.tan((FOV * Math.PI) / 360);
    restAt = worlds.map((world) => {
      const phone = world.device === "phone";
      const w = phone ? 2.3 : 5.4;
      const h = phone ? 4.3 : 3.5;
      return Math.max(
        h / 2 / half / (wide ? (phone ? 0.8 : 0.62) : 0.5),
        w / 2 / (half * camera.aspect) / (wide ? 0.4 : phone ? 0.62 : 0.86),
      );
    });
    invalidate();
  };

  const progress = () => {
    const box = track.getBoundingClientRect();
    return clamp(-box.top / Math.max(1, box.height - innerHeight * (1 + outro))) * worlds.length;
  };

  let current = progress();
  let frame = 0;
  let last = 0;
  let visible = true;
  let running = false;
  let ready = false;
  let slow = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const projected = new THREE.Vector3();

  function invalidate() {
    if (running && !frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  const place = (index: number, f: number) => {
    const z = -index * SPACING;
    const rest = restAt[index];
    const start = index === 0 ? rest * 1.12 : SPACING;
    const drift = rest * 0.9;
    let distance: number;
    if (f < beat.arrive) distance = start + (rest - start) * (1 - (1 - f / beat.arrive) ** 2.4);
    else if (f < beat.leave) distance = rest + (drift - rest) * span(f, beat.arrive, beat.leave);
    else distance = drift * (1 - span(f, beat.leave, 1) ** 1.7);

    // Dururken cihaz yana kayık ve hafif dönük; dalarken eksene oturuyor.
    const settle = 1 - smooth(span(f, beat.leave - 0.04, 0.84));
    const enter = index === 0 ? 1 : smooth(span(f, 0, beat.arrive));
    const aside = settle * enter;
    const half = Math.tan((FOV * Math.PI) / 360) * distance;
    camera.position.set(
      wide ? -aside * half * camera.aspect * (worlds[index].device === "pane" ? 0.5 : 0.42) : 0,
      wide
        ? 0
        : aside * half * (index === 0 ? 0.74 : worlds[index].device === "phone" ? 0.56 : 0.34),
      z + distance,
    );
    return { distance, aside };
  };

  const captionsAt = (value: number) => {
    captions.forEach((element, index) => {
      const f = value - index;
      const shown = reduced
        ? Number(Math.floor(Math.min(value, worlds.length - 0.001)) === index)
        : (index === 0 ? 1 : smooth(span(f, 0.14, 0.27))) * (1 - smooth(span(f, 0.55, 0.7)));
      element.style.opacity = shown.toFixed(3);
      element.style.pointerEvents = shown > 0.5 ? "auto" : "none";
      if (reduced) return;
      // Metin de aynı yöne gidiyor: önümüzden bize doğru büyüyerek geçiyor.
      const near =
        1 +
        smooth(span(f, 0.55, 0.74)) * 0.32 -
        (1 - smooth(span(f, 0.1, 0.3))) * (index ? 0.1 : 0);
      element.style.transform = `scale(${near.toFixed(4)})`;
    });
  };

  const paintBackdrop = (inside: boolean, own: boolean) => {
    uniforms.center.value.set(own ? projected.x : 0, own ? projected.y : 0);
    confine([backdrop.material], inside);
    renderer.render(backdropScene, camera);
  };

  function tick(now: number) {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const target = progress();
    current = reduced ? target : current + (target - current) * (1 - Math.exp(-dt * 7.5));
    if (Math.abs(target - current) < 0.0004) current = target;
    pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 5));
    pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 5));

    const index = Math.min(worlds.length - 1, Math.floor(current));
    const f = reduced ? (beat.arrive + beat.leave) / 2 : clamp(current - index);
    const { distance, aside } = place(index, f);
    void loadTexture(index);
    void loadTexture(index + 1);

    const here = stages[index];
    const next = stages[index + 1];
    const device = here.device!;
    device.group.rotation.set(
      aside * pointer.y * 0.05,
      aside * ((wide ? -0.2 : -0.12) + pointer.x * 0.08),
      0,
    );

    if (next.device) next.device.group.rotation.set(0, 0, 0);
    camera.updateMatrixWorld();

    uniforms.aspect.value = camera.aspect;
    // Kamera ekranın dibindeyken izdüşüm tanımsız; o anda cihaz zaten eksende.
    if (distance > 0.5) projected.copy(device.group.position).project(camera);
    else projected.set(0, 0, 0);
    const crossed = !reduced && distance <= NEAR * 1.6;

    renderer.clear();
    camera.layers.set(0);
    if (crossed) {
      confine(next.materials, false);
      if (next.device) next.device.mask.visible = false;
      paintBackdrop(false, false);
      renderer.clearDepth();
      renderer.render(next.scene, camera);
    } else {
      // 1. İçinde bulunulan dünya ve ekranın maskesi.
      confine(here.materials, false);
      device.mask.visible = true;
      device.screen.visible = false;
      paintBackdrop(false, true);
      renderer.render(here.scene, camera);
      device.screen.visible = true;

      // 2. Ekran açılmaya başladıysa ardındaki dünya, yalnızca maskenin içine.
      const rest = restAt[index];
      const open = reduced ? 0 : 1 - span(distance, rest * 0.16, rest * 0.66);
      device.open.value = open ** 1.4 * 0.56;
      if (open > 0) {
        confine(next.materials, true);
        if (next.device) next.device.mask.visible = false;
        renderer.clearDepth();
        paintBackdrop(true, false);
        renderer.render(next.scene, camera);
      }

      // 3. En üstte ekran görüntüsü.
      const material = device.screen.material;
      if (open < 1) {
        confine([material], true);
        material.depthTest = false;
        camera.layers.set(1);
        renderer.render(here.scene, camera);
        camera.layers.set(0);
        material.depthTest = true;
      }
    }

    captionsAt(current);
    if (!ready && device.screen.material.map) {
      ready = true;
      onReady();
    }

    // Yavaş cihazda çözünürlüğü bir kez düşür.
    slow = dt > 0.028 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 40 && ratio > 1) {
      ratio = 1;
      slow = 0;
      resize();
    }

    if (running && visible && !document.hidden && !reduced) frame = requestAnimationFrame(tick);
  }

  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || reduced) return;
    pointer.tx = (event.clientX / innerWidth) * 2 - 1;
    pointer.ty = (event.clientY / innerHeight) * 2 - 1;
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) invalidate();
  });
  const sizer = new ResizeObserver(resize);

  // Gölgelendiriciler ilk kareden önce, arka planda derleniyor.
  resize();
  for (const stage of stages) {
    await renderer.compileAsync(stage.scene, camera);
    await pause();
  }

  observer.observe(track);
  sizer.observe(canvas);
  addEventListener("pointermove", onPointer, { passive: true });
  addEventListener("scroll", invalidate, { passive: true });
  document.addEventListener("visibilitychange", invalidate);
  running = true;
  invalidate();
  void loadTexture(Math.min(worlds.length - 1, Math.floor(current)));

  return () => {
    cancelAnimationFrame(frame);
    running = false;
    observer.disconnect();
    sizer.disconnect();
    removeEventListener("pointermove", onPointer);
    removeEventListener("scroll", invalidate);
    document.removeEventListener("visibilitychange", invalidate);
    for (const stage of stages) {
      stage.scene.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      stage.device?.screen.material.map?.dispose();
      stage.materials.forEach((material) => material.dispose());
    }
    environment.dispose();
    renderer.dispose();
  };
}
