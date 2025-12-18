<script setup lang="js">

import ExportEcecl from './exportEcecl.vue';
import Messages from './messages.vue';
import Userinfo from './userinfo.vue';
import { useAppStore } from "@/stores/appStore";
import { useIMStore } from "@/stores/im";
import { computed, ref } from "vue";

import home from '@/assets/icon/home.png';
import home_1 from '@/assets/icon/home_1.png';
import post from '@/assets/icon/post.png';
import post_1 from '@/assets/icon/post_1.png';
import resume from '@/assets/icon/resume.png';
import resume_1 from '@/assets/icon/resume_1.png';
import message from '@/assets/icon/message.png';
import message_1 from '@/assets/icon/message_1.png';
import feedback from '@/assets/icon/feedback.png';
import feedback_1 from '@/assets/icon/feedback_1.png';


const appStore = useAppStore();
const imStore = useIMStore();

const isPopoverActive = ref(false);
const isHovering = ref(false);
const hoveredMenu = ref('');

const menus = computed(() => {
    if (appStore.level == 0) {
        return [
            { inactiveIcon: home, activeIcon: home_1, label: '首页', path: '/home' },
            { inactiveIcon: post, activeIcon: post_1, label: '职位管理', path: '/position' },
            { inactiveIcon: resume, activeIcon: resume_1, label: '简历管理', path: '/resume' },
            { inactiveIcon: message, activeIcon: message_1, label: '沟通中心', path: '/im' }
        ];
    } else {
        return [
            { inactiveIcon: message, activeIcon: message_1, label: '沟通中心', path: '/im' }
        ];
    }
});

</script>

<template>
    <header class="navbar">
        <div class="navbar-content">
            <!-- 左侧导航菜单 -->
            <nav class="nav-left">
                <RouterLink v-for="menu in menus" :key="menu.path" class="nav-item"
                    :class="{ 'is-active': $route.path.startsWith(menu.path) }" :to="menu.path"
                    @mouseenter="hoveredMenu = menu.path"
                    @mouseleave="hoveredMenu = ''">
                    <el-image style="width: 15px; height: 15px"
                        :src="$route.path.startsWith(menu.path) || hoveredMenu === menu.path ? menu.activeIcon : menu.inactiveIcon" />
                    <span>{{ menu.label }}</span>
                    <el-badge 
                        v-if="menu.path === '/im' && imStore.totalUnreadCount > 0"
                        :value="imStore.totalUnreadCount"
                        :max="99"
                        class="nav-badge"
                    />
                </RouterLink>
            </nav>
            <!-- 右侧功能区 -->
            <div class="nav-right">
                <Messages v-if="appStore.level === 0" />


                <div v-if="appStore.level === 0" class="feedback-btn"
                    :class="{ 'is-selected': $route.path.startsWith('/feedback') }" @mouseenter="isHovering = true"
                    @mouseleave="isHovering = false" @click="$router.push('/feedback')">
                    <span>意见反馈</span>
                    <el-image :src="$route.path.startsWith('/feedback') || isHovering ? feedback_1 : feedback"
                        style="width: 15px; height: 15px" />
                </div>
                <div class="divider"></div>
                <Userinfo />
            </div>
        </div>
    </header>
</template>

<style lang="scss" scoped>
.navbar {
    height: 60px;
    min-height: 60px;
    background-color: #fff;
    box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
    position: sticky;
    top: 0;
    z-index: 100;
    min-width: 1200px;

    .navbar-content {
        max-width: 1200px;
        height: 100%;
        margin: 0 auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 16px;
    }

    .nav-left {
        display: flex;
        align-items: center;
        height: 100%;
        gap: 34px;

        .nav-item {
            height: 100%;
            padding: 0 10px;
            display: flex;
            align-items: center;
            color: #999;
            font-size: 12px;
            text-decoration: none;
            position: relative;

            span {
                margin-left: 6px;
            }

            .nav-badge {
                margin-left: 4px;
                
                :deep(.el-badge__content) {
                    background-color: #f56c6c;
                    border: none;
                    height: 16px;
                    line-height: 16px;
                    padding: 0 5px;
                    font-size: 11px;
                }
            }

            &:hover {
                color: var(--primary-color);
                font-weight: 500;
                height: 24px;
                background: var(--primary-light);
                border-radius: 4px;
            }

            &.is-active {
                color: var(--primary-color);
                font-weight: 500;
                height: 24px;
                background: var(--primary-light);
                border-radius: 4px;

                &::after {
                    width: 24px;
                }
            }
        }
    }

    .nav-right {
        display: flex;
        align-items: center;
        gap: 16px;

        .feedback-btn {
            height: 24px;
            border-radius: 5px;
            font-size: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 5px 7px;
            cursor: pointer;

            border: 1px solid #B6B8B7;
            color: #B6B8B7;
            background: #fff;

            &:hover,
            &:active,
            &.is-selected {
                border-color: #4CBAC3;
                color: #4CBAC3;
                background: rgba(76, 186, 195, 0.15);
            }
        }

        .divider {
            width: 1px;
            height: 16px;
            background-color: #e5e7eb;
            margin: 0 4px;
        }
    }
}

// 响应式处理
@media screen and (max-width: 768px) {
    .navbar {
        .navbar-content {
            padding: 0 12px;
        }

        .nav-left {
            .nav-item {
                padding: 0 12px;
            }
        }

        .nav-right {
            gap: 8px;

            .feedback-btn {
                padding: 0 12px;
            }
        }
    }
}
</style>