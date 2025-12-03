<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { sendFeedBackAPI } from '@/api/feedback'
import { uploadImageAPI } from '@/api/upload'

const feedbackForm = reactive({
  content: '',
  contactType: '微信号',
  contactContentEnc: '',
  mobileEnc: '',
  photoList: []
})

const imageUrl = ref('')

const rules = {
  content: [
    { required: true, message: '请输入问题描述', trigger: 'blur' },
    { min: 10, message: '问题描述至少10个字', trigger: 'blur' }
  ],
  contactContentEnc: [
    { required: true, message: '请输入联系方式', trigger: 'blur' }
  ],
  mobileEnc: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ]
}

const formRef = ref(null)

const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
    
    // 构建提交参数
    const params = {
      mobileEnc: feedbackForm.mobileEnc,
      content: feedbackForm.content,
      contactType: feedbackForm.contactType,
      contactContentEnc: feedbackForm.contactContentEnc,
      photoList: feedbackForm.photoList
    }
    
    const result = await sendFeedBackAPI(params)
    
    if (result?.code === 200) {
      ElMessage.success('提交成功，感谢您的反馈！')
      // 重置表单
      feedbackForm.content = ''
      feedbackForm.contactContentEnc = ''
      feedbackForm.mobileEnc = ''
      feedbackForm.photoList = []
      imageUrl.value = ''
    }
  } catch (error) {
    console.error('提交失败:', error)
  }
}

const uploading = ref(false)

const handleUpload = async (uploadFile) => {
  try {
    console.log('上传文件对象:', uploadFile)
    
    // 获取真实的文件对象
    const file = uploadFile.raw || uploadFile.file || uploadFile
    console.log('真实文件对象:', file)
    
    if (!file || !(file instanceof File)) {
      ElMessage.error('文件格式错误，请重新选择')
      return false
    }
    
    // 创建预览URL
    imageUrl.value = URL.createObjectURL(file)
    
    // 上传图片到服务器
    uploading.value = true
    const uploadResult = await uploadImageAPI(file)
    console.log('上传结果:', uploadResult)
    
    if (uploadResult?.code === 200) {
      // 将服务器返回的图片URL添加到photoList
      const imageUrl = uploadResult.data?.url || uploadResult.data?.path || uploadResult.data
      feedbackForm.photoList = [imageUrl]
      console.log('图片URL:', imageUrl)
      ElMessage.success('图片上传成功')
    } else {
      ElMessage.error(uploadResult?.msg || '图片上传失败')
      imageUrl.value = ''
    }
  } catch (error) {
    console.error('图片上传失败:', error)
    ElMessage.error('图片上传失败，请重试')
    imageUrl.value = ''
  } finally {
    uploading.value = false
  }
  
  return false // 阻止自动上传
}

const contactTypes = [
  { label: 'QQ号', value: 'QQ号' },
  { label: '微信号', value: '微信号' },
  { label: 'QQ群号', value: 'QQ群号' },
  { label: '公众号', value: '公众号' }
]
</script>

<template>
  <div class="feedback-container">
    <el-card class="feedback-card">
      <template #header>
        <div class="card-header">
          <h2>问题与意见</h2>
          <p class="subtitle">我们会认真处理您的反馈，感谢您的支持！</p>
        </div>
      </template>

      <el-form ref="formRef" :model="feedbackForm" :rules="rules" label-position="top">
        <div class="form-section">
          <h3 class="section-title">问题描述</h3>
          <p class="section-desc">请填写10个字以上的问题描述以便我们提供更好的帮助</p>
          <el-form-item prop="content">
            <el-input v-model="feedbackForm.content" type="textarea" :rows="6" placeholder="请详细描述您遇到的问题..."
              resize="none" />
          </el-form-item>
        </div>

        <div class="form-section">
          <h3 class="section-title">上传图片</h3>
          <p class="section-desc">选填，提供问题截图，我们更清楚在哪里。</p>
          <el-upload class="feedback-upload" :auto-upload="false" :show-file-list="false" :on-change="handleUpload"
            accept="image/*" :disabled="uploading">
            <div class="upload-area" :class="{ 'has-image': imageUrl, 'uploading': uploading }">
              <template v-if="uploading">
                <el-icon class="upload-icon is-loading">
                  <Loading />
                </el-icon>
                <span class="upload-text">上传中...</span>
              </template>
              <template v-else-if="imageUrl">
                <img :src="imageUrl" class="preview-image" />
              </template>
              <template v-else>
                <el-icon class="upload-icon">
                  <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                    <path fill="currentColor"
                      d="M544 864V672h128L512 480 352 672h128v192H320v-1.6c-5.376.32-10.496 1.6-16 1.6A240 240 0 0 1 64 624c0-123.136 93.12-223.488 212.608-237.248A239.808 239.808 0 0 1 512 192a239.872 239.872 0 0 1 235.456 194.752c119.488 13.76 212.48 114.112 212.48 237.248a240 240 0 0 1-240 240c-5.376 0-10.56-1.28-16-1.6v1.6H544z">
                    </path>
                  </svg>
                </el-icon>
                <span class="upload-text">点击上传</span>
              </template>
            </div>
          </el-upload>
        </div>

        <div class="form-section">
          <h3 class="section-title">联系方式</h3>
          <p class="section-desc">请填写您的联系方式，以便我们及时与您沟通</p>

          <el-form-item prop="mobileEnc">
            <el-input v-model="feedbackForm.mobileEnc" placeholder="请输入手机号" maxlength="11" class="phone-input">
              <template #prefix>
                <el-icon>
                  <Phone />
                </el-icon>
              </template>
            </el-input>
          </el-form-item>

          <div class="contact-type">
            <el-radio-group v-model="feedbackForm.contactType">
              <el-radio-button v-for="type in contactTypes" :key="type.value" :value="type.value">
                {{ type.label }}
              </el-radio-button>
            </el-radio-group>
          </div>
          <el-form-item prop="contactContentEnc">
            <el-input v-model="feedbackForm.contactContentEnc" :placeholder="`请输入${feedbackForm.contactType}`"
              class="contact-input">
              <template #prefix>
                <el-icon v-if="feedbackForm.contactType.includes('QQ')">
                  <User />
                </el-icon>
                <el-icon v-else>
                  <ChatDotRound />
                </el-icon>
              </template>
            </el-input>
          </el-form-item>
        </div>

        <div class="form-footer">
          <el-button type="primary" @click="handleSubmit">
            提交意见
          </el-button>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped lang="scss">
.feedback-container {
  display: flex;
  justify-content: center;

  .feedback-card {
    width: 100%;
    max-width: 800px;
    margin-top: 20px;

    :deep(.el-card__header) {
      padding: 0;
      border: none;
    }
  }
}

.card-header {
  padding: 20px 24px;
  background: #f8f9fa;
  border-radius: 8px 8px 0 0;

  h2 {
    margin: 0;
    font-size: 20px;
    color: #303133;
    margin-bottom: 8px;
  }

  .subtitle {
    margin: 0;
    font-size: 14px;
    color: #909399;
  }
}

.form-section {
  margin-bottom: 32px;

  .section-title {
    margin: 0;
    font-size: 16px;
    color: #303133;
    margin-bottom: 8px;
  }

  .section-desc {
    margin: 0;
    font-size: 14px;
    color: #909399;
    margin-bottom: 16px;
  }
}

.feedback-upload {
  .upload-area {
    width: 200px;
    height: 200px;
    border: 1px dashed #d9d9d9;
    border-radius: 8px;
    cursor: pointer;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    transition: all 0.3s;

    &:hover {
      border-color: #409eff;
    }

    &.has-image {
      border: none;
    }

    &.uploading {
      cursor: not-allowed;
      opacity: 0.6;
    }

    .upload-icon {
      font-size: 28px;
      color: #8c939d;
      margin-bottom: 8px;

      &.is-loading {
        animation: rotating 2s linear infinite;
      }
    }

    .upload-text {
      font-size: 14px;
      color: #606266;
    }

    .preview-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 8px;
    }
  }
}

.contact-type {
  margin: 16px 0;
}

.phone-input,
.contact-input {
  :deep(.el-input__wrapper) {
    padding-left: 12px;
    box-shadow: 0 0 0 1px var(--el-border-color) inset;
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 0 0 1px var(--el-border-color-hover) inset;
    }

    &.is-focus {
      box-shadow: 0 0 0 1px var(--el-color-primary) inset;
    }
  }

  :deep(.el-input__prefix) {
    color: var(--el-text-color-secondary);
    margin-right: 8px;
  }
}

.form-footer {
  text-align: center;

  .el-button {
    min-width: 120px;
  }
}

@keyframes rotating {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
