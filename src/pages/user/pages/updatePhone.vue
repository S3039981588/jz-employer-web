<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { useCountdown } from "@vueuse/core";
import { sendUpdatePhoneCodeAPI, updatePhoneAPI } from "@/api/user";

const emit = defineEmits(['success']);

// 表单数据
const phoneForm = ref({
  new_phone: "",
  verification_code: "",
});

const phoneRules = {
  new_phone: [
    { required: true, message: "请输入新手机号", trigger: "blur" },
    {
      pattern: /^1[3-9]\d{9}$/,
      message: "请输入正确的手机号",
      trigger: "blur",
    },
  ],
  verification_code: [
    { required: true, message: "请输入验证码", trigger: "blur" },
    { len: 6, message: "验证码长度应为6位", trigger: "blur" },
  ],
};

const phoneFormRef = ref(null);
const { remaining, start, reset } = useCountdown(0);

// 控制dialog显示状态
const dialogVisible = ref(false);

// 对外暴露的open方法
const open = () => {
  dialogVisible.value = true;
};

const handleUpdatePhone = async () => {
  if (!phoneFormRef.value) return;
  await phoneFormRef.value.validate();

  try {
    const result = await updatePhoneAPI({
      phone: phoneForm.value.new_phone,
      code: phoneForm.value.verification_code
    });
    if (result.code == 200) {
      ElMessage.success("手机号修改成功");
      dialogVisible.value = false;
      emit('success');
    }
  } catch (error) {
    ElMessage.error(error.message || "修改失败");
  }
};

const sendCode = async () => {
  if (!/^1[3-9]\d{9}$/.test(phoneForm.value.new_phone)) {
    ElMessage.warning("请输入正确的手机号");
    return;
  }
  start(60);
  const result = await sendUpdatePhoneCodeAPI({
    phone: phoneForm.value.new_phone
  });
  if (result.code === 200) {
    ElMessage.success("验证码发送成功");
  } else {
    ElMessage.error(result?.msg || "验证码发送失败");
    reset(0);
  }
};

const resetForm = () => {
  phoneForm.value = {
    new_phone: "",
    verification_code: "",
  };
};

// 暴露open方法
defineExpose({
  open
});
</script>

<template>
  <!-- 修改手机号 -->
  <el-dialog v-model="dialogVisible" title="修改手机号" width="500px" destroy-on-close @close="resetForm">
    <el-form ref="phoneFormRef" :model="phoneForm" :rules="phoneRules" label-width="100px">
      <el-form-item label="新手机号" prop="new_phone">
        <el-input v-model="phoneForm.new_phone" placeholder="请输入新手机号" />
      </el-form-item>
      <el-form-item label="验证码" prop="verification_code">
        <div class="code-input">
          <el-input v-model="phoneForm.verification_code" maxlength="6" placeholder="请输入验证码" />
          <el-button type="primary" class="send-code" :disabled="remaining > 0" @click="sendCode">
            {{ remaining > 0 ? `${remaining}s` : "获取验证码" }}
          </el-button>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleUpdatePhone">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.code-input {
  display: flex;
  gap: 10px;

  .send-code {
    width: 120px;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
