<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { getContactManagement, getContactManagementLibraries, updateContactManagement } from '@/api/position'
import { ElMessage } from 'element-plus'
import { useAppStore } from "@/stores/appStore";

const userStore = useAppStore();

const dialogVisible = ref(false)

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
})

const action = import.meta.env.VITE_REQUEST_URL + "/img-upload";
const uploadHeaders = computed(() => ({ "J-Access-Token": userStore.token }));

// 用户联系动作选项
const contactActions = [
  { label: '仅复制', value: 'copy_only' },
  { label: '二次确认后跳转第三方', value: 'confirm_redirect' }
]

// 联系方式优先级选项
const contactPriorities = [
  { label: '微信号', value: 'wechat_account' },
  { label: '微信公众号', value: 'wechat_public' },
  { label: '手机号', value: 'phone' }
]

// 微信号来源选项
const wechatSources = [
  { label: '单个微信号', value: 'single' },
  { label: '微信号码库', value: 'library' }
]

const formData = reactive({
  contactAction: '', // 用户联系动作
  contactPriority: '', // 联系方式优先级
  wechatSource: '', // 微信号来源
  singleWechatId: '', // 单个微信号
  wechatLibrary: '', // 微信号码库
  wechatLibraryUsage: '', // 号码库使用方式
  wechatPublicAccount: '', // 微信公众号
  contactPerson: '', // 联系人
  contactPhone: '', // 联系电话
  alternatePhone: '', // 备用联系电话
  qrCodeUrl: '' // 二维码图片URL
})

const rules = {
  // 所有字段都改为非必填，可以根据需要添加其他验证规则
  contactPhone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  alternatePhone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ]
}

const formRef = ref(null)

const libraries = ref([])

// 监听微信号来源变化，清空对应的字段
watch(() => formData.wechatSource, (newValue, oldValue) => {
  if (newValue !== oldValue) {
    if (newValue === 'single') {
      // 切换到单个微信号，清空号码库相关字段
      formData.wechatLibrary = ''
      formData.wechatLibraryUsage = ''
    } else if (newValue === 'library') {
      // 切换到号码库，清空单个微信号相关字段
      formData.singleWechatId = ''
      formData.qrCodeUrl = ''
    }
  }
})

const showDialog = async () => {
  try {
    const librariesRes = await getContactManagementLibraries()
    const res = await getContactManagement(props.item.job_id)

    if (librariesRes.code === 200 && librariesRes.data.library) {
      // 适配新的数据格式，如果返回的是数组则直接使用，如果是单个对象则包装成数组
      libraries.value = Array.isArray(librariesRes.data.library) ? librariesRes.data.library : [librariesRes.data.library]
    }

    if (res.code === 200 && res.data) {
      // 处理接口返回的数据格式
      const data = res.data

      // 设置基础配置
      formData.contactAction = data.contact_action
      formData.contactPriority = data.contact_priority
      formData.wechatSource = data.wechat_source

      // 设置微信号相关字段
      formData.singleWechatId = data.single_wechat_account || ''
      formData.wechatLibrary = data.wechat_library?.id || ''
      formData.wechatLibraryUsage = data.library_mode || ''
      formData.qrCodeUrl = data.single_wechat_qr_code || ''

      // 设置微信公众号
      formData.wechatPublicAccount = data.wechat_public_account || ''

      // 设置手机号相关字段
      formData.contactPerson = data.contact_person || ''
      formData.contactPhone = data.contact_phone || ''
      formData.alternatePhone = data.backup_contact_phone || ''
    } else {
      ElMessage.error(res.msg || '获取联系方式信息失败')
      // 如果获取失败，使用默认值
      resetFormData()
    }
  } catch (error) {
    console.error('获取联系方式信息失败:', error)
    ElMessage.error('获取联系方式信息失败')
    resetFormData()
  }

  dialogVisible.value = true
}

// 重置表单数据为默认值
const resetFormData = () => {
  Object.assign(formData, {
    contactAction: '',
    contactPriority: '',
    wechatSource: '',
    singleWechatId: '',
    wechatLibrary: '',
    wechatLibraryUsage: '',
    wechatPublicAccount: '',
    contactPerson: '',
    contactPhone: '',
    alternatePhone: '',
    qrCodeUrl: ''
  })
}

// 处理二维码文件上传
const handleQrCodeUpload = (response) => {
  if (response.code === 200) {
    console.log(response);
    formData.qrCodeUrl = response.url
  }
}

// 删除二维码图片
const removeQrCode = () => {
  formData.qrCodeUrl = ''
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 构建提交数据格式
        const submitData = {
          "job_id": props.item.job_id,
          "contact_action": formData.contactAction,
          "contact_priority": formData.contactPriority,
          "wechat_source": formData.wechatSource,
          "wechat_public_account": formData.wechatPublicAccount,
          "contact_person": formData.contactPerson,
          "contact_phone": formData.contactPhone,
          "backup_contact_phone": formData.alternatePhone
        }

        // 根据微信号来源添加对应字段
        if (formData.wechatSource === 'single') {
          submitData.single_wechat_account = formData.singleWechatId
          submitData.single_wechat_qr_code = formData.qrCodeUrl
        } else if (formData.wechatSource === 'library') {
          submitData.wechat_library_id = formData.wechatLibrary
          submitData.library_mode = formData.wechatLibraryUsage
        }

        // 调用更新接口
        const res = await updateContactManagement(submitData)
        if (res.code === 200) {
          ElMessage.success('联系方式配置保存成功')
          dialogVisible.value = false
        } else {
          ElMessage.error(res.msg || '保存失败')
        }
      } catch (error) {
        console.error('保存联系方式配置失败:', error)
        ElMessage.error('保存失败')
      }
    }
  })
}

defineExpose({
  showDialog
})
</script>

<template>
  <el-dialog v-model="dialogVisible" title="联系管理" width="600px" :close-on-click-modal="false" destroy-on-close>
    <div class="dialog-content">
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="120px" class="contact-form">
        <!-- 用户联系动作 -->
        <el-form-item label="联系动作:">
          <el-select v-model="formData.contactAction" placeholder="选择用户联系时的动作类型">
            <el-option v-for="action in contactActions" :key="action.value" :label="action.label"
              :value="action.value" />
          </el-select>
        </el-form-item>

        <!-- 联系方式优先级 -->
        <el-form-item label="联系方式:">
          <el-select v-model="formData.contactPriority" placeholder="选择联系方式的优先级">
            <el-option v-for="priority in contactPriorities" :key="priority.value" :label="priority.label"
              :value="priority.value" />
          </el-select>
        </el-form-item>

        <!-- 微信号来源 -->
        <el-form-item label="微信号来源:">
          <el-select v-model="formData.wechatSource" placeholder="选择使用单个微信号还是微信号码库">
            <el-option v-for="source in wechatSources" :key="source.value" :label="source.label"
              :value="source.value" />
          </el-select>
        </el-form-item>

        <!-- 单个微信号 -->
        <el-form-item v-if="formData.wechatSource === 'single'" label="单个微信号:">
          <el-input v-model="formData.singleWechatId" placeholder="输入单个微信号" />
        </el-form-item>

        <!-- 二维码上传 -->
        <el-form-item v-if="formData.wechatSource === 'single'" label="微信号二维码:">
          <div class="qr-upload-section">
            <!-- 图片预览 -->
            <div v-if="formData.qrCodeUrl" class="qr-preview">
              <el-image :src="formData.qrCodeUrl" fit="cover" class="qr-image"
                :preview-src-list="[formData.qrCodeUrl]" />
              <div class="qr-actions">
                <el-button type="danger" size="small" @click="removeQrCode">删除</el-button>
              </div>
            </div>

            <!-- 上传按钮 -->
            <div v-else class="qr-uploader">
              <el-upload :show-file-list="false" :action="action" :headers="uploadHeaders" name="image"
                :data="{ category: 'wechat_qr', type: 'qr_code' }" accept="image/*" :on-success="handleQrCodeUpload">
                <el-button type="primary">选择二维码图片</el-button>
              </el-upload>
            </div>
          </div>
        </el-form-item>

        <!-- 微信号码库 -->
        <el-form-item v-if="formData.wechatSource === 'library'" label="微信号码库:">
          <el-select v-model="formData.wechatLibrary" placeholder="选择要使用的微信号码库">
            <el-option v-for="library in libraries" :key="library.id" :label="library.library_name"
              :value="library.id" />
          </el-select>
        </el-form-item>

        <!-- 号码库使用方式 -->
        <el-form-item v-if="formData.wechatSource === 'library'" label="使用方式:">
          <el-select v-model="formData.wechatLibraryUsage" placeholder="选择号码库的使用方式">
            <el-option label="轮询" value="round_robin" />
            <el-option label="随机" value="random" />
          </el-select>
        </el-form-item>

        <!-- 微信公众号 -->
        <el-form-item label="微信公众号:">
          <el-input v-model="formData.wechatPublicAccount" placeholder="输入微信公众号账号" />
        </el-form-item>

        <!-- 联系人 -->
        <el-form-item label="联系人:">
          <el-input v-model="formData.contactPerson" placeholder="输入联系人姓名" />
        </el-form-item>

        <!-- 联系电话 -->
        <el-form-item label="联系电话:" prop="contactPhone">
          <el-input v-model="formData.contactPhone" placeholder="输入主要联系电话" />
        </el-form-item>

        <!-- 备用联系电话 -->
        <el-form-item label="备用联系电话:" prop="alternatePhone">
          <el-input v-model="formData.alternatePhone" placeholder="输入备用联系电话" />
        </el-form-item>


      </el-form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.dialog-content {
  padding: 0 20px;
  max-height: 500px;
  overflow-y: auto;
}

.contact-form {
  .el-form-item {
    margin-bottom: 20px;
  }

}

.qr-upload-section {
  .qr-uploader {
    margin-bottom: 8px;
  }

  .qr-preview {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;

    .qr-image {
      width: 120px;
      height: 120px;
      border-radius: 6px;
      border: 1px solid #dcdfe6;
      cursor: pointer;
    }

    .qr-actions {
      display: flex;
      gap: 8px;
    }
  }
}

.dialog-footer {
  padding: 10px 20px 0;
  text-align: right;
}

:deep(.el-dialog__header) {
  margin-right: 0;
  padding: 20px;
  border-bottom: 1px solid #eee;
}

:deep(.el-dialog__body) {
  padding: 20px 0;
}

:deep(.el-dialog__footer) {
  padding: 10px 20px 20px;
  border-top: 1px solid #eee;
}

:deep(.el-select) {
  width: 100%;
}

:deep(.el-input) {
  width: 100%;
}
</style>
