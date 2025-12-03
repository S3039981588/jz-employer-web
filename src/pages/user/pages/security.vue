<script setup>
import { ref, computed } from "vue";
import { useAppStore } from "@/stores/appStore";
import { useRouter } from "vue-router";
import { useIMStore } from "@/stores/im";
import UpdatePhone from './updatePhone.vue';
import UpdatePassword from './updatePassword.vue';
import { ElMessage } from "element-plus";

const userStore = useAppStore();
const phone = computed(() => userStore.userInfo?.phone || "");

const updatePhoneRef = ref();
const updatePasswordRef = ref();

const router = useRouter();
const handleLogout = async () => {
  const imStore = useIMStore();
  await imStore.logout();  // 先退出IM
  userStore.reset();  // 再清除用户信息
  ElMessage.success("退出成功");
  router.replace("/login");
};
</script>

<template>
  <el-card class="flex-1" shadow="never">
    <template #header>
      <span class="title">账号安全</span>
    </template>
    <!-- v-if="userStore.role === 1" -->
    <div class="security-content">
      <div class="security-item" >
        <div class="item-left">
          <span class="item-label">手机号</span>
          <span class="item-value">{{ phone || "未绑定" }}</span>
        </div>
        <el-button type="primary" link @click="updatePhoneRef?.open()"
          >修改</el-button
        >
      </div>

      <div class="security-item">
        <div class="item-left">
          <span class="item-label">登录密码</span>
          <span class="item-value">********</span>
        </div>
        <el-button type="primary" link @click="updatePasswordRef?.open()"
          >修改</el-button
        >
      </div>
    </div>
  </el-card>

  <UpdatePhone
    ref="updatePhoneRef"
    @success="handleLogout"
  />

  <UpdatePassword
    ref="updatePasswordRef"
    @success="handleLogout"
  />
</template>

<style lang="scss" scoped>
.title {
  height: 64px;
  font-size: 20px;
  color: #0d1110;
}

.security-content {
  padding: 20px;

  .security-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 0;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .item-left {
      .item-label {
        font-size: 16px;
        color: #333;
        margin-right: 20px;
      }

      .item-value {
        font-size: 14px;
        color: #666;
      }
    }
  }
}
</style>
