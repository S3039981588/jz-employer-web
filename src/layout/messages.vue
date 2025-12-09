<script setup>
import { getMessages, getMessagesNotRead, readMessageAPI } from '@/api/messages';
import { ref } from 'vue'
import new_message from '@/assets/icon/new_message.png';
import new_message_1 from '@/assets/icon/new_message_1.png';


const queryParams = ref({
  pageNo: 1,
  pageSize: 10,
  isRead: false
})

// 格式化时间戳
function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;
  
  // 一分钟内
  if (diff < 60000) {
    return '刚刚';
  }
  // 一小时内
  if (diff < 3600000) {
    return Math.floor(diff / 60000) + '分钟前';
  }
  // 一天内
  if (diff < 86400000) {
    return Math.floor(diff / 3600000) + '小时前';
  }
  // 一周内
  if (diff < 604800000) {
    return Math.floor(diff / 86400000) + '天前';
  }
  // 超过一周，显示具体日期
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  // 如果是今年，不显示年份
  if (year === now.getFullYear()) {
    return `${month}-${day} ${hours}:${minutes}`;
  }
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}
const messages = ref([

])

const unreadCount = ref(0);
const isPopoverActive = ref(false);
const isHovering = ref(false);
const loading = ref(false);
const hasMore = ref(true);

async function getNotReadCount() {
  const res = await getMessagesNotRead();
  if (res.code === 200) {
    unreadCount.value = res.data
  }
}
async function getMessagesList() {
  // 如果正在加载或没有更多数据，则不执行
  if (loading.value || !hasMore.value) {
    return;
  }

  loading.value = true;

  try {
    const result = await getMessages(queryParams.value);
    if (result.code === 200) {
      const newMessages = result.data.list || [];
      messages.value = [...messages.value, ...newMessages];

      // 如果返回的数据少于页面大小，说明没有更多数据了
      if (newMessages.length < queryParams.value.pageSize) {
        hasMore.value = false;
      }
      
      // 请求成功后才增加页码
      queryParams.value.pageNo++;
    }
  } catch (error) {
    console.error('获取消息列表失败:', error);
  } finally {
    loading.value = false;
  }
}
async function readAll() {
  await readMessageAPI();
  await getNotReadCount();
  // 刷新消息列表
  resetAndRefresh();
}

function resetAndRefresh() {
  // 重置状态
  queryParams.value.pageNo = 1;
  messages.value = [];
  hasMore.value = true;
  loading.value = false;
  // 重新加载
  getMessagesList();
}

async function init() {
  await getNotReadCount();
  await getMessagesList();
}
init();
</script>

<template>
  <el-popover placement="bottom-end" :width="400" trigger="click" popper-class="message-popover"
    @after-enter="() => { isPopoverActive = true; }" @after-leave="isPopoverActive = false">
    <template #reference>
      <div class="message-btn" :class="{ 'is-selected': isPopoverActive }" @mouseenter="isHovering = true"
        @mouseleave="isHovering = false">
        <span>消息中心</span>
        <el-image :src="isPopoverActive || isHovering ? new_message_1 : new_message"
          style="width: 15px; height: 15px" />

        <el-badge v-if="unreadCount" :value="unreadCount" class="message-badge" />
      </div>
    </template>

    <div class="message-container">
      <div class="message-header">
        <span class="title">通知</span>
        <el-button v-if="unreadCount > 0" type="primary" link class="read-all" @click="readAll">
          全部已读
        </el-button>
      </div>

      <div class="message-list" v-infinite-scroll="getMessagesList" :infinite-scroll-disabled="!hasMore || loading">
        <div v-for="msg in messages" :key="msg.id" class="message-item" :class="{ 'is-read': msg.isRead }">
          <div class="message-icon">
            <el-icon class="notification-icon">
              <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" data-v-ea893728="">
                <path fill="currentColor"
                  d="M512 512a192 192 0 1 0 0-384 192 192 0 0 0 0 384zm0 64a256 256 0 1 1 0-512 256 256 0 0 1 0 512zm320 320v-96a96 96 0 0 0-96-96H288a96 96 0 0 0-96 96v96a32 32 0 1 1-64 0v-96a160 160 0 0 1 160-160h448a160 160 0 0 1 160 160v96a32 32 0 1 1-64 0z">
                </path>
              </svg>
            </el-icon>
          </div>
          <div class="message-content">
            <div class="message-title">{{ msg.title }}</div>
            <div class="message-text">{{ msg.content }}</div>
            <div class="message-time">{{ formatTime(msg.createTime) }}</div>
          </div>
        </div>

        <!-- 加载状态 -->
        <div v-if="loading" class="loading-more">
          <el-icon class="is-loading">
            <Loading />
          </el-icon>
          <span>加载中...</span>
        </div>

        <!-- 没有更多数据提示 -->
        <div v-else-if="messages.length > 0 && !hasMore" class="no-more">
          <span>没有更多消息了</span>
        </div>

        <!-- 空状态 -->
        <el-empty description="暂无通知" v-if="messages.length <= 0 && !loading" />
      </div>

      <!-- <div class="message-footer">
        <el-button link type="primary" class="view-all">
          查看全部消息
        </el-button>
      </div> -->
    </div>
  </el-popover>
</template>

<style scoped lang="scss">
.message-btn {
  position: relative;
  height: 24px;
  border-radius: 5px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px 7px;
  cursor: pointer;

  border: 1px solid #B6B8B7;
  color: #B6B8B7;
  background: #fff;

  .message-badge {
    position: absolute;
    top: -10px;
    right: -10px;
  }

  &:hover,
  &:active,
  &.is-selected {
    border-color: #4CBAC3;
    color: #4CBAC3;
    background: rgba(76, 186, 195, 0.15);
  }
}

.message-container {
  .message-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    border-bottom: 1px solid #ebeef5;

    .title {
      font-size: 16px;
      font-weight: 500;
      color: #303133;
    }

    .read-all {
      font-size: 13px;
    }
  }

  .message-list {
    max-height: 400px;
    overflow-y: auto;

    .message-item {
      display: flex;
      padding: 16px;
      cursor: pointer;
      transition: background-color 0.3s;
      border-bottom: 1px solid #f0f2f5;

      &:hover {
        background-color: #f5f7fa;
      }

      &.is-read {
        opacity: 0.8;
        background-color: #fafafa;
      }

      .message-icon {
        margin-right: 12px;

        .notification-icon {
          font-size: 20px;
          color: #409eff;
          background: #ecf5ff;
          padding: 8px;
          border-radius: 50%;
        }
      }

      .message-content {
        flex: 1;
        min-width: 0;

        .message-title {
          font-size: 14px;
          color: #303133;
          margin-bottom: 4px;
          font-weight: 500;
        }

        .message-text {
          font-size: 13px;
          color: #606266;
          margin-bottom: 4px;
          line-height: 1.4;
        }

        .message-time {
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .loading-more {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      color: #909399;
      font-size: 14px;

      .el-icon {
        margin-right: 8px;
        animation: rotating 2s linear infinite;
      }

      @keyframes rotating {
        0% {
          transform: rotate(0deg);
        }

        100% {
          transform: rotate(360deg);
        }
      }
    }

    .no-more {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      color: #c0c4cc;
      font-size: 13px;
    }
  }

  .message-footer {
    padding: 8px 16px;
    text-align: center;
    border-top: 1px solid #ebeef5;

    .view-all {
      font-size: 13px;
    }
  }
}

:deep(.el-popover.message-popover) {
  padding: 0;
  --el-popover-padding: 0;
}

:deep(.el-badge__content) {
  transform: translateY(1px);
}
</style>