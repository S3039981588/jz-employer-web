<script setup>
import { ref, reactive } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { useRouter } from "vue-router";
import { useIMStore } from "@/stores/im";
import { useAppStore } from "@/stores/appStore";
import { storeToRefs } from "pinia";
import userCard from "@/components/userCard/index.vue";
import { ArrowRightBold } from "@element-plus/icons-vue";
import {
  acceptResumesJoB,
  getResumesListAPI,
  getResumesNumAPI,
  rejectResumesJoB,
} from "@/api/resume";

const router = useRouter();
const tableData = ref([]);
const imStore = useIMStore();
const { company_name, name, userInfo } = storeToRefs(useAppStore());

// 统计数据
const stats = reactive({
  pending: 0,
  accepted: 0,
  rejected: 0,
  total: 0,
});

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
      await acceptResumesJoB({ application_ids: [row.id] });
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
        application_ids: [row.id],
        reject_reason: reject_reason.value,
      });
      getResumesNum();
      getResumesList();
      ElMessage.success("已标记为不合适");
      break;
  }
};

async function getResumesNum() {
  const res = await getResumesNumAPI();
  if (res.code === 200) {
    stats.pending = res.data.status_counts.auditing;
    stats.accepted = res.data.status_counts.employed;
    stats.rejected = res.data.status_counts.rejected;
    stats.total = res.data.status_counts.total;
  }
}

const loading = ref(false);
async function getResumesList() {
  try {
    loading.value = true;
    const params = {
      page: 1,
      pageSize: 30,
      status: "pending",
      sort_order: "newest"
    };
    const res = await getResumesListAPI(params);
    tableData.value = res.data.list;
  } catch (error) {
    console.log(error);
    ElMessage.error("获取简历列表失败");
  } finally {
    loading.value = false;
  }
}

// 初始化
getResumesNum();
getResumesList();
</script>

<template>
  <div class="apply-container">
    <userCard v-loading="loading" :tableData="tableData" @action="handleAction" />

    <div class="view-more">
      <el-button type="primary" plain @click="$router.push('/resume')">
        查看更多
        <el-icon class="el-icon--right">
          <ArrowRightBold />
        </el-icon>
      </el-button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.apply-container {
  width: 100%;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  transition: box-shadow 0.2s;
  margin-bottom: 20px;
  overflow: hidden;
  padding: 20px;
}

.view-more {
  display: flex;
  justify-content: center;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;

  .el-button {
    padding: 8px 20px;
    font-size: 14px;
    border-radius: 4px;
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .el-icon {
      margin-left: 4px;
      font-size: 12px;
      transition: transform 0.2s;
    }

    &:hover .el-icon {
      transform: translateX(2px);
    }
  }
}

// // 响应式
// @media screen and (max-width: 768px) {
//   .apply-container {
//     padding: 12px;
//   }
// }

// // 暗色主题适配
// @media (prefers-color-scheme: dark) {
//   .apply-container {
//     background: #242424;
//     box-shadow: 0 2px 12px rgba(0, 0, 0, 0.2);

//     &:hover {
//       box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
//     }
//   }
// }</style>
