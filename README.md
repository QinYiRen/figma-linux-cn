# <img src="resources/icons/128x128.png" width="32"> Figma Linux 汉化版

Figma Linux 是一个基于 [Electron](http://electron.atom.io) 构建的 [Figma](https://figma.com) Linux 桌面应用（非官方）。

本版本在原版基础上添加了**中文汉化**功能，为中文用户提供更好的使用体验。

<p>
	<img src="images/screenshot1.jpg">
</p>

## 功能特性

- 完整的 Figma 桌面体验
- **中文界面汉化** - 支持简体中文显示
- 支持 Linux 多种发行版
- 支持系统主题集成
- 支持本地字体使用

## 安装

### 通用安装

从 [Snap Store](https://snapcraft.io/figma-linux) 安装：

```bash
sudo snap install figma-linux
```

使用 Snapd 版本时，如需使用本地字体，请创建符号链接：

```bash
sudo ln -s $HOME/.local/share/fonts $HOME/snap/figma-linux/current/.local/share/
```

同时提供 AppImage 安装包。在 [发布页面](https://github.com/Figma-Linux/figma-linux/releases) 下载后，执行以下命令安装：

```bash
chmod +x figma-linux-*.AppImage
sudo ./figma-linux-*.AppImage -i
```

注意：这不是便携版 AppImage，它会将 figma-linux 安装到系统中。安装后可以从终端或应用列表启动。

查看更多选项：

```bash
./figma-linux-*.AppImage -h
```

### Debian 系发行版

首先安装依赖：

```bash
sudo apt install libgconf-2-4
```

从 [发布页面](https://github.com/Figma-Linux/figma-linux/releases) 下载 .deb 包并安装：

```bash
sudo dpkg -i figma-linux_*_amd64.deb
```

#### Ubuntu PPA 安装

在 Ubuntu 上，可以使用我们的 PPA：

```bash
sudo add-apt-repository ppa:chrdevs/figma && sudo apt update && sudo apt install figma-linux -y
```

如果运行 `apt update` 时遇到 `NO_PUBKEY` 错误，需要手动添加密钥：

```bash
sudo apt-key adv --recv-key --keyserver keyserver.ubuntu.com 70F3445E637983CC
```

### Arch 系发行版

Figma Linux 在 [AUR](https://aur.archlinux.org/packages/figma-linux/) 上可用。

使用 AUR 助手（如 yay）安装：

```bash
yay -S figma-linux-bin
```

其他 AUR 包：
- [figma-linux](https://aur.archlinux.org/packages/figma-linux) - 从发布标签安装二进制版本
- [figma-linux-bin](https://aur.archlinux.org/packages/figma-linux-bin) - 从发布标签安装二进制版本
- [figma-linux-git](https://aur.archlinux.org/packages/figma-linux-git) - 从最新发布标签构建
- [figma-linux-dev-git](https://aur.archlinux.org/packages/figma-linux-dev-git) - 从 dev 分支最新提交构建

### RPM 系发行版

从 [发布页面](https://github.com/Figma-Linux/figma-linux/releases/latest) 下载 .rpm 包并安装：

```bash
sudo dnf install figma-linux-*.x86_64.rpm
```

### NixOS

在 NixOS 上，可以在 `/etc/nixos/configuration.nix` 的 `environment.systemPackages` 列表中添加 `figma-linux`，然后运行：

```bash
sudo nixos-rebuild switch
```

## 从源码构建

1. 克隆仓库：

```bash
git clone https://github.com/your-username/figma-linux
cd figma-linux
```

2. 安装 npm 依赖：

```bash
npm install
```

在开发模式下运行：

```bash
npm run dev
```

其他可用命令：

- `npm run dev` - 开发模式运行应用
- `npm run build` - 构建生产版本
- `npm run start` - 运行已构建的版本
- `npm run builder` - 打包应用用于发布
  - 构建目标在 `./config/builder.json` 中配置，可根据需要删除不需要的
- `npm run pack` - 清理旧安装包并重新打包
  - 需要安装 [AppImageTool](https://appimage.github.io/appimagetool/)

**本地开发示例 .env 文件：**

```
NODE_ENV=dev
DEV_PANEL_PORT=3330
DEV_SETTINGS_PORT=3331
```

## 中文汉化说明

本版本的汉化功能主要通过以下文件实现：

- `src/renderer/DesktopAPI/chineseTranslation.ts` - 中文翻译逻辑
- `src/renderer/DesktopAPI/chineseTranslationData.ts` - 中文翻译数据

汉化覆盖了 Figma 的主要界面元素，包括：
- 菜单栏
- 工具栏
- 面板
- 设置选项
- 提示信息

## 社区

加入我们的社区：
- [Telegram](https://t.me/+UuHqsKx-vLJyBq4b)
- [Spectrum](https://spectrum.chat/figma-linux)

## 许可证

本项目基于 [MIT](LICENSE) 许可证开源。

## 致谢

- 原项目 [ChugunovRoman/figma-linux](https://github.com/ChugunovRoman/figma-linux)
- 所有贡献者和支持者

## 支持

如果您喜欢这个项目，可以通过以下方式支持我们：

- 提交 Bug 报告
- 贡献代码
- 帮助完善汉化
- 分享给其他用户
