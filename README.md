# jz-employer-web

兼职招聘平台雇主端 Web 管理后台。

## 项目定位

这是面向企业招聘方/雇主方的前端项目，用于管理招聘业务中的职位、简历、沟通、账号和认证流程。

核心模块：

- 登录、注册与登录态维护
- 企业/个人认证流程
- 首页数据看板
- 职位管理与职位详情
- 简历管理
- IM 沟通中心
- 积分与消费记录
- 反馈管理
- 用户资料、子账号、安全设置、联系人管理
- 隐私政策与用户协议页面

## 技术栈

- Vue 3
- Vite
- Vue Router
- Pinia
- Element Plus
- UnoCSS
- Alova
- Tencent Cloud Chat SDK

## 本地开发

安装依赖：

```sh
pnpm install
```

启动开发环境：

```sh
pnpm dev
```

生产构建：

```sh
pnpm build
```

本地预览构建结果：

```sh
pnpm preview
```

## 目录结构

```text
src/
  api/          后端接口封装
  assets/       静态资源
  components/   通用业务组件
  composables/  组合式逻辑
  layout/       页面布局
  pages/        页面模块
  router/       路由与访问控制
  stores/       全局状态
  styles/       全局样式
  utils/        请求、IM、下载、加解密等工具
```

## 部署

项目已包含 Docker 与 Nginx 相关配置，可根据目标环境调整：

- `Dockerfile`
- `docker-compose.yml`
- `nginx.conf`
- `nginx_main.conf`
