/* 通过 GitHub Git Data API 推送，绕开被阻断的 git over https 端口 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const TOKEN = process.env.GH_TOKEN;
const OWNER = "fecant";
const REPO = "college-comic";
const BRANCH = "main";
const MESSAGE = process.env.GH_MSG || "update";

if (!TOKEN) { console.error("缺少 GH_TOKEN"); process.exit(1); }

const H = {
  Authorization: "Bearer " + TOKEN,
  Accept: "application/vnd.github+json",
  "User-Agent": "workbuddy",
  "Content-Type": "application/json",
};

const api = (p, opt) =>
  fetch("https://api.github.com" + p, Object.assign({ headers: H }, opt || {}))
    .then(async (r) => {
      const txt = await r.text();
      let body;
      try { body = txt ? JSON.parse(txt) : {}; } catch (e) { body = { raw: txt }; }
      if (!r.ok) throw new Error(p + " -> " + r.status + " " + JSON.stringify(body).slice(0, 300));
      return body;
    });

const files = execFileSync("git", ["ls-files"], { encoding: "utf8" })
  .split(/\r?\n/)
  .filter(Boolean);

(async () => {
  console.log("文件数 " + files.length);

  const tree = files.map((f) => ({
    path: f.replace(/\\/g, "/"),
    mode: "100644",
    type: "blob",
    content: fs.readFileSync(f, "utf8"),
  }));

  const makeTree = () =>
    api(`/repos/${OWNER}/${REPO}/git/trees`, {
      method: "POST",
      body: JSON.stringify({ tree }),
    });

  let madeTree;
  try {
    madeTree = await makeTree();
  } catch (e) {
    if (!/empty/i.test(e.message)) throw e;
    /* 空仓库建不了 tree，先用 contents API 落第一个文件把仓库初始化 */
    console.log("空仓库，先初始化…");
    await api(`/repos/${OWNER}/${REPO}/contents/README.md`, {
      method: "PUT",
      body: JSON.stringify({
        message: "初始化仓库",
        content: Buffer.from("# college-comic\n", "utf8").toString("base64"),
        branch: BRANCH,
      }),
    });
    madeTree = await makeTree();
  }
  console.log("tree " + madeTree.sha);

  /* 已存在的分支作为 parent */
  let parents = [];
  try {
    const ref = await api(`/repos/${OWNER}/${REPO}/git/ref/heads/${BRANCH}`);
    parents = [ref.object.sha];
    console.log("parent " + ref.object.sha.slice(0, 7));
  } catch (e) {
    console.log("分支尚不存在，首次提交");
  }

  const commit = await api(`/repos/${OWNER}/${REPO}/git/commits`, {
    method: "POST",
    body: JSON.stringify({ message: MESSAGE, tree: madeTree.sha, parents }),
  });
  console.log("commit " + commit.sha.slice(0, 7));

  if (parents.length) {
    await api(`/repos/${OWNER}/${REPO}/git/refs/heads/${BRANCH}`, {
      method: "PATCH",
      body: JSON.stringify({ sha: commit.sha, force: false }),
    });
  } else {
    await api(`/repos/${OWNER}/${REPO}/git/refs`, {
      method: "POST",
      body: JSON.stringify({ ref: "refs/heads/" + BRANCH, sha: commit.sha }),
    });
  }
  console.log("已推送 → https://github.com/" + OWNER + "/" + REPO);
})().catch((e) => { console.error("失败：" + e.message); process.exit(1); });
