/* node film.cjs <out> <w> <h> <handles> <from> <to> <steps>   the film of several pieces as rows, each jumped to with the glide finished */
const { execFileSync } = require("child_process");
const [out, w, h, handles, a, z, n] = process.argv.slice(2);
const at = Array.from({ length: +n }, (_, i) => (+a + ((+z - +a) * i) / (+n - 1)).toFixed(3)).join(",");
console.log(execFileSync("node", ["see.cjs", out, w, h, handles, at], { env: process.env }).toString());
