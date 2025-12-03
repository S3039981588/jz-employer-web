<script setup>
import { ref, reactive, onMounted } from "vue";
import createSubAccount from "./createSubAccount.vue";
import {
  getSubAccountList,
  updateSubAccountStatus,
  deleteSubAccount,
} from "@/api/user";
import { ElMessage, ElMessageBox } from "element-plus";

const createSubAccountRef = ref(null);
// 统计数据
// const statistics = reactive({
//     recruitVisits: 0,
//     positionViews: 0,
//     processedResumes: 0,
//     unprocessedResumes: 0,
//     receivedPositions: 0
// })

// 搜索相关
const searchKeyword = ref("");

// 清空搜索关键词并刷新列表
const clearSearchAndRefresh = () => {
  searchKeyword.value = "";
  fetchSubAccountList();
};

// 表格数据
const tableData = ref([]);
const loading = ref(false);

// 备注编辑相关
const remarkDialogVisible = ref(false);
const currentRemark = ref("");
const currentEmployeeId = ref("");

// 获取子账号列表
const fetchSubAccountList = async () => {
  loading.value = true;
  try {
    const result = await getSubAccountList(searchKeyword.value);

    if (result.code === 200) {
      tableData.value = result.data || [];

      // // 更新统计数据
      // if (result.data.statistics) {
      //     statistics.recruitVisits = result.data.statistics.recruit_visits || 0
      //     statistics.positionViews = result.data.statistics.position_views || 0
      //     statistics.processedResumes = result.data.statistics.processed_resumes || 0
      //     statistics.unprocessedResumes = result.data.statistics.unprocessed_resumes || 0
      //     statistics.receivedPositions = result.data.statistics.received_positions || 0
      // }
    } else {
      ElMessage.error(result.message || "获取子账号列表失败");
    }
  } catch (error) {
    console.error("获取子账号列表出错:", error);
    ElMessage.error("获取子账号列表失败");
  } finally {
    loading.value = false;
  }
};

// 处理搜索
const handleSearch = () => {
  fetchSubAccountList();
};

// 处理修改
const handleEdit = (row) => {
  createSubAccountRef.value.showDialog(row);
};

// 添加子账号
const handleAddAccount = () => {
  createSubAccountRef.value.showDialog();
};

// 处理在线状态变更
const handleOnlineStatusChange = async (row) => {
  try {
    let params = {
      id: row.id,
    };
    const result = await updateSubAccountStatus(params);

    if (result.code === 200) {
      ElMessage.success("状态更新成功");
      // 重新获取列表数据
      fetchSubAccountList();
    } else {
      // 如果更新失败，恢复原状态
      row.status = !row.status;
    }
  } catch (error) {
    // 发生错误时恢复原状态
    row.status = !row.status;
    console.error("更新在线状态出错:", error);
    ElMessage.error("状态更新失败");
  }
};

// 处理删除
const handleDelete = (row) => {
  ElMessageBox.confirm("确定删除该子账号吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    const result = await deleteSubAccount({
      id: row.id
    });
    if (result.code === 200) {
      ElMessage.success("删除成功");
      await fetchSubAccountList();
    } else {
      ElMessage.error(result.message || "删除失败");
    }
  });
};

// 页面加载时获取数据
onMounted(() => {
  fetchSubAccountList();
});
</script>

<template>
  <el-card class="flex-1" shadow="never">
    <template #header>
      <div class="card-header">
        <span class="title">子账号管理</span>
        <el-button type="primary" @click="handleAddAccount">创建子账号</el-button>
      </div>
    </template>

    <el-input v-model="searchKeyword" placeholder="搜索登录名/账号" class="search-input">
      <template #append>
        <el-button @click="handleSearch">
          <el-icon>
            <Search />
          </el-icon>
        </el-button>
      </template>
    </el-input>
    <!-- 统计数据 -->
    <!-- <div class="statistics-area">
            <h3>汇总数据</h3>
            <div class="statistics-grid">
                <div class="stat-item">
                    <div class="stat-label">招聘访问量</div>
                    <div class="stat-value">{{ statistics.recruitVisits }}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">职位投递数</div>
                    <div class="stat-value">{{ statistics.positionViews }}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">处理简历数</div>
                    <div class="stat-value">{{ statistics.processedResumes }}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">未处理简历数</div>
                    <div class="stat-value">{{ statistics.unprocessedResumes }}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">职位接取数</div>
                    <div class="stat-value">{{ statistics.receivedPositions }}</div>
                </div>
            </div>
        </div> -->

    <!-- 表格区域 -->
    <div class="table-area">
      <h3>子账号统计</h3>
      <el-table :data="tableData" style="width: 100%" v-loading="loading" element-loading-text="加载中...">
        <el-table-column label="头像" width="80" align="center">
          <template #default="{ row }">
            <el-avatar :size="40" :src="row.avatar">
              {{ row.name?.charAt(0)?.toUpperCase() }}
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column label="客服昵称" prop="nickname" min-width="120" />
        <el-table-column label="账号" prop="mobile" width="120" />
        <el-table-column label="当日接待客户数" prop="todayServeTotal" width="120" align="center" />
        <el-table-column label="备注" width="120">
          <template #default="{ row }">
            <div class="remark-cell">
              <span>{{ row.remark || "暂无备注" }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="在线状态" width="160" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.status" @change="handleOnlineStatusChange(row)" active-text="在线"
              inactive-text="离线" />
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="180" align="center">
          <template #default="{ row }">
            {{ new Date(row.createTime).toLocaleString() }}
          </template>
        </el-table-column>

        <el-table-column fixed="right" label="操作" align="center" width="100">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </el-card>
  <createSubAccount ref="createSubAccountRef" @refresh="clearSearchAndRefresh" />

  <!-- 备注编辑弹窗 -->
  <el-dialog v-model="remarkDialogVisible" title="编辑备注" width="500px">
    <el-form>
      <el-form-item label="备注">
        <el-input v-model="currentRemark" type="textarea" :rows="3" placeholder="请输入备注信息（最多10个字符）" maxlength="10"
          show-word-limit />
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="remarkDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRemark">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.search-input {
  width: 200px;
  margin-bottom: 20px;
}

.search-area {
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;

  .title {
    font-size: 20px;
    font-weight: 500;
    color: #0d1110;
  }
}

.statistics-area {
  margin-bottom: 24px;

  h3 {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
    margin: 0 0 16px 0;
  }

  .statistics-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 16px;
    background: #fff;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);

    .stat-item {
      text-align: center;

      .stat-label {
        font-size: 14px;
        color: #606266;
        margin-bottom: 8px;
      }

      .stat-value {
        font-size: 24px;
        color: #303133;
        font-weight: 500;
      }
    }
  }
}

.table-area {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);

  h3 {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
    margin: 0 0 16px 0;
  }
}

:deep(.el-card) {
  border: none;

  .el-card__body {
    padding: 20px;
  }
}

:deep(.el-table) {
  --el-table-border-color: #ebeef5;
  --el-table-header-bg-color: #f5f7fa;
}

.remark-cell {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
