# 今日热榜 - 实时热点聚合平台

<div align="center">
  <h3>一站式获取各大平台热门内容</h3>
  <p>一个简洁、快速、现代化的热点聚合平台，支持多个热门平台的实时热点数据展示</p>
</div>

## 🌟 功能特性

- **多平台聚合**：整合微博、知乎、百度、抖音、B站、虎扑等数十个热门平台的实时热点
- **响应式设计**：适配桌面、平板、手机等多种设备
- **深色模式**：支持深色/浅色主题切换
- **离线缓存**：自动缓存数据，支持离线查看
- **智能加载**：按需加载，减少网络请求
- **实时更新**：自动检查数据更新，保持内容实时性
- **分类浏览**：按"视频/社区"、"新闻/资讯"、"技术/IT"等分类浏览

## 📱 支持的平台

### 视频/社区
- 哔哩哔哩 (Bilibili)
- A站 (AcFun)
- 微博 (Weibo)
- 知乎 (Zhihu)
- 抖音 (Douyin)
- 快手 (Kuaishou)
- 豆瓣电影/小组 (Douban)
- 贴吧 (Tieba)
- 虎扑 (Hupu)
- V2EX
- 吾爱破解
- 酷安 (CoolApk)

### 新闻/资讯
- 百度 (Baidu)
- 澎湃新闻 (The Paper)
- 今日头条 (Toutiao)
- 腾讯新闻 (QQ News)
- 新浪热搜 (Sina)
- 网易新闻 (NetEase)
- 虎嗅 (Huxiu)
- 爱范儿 (Ifanr)

### 技术/IT
- 少数派 (SSPai)
- IT之家 (ITHome)
- 掘金 (Juejin)
- 简书 (Jianshu)
- 果壳 (Guokr)
- 36氪 (36Kr)
- CSDN
- HelloGitHub

### 其他
- 微信读书 (WeRead)
- 历史上的今天

## 🛠 技术栈

- **前端框架**：纯 JavaScript (ES6+)
- **样式框架**：Tailwind CSS
- **图标库**：Font Awesome
- **响应式设计**：CSS Grid + Flexbox
- **状态管理**：本地存储 (localStorage)
- **API 数据源**：[uapis.cn](https://uapis.cn/docs/api-reference/get-misc-hotboard)

## 📁 项目结构

```
今日热榜/
├── app.js          # 主要业务逻辑和数据处理
├── index.html      # 主页面结构
├── styles.css      # 自定义样式
├── tailwind.config.js # Tailwind 配置
└── README.md       # 项目说明文档
```

## 🚀 快速开始

1. 克隆或下载本项目到本地
2. 直接打开 `index.html` 文件即可在浏览器中查看
3. 无需额外的构建步骤，开箱即用

```bash
# 克隆项目 (如果通过 Git 管理)
git clone <repository-url>
cd 今日热榜
open index.html  # 在浏览器中打开
```

## 🌙 深色模式

本项目完美支持深色模式，用户可以根据系统偏好或手动切换主题。深色模式不仅美观，而且在低光环境下对眼睛更加友好。

## 💾 数据缓存

项目内置智能缓存机制：
- 数据缓存有效期为 6 小时
- 最多缓存 40 个平台的数据
- 离线时自动使用缓存数据
- 网络恢复时自动刷新数据

## 🔧 自定义配置

### 添加新平台

在 `app.js` 中修改 `platformConfig` 对象：

```javascript
const platformConfig = {
  '你的分类': [
    { type: '平台类型', name: '平台名称', icon: 'fa-icon-class' }
  ]
};
```

### 缓存设置

在 `app.js` 中可以调整以下配置：

```javascript
const CACHE_EXPIRY = 6 * 60 * 60 * 1000; // 缓存过期时间 (6小时)
const MAX_CACHE_SIZE = 40; // 最大缓存大小
const ITEMS_LIMIT = 10; // 默认显示条目数量
```

## 📊 数据源

本项目使用 [uapis.cn](https://uapis.cn/docs/api-reference/get-misc-hotboard) 提供的 API 获取各平台热榜数据。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来帮助改进本项目！

## 📄 许可证

本项目仅供学习和参考使用。

## 📞 联系方式

如果您有任何问题、建议或反馈，欢迎通过项目仓库提交 Issue。

---

<div align="center">
  <p>喜欢这个项目吗？给个 Star ⭐ 支持一下吧！</p>
  <p>© 2025 今日热榜 - 实时热点聚合平台</p>
</div>