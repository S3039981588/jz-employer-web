<script setup>
import { ref, reactive, onMounted } from "vue";
import {
  User,
  DataLine,
  Coin,
  Wallet,
  Money,
  TrendCharts,
  InfoFilled,
} from "@element-plus/icons-vue";
import { getRecruiterStatsListAPI } from "@/api/points";

import signUp from "@/assets/image/points/signUp.png";
import signUpTotal from "@/assets/image/points/signUp_total.png";
import remaining from "@/assets/image/points/remaining.png";
import consume from "@/assets/image/points/consume.png";
import consume_total from "@/assets/image/points/consume_total.png";

import new_message from '@/assets/icon/new_message.png';
// 统计数据
const statistics = ref({});

// 岗位列表数据
const positionList = ref([]);

// 分页配置
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 2,
});

// 处理分页大小变化
const handleSizeChange = (size) => {
  pagination.pageSize = size;
  getRecruiterStatsList();
};

// 处理页码变化
const handleCurrentChange = (page) => {
  pagination.page = page;
  getRecruiterStatsList();
};

// 获取数据
const loading = ref(false);
async function getRecruiterStatsList() {
  try {
    loading.value = true;
    const params = {
      ...pagination,
    };
    const res = await getRecruiterStatsListAPI(params);
    console.log(res);

    if (res.data) {
      positionList.value = res.data.job_stats || [];
      pagination.total = res.data.page_info.total_jobs || 0;
      statistics.value = res.data.summary;
    }
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  getRecruiterStatsList();
});
</script>

<template>
  <div class="container">
    <!-- 顶部统计数据 -->
    <div class="statistics-row">
      <div class="stat-item">
        <el-image :src="signUp" class="stat-icon" />
        <div class="stat-content">
          <div class="stat-label">当日报名</div>
          <div class="stat-value">{{ statistics.today_apply_count }}</div>
        </div>
      </div>
      <div class="stat-item">
        <el-image :src="signUpTotal" class="stat-icon" />

        <div class="stat-content">
          <div class="stat-label">累计报名</div>
          <div class="stat-value">{{ statistics.total_apply_count }}</div>
        </div>
      </div>
      <div class="stat-item">
        <el-image :src="signUpTotal" class="stat-icon" />

        <div class="stat-content">
          <div class="stat-label">
          总剩余点数
          <el-tooltip content="点数与人民币比例 10:1" placement="top">
            <el-icon class="info-icon"><InfoFilled /></el-icon>
          </el-tooltip>
        </div>
          <div class="stat-value">{{ statistics.total_points_balance }}</div>
        </div>
      </div>
      <div class="stat-item">
        <el-image :src="consume" class="stat-icon" />
        <div class="stat-content">
          <div class="stat-label">您当日消费</div>
          <div class="stat-value">{{ statistics.today_points_used }}</div>
        </div>
      </div>
      <div class="stat-item">
        <el-image :src="consume_total" class="stat-icon" />

        <div class="stat-content">
          <div class="stat-label">您累计消费</div>
          <div class="stat-value">{{ statistics.total_points_used }}</div>
        </div>
      </div>
    </div>

    <!-- 岗位列表 -->
    <div class="position-list">
      <div class="section-title">岗位报名消耗统计({{ pagination.total }})</div>

      <div v-for="(position, index) in positionList" :key="index" class="position-item">
        <div class="position-header">
          <div class="position-dot"></div>
          <div class="position-name">岗位：{{ position.job_title }}</div>
          <div class="position-points">
            报名点数值：{{ position.apply_cost }}
          </div>
        </div>

        <div class="position-stats">
          <div class="stat-group">
            <div class="stat-label">招聘人数</div>
            <div class="stat-value">{{ position.fake_apply_count }}</div>
          </div>
          <div class="stat-group">
            <div class="stat-label">当日报名</div>
            <div class="stat-value">{{ position.today_apply_count }}</div>
          </div>
          <div class="stat-group">
            <div class="stat-label">当日消费</div>
            <div class="stat-value">{{ position.today_points_used }}</div>
          </div>
          <div class="stat-group">
            <div class="stat-label">累计报名</div>
            <div class="stat-value">{{ position.total_apply_count }}</div>
          </div>
          <div class="stat-group">
            <div class="stat-label">累计消费</div>
            <div class="stat-value">{{ position.total_points_used }}</div>
          </div>
        </div>
      </div>

      <!-- 分页 -->
      <div class="pagination-section" v-if="positionList.length > 0">
        <el-pagination v-model:current-page="pagination.page" v-model:page-size="pagination.pageSize"
          :total="pagination.total" :page-sizes="[10, 20, 50, 100]" layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange" @current-change="handleCurrentChange" />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.container {
  padding: 24px;

  .statistics-row {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 16px;
    margin-bottom: 20px;

    .stat-item {
      padding: 20px;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      background: #FFFFFF;
      box-shadow: 0px 3px 6px 1px rgba(0, 0, 0, 0.08);
      border-radius: 6px;

      .stat-icon {
        width: 42px;
        height: 42px;
        margin-right: 11px;
      }

      .stat-content {
        flex: 1;

        .stat-label {
          font-size: 14px;
          color: #606266;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          gap: 6px;

          .info-icon {
            font-size: 12px;
            color: #909399;
            cursor: help;
            transition: color 0.2s;

            &:hover {
              color: #409EFF;
            }
          }
        }

        .stat-value {
          font-weight: 600;
          font-size: 20px;
          color: #534F59;
        }
      }
    }
  }

  .position-list {
    background: var(--el-bg-color);
    border-radius: 12px;
    padding: 24px;
    box-shadow: var(--el-box-shadow-light);

    .section-title {
      font-size: 18px;
      font-weight: 600;
      color: var(--el-text-color-primary);
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--el-border-color-light);
    }

    .position-item {
      background: var(--el-fill-color-blank);
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 20px;
      transition: all 0.3s ease;
      border: 1px solid var(--el-border-color-lighter);

      &:hover {
        background: var(--el-fill-color-light);
        border-color: var(--el-border-color);
      }

      &:last-child {
        margin-bottom: 0;
      }

      .position-header {
        display: flex;
        align-items: center;
        margin-bottom: 20px;

        .position-dot {
          width: 10px;
          height: 10px;
          background: var(--el-color-primary);
          border-radius: 50%;
          margin-right: 12px;
          box-shadow: 0 0 0 4px var(--el-color-primary-light-9);
        }

        .position-name {
          flex: 1;
          font-weight: 500;
          color: var(--el-text-color-primary);
          font-size: 16px;
        }

        .position-points {
          color: var(--el-color-success);
          font-size: 15px;
          font-weight: 500;
          background: var(--el-color-success-light-9);
          padding: 6px 12px;
          border-radius: 6px;
        }
      }

      .position-stats {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 20px;

        .stat-group {
          text-align: center;
          padding: 16px;
          background: var(--el-bg-color);
          border-radius: 8px;
          transition: all 0.3s ease;
          border: 1px solid var(--el-border-color-lighter);

          &:hover {
            transform: translateY(-2px);
            box-shadow: var(--el-box-shadow-light);
            border-color: var(--el-color-primary-light-7);
          }

          .stat-label {
            color: var(--el-text-color-secondary);
            font-size: 14px;
            margin-bottom: 8px;
          }

          .stat-value {
            font-size: 20px;
            font-weight: 600;
            color: var(--el-text-color-primary);
            line-height: 1.4;
          }
        }
      }
    }
  }

  .pagination-section {
    margin-top: 24px;
    display: flex;
    justify-content: center;

    :deep(.el-pagination) {
      .el-pagination__total {
        font-size: 14px;
      }

      .el-pagination__sizes {
        margin-left: 16px;
      }

      button {
        background-color: var(--el-bg-color);
        border: 1px solid var(--el-border-color);
        border-radius: 4px;

        &:hover {
          color: var(--el-color-primary);
          border-color: var(--el-color-primary);
        }

        &:disabled {
          background-color: var(--el-fill-color-light);
          border-color: var(--el-border-color);
        }
      }

      .el-pager li {
        background-color: var(--el-bg-color);
        border: 1px solid var(--el-border-color);
        border-radius: 4px;
        margin: 0 4px;
        min-width: 32px;

        &:hover {
          color: var(--el-color-primary);
          border-color: var(--el-color-primary);
        }

        &.active {
          background-color: var(--el-color-primary);
          border-color: var(--el-color-primary);
          color: var(--el-color-white);
        }
      }
    }
  }
}
</style>
