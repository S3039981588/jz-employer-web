<template>
  <div class="container pt-10 flex">
    <RouterView />
    <div class="w-6"></div>
    <div class="menu-list">
      <router-link
        :to="item.path"
        class="menu-item"
        v-for="item in data"
        active-class="active"
      >
        {{ item.label }}
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { useAppStore } from "@/stores/appStore";
import { computed } from "vue";

const appStore = useAppStore();

const data = computed(() => {
  if (appStore.level === 0) {
    return [
      { label: "个人信息", path: "/user/info" },
      { label: "子账号管理", path: "/user/subAccount" },
      { label: "账号安全", path: "/user/security" },
      { label: "联系方式管理", path: "/user/contactManagement" },
    ];
  } else {
    return [
      { label: "个人信息", path: "/user/info" },
    ];
  }
});
// ...existing code...
</script>

<style scoped lang="scss">
.menu-title {
  display: flex;
  align-items: center;
  margin-bottom: 32px;
  padding-left: 24px;
}

.menu-list {
  margin-left: auto;
  background: #ffffff;
  border-radius: 12px;
  width: 280px;
  min-width: 280px;
  padding: 24px;
}

.menu-item {
  font-size: 18px;
  color: #222;
  margin-bottom: 32px;
  cursor: pointer;
  transition: color 0.2s;
  position: relative;
  text-decoration: none;
  display: flex;
}

.active {
  color: var(--el-color-primary);

  &::before {
    content: "";
    width: 4px;
    height: 24px;
    background: var(--el-color-primary);
    border-radius: 2px;
    position: absolute;
    left: -8px;
    top: 50%;
    transform: translateY(-50%);
  }
}

.menu-item:last-child {
  margin-bottom: 0;
}

.menu-item:hover {
  color: var(--el-color-primary);
}
</style>
