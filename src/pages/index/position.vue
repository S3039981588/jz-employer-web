<script setup>
import { ref } from "vue";
import { ArrowRightBold } from "@element-plus/icons-vue";
import check from "@/pages/position/check.vue";
import { getMyPushPosted } from "@/api/position";
import { getSimpleListAPI } from "@/api/user";
import { useRouter } from "vue-router";

const router = useRouter();
const tableData = ref([]);
const postStatusList = ref([]);
const loading = ref(false);

// 获取数据
async function getList() {
  try {
    loading.value = true;
    // 从字典数据中查找"招聘中"的 value
    const recruitingStatus = postStatusList.value.find(item => item.label === '招聘中');
    const params = {
      pageNo: 1,
      pageSize: 20,
      status: recruitingStatus?.value, // 动态获取招聘中的 value，默认为 "2"
    };
    const res = await getMyPushPosted(params);
    if (res.code === 200) {
      tableData.value = res.data.list;
    }
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
}


async function getDictData() {
  try {
    // 获取简历状态字典
    const postStatusResult = await getSimpleListAPI({ type: 'post_status' });
    if (postStatusResult.code === 200) {
      postStatusList.value = postStatusResult.data;
      // 字典数据加载完成后再获取列表
      await getList();
    }
  } catch (error) {
    console.error("获取字典数据失败:", error);
  }
}


// 刷新数据
async function refresh() {
  await getList();
}

// 创建职位
async function handleDetail(type) {
  router.push({
    path: "/position/detail",
    query: { type },
  });
}

// 初始化
getDictData();
</script>

<template>
  <div class="position-wrapper">
    <div class="position-list">
      <check v-for="item in tableData" :key="item.id" :item="item" @refresh="refresh" />
    </div>
    <div class="view-more">
      <el-button type="primary" plain @click="$router.push('/position')">
        查看更多
        <el-icon class="el-icon--right">
          <ArrowRightBold />
        </el-icon>
      </el-button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.position-wrapper {
  width: 100%;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  transition: box-shadow 0.2s;
  margin-bottom: 20px;
  overflow: hidden;
  padding: 20px;
}

.position-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 16px;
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
//   .position-wrapper {
//     padding: 12px;
//   }
// }

// // 暗色主题适配
// @media (prefers-color-scheme: dark) {
//   .position-wrapper {
//     background: #242424;
//     box-shadow: 0 2px 12px rgba(0, 0, 0, 0.2);

//     &:hover {
//       box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
//     }
//   }
// }</style>
