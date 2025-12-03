<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import {
    getWechatLibraries,
    createWechatLibrary,
    updateWechatLibrary,
    deleteWechatLibrary,
    getWechatNumbers
} from '@/api/position'
import WechatNumberManager from '@/components/WechatNumberManager.vue'

// 数据状态
const loading = ref(false)

// 号码库相关
const libraries = ref([])
const libraryDialogVisible = ref(false)
const libraryFormData = reactive({
    library_id: null,
    library_name: '',
    description: '',
    display_type: 'account',
    single_loop_count: 1,
    is_active: true
})

// 当前选中的号码库
const currentLibraryId = ref(null)
const currentLibraryName = ref('')
const currentLibraryDisplayType = ref('account')

// 微信号管理组件引用
const wechatNumberManagerRef = ref(null)

// 表单验证规则
const libraryRules = {
    library_name: [
        { required: true, message: '请输入号码库名称', trigger: 'blur' }
    ],
    single_loop_count: [
        { required: true, message: '请输入单号码单循环展示次数', trigger: 'blur' },
        { type: 'number', min: 1, message: '循环次数必须大于0', trigger: 'blur' }
    ]
}

const libraryFormRef = ref(null)

// 获取号码库列表
const fetchLibraries = async () => {
    try {
        loading.value = true
        const res = await getWechatLibraries()
        if (res.code === 200) {
            // 适配新的数据格式，如果返回的是数组则直接使用，如果是单个对象则包装成数组
            libraries.value = Array.isArray(res.data.library) ? res.data.library : [res.data.library]
            // 获取每个号码库的统计信息
            for (const library of libraries.value) {
                fetchLibraryStats(library)
            }
        } else {
            ElMessage.error(res.msg || '获取号码库列表失败')
        }
    } catch (error) {
        console.error('获取号码库列表失败:', error)
        ElMessage.error('获取号码库列表失败')
    } finally {
        loading.value = false
    }
}


// 号码库操作
const showLibraryDialog = (library = null) => {
    if (library) {
        Object.assign(libraryFormData, {
            library_id: library.id,
            library_name: library.library_name,
            description: library.description || '',
            display_type: library.display_type || 'account',
            single_loop_count: library.single_loop_count || 1,
            is_active: library.is_active !== undefined ? library.is_active : true
        })
    } else {
        Object.assign(libraryFormData, {
            library_id: null,
            library_name: '',
            description: '',
            single_loop_count: 1,
            is_active: true
        })
    }

    // 清除之前的验证状态
    if (libraryFormRef.value) {
        libraryFormRef.value.clearValidate()
    }

    libraryDialogVisible.value = true
}

const saveLibrary = async () => {
    if (!libraryFormRef.value) return

    await libraryFormRef.value.validate(async (valid) => {
        if (valid) {
            const isEdit = !!libraryFormData.library_id

            // 根据是新建还是编辑，准备不同的数据
            const submitData = isEdit
                ? libraryFormData  // 编辑时传递完整数据
                : { library_name: libraryFormData.library_name }  // 新建时只传递名称

            const res = isEdit
                ? await updateWechatLibrary(submitData)
                : await createWechatLibrary(submitData)

            if (res.code === 200) {
                ElMessage.success(isEdit ? '更新成功' : '创建成功')
                libraryDialogVisible.value = false

                // 如果是编辑当前选中的号码库，更新当前展示方式
                if (isEdit && libraryFormData.library_id === currentLibraryId.value) {
                    currentLibraryDisplayType.value = libraryFormData.display_type
                }

                fetchLibraries()
            }
        }
    })
}

const deleteLibrary = async (library) => {
    try {
        await ElMessageBox.confirm(
            `确定要删除号码库"${library.library_name}"吗？删除后无法恢复。`,
            '确认删除',
            {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
            }
        )

        const res = await deleteWechatLibrary(library.id)
        if (res.code === 200) {
            ElMessage.success('删除成功')
            fetchLibraries()
        } else {
            ElMessage.error(res.msg || '删除失败')
        }
    } catch (error) {
        if (error !== 'cancel') {
            console.error('删除号码库失败:', error)
            ElMessage.error('删除失败')
        }
    }
}


// 选择号码库
const selectLibrary = (library) => {
    currentLibraryId.value = library.id
    currentLibraryName.value = library.library_name
    currentLibraryDisplayType.value = library.display_type || 'account'
}

// 返回号码库列表
const backToLibraries = () => {
    currentLibraryId.value = null
    currentLibraryName.value = ''
    currentLibraryDisplayType.value = 'account'
}

// 处理展示方式变化
const handleDisplayTypeChange = async (newDisplayType) => {
    if (newDisplayType === 'qrcode') {
        // 切换到二维码展示时，检查所有微信号是否都有二维码
        try {
            const res = await getWechatNumbers(libraryFormData.library_id)
            if (res.code === 200) {
                const numbers = res.data.numbers || []
                const numbersWithoutQR = numbers.filter(item => !item.qr_code)

                if (numbersWithoutQR.length > 0) {
                    ElMessage.warning(`当前号码库中有 ${numbersWithoutQR.length} 个微信号没有二维码，无法切换到二维码展示模式`)
                    // 恢复原来的选择
                    libraryFormData.display_type = 'account'
                    return
                }
            }
        } catch (error) {
            console.error('检查微信号二维码失败:', error)
            ElMessage.error('检查微信号二维码失败')
            libraryFormData.display_type = 'account'
        }
    }
}

// 号码库统计信息缓存
const libraryStats = ref({})

// 获取号码库统计信息
const fetchLibraryStats = async (library) => {
    try {
        const res = await getWechatNumbers(library.id)
        if (res.code === 200) {
            libraryStats.value[library.id] = {
                total: res.data.numbers ? res.data.numbers.length : 0,
                active: res.data.numbers ? res.data.numbers.filter(item => item.is_active).length : 0
            }
        }
    } catch (error) {
        console.error('获取统计信息失败:', error)
        libraryStats.value[library.id] = {
            total: 0,
            active: 0
        }
    }
}

// 获取显示用的统计信息
const getLibraryStats = (library) => {
    const stats = libraryStats.value[library.id]
    return stats || { total: '-', active: '-' }
}


onMounted(() => {
    fetchLibraries()
})
</script>

<template>
    <el-card class="flex-1" shadow="never">
        <template #header>
            <div class="card-header">
                <span class="title">微信号码库管理</span>
                <div class="header-actions" v-if="!currentLibraryId">
                    <el-button type="primary" @click="showLibraryDialog()">
                        <el-icon>
                            <Plus />
                        </el-icon>
                        新建号码库
                    </el-button>
                </div>
            </div>
            <div class="breadcrumb" v-if="currentLibraryId">
                <el-breadcrumb separator=">">
                    <el-breadcrumb-item><a href="javascript:void(0)"
                            @click="backToLibraries">号码库列表</a></el-breadcrumb-item>
                    <el-breadcrumb-item>{{ currentLibraryName }}</el-breadcrumb-item>
                </el-breadcrumb>
            </div>
        </template>

        <!-- 号码库列表视图 -->
        <div v-if="!currentLibraryId" class="libraries-view">
            <el-table :data="libraries" v-loading="loading" stripe element-loading-text="加载中...">
                <el-table-column prop="library_name" label="号码库名称" />
                <el-table-column label="号码数量">
                    <template #default="{ row }">
                        <span>{{ getLibraryStats(row).active }}/{{ getLibraryStats(row).total }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="single_loop_count" label="循环展示次数" />
                <el-table-column label="是否启用" width="100">
                    <template #default="{ row }">
                        <el-tag :type="row.is_active ? 'success' : 'danger'">
                            {{ row.is_active ? '启用' : '禁用' }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column fixed="right" label="操作" align="center" width="280">
                    <template #default="{ row }">
                        <el-button link type="primary" size="small" @click="selectLibrary(row)">
                            管理微信号
                        </el-button>
                        <el-button link type="primary" size="small" @click="showLibraryDialog(row)">
                            编辑
                        </el-button>
                        <!-- <el-button link type="danger" size="small" @click="deleteLibrary(row)">
                            删除
                        </el-button> -->
                    </template>
                </el-table-column>
                <template #empty>
                    <el-empty description="暂无号码库，点击上方按钮创建第一个号码库" />
                </template>
            </el-table>
        </div>

        <!-- 微信号管理视图 -->
        <WechatNumberManager v-else ref="wechatNumberManagerRef" :library-id="currentLibraryId"
            :library-name="currentLibraryName" :display-type="currentLibraryDisplayType"
            @back-to-libraries="backToLibraries" @refresh="fetchLibraries" />

        <!-- 号码库编辑对话框 -->
        <el-dialog v-model="libraryDialogVisible" :title="libraryFormData.library_id ? '编辑号码库' : '新建号码库'" width="500px"
            :close-on-click-modal="false">
            <el-form ref="libraryFormRef" :model="libraryFormData" :rules="libraryRules" label-width="140px">
                <el-form-item label="号码库名称:" prop="library_name">
                    <el-input v-model="libraryFormData.library_name" placeholder="请输入号码库名称" />
                </el-form-item>

                <el-form-item label="描述:" v-if="libraryFormData.library_id">
                    <el-input v-model="libraryFormData.description" type="textarea" :rows="3"
                        placeholder="请输入号码库描述（可选）" />
                </el-form-item>

                <el-form-item label="展示方式:" v-if="libraryFormData.library_id">
                    <el-select v-model="libraryFormData.display_type" placeholder="请选择号码库展示方式"
                        @change="handleDisplayTypeChange">
                        <el-option label="微信账号" value="account" />
                        <el-option label="微信二维码" value="qrcode" />
                    </el-select>
                </el-form-item>

                <el-form-item label="循环展示次数:" prop="single_loop_count" v-if="libraryFormData.library_id">
                    <el-input-number v-model="libraryFormData.single_loop_count" :min="1" :max="100"
                        placeholder="请输入循环次数" />
                </el-form-item>

                <el-form-item label="是否启用:" v-if="libraryFormData.library_id">
                    <el-switch v-model="libraryFormData.is_active" />
                </el-form-item>
            </el-form>

            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="libraryDialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="saveLibrary">确定</el-button>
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

.breadcrumb {
    margin-top: 12px;

    :deep(.el-breadcrumb__item) {
        .el-breadcrumb__inner {
            color: #606266;

            &.is-link {
                color: #409EFF;
                cursor: pointer;

                &:hover {
                    color: #66b1ff;
                }
            }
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
