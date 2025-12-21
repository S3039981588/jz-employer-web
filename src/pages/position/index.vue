<script setup>
import { ref, watch } from "vue";
import { Search, Plus, Message } from "@element-plus/icons-vue";
import check from "./check.vue";
import Pagination from "@/components/Pagination.vue";
import { getMyPushPosted, getMyPushPostedCount } from "@/api/position";
import { useRouter } from "vue-router";
import { getSimpleListAPI } from "@/api/user";

const router = useRouter();

// 状态定义
const currentTable = ref("");
const currentTab = ref("");
const searchKeyword = ref("");
const tableData = ref([]);
const queryParams = ref({
  pageNo: 1,
  pageSize: 10,
});
const total = ref(0);
const statusCounts = ref({});

// 监听 tab 切换
watch([currentTable, currentTab], async () => {
  queryParams.value.pageNo = 1;
  await getList();
  await getCount();
});

// 处理搜索
const handleSearch = async () => {
  queryParams.value.pageNo = 1;
  await getList();
};

// 处理分页变化
const handleCurrentChange = async ({ pageNo, pageSize }) => {
  queryParams.value.pageNo = pageNo;
  queryParams.value.pageSize = pageSize;
  await getList();
};

// 获取数据
async function getList() {
  try {
    const params = {
      cate: currentTab.value,
      status: currentTable.value,
      name: searchKeyword.value,
      pageNo: queryParams.value.pageNo,
      pageSize: queryParams.value.pageSize,
    };
    const result = await getMyPushPosted(params);
    if (result.code === 200) {
      tableData.value = result.data.list;
      total.value = result.data.total;
    }
  } catch (error) {
    console.error("获取数据失败:", error);
  }
}

// 获取总数
async function getCount() {
  try {
    const params = {
      cate: currentTab.value,
    };
    const result = await getMyPushPostedCount(params);
    if (result.code === 200) {
      statusCounts.value = result.data;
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

// 获取字典表数据
const jobCateList = ref([]);
const postStatusList = ref([]);

async function getDictData() {
  try {
    // 获取职位分类字典
    const jobCateResult = await getSimpleListAPI({ type: 'job_cate' });
    if (jobCateResult.code === 200) {
      jobCateList.value = jobCateResult.data;
      currentTab.value = jobCateList.value[0].value;
    }

    // 获取职位状态字典
    const postStatusResult = await getSimpleListAPI({ type: 'post_status' });
    if (postStatusResult.code === 200) {
      postStatusList.value = postStatusResult.data;
      currentTable.value = postStatusList.value[0].value;
    }
  } catch (error) {
    console.error("获取字典数据失败:", error);
  }
}

// 初始化
getDictData();
getList();
getCount();
</script>

<template>
  <div class="position-container container">
    <div class="position-top">
      <el-tabs class="position-top-tabs" v-model="currentTab">
        <el-tab-pane v-for="(item, index) in jobCateList" :key="index" :label="item.label" :name="item.value" />
      </el-tabs>
    </div>
    <!-- 选项卡 -->
    <div class="position-header">
      <el-tabs v-model="currentTable" class="position-tabs">
        <el-tab-pane v-for="(item, index) in postStatusList" :key="index" :label="item.label" :name="item.value">
          <template #label> {{ item.label }} ({{ statusCounts[item.value] || 0 }}) </template>
        </el-tab-pane>
        <!-- <el-tab-pane label="全部" name="all">
          <template #label> 全部 ({{ statusCounts.total || 0 }}) </template>
        </el-tab-pane> -->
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

    <Pagination :total="total" :page-size="queryParams.pageSize" :current-page="queryParams.pageNo"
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
