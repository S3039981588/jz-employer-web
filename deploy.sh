#!/bin/bash

# =============================================================================
# 分离式部署脚本 - Nginx容器与项目文件分离
# =============================================================================

set -e  # 遇到错误立即退出

echo "========================================="
echo "开始分离式部署流程..."
echo "========================================="

# 配置变量
PROJECT_PATH="/data/nginx"
WWW_DIR="/data/www"
DOCKER_COMPOSE_PATH="/data/all-in-one"
DOCKER_COMPOSE_FILE="${DOCKER_COMPOSE_PATH}/docker-compose.yml"
DOCKER_IMAGE_NAME_BASE="nginx_web"
DOCKER_CONTAINER_NAME="mynginx"

# 第一步：构建项目并部署到宿主机
echo "[INFO] 第一步：构建项目并部署到宿主机..."

# 清理并确保目录存在
echo "[INFO] 清理并准备部署目录..."

# 完全清理旧文件
if [ -d "$WWW_DIR" ]; then
    echo "[INFO] 清理旧的项目文件..."
    rm -rf $WWW_DIR/*
    rm -rf $WWW_DIR/.[^.]*  # 删除隐藏文件（但保留. 和 ..）
fi

# 确保目录结构存在
mkdir -p $WWW_DIR
mkdir -p $WWW_DIR/main
mkdir -p $WWW_DIR/media

# 进入项目源码目录构建项目
cd $PROJECT_PATH || {
    echo "[ERROR] 项目源码目录不存在: $PROJECT_PATH"
    exit 1
}

# 安装依赖并构建
echo "[INFO] 安装项目依赖..."

# 检查并安装 Node.js
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "[INFO] Node.js 已安装: $NODE_VERSION"
else
    echo "[INFO] Node.js 未安装，开始安装..."
    if command -v curl &> /dev/null; then
        echo "[INFO] 使用 NodeSource 安装 Node.js LTS 版本..."
        # 检测系统类型并安装 Node.js
        if [ -f /etc/os-release ]; then
            . /etc/os-release
            OS=$ID
        else
            echo "[ERROR] 无法检测操作系统类型"
            exit 1
        fi
        
        # 根据系统类型选择安装方式
        if [ "$OS" = "ubuntu" ] || [ "$OS" = "debian" ]; then
            echo "[INFO] 检测到 Debian/Ubuntu 系统，使用 deb 安装方式..."
            curl -fsSL https://deb.nodesource.com/setup_18.x | bash - || {
                echo "[ERROR] Node.js 安装脚本执行失败！"
                exit 1
            }
            apt-get install -y nodejs || {
                echo "[ERROR] Node.js 安装失败！"
                exit 1
            }
        elif [ "$OS" = "centos" ] || [ "$OS" = "rhel" ] || [ "$OS" = "fedora" ]; then
            echo "[INFO] 检测到 CentOS/RHEL/Fedora 系统，使用 rpm 安装方式..."
            curl -fsSL https://rpm.nodesource.com/setup_18.x | bash - || {
                echo "[ERROR] Node.js 安装脚本执行失败！"
                exit 1
            }
            yum install -y nodejs || {
                echo "[ERROR] Node.js 安装失败！"
                exit 1
            }
        else
            echo "[WARN] 未知的操作系统类型，尝试使用通用方法安装..."
            # 尝试使用系统包管理器安装
            if command -v apt-get &> /dev/null; then
                apt-get update && apt-get install -y nodejs npm || {
                    echo "[ERROR] 使用 apt-get 安装 Node.js 失败"
                    exit 1
                }
            elif command -v yum &> /dev/null; then
                yum install -y nodejs npm || {
                    echo "[ERROR] 使用 yum 安装 Node.js 失败"
                    exit 1
                }
            else
                echo "[ERROR] 无法自动安装 Node.js，请手动安装"
                exit 1
            fi
        fi
    else
        echo "[ERROR] 无法安装 Node.js：未找到 curl 命令"
        echo "[ERROR] 请先安装 curl 或手动安装 Node.js"
        exit 1
    fi
    
    # 验证 Node.js 安装
    if ! command -v node &> /dev/null; then
        echo "[ERROR] Node.js 安装后仍无法使用，请检查安装"
        exit 1
    fi
    NODE_VERSION=$(node --version)
    echo "[INFO] Node.js 安装成功: $NODE_VERSION"
fi

# 检查并安装 pnpm
if command -v pnpm &> /dev/null; then
    echo "[INFO] pnpm 已安装，跳过安装步骤"
else
    echo "[INFO] pnpm 未安装，开始安装..."
    if command -v npm &> /dev/null; then
        echo "[INFO] 使用 npm 安装 pnpm..."
        npm install -g pnpm || {
            echo "[ERROR] 使用 npm 安装 pnpm 失败！"
            exit 1
        }
    elif command -v curl &> /dev/null; then
        echo "[INFO] 使用官方安装脚本安装 pnpm..."
        curl -fsSL https://get.pnpm.io/install.sh | sh - || {
            echo "[ERROR] 使用安装脚本安装 pnpm 失败！"
            exit 1
        }
        # 加载 pnpm 环境变量
        export PNPM_HOME="$HOME/.local/share/pnpm"
        export PATH="$PNPM_HOME:$PATH"
        # 如果 bashrc 被更新，尝试加载它
        if [ -f "$HOME/.bashrc" ]; then
            source "$HOME/.bashrc" 2>/dev/null || true
        fi
    else
        echo "[ERROR] 无法安装 pnpm：未找到 npm 或 curl 命令"
        echo "[ERROR] 请先安装 Node.js (包含 npm) 或 curl"
        exit 1
    fi
fi

# 验证 pnpm 安装并确保在 PATH 中
if ! command -v pnpm &> /dev/null; then
    # 尝试重新加载环境变量
    export PNPM_HOME="$HOME/.local/share/pnpm"
    export PATH="$PNPM_HOME:$PATH"
    if [ -f "$HOME/.bashrc" ]; then
        source "$HOME/.bashrc" 2>/dev/null || true
    fi
    if ! command -v pnpm &> /dev/null; then
        echo "[ERROR] pnpm 安装后仍无法使用，请检查安装"
        exit 1
    fi
fi

# 最终验证 node 和 pnpm 都可用
echo "[INFO] 验证 Node.js 和 pnpm 环境..."
if ! command -v node &> /dev/null; then
    echo "[ERROR] node 命令不可用，请检查 Node.js 安装"
    exit 1
fi
if ! command -v pnpm &> /dev/null; then
    echo "[ERROR] pnpm 命令不可用，请检查 pnpm 安装"
    exit 1
fi

NODE_VERSION=$(node --version)
PNPM_VERSION=$(pnpm --version)
echo "[INFO] Node.js 版本: $NODE_VERSION"
echo "[INFO] pnpm 版本: $PNPM_VERSION"

echo "[INFO] 使用 pnpm 安装项目依赖..."
pnpm install --ignore-scripts || {
    echo "[ERROR] 依赖安装失败！"
    exit 1
}

echo "[INFO] 构建项目..."
pnpm build || {
    echo "[ERROR] 项目构建失败！"
    exit 1
}

# 复制构建后的文件到宿主机目录
echo "[INFO] 部署构建文件到宿主机..."
if [ -d "dist" ]; then
    cp -r dist/* $WWW_DIR/
    echo "[INFO] 主应用文件已部署到 $WWW_DIR"
else
    echo "[ERROR] dist目录不存在，构建可能失败"
    exit 1
fi

if [ -d "main" ]; then
    cp -r main/* $WWW_DIR/main/
    echo "[INFO] 官网文件已部署到 $WWW_DIR/main"
fi

# 复制小程序校验文件
if [ -f "AJCY506ehn.txt" ]; then
    cp AJCY506ehn.txt $WWW_DIR/
    echo "[INFO] 小程序校验文件已复制"
fi

# 复制企业微信校验文件
if [ -f "WW_verify_EdOXAckwMqEfprwg.txt" ]; then
    cp WW_verify_EdOXAckwMqEfprwg.txt $WWW_DIR/
    echo "[INFO] 企业微信校验文件已更新"
fi

# 复制支付宝校验文件
if [ -f "8aedb1a8375ecc2be22cdeaf3909aa08.html" ]; then
    cp 8aedb1a8375ecc2be22cdeaf3909aa08.html $WWW_DIR/
    echo "[INFO] 支付宝校验文件已更新"
fi

# 设置文件权限
chmod -R 755 $WWW_DIR
echo "[INFO] 文件权限设置完成"

# 第二步：构建并启动Nginx容器
echo "[INFO] 第二步：构建并启动Nginx容器..."

cd ${DOCKER_COMPOSE_PATH} || {
    echo "[ERROR] Docker Compose 文件目录不存在: ${DOCKER_COMPOSE_PATH}"
    exit 1
}

ls ${DOCKER_COMPOSE_FILE} > /dev/null 2>&1 || {
    echo "[ERROR] Docker Compose 文件不存在: ${DOCKER_COMPOSE_FILE}"
    exit 1
}

# 停止并删除旧容器
echo "[INFO] 停止旧容器..."
docker-compose -f ${DOCKER_COMPOSE_FILE} down ${DOCKER_CONTAINER_NAME}|| {
    echo "[WARN] 停止容器失败或容器不存在，继续..."
}

# 构建Nginx镜像（不包含项目文件）
echo "[INFO] 构建Nginx镜像..."
docker build -t $DOCKER_IMAGE_NAME_BASE:v1 $PROJECT_PATH || {
    echo "[ERROR] 镜像构建失败！"
    exit 1
}

# 启动容器with卷挂载
echo "[INFO] 启动Nginx容器with卷挂载..."
docker-compose -f ${DOCKER_COMPOSE_FILE} up -d ${DOCKER_CONTAINER_NAME} || {
    echo "[ERROR] 容器启动失败！"
    exit 1
}

# 验证部署
echo "[INFO] 验证部署状态..."
sleep 3

if docker ps | grep -q $DOCKER_CONTAINER_NAME; then
    echo "[SUCCESS] ✅ Nginx容器启动成功！"
    echo "[INFO] 容器状态："
    docker ps | grep $DOCKER_CONTAINER_NAME
else
    echo "[ERROR] ❌ 容器启动失败！"
    echo "[INFO] 容器日志："
    docker logs $DOCKER_CONTAINER_NAME
    exit 1
fi

echo "========================================="
echo "✅ 分离式部署完成！"
echo "========================================="
echo "项目文件位置: $WWW_DIR"
echo "容器名称: $DOCKER_CONTAINER_NAME"
echo "镜像名称: $DOCKER_IMAGE_NAME_BASE:v1"
echo ""
echo "📝 后续更新说明："
echo "1. 项目代码更新只需要重新构建并复制到 $WWW_DIR"
echo "2. 无需重启Nginx容器"
echo "3. Nginx配置更改需要重新构建镜像并重启容器"
echo "=========================================" 