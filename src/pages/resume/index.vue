<script setup>
import { ref, reactive, watch } from "vue";
import { Search, Download } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import userCard from "@/components/userCard/index.vue";
import {
  acceptResumesJoB,
  getResumesListAPI,
  getResumesNumAPI,
  rejectResumesJoB,
  exportResumesAPI,
} from "@/api/resume";
import { getSimpleListAPI } from '@/api/user'
import dayjs from "dayjs";
import { useRouter } from "vue-router";
import { useIMStore } from "@/stores/im";
import { useAppStore } from "@/stores/appStore";
import { storeToRefs } from "pinia";

const imStore = useIMStore();
const router = useRouter();
const { company_name, name, userInfo } = storeToRefs(useAppStore());

// Tab 切换
const activeTab = ref("");
const applyStatusList = ref([]);
// 性别字典
const genderOptions = ref([]);

// 搜索关键词
const searchKeyword = ref("");

// 筛选条件
const filters = reactive({
  position: "",
  gender: 0,
  sort_order: true,
});

const dateRange = ref([]);
const start_date = ref('');
const end_date = ref('');

// 监听搜索条件变化
watch(
  [() => filters.gender, () => filters.sort_order, () => start_date.value, () => end_date.value],
  () => {
    getResumesList();
  }
);

// 表格数据
const tableData = ref([]);

// 选中的行
const selectedRows = ref([]);

// 分页配置
const pagination = reactive({
  pageNo: 1,
  pageSize: 10,
  total: 0,
});

// 统计数据
const stats = reactive({
  auditing: 0,
  employed: 0,
  rejected: 0,
  total: 0,
});


// 排序选项
const sortOptions = [
  { label: "投递时间降序", value: false },
  { label: "投递时间升序", value: true },
];

// 处理搜索
const handleSearch = () => {
  getResumesList();
};

// 处理分页
const handlePageChange = (page) => {
  getResumesList();
};

// 处理日期变化
const handleDateChange = (val) => {
  if (val) {
    start_date.value = val[0];
    end_date.value = val[1];
  } else {
    start_date.value = null;
    end_date.value = null;
  }
};

// 批量操作
const handleBatchAction = async (type) => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning("请先选择候选人");
    return;
  }

  const actionText = type === "accept" ? "录取" : "放弃";
  let result;
  const orderIds = selectedRows.value.map((item) => item.id);
  if (type === "accept") {
    await ElMessageBox.confirm(
      `确定要${actionText}选中的 ${selectedRows.value.length} 名候选人吗？`,
      "提示",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }
    );
    result = await acceptResumesJoB({ orderIdList: orderIds });
  } else {
    const reject_reason = await ElMessageBox.prompt(
      "请输入不合适原因",
      "不合适",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        inputPlaceholder: "请详细描述不合适原因...",
      }
    );
    result = await rejectResumesJoB({
      orderIdList: orderIds,
      reason: reject_reason.value,
    });
  }
  if (result.code === 200) {
    ElMessage.success(`批量${actionText}操作成功`);
    getResumesNum();
    getResumesList();
  }
};

const handleChat = async (row) => {
  const customData = {
    company_name: company_name.value,
    gender: row.applicant.gender,
    age: row.applicant.birthday,
    job_title: row.job.title,
    job_salary: row.job.salary,
    job_id: row.job.id,
    application_id: row.id,
  };
  const conversationID = `C2C${row.im_id}`;
  imStore.setCurrentConversation(conversationID);
  const messageList = await imStore.getMessageList();

  if (messageList.length === 0) {
    await imStore.sendInformation(
      conversationID,
      "您好，我是招聘负责人，请问您对我们的职位感兴趣吗？"
    );
    // await imStore.setConversationCustomData(customData);
  }
  await imStore.setConversationCustomData(customData);

  router.push({
    path: "/im",
  });
};

// 处理操作按钮点击
const handleAction = async (type, row) => {
  switch (type) {
    case "chat":
      handleChat(row);
      break;
    case "contact":
      ElMessageBox.alert(
        `${row.applicant.phone ? `手机：${row.applicant.phone}` : ""}<br>${row.applicant.occupation ? `职业：${row.applicant.occupation}` : ""
        }`,
        "联系方式",
        {
          dangerouslyUseHTMLString: true,
          confirmButtonText: "确定",
        }
      );
      break;
    case "accept":
      await ElMessageBox.confirm("确定要录取该候选人吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "success",
      });
      await acceptResumesJoB({ orderId: row.id });
      ElMessage.success("已设置为录取");
      getResumesNum();
      getResumesList();
      break;
    case "report":
      const reject_reason = await ElMessageBox.prompt(
        "请输入不合适原因",
        "不合适",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          inputPlaceholder: "请详细描述不合适原因...",
        }
      );
      await rejectResumesJoB({
        orderId: row.id,
        reject_reason: reject_reason.value,
      });
      getResumesNum();
      getResumesList();
      ElMessage.success("已标记为不合适");
      break;
  }
};

// 表格选择变化
const handleSelectionChange = (rows) => {
  selectedRows.value = rows;
};

// 日期选择限制 - 最大90天
const disabledDate = (time) => {
  const start = new Date();
  start.setDate(start.getDate() - 90);
  return time.getTime() < start.getTime();
};

// 处理导出
const handleExport = () => {
  ElMessageBox.confirm("是否导出当前筛选条件下的所有简历数据？", "导出确认", {
    confirmButtonText: "确定导出",
    cancelButtonText: "取消",
    type: "info",
  })
    .then(async () => {
      const params = {
        status: activeTab.value,
        keyword: searchKeyword.value,
        ...(filters.gender !== 0 && { sex: filters.gender }), // 只有选择了具体性别才传sex参数
        isAsc: filters.sort_order,
      };

      // 手动构建URL参数，处理多个同名参数
      const urlParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          urlParams.append(key, value);
        }
      });

      // 添加日期参数 - 使用多个同名参数的形式
      if (start_date.value) {
        urlParams.append('handleDate', dayjs(start_date.value).format("YYYY-MM-DD"));
      }
      if (end_date.value) {
        urlParams.append('handleDate', dayjs(end_date.value).format("YYYY-MM-DD"));
      }

      await exportResumesAPI(urlParams);
    })
    .catch(() => { });
};

async function getResumesNum() {
  const res = await getResumesNumAPI();
  if (res.code === 200) {
    stats.auditing = res.data.auditing;
    stats.employed = res.data.employed;
    stats.rejected = res.data.rejected;
    stats.total = res.data.total;
  }
}
const loading = ref(false);
async function getResumesList() {
  try {
    loading.value = true;

    const params = {
      pageNo: pagination.pageNo,
      pageSize: pagination.pageSize,
      status: activeTab.value,
      keyword: searchKeyword.value,
      ...(filters.gender !== 0 && { sex: filters.gender }), // 只有选择了具体性别才传sex参数
      isAsc: filters.sort_order,
    };

    // 手动构建URL参数，处理多个同名参数
    const urlParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        urlParams.append(key, value);
      }
    });

    // 添加日期参数 - 使用多个同名参数的形式
    if (start_date.value) {
      urlParams.append('handleDate', dayjs(start_date.value).format("YYYY-MM-DD"));
    }
    if (end_date.value) {
      urlParams.append('handleDate', dayjs(end_date.value).format("YYYY-MM-DD"));
    }

    console.log("params", urlParams.toString());
    const res = await getResumesListAPI(urlParams);
    selectedRows.value = [];
    
    // 转换后端数据格式为组件期望的格式
    tableData.value = (res.data.list || []).map(item => ({
      id: item.id,
      status: item.status, // 保持后端原有状态
      created_time: item.createTime,
      im_id: item.customerId, // IM ID 使用客户ID
      applicant: {
        name: item.username,
        phone: item.customerMobile,
        gender: item.sex === 1 ? 'M' : 'F', // 1-男, 2-女
        birthday: item.age, // 年龄
        occupation: item.customerJob,
        avatar: item.avatar // 头像
      },
      job: {
        id: item.postId,
        title: item.postName,
        salary: null // 后端未返回薪资
      },
      reject_reason: item.reason
    }));
    
    pagination.total = res.data.total;
  } catch (error) {
    console.log(error);
    ElMessage.error("获取简历列表失败");
  } finally {
    loading.value = false;
  }
}

// 获取字典数据
async function getDictData() {
  try {
    // 并行获取字典数据
    const [postStatusResult, genderResult] = await Promise.all([
      getSimpleListAPI({ type: 'apply_status' }),
      getSimpleListAPI({ type: 'system_user_sex' })
    ]);

    // 处理简历状态字典
    if (postStatusResult.code === 200) {
      applyStatusList.value = postStatusResult.data;
      activeTab.value = applyStatusList.value[0].value;
    }

    // 处理性别字典
    if (genderResult.code === 200) {
      // 添加“全部”选项
      genderOptions.value = [
        { label: '全部', value: 0 },
        ...genderResult.data
      ];
    }

    // 获取数据
    await getResumesNum();
    await getResumesList();
  } catch (error) {
    console.error("获取字典数据失败:", error);
  }
}

// 初始化
getDictData();
</script>

<template>
  <div class="resume-container">
    <!-- 选项卡 -->
    <div class="resume-header">
      <el-tabs v-model="activeTab" class="resume-tabs" @tab-change="getResumesList">
        <el-tab-pane v-for="(item, index) in applyStatusList" :key="index" :name="item.value">
          <template #label>{{ item.label }} ({{ stats[item.value] || 0 }})</template>
        </el-tab-pane>
        <el-tab-pane name="">
          <template #label>全部 ({{ stats.total || 0 }})</template>
        </el-tab-pane>
      </el-tabs>

      <div class="filter-row">
        <div class="search-box">
          <el-input v-model="searchKeyword" placeholder="请输入姓名或手机号" :prefix-icon="Search" clearable
            @keyup.enter="handleSearch">
            <template #append>
              <el-button type="primary" @click="handleSearch" class="search-button">
                <el-icon>
                  <Search />
                </el-icon>
                <span>搜索</span>
              </el-button>
            </template>
          </el-input>
        </div>
      </div>
    </div>

    <div class="content-wrapper">
      <!-- 搜索和筛选区域 -->
      <div class="filter-section">
        <div class="filter-row">
          <div class="left">
            <!-- <div class="filter-item">
            <el-select v-model="filters.position" placeholder="请选择招聘岗位" clearable class="filter-select">
              <el-option label="全部岗位" value="" />
              <el-option label="高级前端开发工程师" value="frontend" />
              <el-option label="UI设计师" value="ui" />
            </el-select>
          </div> -->

            <div class="filter-item">
              <el-select v-model="filters.gender" placeholder="请选择性别" clearable class="filter-select">
                <el-option v-for="item in genderOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </div>

            <div class="filter-item">
              <el-select v-model="filters.sort_order" placeholder="请选择排序方式" clearable class="filter-select">
                <el-option v-for="item in sortOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </div>

            <div class="filter-item">
              <el-date-picker v-model="dateRange" type="daterange" range-separator="至" start-placeholder="开始日期"
                end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :disabled-date="disabledDate"
                class="date-picker" @change="handleDateChange" />
            </div>
          </div>





          <div class="right">
            <el-button type="primary" @click="handleExport">
              <el-icon>
                <Download />
              </el-icon>导出
            </el-button>
          </div>
          <!-- <div class="action-box">
            <el-button @click="handleExport">
              <el-icon>
                <Download />
              </el-icon>导出
            </el-button>
          </div> -->
        </div>
      </div>

      <!-- 批量操作 -->
      <div class="batch-actions" v-if="activeTab === 'auditing'">
        <div class="left">
          <el-button type="success" :disabled="selectedRows.length === 0" @click="handleBatchAction('accept')">
            <el-icon>
              <Check />
            </el-icon>批量录取
          </el-button>
          <el-button type="danger" :disabled="selectedRows.length === 0" @click="handleBatchAction('reject')">
            <el-icon>
              <Close />
            </el-icon>批量放弃
          </el-button>
          <span class="selection-info" v-if="selectedRows.length > 0">
            已选择 {{ selectedRows.length }} 项
          </span>

          <span class="selection-info"> 数量：{{ pagination.total }} </span>
        </div>
      </div>

      <!-- 数据表格 -->
      <userCard :showReject="activeTab === 'rejected'" v-loading="loading" :tableData="tableData"
        @selection-change="handleSelectionChange" @action="handleAction" />

      <!-- 分页 -->
      <div class="pagination-section">
        <el-pagination v-model:current-page="pagination.pageNo" v-model:page-size="pagination.pageSize"
          :total="pagination.total" :page-sizes="[10, 20, 50, 100]" layout="total, sizes, prev, pager, next, jumper"
          @size-change="handlePageChange" @current-change="handlePageChange" />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.resume-container {
  .resume-header {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #fff;
    padding-right: 20px;
  }

  .resume-tabs {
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

  .filter-section {
    background: #fff;
    border-radius: 8px;
    margin-bottom: 16px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);

    .filter-row {
      padding: 16px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .left {
        display: flex;
        align-items: center;
        gap: 16px;
      }

      &:first-child {
        border-bottom: 1px solid #f0f2f5;
      }

      .search-box {
        width: 360px;
      }

      .action-box {
        margin-left: auto;
        display: flex;
        gap: 12px;

        .el-button {
          .el-icon {
            margin-right: 6px;
          }
        }
      }
    }

    .filter-item {
      display: flex;
      align-items: center;
      white-space: nowrap;

      .label {
        color: #606266;
        margin-right: 8px;
        font-size: 14px;
      }

      .filter-select {
        width: 180px;
      }
    }

    // @media screen and (max-width: 1400px) {
    //   .filter-row {
    //     flex-wrap: wrap;
    //   }

    //   .filter-item {
    //     min-width: calc(50% - 8px);
    //   }
    // }
  }

  .batch-actions {
    background: #fff;
    border-radius: 8px;
    padding: 16px 24px;
    margin-bottom: 16px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
    display: flex;
    justify-content: space-between;
    align-items: center;

    .left {
      display: flex;
      align-items: center;
      gap: 12px;

      .el-button {
        .el-icon {
          margin-right: 6px;
        }
      }

      .selection-info {
        color: #606266;
        font-size: 14px;
      }
    }
  }

  .pagination-section {
    background: #fff;
    border-radius: 8px;
    padding: 16px 24px;
    margin-top: 16px;
    display: flex;
    justify-content: center;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);

    :deep(.el-pagination) {
      button:not(:disabled) {
        background-color: #fff;
        color: #1f2937;
      }

      .el-pager li {
        background-color: #fff;

        &.active {
          background-color: var(--primary-color);
        }
      }
    }
  }
}

.search-box {
  width: 360px;

  :deep(.el-input-group__append) {
    padding: 0;
    border: none;
    background: transparent;

    .search-button {
      height: 100%;
      padding: 0 20px;
      border-radius: 0 4px 4px 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: all 0.3s ease;

      &:hover {
        opacity: 0.9;
        transform: translateY(-1px);
      }

      .el-icon {
        font-size: 16px;
      }

      span {
        font-size: 14px;
      }
    }
  }
}
</style>
