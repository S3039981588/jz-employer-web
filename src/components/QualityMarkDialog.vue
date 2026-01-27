<template>
  <el-dialog
    v-model="dialogVisible"
    title="质量标记"
    width="600px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <!-- 提示信息 -->
    <el-alert
      type="info"
      :closable="false"
      show-icon
      class="mb-4"
    >
      <template #default>
        标记后，会根据标记内容调整您的报名用户群体
      </template>
    </el-alert>

    <!-- 职位选择 -->
    <div class="position-select mb-4">
      <el-form label-width="80px">
        <el-form-item label="选择职位:">
          <el-select 
            v-model="selectedPosition" 
            placeholder="请选择职位"
            style="width: 100%"
            :loading="positionLoading"
          >
            <el-option
              v-for="position in positionList"
              :key="position.id"
              :label="position.postName"
              :value="position.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
    </div>

    <!-- 标记选项 -->
    <div class="mark-options" v-loading="loading">
      <div
        v-for="option in markOptions"
        :key="option.value"
        class="mark-option"
        :class="{ active: selectedMark === option.value }"
        @click="selectMark(option.value)"
      >
        {{ option.label }}
      </div>
      
      <!-- 空状态 -->
      <el-empty 
        v-if="!loading && markOptions.length === 0" 
        description="暂无质量标记选项"
        :image-size="80"
      />
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose" :disabled="submitting">取消</el-button>
        <el-button 
          type="primary" 
          @click="handleConfirm" 
          :disabled="!selectedMark || !selectedPosition"
          :loading="submitting"
        >
          确认
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { getQualityMarkList, getCustomerOrderList, submitQualityMark } from '@/api/im'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  // 当前用户ID（对方的 IM ID），用于调用接口
  userId: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

// 对话框显示状态
const dialogVisible = ref(false)

// 标记选项（从接口获取）
const markOptions = ref([])

// 职位列表
const positionList = ref([])

// 选中的职位
const selectedPosition = ref('')

// 加载中状态
const loading = ref(false)
const positionLoading = ref(false)
const submitting = ref(false)

// 选中的标记
const selectedMark = ref('')

// 获取质量标记列表
const fetchQualityMarkList = async () => {
  try {
    loading.value = true
    const res = await getQualityMarkList()
    if (res.code === 200 && res.data) {
      markOptions.value = res.data.map(item => ({
        label: item.label,
        value: item.value
      }))
    } else {
      ElMessage.error(res.msg || '获取质量标记列表失败')
    }
  } catch (error) {
    console.error('获取质量标记列表失败:', error)
    ElMessage.error('获取质量标记列表失败')
  } finally {
    loading.value = false
  }
}

// 获取职位列表
const fetchPositionList = async () => {
  if (!props.userId) {
    console.warn('用户ID为空，无法获取职位列表')
    return
  }

  try {
    positionLoading.value = true
    const res = await getCustomerOrderList(props.userId)
    if (res.code === 200 && res.data) {
      positionList.value = res.data
      
      // 如果只有一条数据，默认选中
      if (positionList.value.length === 1) {
        selectedPosition.value = positionList.value[0].id
      }
    } else {
      ElMessage.error(res.msg || '获取职位列表失败')
    }
  } catch (error) {
    console.error('获取职位列表失败:', error)
    ElMessage.error('获取职位列表失败')
  } finally {
    positionLoading.value = false
  }
}

// 监听 modelValue 变化
watch(() => props.modelValue, (val) => {
  dialogVisible.value = val
  if (val) {
    // 打开对话框时重置选择
    selectedMark.value = ''
    selectedPosition.value = ''
    positionList.value = []
    
    // 如果标记列表为空，则获取列表
    if (markOptions.value.length === 0) {
      fetchQualityMarkList()
    }
    
    // 获取职位列表
    fetchPositionList()
  }
})

// 监听 dialogVisible 变化
watch(dialogVisible, (val) => {
  emit('update:modelValue', val)
})

// 选择标记
const selectMark = (value) => {
  selectedMark.value = value
}

// 关闭对话框
const handleClose = () => {
  dialogVisible.value = false
  selectedMark.value = ''
  selectedPosition.value = ''
}

// 确认标记
const handleConfirm = async () => {
  if (!selectedMark.value || !selectedPosition.value) {
    ElMessage.warning('请选择职位和质量标记')
    return
  }
  
  try {
    submitting.value = true
    
    // 构建提交数据
    const submitData = {
      orderIdList: [selectedPosition.value],
      qualityMark: selectedMark.value
    }
    
    console.log('提交质量标记数据:', submitData)
    
    const res = await submitQualityMark(submitData)
    
    if (res.code === 200) {
      ElMessage.success('质量标记成功')
      
      const selectedOption = markOptions.value.find(opt => opt.value === selectedMark.value)
      const selectedPos = positionList.value.find(pos => pos.id === selectedPosition.value)
      
      // 通知父组件
      emit('confirm', {
        markValue: selectedMark.value,
        markLabel: selectedOption?.label || '',
        positionId: selectedPosition.value,
        positionName: selectedPos?.postName || '',
        userId: props.userId
      })
      
      handleClose()
    } else {
      ElMessage.error(res.msg || '质量标记失败')
    }
  } catch (error) {
    console.error('提交质量标记失败:', error)
    ElMessage.error('质量标记失败')
  } finally {
    submitting.value = false
  }
}

// 组件挂载时获取标记列表
onMounted(() => {
  fetchQualityMarkList()
})
</script>

<style lang="scss" scoped>
.mb-4 {
  margin-bottom: 20px;
}

.position-select {
  :deep(.el-form-item) {
    margin-bottom: 0;
  }
  
  :deep(.el-form-item__label) {
    font-weight: 500;
    color: #606266;
  }
}

.mark-options {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  padding: 10px 0;
  min-height: 80px;
}

.mark-option {
  flex: 1;
  min-width: 120px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  font-size: 16px;
  color: #606266;
  cursor: pointer;
  transition: all 0.3s;
  user-select: none;

  &:hover {
    border-color: #409eff;
    color: #409eff;
    background-color: #ecf5ff;
  }

  &.active {
    border-color: #409eff;
    color: #409eff;
    background-color: #ecf5ff;
    font-weight: 500;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.el-alert) {
  padding: 12px 16px;
  
  .el-alert__content {
    padding: 0;
  }
}
</style>
