#!/bin/sh

# 等待服务启动脚本
# 用于在 Nginx 启动前等待后端服务就绪
# 注意：由于 docker-compose 已经通过 depends_on 处理了依赖关系，
# 此脚本主要用于额外的健康检查，如果服务不可用也不会阻止 Nginx 启动

# 配置
MAX_RETRIES=15
RETRY_INTERVAL=2

# 要等待的服务列表（通过环境变量配置，如果没有则跳过）
# 默认等待 Django 服务（在同一 Docker 网络中可以通过服务名访问）
SERVICES="${WAIT_FOR_SERVICES:-mydjango-1:8000 mydjango-2:8000 mydjango-3:8000}"

echo "[INFO] 开始等待后端服务就绪..."

# 等待单个服务
wait_for_service() {
    host=$1
    port=$2
    service_name="${host}:${port}"
    retries=0
    
    echo "[INFO] 等待服务 $service_name 就绪..."
    
    while [ $retries -lt $MAX_RETRIES ]; do
        # 优先使用 wget 进行 HTTP 健康检查（Alpine 镜像通常包含 wget）
        if command -v wget >/dev/null 2>&1; then
            if wget --no-verbose --tries=1 --timeout=2 --spider "http://${host}:${port}/health/" 2>/dev/null; then
                echo "[INFO] ✅ 服务 $service_name 已就绪"
                return 0
            fi
        # 其次尝试使用 nc (netcat) 检查端口
        elif command -v nc >/dev/null 2>&1; then
            if nc -z "$host" "$port" 2>/dev/null; then
                echo "[INFO] ✅ 服务 $service_name 端口已开放"
                return 0
            fi
        else
            # 如果没有检测工具，等待一段时间后继续
            echo "[WARN] 未找到网络检测工具，跳过服务检查"
            return 0
        fi
        
        retries=$((retries + 1))
        if [ $retries -lt $MAX_RETRIES ]; then
            sleep $RETRY_INTERVAL
        fi
    done
    
    echo "[WARN] ⚠️  服务 $service_name 在 $((MAX_RETRIES * RETRY_INTERVAL)) 秒内未就绪，继续启动 Nginx..."
    return 1
}

# 如果配置了服务列表，则等待它们
if [ -n "$SERVICES" ] && [ "$SERVICES" != "none" ]; then
    for service in $SERVICES; do
        # 解析 host:port
        host=$(echo "$service" | cut -d: -f1)
        port=$(echo "$service" | cut -d: -f2)
        
        if [ -n "$host" ] && [ -n "$port" ]; then
            wait_for_service "$host" "$port" || true
        fi
    done
else
    echo "[INFO] 未配置需要等待的服务，跳过等待步骤"
fi

echo "[INFO] 等待服务完成，启动 Nginx..."
exit 0

