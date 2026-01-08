<template>
  <div class="doc-container">
    <div v-if="loading" class="loading-wrapper">
      <div class="loading-spinner"></div>
      <p>加载中...</p>
    </div>
    <div v-else-if="error" class="error-wrapper">
      <p>{{ error }}</p>
      <button @click="fetchContent" class="retry-btn">重试</button>
    </div>
    <div v-else class="content" v-html="content"></div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getPrivacyPolicyAPI } from '@/api/doc'

const route = useRoute()
const content = ref('')
const loading = ref(true)
const error = ref('')

const fetchContent = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const packageName = route.query.package || ''
    const res = await getPrivacyPolicyAPI(packageName)
    
    if (res.code === 200 && res.data) {
      content.value = res.data.content || res.data
      // 使用接口返回的name作为页面标题
      if (res.data.name) {
        document.title = res.data.name
      }
    } else {
      error.value = res.msg || '获取隐私政策失败'
    }
  } catch (err) {
    error.value = '网络错误，请稍后重试'
    console.error('获取隐私政策失败:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  document.title = '隐私政策'
  fetchContent()
})
</script>

<style scoped>
* {
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

.doc-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  min-height: 100vh;
  background-color: #fff;
  -webkit-overflow-scrolling: touch;
  -webkit-text-size-adjust: 100%;
  -ms-text-size-adjust: 100%;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

.loading-wrapper,
.error-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  color: #666;
  padding: 20px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #409eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.retry-btn {
  margin-top: 15px;
  padding: 10px 24px;
  background-color: #409eff;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
  touch-action: manipulation;
}

.retry-btn:hover {
  background-color: #66b1ff;
}

.retry-btn:active {
  background-color: #3a8ee6;
}

.content {
  line-height: 1.8;
  color: #333;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

/* 富文本内容样式 */
.content :deep(h1),
.content :deep(h2),
.content :deep(h3),
.content :deep(h4),
.content :deep(h5),
.content :deep(h6) {
  margin: 20px 0 15px;
  color: #1a1a1a;
  font-weight: 600;
  line-height: 1.4;
}

.content :deep(h1) {
  font-size: 24px;
}

.content :deep(h2) {
  font-size: 22px;
}

.content :deep(h3) {
  font-size: 20px;
}

.content :deep(h4) {
  font-size: 18px;
}

.content :deep(h5),
.content :deep(h6) {
  font-size: 16px;
}

.content :deep(p) {
  margin-bottom: 15px;
  text-align: justify;
  line-height: 1.8;
}

.content :deep(b),
.content :deep(strong) {
  font-weight: 600;
}

.content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 20px 0;
  font-size: 14px;
  overflow-x: auto;
  display: block;
}

.content :deep(thead) {
  display: table-header-group;
}

.content :deep(tbody) {
  display: table-row-group;
}

.content :deep(tr) {
  display: table-row;
}

.content :deep(th),
.content :deep(td) {
  border: 1px solid #ddd;
  padding: 10px;
  text-align: left;
  display: table-cell;
  word-break: break-word;
}

.content :deep(th) {
  background-color: #f5f7fa;
  font-weight: 600;
}

.content :deep(a) {
  color: #409eff;
  text-decoration: none;
  word-break: break-all;
}

.content :deep(a:hover) {
  text-decoration: underline;
}

.content :deep(ul),
.content :deep(ol) {
  padding-left: 20px;
  margin-bottom: 15px;
}

.content :deep(li) {
  margin-bottom: 8px;
  line-height: 1.6;
}

.content :deep(img) {
  max-width: 100%;
  height: auto;
  display: block;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .doc-container {
    padding: 15px 12px;
  }

  .content {
    font-size: 14px;
    line-height: 1.7;
  }

  .content :deep(h1) {
    font-size: 20px;
    margin: 18px 0 12px;
  }

  .content :deep(h2) {
    font-size: 18px;
    margin: 16px 0 12px;
  }

  .content :deep(h3) {
    font-size: 17px;
    margin: 15px 0 10px;
  }

  .content :deep(h4) {
    font-size: 16px;
    margin: 14px 0 10px;
  }

  .content :deep(h5),
  .content :deep(h6) {
    font-size: 15px;
    margin: 12px 0 8px;
  }

  .content :deep(p) {
    margin-bottom: 12px;
    text-align: left;
    line-height: 1.7;
  }

  .content :deep(table) {
    font-size: 12px;
    margin: 15px 0;
  }

  .content :deep(th),
  .content :deep(td) {
    padding: 8px 6px;
    min-width: 60px;
    font-size: 12px;
  }

  .content :deep(ul),
  .content :deep(ol) {
    padding-left: 18px;
    margin-bottom: 12px;
  }

  .content :deep(li) {
    margin-bottom: 6px;
    line-height: 1.6;
  }

  .loading-wrapper,
  .error-wrapper {
    min-height: 200px;
    padding: 15px;
  }

  .retry-btn {
    padding: 8px 20px;
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .doc-container {
    padding: 12px 10px;
  }

  .content {
    font-size: 13px;
    line-height: 1.6;
  }

  .content :deep(h1) {
    font-size: 18px;
    margin: 16px 0 10px;
  }

  .content :deep(h2) {
    font-size: 17px;
    margin: 14px 0 10px;
  }

  .content :deep(h3) {
    font-size: 16px;
    margin: 12px 0 8px;
  }

  .content :deep(h4),
  .content :deep(h5),
  .content :deep(h6) {
    font-size: 15px;
    margin: 10px 0 8px;
  }

  .content :deep(p) {
    margin-bottom: 10px;
    line-height: 1.6;
  }

  .content :deep(table) {
    font-size: 11px;
    margin: 12px 0;
  }

  .content :deep(th),
  .content :deep(td) {
    padding: 6px 4px;
    min-width: 50px;
    font-size: 11px;
  }

  .content :deep(ul),
  .content :deep(ol) {
    padding-left: 16px;
    margin-bottom: 10px;
  }

  .content :deep(li) {
    margin-bottom: 5px;
    font-size: 13px;
  }

  .loading-wrapper,
  .error-wrapper {
    min-height: 180px;
    padding: 12px;
  }

  .loading-spinner {
    width: 35px;
    height: 35px;
    border-width: 2px;
  }

  .retry-btn {
    padding: 8px 18px;
    font-size: 12px;
  }
}

/* 横屏手机适配 */
@media (max-width: 960px) and (orientation: landscape) {
  .doc-container {
    padding: 12px 15px;
  }

  .content {
    font-size: 13px;
  }
}
</style>
