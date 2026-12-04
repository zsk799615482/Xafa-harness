# 学院工作台 Windows 演示包

[English](README.md) | 中文

安装后从桌面或开始菜单打开“西安美术学院设计艺术学院AI教学教务系统”。独立 Electron 窗口连接安装包内的 `dsh web` 服务。服务只监听本机，使用系统分配的端口。关闭窗口时应用会结束服务。会话、登录状态和模型设置保存在当前 Windows 用户的数据目录中。

安装包包含 x64 Node.js、Electron、生产依赖和工作台前端。模型服务按工作台内的配置连接。学院图标使用 `logo/xafa-lockup-light.png` 的完整标志，保留左侧图形和右侧中英文。安装器按当前用户安装，通过 Windows 的“已安装的应用”卸载。

演示登录使用页面上显示的公开账号和密码，不接入学院身份系统。AI 对话需要先在设置中配置可用模型服务。此演示包的打包流程不进行 Windows 代码签名。

## 打包资源

`icon.ts` 生成完整学院标志的多尺寸 ICO 和启动页 PNG。`brand-executable.mjs` 将图标和产品名称写入 Electron 可执行文件。`prepare-runtime.mjs` 补齐生产部署中的工作区依赖，并将本机 `file:` 引用替换为对应包版本。`setup.iss` 接收 `Stage`、`Runtime`、`Delivery` 和 `Version` 编译参数，由 Inno Setup 6.5 及以上版本生成安装器。`Stage` 目录包含品牌化可执行文件、Electron 文件、`resources/node.exe` 和本目录的应用文件。`Runtime` 目录包含已构建的 CLI、前端和生产依赖。
