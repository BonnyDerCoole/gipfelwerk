// Funpark XL – example mod using the GIPFELWERK mod API.
// The function receives `api` (see mods/README.md for the full reference).
export default function funparkMod(api) {
  const { THREE } = api;
  const fxGroup = new THREE.Group();
  fxGroup.name = 'mod:funpark-xl';
  api.scene.add(fxGroup);

  let placedCount = 0;
  let sparkleOn = true;
  let glitter = null;
  const confetti = [];
  const palette = ['#e94f37', '#ffd23f', '#2a84c9', '#2e855a', '#ff7a45', '#ffffff'];

  function focusPoint() {
    const g = api.game;
    if (g.playMode === 'ride' && g.ride) return g.ride.pos;
    if (g.player) return g.player;
    return null;
  }

  function ensureGlitter() {
    if (glitter) return;
    const count = 130;
    const positions = new Float32Array(count * 3);
    const seeds = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = Math.random() * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 24;
      seeds.push({ speed: 0.5 + Math.random() * 0.9, phase: Math.random() * 6.28 });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#ffe9a6', size: 0.32, transparent: true, opacity: 0.9,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
    });
    glitter = new THREE.Points(geo, mat);
    glitter.frustumCulled = false;
    glitter.userData = { seeds, count, positions };
    fxGroup.add(glitter);
  }

  function spawnConfetti() {
    const p = focusPoint();
    if (!p) return;
    const origin = { x: p.x, y: p.y + 2.0, z: p.z };
    for (let i = 0; i < 64; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: palette[i % palette.length] });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.05), mat);
      mesh.position.set(origin.x, origin.y, origin.z);
      fxGroup.add(mesh);
      const ang = Math.random() * Math.PI * 2;
      const kick = 1.6 + Math.random() * 3.4;
      confetti.push({
        mesh,
        vx: Math.cos(ang) * kick,
        vy: 3.2 + Math.random() * 3.8,
        vz: Math.sin(ang) * kick,
        rx: (Math.random() - 0.5) * 10,
        rz: (Math.random() - 0.5) * 10,
        life: 0
      });
    }
    while (confetti.length > 160) removeConfetti(confetti.shift());
    api.notify('Konfetti für den Funpark! 🎉', 'success');
  }

  function removeConfetti(c) {
    if (!c) return;
    fxGroup.remove(c.mesh);
    c.mesh.geometry.dispose();
    c.mesh.material.dispose();
  }

  api.on('start', (info) => {
    if (info.phase === 'play') {
      api.notify('Funpark XL ist aktiv: Riesenreifen, Zuckerstange & Schneemann findest du im Baumodus.', 'success');
    }
  });

  api.on('place', (info) => {
    placedCount++;
    if (placedCount % 5 === 0) api.notify(`Funpark XL: ${placedCount} Objekte gesetzt – der Berg wird bunt!`);
  });

  api.on('rideFinish', (info) => {
    if (info.newBest) spawnConfetti();
  });

  api.addToggle({
    id: 'glitzer',
    label: 'Glitzerstaub',
    value: true,
    onChange: (on) => {
      sparkleOn = !!on;
      if (glitter) glitter.visible = sparkleOn;
    }
  });

  api.addButton({
    id: 'konfetti',
    icon: '🎉',
    label: 'Konfetti',
    onClick: () => spawnConfetti()
  });

  api.onFrame((dt, time) => {
    ensureGlitter();
    const p = focusPoint();
    const active = sparkleOn && api.game.state === 'playing' && p;
    glitter.visible = !!active;
    if (active) {
      const { seeds, count, positions } = glitter.userData;
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        positions[i3 + 1] -= seeds[i].speed * dt;
        positions[i3] += Math.sin(time * 1.3 + seeds[i].phase) * 0.25 * dt;
        // Wrap the small sparkle cloud around the player.
        if (positions[i3 + 1] < -1.5) positions[i3 + 1] += 11;
        let dx = positions[i3] - p.x, dz = positions[i3 + 2] - p.z;
        if (dx > 12) positions[i3] -= 24; else if (dx < -12) positions[i3] += 24;
        if (dz > 12) positions[i3 + 2] -= 24; else if (dz < -12) positions[i3 + 2] += 24;
      }
      glitter.geometry.attributes.position.needsUpdate = true;
    }
    // Animate confetti pieces.
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.life += dt;
      c.vy -= 8.5 * dt;
      c.vx *= (1 - 1.4 * dt);
      c.vz *= (1 - 1.4 * dt);
      c.mesh.position.x += c.vx * dt;
      c.mesh.position.y += c.vy * dt;
      c.mesh.position.z += c.vz * dt;
      c.mesh.rotation.x += c.rx * dt;
      c.mesh.rotation.z += c.rz * dt;
      if (c.life > 2.4) {
        removeConfetti(c);
        confetti.splice(i, 1);
      }
    }
  });

  api.onDispose(() => {
    for (const c of confetti) removeConfetti(c);
    confetti.length = 0;
    if (glitter) {
      glitter.geometry.dispose();
      glitter.material.dispose();
    }
    api.scene.remove(fxGroup);
  });
}
