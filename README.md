# 智充

智充（暂定名）是一个充电桩小程序项目，基于 uni-app 和 Vue 3 开发，仅支持微信小程序（`mp-weixin`）和支付宝小程序（`mp-alipay`）。

## 当前进度

首页、商城、钱包和我的已接入底部导航，目前均为占位页。充电业务流程、后端接口和充电桩对接方案待明确。

## 本地预览

1. 安装 HBuilderX，以及目标平台的开发者工具（微信开发者工具或支付宝小程序开发者工具）。
2. 在 HBuilderX 中打开本项目目录，通过「运行到小程序模拟器」选择对应平台。
3. 若 HBuilderX 未自动打开开发者工具，在对应工具中手动导入编译目录。微信端使用 `unpackage/dist/dev/mp-weixin/`，支付宝端使用 `unpackage/dist/dev/mp-alipay/`。

当前尚未配置两个平台的业务 AppID。需要真机调试或发布时，使用对应平台分配的小程序 AppID，并在 `manifest.json` 的对应平台配置中填写。`manifest.json` 顶层的 `appid` 是 uni-app 应用标识。

微信真机调试或发布前，在小程序后台开通 `getLocation` 定位接口，并在用户隐私保护指引中声明位置信息。两端分别验证允许定位后地图以当前位置为中心并显示定位点，以及拒绝定位或定位失败时地图显示默认区域。

## 项目结构

| 路径 | 用途 |
| --- | --- |
| `main.js` | uni-app 应用入口 |
| `App.vue` | 应用生命周期和全局样式 |
| `pages.json` | 页面注册和导航配置 |
| `manifest.json` | 应用和平台配置 |
| `pages/index/index.vue` | 当前启动页 |
| `static/` | 静态资源 |
| `uni.scss` | 全局样式变量 |
