const fs = require("fs");
const path = require("path");

const sha = process.env.VERCEL_GIT_COMMIT_SHA;

if (sha) {
  fs.writeFileSync(path.join(__dirname, "../public/sha.txt"), sha);
}
