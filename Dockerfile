# Nginx运行镜像 - 不包含项目文件
FROM nginx:alpine

# 删除默认的nginx静态文件
RUN rm -rf /usr/share/nginx/html/*

# 创建必要的目录
RUN mkdir -p /var/www && \
    mkdir -p /var/www/main && \
    mkdir -p /var/www/media && \
    mkdir -p /etc/nginx/ssl && \
    mkdir -p /etc/nginx/conf.d && \
    mkdir -p /var/cache/nginx && \
    mkdir -p /var/log/nginx && \
    mkdir -p /var/run

# 复制Nginx主配置文件（降低日志级别）
COPY nginx_main.conf /etc/nginx/nginx.conf

# 复制Nginx服务器配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 复制SSL证书
COPY ssl /etc/nginx/ssl

# 设置目录权限
RUN chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    chown -R nginx:nginx /var/run && \
    chown -R nginx:nginx /etc/nginx/conf.d && \
    chown -R nginx:nginx /var/www && \
    chown -R nginx:nginx /etc/nginx/ssl && \
    chmod -R 755 /var/www && \
    chmod -R 755 /var/cache/nginx && \
    chmod -R 755 /var/log/nginx && \
    chmod -R 755 /etc/nginx/conf.d && \
    chmod -R 755 /etc/nginx/ssl

EXPOSE 80 443

# 复制启动脚本
COPY wait-for-services.sh /usr/local/bin/wait-for-services.sh
RUN chmod +x /usr/local/bin/wait-for-services.sh

CMD ["/bin/sh", "-c", "/usr/local/bin/wait-for-services.sh && nginx -g 'daemon off;'"]