const fs = require("fs"),
  assets = {};
const src = fs.readFileSync("main.js", "utf8");
for (let f of fs.globSync("assets/models-light/glb/*/*.glb")) {
  let k = f
    .split("/")
    .pop()
    .replace(/^\w+?_/, "")
    .slice(0, -4);
  if (src.includes(k)) assets[k] = fs.readFileSync(f, "base64");
}
let js = require("esbuild").buildSync({
  stdin: {
    contents:
      src +
      (process.env.SMOKE ? "\n" + fs.readFileSync("smoke.js", "utf8") : ""),
    resolveDir: process.cwd(),
  },
  bundle: true,
  minify: true,
  write: false,
}).outputFiles[0].text;
fs.writeFileSync(
  process.env.SMOKE ? "smoke.html" : "index.html",
  fs
    .readFileSync("ui.html", "utf8")
    .replace(
      "<!--game-->",
      () =>
        "<script>const assets=" +
        JSON.stringify(assets) +
        ";" +
        js +
        "</script>",
    ),
);
console.log(Object.keys(assets).length);
