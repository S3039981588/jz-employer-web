<script setup>
import { useAppStore } from "@/stores/appStore";
import { computed, ref, reactive } from "vue";
import { ElMessage } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import { updateUserName } from "@/api/user";
import { storeToRefs } from "pinia";

const userStore = useAppStore();
const { userInfo } = storeToRefs(userStore);

const companyName = computed(() => userStore.company_name);
const phone = computed(() => userStore.phone);
const name = computed(() => userStore.name);

const action = import.meta.env.VITE_REQUEST_URL + "/img-upload";
const uploadHeaders = computed(() => ({ "J-Access-Token": userStore.token }));

// 账户名称编辑相关
const nameDialogVisible = ref(false);
const nameForm = reactive({
  name: "",
});

// 打开账户名称编辑对话框
const handleEditName = () => {
  nameForm.name = name.value;
  nameDialogVisible.value = true;
};

// 提交账户名称更新
const handleNameSubmit = async () => {
  try {
    const res = await updateUserName({ nickname: nameForm.name });
    if (res.code === 200) {
      userStore.updateUserInfo({
        name: nameForm.name,
        nickname: nameForm.name,
      });
      ElMessage.success("账户名称更新成功");
      nameDialogVisible.value = false;
    } else {
      ElMessage.error(res.msg || "更新失败");
    }
  } catch (error) {
    console.error("账户名称更新失败:", error);
    ElMessage.error("更新失败");
  }
};

// 头像上传成功回调
const handleAvatarSuccess = async (response) => {
  if (response.code === 200) {
    try {
      // 调用 updateUserName 接口保存头像
      const res = await updateUserName({ avatar: response.data });
      if (res.code === 200) {
        // 拼接时间戳，强制刷新头像
        const avatarPathWithTimestamp = response.data + "?t=" + Date.now();
        userStore.updateUserInfo({
          avatar_path: avatarPathWithTimestamp,
        });
        ElMessage.success("头像更新成功");
      } else {
        ElMessage.error(res.msg || "头像保存失败");
      }
    } catch (error) {
      console.error("头像保存失败:", error);
      ElMessage.error("头像保存失败");
    }
  } else {
    ElMessage.error("头像上传失败");
  }
};

const appStore = useAppStore();
</script>

<template>
  <el-card class="flex-1" shadow="never">
    <template #header>
      <span class="title">个人信息</span>
    </template>
    <div class="info-content">
      <div class="info-item">
        <div class="item-left">
          <span class="item-label">头像</span>
          <div class="avatar-wrapper">
            <el-upload class="avatar-uploader" :show-file-list="false" :action="action" :headers="uploadHeaders"
              name="file" accept="image/*" :on-success="handleAvatarSuccess">
              <el-avatar :size="64" :src="userInfo.avatar_path">
                {{ name?.charAt(0)?.toUpperCase() }}
              </el-avatar>
              <div class="avatar-hover-mask">
                <el-icon class="upload-icon">
                  <Plus />
                </el-icon>
              </div>
            </el-upload>
          </div>
        </div>

        <el-icon>
          <ArrowRight />
        </el-icon>
      </div>

      <div class="info-item">
        <div class="item-left">
          <span class="item-label">帐号名称</span>
          <span class="item-value">{{ name }}</span>
        </div>
        <el-button v-if="appStore.level == 0" type="primary" link @click="handleEditName">修改名称</el-button>
      </div>

      <div class="info-item">
        <div class="item-left">
          <span class="item-label">账号</span>
          <span class="item-value">{{ phone }}</span>
        </div>
      </div>

      <div class="info-item">
        <div class="item-left">
          <span class="item-label">公司</span>
          <span class="item-value">{{ companyName }}</span>
        </div>
      </div>
    </div>

    <!-- 账户名称编辑对话框 -->
    <el-dialog v-model="nameDialogVisible" title="修改账户名称" width="400px" :close-on-click-modal="false">
      <el-form :model="nameForm" label-width="80px">
        <el-form-item label="账户名称" prop="name">
          <el-input v-model="nameForm.name" placeholder="请输入账户名称" maxlength="15" show-word-limit />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="nameDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleNameSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </el-card>
</template>

<style lang="scss" scoped>
.title {
  height: 64px;
  font-size: 20px;
  color: #0d1110;
}

.info-content {
  padding: 20px;

  .info-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 0;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .item-left {
      display: flex;
      align-items: center;
      gap: 20px;

      .item-label {
        width: 100px;
        font-size: 16px;
        color: #333;
      }

      .item-value {
        font-size: 14px;
        color: #666;
      }

      .avatar-wrapper {
        position: relative;
        width: 64px;
        height: 64px;
        border-radius: 50%;
        overflow: hidden;
        cursor: pointer;

        &:hover {
          .avatar-hover-mask {
            opacity: 1;
          }
        }

        .avatar-hover-mask {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.3s ease;

          .upload-icon {
            color: #fff;
            font-size: 20px;
          }
        }
      }
    }
  }
}

.avatar-edit-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;

  .upload-tip {
    margin-top: 10px;
    color: #666;
    font-size: 14px;
  }
}

:deep(.avatar-uploader) {
  .el-upload {
    width: 100%;
    height: 100%;
  }
}

.dialog-footer {
  padding-top: 20px;
  text-align: right;
}
</style>
