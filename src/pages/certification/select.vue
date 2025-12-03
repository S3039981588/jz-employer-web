<script setup>
import { useRouter } from "vue-router";
import { useIMStore } from "@/stores/im";
import { useAppStore } from "@/stores/appStore";
import personImg from "@/assets/image/person.png";
import enterpriseImg from "@/assets/image/enterprise.png";

const router = useRouter();
const imStore = useIMStore(); 
const { reset } = useAppStore();

// 选择个人认证
const handlePersonalCertification = () => {
  // TODO: 跳转到个人认证页面
  router.push("/certification/personal");
};

// 选择企业认证
const handleCompanyCertification = () => {
  // TODO: 跳转到企业认证页面
  router.push("/certification/company");
};

// 返回登录
const goBackToLogin = () => {
  imStore.logout();
  reset();
  router.replace("/login");
};
</script>

<template>
  <div class="certification-container">
    <div class="certification-wrapper">
      <h1 class="title">认证选择</h1>

      <div class="certification-cards">
        <!-- 个人认证 -->
        <div class="cert-card">
          <div class="icon-wrapper">
            <img :src="personImg" alt="个人认证" class="cert-icon" />
          </div>
          <button class="cert-btn" @click="handlePersonalCertification">个人认证</button>
        </div>

        <!-- 企业认证 -->
        <div class="cert-card">
          <div class="icon-wrapper">
            <img :src="enterpriseImg" alt="企业认证" class="cert-icon" />
          </div>
          <button class="cert-btn" @click="handleCompanyCertification">企业认证</button>
        </div>
      </div>

      <!-- 返回登录按钮 -->
      <div class="back-action">
        <button class="back-to-login-btn" @click="goBackToLogin">返回登录</button>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.certification-container {
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
  background: linear-gradient(to bottom, #63D285 50%, #EFF4F1 50%);
  min-width: 1200px;
  min-height: 800px;
  overflow: auto;
}

.certification-wrapper {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.title {
  font-size: 32px;
  font-weight: 600;
  color: white;
  margin-bottom: 60px;
  text-align: center;
}

.certification-cards {
  display: flex;
  gap: 40px;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
}

.cert-card {
  width: 340px;
  height: 380px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 12px 32px rgba(99, 210, 133, 0.25);
  }
}

.icon-wrapper {
  width: 180px;
  height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 40px;
  border-radius: 8px;
  background: #F9FAFB;

  .cert-icon {
    width: 140px;
    height: 140px;
    object-fit: contain;
  }
}

.cert-btn {
  width: 160px;
  height: 44px;
  background: var(--primary-color, #63D285);
  border: none;
  border-radius: 6px;
  color: white;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: var(--primary-dark, #4caf7c);
    transform: scale(1.05);
    box-shadow: 0 4px 12px rgba(99, 210, 133, 0.4);
  }

  &:active {
    transform: scale(1);
  }
}

.back-action {
  margin-top: 50px;
  text-align: center;
}

.back-to-login-btn {
  min-width: 140px;
  height: 44px;
  padding: 0 32px;
  background: white;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  color: #606266;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    border-color: var(--primary-color, #63D285);
    color: var(--primary-color, #63D285);
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .certification-container {
    min-width: auto;
  }

  .certification-cards {
    gap: 30px;
  }

  .cert-card {
    width: 300px;
    height: 340px;
  }
}
</style>
