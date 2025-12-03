<script setup>
import { onMounted, watch, computed, nextTick } from "vue";
import { useIMStore } from "@/stores/im";
import { useAppStore } from "@/stores/appStore";
import { getLoginSig } from "@/api/im";

const imStore = useIMStore();
const appStore = useAppStore();

// 是否正在尝试连接IM（防止重复连接）
let isConnecting = false;

// 创建计算属性来监听IM登录所需的数据
const canLoginIM = computed(() => {
  return !!(
    imStore.userID &&
    imStore.userSig &&
    !imStore.isLogin &&
    !isConnecting
  );
});

// 检查用户是否已登录（有token）
const isUserLoggedIn = computed(() => {
  return !!appStore.token;
});

// IM自动登录函数
const attemptIMLogin = async () => {
  if (!canLoginIM.value || isConnecting) {
    return;
  }

  isConnecting = true;

  try {
    console.log("🔄 尝试自动登录IM:", {
      userID: imStore.userID,
      userSig: !!imStore.userSig,
      isLogin: imStore.isLogin,
      isConnecting,
    });

    await imStore.login(imStore.userID, imStore.userSig);
    console.log("✅ 全局自动登录IM成功");
  } catch (e) {
    console.error("❌ 全局自动登录IM失败", e);
    // 登录失败时，清除已存储的无效数据，重新获取
    if (isUserLoggedIn.value) {
      console.log("🔄 登录失败，尝试重新获取IM登录信息");
      try {
        await fetchIMLoginInfo();
      } catch (error) {
        console.error("❌ 重新获取IM登录信息也失败", error);
      }
    }
  } finally {
    isConnecting = false;
  }
};

// 获取IM登录信息
const fetchIMLoginInfo = async () => {
  if (!isUserLoggedIn.value) {
    console.log("⚠️ 用户未登录，跳过获取IM登录信息");
    return;
  }

  try {
    console.log("🔄 开始获取IM登录信息");
    await getLoginSig();
    console.log("✅ IM登录信息获取成功");
  } catch (e) {
    console.error("❌ 获取IM登录信息失败", e);
    throw e;
  }
};

// 重置IM状态（页面刷新后TIM实例需要重新初始化）
const resetIMStateAfterRefresh = () => {
  console.log("🔄 检查页面刷新状态", {
    isLogin: imStore.isLogin,
    isSDKReady: imStore.isSDKReady,
    hasUserID: !!imStore.userID,
    hasUserSig: !!imStore.userSig,
  });

  // 页面刷新后，即使store中显示已登录，TIM实例实际上已丢失
  // 需要重置这些状态以触发重新登录
  if (imStore.isLogin) {
    console.log("🔄 检测到页面刷新，重置IM登录状态");
    imStore.isLogin = false;
    imStore.isSDKReady = false;
  }
};

// 初始化IM连接的完整流程
const initializeIMConnection = async () => {
  console.log("🚀 开始初始化IM连接流程");

  try {
    // 1. 重置页面刷新后的状态
    resetIMStateAfterRefresh();

    // 2. 检查用户登录状态
    if (!isUserLoggedIn.value) {
      console.log("⚠️ 用户未登录，跳过IM初始化");
      return;
    }

    // 3. 检查是否需要获取IM登录信息
    if (!imStore.userID || !imStore.userSig) {
      console.log("🔄 缺少IM登录信息，开始获取");
      await fetchIMLoginInfo();
    }

    // 4. 等待一个tick确保状态更新完成
    await nextTick();

    // 5. 尝试登录IM
    if (canLoginIM.value) {
      console.log("✅ IM登录条件满足，开始登录");
      await attemptIMLogin();
    } else {
      console.log("⚠️ IM登录条件不满足", {
        hasUserID: !!imStore.userID,
        hasUserSig: !!imStore.userSig,
        isLogin: imStore.isLogin,
        isConnecting,
      });
    }
  } catch (error) {
    console.error("❌ IM连接初始化失败", error);
  }
};

// 监听IM登录条件变化
watch(
  canLoginIM,
  async (newValue) => {
    if (newValue) {
      console.log("🔔 检测到IM登录条件满足，开始自动登录");
      await nextTick();
      attemptIMLogin();
    }
  },
  { immediate: false }
); // 不立即执行，避免重复调用

// 监听用户登录状态变化
watch(isUserLoggedIn, async (newValue) => {
  if (newValue) {
    console.log("🔔 检测到用户登录状态变化，重新初始化IM");
    await initializeIMConnection();
  } else {
    console.log("🔔 用户已登出，清理IM状态");
    if (imStore.isLogin) {
      await imStore.logout();
    }
  }
});

onMounted(async () => {
  console.log("🚀 App组件挂载", {
    userLoggedIn: isUserLoggedIn.value,
    hasUserID: !!imStore.userID,
    hasUserSig: !!imStore.userSig,
    isIMLogin: imStore.isLogin,
    isSDKReady: imStore.isSDKReady,
  });

  // 初始化IM连接
  await initializeIMConnection();
});
</script>

<template>
  <RouterView />
</template>

<style scoped></style>
