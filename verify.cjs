const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
const { createServer } = require("node:http"),
  fs = require("node:fs");
const server = createServer((req, res) => {
  res.setHeader("Content-Type", "text/html");
  res.end(
    fs.readFileSync(req.url === "/smoke.html" ? "smoke.html" : "index.html"),
  );
});
async function run() {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || "/usr/bin/chromium",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    let p = await browser.newPage({ viewport: { width: 360, height: 740 } });
    p.setDefaultTimeout(90000);
    let errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e);
    });
    p.on("console", (m) => {
      if (m.type() === "log") console.log(m.text());
    });
    await p.goto(url + "/smoke.html");
    await p.waitForFunction(() => window.completed, null, { timeout: 60000 });
    for (let [width, height] of [
      [320, 568],
      [360, 640],
      [390, 844],
      [430, 932],
      [568, 320],
      [667, 375],
      [844, 390],
      [768, 1024],
      [1024, 768],
      [1280, 720],
      [1440, 900],
      [1920, 1080],
      [2560, 1080],
      [3840, 2160],
    ]) {
      await p.setViewportSize({ width, height });
      let issues = await p.evaluate(() => {
        let fail = [];
        for (let mode of ["ready", "run"]) {
          document.body.dataset.mode = mode;
          document.querySelector("#actions").hidden = mode !== "ready";
          document.querySelector("#area").textContent = "KGMU TRAUMA CENTRE";
          document.querySelector("#time").textContent = "01:55";
          document.querySelector("#mission").textContent =
            "METRO 12.0s · 360 m";
          document.querySelector("#score").textContent =
            "10000 PTS · SIREN READY";
          document.querySelector("#mph").textContent = "155";
          document.querySelector("#health").textContent = "100%";
          let boxes = [];
          for (let el of document.querySelectorAll(
            "#hud>*,#touch button,#actions button",
          )) {
            let r = el.getBoundingClientRect();
            if (!r.width || el.id === "notice") continue;
            if (
              r.left < -0.1 ||
              r.right > innerWidth + 0.1 ||
              r.top < 0 ||
              r.bottom > innerHeight + 0.1 ||
              el.scrollWidth > el.clientWidth + 1
            )
              fail.push([mode, el.id || el.innerText, "overflow"]);
            for (let [other, b] of boxes)
              if (
                !other.contains(el) &&
                r.left < b.right &&
                r.top < b.bottom &&
                r.right > b.left &&
                r.bottom > b.top
              )
                fail.push([mode, el.id, other.id]);
            boxes.push([el, r]);
          }
        }
        return fail;
      });
      if (issues.length) errors.push([width, height, issues]);
    }
    console.log("14 viewport layout checks", JSON.stringify(errors));
    assert.deepEqual(errors, []);
    await p.setViewportSize({ width: 360, height: 740 });
    await p.goto(url);
    await p.waitForSelector("body[data-mode=ready]", { timeout: 60000 });
    await p.screenshot({ path: "/tmp/phone.png", timeout: 60000 });
    await p.click("#garage");
    await p.waitForSelector("body[data-mode=garage]");
    await p.getByText("‹ Vehicle").click();
    await p.getByText("Select", { exact: true }).click();
    await p.click("#start");
    await p.waitForSelector("body[data-mode=run]");
    await p.locator("#pause").dispatchEvent("click");
    await p.getByText("Resume", { exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log("Browser start, garage, vehicle switch and pause passed");
  } finally {
    await browser.close();
  }
}
run()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => server.close());
