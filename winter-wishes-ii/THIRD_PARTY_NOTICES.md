# 第三方组件与素材

本项目把以下依赖嵌入 `index.html`，使浏览器可以在没有网络连接时识别手势。

- [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision/v/0.10.22-rc.20250304) 版本 0.10.22-rc.20250304，包含 JavaScript 运行库、加载器与 WebAssembly SIMD 模块。
- [MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) 使用 [float16 第 1 版模型包](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task)。

Copyright Google LLC and the MediaPipe Authors. MediaPipe 的 Apache License 2.0 许可全文见 [LICENSE-MediaPipe.txt](LICENSE-MediaPipe.txt)，页面中也保留了相应声明。打包时对第三方资源进行 gzip 压缩和 Base64 编码，在浏览器本地还原。

雪村、礼物、粒子和光效由项目代码绘制。标题使用 Edwardian Script ITC 字体排版并栅格化，项目不分发字体文件。背景音乐由 OpenAI Sound 生成，使用钢琴、八音盒与弦乐音色。

第三方组件的许可仅覆盖相应组件。
