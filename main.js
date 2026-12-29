import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
const $ = (id) => document.getElementById(id),
  R = new T.WebGLRenderer({ antialias: true, alpha: true }),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(58, 1, 0.1, 210);
document.body.append(R.domElement);
let quality = 1,
  samples = 0,
  frameTime = 0;
function resize() {
  frame.drawn = null;
  camera.aspect = innerWidth / innerHeight;
  camera.fov = T.MathUtils.clamp(66 / camera.aspect, 58, 82);
  camera.updateProjectionMatrix();
  R.setPixelRatio(
    Math.min(
      devicePixelRatio,
      1.4,
      Math.sqrt(1550000 / (innerWidth * innerHeight)),
    ) * quality,
  );
  R.setSize(innerWidth, innerHeight);
}
onresize = resize;
resize();
const models = {},
  loader = new GLTFLoader();
async function init() {
  await Promise.all(
    Object.entries(assets).map(async ([name, data]) => {
      let g = (
        await loader.parseAsync(
          Uint8Array.from(atob(data), (c) => c.charCodeAt(0)).buffer,
          "",
        )
      ).scene;
      g.traverse((o) => {
        if (o.isMesh) {
          let m = o.material;
          o.material = new T.MeshLambertMaterial({
            map: m.map,
            color: m.color,
            vertexColors: m.vertexColors,
            side: m.side,
            transparent: m.transparent,
            alphaTest: m.alphaTest,
          });
        }
      });
      if (name === "Landmark_RumiDarwaza") {
        // Open the decorative inner screen to allow a full-width carriageway.
        g.updateMatrixWorld(true);
        g.traverse((o) => {
          if (!o.isMesh) return;
          let geo = o.geometry,
            idx =
              geo.index?.array ||
              Array.from(
                { length: geo.attributes.position.count },
                (_, i) => i,
              ),
            keep = [];
          const point = new T.Vector3();
          for (let i = 0; i < idx.length; i += 3) {
            let inside = true;
            for (let j = 0; j < 3; j++) {
              point
                .fromBufferAttribute(geo.attributes.position, idx[i + j])
                .applyMatrix4(o.matrixWorld);
              if (Math.abs(point.x) > 3.4 || point.y > 6.7) inside = false;
            }
            if (!inside) keep.push(idx[i], idx[i + 1], idx[i + 2]);
          }
          geo.setIndex(keep);
        });
      }
      let box = new T.Box3().setFromObject(g),
        c = box.getCenter(new T.Vector3());
      g.position.set(-c.x, -box.min.y, -c.z);
      let root = new T.Group();
      root.add(g);
      models[name] = root;
    }),
  );
  reset();
  if (typeof test === "function") test();
  else requestAnimationFrame(frame);
}
scene.fog = new T.Fog(0xffc697, 30, 148);
const sun = new T.DirectionalLight(0xffdfa9, 2.3);
sun.position.set(-40, 55, 30);
scene.add(new T.HemisphereLight(0xfff6ee, 0xe4b9ae, 1.8), sun);
const wave = new T.Mesh(
  new T.RingGeometry(0.94, 1, 48),
  new T.MeshBasicMaterial({
    color: 0x55ecff,
    transparent: true,
    side: T.DoubleSide,
  }),
);
wave.rotation.x = -Math.PI / 2;
scene.add(wave);
const world = new T.Group();
scene.add(world);
function add(o, x, z, y = 0, s = 1, a = 0, parent = world) {
  o.position.set(x, y, -z);
  o.scale.setScalar(s);
  o.rotation.y = a;
  parent.add(o);
  return o;
}
function model(k, ...p) {
  return add(models[k].clone(), ...p);
}
const cube = new T.BoxGeometry(),
  materials = {};
function block(color, x, z, w, h, d, y = 0, parent = world) {
  let mat = (materials[color] ??= new T.MeshLambertMaterial({ color }));
  let o = add(new T.Mesh(cube, mat), x, z, y + h / 2, 1, 0, parent);
  o.scale.set(w, h, d);
  return o;
}
const shadow = new T.MeshBasicMaterial({
  color: 0x21182a,
  transparent: true,
  opacity: 0.43,
});
function shade(o, w, d) {
  let m = add(new T.Mesh(cube, shadow), 0.23, 0, 0.025, 1, 0, o);
  m.scale.set(w, 0.01, d);
}
const zones = [
  "Hazratganj",
  "1090 Chauraha",
  "Gomti Nagar",
  "Janeshwar Park",
  "Ekana Stadium",
  "Shaheed Path",
  "Indira Nagar",
  "Aliganj Metro",
  "Alambagh",
  "Rumi Darwaza",
  "KGMU Trauma Centre",
];
const length = 180,
  end = zones.length * length,
  cars = [
    "Ambulance_Core",
    "Ambulance_City",
    "Ambulance_ICU",
    "Ambulance_Electric",
  ],
  drivers = [
    "Driver_RajuRapid_01",
    "Doctor_Simran_01",
    "Driver_ChachaTurbo_01",
  ];
let car = +localStorage.car108 || 0,
  driver = +localStorage.driver108 || 0;
let sector = 0,
  clean = 0,
  hit = false,
  race = 0,
  raceWon = false,
  trains = [];
let best = Number(localStorage.best108) || 0;
let jets = [],
  lamps = [],
  angle = 0,
  player,
  medic,
  mode = "loading",
  z,
  x,
  v,
  hp,
  nitro,
  timer,
  points,
  jump,
  cool,
  kick,
  msg,
  keys = {},
  items = [],
  sections = [],
  last = 0,
  elapsed = 0,
  muted = false,
  audio;
function build() {
  model("Road_Straight_01", 0, -15, -0.11).scale.z = 1.501;
  for (let j = 0; j < zones.length; j++) {
    let base = j * length;
    let section = new T.Group();
    world.add(section);
    sections.push(section);
    function put(k, ...args) {
      let m = model(k, ...args);
      section.add(m);
      return m;
    }
    let river = j === 2 || j === 5,
      metro = j === 6 || j === 7;
    for (let n = 0; n < 12; n++) {
      let p = base + n * 15;
      let tile = put("Road_Straight_01", 0, p, -0.11);
      tile.scale.z = 1.501;
      for (let side of [-1, 1]) {
        let angle = (-side * Math.PI) / 2;
        if (river && side === 1) {
          put("Riverfront_Railing", 7, p, 0, 1, angle).scale.x = 1.85;
          put("Building_GlassTower_02", 65, p, -2, 1 + (n % 3) * 0.45);
          continue;
        }
        let k =
          j === 0
            ? "Building_HazratganjArcade"
            : j === 3
              ? "Tree_Palm"
              : j === 10
                ? "KGMU_Building_01"
                : j === 4
                  ? "Stadium_01"
                  : metro || river
                    ? "Building_GlassTower_01"
                    : n % 2
                      ? "Building_Old_01"
                      : "Building_Old_02";
        if ((j !== 10 && j !== 4) || n % 2 === 0)
          put(
            k,
            side * (j === 4 ? 23 : j === 10 ? 19 : j === 0 ? 11 : 15),
            p,
            0,
            j === 0 ? 1.1 : j === 4 || j === 10 ? 1 : 1.5,
            angle,
          );
        let patch = add(
          new T.Mesh(cube, shadow),
          side * 6.7,
          p + 2,
          0.03,
          1,
          0.42,
          section,
        );
        patch.scale.set(5, 0.01, 2.2);
        put(
          n % 3 ? "Tree_Gulmohar" : "Tree_Green_01",
          side * 8.6,
          p + 3,
          0,
          1.15,
        );
        put(
          j === 0 || j === 9 ? "StreetLight_Heritage" : "StreetLight_01",
          side * 6.65,
          p - 2,
          0,
          1,
          angle,
        );
        put(
          n % 2 ? "Public_Woman_01" : "Public_Man_01",
          side * 7.3,
          p + 1,
          0.15,
          1,
          angle,
        );
        if (n % 3 === 0)
          put(
            side > 0 ? "Stall_Chai" : "Cart_Fruit",
            side * 8,
            p - 5,
            0.12,
            1,
            angle,
          );
      }
    }
    if (river) section.add(block(0x388fa7, 37, base + 90, 58, 0.1, 180, -0.6));
    if (metro) {
      for (let i = 0; i < 9; i++)
        put("Metro_Viaduct_01", -5.8, base + 10 + i * 20);
      if (j === 6)
        for (let i = 0; i < 4; i++)
          trains.push(
            model("Metro_Train_01", -5.8, base - i * 23, 10.65, 1, Math.PI),
          );
    }
    if (j === 0 || j === 9) {
      put("Landmark_RumiDarwaza", 0, base + 62, 0, 1.43).scale.x = 1.96;
      put("Landmark_ClockTower", -19, base + 68);
      put("Landmark_DomedPalace", 18, base + 74, 0, 1.8);
    }
    if (j === 1 || j === 3)
      put(
        j === 1 ? "Landmark_ElephantDome" : "Landmark_JaneshwarGate",
        16,
        base + 55,
        0,
        1.6,
      );
    put(
      j === 5
        ? "Sign_ShaheedPath"
        : metro
          ? "Sign_Metro"
          : river
            ? "Sign_GomtiRiver"
            : j === 0
              ? "Sign_Hazratganj"
              : "Govt_Billboard_01",
      -8,
      base + 23,
    );
    for (let n = 0; n < 8; n++) {
      let lane = (
          j % 2 ? [1, 0, -1, 1, 0, -1, 0, 1] : [-1, 1, 0, 0, 1, 0, 1, -1]
        )[n],
        p = base + 13 + n * 21;
      let kind = n === 5 ? "ramp" : n === 2 ? "heal" : "traffic";
      let name =
        kind === "ramp"
          ? "Ramp_Jump"
          : kind === "heal"
            ? "Medical_Kit"
            : [
                "Auto_GreenYellow",
                "Bike_Scooter_01",
                "Car_Sedan_01",
                "ERickshaw_01",
                "Car_Hatchback_01",
              ][(j + n) % 5];
      let obj = model(
        name,
        lane * 3.45,
        p,
        0,
        kind === "heal" ? 1.8 : 1,
        kind === "heal" ? 0 : Math.PI,
      );
      if (kind === "traffic") shade(obj, 1.5, 2);
      items.push({ obj, kind, p, lane });
    }
  }
  model("KGMU_Gate_01", 0, end, 0, 1.55);
  model("KGMU_Building_01", 0, end + 20, 0, 2);
  block(0x514d59, 0, end, 12, 0.1, 20, -0.12);
  for (let side of [-1, 1])
    block(0xc8a58b, side * 8, end / 2, 4, 0.16, end + 20);
  for (let i = 0; i < 22; i++)
    model(
      "Sky_Cloud_01",
      Math.sin(i * 23) * 60,
      i * 100 + 46,
      25 + (i % 4) * 4,
      4,
    );
}
function vehicle() {
  frame.drawn = null;
  if (player) scene.remove(player);
  player = model(cars[car], 0, 0, 0, 1, Math.PI, scene);
  shade(player, 2.35, 4.9);
  jets = [-1, 1].map((side) => {
    let m = block(0x48beff, 0.76 * side, -3.2, 0.21, 0.13, 2.1, 0.38, player);
    m.material.emissive.set(0x168aff);
    return m;
  });
  lamps = [-1, 1].map((side) => {
    let lamp = block(
      side < 0 ? 0x317cff : 0xff2034,
      0.54 * side,
      0,
      0.38,
      0.13,
      0.23,
      2.48,
      player,
    );
    lamp.material.emissive.copy(lamp.material.color);
    return lamp;
  });
  medic = model("Paramedic_01", -1.35, 0, 0.55, 1, -1.57, player);
}
function reset() {
  if (!sections.length) build();
  keys = {};
  sector = clean = race = 0;
  hit = raceWon = false;
  vehicle();
  mode = "ready";
  v = z = x = points = jump = cool = kick = elapsed = msg = 0;
  hp = nitro = 100;
  timer = 115;
  for (let i of items) {
    i.clear = i.done = false;
    i.obj.position.x = i.lane * 3.45;
    i.obj.position.z = -i.p;
  }
  $("notice").textContent = "";
  $("actions").hidden = false;
  $("shade").hidden = true;
}
function say(s) {
  $("notice").textContent = s;
  msg = 1.3;
}
function sound(f, d = 0.2) {
  if (muted || !audio) return;
  let o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = f;
  o.frequency.linearRampToValueAtTime(f * 1.6, audio.currentTime + d);
  g.gain.value = 0.07;
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + d);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + d);
}
function start() {
  if (!muted) {
    audio ??= new AudioContext();
    audio.resume();
  }
  last = performance.now();
  mode = "run";
  $("actions").hidden = $("shade").hidden = true;
}
function action(k) {
  if (mode !== "run") return;
  if (k === "KeyH" && cool <= 0) {
    cool = 5;
    sound(620, 0.85);
    say("SIREN WAVE!");
    for (let i of items)
      if (i.kind === "traffic" && Math.abs(-i.obj.position.z - z) < 40)
        i.clear = true;
  }
  if (k === "Space" && kick <= 0) {
    kick = 0.75;
    sound(160);
  }
}
function update(dt) {
  elapsed += dt;
  timer -= dt;
  cool -= dt;
  kick -= dt;
  msg -= dt;
  if (msg <= 0) $("notice").textContent = "";
  let boost = keys.ShiftLeft && nitro > 0;
  nitro = Math.max(
    0,
    Math.min(
      100,
      nitro + dt * (boost ? -27 : keys.ShiftLeft ? 0 : car === 3 ? 9 : 5),
    ),
  );
  let target = keys.KeyS ? 6 : boost ? 43 : keys.KeyW ? 33 : 24;
  v += (target - v) * Math.min(1, dt * (driver === 2 ? 3 : 2));
  let steer = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  x = T.MathUtils.clamp(x + dt * steer * (car === 1 ? 10 : 8), -4.65, 4.65);
  player.rotation.y = Math.PI - steer * 0.11;
  player.rotation.z = steer * 0.045;
  if (sector === 6 || sector === 7) race += dt;
  z += v * dt;
  jump = Math.max(0, jump - dt);
  for (let i of items) {
    if (i.done || i.p > z + 145) continue;
    let o = i.obj;
    if (i.kind === "traffic") o.position.z -= dt * 7;
    if (i.clear)
      o.position.x += ((i.lane < 0 ? -5 : 5) - o.position.x) * dt * 6;
    let gap = -o.position.z - z,
      dx = Math.abs(o.position.x - x);
    if (gap < -5) {
      i.done = true;
      continue;
    }
    if (i.kind === "heal") {
      o.rotation.y += dt * 3;
      o.position.y = 0.6 + 0.2 * Math.sin(elapsed * 4);
    }
    if (
      gap < 3.6 &&
      gap > -2 &&
      dx < (kick > 0.32 && i.kind === "traffic" ? 3.3 : 1.85)
    ) {
      i.done = true;
      if (i.kind === "ramp") {
        jump = 1;
        points += 300;
        say("+300 STUNT JUMP!");
        sound(390);
      } else if (i.kind === "heal") {
        hp = Math.min(100, hp + (driver === 1 ? 30 : 18));
        points += 150;
        say("+150 FIRST AID");
        sound(800);
      } else if (kick > 0.32) {
        points += driver === 0 ? 150 : 100;
        say("KICK!  +" + (driver === 0 ? 150 : 100));
        sound(290);
      } else if (!jump) {
        hit = true;
        hp -= car === 2 ? 10 : 16;
        v *= 0.5;
        say("IMPACT!");
        sound(80);
      }
    }
  }
  if (z >= (sector + 1) * length && hp > 0 && timer > 0) {
    sector++;
    if (!hit) {
      clean++;
      points += 200;
      say("CLEAN RUN  +200");
    }
    hit = false;
    if (sector === 6) say("BEAT THE METRO!");
    if (sector === 8) {
      raceWon = race < 12;
      if (raceWon) points += 750;
      say(raceWon ? "METRO WIN  +750" : "METRO FINISHED");
    }
    if (sector === 11 && points > best) {
      best = points;
      localStorage.best108 = best;
    }
  }
  if (timer <= 0 || hp <= 0 || z >= end)
    menu(
      timer <= 0
        ? "Time expired"
        : hp <= 0
          ? "Patient unstable"
          : "Patient saved!",
    );
}
function menu(title) {
  frame.drawn = null;
  if (title === "Garage") {
    z = x = jump = kick = angle = 0;
    vehicle();
  }
  mode = title === "Garage" ? "garage" : "menu";
  keys = {};
  $("shade").hidden = false;
  $("menu").innerHTML =
    "<small>LUCKNOW 108 &nbsp; / &nbsp; " +
    points +
    " PTS</small><h2>" +
    title +
    "</h2>";
  if (
    title === "Patient saved!" ||
    title === "Patient unstable" ||
    title === "Time expired"
  ) {
    $("menu").innerHTML +=
      "<p>" +
      clean +
      " clean sections · " +
      Math.min(Math.round(z), end) +
      " m<br>Metro " +
      (sector < 8
        ? "incomplete"
        : race.toFixed(2) + " s" + (raceWon ? " · Won" : "")) +
      " · Best " +
      best +
      "</p>";
  }
  function button(label, cb) {
    let b = document.createElement("button");
    b.textContent = label;
    b.onclick = cb;
    $("menu").append(b);
  }
  if (title === "Garage") {
    button("↻ Rotate", () => {
      angle += 0.7;
      frame.drawn = null;
    });
    button("‹ Vehicle", () => {
      car = (car + 1) % 4;
      localStorage.car108 = car;
      vehicle();
      menu(title);
    });
    button(
      cars[car].split("_")[1] +
        " · " +
        ["Standard", "Agility", "Armour", "Recharge"][car],
      () => $("menu").querySelectorAll("button")[1].click(),
    );
    button(
      [
        "Raju Rapid · Kick bonus",
        "Dr Simran · Healing",
        "Chacha Turbo · Acceleration",
      ][driver] + " ›",
      () => {
        driver = (driver + 1) % 3;
        localStorage.driver108 = driver;
        menu(title);
      },
    );
    button("Select", reset);
  } else {
    if (title === "Paused") button("Resume", start);
    button("Restart", () => {
      reset();
      start();
    });
    button("Garage", () => menu("Garage"));
    button(muted ? "Sound off" : "Sound on", () => {
      muted = !muted;
      menu(title);
    });
    button("Home", reset);
  }
}
$("garage").onclick = () => menu("Garage");
$("start").onclick = start;
$("pause").onclick = () => {
  if (mode === "run") menu("Paused");
  else if (mode === "menu" && $("menu").textContent.includes("Paused")) start();
};
const map = {
  ArrowLeft: "KeyA",
  ArrowRight: "KeyD",
  ArrowUp: "KeyW",
  ArrowDown: "KeyS",
  ShiftRight: "ShiftLeft",
};
onkeydown = (e) => {
  if (e.repeat) return;
  let k = map[e.code] || e.code;
  if (k === "Escape") $("pause").click();
  if (k === "Enter" && mode === "ready") start();
  keys[k] = true;
  action(k);
};
onkeyup = (e) => (keys[map[e.code] || e.code] = false);
onblur = () => {
  keys = {};
  if (mode === "run") menu("Paused");
};
for (let [k, t] of Object.entries({
  KeyA: "◀",
  KeyD: "▶",
  KeyS: "Brake",
  KeyW: "Gas",
  ShiftLeft: "Nitro",
  KeyH: "Siren",
  Space: "Kick",
})) {
  let b = document.createElement("button");
  b.textContent = t;
  $("touch").append(b);
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    keys[k] = true;
    action(k);
  };
  b.onlostpointercapture = () => (keys[k] = false);
}
function frame(now) {
  if (mode !== "run" && frame.drawn === mode) {
    requestAnimationFrame(frame);
    return;
  }
  frame.drawn = mode;
  let dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  if (mode === "run") {
    frameTime += dt;
    if (++samples === 45) {
      let next =
        frameTime > 1.65
          ? Math.max(0.6, quality - 0.15)
          : frameTime < 0.86
            ? Math.min(1, quality + 0.1)
            : quality;
      if (next !== quality) {
        quality = next;
        resize();
      }
      samples = frameTime = 0;
    }
    for (let left = dt; left > 0 && mode === "run"; left -= 1 / 60)
      update(Math.min(left, 1 / 60));
  }
  let j = Math.min(10, Math.floor(z / length));
  sections.forEach(
    (s, i) => (s.visible = i * length < z + 144 && (i + 1) * length > z - 15),
  );
  for (let s of sections)
    if (s.visible)
      for (let o of s.children) {
        let d = -o.position.z - z;
        o.visible = !!o.geometry || (d > -17 && d < 119);
      }
  for (let i of items)
    i.obj.visible = !i.done && i.p < z + 144 && -i.obj.position.z > z - 10;
  trains.forEach((train, i) => {
    let pos = 6 * length + race * 30 - i * 23;
    train.visible =
      sector >= 6 && sector < 8 && pos >= 6 * length && pos < 8 * length;
    train.position.z = -pos;
  });
  document.body.dataset.mode = mode;
  $("mission").textContent =
    sector === 6 || sector === 7
      ? "METRO  " +
        Math.max(0, 12 - race).toFixed(1) +
        "s  •  " +
        Math.max(0, Math.ceil(8 * length - z)) +
        " m"
      : Math.max(0, Math.ceil(end - z)) + " m  ·  " + clean + " CLEAN";
  medic.visible = kick > 0.32;
  player.position.set(x, Math.sin(jump * Math.PI) * 3, -z);
  wave.visible = cool > 4 && mode === "run";
  wave.position.set(x, 0.12, -z);
  wave.scale.setScalar(2 + 18 * (5 - cool));
  wave.material.opacity = Math.max(0, cool - 4);
  jets.forEach(
    (m) => (m.visible = !!keys.ShiftLeft && nitro > 0 && mode === "run"),
  );
  lamps.forEach(
    (lamp, i) =>
      (lamp.material.emissiveIntensity =
        Math.floor(elapsed * 8) % 2 === i ? 3 : 0.1),
  );
  let garage = mode === "garage";
  world.visible = !garage;
  $("hud").hidden = garage;
  $("shade").style.background = garage ? "transparent" : "#09132999";
  $("shade").style.alignItems = garage ? "end" : "center";
  let ready = mode === "ready",
    day = j > 0 && j < 9;
  document.body.style.background = garage
    ? "radial-gradient(ellipse at 50% 30%,#445574,#0a1220 70%)"
    : day
      ? "linear-gradient(#3185cd,#c4ebff 45%,#ffe6ba)"
      : "linear-gradient(#715995,#f59381 24%,#ffd487 45%,#f09a62)";
  scene.fog.color.set(day ? 0xb7daeb : 0xffc697);
  let narrow = Math.max(0, 1 - camera.aspect);
  camera.position.set(
    x * 0.82 + (ready ? 4 : 1.3) * (1 - narrow),
    5.1 + player.position.y * 0.42,
    -z + (ready ? 9 : 8) + narrow * 5,
  );
  camera.lookAt(x * 0.65, 1.55, -z - 7);
  camera.clearViewOffset();
  if (garage) {
    player.rotation.y = angle + 0.75;
    camera.position.set(0, 3.6, Math.max(8, 6 / camera.aspect));
    camera.lookAt(0, 1.2, 0);
    let rect = $("menu").getBoundingClientRect();
    if (innerHeight > 540)
      camera.setViewOffset(
        innerWidth,
        innerHeight,
        0,
        (innerHeight - rect.top) / 2,
        innerWidth,
        innerHeight,
      );
    else
      camera.setViewOffset(
        innerWidth,
        innerHeight,
        (innerWidth - rect.left) / 2,
        0,
        innerWidth,
        innerHeight,
      );
  }
  $("radar").innerHTML =
    items
      .filter(
        (i) => !i.done && -i.obj.position.z > z && -i.obj.position.z < 100,
      )
      .map(
        (i) =>
          '<span style="left:' +
          (50 + i.obj.position.x * 7) +
          "%;bottom:" +
          (-i.obj.position.z - z) +
          "%;background:" +
          (i.kind === "traffic"
            ? "#ff674b"
            : i.kind === "heal"
              ? "#55edb8"
              : "#ffd137") +
          '"></span>',
      )
      .join("") +
    '<span style="left:' +
    (50 + x * 7) +
    '%;bottom:3%;background:white"></span>';
  $("area").textContent = zones[j].toUpperCase();
  $("progress").style.width = Math.min(100, (z / end) * 100) + "%";
  $("hp").style.width = Math.max(0, hp) + "%";
  $("health").textContent = Math.max(0, hp) + "%";
  $("fuel").style.width = nitro + "%";
  $("mph").textContent = Math.round(v * 3.6);
  $("score").textContent =
    points +
    " PTS · " +
    (cool > 0 ? "SIREN " + Math.ceil(cool) + "s" : "SIREN READY");
  $("time").textContent = new Date(Math.max(0, timer) * 1000)
    .toISOString()
    .slice(14, 19);
  R.render(scene, camera);
  requestAnimationFrame(frame);
}
init().catch((e) => {
  $("notice").textContent = "Unable to load models";
  console.error(e);
});
