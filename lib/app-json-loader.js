// Only for the app's build (next.config.js): in place of a data file stands what was loaded on the phone (lib/app-data.ts).
module.exports = function () {
  this.cacheable();
  return `module.exports = globalThis.__tierwohl[${JSON.stringify(require("path").basename(this.resourcePath))}];`;
};
