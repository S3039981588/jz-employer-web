<script setup>
import { useRouter } from "vue-router";
import { useAppStore } from "@/stores/appStore";
import { useIMStore } from "@/stores/im";

const router = useRouter();


const { reset } = useAppStore();
const imStore = useIMStore(); 

// 返回登录页
const goLogin = () => {
  imStore.logout();
  reset();
  router.replace("/login");
};
</script>

<template>
  <div class="pending-container">
    <div class="pending-wrapper">
      <div class="pending-card">
        <div class="pending-icon">
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <!-- 时钟背景 -->
            <circle cx="100" cy="100" r="80" fill="#E8F5E9" />
            <circle cx="100" cy="100" r="70" fill="white" stroke="#4CAF50" stroke-width="4" />

            <!-- 时针 -->
            <line x1="100" y1="100" x2="100" y2="60" stroke="#4CAF50" stroke-width="6" stroke-linecap="round" />

            <!-- 分针 -->
            <line x1="100" y1="100" x2="130" y2="100" stroke="#81C784" stroke-width="4" stroke-linecap="round" />

            <!-- 中心点 -->
            <circle cx="100" cy="100" r="8" fill="#4CAF50" />

            <!-- 刻度 -->
            <circle cx="100" cy="40" r="4" fill="#4CAF50" />
            <circle cx="160" cy="100" r="4" fill="#4CAF50" />
            <circle cx="100" cy="160" r="4" fill="#4CAF50" />
            <circle cx="40" cy="100" r="4" fill="#4CAF50" />

            <!-- 装饰星星 -->
            <text x="150" y="50" font-size="16" fill="#FFC107">★</text>
            <text x="50" y="160" font-size="16" fill="#FFC107">★</text>
            <text x="160" y="150" font-size="16" fill="#FFC107">★</text>

            <!-- 绿色小图标（类似截图中的小图形） -->
            <path d="M 60 130 L 70 140 L 90 120" fill="none" stroke="#4CAF50" stroke-width="4" stroke-linecap="round"
              stroke-linejoin="round" />
          </svg>
        </div>

        <h1 class="pending-title">信息审核中...</h1>
        <p class="pending-text">请耐心等待1～3个工作日～</p>


        <button class="login-btn" @click="goLogin">返回登录</button>

      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.pending-container {
  display: flex;
  flex-direction: column;
  width: 100vw;
  min-height: 100vh;
  background: linear-gradient(to bottom, #63D285 40%, #EFF4F1 40%);
  overflow: auto;
}

.pending-wrapper {
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.pending-card {
  max-width: 600px;
  width: 100%;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  padding: 60px 40px;
  text-align: center;
  animation: fadeInUp 0.6s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.pending-icon {
  width: 200px;
  height: 200px;
  margin: 0 auto 30px;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {

  0%,
  100% {
    transform: scale(1);
  }

  50% {
    transform: scale(1.05);
  }
}

.pending-title {
  font-size: 32px;
  font-weight: 600;
  color: var(--primary-color, #63D285);
  margin-bottom: 16px;
}

.pending-text {
  font-size: 18px;
  color: #666;
  margin-bottom: 40px;
}

.pending-tips {
  background: #F5F5F5;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 40px;
  text-align: left;

  p {
    font-size: 16px;
    color: #333;
    margin-bottom: 12px;
    font-weight: 500;
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0;

    li {
      font-size: 14px;
      color: #666;
      padding: 8px 0;
      padding-left: 24px;
      position: relative;

      &:before {
        content: "✓";
        position: absolute;
        left: 0;
        color: var(--primary-color, #63D285);
        font-weight: bold;
        font-size: 16px;
      }
    }
  }
}

.login-btn {
  min-width: 160px;
  height: 48px;
  padding: 0 40px;
  background: var(--primary-color, #63D285);
  border: none;
  border-radius: 24px;
  color: white;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: var(--primary-dark, #4caf7c);
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(99, 210, 133, 0.4);
  }

  &:active {
    transform: translateY(0);
  }
}

// 响应式设计
@media (max-width: 768px) {
  .pending-card {
    padding: 40px 24px;
  }

  .pending-icon {
    width: 150px;
    height: 150px;
  }

  .pending-title {
    font-size: 24px;
  }

  .pending-text {
    font-size: 16px;
  }
}
</style>
