/* 把 source/ 里的页面 + 样式 + 脚本打包成根目录的单文件 index.html
   用法： node build.js

   source/index.html    可编辑的页面骨架（外链 css/js）
   source/css/*.css     设计 token 与样式
   source/js/data.js    剧本数据 —— 日常只改这个
   source/js/engine.js  演出引擎
   index.html           产物：样式脚本全内联，单文件即可打开与发送
*/

const fs = require("fs");
const path = require("path");

const root = __dirname;
const src = path.join(root, "source");
const read = (p) => fs.readFileSync(path.join(src, p), "utf8");

let html = read("index.html");
const css = read("css/style.css");
const data = read("js/data.js");
const engine = read("js/engine.js");

/* 注意：这里必须用函数做替换。
   若直接传字符串，内容里的 $$ / $& / $` 会被当成替换模式吃掉，
   引擎里的 `$$` 帮手就会变成 `$`，整段脚本语法错误。 */
const put = (haystack, needle, body) => {
  if (!haystack.includes(needle)) throw new Error("找不到占位标记：" + needle);
  return haystack.replace(needle, () => body);
};

html = put(html, '<link rel="stylesheet" href="css/style.css">', "<style>\n" + css + "\n</style>");
html = put(html, '<script src="js/data.js"></script>', "<script>\n" + data + "\n</script>");
html = put(html, '<script src="js/engine.js"></script>', "<script>\n" + engine + "\n</script>");

if (html.includes('href="css/') || html.includes('src="js/')) {
  throw new Error("还有外链资源没内联，检查 source/index.html");
}

/* 产物自检：抽出内联脚本做一次语法解析，避免再出现"能打开但白屏" */
const vm = require("vm");
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
blocks.forEach((code, i) => {
  try {
    new vm.Script(code, { filename: "inline-" + i + ".js" });
  } catch (err) {
    throw new Error("第 " + (i + 1) + " 段内联脚本语法错误：" + err.message);
  }
});

fs.writeFileSync(path.join(root, "index.html"), html);
console.log(
  "index.html 已生成，" + Math.round(html.length / 1024) + " KB" +
  "（单文件，内联脚本 " + blocks.length + " 段，语法自检通过）"
);
