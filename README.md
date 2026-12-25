# 岁时纪

你长这么大，还没听过一声春雷。

[云泽记岁录](https://simonxluo.github.io/suishiji/) · [试玩石梁渡](https://simonxluo.github.io/suishiji/bridge.html) · [下载离线版](https://github.com/simonxluo/suishiji/releases/latest)

![秋分，记岁人和韩铁衣在石梁渡交锋](docs/站点预览/石梁渡·交锋.jpg)

岁洲有二十四条岁龙。如今一年少了四个节气，你从云泽村出发，要在明年开春前找回四件遗物。

## 从哪里开始

- 想看故事，读[行记与交锋](docs/岁时纪·行记与交锋.md)和[人物小传](docs/岁时纪·人物小传.txt)。行记含结局。
- 想上桥交手，打开 [石梁渡](https://simonxluo.github.io/suishiji/bridge.html)。在[阿石的铺子](https://simonxluo.github.io/suishiji/#workshop)挑轴、线头和杖法。横版试玩有十二种配装、两种收场。肩后视角和十二章冒险仍在设计中。
- 想回到云泽村，打开 [谷雨](archive/岁时纪·谷雨.html) 和 [早期设定集](archive/岁时纪·设定集.html)。旧稿保留当时的人物数量与规则，当前设定以 docs 和 public 为准。
- 离线体验可下载 Release 里的 suishiji.zip，完整解压后用浏览器打开 index.html。全套包含 15 位人物、16 支短片和 31 幅绘卷。

## 从水尺到四闸

[第一章 · 水停在谁家](https://simonxluo.github.io/suishiji/#chapter-1) · [第七章 · 留一根索](https://simonxluo.github.io/suishiji/#chapter-7) · [阿石的铺子](https://simonxluo.github.io/suishiji/#workshop)

| 设计稿 | 可以查到什么 |
| --- | --- |
| [四闸旧案](docs/岁时纪·四闸旧案.md) | 三份契据、十二章证物、四名值守人、三种结局与遗漏支线的补救 |
| [百工谱](docs/岁时纪·百工谱.md) | 十二种试玩搭配、十六件装备、八门手艺与各自的两种练法 |
| [交锋分镜](docs/岁时纪·交锋分镜.md) | 战斗节拍、反制窗口、环境信号与末渠的最后一次交接 |

网页可读十二章。石梁渡可操作，试玩里有两种轴、两种线头和三种杖法。链镰、角弓、四部位装备、各地首领与跨章存档属于完整冒险设计。

村里人叫你记岁人，顾青简叫你徒弟。出门跟谁学艺、用什么兵器，都可以半路改主意。三种结局取决于你跟谁达成过约定、最后把索交给谁。

## 石梁渡操作

| 动作 | 键盘 | 触屏 |
| --- | --- | --- |
| 走位 | WASD、方向键 | 左侧摇杆 |
| 挥杖连击 | 按住 J | 按住击 |
| 闪步 | K 或空格 | 闪 |
| 格挡、卸力 | L | 挡 |
| 放线、收线、转缆、拔钉 | E | 线、收、缆、拔 |
| 暂停 | Esc | 顶部暂停 |

## 本地运行

网站是静态文件，运行时无需账号、密钥或后端。只想浏览时，在仓库根目录执行以下命令，再打开 [本地绘卷](http://127.0.0.1:8016/)。

```sh
python3 -m http.server 8016 --bind 127.0.0.1 --directory public
```

开发和回归测试使用 Node.js 22.12 以上、npm、Python 3.10 以上和本机 Google Chrome。

```sh
npm ci
npm run check
npm run build
npm test
npm run test:archive
npm run offline
```

| 路径 | 内容 |
| --- | --- |
| public/ | 当前网站、战斗逻辑、配乐、头像、原画和 CG 的网页版本 |
| docs/ | 当前剧情、小传与界面截图 |
| source/bridge/ | 战斗背景、两套动作分帧图、道具、竖版卷首和未剪辑配乐 |
| source/art/ | [31 幅定稿原画与索引](source/art/README.md) |
| archive/ | 三份框架、数值推演、早期试玩和互动设定集源码 |
| tools/、tests/ | 校验、离线打包和浏览器测试 |
| release.sha256 | 当前公开目录中每个文件的校验值 |

修改 public 后运行 npm run manifest，检查清单差异，再构建并测试。新增文件类型或调整素材数量时，同时更新 build.cjs 的允许列表和计数。npm run test:archive 会重建两份早期 HTML。npm run test:live 仅用于检查已上线的网站。

部署时只发布 dist/。仓库保留早期美术资料和分镜，测试结果写在 test-results/，离线包写在 output/。生产凭据、审批和运维记录不在仓库内。

## 发布与旧链接

推送到 main 后，GitHub Actions 校验清单，将 dist/ 发布到 [GitHub Pages](https://simonxluo.github.io/suishiji/)。网页、试玩、图片、音乐和 CG 都从这里加载。更新内容只需发布一次。

[原站入口](https://simonluo.site/suishiji/) 通过 [Nginx 规则](deploy/suishiji.nginx) 返回 302，浏览器地址随之切换。已有的章节、人物锚点和配装链接继续可用。入口只传递游戏选项和资源版本号，跳转可缓存一小时。直接分享 Pages 链接可以省去首次跳转。

发布后用 `npm run test:entry` 检查入口、浏览器资源来源和试玩，用 `npm run test:live` 核验 Pages 上的文件与播放效果。
