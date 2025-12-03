<script setup>
import { ref, watch } from "vue";
import { Search, Plus, Message } from "@element-plus/icons-vue";
import check from "./check.vue";
import Pagination from "@/components/Pagination.vue";
import { getMyPushPosted, getMyPushPostedCount } from "@/api/position";
import { useRouter } from "vue-router";

const router = useRouter();

// 状态定义
const currentTable = ref("recruiting");
const currentTab = ref("true");
const searchKeyword = ref("");
const tableData = ref([]);
const allData = ref([]); // 存储所有数据
const queryParams = ref({
  page: 1,
  size: 10,
});
const total = ref(0);
const statusCounts = ref({
  recruiting: 0,
  ended: 0,
  pending: 0,
  rejected: 0,
  paused: 0,
});

// 监听 tab 切换
watch([currentTable, currentTab], async () => {
  queryParams.value.page = 1;
  await getList();
  await getCount();
});

// 处理搜索
const handleSearch = async () => {
  queryParams.value.page = 1;
  await getList();
};

// 处理分页变化
const handleCurrentChange = ({ page, pageSize }) => {
  queryParams.value.page = page;
  queryParams.value.size = pageSize;
  filterData();
};

// 过滤数据
const filterData = () => {
  let filteredData = [...allData.value];

  // 根据搜索关键词过滤
  if (searchKeyword.value) {
    filteredData = filteredData.filter((item) =>
      item.title?.includes(searchKeyword.value)
    );
  }

  // 更新总数
  total.value = filteredData.length;

  // 计算分页数据
  const start = (queryParams.value.page - 1) * queryParams.value.size;
  const end = start + queryParams.value.size;

  tableData.value = filteredData.slice(start, end);
};

// 获取数据
async function getList() {
  try {
    const params = {
      status: currentTable.value,
      unlimited_location: currentTab.value,
    };
    const result = await getMyPushPosted(params);
    if (result.code === 200) {
      allData.value = result.data.jobs;
      filterData();
    }
  } catch (error) {
    console.error("获取数据失败:", error);
  }
}

// 获取总数
async function getCount() {
  try {
    const params = {
      unlimited_location: currentTab.value,
    };
    const result = await getMyPushPostedCount(params);
    if (result.code === 200) {
      statusCounts.value = result.data.personal_counts;
    }
  } catch (error) {
    console.error("获取总数失败:", error);
  }
}

// 刷新数据
async function refresh() {
  await getList();
  await getCount();
}

// 创建职位
async function handleDetail(type) {
  router.push({
    path: "/position/detail",
    query: { type },
  });
}

// 初始化
getList();
getCount();
</script>

<template>
  <div class="position-container container">
    <div class="position-top">
      <el-tabs class="position-top-tabs" v-model="currentTab">
        <el-tab-pane label="线上岗位" name="true" />
        <el-tab-pane label="线下岗位" name="false" />
      </el-tabs>
    </div>
    <!-- 选项卡 -->
    <div class="position-header">
      <el-tabs v-model="currentTable" class="position-tabs">
        <el-tab-pane label="招聘中" name="recruiting">
          <template #label> 招聘中 ({{ statusCounts.recruiting }}) </template>
        </el-tab-pane>
        <el-tab-pane label="已结束" name="ended">
          <template #label> 已结束 ({{ statusCounts.ended }}) </template>
        </el-tab-pane>
        <el-tab-pane label="审核中" name="pending">
          <template #label> 审核中 ({{ statusCounts.pending }}) </template>
        </el-tab-pane>
        <el-tab-pane label="审核驳回" name="rejected">
          <template #label> 审核驳回 ({{ statusCounts.rejected }}) </template>
        </el-tab-pane>
        <el-tab-pane label="暂停中" name="paused">
          <template #label> 暂停中 ({{ statusCounts.paused }}) </template>
        </el-tab-pane>
      </el-tabs>

      <div class="filter-row">
        <div class="search-box">
          <el-input v-model="searchKeyword" placeholder="请输入标题" :prefix-icon="Search" clearable @input="handleSearch">
          </el-input>
        </div>
        <div class="action-buttons">
          <el-button @click="$router.push('/user/contactManagement')">
            <el-icon>
              <Message />
            </el-icon>
            联系方式管理
          </el-button>
          <el-button type="primary" @click="handleDetail('create')">
            <el-icon>
              <Plus />
            </el-icon>
            创建职位
          </el-button>
        </div>
      </div>
    </div>

    <div class="position-list">
      <check v-for="item in tableData" :key="item.id" :item="item" @refresh="refresh" />
    </div>

    <Pagination :total="total" :page-size="queryParams.size" :current-page="queryParams.page"
      @change="handleCurrentChange" />
  </div>
</template>

<style lang="scss" scoped>
.position-container {
  .position-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-radius: 8px;
    margin-bottom: 20px;

    .position-top-tabs {
      flex: 1;
    }
  }

  .position-header {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #fff;
    padding-right: 20px;
    margin-bottom: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);

    .position-tabs {
      :deep(.el-tabs__header) {
        margin-bottom: 0;
        padding: 12px 0;
      }

      :deep(.el-tabs__nav-wrap::after) {
        height: 0;
      }

      :deep(.el-tabs__item) {
        font-size: 15px;
        padding: 0 24px;
        height: 40px;
        line-height: 40px;

        &.is-active {
          font-weight: 600;
        }
      }
    }

    .filter-row {
      display: flex;
      align-items: center;
      gap: 16px;

      .search-box {
        width: 240px;
      }

      .action-buttons {
        display: flex;
        align-items: center;
        gap: 12px;

        .el-button {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 8px 16px;
          font-size: 14px;
          border-radius: 4px;
          transition: all 0.3s ease;

          &:hover {
            transform: translateY(-1px);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          }

          .el-icon {
            font-size: 16px;
          }
        }
      }
    }
  }

  .position-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
}
</style>
