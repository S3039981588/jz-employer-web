<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  // 当前页码
  pageNo: {
    type: Number,
    default: 1
  },
  // 每页条数
  pageSize: {
    type: Number,
    default: 10
  },
  // 总条数
  total: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['change'])

// 内部状态
const currentPage = ref(props.pageNo)
const currentPageSize = ref(props.pageSize)

// 监听props变化
watch(() => props.pageNo, (newVal) => {
  currentPage.value = newVal
})

watch(() => props.pageSize, (newVal) => {
  currentPageSize.value = newVal
})

// 处理页码变化
const handleCurrentChange = (val) => {
  currentPage.value = val
  emitChange()
}

// 处理每页条数变化
const handleSizeChange = (val) => {
  currentPageSize.value = val
  currentPage.value = 1 // 切换每页条数时重置到第一页
  emitChange()
}

// 发出change事件
const emitChange = () => {
  emit('change', {
    pageNo: currentPage.value,
    pageSize: currentPageSize.value
  })
}
</script>

<template>
  <div class="pagination-container">
    <el-pagination
      v-model:current-page="currentPage"
      v-model:page-size="currentPageSize"
      :total="total"
      :page-sizes="[10, 20, 50, 100]"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script>
export default {
  name: 'Pagination'
}
</script>

<style scoped lang="scss">
.pagination-container {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 16px 0;
  
  :deep(.el-pagination) {
    
    .el-pagination__total {
      margin-right: 16px;
      color: var(--el-text-color-regular);
    }
    
    .el-pagination__sizes {
      margin-right: 16px;
    }
    
    .el-pagination__jump {
      margin-left: 16px;
    }
    
    .btn-prev,
    .btn-next {
      background-color: var(--el-bg-color);
      border: 1px solid var(--el-border-color);
      border-radius: 4px;
      
      &:hover {
        color: var(--el-color-primary);
        border-color: var(--el-color-primary);
      }
      
      &:disabled {
        color: var(--el-text-color-disabled);
        border-color: var(--el-border-color);
        background-color: var(--el-bg-color);
      }
    }
    
    .el-pager li {
      background-color: var(--el-bg-color);
      border: 1px solid var(--el-border-color);
      border-radius: 4px;
      margin: 0 4px;
      
      &:hover {
        color: var(--el-color-primary);
        border-color: var(--el-color-primary);
      }
      
      &.active {
        color: var(--el-color-white);
        background-color: var(--el-color-primary);
        border-color: var(--el-color-primary);
      }
    }
  }
}
</style> 