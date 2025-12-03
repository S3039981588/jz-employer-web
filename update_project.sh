#!/bin/bash

# =============================================================================
# 项目更新脚本 - 仅更新项目文件，无需重启Nginx容器
# =============================================================================

set -e  # 遇到错误立即退出

echo "========================================="
echo "开始项目文件更新..."
echo "========================================="

export PATH=/data/node-v22.16.0/node-v22.16.0-linux-x64/bin:$PATH

# 配置变量
WWW_DIR="/data/www"
PROJECT_SOURCE_DIR="/data/nginx"  # 需要根据实际情况修改
BACKUP_DIR="/data/www_backup_$(date +%Y%m%d_%H%M%S)"

# 创建备份
echo "[INFO] 创建当前项目文件备份..."
if [ -d "$WWW_DIR" ]; then
    cp -r $WWW_DIR $BACKUP_DIR
    echo "[INFO] 备份已创建: $BACKUP_DIR"
fi

# 进入项目源码目录
cd $PROJECT_SOURCE_DIR || {
    echo "[ERROR] 项目源码目录不存在: $PROJECT_SOURCE_DIR"
    exit 1
}

# 安装依赖（仅在package.json有变化时）
echo "[INFO] 检查并安装依赖..."
if [ -f "package.json" ]; then
    pnpm install --ignore-scripts || {
        echo "[ERROR] 依赖安装失败！"
        echo "[INFO] 恢复备份..."
        rm -rf $WWW_DIR
        mv $BACKUP_DIR $WWW_DIR
        exit 1
    }
fi

# 构建项目
echo "[INFO] 构建项目..."
pnpm build || {
    echo "[ERROR] 项目构建失败！"
    echo "[INFO] 恢复备份..."
    rm -rf $WWW_DIR
    mv $BACKUP_DIR $WWW_DIR
    exit 1
}

# 部署新文件
echo "[INFO] 部署新的构建文件..."

# 安全清理旧文件和目录，但保持挂载点
if [ -d "$WWW_DIR" ]; then
    echo "[INFO] 安全清理旧的项目文件..."
    # 删除具体文件而不是整个目录，避免影响挂载点
    # 保护挂载点目录：main 和 media
    find $WWW_DIR -mindepth 1 -maxdepth 1 ! -name 'main' ! -name 'media' -exec rm -rf {} \; 2>/dev/null || true
    # 清理main目录内容但保留目录
    if [ -d "$WWW_DIR/main" ]; then
        rm -rf $WWW_DIR/main/* 2>/dev/null || true
    fi
    # 注意：不清理media目录，因为它是挂载点
    echo "[INFO] 已保护挂载点目录: $WWW_DIR/media"
else
    # 确保目录结构存在
    mkdir -p $WWW_DIR
fi

# 确保关键目录存在
mkdir -p $WWW_DIR/main
# 注意：不创建media目录，因为它是挂载点，应该由Docker挂载创建

# 复制新的构建文件
if [ -d "dist" ]; then
    cp -r dist/* $WWW_DIR/
    echo "[INFO] 主应用文件已更新"
else
    echo "[ERROR] dist目录不存在，构建可能失败"
    echo "[INFO] 恢复备份..."
    rm -rf $WWW_DIR
    mv $BACKUP_DIR $WWW_DIR
    exit 1
fi

if [ -d "main" ]; then
    cp -r main/* $WWW_DIR/main/
    echo "[INFO] 官网文件已更新"
fi

# 复制小程序校验文件
if [ -f "AJCY506ehn.txt" ]; then
    cp AJCY506ehn.txt $WWW_DIR/
    echo "[INFO] 小程序校验文件已更新"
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

# 验证Nginx容器状态
echo "[INFO] 验证Nginx容器状态..."
if docker ps | grep -q "mynginx"; then
    echo "[SUCCESS] ✅ Nginx容器运行正常，文件更新完成！"
    
    # 清理旧备份（保留最近3个）
    echo "[INFO] 清理旧备份文件..."
    ls -dt /data/www_backup_* 2>/dev/null | tail -n +4 | xargs rm -rf 2>/dev/null || true
    
else
    echo "[WARNING] ⚠️  Nginx容器未运行，但文件已更新"
    echo "[INFO] 请检查容器状态: docker ps"
fi

echo "========================================="
echo "✅ 项目文件更新完成！"
echo "========================================="
echo "更新时间: $(date)"
echo "备份位置: $BACKUP_DIR"
echo "项目文件位置: $WWW_DIR"
echo ""
echo "📝 注意事项："
echo "1. 文件已成功更新到 $WWW_DIR"
echo "2. Nginx容器无需重启即可提供新文件"
echo "3. 如有问题可从备份恢复: mv $BACKUP_DIR $WWW_DIR"
echo "=========================================" 