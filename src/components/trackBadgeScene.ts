import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const paperWidth = 3.96;
const paperHeight = 1.27;
const mountedCanvases = new Set<HTMLCanvasElement>();

function makeTexture(
  width: number,
  height: number,
  paint: (context: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function ribbonGeometry() {
  const path = new THREE.CatmullRomCurve3(
    [
      [-0.09, 0.99, 0.11],
      [-0.18, 1.28, 0.035],
      [-0.15, 1.6, -0.04],
      [0.06, 1.85, -0.16],
      [0.36, 1.85, -0.26],
      [0.55, 1.65, -0.32],
      [0.51, 1.36, -0.38],
      [0.34, 0.94, -0.34],
      [0.19, 0.57, -0.24],
    ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  );
  const steps = 44;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const corners = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ];
  for (let step = 0; step <= steps; step++) {
    const distance = step / steps;
    const point = path.getPointAt(distance);
    const tangent = path.getTangentAt(distance);
    const width = new THREE.Vector3(tangent.y, -tangent.x, 0)
      .normalize()
      .applyAxisAngle(tangent, Math.sin(distance * Math.PI) * 0.78);
    const normal = width.clone().cross(tangent);
    for (const [side, depth] of corners) {
      const vertex = point
        .clone()
        .addScaledVector(width, side * 0.095)
        .addScaledVector(normal, depth * 0.019);
      positions.push(vertex.x, vertex.y, vertex.z);
      uvs.push(side === 1 ? 1 : 0, distance);
    }
    if (step === steps) break;
    for (let side = 0; side < 4; side++) {
      const a = step * 4 + side;
      const b = step * 4 + ((side + 1) % 4);
      indices.push(a, b, a + 4, b, b + 4, a + 4);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createStudio() {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.addEventListener("webglcontextlost", () => {
    studio = null;
    for (const canvas of mountedCanvases) delete canvas.dataset.rendered;
  });
  const scene = new THREE.Scene();
  const room = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  scene.environment = generator.fromScene(room, 0.04, 0.1, 100, {
    size: 64,
  }).texture;
  room.dispose();
  generator.dispose();
  scene.environmentIntensity = 0.68;

  const key = new THREE.DirectionalLight(0xfff0de, 1.8);
  key.position.set(-3, 5, 6);
  const rim = new THREE.DirectionalLight(0xb4cbff, 1.4);
  rim.position.set(4, 2, -2);
  scene.add(key, rim);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 30);
  camera.position.set(0, 0.45, 8);

  const shadow = makeTexture(128, 64, (context) => {
    context.scale(2, 1);
    const gradient = context.createRadialGradient(32, 32, 3, 32, 32, 31);
    gradient.addColorStop(0, "rgba(15, 29, 47, .26)");
    gradient.addColorStop(0.63, "rgba(15, 29, 47, .16)");
    gradient.addColorStop(1, "rgba(15, 29, 47, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  });
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 2.35),
    new THREE.MeshBasicMaterial({
      map: shadow,
      transparent: true,
      depthWrite: false,
    }),
  );
  shadowPlane.position.set(0.16, -0.23, -0.55);
  scene.add(shadowPlane);

  const badge = new THREE.Group();
  scene.add(badge);
  const shell = new THREE.MeshStandardMaterial({
    color: 0x1b1d22,
    roughness: 0.29,
  });
  const inside = new THREE.MeshStandardMaterial({
    color: 0x0d1015,
    roughness: 0.54,
  });
  const steel = new THREE.MeshStandardMaterial({
    color: 0xb7bdc6,
    metalness: 0.87,
    roughness: 0.22,
  });
  const darkSteel = new THREE.MeshStandardMaterial({
    color: 0x717985,
    metalness: 0.78,
    roughness: 0.28,
  });
  const addBox = (
    material: THREE.Material,
    width: number,
    height: number,
    depth: number,
    radius: number,
    x: number,
    y: number,
    z: number,
  ) => {
    const box = new THREE.Mesh(
      new RoundedBoxGeometry(width, height, depth, 3, radius),
      material,
    );
    box.position.set(x, y, z);
    badge.add(box);
  };
  addBox(shell, 4.24, 1.79, 0.32, 0.105, 0, -0.08, -0.04);
  addBox(inside, 4.055, 1.38, 0.075, 0.036, 0, -0.205, 0.112);
  const print = new THREE.MeshPhysicalMaterial({
    clearcoat: 0.8,
    clearcoatRoughness: 0.24,
    roughness: 0.51,
  });
  const insert = new THREE.Mesh(
    new THREE.PlaneGeometry(paperWidth, paperHeight),
    print,
  );
  insert.position.set(0, -0.205, 0.152);
  badge.add(insert);

  addBox(inside, 0.44, 0.136, 0.038, 0.017, 0, 0.66, 0.122);
  addBox(darkSteel, 0.19, 0.29, 0.09, 0.035, 0, 0.79, 0.16);
  addBox(steel, 0.35, 0.32, 0.145, 0.052, -0.05, 0.985, 0.16);
  addBox(darkSteel, 0.29, 0.065, 0.045, 0.016, -0.05, 0.88, 0.244);
  const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 8), steel);
  rivet.scale.z = 0.35;
  rivet.position.set(-0.05, 0.99, 0.236);
  badge.add(rivet);

  const weave = makeTexture(32, 32, (context) => {
    context.fillStyle = "#2c2c30";
    context.fillRect(0, 0, 32, 32);
    for (let y = 0; y < 32; y += 4) {
      for (let x = 0; x < 32; x += 4) {
        context.fillStyle = (x + y) % 8 ? "#343437" : "#232327";
        context.fillRect(x, y, 3, 2);
      }
    }
  });
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping;
  weave.repeat.set(2, 20);
  badge.add(
    new THREE.Mesh(
      ribbonGeometry(),
      new THREE.MeshStandardMaterial({
        map: weave,
        roughness: 0.94,
        side: THREE.DoubleSide,
      }),
    ),
  );

  return { renderer, scene, camera, badge, print };
}

let studio: ReturnType<typeof createStudio> | null | undefined;

const logo = new Image();
logo.src = "/branding/symbol.png";

function badgePrint(label: string, selected: boolean) {
  return makeTexture(1024, 328, (context) => {
    context.fillStyle = selected ? "#e1efff" : "#f7f5f0";
    context.fillRect(0, 0, 1024, 328);
    context.fillStyle = "#173866";
    context.fillRect(0, 0, 1024, 11);
    context.fillStyle = "#132845";
    context.font = '800 74px "Manrope", sans-serif';
    context.textBaseline = "middle";

    const lines: string[] = [];
    let line = "";
    for (const word of label.split(" ")) {
      const next = line ? line + " " + word : word;
      if (line && context.measureText(next).width > 690) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    lines.push(line);
    const lineHeight = Math.min(74, 210 / lines.length);
    lines.forEach((text, i) =>
      context.fillText(
        text,
        55,
        134 + (i - (lines.length - 1) / 2) * lineHeight,
        690,
      ),
    );

    if (logo.complete && logo.naturalWidth) {
      context.drawImage(logo, 783, 87, 165, 165);
    }
    context.strokeStyle = "#235694";
    context.lineWidth = 8;
    context.lineJoin = context.lineCap = "round";
    context.beginPath();
    if (selected) {
      context.moveTo(58, 272);
      context.lineTo(75, 288);
      context.lineTo(103, 255);
    } else {
      context.moveTo(58, 273);
      context.lineTo(106, 273);
      context.moveTo(89, 256);
      context.lineTo(106, 273);
      context.lineTo(89, 290);
    }
    context.stroke();
  });
}

export function mountTrackBadge(
  canvas: HTMLCanvasElement,
  label: string,
  selected: boolean,
) {
  const target = canvas.closest<HTMLElement>(".track-badge");
  const context = canvas.getContext("2d");
  if (!target || !context) return () => {};

  let texture: THREE.CanvasTexture | undefined;
  let visible = false;
  let disposed = false;
  let frame = 0;
  const motion = window.matchMedia(
    "(hover: hover) and (prefers-reduced-motion: no-preference)",
  );
  const restingX = 0.13;
  const restingY = -0.35;
  let x = restingX;
  let y = restingY;
  let targetX = x;
  let targetY = y;

  function render() {
    frame = 0;
    if (!visible || disposed) return;
    if (studio === undefined) {
      try {
        studio = createStudio();
      } catch {
        studio = null;
      }
    }
    if (!studio) return;
    const { renderer, scene, camera, badge, print } = studio;
    if (renderer.getContext().isContextLost()) {
      delete canvas.dataset.rendered;
      return;
    }
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    const scale = Math.min(
      window.devicePixelRatio || 1,
      motion.matches ? 1.75 : 1.4,
    );
    const width = Math.round(clientWidth * scale);
    const height = Math.round(clientHeight * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    if (
      renderer.domElement.width !== width ||
      renderer.domElement.height !== height
    ) {
      renderer.setSize(width, height, false);
    }
    const viewportHeight = Math.max(3.27, (4.83 * height) / width);
    camera.top = viewportHeight / 2;
    camera.bottom = -camera.top;
    camera.right = (camera.top * width) / height;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    x += (targetX - x) * 0.23;
    y += (targetY - y) * 0.23;
    badge.rotation.set(x, y, -0.055);
    texture ??= badgePrint(label, selected);
    print.map = texture;
    renderer.render(scene, camera);
    context!.clearRect(0, 0, width, height);
    context!.drawImage(renderer.domElement, 0, 0);
    canvas.dataset.rendered = "true";

    if (Math.abs(x - targetX) + Math.abs(y - targetY) > 0.002) schedule();
  }

  function schedule() {
    if (visible && !disposed && !frame) frame = requestAnimationFrame(render);
  }
  function refreshPrint() {
    texture?.dispose();
    texture = undefined;
    schedule();
  }
  function reset() {
    targetX = restingX;
    targetY = restingY;
    if (!motion.matches) {
      x = restingX;
      y = restingY;
    }
    schedule();
  }
  function pointerMoved(event: PointerEvent) {
    if (!motion.matches || event.pointerType === "touch") return;
    const bounds = target!.getBoundingClientRect();
    targetX =
      0.14 + (0.5 - (event.clientY - bounds.top) / bounds.height) * 0.63;
    targetY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 1.12;
    schedule();
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    },
    { rootMargin: "100px" },
  );
  mountedCanvases.add(canvas);
  observer.observe(canvas);
  const resize = new ResizeObserver(schedule);
  resize.observe(canvas);
  target.addEventListener("pointermove", pointerMoved);
  target.addEventListener("pointerleave", reset);
  motion.addEventListener("change", reset);
  logo.addEventListener("load", refreshPrint);
  void document.fonts
    .load('800 74px "Manrope"')
    .then(() => {
      if (!disposed) refreshPrint();
    })
    .catch(() => {});
  return () => {
    disposed = true;
    mountedCanvases.delete(canvas);
    observer.disconnect();
    resize.disconnect();
    cancelAnimationFrame(frame);
    target.removeEventListener("pointermove", pointerMoved);
    target.removeEventListener("pointerleave", reset);
    motion.removeEventListener("change", reset);
    logo.removeEventListener("load", refreshPrint);
    if (studio && studio.print.map === texture) studio.print.map = null;
    texture?.dispose();
    delete canvas.dataset.rendered;
  };
}
