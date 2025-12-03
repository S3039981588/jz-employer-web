<script setup>
import { ref, computed } from "vue";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import { useAppStore } from "@/stores/appStore";
import { useIMStore } from "@/stores/im";
import { storeToRefs } from "pinia";

import info from "@/assets/icon/info.png";
import info_1 from "@/assets/icon/info_1.png";
import user from "@/assets/icon/user.png";
import user_1 from "@/assets/icon/user_1.png";
import phone from "@/assets/icon/phone.png";
import phone_1 from "@/assets/icon/phone_1.png";
import lock from "@/assets/icon/lock.png";
import lock_1 from "@/assets/icon/lock_1.png";

const appStore = useAppStore();
const { reset } = useAppStore();
const router = useRouter();
const imStore = useIMStore();


const hoveredMenu = ref('');

const menuItems = computed(() => {
  if (appStore.level === 0) {
    return [
      { inactiveIcon: info, activeIcon: info_1, icon: "User", label: "基本信息", key: "basic", path: "/user/info" },
      {
        inactiveIcon: user, activeIcon: user_1, icon: "UserFilled",
        label: "子账号管理",
        key: "subaccount",
        path: "/user/subAccount",
      },
      {
        inactiveIcon: phone, activeIcon: phone_1, icon: "Iphone",
        label: "修改手机",
        key: "phone",
        path: "/user/security",
      },
      {
        inactiveIcon: lock, activeIcon: lock_1, icon: "Lock",
        label: "修改密码",
        key: "password",
        path: "/user/security",
      },
    ];
  } else {
    return [
      { inactiveIcon: info, activeIcon: info_1, icon: "User", label: "基本信息", key: "basic", path: "/user/info" },
    ];
  }
});
const handleLogout = () => {
  imStore.logout();
  reset();
  ElMessage.success("退出成功");
  router.replace("/login");
};

const handleMenuClick = (key) => {
  router.push(key.path);
};
const { company_name, nickname, userInfo } = storeToRefs(useAppStore());
</script>

<template>
  <el-popover placement="bottom-end" :width="360" trigger="hover" popper-style="padding: 0; margin-top: 8px;">
    <template #reference>
      <el-avatar class="avatar-trigger" :src="userInfo.avatar_path" :size="40">
      </el-avatar>
    </template>

    <!-- 用户卡片 -->
    <div class="user-card">
      <div class="card-header">
        <el-avatar class="user-avatar" :size="56" :src="userInfo.avatar_path">
        </el-avatar>
        <div class="user-info">
          <div class="user-name">
            <span>{{ nickname }}</span>
            <el-icon class="verified-icon">
              <Checked />
            </el-icon>
          </div>
          <div class="user-company text-ellipsis">{{ company_name }}</div>
        </div>
        <el-button class="logout-btn" type="danger" link @click="handleLogout">
          退出登录
        </el-button>
      </div>

      <!-- 菜单列表 -->
      <div class="menu-list">
        <div v-for="item in menuItems" :key="item.key" class="menu-item" @click="handleMenuClick(item)"
          @mouseenter="hoveredMenu = item.key" @mouseleave="hoveredMenu = ''">
          <el-image :src="hoveredMenu === item.key ? item.activeIcon : item.inactiveIcon" class="menu-icon" />
          <span>{{ item.label }}</span>
          <el-icon class="arrow-icon">
            <ArrowRight />
          </el-icon>
        </div>
      </div>
    </div>
  </el-popover>
</template>

<style lang="scss" scoped>
.avatar-trigger {
  margin-left: 10px;
  cursor: pointer;
  background: var(--primary-color);
  color: #fff;
  font-size: 18px;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(41, 204, 183, 0.2);
  }
}

.user-card {
  .card-header {
    background: linear-gradient(90deg, #eafaf8 0%, #fff 100%);
    padding: 24px;
    display: flex;
    align-items: center;
    position: relative;
    border-bottom: 1px solid #f0f0f0;

    .user-avatar {
      background: var(--primary-color);
      color: #fff;
      font-size: 24px;
      border: 2px solid #fff;
      box-shadow: 0 2px 8px rgba(41, 204, 183, 0.2);
    }

    .user-info {
      margin-left: 16px;
      margin-right: 16px;
      flex: 1;

      .user-name {
        display: flex;
        align-items: center;
        font-size: 18px;
        font-weight: 600;
        color: #333;
        line-height: 1;
        margin-bottom: 8px;

        .verified-icon {
          margin-left: 6px;
          font-size: 16px;
          color: var(--primary-color);
        }
      }

      .user-company {
        font-size: 13px;
        color: #666;
        line-height: 1.4;
      }
    }

    .logout-btn {
      font-size: 13px;
      padding: 8px 0;

      &:hover {
        opacity: 0.8;
      }
    }
  }

  .menu-list {
    padding: 8px 0;
    background: #fff;

    .menu-item {
      padding: 12px 24px;
      display: flex;
      align-items: center;
      cursor: pointer;
      transition: all 0.3s ease;
      color: #333;
      font-size: 14px;

      .menu-icon {
        width: 15px;
        height: 15px;
        margin-right: 10px;
      }

      .arrow-icon {
        margin-left: auto;
        margin-right: 0;
        font-size: 14px;
        color: #ccc;
        transition: all 0.3s ease;
      }

      &:hover {
        background: #f6f6f6;
        color: var(--primary-color);

        .arrow-icon {
          color: #999;
          transform: translateX(4px);
        }
      }
    }
  }
}
</style>
