<script setup>
import { ref, reactive, onMounted, nextTick } from "vue";
import { ElMessage } from "element-plus";
import { getEmployeeAdd, getEmployeeUpdate } from "@/api/user";

const emit = defineEmits(["refresh"]);

const dialogVisible = ref(false);

const formData = reactive({
  nickname: "",
  remark: "",
  pwd: "",
});

const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error("请输入密码"));
    return;
  }

  // 定义三个条件
  const hasLengthAndAlphanumeric =
    /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,64}$/.test(value);
  const hasSpecialChar = /[!@#$%^&*()]/.test(value);
  const hasUpperAndLower = /^(?=.*[a-z])(?=.*[A-Z])/.test(value);

  // 计算满足的条件数量
  const conditionsMet = [
    hasLengthAndAlphanumeric,
    hasSpecialChar,
    hasUpperAndLower,
  ].filter(Boolean).length;

  if (conditionsMet < 2) {
    callback(
      new Error(
        "密码需满足以下条件中的至少2项：\n1. 长度在8-64位之间且同时包含数字和字母\n2. 包含特殊符号(!@#$%^&*()等)\n3. 同时包含大小写字母"
      )
    );
  } else {
    callback();
  }
};

const rules = {
  nickname: [{ required: true, message: "请输入客服名称", trigger: "blur" }],
  mobileEnc: [
    { required: true, message: "请输入账号", trigger: "blur" },
    { pattern: /^\d{10}$/, message: "账号必须是10位数字", trigger: "blur" },
  ],
  pwd: [
    {
      required: true,
      message: "请输入密码",
      trigger: "blur",
    },
    {
      validator: (rule, value, callback) => {
        // 如果是编辑模式，不验证密码
        if (formData.employee_id && !value) {
          callback();
          return;
        }
        // 如果密码为空，不进行自定义校验
        if (!value) {
          callback();
          return;
        }
        // 新增模式才验证密码
        validatePassword(rule, value, callback);
      },
      trigger: "blur",
    },
  ],
};

const formRef = ref(null);

const showDialog = (row) => {
  dialogVisible.value = true;
  nextTick(() => {
    // 重置表单数据
    if (row) {
      Object.assign(formData, {
        id: row?.id || "",
        nickname: row?.nickname || "",
        remark: row?.remark || "",
      });
    }
  });
};
const handleCancel = () => {
  dialogVisible.value = false;
  // 重置表单
  if (formRef.value) {
    formRef.value.resetFields();
  }
  if (formData.id) {
    formData.id = "";
  }
};

const handleSubmit = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(async (valid) => {
    if (valid) {
      let res;
      // 处理提交数据
      const submitData = { ...formData };
      // 如果是编辑模式且密码为空，删除password字段
      if (formData.id && !formData.password) {
        delete submitData.password;
      }

      if (formData.id) {
        res = await getEmployeeUpdate(submitData);
      } else {
        res = await getEmployeeAdd(submitData);
      }
      if (res.code == 200) {
        emit("refresh");
        ElMessage.success("创建成功");
        handleCancel();
      }
    }
  });
};

defineExpose({
  showDialog,
});
</script>

<template>
  <el-dialog v-model="dialogVisible" :title="formData.id ? '编辑子账号' : '创建子账号'" width="500px"
    :close-on-click-modal="false" destroy-on-close>
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px" class="create-form" autocomplete="off">
      <el-form-item label="客服名称" prop="nickname" required>
        <el-input autocomplete="new-employee-nickname" v-model="formData.nickname" placeholder="请输入客服名称"
          maxlength="15" />
      </el-form-item>

      <el-form-item v-if="!formData.id" label="账号" prop="mobileEnc" required>
        <el-input autocomplete="off" type="text" v-model="formData.mobileEnc" placeholder="请输入10位数字账号" maxlength="10"
          oninput="value=value.replace(/[^\d]/g,'')" readonly @focus="$event.target.removeAttribute('readonly')" />
      </el-form-item>
      <el-form-item label="密码" :prop="formData.id ? '' : 'pwd'">
        <el-input autocomplete="new-password" v-model="formData.pwd" type="password"
          :placeholder="formData.id ? '不填则保持原密码' : '请输入密码'" show-password readonly
          @focus="$event.target.removeAttribute('readonly')" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" placeholder="请输入备注" maxlength="10" />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleSubmit"> 提交 </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.create-form {
  padding: 20px;

  :deep(.el-form-item) {
    margin-bottom: 22px;

    &:last-child {
      margin-bottom: 0;
    }

    // 修改错误提示样式
    .el-form-item__error {
      position: static;
      white-space: pre-line;
      line-height: 1.5;
      max-width: 100%;
      padding: 4px 0;
    }

    // 调整表单项间距
    &.is-error {
      margin-bottom: 0;

      .el-form-item__error {
        margin-bottom: 8px;
      }
    }
  }
}

.dialog-footer {
  padding-top: 10px;
  text-align: right;
}

:deep(.el-dialog) {
  border-radius: 8px;

  .el-dialog__header {
    margin-right: 0;
    padding: 20px;
    border-bottom: 1px solid #eee;
  }

  .el-dialog__body {
    padding: 0;
  }

  .el-dialog__footer {
    padding: 10px 20px 20px;
    border-top: 1px solid #eee;
  }
}
</style>
