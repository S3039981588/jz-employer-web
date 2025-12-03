<script setup>
import { ref } from 'vue'

const tasks = ref([
  {
    id: '202411106013018',
    progress: 100,
    status: '已完成',
    downloadUrl: '#'
  },
  {
    id: '202411106013018',
    progress: 100,
    status: '已完成',
    downloadUrl: '#'
  },
  {
    id: '202411106013018',
    progress: 100,
    status: '已完成',
    downloadUrl: '#'
  }
])

const handleDownload = (task) => {
  // TODO: 实现下载逻辑
  console.log('下载任务：', task.id)
}
</script>

<template>
  <el-popover
    placement="bottom-end"
    :width="400"
    trigger="click"
    popper-class="export-popover"
  >
    <template #reference>
      <el-button plain>导出</el-button>
    </template>

    <div class="export-container">
      <div class="export-header">
        <h3>导出任务</h3>
      </div>

      <div class="task-list">
        <div
          v-for="task in tasks"
          :key="task.id"
          class="task-item"
        >
          <div class="task-info">
            <div class="task-id">报名{{ task.id }}</div>
            <div class="task-progress">
              <el-progress
                :percentage="task.progress"
                :show-text="false"
                :stroke-width="4"
                status="success"
              />
            </div>
            <div class="task-status">{{ task.status }}</div>
          </div>
          <div class="task-action">
            <el-button
              type="primary"
              link
              @click="handleDownload(task)"
            >
              下载
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </el-popover>
</template>

<style scoped lang="scss">
.export-container {
  .export-header {
    padding: 12px 16px;
    border-bottom: 1px solid #ebeef5;

    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 500;
      color: #303133;
    }
  }

  .task-list {
    max-height: 300px;
    overflow-y: auto;

    .task-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      border-bottom: 1px solid #ebeef5;

      &:last-child {
        border-bottom: none;
      }

      .task-info {
        flex: 1;
        margin-right: 16px;

        .task-id {
          font-size: 14px;
          color: #303133;
          margin-bottom: 8px;
        }

        .task-progress {
          width: 200px;
          margin-bottom: 8px;
        }

        .task-status {
          font-size: 13px;
          color: #67c23a;
        }
      }

      .task-action {
        .el-button {
          padding: 4px 0;
        }
      }
    }
  }
}

:deep(.el-popover.export-popover) {
  padding: 0;
  --el-popover-padding: 0;
}

:deep(.el-progress-bar__inner) {
  transition: all 0.3s ease;
}
</style>