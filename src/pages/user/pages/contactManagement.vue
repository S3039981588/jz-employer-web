<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import {
    getContactList,
    addContact,
    editContact,
    deleteContact
} from '@/api/position'
import { useAppStore } from "@/stores/appStore"
import { getSimpleListAPI } from '@/api/user'

const userStore = useAppStore()

// 数据状态
const loading = ref(false)
const contactList = ref([])

// 联系方式表单相关
const contactDialogVisible = ref(false)
const contactFormData = reactive({
    id: null,
    name: '',
    contactType: '微信号',
    value1Enc: '',
    qrFileId: '',
    value2Enc: ''
})

// 二维码上传
const qrCodeUrl = ref('')
const uploadAction = computed(() => import.meta.env.VITE_REQUEST_URL + "/img-upload")
const uploadHeaders = computed(() => ({ "J-Access-Token": userStore.token }))

// 联系方式选项（从字典表获取）
const contactTypeOptions = ref([])

// 加载联系方式字典
async function loadContactTypes() {
    try {
        const res = await getSimpleListAPI({ type: 'contact_way' })
        if (res.code === 200 && res.data) {
            contactTypeOptions.value = res.data
        }
    } catch (error) {
        console.error('获取联系方式字典失败:', error)
    }
}

// 表单验证规则
const contactRules = {
    name: [
        { required: true, message: '请输入联系人', trigger: 'blur' }
    ],
    contactType: [
        { required: true, message: '请选择联系方式', trigger: 'change' }
    ]
}

const contactFormRef = ref(null)

// 计算当前联系方式的label
const currentContactLabel = computed(() => {
    const selectedType = contactTypeOptions.value.find(
        item => item.value === contactFormData.contactType
    )
    return selectedType ? selectedType.label : '联系方式'
})

// 判断是否为手机号类型（通过字典label判断）
const isPhoneType = computed(() => {
    const selectedType = contactTypeOptions.value.find(
        item => item.value === contactFormData.contactType
    )
    return selectedType && selectedType.label === '手机号'
})

// 获取联系方式列表
const fetchContactList = async () => {
    try {
        loading.value = true
        const res = await getContactList()
        if (res.code === 200) {
            contactList.value = res.data || []
        } else {
            ElMessage.error(res.msg || '获取联系方式列表失败')
        }
    } catch (error) {
        console.error('获取联系方式列表失败:', error)
        ElMessage.error('获取联系方式列表失败')
    } finally {
        loading.value = false
    }
}

// 显示联系方式对话框
const showContactDialog = (contact = null) => {
    if (contact) {
        Object.assign(contactFormData, {
            id: contact.id,
            name: contact.name || '',
            contactType: contact.contactType || (contactTypeOptions.value[0]?.value || ''),
            value1Enc: contact.value1 || '',
            qrFileId: contact.qrFileId || '',
            value2Enc: contact.value2 || ''
        })
        qrCodeUrl.value = contact.qrFileId || ''
    } else {
        Object.assign(contactFormData, {
            id: null,
            name: '',
            contactType: contactTypeOptions.value[0]?.value || '',
            value1Enc: '',
            qrFileId: '',
            value2Enc: ''
        })
        qrCodeUrl.value = ''
    }

    // 清除之前的验证状态
    if (contactFormRef.value) {
        contactFormRef.value.clearValidate()
    }

    contactDialogVisible.value = true
}

// 保存联系方式
const saveContact = async () => {
    if (!contactFormRef.value) return

    await contactFormRef.value.validate(async (valid) => {
        if (valid) {
            try {
                const data = {
                    name: contactFormData.name,
                    contactType: contactFormData.contactType,
                    value1Enc: contactFormData.value1Enc,
                    qrFileId: qrCodeUrl.value || '',
                    value2Enc: contactFormData.value2Enc || ''
                }

                const isEdit = !!contactFormData.id
                if (isEdit) {
                    data.id = contactFormData.id
                }

                const res = isEdit
                    ? await editContact(data)
                    : await addContact(data)

                if (res.code === 200) {
                    ElMessage.success(isEdit ? '更新成功' : '添加成功')
                    contactDialogVisible.value = false
                    fetchContactList()
                } else {
                    ElMessage.error(res.msg || '操作失败')
                }
            } catch (error) {
                console.error('保存联系方式失败:', error)
                ElMessage.error('操作失败')
            }
        }
    })
}

// 删除联系方式
const getDeleteContact = async (contact) => {
    try {
        await ElMessageBox.confirm(
            `确定要删除"${contact.name}"吗？删除后无法恢复。`,
            '确认删除',
            {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
            }
        )

        const res = await deleteContact({
            id: contact.id
        })
        if (res.code === 200) {
            ElMessage.success('删除成功')
            fetchContactList()
        } else {
            ElMessage.error(res.msg || '删除失败')
        }
    } catch (error) {
        if (error !== 'cancel') {
            console.error('删除联系方式失败:', error)
            ElMessage.error('删除失败')
        }
    }
}

// 二维码上传成功
const handleQrCodeUpload = (response) => {
    if (response.code === 200) {
        qrCodeUrl.value = response.data
        contactFormData.qrFileId = response.data
        ElMessage.success('二维码上传成功')
    } else {
        ElMessage.error('二维码上传失败')
    }
}

const removeQrCode = () => {
    qrCodeUrl.value = ''
    contactFormData.qrFileId = ''
}

// 计算剩余次数
const getRemainingCount = (contact) => {
    return contact.loop_count - (contact.current_usage_count || 0)
}

// 获取联系方式的显示名称
const getContactTypeLabel = (value) => {
    const type = contactTypeOptions.value.find(item => item.value === value)
    return type ? type.label : value
}

// 处理状态切换
const handleStatusChange = async (contact) => {
    try {
        const res = await editContact({
            id: contact.id,
            status: contact.status
        })
        if (res.code === 200) {
            ElMessage.success(contact.status ? '已启用' : '已禁用')
        } else {
            // 失败时恢复原状态
            contact.status = !contact.status
            ElMessage.error(res.msg || '状态更新失败')
        }
    } catch (error) {
        // 失败时恢复原状态
        contact.status = !contact.status
        console.error('状态更新失败:', error)
        ElMessage.error('状态更新失败')
    }
}

onMounted(async () => {
    await loadContactTypes()
    fetchContactList()
})
</script>

<template>
    <el-card class="flex-1" shadow="never">
        <template #header>
            <div class="card-header">
                <span class="title">联系方式管理</span>
                <div class="header-actions">
                    <el-button type="primary" @click="showContactDialog()">
                        <el-icon>
                            <Plus />
                        </el-icon>
                        添加联系方式
                    </el-button>
                </div>
            </div>
        </template>

        <!-- 联系方式列表 -->
        <div class="contact-list">
            <el-table :data="contactList" v-loading="loading" stripe element-loading-text="加载中...">
                <el-table-column prop="name" label="联系人" />
                <el-table-column label="联系方式">
                    <template #default="{ row }">
                        {{ getContactTypeLabel(row.contactType) }}
                    </template>
                </el-table-column>
                <el-table-column label="联系内容">
                    <template #default="{ row }">
                        <div>
                            <div v-if="row.value1">{{ row.value1 }}</div>
                            <div v-if="row.value2 && getContactTypeLabel(row.contactType) === '手机号'"
                                style="color: #909399; font-size: 12px;">
                                备用：{{ row.value2 }}
                            </div>
                            <span v-if="!row.value1 && !row.value2">-</span>
                        </div>
                    </template>
                </el-table-column>
                <el-table-column label="二维码">
                    <template #default="{ row }">
                        <el-image v-if="row.qrFileId" :src="row.qrFileId" fit="cover" class="qr-thumbnail"
                            :preview-teleported="true" :preview-src-list="[row.qrFileId]" />
                        <span v-else class="no-qr">无</span>
                    </template>
                </el-table-column>
                <el-table-column label="状态">
                    <template #default="{ row }">
                        <el-switch
                            v-model="row.status"
                            :active-value="true"
                            :inactive-value="false"
                            @click="handleStatusChange(row)"
                        />
                    </template>
                </el-table-column>
                <el-table-column fixed="right" label="操作" align="center" width="150">
                    <template #default="{ row }">
                        <el-button link type="primary" size="small" @click="showContactDialog(row)">
                            编辑
                        </el-button>
                        <el-button link type="danger" size="small" @click="getDeleteContact(row)">
                            删除
                        </el-button>
                    </template>
                </el-table-column>
                <template #empty>
                    <el-empty description="暂无联系方式，点击上方按钮添加联系方式" />
                </template>
            </el-table>
        </div>

        <!-- 联系方式编辑对话框 -->
        <el-dialog v-model="contactDialogVisible" :title="contactFormData.id ? '编辑联系方式' : '添加联系方式'" width="500px"
            :close-on-click-modal="false">
            <el-form ref="contactFormRef" :model="contactFormData" :rules="contactRules" label-width="130px">
                <el-form-item label="联系人:" prop="name">
                    <el-input v-model="contactFormData.name" placeholder="请输入联系人" />
                </el-form-item>

                <el-form-item label="联系方式:" prop="contactType">
                    <el-select v-model="contactFormData.contactType" placeholder="请选择联系方式" style="width: 100%">
                        <el-option v-for="item in contactTypeOptions" :key="item.value" :label="item.label"
                            :value="item.value" />
                    </el-select>
                </el-form-item>

                <!-- 手机号类型：显示手机号和备用手机号 -->
                <template v-if="isPhoneType">
                    <el-form-item :label="currentContactLabel + ':'" prop="value1Enc">
                        <el-input v-model="contactFormData.value1Enc" :placeholder="'请输入' + currentContactLabel"
                            maxlength="11" />
                    </el-form-item>

                    <el-form-item label="备用手机号:" prop="value2Enc">
                        <el-input v-model="contactFormData.value2Enc" placeholder="请输入备用手机号" maxlength="11" />
                    </el-form-item>
                </template>

                <!-- 其他类型：显示对应方式和二维码 -->
                <template v-else>
                    <el-form-item :label="currentContactLabel + ':'" prop="value1Enc">
                        <el-input v-model="contactFormData.value1Enc" :placeholder="'请输入' + currentContactLabel" />
                    </el-form-item>

                    <el-form-item label="二维码:">
                        <div class="qr-upload-section">
                            <!-- 图片预览 -->
                            <div v-if="qrCodeUrl" class="qr-preview">
                                <el-image :src="qrCodeUrl" fit="cover" class="qr-image"
                                    :preview-src-list="[qrCodeUrl]" />
                                <div class="qr-actions">
                                    <el-button type="danger" size="small" @click="removeQrCode">删除</el-button>
                                </div>
                            </div>

                            <!-- 上传按钮 -->
                            <div v-else class="qr-uploader">
                                <el-upload :show-file-list="false" :action="uploadAction" :headers="uploadHeaders"
                                    name="file" accept="image/*" :on-success="handleQrCodeUpload">
                                    <el-button type="primary">选择二维码图片</el-button>
                                </el-upload>
                            </div>
                        </div>
                    </el-form-item>
                </template>
            </el-form>

            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="contactDialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="saveContact">确定</el-button>
                </span>
            </template>
        </el-dialog>
    </el-card>
</template>

<style lang="scss" scoped>
.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 0;

    .title {
        font-size: 20px;
        font-weight: 500;
        color: #0d1110;
    }

    .header-actions {
        display: flex;
        gap: 12px;
    }
}

.contact-list {
    background: #fff;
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

:deep(.el-card) {
    border: none;

    .el-card__body {
        padding: 20px;
    }
}

:deep(.el-table) {
    --el-table-border-color: #ebeef5;
    --el-table-header-bg-color: #f5f7fa;
}
</style>
