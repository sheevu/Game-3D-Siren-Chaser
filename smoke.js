function test() {
  muted = true;
  let results = [];
  function check(label, pass) {
    if (!pass) throw Error(label);
    results.push(label);
  }
  menu("Garage");
  check("garage", mode === "garage");
  reset();
  start();
  action("KeyH");
  check("siren", cool === 5);
  menu("Paused");
  check("pause", mode === "menu");
  start();
  timer = 0.01;
  update(0.02);
  check("timeout", $("menu").innerText.includes("Time expired"));
  reset();
  start();
  hp = 1;
  x = -3.45;
  for (let n = 0; n < 600 && mode === "run"; n++) update(1 / 60);
  check("collision failure", hp <= 0);
  reset();
  start();
  let visited = new Set();
  for (let n = 0; n < 7200 && mode === "run"; n++) {
    visited.add(Math.floor(z / length));
    if (
      items.some(
        (i) =>
          !i.done &&
          i.kind === "traffic" &&
          Math.abs(i.obj.position.x - x) < 2 &&
          Math.abs(-i.obj.position.z - z) < 6,
      )
    )
      action("Space");
    update(1 / 60);
  }
  check("all districts", visited.size === 11);
  check("delivery", $("menu").innerText.includes("Patient saved"));
  check("score", points > 0);
  console.log("PASS", results.join(", "), hp, points, timer);
  reset();
  start();
  for (let n = 0; n < 7200 && mode === "run"; n++) update(1 / 60);
  check("idle failure", hp <= 0);
  console.log("Idle failure at", z);
  reset();
  start();
  z = 6 * length;
  sector = 6;
  keys.KeyW = true;
  keys.ShiftLeft = true;
  for (let n = 0; n < 900 && sector < 8; n++) {
    action("Space");
    update(1 / 60);
  }
  check("metro win", raceWon);
  reset();
  check("race reset", !raceWon && race === 0);
  window.completed = true;
}
