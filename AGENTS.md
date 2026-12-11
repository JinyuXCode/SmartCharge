# 智充项目协作说明

## 支持平台

- 智充是基于 uni-app 和 Vue 3 的充电桩小程序，发布目标仅为微信小程序（`mp-weixin`）和支付宝小程序（`mp-alipay`）。
- 优先使用两端均支持的 uni-app 组件和 `uni.*` API。确需调用平台专属 API 时，使用 `MP-WEIXIN` 或 `MP-ALIPAY` 条件编译隔离对应实现。

## 开发与验证

- 页面放在 `pages/` 下，并在 `pages.json` 注册。`pages` 数组的第一项是启动页。平台配置集中在 `manifest.json`。
- 遵循 `.editorconfig` 规定的 UTF-8、LF 换行和 Tab 缩进。`unpackage/` 是 HBuilderX 的编译输出目录。
- 修改页面、路由或平台能力后，Codex 做必要的静态检查，并说明已检查的内容和待用户验证的流程。
- 微信和支付宝小程序的编译、模拟器预览与真机调试由用户完成。操作步骤见 [README.md](README.md)。
