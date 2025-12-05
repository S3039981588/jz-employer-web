<template>
  <!-- 数据表格 -->
  <div class="table-section">
    <el-table :data="tableData" style="width: 100%" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" />

      <el-table-column label="应聘者" min-width="200">
        <template #default="{ row }">
          <div class="candidate-info">
            <el-avatar :size="40" :src="row.applicant.avatar">
              {{ row.applicant.name.charAt(0) }}
            </el-avatar>
            <div class="info-detail">
              <div class="name">{{ row.applicant.name }}</div>
              <div class="meta">
                {{ row.applicant.gender === "F" ? "女" : "男" }} ·
                {{ row.applicant.birthday }}岁 ·
                {{ row.applicant.occupation }}
                <!-- {{ getStatus(row.status) }} -->
              </div>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="应聘职位" min-width="200">
        <template #default="{ row }">
          {{ row.job.title || "-" }}
        </template>
      </el-table-column>

      <el-table-column label="投递时间" prop="created_time" width="180">
        <template #default="{ row }">
          {{ dayjs(row.created_time).format("YYYY-MM-DD HH:mm:ss") }}
        </template>
      </el-table-column>

      <el-table-column label="联系方式" width="180">
        <template #default="{ row }">
          {{ row.applicant.phone }}
        </template>
      </el-table-column>
      <el-table-column label="不合适原因" prop="reject_reason" width="180" key="reject_reason" v-if="showReject" />


      <el-table-column label="操作" width="340" fixed="right">
        <template #default="{ row }">
          <!-- <el-button type="primary" link @click="handleAction('chat', row)">
            在线联系
          </el-button> -->
          <!-- <el-button 
            class="custom-btn contact-btn" 
            @click="handleAction('contact', row)"
          >
            联系方式
          </el-button> -->
          <el-button class="custom-btn accept-btn" @click="handleAction('accept', row)" v-if="row.status === 'pending' || row.status === 'auditing'">
            合适
          </el-button>
          <el-button class="custom-btn reject-btn" @click="handleAction('report', row)" v-if="row.status === 'pending' || row.status === 'auditing'">
            不合适
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import dayjs from "dayjs";

const { tableData = [], showReject = false } = defineProps(["tableData", "showReject"]);
const emit = defineEmits(["selection-change", "action"]);

const handleSelectionChange = (selection) => {
  emit("selection-change", selection);
};
function getStatus(status) {
  const kv = {
    pending: "待录取",
    accepted: "已录取",
    rejected: "已拒绝",
  };
  return kv[status];
}
const handleAction = (action, row) => {
  emit("action", action, row);
};
</script>

<style scoped lang="scss">
.table-section {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);

  :deep(.el-table) {
    .el-table__header {
      th {
        background: #f8fafc;
        font-weight: 600;
        color: #1f2937;
        padding: 12px 0;

        &.is-leaf {
          border-bottom: 1px solid #e5e7eb;
        }
      }
    }

    .el-table__row {
      td {
        padding: 16px 0;
      }

      &:hover {
        td {
          background: #f8fafc;
        }
      }
    }
  }

  .candidate-info {
    display: flex;
    align-items: center;
    gap: 12px;

    .el-avatar {
      background: var(--primary-color);
      color: #fff;
      font-size: 16px;
      border: 2px solid #fff;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;

      &:hover {
        transform: scale(1.05);
      }
    }

    .info-detail {
      .name {
        font-size: 14px;
        font-weight: 500;
        color: #1f2937;
        margin-bottom: 4px;
      }

      .meta {
        font-size: 13px;
        color: #6b7280;
      }
    }
  }
}

.custom-btn {
  height: 32px;
  padding: 0 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 400;
  border: none;
  margin-right: 12px;
  transition: all 0.2s ease;

  &:hover {
    opacity: 0.9;
  }

  &.contact-btn {
    background-color: #E6F3FF;
    color: #2F54EB;
  }

  &.accept-btn {
    background-color: #E6FFF1;
    color: #4BB560;
  }

  &.reject-btn {
    background-color: #FFF2F0;
    color: #FF4D4F;
  }
}
</style>
