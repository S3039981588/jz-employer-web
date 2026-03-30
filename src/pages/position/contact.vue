<script setup>
import { ref, reactive, computed, watch, onMounted, nextTick } from 'vue'
import { setContact } from '@/api/position'
import { getContactList } from '@/api/position'
import { getSimpleListAPI } from '@/api/user'
import { ElMessage } from 'element-plus'

const dialogVisible = ref(false)

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['refresh'])

// 联系方式类型字典
const contactTypeOptions = ref([])
// 联系方式策略字典
const contactStrategyOptions = ref([])
// 联系人列表
const contactList = ref([])

// 加载联系方式类型字典
async function loadContactTypeDict() {
  try {
    const result = await getSimpleListAPI({ type: 'contact_way' })
    if (result.code === 200 && result.data) {
      contactTypeOptions.value = result.data
    }
  } catch (error) {
    console.error('获取联系方式类型字典失败:', error)
  }
}

// 加载联系方式策略字典
async function loadContactStrategyDict() {
  try {
    const result = await getSimpleListAPI({ type: 'hmk_way' })
    if (result.code === 200 && result.data) {
      contactStrategyOptions.value = result.data
    }
  } catch (error) {
    console.error('获取联系方式策略字典失败:', error)
  }
}

// 加载联系人列表
async function loadContactList() {
  try {
    const result = await getContactList()
    if (result.code === 200 && result.data) {
      contactList.value = result.data
    }
  } catch (error) {
    console.error('获取联系人列表失败:', error)
  }
}

onMounted(() => {
  loadContactTypeDict()
  loadContactStrategyDict()
  loadContactList()
})

const formData = reactive({
  contactType: '', // 联系方式类型
  contactStrategy: '', // 联系方式策略
  contactId: '' // 具体联系方式id
})

const rules = computed(() => ({
  contactType: [
    { required: true, message: '请选择联系方式', trigger: 'change' }
  ],
  contactStrategy: [
    { required: !isIMContact.value, message: '请选择策略', trigger: 'change' }
  ],
  contactId: [
    { 
      required: isSingleStrategy.value, 
      message: '请选择联系人', 
      trigger: 'change' 
    }
  ]
}))

const formRef = ref(null)

// 判断是否为IM联系方式
const isIMContact = computed(() => {
  if (!formData.contactType) return false
  
  // 找到选中的联系方式类型对应的label
  const selectedType = contactTypeOptions.value.find(item => item.value === formData.contactType)
  const selectedLabel = selectedType ? selectedType.label : ''
  
  // 判断是否为IM
  return selectedLabel === 'IM' || selectedLabel.toUpperCase() === 'IM'
})

// 判断是否为单个策略
const isSingleStrategy = computed(() => {
  if (!formData.contactStrategy) return false
  
  // 找到选中的策略对应的label
  const selectedStrategy = contactStrategyOptions.value.find(item => item.value === formData.contactStrategy)
  const selectedLabel = selectedStrategy ? selectedStrategy.label : ''
  
  // 判断是否包含"单个"关键词
  return selectedLabel.includes('单个')
})

// 根据选中的联系方式类型过滤联系人列表
const filteredContactList = computed(() => {
  if (!formData.contactType) return []

  // 找到选中的联系方式类型对应的label
  const selectedType = contactTypeOptions.value.find(item => item.value === formData.contactType)
  const selectedLabel = selectedType ? selectedType.label : formData.contactType

  // 使用label进行过滤（因为接口返回的contactType是中文标签）
  return contactList.value.filter(contact => contact.contactType === selectedLabel)
})

// 是否正在回显数据的标志
const isEchoing = ref(false)

// 监听联系方式类型变化，切换时清空联系人和策略
watch(() => formData.contactType, (newValue, oldValue) => {
  // 回显数据时不清空
  if (!isEchoing.value && newValue !== oldValue && oldValue !== undefined) {
    formData.contactId = ''
    // 如果切换到IM，清空策略
    if (isIMContact.value) {
      formData.contactStrategy = ''
    }
  }
})

// 监听策略变化，如果不是单个策略，清空联系人
watch(() => formData.contactStrategy, (newValue, oldValue) => {
  // 回显数据时不清空
  if (!isEchoing.value && newValue !== oldValue && oldValue !== undefined) {
    if (!isSingleStrategy.value) {
      formData.contactId = ''
    }
  }
})

const showDialog = async () => {
  // 标记开始回显
  isEchoing.value = true

  // 重置表单
  resetFormData()

  // 等待下一个tick，确保重置完成
  await nextTick()

  // 从 props.item 中回显数据
  if (props.item.contactType) {
    // contactType是中文标签，需要转换为对应的value
    const typeOption = contactTypeOptions.value.find(item => item.label === props.item.contactType)
    if (typeOption) {
      formData.contactType = typeOption.value
    }
  }
  if (props.item.contactStrategy !== undefined && props.item.contactStrategy !== null) {
    // 如果contactStrategy是中文标签，需要转换为对应的value
    const strategyOption = contactStrategyOptions.value.find(item => item.label === props.item.contactStrategy)
    if (strategyOption) {
      formData.contactStrategy = strategyOption.value
    } else {
      // 如果不是标签，可能已经是value了，尝试类型转换后匹配
      const valueOption = contactStrategyOptions.value.find(item => {
        // 尝试数字和字符串两种匹配
        return item.value == props.item.contactStrategy ||
          item.value === props.item.contactStrategy ||
          String(item.value) === String(props.item.contactStrategy)
      })

      if (valueOption) {
        formData.contactStrategy = valueOption.value
      } else {
        formData.contactStrategy = props.item.contactStrategy
      }
    }
  }
  if (props.item.contactId) {
    formData.contactId = props.item.contactId
  }

  // 回显完成
  await nextTick()
  isEchoing.value = false

  dialogVisible.value = true
}

// 重置表单数据为默认值
const resetFormData = () => {
  Object.assign(formData, {
    contactType: '',
    contactStrategy: '',
    contactId: ''
  })
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const submitData = {
          postId: props.item.id,
          contactType: formData.contactType,
          contactStrategy: isIMContact.value ? '' : formData.contactStrategy, // IM联系方式不传策略
          contactId: isSingleStrategy.value ? formData.contactId : '' // 只有单个策略才传contactId
        }

        const res = await setContact(submitData)
        if (res.code === 200) {
          ElMessage.success('联系方式设置成功')
          dialogVisible.value = false
          // 触发父组件刷新
          emit('refresh')
        }
      } catch (error) {
      }
    }
  })
}

defineExpose({
  showDialog
})
</script>

<template>
  <el-dialog v-model="dialogVisible" title="联系方式配置" width="600px" :close-on-click-modal="false" destroy-on-close>
    <div class="dialog-content">
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px" class="contact-form">
        <!-- 联系方式 -->
        <el-form-item label="联系方式" prop="contactType">
          <el-select v-model="formData.contactType" placeholder="请选择联系方式">
            <el-option v-for="option in contactTypeOptions" :key="option.value" :label="option.label"
              :value="option.value" />
          </el-select>
        </el-form-item>

        <!-- 策略（IM联系方式不显示） -->
        <el-form-item v-if="!isIMContact" label="策略" prop="contactStrategy">
          <el-select v-model="formData.contactStrategy" placeholder="请选择策略">
            <el-option v-for="option in contactStrategyOptions" :key="option.value" :label="option.label"
              :value="option.value" />
          </el-select>
        </el-form-item>

        <!-- 联系人（仅在策略为单个时显示） -->
        <el-form-item v-if="isSingleStrategy" label="联系人" prop="contactId">
          <el-select v-model="formData.contactId" placeholder="请选择联系人" :disabled="!formData.contactType">
            <el-option v-for="contact in filteredContactList" :key="contact.id" :label="contact.name"
              :value="contact.id" />
          </el-select>
          <div v-if="!formData.contactType" class="tip-text">
            请先选择联系方式
          </div>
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
  padding: 20px;
}

.contact-form {
  .el-form-item {
    margin-bottom: 24px;
  }

  .tip-text {
    margin-top: 8px;
    font-size: 12px;
    color: #909399;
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
  padding: 0;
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
