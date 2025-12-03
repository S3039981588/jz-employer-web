<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { useAppStore } from "@/stores/appStore";
import { useCountdown } from "@vueuse/core";
import { sendPasswordResetCodeAPI, changePasswordAPI } from "@/api/user";
const appStore = useAppStore();
const emit = defineEmits(['success']);

// 倒计时相关
const { remaining, start, reset } = useCountdown(0, {});

const passwordForm = ref({
    code: "",
    pwd: "",
    confirmPassword: "",
});

// 密码强度验证正则：8-20位，至少包含一个数字、一个大写字母、一个小写字母和一个特殊字符[!@#$%^&*]
const passwordPattern = /^(?=.*[0-9])(?=.*[A-Z])(?=.*[a-z])(?=.*[!@#$%^&*])[A-Za-z0-9!@#$%^&*]{8,20}$/;

const passwordRules = {
    code: [{ required: true, message: "请输入验证码", trigger: "blur" }],
    pwd: [
        { required: true, message: "请输入新密码", trigger: "blur" },
        {
            min: 8,
            max: 20,
            message: "密码长度必须在8到20位之间",
            trigger: "blur"
        },
        {
            pattern: passwordPattern,
            message: "密码必须包含至少一个数字、一个大写字母、一个小写字母和一个特殊字符[!@#$%^&*]",
            trigger: "blur"
        }
    ],
    confirmPassword: [
        { required: true, message: "请确认新密码", trigger: "blur" },
        {
            validator: (rule, value, callback) => {
                if (value !== passwordForm.value.pwd) {
                    callback(new Error("两次输入的密码不一致"));
                } else {
                    callback();
                }
            },
            trigger: "blur",
        },
    ],
};

const passwordFormRef = ref(null);
const dialogVisible = ref(false);

// 对外暴露的open方法
const open = () => {
    dialogVisible.value = true;
};

// 发送验证码
const sendCode = async () => {
    if (!passwordFormRef.value) return;

    try {
        start(60);
        const result = await sendPasswordResetCodeAPI();
        if (result?.code === 200) {
            ElMessage.success("验证码发送成功");
        } else {
            ElMessage.error(result?.msg || "验证码发送失败");
            reset(0);
        }
    } catch (error) {
        console.error(error);
        ElMessage.error("获取验证码失败");
        reset(0);
    }
};

const handleUpdatePassword = async () => {
    if (!passwordFormRef.value) return;

    try {
        await passwordFormRef.value.validate();

        const result = await changePasswordAPI({
            code: passwordForm.value.code,
            pwd: passwordForm.value.pwd
        });

        if (result?.code === 200) {
            ElMessage.success("密码修改成功，请重新登录");
            dialogVisible.value = false;
            emit('success');
            // 可以在这里添加退出登录逻辑
        } else {
            ElMessage.error(result?.msg || "密码修改失败");
        }
    } catch (error) {
        console.error(error);
        ElMessage.error(error.message || "修改失败");
    }
};

const resetForm = () => {
    passwordForm.value = {
        code: "",
        pwd: "",
        confirmPassword: "",
    };
    // 重置倒计时
    reset(0);
};

// 暴露open方法
defineExpose({
    open
});
</script>

<template>
    <el-dialog v-model="dialogVisible" title="修改密码" width="500px" destroy-on-close append-to-body @close="resetForm">
        <el-form ref="passwordFormRef" :model="passwordForm" :rules="passwordRules" label-width="100px"
            :scroll-to-error="true">
            <el-form-item label="手机验证码" prop="code">
                <el-input v-model="passwordForm.code" placeholder="请输入验证码" maxlength="6" autocomplete="off">
                    <template #append>
                        <el-button type="primary" class="send-code" :disabled="remaining > 0" @click="sendCode">
                            {{ remaining > 0 ? `${remaining}s` : "获取验证码" }}
                        </el-button>
                    </template>
                </el-input>
            </el-form-item>
            <el-form-item label="新密码" prop="pwd">
                <el-input v-model="passwordForm.pwd" type="password" placeholder="8-20位，含数字、大小写字母及特殊字符" show-password
                    maxlength="20" autocomplete="new-password" />
            </el-form-item>
            <el-form-item label="确认密码" prop="confirmPassword">
                <el-input v-model="passwordForm.confirmPassword" type="password" placeholder="请再次输入新密码" show-password
                    autocomplete="new-password" />
            </el-form-item>
        </el-form>
        <template #footer>
            <span class="dialog-footer">
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" @click="handleUpdatePassword">确定</el-button>
            </span>
        </template>
    </el-dialog>
</template>

<style lang="scss" scoped>
:deep(.el-form-item.is-error) {
    margin-bottom: 40px;
}

:deep(.el-form-item__error) {
    padding-top: 4px;
    line-height: 1.4;
}

:deep(.el-input-group__append) {
    padding: 0;

    .el-button {
        margin: 0;
        border-radius: 0;

        &.send-code {
            background-color: var(--el-color-primary);
            color: #fff;
            border-color: var(--el-color-primary);

            &:hover:not(:disabled) {
                background-color: var(--el-color-primary-light-3);
                border-color: var(--el-color-primary-light-3);
            }

            &:disabled {
                background-color: var(--el-color-primary-light-5);
                border-color: var(--el-color-primary-light-5);
                color: #fff;
                opacity: 0.6;
            }
        }
    }
}

.dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}
</style>
