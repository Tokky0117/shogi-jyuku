const { Resvg } = require("@resvg/resvg-js");
const fs = require("node:fs");
for (const width of [192, 512]) {
  const icon = new Resvg(fs.readFileSync("app/icon.svg"), {
    fitTo: { mode: "width", value: width },
  });
  fs.writeFileSync("dist/icon-" + width + ".png", icon.render().asPng());
}
