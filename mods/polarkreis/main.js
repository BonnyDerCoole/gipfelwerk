// Polarkreis – example mod: new area data + JS toggle and shooting-star button.
export default function polarkreisMod(api) {
  const { THREE } = api;
  const fxGroup = new THREE.Group();
  fxGroup.name = 'mod:polarkreis';
  api.scene.add(fxGroup);

  let auroraBoost = 1;
  const stars = [];

  function applyBoost(v) {
    auroraBoost = v;
    api.world.sky.setAuroraBoost(v);
  }

  function spawnShootingStar() {
    const cam = api.world.camera;
    const forward = new THREE.Vector3();
    cam.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 0.01) forward.set(0, 0, -1);
    forward.normalize();
    const right = new THREE.Vector3(-forward.z, 0, forward.x);
    const start = cam.position.clone()
      .addScaledVector(forward, 95)
      .addScaledVector(right, -48)
      .add(new THREE.Vector3(0, 58, 0));
    const vel = right.clone().multiplyScalar(52).addScaledVector(forward, 16).add(new THREE.Vector3(0, -26, 0));

    const group = new THREE.Group();
    const headMat = new THREE.MeshBasicMaterial({ color: '#fff6c8', fog: false });
    const tailMat = new THREE.MeshBasicMaterial({ color: '#9be7ff', transparent: true, opacity: 0.85, fog: false });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.75, 8, 6), headMat);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.5, 14, 6), tailMat);
    tail.position.y = -7;
    const holder = new THREE.Group();
    holder.add(head);
    holder.add(tail);
    group.add(holder);
    group.position.copy(start);
    // Point the tail (-Y) against the direction of travel.
    const dir = vel.clone().normalize();
    holder.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().negate());
    fxGroup.add(group);
    stars.push({ group, vx: vel.x, vy: vel.y, vz: vel.z, life: 0, max: 1.5 });
    api.notify('Sternschnuppe über dem Polarkreis! 🌠', 'success');
  }

  api.addToggle({
    id: 'polarlicht',
    label: 'Polarlicht ×2',
    value: false,
    onChange: (on) => applyBoost(on ? 2.2 : 1)
  });

  api.addButton({
    id: 'stern',
    icon: '🌠',
    label: 'Sternschnuppe',
    onClick: () => spawnShootingStar()
  });

  api.on('start', (info) => {
    if (info.phase === 'play' && api.world.area?.id === 'polarkreis') {
      api.notify('Willkommen am Polarkreis – Iglu, Eiskristall und Gletscherblau sind verfügbar.', 'success');
    }
  });

  api.on('rideStart', () => {
    if (api.world.area?.id === 'polarkreis') api.notify('Viel Glück auf der Gletscherpiste!');
  });

  api.on('rideFinish', (info) => {
    if (api.world.area?.id === 'polarkreis' && info.newBest) {
      api.notify(`Neue Polarkreis-Bestzeit: ${info.time.toFixed(2)} s!`, 'success');
    }
  });

  api.onFrame((dt) => {
    // Area switches reset the sky uniforms; restore the chosen aurora strength.
    const u = api.world.sky.uniforms.uAuroraBoost;
    if (u && Math.abs(u.value - auroraBoost) > 0.001) api.world.sky.setAuroraBoost(auroraBoost);
    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i];
      s.life += dt;
      s.group.position.x += s.vx * dt;
      s.group.position.y += s.vy * dt;
      s.group.position.z += s.vz * dt;
      s.group.scale.setScalar(Math.max(0.1, 1 - s.life / s.max));
      if (s.life >= s.max) {
        fxGroup.remove(s.group);
        s.group.traverse((c) => {
          if (c.isMesh) {
            c.geometry.dispose();
            c.material.dispose();
          }
        });
        stars.splice(i, 1);
      }
    }
  });

  api.onDispose(() => {
    for (const s of stars) {
      s.group.traverse((c) => {
        if (c.isMesh) { c.geometry.dispose(); c.material.dispose(); }
      });
    }
    stars.length = 0;
    api.scene.remove(fxGroup);
  });
}
