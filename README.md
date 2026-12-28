# 夜航邮局

一题中等难度的 Phaser 推理解谜开发任务，目标为完成四站调度并验证所有关卡只有一个有效解。

## 使用方法

1. 复现题目时只向解题者提供 PROBLEM.md 和 starter 目录。起始版能载入夜港、显示线索和选船，核心规则与状态处理待实现。
2. 试玩成品时可直接打开 reference/index.html，或在解压后的根目录执行以下命令并访问 http://127.0.0.1:8080/reference/ 。起始版路径为 /starter/ 。
   
   ```sh
   python -m http.server 8080 --bind 127.0.0.1
   ```
3. 在根目录运行 `node --test reference/acceptance.test.js`。预期 9 项通过。另用浏览器打开 /reference/check.html 校验指针回放。
4. 复测自己的解答时，把两个验收文件 acceptance.test.js、check.html 复制到解答目录。进入该目录运行 `node --test acceptance.test.js` 并打开 check.html。请保留题目给定的接口和关卡。
5. QA.md 含答案、逐项评分、测试边界和改版记录。SOURCES.md 记录来源与许可。evidence 下有三张由同一绘制代码生成的状态图及测试输出。SHA256.txt 列出其余文件摘要。

## 运行环境

测试环境为 Windows、Chromium 内核浏览器、Node.js 24.24.0、Python 3.13 及 Phaser 3.90.0。使用现代浏览器的 Canvas 2D、roundRect、ResizeObserver。Phaser 随包提供，无需联网、安装 npm 包、登录或下载素材。Python 仅用于可选的静态文件服务。使用系统中文字体，字形可能因系统而稍有差异。

操作支持鼠标、触摸和键盘。A S D F G 依次选择蓝鲸、赤狐、夜枭、白兔和黑猫，数字 1 至 5 选择泊位。点“玩法”或按 H 可以查看全部操作。
