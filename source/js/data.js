/* ============================================================
   data.js —— 页 / 分格 / 台词
   ------------------------------------------------------------
   一页 2–5 个画面，坐标用百分比（左上角原点，0–100）。
   每个分格里的 lines 按顺序逐句出现：点一下换一句，
   本格说完再进下一格，本页说完再翻页。

   page
     id / title / mood
     panels[]

   panel
     x y w h   百分比坐标，允许越界做破格
     shape     slant slant-r cut cut-r notch tilt
     mood      覆盖本页基调
     z         层级，插格压在别的格上用 8
     art       图片路径；null 显示占位框
     slot      占位说明：画什么 ／ 字往哪让
     ts        字号倍率，小格里调小（如 0.85）
     cells     把一格切成竖条做蒙太奇，值为每条的说明文字
     scrim     true 时给画面加暗角托底
     fit       "cover" 时裁切填满，默认 contain 保构图
     lines[]

   line
     t    caption 旁白 | bubble 对白 | inner 独白 | tag 标注 | sfx 大字
     text 文字
     at   tl tr bl br bc mc
     who  说话人
     hold true = 下一句出现时本句保留
   ============================================================ */

(function () {
  "use strict";

  const COMIC = {
    meta: { title: "大学生的正确打开方式", subtitle: "动态漫画 · 试作 8 页" },

    pages: [

      /* ===================== 第 1 页 ===================== */
      {
        id: "p1", title: "人生最重要的事情", mood: "paper",
        panels: [
          {
            x: 0, y: 0, w: 100, h: 34, shape: "notch",
            art: null,
            slot: "校园全景：春日午后，学生穿过林荫道\n天空留白，旁白压左下",
            lines: [
              { t: "caption", text: "人生最重要的事情，莫过于在正确的时间做正确的事情。", at: "bl" },
            ],
          },
          {
            x: 0, y: 34, w: 100, h: 22,
            cells: ["图书馆\n认真读书的学生", "操场\n并肩散步的男女", "社团活动\n热闹的人群", "深夜宿舍\n讨论理想的年轻人"],
            art: null,
            slot: "四连小格：春 / 夏 / 秋 / 冬",
            ts: 0.94,
            lines: [
              { t: "caption", text: "譬如，在春天恋爱，在夏天分别，在秋天怀念，在冬天痛定思痛。", at: "bc" },
            ],
          },
          {
            x: 0, y: 56, w: 42, h: 44,
            art: null,
            slot: "主角站在校门口，背着行李，眼神坚定\n人物居中偏右，左下给旁白",
            lines: [
              { t: "tag", text: "主角", at: "tl" },
              { t: "caption", text: "我没有要求自己成为伟大的人物。\n我只是想过一种正常的大学生活。", at: "bl" },
            ],
          },
          {
            x: 42, y: 56, w: 58, h: 44, shape: "slant", mood: "dusk",
            art: null,
            slot: "幻想：夕阳下与黑发少女并坐交谈\n两侧留白给两句对白",
            lines: [
              { t: "tag", text: "设想", at: "tl" },
              { t: "bubble", who: "少女", text: "你以后想成为一个什么样的人？", at: "br" },
              { t: "bubble", who: "主角", text: "一个不后悔的人。", at: "bl" },
            ],
          },
          {
            x: 64, y: 74, w: 36, h: 26, z: 8, mood: "shock", scrim: true,
            art: null,
            slot: "现实：鞋带散了，手里提着薯片\n特写，下方留白",
            ts: 0.9,
            lines: [
              { t: "tag", text: "现实", at: "tl" },
              { t: "caption", text: "当然，这一切只是我的设想。", at: "bc" },
            ],
          },
        ],
      },

      /* ===================== 第 2 页 ===================== */
      {
        id: "p2", title: "全新的开始", mood: "paper",
        panels: [
          {
            x: 0, y: 0, w: 56, h: 44,
            art: null,
            slot: "主角拖着行李箱走进校园，背影\n上方天空留白",
            lines: [
              { t: "caption", text: "过去的失败并不能证明未来也会失败。", at: "bl" },
            ],
          },
          {
            x: 56, y: 0, w: 44, h: 44, shape: "slant-r",
            art: null,
            slot: "仰拍校门，主角抬头，逆光\n下方地面留白",
            lines: [
              { t: "caption", text: "从今天开始，我要做一个全新的人。", at: "bl" },
            ],
          },
          {
            x: 0, y: 44, w: 32, h: 56, ts: 0.92,
            art: null,
            slot: "脑内幻想：贴满整格的连环小画\n文字压在格中",
            lines: [
              { t: "inner", text: "早起。", at: "mc" },
              { t: "inner", text: "学习。", at: "mc" },
              { t: "inner", text: "参加社团。", at: "mc" },
              { t: "inner", text: "结交朋友。", at: "mc" },
              { t: "inner", text: "恋爱。", at: "mc" },
            ],
          },
          {
            x: 32, y: 44, w: 34, h: 56, mood: "shock", scrim: true, ts: 0.94,
            art: null,
            slot: "一只手拍上肩膀，画面边缘探出半张惨白的脸\n中央留空",
            lines: [
              { t: "sfx", text: "啪", at: "tl", rot: -8 },
              { t: "bubble", who: "恶友", text: "喂。", at: "br" },
              { t: "bubble", who: "主角", text: "……？", at: "bl" },
            ],
          },
          {
            x: 66, y: 44, w: 34, h: 56, ts: 0.94,
            art: null,
            slot: "恶友近距离观察主角，脸占半格\n另一侧留白",
            lines: [
              { t: "bubble", who: "恶友", text: "你在想，自己终于要开始一段崭新的人生了，对吧？", at: "tl" },
              { t: "bubble", who: "主角", text: "你怎么知道？", at: "br" },
              { t: "bubble", who: "恶友", text: "你脸上就露出了那种表情。", at: "bl" },
            ],
          },
        ],
      },

      /* ===================== 第 3 页 ===================== */
      {
        id: "p3", title: "妖怪", mood: "night",
        panels: [
          {
            x: 0, y: 0, w: 60, h: 56, shape: "cut-r", scrim: true,
            art: null,
            slot: "恶友脸部特写：黑眼圈、诡异笑容、高反差\n四句对白在这张脸上来回",
            lines: [
              { t: "tag", text: "恶友", at: "tl" },
              { t: "bubble", who: "恶友", text: "刚从高中毕业，以为大学能够拯救自己一生的表情。", at: "bl" },
              { t: "bubble", who: "主角", text: "你这家伙……", at: "br" },
              { t: "bubble", who: "恶友", text: "我说错了吗？", at: "bl" },
              { t: "bubble", who: "主角", text: "当然错了。", at: "br" },
            ],
          },
          {
            x: 60, y: 0, w: 40, h: 56, shape: "tilt", ts: 0.92,
            art: null,
            slot: "主角转身离开，恶友跟在后面\n往左跟左，往右跟右，可用运动残影",
            lines: [{ t: "tag", text: "……", at: "bc" }],
          },
          {
            x: 0, y: 56, w: 56, h: 44, scrim: true,
            art: null,
            slot: "主角突然回头，恶友一脸无辜\n两人面对面，左右各留一块",
            lines: [
              { t: "bubble", who: "主角", text: "你干什么？", at: "br" },
              { t: "bubble", who: "恶友", text: "散步。", at: "bl" },
              { t: "bubble", who: "主角", text: "你不是来报到的吗？", at: "br" },
              { t: "bubble", who: "恶友", text: "我已经报到了。", at: "bl" },
              { t: "bubble", who: "主角", text: "什么时候？", at: "br" },
              { t: "bubble", who: "恶友", text: "刚才。", at: "bl" },
              { t: "bubble", who: "主角", text: "你刚才不是一直站在这里吗？", at: "br" },
              { t: "bubble", who: "恶友", text: "所以我报到了啊。", at: "bl" },
            ],
          },
          {
            x: 56, y: 56, w: 44, h: 44, mood: "shock", scrim: true,
            art: null,
            slot: "主角沉默地看着恶友，两人静止\n大面积留白",
            lines: [
              { t: "inner", text: "我看着他，得出了一个结论。", at: "bc" },
              { t: "inner", text: "这个人脑子有问题。", at: "bc" },
            ],
          },
        ],
      },

      /* ===================== 第 4 页 ===================== */
      {
        id: "p4", title: "宿舍", mood: "paper",
        panels: [
          {
            x: 0, y: 0, w: 100, h: 32,
            art: null,
            slot: "宿舍全景：行李箱、书桌、床铺\n主角在整理，下方留白",
            lines: [
              { t: "caption", text: "宿舍是大学生活中最重要的场所之一。只要从一开始建立正确的秩序，之后的生活自然也会井然有条。", at: "bl" },
            ],
          },
          {
            x: 0, y: 32, w: 28, h: 28, shape: "slant", ts: 0.94,
            art: null,
            slot: "笔记本特写，摊开的那一页\n标题可直接画在纸上",
            lines: [{ t: "tag", text: "大学四年规划", at: "tl" }],
          },
          {
            x: 28, y: 32, w: 72, h: 28, ts: 0.95,
            art: null,
            slot: "恶友从旁边凑过来，半个脑袋进画\n主角在左，恶友在右",
            lines: [
              { t: "bubble", who: "恶友", text: "你在写遗书吗？", at: "br" },
              { t: "bubble", who: "主角", text: "这是我的大学规划。", at: "bl" },
              { t: "bubble", who: "恶友", text: "写得真好。尤其是第四学年，已经考虑到自己怎么死了。", at: "br" },
              { t: "bubble", who: "主角", text: "你能不能不要随便评价别人的东西？", at: "bl" },
            ],
          },
          {
            x: 0, y: 60, w: 54, h: 40, scrim: true,
            art: null,
            slot: "恶友手指点在规划表上，俯身\n表格占下半格",
            lines: [
              { t: "bubble", who: "恶友", text: "你想要什么？", at: "bl" },
              { t: "bubble", who: "主角", text: "充实的大学生活。", at: "br" },
              { t: "bubble", who: "恶友", text: "那你现在有了吗？", at: "bl" },
              { t: "bubble", who: "主角", text: "什么？", at: "br" },
              { t: "bubble", who: "恶友", text: "朋友。", at: "bl" },
            ],
          },
          {
            x: 54, y: 60, w: 46, h: 40, ts: 0.95,
            art: null,
            slot: "两人对视，恶友露出得意的笑容\n眼神在格中，两侧给对白",
            lines: [
              { t: "bubble", who: "主角", text: "你觉得呢？", at: "br" },
              { t: "bubble", who: "恶友", text: "我觉得我们已经很熟了。", at: "bl" },
              { t: "bubble", who: "主角", text: "谁跟你熟啊！", at: "br" },
            ],
          },
        ],
      },

      /* ===================== 第 5 页 ===================== */
      {
        id: "p5", title: "不得了的事情", mood: "night",
        panels: [
          {
            x: 0, y: 0, w: 52, h: 48,
            art: null,
            slot: "夜晚宿舍：主角在书桌前制定学习计划\n台灯一盏，右下发暗",
            lines: [
              { t: "caption", text: "大学生活的第一天，应该从制定合理的计划开始。", at: "bl" },
            ],
          },
          {
            x: 52, y: 0, w: 48, h: 48, shape: "notch", scrim: true, ts: 0.95,
            art: null,
            slot: "恶友从上铺倒着探出脑袋\n上铺在上，下方给对白",
            lines: [
              { t: "bubble", who: "恶友", text: "喂。", at: "bl" },
              { t: "bubble", who: "主角", text: "干什么？", at: "br" },
              { t: "bubble", who: "恶友", text: "我发现了一件不得了的事情。", at: "bl" },
              { t: "bubble", who: "主角", text: "什么？", at: "br" },
              { t: "bubble", who: "恶友", text: "学校里有个社团。", at: "bl" },
              { t: "bubble", who: "主角", text: "这有什么不得了的？", at: "br" },
              { t: "bubble", who: "恶友", text: "他们社长是个骗子。", at: "bl" },
            ],
          },
          {
            x: 0, y: 48, w: 52, h: 52, scrim: true,
            art: null,
            slot: "主角皱眉，转过半个身子\n面部在左，右侧留白",
            lines: [
              { t: "bubble", who: "主角", text: "你怎么知道？", at: "br" },
              { t: "bubble", who: "恶友", text: "我不知道。", at: "bl" },
              { t: "bubble", who: "主角", text: "那你说什么？", at: "br" },
              { t: "bubble", who: "恶友", text: "所以才不得了啊。", at: "bl" },
            ],
          },
          {
            x: 52, y: 48, w: 48, h: 52, mood: "shock", scrim: true, ts: 0.95,
            art: null,
            slot: "恶友笑容扩大，背景整个变黑\n只剩一张脸，四角留黑",
            lines: [
              { t: "sfx", text: "唰", at: "tl", rot: -10 },
              { t: "bubble", who: "恶友", text: "走吧。", at: "br" },
              { t: "bubble", who: "主角", text: "不去。", at: "bl" },
              { t: "bubble", who: "恶友", text: "你真的不想知道？", at: "br" },
              { t: "bubble", who: "主角", text: "不想。", at: "bl" },
              { t: "bubble", who: "恶友", text: "那好吧。", at: "br" },
            ],
          },
        ],
      },

      /* ===================== 第 6 页 ===================== */
      {
        id: "p6", title: "不合时宜的好奇心", mood: "night",
        panels: [
          {
            x: 0, y: 0, w: 100, h: 30, scrim: true,
            art: null,
            slot: "宿舍恢复安静，主角背影对着屏幕\n画面偏空，旁白压左下",
            lines: [
              { t: "caption", text: "当然，我不是对这种无聊的传闻感兴趣。", at: "bl" },
            ],
          },
          {
            x: 0, y: 30, w: 44, h: 32, ts: 0.95,
            art: null,
            slot: "主角的手停在键盘上，停顿\n手部特写，上方留白",
            lines: [
              { t: "caption", text: "我只是认为，作为一名即将开始大学生活的新生，有必要对学校的各个社团进行一定程度的了解。", at: "tl" },
            ],
          },
          {
            x: 44, y: 30, w: 56, h: 32, mood: "dusk", scrim: true,
            art: null,
            slot: "脑内出现一本厚档案，封面写着标题\n档案居中",
            lines: [
              { t: "tag", text: "校园社团调查报告", at: "tl" },
              { t: "inner", text: "这属于信息收集。", at: "bc" },
            ],
          },
          {
            x: 0, y: 62, w: 62, h: 38, scrim: true,
            art: null,
            slot: "主角站起来抓外套，恶友从上铺探头\n一上一下，对角构图",
            lines: [
              { t: "bubble", who: "主角", text: "走吧。", at: "br" },
              { t: "bubble", who: "恶友", text: "去哪？", at: "bl" },
              { t: "bubble", who: "主角", text: "你不是说有事吗？", at: "br" },
              { t: "bubble", who: "恶友", text: "哦。", at: "bl" },
            ],
          },
          {
            x: 62, y: 62, w: 38, h: 38, ts: 0.94,
            art: null,
            slot: "恶友穿上外套，露出极其愉快的笑容\n笑容是重心，文字放远",
            lines: [
              { t: "bubble", who: "恶友", text: "我还以为你睡着了。", at: "bl" },
            ],
          },
        ],
      },

      /* ===================== 第 7 页 ===================== */
      {
        id: "p7", title: "命运的恶作剧", mood: "night",
        panels: [
          {
            x: 0, y: 0, w: 100, h: 36, scrim: true,
            art: null,
            slot: "夜晚校园道路，路灯把两人影子拉长\n并排走在中景，上下留白",
            lines: [
              { t: "bubble", who: "主角", text: "你最好别骗我。", at: "br" },
              { t: "bubble", who: "恶友", text: "我什么时候骗过你？", at: "bl" },
              { t: "bubble", who: "主角", text: "你刚才就骗了。", at: "br" },
              { t: "bubble", who: "恶友", text: "那是因为你太容易相信别人了。", at: "bl" },
              { t: "bubble", who: "主角", text: "……", at: "br" },
            ],
          },
          {
            x: 0, y: 36, w: 46, h: 36, shape: "cut", scrim: true, ts: 0.94,
            art: null,
            slot: "主角突然想起什么，侧脸特写\n恶友在前景虚化",
            lines: [
              { t: "bubble", who: "主角", text: "对了，你为什么要找我？", at: "br" },
              { t: "bubble", who: "恶友", text: "因为你看起来很闲。", at: "bl" },
              { t: "bubble", who: "主角", text: "我明明有很多事情要做！", at: "br" },
              { t: "bubble", who: "恶友", text: "比如？", at: "bl" },
              { t: "bubble", who: "主角", text: "学习、社交、参加社团……", at: "br" },
              { t: "bubble", who: "恶友", text: "你现在在做什么？", at: "bl" },
              { t: "bubble", who: "主角", text: "调查社团。", at: "br" },
              { t: "bubble", who: "恶友", text: "哦，那不就是在跟我玩吗？", at: "bl" },
            ],
          },
          {
            x: 46, y: 36, w: 54, h: 36, mood: "shock", scrim: true,
            art: null,
            slot: "主角愤怒表情，夸张变形，集中线\n脸占满格",
            lines: [
              { t: "sfx", text: "谁跟你玩了！", at: "mc", rot: -4 },
            ],
          },
          {
            x: 0, y: 72, w: 100, h: 28, scrim: true,
            art: null,
            slot: "恶友大笑着向前跑，运动模糊；主角在后面追\n纵深构图",
            lines: [
              { t: "bubble", who: "恶友", text: "快点！再晚就赶不上了！", at: "bl" },
              { t: "bubble", who: "主角", text: "你到底要带我去哪里啊！", at: "br" },
            ],
          },
        ],
      },

      /* ===================== 第 8 页 ===================== */
      {
        id: "p8", title: "第一天", mood: "night",
        panels: [
          {
            x: 0, y: 0, w: 100, h: 26,
            art: null,
            slot: "教学楼楼道，墙上贴满社团招新海报\n纵深透视，下方留白",
            lines: [{ t: "bubble", who: "恶友", text: "就是这里。", at: "bl" }],
          },
          {
            x: 0, y: 26, w: 24, h: 30, shape: "cut", ts: 0.9,
            art: null,
            slot: "海报特写：社长照片笑容灿烂\n海报占满格",
            lines: [],
          },
          {
            x: 0, y: 56, w: 24, h: 44, ts: 0.88,
            art: null,
            slot: "主角盯着海报的侧脸\n留白在下方",
            lines: [
              { t: "caption", text: "我并不知道，这张海报将会成为我大学生活中第一个重大事件的开端。", at: "bl" },
            ],
          },
          {
            x: 24, y: 26, w: 76, h: 34, scrim: true,
            art: null,
            slot: "恶友从旁边探出头，指着海报\n两人在画面两侧",
            lines: [
              { t: "bubble", who: "恶友", text: "怎么样？看起来是个很有意思的人吧？", at: "bl" },
              { t: "bubble", who: "主角", text: "我还没见过他。", at: "br" },
              { t: "bubble", who: "恶友", text: "那就去见见嘛。", at: "bl" },
            ],
          },
          {
            x: 24, y: 60, w: 76, h: 40, mood: "dusk", scrim: true,
            art: null,
            slot: "推开活动室的门，社长与学生交谈，气氛热闹\n暖光，人物在中景",
            lines: [
              { t: "bubble", who: "社长", text: "新同学？欢迎欢迎！", at: "br" },
              { t: "inner", text: "那时的我还不知道，自己即将遇到一个怎样的人。", at: "bl" },
              { t: "bubble", who: "恶友", text: "哎呀，看来今天不会无聊了。", at: "br" },
            ],
          },
        ],
      },

      /* ===================== 尾声 ===================== */
      {
        id: "end", title: "大学生活，正式开始。", mood: "shock",
        panels: [
          {
            x: 0, y: 0, w: 100, h: 100, bare: true,
            slot: "黑场 · 收尾",
            lines: [
              { t: "sfx", text: "大学生活", at: "mc", size: "clamp(32px, 6.4vw, 92px)", rot: -2 },
              { t: "sfx", text: "正式开始。", at: "mc", size: "clamp(32px, 6.4vw, 92px)", rot: -2 },
            ],
          },
        ],
      },

    ],
  };

  window.COMIC = COMIC;
})();
