# 岁时纪 · 游戏美术设定集

[精选](https://simonxluo.github.io/suishiji/)　[原画](https://simonxluo.github.io/suishiji/#art)　[角色 CG](https://simonxluo.github.io/suishiji/#cg)

[![谷雨 · 石桥](public/art/25.webp)](https://simonxluo.github.io/suishiji/)

36 幅原画，16 支角色 CG。点开作品可看全图，使用方向键或左右滑动切换原画。短片和配乐按需播放。

## 文件

- [原画索引](source/art/README.md) 收录 31 张 PNG。[场景与动作](source/bridge/) 另有桥面、竖幅、两套动作分解和道具图。
- [public/](public/) 为网页、配乐、作品和短片。标题使用 [马善政](https://github.com/googlefonts/mashanzheng) 字体子集，随附 [OFL 许可](public/type/OFL.txt)。
- 早期设计稿保留在 docs 和 archive。旧站源代码与对应测试保存在 [47cd492](https://github.com/simonxluo/suishiji/tree/47cd492af92441e94dd105d7628ad6cfa39d894f)。旧链接会转到作品展。

## 本地浏览与发布

用 Node.js 22.12 以上、Python 3.10 以上和 Chrome。运行 `npm start` 打开[本地展站](http://127.0.0.1:8016/)。修改 public 后执行以下步骤并检查 release.sha256 的差异。

```sh
npm ci
npm run manifest
npm run build
npm test
npm run offline
```

推送到 main 后 GitHub Actions 只发布 dist。上线后用 `npm run test:live` 和 `npm run test:entry` 检查 GitHub Pages 及旧域名跳转。离线包生成在 output/suishiji.zip，解压后打开 index.html。
