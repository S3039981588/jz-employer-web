<template>
  <el-dialog
    v-model="dialogVisible"
    title="选择转交对象"
    width="500px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="transfer-dialog-content">
      <div class="account-list">
        <div
          v-for="account in accountList"
          :key="account.id"
          class="account-item"
          :class="{ selected: selectedAccount?.id === account.id }"
          @click="selectAccount(account)"
        >
          <el-radio
            :model-value="selectedAccount?.id"
            :label="account.id"
            @click.stop="selectAccount(account)"
          >
            <div class="account-info">
              <div class="avatar-wrapper">
                <el-avatar :size="40" :src="account.avatar">
                  {{ account.name?.charAt(0) }}
                </el-avatar>
                <span 
                  class="status-dot" 
                  :class="{ online: account.status, offline: !account.status }"
                  :title="account.status ? '在线' : '离线'"
                />
              </div>
              <div class="account-details">
                <div class="account-name">
                  {{ account.nickname }}
                  <span class="status-text" :class="{ online: account.status }">
                    {{ account.status ? '在线' : '离线' }}
                  </span>
                </div>
              </div>
            </div>
          </el-radio>
        </div>
      </div>

      <el-empty
        v-if="accountList.length === 0"
        description="暂无可转交的账号"
        :image-size="100"
      />

      <div v-if="selectedAccount" class="remark-section">
        <el-input
          v-model="remark"
          type="textarea"
          :rows="3"
          placeholder="请填写转交原因（必填）"
          maxlength="200"
          show-word-limit
        />
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button
          type="primary"
          @click="handleConfirm"
          :disabled="!selectedAccount || !remark.trim()"
          :loading="loading"
        >
          确认
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { getTransferAccountList, transferConversation } from '@/api/im';

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  // 当前会话的客户IM账号
  customerImAccount: {
    type: String,
    required: true
  },
  // 会话ID
  conversationID: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['update:modelValue', 'confirm']);

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

const accountList = ref([]);
const selectedAccount = ref(null);
const remark = ref('');
const loading = ref(false);

// 选择账号
const selectAccount = (account) => {
  selectedAccount.value = account;
};

// 获取可转交的账号列表
const fetchAccountList = async () => {
  try {
    const res = await getTransferAccountList();
    if (res.code === 200 && res.data) {
      accountList.value = res.data;
    } else {
      ElMessage.error(res.msg || '获取账号列表失败');
    }
  } catch (error) {
    console.error('获取账号列表失败:', error);
    ElMessage.error('获取账号列表失败');
  }
};

// 确认转交
const handleConfirm = async () => {
  if (!selectedAccount.value) {
    ElMessage.warning('请选择转交对象');
    return;
  }

  if (!remark.value || !remark.value.trim()) {
    ElMessage.warning('请填写转交原因');
    return;
  }

  loading.value = true;
  try {
    const params = {
      toAccount: selectedAccount.value.id,
      customerAccount: props.customerImAccount,
      remark: remark.value.trim()
      // conversationID: props.conversationID
    };

    const res = await transferConversation(params);
    if (res.code === 200) {
      // ElMessage.success('转交成功');
      emit('confirm', {
        toAccount: selectedAccount.value,
        customerAccount: props.customerImAccount,
        shouldRemoveConversation: false // 转交成功后不删除会话
      });
      handleClose();
    } else {
      ElMessage.error(res.msg || '转交失败');
    }
  } catch (error) {
    console.error('转交会话失败:', error);
    ElMessage.error('转交失败，请重试');
  } finally {
    loading.value = false;
  }
};

// 关闭对话框
const handleClose = () => {
  selectedAccount.value = null;
  remark.value = '';
  dialogVisible.value = false;
};

// 监听对话框打开，获取账号列表
watch(dialogVisible, (val) => {
  if (val) {
    fetchAccountList();
  }
});
</script>

<style lang="scss" scoped>
.transfer-dialog-content {
  max-height: 500px;
  overflow-y: auto;

  .account-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 16px;

    .account-item {
      padding: 12px;
      border: 1px solid var(--el-border-color);
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s ease;

      &:hover {
        background-color: var(--el-fill-color-light);
        border-color: var(--el-color-primary);
      }

      &.selected {
        background-color: var(--el-color-primary-light-9);
        border-color: var(--el-color-primary);
      }

      :deep(.el-radio) {
        width: 100%;
        height: auto;
        margin-right: 0;

        .el-radio__label {
          width: 100%;
          padding-left: 12px;
        }
      }

      .account-info {
        display: flex;
        align-items: center;
        gap: 12px;

        .avatar-wrapper {
          position: relative;

          .status-dot {
            position: absolute;
            bottom: 2px;
            right: 2px;
            width: 10px;
            height: 10px;
            border-radius: 50%;
            border: 2px solid #fff;
            
            &.online {
              background-color: #67c23a;
            }
            
            &.offline {
              background-color: #909399;
            }
          }
        }

        .account-details {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;

          .account-name {
            font-size: 15px;
            font-weight: 500;
            color: var(--el-text-color-primary);
            display: flex;
            align-items: center;
            gap: 8px;

            .status-text {
              font-size: 12px;
              font-weight: normal;
              color: var(--el-text-color-secondary);
              
              &.online {
                color: #67c23a;
              }
            }
          }

          .account-remark {
            font-size: 13px;
            color: var(--el-text-color-secondary);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .account-role {
            font-size: 13px;
            color: var(--el-text-color-secondary);
          }
        }
      }
    }
  }

  .remark-section {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid var(--el-border-color-lighter);
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
