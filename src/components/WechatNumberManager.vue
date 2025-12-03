<template>
    <div class="wechat-number-manager">
        <!-- 操作区域 -->
        <div class="actions-area">
            <el-button @click="$emit('back-to-libraries')">
                返回列表
            </el-button>
            <el-button type="primary" @click="showWechatDialog()">
                <el-icon>
                    <Plus />
                </el-icon>
                添加微信号
            </el-button>
        </div>

        <!-- 表格区域 -->
        <div class="table-area">
            <el-table :data="wechatNumbers" v-loading="loading" stripe element-loading-text="加载中...">
                <el-table-column prop="wechat_account" label="微信号" />
                <el-table-column label="二维码" width="100">
                    <template #default="{ row }">
                        <el-image v-if="row.qr_code" :src="row.qr_code" fit="cover" class="qr-thumbnail"
                            :preview-teleported="true" :preview-src-list="[row.qr_code]" />
                        <span v-else class="no-qr">无</span>
                    </template>
                </el-table-column>
                <el-table-column prop="loop_count" label="循环次数" />
                <el-table-column prop="current_usage_count" label="当前使用次数" />
                <el-table-column label="剩余次数" width="100">
                    <template #default="{ row }">
                        <span :class="{ 'low-remaining': getRemainingCount(row) <= 0 }">
                            {{ getRemainingCount(row) }}
                        </span>
                    </template>
                </el-table-column>
                <el-table-column label="是否启用">
                    <template #default="{ row }">
                        <el-tag :type="row.is_active ? 'success' : 'danger'">
                            {{ row.is_active ? '启用' : '禁用' }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column fixed="right" label="操作" align="center">
                    <template #default="{ row }">
                        <el-button link type="primary" size="small" @click="showWechatDialog(row)">
                            编辑
                        </el-button>
                        <el-button link type="danger" size="small" @click="deleteWechat(row)">
                            删除
                        </el-button>
                    </template>
                </el-table-column>
                <template #empty>
                    <el-empty description="当前号码库暂无微信号，点击上方按钮添加微信号" />
                </template>
            </el-table>
        </div>

        <!-- 微信号编辑对话框 -->
        <el-dialog v-model="wechatDialogVisible" :title="wechatFormData.id ? '编辑微信号' : '添加微信号'" width="500px"
            :close-on-click-modal="false">
            <el-form ref="wechatFormRef" :model="wechatFormData" :rules="wechatRules" label-width="100px">
                <el-form-item label="微信号:" prop="wechat_account">
                    <el-input v-model="wechatFormData.wechat_account" placeholder="请输入微信号" />
                </el-form-item>

                <el-form-item label="循环次数:" prop="loop_count">
                    <el-input-number v-model="wechatFormData.loop_count" :min="1" :max="100" placeholder="请输入循环次数" />
                </el-form-item>

                <el-form-item label="二维码:">
                    <div class="qr-upload-section">
                        <!-- 图片预览 -->
                        <div v-if="qrCodeUrl" class="qr-preview">
                            <el-image :src="qrCodeUrl" fit="cover" class="qr-image" :preview-src-list="[qrCodeUrl]" />
                            <div class="qr-actions">
                                <el-button type="danger" size="small" @click="removeQrCode">删除</el-button>
                            </div>
                        </div>

                        <!-- 上传按钮 -->
                        <div v-else class="qr-uploader">
                            <el-upload :show-file-list="false" :action="uploadAction" :headers="uploadHeaders"
                                name="image" :data="{ category: 'wechat_qr', type: 'qr_code' }" accept="image/*"
                                :on-success="handleQrCodeUpload">
                                <el-button type="primary">选择二维码图片</el-button>
                            </el-upload>
                        </div>
                    </div>
                </el-form-item>

                <el-form-item label="是否启用:">
                    <el-switch v-model="wechatFormData.is_active" />
                </el-form-item>
            </el-form>

            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="wechatDialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="saveWechat">确定</el-button>
                </span>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import {
    getWechatNumbers,
    addWechatNumber,
    editWechatNumber,
    deleteWechatNumber
} from '@/api/position'
import { useAppStore } from "@/stores/appStore"

const userStore = useAppStore()

// Props
const props = defineProps({
    libraryId: {
        type: [String, Number],
        required: true
    },
    libraryName: {
        type: String,
        required: true
    }
})

// Emits
const emit = defineEmits(['back-to-libraries', 'refresh'])

// 数据状态
const loading = ref(false)
const wechatNumbers = ref([])

// 微信号表单相关
const wechatDialogVisible = ref(false)
const wechatFormData = reactive({
    id: null,
    library_id: null,
    wechat_account: '',
    loop_count: 1,
    is_active: true,
    qr_code_url: ''
})

// 二维码上传
const qrCodeUrl = ref('')
const uploadAction = computed(() => import.meta.env.VITE_REQUEST_URL + "/img-upload")
const uploadHeaders = computed(() => ({ "J-Access-Token": userStore.token }))

// 表单验证规则
const wechatRules = {
    wechat_account: [
        { required: true, message: '请输入微信号', trigger: 'blur' }
    ],
    loop_count: [
        { required: true, message: '请输入循环次数', trigger: 'blur' },
        { type: 'number', min: 1, message: '循环次数必须大于0', trigger: 'blur' }
    ]
}

const wechatFormRef = ref(null)

// 获取微信号列表
const fetchWechatNumbers = async () => {
    if (!props.libraryId) return

    try {
        loading.value = true
        const res = await getWechatNumbers(props.libraryId)
        if (res.code === 200) {
            wechatNumbers.value = res.data.numbers || []
        } else {
            ElMessage.error(res.msg || '获取微信号列表失败')
        }
    } catch (error) {
        console.error('获取微信号列表失败:', error)
        ElMessage.error('获取微信号列表失败')
    } finally {
        loading.value = false
    }
}

// 微信号操作
const showWechatDialog = (wechat = null) => {
    if (wechat) {
        Object.assign(wechatFormData, {
            id: wechat.id,
            library_id: props.libraryId,
            wechat_account: wechat.wechat_account,
            loop_count: wechat.loop_count || 1,
            is_active: wechat.is_active !== undefined ? wechat.is_active : true,
            qr_code_url: wechat.qr_code || ''
        })
        qrCodeUrl.value = wechat.qr_code || ''
    } else {
        Object.assign(wechatFormData, {
            id: null,
            library_id: props.libraryId,
            wechat_account: '',
            loop_count: 1,
            is_active: true,
            qr_code_url: ''
        })
        qrCodeUrl.value = ''
    }

    // 清除之前的验证状态
    if (wechatFormRef.value) {
        wechatFormRef.value.clearValidate()
    }

    wechatDialogVisible.value = true
}

const saveWechat = async () => {
    if (!wechatFormRef.value) return

    await wechatFormRef.value.validate(async (valid) => {
        if (valid) {
            try {
                const data = { ...wechatFormData }
                if (qrCodeUrl.value) {
                    data.qr_code_url = qrCodeUrl.value
                }

                const isEdit = !!data.id

                // 编辑时需要将 id 字段改为 number_id
                if (isEdit) {
                    data.number_id = data.id
                    delete data.id
                }

                const res = isEdit
                    ? await editWechatNumber(data)
                    : await addWechatNumber(data)

                if (res.code === 200) {
                    ElMessage.success(isEdit ? '更新成功' : '添加成功')
                    wechatDialogVisible.value = false
                    fetchWechatNumbers()
                    emit('refresh')
                } else {
                    ElMessage.error(res.msg || '操作失败')
                }
            } catch (error) {
                console.error('保存微信号失败:', error)
                ElMessage.error('操作失败')
            }
        }
    })
}

const deleteWechat = async (wechat) => {
    try {
        await ElMessageBox.confirm(
            `确定要删除微信号"${wechat.wechat_account}"吗？删除后无法恢复。`,
            '确认删除',
            {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
            }
        )

        const res = await deleteWechatNumber(wechat.id)
        if (res.code === 200) {
            ElMessage.success('删除成功')
            fetchWechatNumbers()
            emit('refresh')
        } else {
            ElMessage.error(res.msg || '删除失败')
        }
    } catch (error) {
        if (error !== 'cancel') {
            console.error('删除微信号失败:', error)
            ElMessage.error('删除失败')
        }
    }
}

// 二维码上传处理
const handleQrCodeUpload = (response) => {
    if (response.code === 200) {
        qrCodeUrl.value = response.url
        wechatFormData.qr_code_url = response.url
    } else {
        ElMessage.error('二维码上传失败')
    }
}

const removeQrCode = () => {
    qrCodeUrl.value = ''
    wechatFormData.qr_code_url = ''
}

// 计算微信号剩余次数
const getRemainingCount = (wechat) => {
    return wechat.loop_count - (wechat.current_usage_count || 0)
}

// 监听 libraryId 变化
watch(() => props.libraryId, (newId) => {
    if (newId) {
        fetchWechatNumbers()
    }
}, { immediate: true })

// 暴露方法给父组件
defineExpose({
    fetchWechatNumbers
})
</script>

<style lang="scss" scoped>
.actions-area {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    margin-bottom: 20px;
}

.table-area {
    background: #fff;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

.qr-thumbnail {
    width: 40px;
    height: 40px;
    border-radius: 4px;
    border: 1px solid #dcdfe6;
    cursor: pointer;
}

.no-qr {
    color: #c0c4cc;
    font-size: 12px;
}

.low-remaining {
    color: #f56c6c;
    font-weight: 500;
}

.qr-upload-section {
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
    padding-top: 20px;
    text-align: right;
}

:deep(.el-table) {
    --el-table-border-color: #ebeef5;
    --el-table-header-bg-color: #f5f7fa;
}
</style>
