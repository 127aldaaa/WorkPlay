import * as THREE from "/vendor/three/three.module.js";

const palette = {
  brown: 0x3a211f,
  dark: 0x1b0d0b,
  pink: 0xf27d9c,
  blush: 0xf6b3bd,
  cream: 0xffeee8,
  wood: 0x70463d,
  metal: 0x8c7470,
};

export function startWorkPlay3D({ mount, track, onEvent }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x241412);
  scene.fog = new THREE.Fog(0x241412, 13, 34);

  const camera = new THREE.PerspectiveCamera(
    72,
    mount.clientWidth / mount.clientHeight,
    0.1,
    100,
  );

  camera.position.set(0, 1.65, 6);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(mount.clientWidth, mount.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  mount.appendChild(renderer.domElement);

  const hotspots = [];

  const mat = (color, roughness = 0.72, metalness = 0) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
    });

  const floorMat = mat(0x38211e);
  const wallMat = mat(0x2b1715);
  const woodMat = mat(palette.wood);
  const pinkMat = mat(palette.pink, 0.38);
  const creamMat = mat(palette.cream);
  const darkMat = mat(0x17100f);
  const metalMat = mat(palette.metal, 0.32, 0.65);

  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x21151a,
    emissive: 0x4a1c2a,
    emissiveIntensity: 0.8,
    roughness: 0.35,
  });

  function box(w, h, d, material, x, y, z, name = "") {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    if (name) {
      mesh.userData.hotspot = name;
      hotspots.push(mesh);
    }

    scene.add(mesh);
    return mesh;
  }

  function cylinder(r1, r2, h, material, x, y, z) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(r1, r2, h, 24),
      material,
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    scene.add(mesh);

    return mesh;
  }

  // Pencahayaan
  scene.add(new THREE.HemisphereLight(0xffe8df, 0x301b19, 2));

  const keyLight = new THREE.DirectionalLight(0xffd7c9, 2.2);
  keyLight.position.set(4, 9, 5);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const pinkLight = new THREE.PointLight(0xf27d9c, 18, 15);
  pinkLight.position.set(-4, 3, -3);
  scene.add(pinkLight);

  // Lantai dan dinding
  box(24, 0.3, 24, floorMat, 0, -0.18, 0);
  box(24, 7, 0.25, wallMat, 0, 3.3, -12);
  box(0.25, 7, 24, wallMat, -12, 3.3, 0);
  box(0.25, 7, 24, wallMat, 12, 3.3, 0);

  // Dekorasi dinding
  for (let i = 0; i < 5; i++) {
    box(2.1, 0.08, 0.12, pinkMat, -8 + i * 4, 5.4, -11.82);
  }

  box(5, 0.12, 0.12, woodMat, 0, 6.2, -11.8);

  // Meja utama
  box(4.4, 0.18, 2, woodMat, 0, 1.05, -2);

  for (const x of [-1.9, 1.9]) {
    for (const z of [-2.75, -1.25]) {
      box(0.13, 1, 0.13, darkMat, x, 0.52, z);
    }
  }

  // Monitor interaktif
  box(1.9, 1.2, 0.12, darkMat, 0, 1.85, -2.65, "workstation");
  box(1.72, 1, 0.035, screenMat, 0, 1.88, -2.57);

  box(0.42, 0.08, 0.35, metalMat, 0, 1.2, -2.55);
  box(1, 0.07, 0.55, darkMat, 0, 1.16, -1.9);

  // Kursi
  box(1, 0.18, 0.9, darkMat, 0, 0.72, 0);
  cylinder(0.08, 0.08, 0.8, metalMat, 0, 0.32, 0);
  box(0.95, 0.15, 0.12, darkMat, 0, 1.25, 0.38);

  // Papan ide
  box(4.6, 2.2, 0.12, woodMat, -5, 2.6, -11.7, "idea-board");
  box(4.35, 1.95, 0.04, creamMat, -5, 2.6, -11.61);

  for (let i = 0; i < 4; i++) {
    box(
      0.65,
      0.55,
      0.04,
      i % 2 ? pinkMat : woodMat,
      -6.35 + i * 0.9,
      2.65 + (i % 2) * 0.25,
      -11.56,
    );
  }

  // Rak dan tanaman
  box(2, 2.8, 0.5, woodMat, 8, 1.4, -8);

  for (let i = 0; i < 3; i++) {
    box(1.6, 0.08, 0.42, pinkMat, 8, 0.55 + i * 0.85, -7.7);
  }

  cylinder(0.35, 0.45, 0.7, mat(0x76534a), -8, 0.35, -6);

  for (let i = 0; i < 5; i++) {
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.85, 8),
      mat(0x637a62),
    );

    leaf.position.set(
      -8 + Math.sin(i * 1.25) * 0.35,
      0.95,
      -6 + Math.cos(i * 1.25) * 0.3,
    );

    leaf.rotation.z = Math.sin(i) * 0.5;
    scene.add(leaf);
  }

  // Nama ruang berdasarkan profesi
  const title =
    track === "uiux"
      ? "UI/UX DESIGN STUDIO"
      : track === "marketing"
        ? "DIGITAL CAMPAIGN STUDIO"
        : "DATA ANALYTICS LAB";

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 0.7),
    new THREE.MeshBasicMaterial({ color: palette.pink }),
  );

  sign.position.set(0, 4.55, -11.55);
  scene.add(sign);

  // Peralatan berdasarkan profesi
  if (track === "uiux") {
    box(2.4, 0.12, 0.9, pinkMat, -5, 1, -4, "prototype-table");

    for (let i = 0; i < 3; i++) {
      box(
        0.55,
        0.8,
        0.08,
        i === 1 ? pinkMat : creamMat,
        -5.7 + i * 0.72,
        1.5,
        -4.1,
      );

      box(0.35, 0.08, 0.08, woodMat, -5.7 + i * 0.72, 1.75, -4.04);
    }

    box(2, 1.5, 0.12, creamMat, 5, 2.3, -7, "user-flow");

    for (let i = 0; i < 3; i++) {
      box(0.45, 0.4, 0.08, pinkMat, 4.35 + i * 0.65, 2.3, -6.9);
    }
  } else if (track === "marketing") {
    box(2.5, 1.5, 0.12, creamMat, -5, 2.4, -7, "campaign-board");

    for (let i = 0; i < 3; i++) {
      box(0.5, 0.55, 0.08, pinkMat, -5.75 + i * 0.75, 2.3, -6.9);
      box(0.35, 0.08, 0.09, woodMat, -5.75 + i * 0.75, 2.55, -6.84);
    }

    for (let i = 0; i < 4; i++) {
      cylinder(
        0.25,
        0.25,
        0.12,
        i % 2 ? pinkMat : creamMat,
        4 + i * 0.65,
        0.55,
        -5.7,
      );
    }

    box(1.8, 0.8, 0.12, pinkMat, 5, 1.8, -7, "campaign-metrics");
  } else {
    box(2.5, 1.5, 0.12, creamMat, -5, 2.4, -7, "data-board");

    for (let i = 0; i < 5; i++) {
      box(
        0.25,
        0.3 + i * 0.2,
        0.12,
        pinkMat,
        -5.75 + i * 0.42,
        1.6 + i * 0.1,
        -6.9,
      );
    }

    box(1.8, 0.8, 0.12, pinkMat, 5, 1.8, -7, "dataset-station");

    for (let i = 0; i < 3; i++) {
      box(0.25, 0.25, 0.25, creamMat, 4.5 + i * 0.55, 0.5, -5.7);
    }
  }

  // Papan nama ruang
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 1024;
  labelCanvas.height = 180;

  const ctx = labelCanvas.getContext("2d");
  ctx.fillStyle = "#2b1715";
  ctx.fillRect(0, 0, 1024, 180);
  ctx.fillStyle = "#f6b3bd";
  ctx.font = "bold 64px Arial";
  ctx.fillText(title, 38, 112);

  const texture = new THREE.CanvasTexture(labelCanvas);

  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 1.4),
    new THREE.MeshBasicMaterial({ map: texture }),
  );

  board.position.set(0, 3.8, -11.48);
  scene.add(board);

  // ==================================
  // KONTROL KARAKTER DAN MOUSE
  // ==================================

  const keys = {};
  let yaw = 0;
  let pitch = 0;
  let locked = false;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  const clock = new THREE.Clock();

  const canvasEl = renderer.domElement;
  canvasEl.tabIndex = 0;
  canvasEl.style.outline = "none";
  canvasEl.style.cursor = "grab";
  canvasEl.style.touchAction = "none";

  // Mengaktifkan pointer lock
  function activateMouse() {
    canvasEl.focus();

    if (document.pointerLockElement !== canvasEl) {
      try {
        const result = canvasEl.requestPointerLock?.();

        if (result && typeof result.catch === "function") {
          result.catch(() => {
            console.log("Pointer lock tidak tersedia. Gunakan drag mouse.");
          });
        }
      } catch (error) {
        console.log("Pointer lock tidak berhasil:", error);
      }
    }
  }

  canvasEl.addEventListener("click", activateMouse);

  // Status pointer lock
  function onLock() {
    locked = document.pointerLockElement === canvasEl;
    canvasEl.style.cursor = locked ? "none" : "grab";
  }

  document.addEventListener("pointerlockchange", onLock);

  // Kontrol mouse dengan drag sebagai alternatif
  function onPointerDown(e) {
    if (locked) return;

    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;

    canvasEl.style.cursor = "grabbing";
  }

  function onPointerMove(e) {
    if (locked) {
      yaw -= e.movementX * 0.0022;
      pitch -= e.movementY * 0.0022;
    } else if (dragging) {
      yaw -= (e.clientX - lastX) * 0.004;
      pitch -= (e.clientY - lastY) * 0.004;

      lastX = e.clientX;
      lastY = e.clientY;
    }

    pitch = THREE.MathUtils.clamp(pitch, -1.15, 1.15);
  }

  function onPointerUp() {
    dragging = false;

    if (!locked) {
      canvasEl.style.cursor = "grab";
    }
  }

  canvasEl.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);

  // ==================================
  // INTERAKSI OBJEK DENGAN TOMBOL E
  // ==================================

  function interact() {
    let nearest = null;
    let nearestDistance = 5.5;

    for (const obj of hotspots) {
      const distance = camera.position.distanceTo(obj.position);

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = obj;
      }
    }

    if (nearest) {
      const objectName = nearest.userData.hotspot;

      onEvent?.({
        type: "object_interaction",
        object: objectName,
        at: Date.now(),
      });

      window.dispatchEvent(
        new CustomEvent("workplay3d:interact", {
          detail: { object: objectName },
        }),
      );

      console.log("Objek berhasil ditemukan:", objectName);
    } else {
      onEvent?.({
        type: "explore_room",
        at: Date.now(),
      });

      console.log(
        "Belum ada objek dalam jangkauan. Dekati objek terlebih dahulu.",
      );
    }
  }

  // Keyboard
  function onKeyDown(e) {
    const movementKeys = [
      "KeyW",
      "KeyA",
      "KeyS",
      "KeyD",
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
    ];

    if (movementKeys.includes(e.code)) {
      e.preventDefault();
      keys[e.code] = true;
    }

    if (e.code === "KeyE" && !e.repeat) {
      e.preventDefault();
      interact();
    }
  }

  function onKeyUp(e) {
    keys[e.code] = false;
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  // ==================================
  // UKURAN LAYAR
  // ==================================

  function resize() {
    const width = mount.clientWidth;
    const height = mount.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
  }

  window.addEventListener("resize", resize);

  // ==================================
  // ANIMASI DAN PERGERAKAN
  // ==================================

  let raf = 0;

  function animate() {
    raf = requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.05);

    camera.rotation.order = "YXZ";
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;

    const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      yaw,
    );

    const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      yaw,
    );

    const move = new THREE.Vector3();

    if (keys.KeyW || keys.ArrowUp) move.add(forward);
    if (keys.KeyS || keys.ArrowDown) move.sub(forward);
    if (keys.KeyD || keys.ArrowRight) move.add(right);
    if (keys.KeyA || keys.ArrowLeft) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(4.4 * dt);
      camera.position.add(move);
    }

    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -10.8, 10.8);

    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -10.8, 10.8);

    camera.position.y = 1.65;

    renderer.render(scene, camera);
  }

  animate();

  // Membersihkan event saat simulator ditutup
  return {
    dispose() {
      cancelAnimationFrame(raf);

      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", resize);

      document.removeEventListener("pointerlockchange", onLock);

      canvasEl.removeEventListener("click", activateMouse);
      canvasEl.removeEventListener("pointerdown", onPointerDown);

      if (document.pointerLockElement === canvasEl) {
        document.exitPointerLock();
      }

      renderer.dispose();
      mount.innerHTML = "";
    },
  };
}
