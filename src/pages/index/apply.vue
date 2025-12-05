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
  rejectResumesJoB,
} from "@/api/resume";
import { getSimpleListAPI } from '@/api/user'

const router = useRouter();
const tableData = ref([]);
const imStore = useIMStore();
const applyStatusList = ref([]);
const { company_name, name, userInfo } = storeToRefs(useAppStore());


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
      await acceptResumesJoB({ orderId: [row.id] });
      ElMessage.success("已设置为录取");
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
        orderId: [row.id],
        reject_reason: reject_reason.value,
      });
      getResumesList();
      ElMessage.success("已标记为不合适");
      break;
  }
};


const loading = ref(false);
async function getResumesList() {
  try {
    loading.value = true;
    const recruitingStatus = applyStatusList.value.find(item => item.label === '待录取');
    const params = {
      pageNo: 1,
      pageSize: 20,
      status: recruitingStatus?.value,
    };
    const res = await getResumesListAPI(params);
    if (res.code == 200) {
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
    }
  } catch (error) {
    console.error('获取简历列表失败:', error);
  } finally {
    loading.value = false;
  }
}


// 获取字典数据
async function getDictData() {
  try {
    // 获取简历状态字典
    const res = await getSimpleListAPI({ type: 'apply_status' });
    if (res.code === 200) {
      applyStatusList.value = res.data;
      await getResumesList();
    }
  } catch (error) {
    console.error("获取字典数据失败:", error);
  }
}

// 初始化
getDictData();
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
