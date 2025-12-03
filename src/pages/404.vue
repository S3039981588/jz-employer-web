<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();

const goBack = () => {
  router.back();
};

const goHome = () => {
  router.push('/');
};
</script>

<template>
  <div class="not-found">
    <div class="content">
      <div class="error-container">
        <div class="error-code">
          <span class="digit">4</span>
          <div class="zero">
            <div class="circle"></div>
          </div>
          <span class="digit">4</span>
        </div>
      </div>
      <div class="error-desc">
        <h2>页面未找到</h2>
        <p>抱歉，您访问的页面不存在或已被移除</p>
      </div>
      <div class="actions">
        <el-button type="primary" size="large" @click="goBack">
          <el-icon><ArrowLeft /></el-icon>
          返回上一页
        </el-button>
        <el-button size="large" @click="goHome">
          <el-icon><House /></el-icon>
          返回首页
        </el-button>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.not-found {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f0f2f5 0%, #e6e9f0 100%);
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 70%);
    animation: rotate 20s linear infinite;
  }

  .content {
    position: relative;
    text-align: center;
    padding: 60px 40px;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(20px);
    border-radius: 24px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
    max-width: 600px;
    width: 90%;
    animation: fadeIn 0.6s ease-out;
    border: 1px solid rgba(255, 255, 255, 0.4);

    .error-container {
      margin-bottom: 40px;
      
      .error-code {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 20px;
        
        .digit {
          font-size: 120px;
          font-weight: 800;
          color: var(--el-color-primary);
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
          animation: slideIn 0.6s ease-out;
        }

        .zero {
          width: 120px;
          height: 120px;
          position: relative;
          animation: rotate 0.6s ease-out;

          .circle {
            position: absolute;
            width: 100%;
            height: 100%;
            border: 12px solid var(--el-color-primary);
            border-radius: 50%;
            animation: pulse 2s infinite;
          }
        }
      }
    }

    .error-desc {
      margin-bottom: 40px;
      animation: slideUp 0.6s ease-out;

      h2 {
        font-size: 32px;
        font-weight: 600;
        color: #2c3e50;
        margin: 0 0 16px;
      }

      p {
        font-size: 16px;
        color: #606266;
        margin: 0;
        line-height: 1.6;
      }
    }

    .actions {
      display: flex;
      gap: 20px;
      justify-content: center;
      animation: slideUp 0.6s ease-out 0.2s backwards;

      .el-button {
        min-width: 160px;
        height: 48px;
        font-size: 16px;
        border-radius: 24px;
        transition: all 0.3s ease;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .el-icon {
          margin-right: 8px;
          font-size: 18px;
        }
      }
    }
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideIn {
  from {
    transform: translateX(-50px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.05);
    opacity: 0.8;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>