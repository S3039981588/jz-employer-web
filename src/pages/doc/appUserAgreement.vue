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
import { getUserAgreementAPI } from '@/api/doc'

const route = useRoute()
const content = ref('')
const loading = ref(true)
const error = ref('')

const fetchContent = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const packageName = route.query.package || ''
    const res = await getUserAgreementAPI(packageName)
    
    if (res.code === 200 && res.data) {
      content.value = res.data.content || res.data
    } else {
      error.value = res.msg || '获取用户协议失败'
    }
  } catch (err) {
    error.value = '网络错误，请稍后重试'
    console.error('获取用户协议失败:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  document.title = '用户协议'
  fetchContent()
})
</script>

<style scoped>
.doc-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  min-height: 100vh;
  background-color: #fff;
  -webkit-overflow-scrolling: touch;
}

.loading-wrapper,
.error-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  color: #666;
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
  padding: 8px 20px;
  background-color: #409eff;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.retry-btn:hover {
  background-color: #66b1ff;
}

.content {
  line-height: 1.8;
  color: #333;
  word-wrap: break-word;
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
}

.content :deep(p) {
  margin-bottom: 15px;
  text-align: justify;
}

.content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 20px 0;
  font-size: 14px;
}

.content :deep(th),
.content :deep(td) {
  border: 1px solid #ddd;
  padding: 10px;
  text-align: left;
}

.content :deep(th) {
  background-color: #f5f7fa;
  font-weight: 600;
}

.content :deep(a) {
  color: #409eff;
  text-decoration: none;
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
}

.content :deep(img) {
  max-width: 100%;
  height: auto;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .doc-container {
    padding: 15px;
  }

  .content {
    font-size: 14px;
    line-height: 1.7;
  }

  .content :deep(table) {
    font-size: 12px;
    display: block;
    overflow-x: auto;
  }

  .content :deep(th),
  .content :deep(td) {
    padding: 8px;
    min-width: 80px;
  }
}

@media (max-width: 480px) {
  .doc-container {
    padding: 10px;
  }

  .content {
    font-size: 13px;
  }
}
</style>
