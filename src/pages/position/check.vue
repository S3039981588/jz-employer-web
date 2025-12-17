<script setup>
import { computed, ref } from "vue";
import contact from "./contact.vue";
import dayjs from "dayjs";
import { ElMessage, ElMessageBox } from "element-plus";
import { Delete, UploadFilled, Loading, ZoomIn, InfoFilled, Picture, Document } from "@element-plus/icons-vue";
import {
  offlinePosition,
  onlinePosition,
  getAutoMessages,
  updateAutoMessages,
  uploadImage,
  getAutoSettings,
  setAutoTask
} from "@/api/position";
import { useRouter } from "vue-router";
import gold from "@/assets/icon/gold.png";


const router = useRouter();

const contactDialog = ref(null);
const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
});
const emit = defineEmits(["refresh"]);

const created_at = computed(() =>
  dayjs(props.item.createTime).format("YYYY-MM-DD HH:mm:ss")
);

// 计算薪资显示
const salaryDisplay = computed(() => {
  if (props.item.salaryFace) {
    return '面议';
  }
  const min = props.item.salaryMin || 0;
  const max = props.item.salaryMax || 0;
  const unit = props.item.salaryUnit || '';
  return `${min}-${max}${unit}`;
});

// 计算地址显示
const addressDisplay = computed(() => {
  if (props.item.addressNoLimit) {
    return '不限地址';
  }
  const parts = [
    props.item.province,
    props.item.city,
    props.item.country,
    props.item.address
  ].filter(part => part); // 过滤掉空值
  return parts.join('');
});

// 自动回复相关状态
const autoReplyDialog = ref(false);
const autoReplyLoading = ref(false);
const autoMessages = ref([
  { type: 1, content: '' },
  { type: 1, content: '' },
  { type: 1, content: '' }
]);

// 全屏预览相关状态
const fullscreenDialog = ref(false);
const fullscreenImage = ref('');
const fullscreenImageName = ref('');

// 自动控制相关状态
const autoControlDialog = ref(false);
const autoControlLoading = ref(false);
const autoSettings = ref({
  autoPause: false,        // 自动下线
  pauseAtTime: '',         // 下线时间
  autoOpen: false,         // 自动上线
  openAtTime: '',          // 上线时间
  exemptDayList: [],       // 豁免日列表
});

// 周几选项（注意：后端使用 1-7 表示周一到周日）
const weekDayOptions = [
  { label: '周一', value: 1 },
  { label: '周二', value: 2 },
  { label: '周三', value: 3 },
  { label: '周四', value: 4 },
  { label: '周五', value: 5 },
  { label: '周六', value: 6 },
  { label: '周日', value: 7 },
];


const getContact = () => {
  contactDialog.value.showDialog();
}


async function handleOffline() {
  try {
    await ElMessageBox.confirm("您确定要下线该岗位吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });
    const result = await offlinePosition(props.item.id);
    if (result.code === 200) {
      ElMessage.success("下线成功");
      emit("refresh");
    }
  } catch (error) {
    console.error("下线失败:", error);
  }
}

async function handleOnline() {
  try {
    await ElMessageBox.confirm("您确定要上线该岗位吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });
    const result = await onlinePosition(props.item.id);
    if (result.code === 200) {
      ElMessage.success("上线成功");
      emit("refresh");
    }
  } catch (error) {
    console.error("上线失败:", error);
  }
}

async function handleDetail(type) {
  router.push({
    path: "/position/detail",
    query: { id: props.item.id, type },
  });
}

// 获取自动回复
async function getAutoReply() {
  try {
    autoReplyLoading.value = true;
    const result = await getAutoMessages({
      postId: props.item.id,
    });
    if (result.code === 200 && result.data) {
      autoReplyDialog.value = true;

      // 直接使用返回的数据数组
      let parsedData = Array.isArray(result.data) ? result.data : [];

      console.log('接口返回数据:', parsedData);

      // 按sort排序
      const sortedData = parsedData.sort((a, b) => (a.sort || 0) - (b.sort || 0));

      // 处理数据格式
      autoMessages.value = sortedData.map((item) => {
        return {
          type: item.smsType || 1,
          content: item.content || '',
          showAll: false
        };
      });

      console.log('处理后的数据:', autoMessages.value);

      // 确保有3个元素
      while (autoMessages.value.length < 3) {
        autoMessages.value.push({ type: 1, content: '', showAll: false });
      }
    }
  } catch (error) {
    autoReplyDialog.value = false;
    ElMessage.error("获取自动回复失败");
    console.error("获取自动回复失败:", error);
  } finally {
    autoReplyLoading.value = false;
  }
}


// 保存自动回复
async function saveAutoReply() {
  try {
    autoReplyLoading.value = true;

    const requestData = {
      postId: props.item.id,
      autoResponseList: autoMessages.value.map((message, index) => {
        return {
          smsType: message.type,
          content: message.content || ''
        };
      })
    };

    const result = await updateAutoMessages(requestData);
    if (result.code === 200) {
      ElMessage.success("自动回复设置成功");
      autoReplyDialog.value = false;
    }
  } catch (error) {
    console.error("保存自动回复失败:", error);
    ElMessage.error("保存失败，请重试");
  } finally {
    autoReplyLoading.value = false;
  }
}

// 更新消息类型
async function updateMessageType(index, type) {
  // 如果当前类型和目标类型相同，无需切换
  if (autoMessages.value[index].type === type) {
    return;
  }

  // 检查当前是否有内容
  const currentMessage = autoMessages.value[index];
  const hasContent = currentMessage.content && currentMessage.content.trim() !== '';

  // 如果有内容，弹出确认提示
  if (hasContent) {
    try {
      await ElMessageBox.confirm(
        '切换类型会清空当前内容，确定要继续吗？',
        '确认切换',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
      );
    } catch {
      // 用户取消操作，不进行切换
      return;
    }
  }

  // 执行类型切换
  autoMessages.value[index].type = type;
  autoMessages.value[index].content = '';
  autoMessages.value[index].showAll = false;
}

// 处理图片上传
async function handleImageUpload(index, files) {
  try {
    console.log('上传文件:', files);

    // 检查文件是否存在
    if (!files || files.length === 0) {
      ElMessage.error("请选择要上传的图片");
      return;
    }

    // 只取第一个文件
    const file = files[0];

    // 检查文件大小，不能超过2MB
    const maxSize = 2 * 1024 * 1024; // 2MB
    if (file.size > maxSize) {
      ElMessage.error(`图片大小不能超过2MB，请选择较小的图片`);
      return;
    }

    // 检查文件类型
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      ElMessage.error(`图片格式不支持，只支持jpg、png、gif、webp格式`);
      return;
    }

    // 设置上传状态
    autoMessages.value[index].uploading = true;
    autoMessages.value[index].uploadingMsg = '正在上传图片...';

    try {
      // 上传图片
      const result = await uploadImage(file);

      if (result.code === 200) {
        // 将图片URL存储为字符串
        autoMessages.value[index].content = result.data;
        ElMessage.success("图片上传成功");
      } else {
        ElMessage.error("图片上传失败");
        console.error("图片上传失败:", result);
      }

    } catch (error) {
      console.error("图片上传失败:", error);
      ElMessage.error("图片上传失败，请重试");
    } finally {
      autoMessages.value[index].uploading = false;
      autoMessages.value[index].uploadingMsg = '';
    }

  } catch (error) {
    console.error("图片上传失败:", error);
    ElMessage.error(`图片上传失败: ${error.message || '网络错误'}`);
    autoMessages.value[index].uploading = false;
  }
}

// 删除图片
function removeImage(messageIndex) {
  autoMessages.value[messageIndex].content = '';
}

// 删除消息
async function deleteMessage(index) {
  try {
    await ElMessageBox.confirm(
      '确定要清空此条回复吗？',
      '确认清空',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    // 用户确认后执行清空操作
    autoMessages.value[index] = { type: autoMessages.value[index].type, content: '', showAll: false };
  } catch {
    // 用户取消操作，不进行清空
    return;
  }
}

// 处理图片文件名显示
function getImageDisplayName(imageUrl) {
  try {
    // 从URL中提取文件名
    const urlParts = imageUrl.split('/');
    const fileName = urlParts[urlParts.length - 1];

    // 解码URL编码的文件名
    const decodedFileName = decodeURIComponent(fileName);

    // 去掉文件扩展名
    const nameWithoutExt = decodedFileName.replace(/\.[^/.]+$/, '');

    // 取最后一个下划线前半段
    const lastUnderscoreIndex = nameWithoutExt.lastIndexOf('_');
    if (lastUnderscoreIndex > 0) {
      return nameWithoutExt.substring(0, lastUnderscoreIndex);
    }

    // 如果没有下划线，返回完整文件名（不含扩展名）
    return nameWithoutExt;
  } catch (error) {
    console.error('处理文件名失败:', error);
    return '图片';
  }
}

// 打开全屏预览
function openFullscreenPreview(imageUrl) {
  fullscreenImage.value = imageUrl;
  fullscreenImageName.value = getImageDisplayName(imageUrl);
  fullscreenDialog.value = true;
}

// 获取自动控制设置
async function getAutoControlSettings() {
  try {
    autoControlLoading.value = true;
    const result = await getAutoSettings(props.item.id);

    if (result.code === 200 && result.data) {
      const data = result.data;

      // 转换时间格式为 Date 对象
      let pauseTime = '';
      let openTime = '';

      if (data.pauseAtTime) {
        const [hours, minutes] = data.pauseAtTime.split(':');
        const date = new Date();
        date.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        pauseTime = date;
      }

      if (data.openAtTime) {
        const [hours, minutes] = data.openAtTime.split(':');
        const date = new Date();
        date.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        openTime = date;
      }

      // 处理豁免日列表，将字符串转换为数字
      let exemptDays = [];
      if (data.exemptDayList && Array.isArray(data.exemptDayList)) {
        exemptDays = data.exemptDayList.map(day => {
          // 如果是字符串，转换为数字
          return typeof day === 'string' ? parseInt(day) : day;
        });
      }

      autoSettings.value = {
        autoPause: data.autoPause || false,
        pauseAtTime: pauseTime,
        autoOpen: data.autoOpen || false,
        openAtTime: openTime,
        exemptDayList: exemptDays,
      };
    } else {
      // 设置默认值
      autoSettings.value = {
        autoPause: false,
        pauseAtTime: '',
        autoOpen: false,
        openAtTime: '',
        exemptDayList: [],
      };
    }
  } catch (error) {
    console.error('获取自动上下线设置失败:', error);
  } finally {
    autoControlLoading.value = false;
  }
}

// 打开自动控制对话框
function openAutoControlDialog() {
  autoControlDialog.value = true;
  getAutoControlSettings();
}

// 保存自动上下线设置
async function saveAutoSettings() {
  try {
    autoControlLoading.value = true;

    // 格式化时间
    let pauseAtTime = '';
    let openAtTime = '';

    if (autoSettings.value.pauseAtTime) {
      const time = new Date(autoSettings.value.pauseAtTime);
      const hours = time.getHours().toString().padStart(2, '0');
      const minutes = time.getMinutes().toString().padStart(2, '0');
      pauseAtTime = `${hours}:${minutes}`;
    }

    if (autoSettings.value.openAtTime) {
      const time = new Date(autoSettings.value.openAtTime);
      const hours = time.getHours().toString().padStart(2, '0');
      const minutes = time.getMinutes().toString().padStart(2, '0');
      openAtTime = `${hours}:${minutes}`;
    }

    const params = {
      postId: props.item.id,
      autoPause: autoSettings.value.autoPause,
      pauseAtTime: pauseAtTime,
      autoOpen: autoSettings.value.autoOpen,
      openAtTime: openAtTime,
      exemptDayList: autoSettings.value.exemptDayList || [],
    };

    const result = await setAutoTask(params);

    if (result.code === 200) {
      ElMessage.success('设置保存成功');
      autoControlDialog.value = false;
    }
  } catch (error) {
    console.error('保存自动上下线设置失败:', error);
  } finally {
    autoControlLoading.value = false;
  }
}


</script>

<template>
  <contact ref="contactDialog" :item="props.item" @refresh="emit('refresh')" />
  <div class="position-detail" @click="handleDetail('view')">
    <div class="position-header">
      <div class="header-top">
        <div class="title-wrapper">
          <h1 class="title">{{ props.item.name }}</h1>
        </div>
        <div class="salary-tag">
          <el-image :src="gold" class="salary-icon"></el-image>
          <span class="salary-value">{{ props.item.salaryShow }}</span>
        </div>
      </div>
      <div class="basic-info">
        <div class="info-row">
          <span class="info-label">工作地址：</span>
          <span class="info-content">{{ addressDisplay }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">工作日期：</span>
          <span class="info-content">{{ props.item.jobStartDate && props.item.jobEndDate ? props.item.jobStartDate + '-'
            + props.item.jobEndDate : '不限日期' }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">工作时间：</span>
          <span class="info-content">{{ props.item.jobTimeDuration ? props.item.jobTimeDuration : '不限时间' }}</span>
        </div>
      </div>
    </div>

    <div class="flex p-4" style="column-gap: 14px" v-if="props.item.tags && props.item.tags.length > 0">
      <el-tag type="info" size="small" class="info-tag" v-for="tag in props.item.tags" :key="tag">
        <span class="tag-text">{{ tag }}</span>
      </el-tag>
    </div>

    <div class="action-bar">
      <div class="post-time">发布时间：{{ created_at }}</div>
      <div class="buttons">
        <!-- <button
          class="btn"
          v-if="
            props.item.status === 'rejected' || props.item.status === 'paused'
          "
          @click.stop="handleDetail('edit')"
        >
          编辑岗位
        </button> -->
        <button class="btn primary" @click.stop="getAutoReply">
          设置自动回复
        </button>
        <button class="btn primary" @click.stop="getContact">
          设置联系方式
        </button>
        <button class="btn primary" @click.stop="openAutoControlDialog">
          自动上下线
        </button>
        <button class="btn warning" v-if="props.item.status === 2" @click.stop="handleOffline">
          下线岗位
        </button>

        <button class="btn success" v-else-if="props.item.status === 3" @click.stop="handleOnline">
          上线岗位
        </button>
        <!-- <button class="btn danger" @click.stop="handleDelete">删除职位</button> -->
      </div>
    </div>
  </div>

  <!-- 自动回复设置对话框 -->
  <el-dialog v-model="autoReplyDialog" title="设置自动回复" width="600px" :close-on-click-modal="false">
    <div v-loading="autoReplyLoading" class="auto-reply-container">
      <div class="reply-item" v-for="(message, index) in autoMessages" :key="index">
        <div class="reply-header">
          <span class="reply-title">自动回复 {{ index + 1 }}</span>
          <div class="type-buttons">
            <el-button :type="message.type === 1 ? 'primary' : ''" size="small" @click="updateMessageType(index, 1)">
              文本
            </el-button>
            <el-button :type="message.type === 2 ? 'primary' : ''" size="small" @click="updateMessageType(index, 2)">
              图片
            </el-button>
          </div>
        </div>

        <!-- 文本类型 -->
        <div v-if="message.type === 1" class="content-area">
          <el-input v-model="message.content" type="textarea" :rows="3" placeholder="请输入自动回复文本内容" maxlength="500"
            show-word-limit />
        </div>

        <!-- 图片类型 -->
        <div v-else-if="message.type === 2" class="content-area">
          <div class="image-preview-container">
            <!-- 已上传的图片预览 -->
            <div v-if="message.content && message.content.trim() !== ''" class="single-image-preview">
              <div class="image-item">
                <img :src="message.content" alt="预览图片"
                  style="width: 200px !important; height: 200px !important; object-fit: cover; display: block;" />
                <div class="image-info">
                  <div class="image-name" :title="getImageDisplayName(message.content)">
                    {{ getImageDisplayName(message.content) }}
                  </div>
                </div>
                <div class="image-overlay">
                  <div class="overlay-buttons">
                    <el-button link @click.stop="openFullscreenPreview(message.content)">
                      <el-icon>
                        <ZoomIn />
                      </el-icon>
                    </el-button>
                    <el-button link @click.stop="removeImage(index)">
                      <el-icon>
                        <Delete />
                      </el-icon>
                    </el-button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 上传控件 -->
            <el-upload v-if="!message.content || message.content.trim() === ''" class="image-uploader-compact"
              :show-file-list="false" :http-request="(options) => handleImageUpload(index, [options.file])"
              accept="image/*" :disabled="message.uploading">
              <div v-if="message.uploading" class="upload-loading-compact">
                <el-icon class="is-loading">
                  <Loading />
                </el-icon>
                <div class="loading-text">上传中...</div>
              </div>
              <div v-else class="upload-placeholder-compact">
                <el-icon class="upload-icon"><upload-filled /></el-icon>
                <div class="el-upload__text">点击上传图片</div>
                <div class="el-upload__tip">
                  <div class="tip-item">
                    <el-icon class="tip-icon">
                      <Picture />
                    </el-icon>
                    <span>仅支持 JPG、PNG、GIF、WebP 格式</span>
                  </div>
                  <div class="tip-item">
                    <el-icon class="tip-icon">
                      <Document />
                    </el-icon>
                    <span>单张图片不超过 2MB</span>
                  </div>
                </div>
              </div>
            </el-upload>
          </div>
        </div>

        <!-- 清空按钮 -->
        <div
          v-if="(message.type === 1 && message.content) || (message.type === 2 && message.content && message.content.trim() !== '')"
          class="delete-btn">
          <el-button link @click="deleteMessage(index)" class="text-danger">
            清空此条回复
          </el-button>
        </div>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="autoReplyDialog = false">取消</el-button>
        <el-button type="primary" @click="saveAutoReply" :loading="autoReplyLoading">
          保存设置
        </el-button>
      </span>
    </template>
  </el-dialog>

  <!-- 全屏图片预览对话框 -->
  <el-dialog v-model="fullscreenDialog" :title="fullscreenImageName" width="90%" top="5vh" :close-on-click-modal="true"
    class="fullscreen-image-dialog">
    <div class="fullscreen-image-container">
      <img :src="fullscreenImage" :alt="fullscreenImageName" class="fullscreen-image" />
    </div>
  </el-dialog>

  <!-- 自动控制设置对话框 -->
  <el-dialog v-model="autoControlDialog" title="自动上下线设置" width="500px" :close-on-click-modal="false">
    <div v-loading="autoControlLoading" class="auto-control-container">
      <!-- 自动下线设置 -->
      <div class="control-section">
        <div class="section-header">
          <h3>自动下线设置</h3>
          <el-switch v-model="autoSettings.autoPause" />
        </div>
        <div class="section-content">
          <el-time-picker v-model="autoSettings.pauseAtTime" format="HH:mm" placeholder="选择下线时间"
            :disabled="!autoSettings.autoPause" />
          <div class="help-text">
            <el-icon>
              <InfoFilled />
            </el-icon>
            <span>设置后，职位将在指定时间自动下线</span>
          </div>
        </div>
      </div>

      <!-- 自动上线设置 -->
      <div class="control-section">
        <div class="section-header">
          <h3>自动上线设置</h3>
          <el-switch v-model="autoSettings.autoOpen" />
        </div>
        <div class="section-content">
          <el-time-picker v-model="autoSettings.openAtTime" format="HH:mm" placeholder="选择上线时间"
            :disabled="!autoSettings.autoOpen" />
          <div class="help-text">
            <el-icon>
              <InfoFilled />
            </el-icon>
            <span>设置后，职位将在指定时间自动上线</span>
          </div>
        </div>
      </div>

      <!-- 豁免日期设置 -->
      <div class="control-section">
        <div class="section-header">
          <h3>豁免日期设置</h3>
        </div>
        <div class="section-content">
          <el-select v-model="autoSettings.exemptDayList" multiple placeholder="选择不自动上下线的日期">
            <el-option v-for="option in weekDayOptions" :key="option.value" :label="option.label"
              :value="option.value" />
          </el-select>
          <div class="help-text">
            <el-icon>
              <InfoFilled />
            </el-icon>
            <span>选择的日期将不会执行自动上下线操作</span>
          </div>
        </div>
      </div>

      <!-- 功能说明 -->
      <div class="feature-info">
        <el-alert title="功能说明" type="info" :closable="false" show-icon>
          <template #default>
            <ul>
              <li>自动下线：在指定时间自动将职位状态改为"暂停中"</li>
              <li>自动上线：在指定时间自动将职位状态改为"招聘中"</li>
              <li>豁免日期：选择的日期将不会执行自动上下线操作</li>
              <li>时间格式：24小时制，如 09:00、18:00</li>
              <li>点击保存按钮后设置生效</li>
            </ul>
          </template>
        </el-alert>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="autoControlDialog = false">取消</el-button>
        <el-button type="primary" @click="saveAutoSettings" :loading="autoControlLoading">
          保存设置
        </el-button>
      </span>
    </template>
  </el-dialog>


</template>

<style lang="scss" scoped>
.position-detail {
  background: #ffffff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  position: relative;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }

  .position-header {
    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;

      .title-wrapper {
        display: flex;
        align-items: center;
        gap: 8px;
        flex: 1;
        padding-right: 16px;

        .title {
          font-size: 18px;
          color: #333;
          font-weight: 500;
          margin: 0;

          &:hover {
            color: #409eff;
            cursor: pointer;
          }
        }

        .status-tag {
          font-size: 12px;
          padding: 0 8px;
          height: 22px;
          line-height: 20px;
        }
      }

      .salary-tag {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        background: rgba(43, 193, 85, 0.05);
        border-radius: 4px;
        border: 1px solid rgba(43, 193, 85, 0.45);

        .salary-icon {
          width: 15px;
          height: 13px;
        }

        .salary-value {
          font-weight: 400;
          font-size: 12px;
          color: var(--el-color-primary);
        }
      }
    }

    .basic-info {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 16px;
      padding: 12px;
      background: #f8f9fa;
      border-radius: 6px;

      .info-row {
        display: flex;
        align-items: center;
        font-size: 14px;
        line-height: 1.5;

        .info-label {
          color: #606266;
          min-width: 80px;
          margin-right: 8px;
        }

        .info-content {
          color: #303133;
          font-weight: 500;
        }
      }
    }
  }

  .statistics {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    margin-bottom: 20px;
    padding: 16px;
    background: #f8f9fa;
    border-radius: 6px;

    .stat-item {
      text-align: center;

      .stat-value {
        font-size: 20px;
        color: #2c3e50;
        font-weight: 500;
        margin-bottom: 4px;
      }

      .stat-label {
        font-size: 13px;
        color: #666;
      }
    }
  }

  .info-tag {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 0 10px;
    height: 24px;
    line-height: 22px;
    border-radius: 4px;
    background-color: #f4f4f5;
    border-color: #e9e9eb;
    color: #909399;

    .el-icon {
      font-size: 14px;
    }

    .tag-text {
      font-size: 12px;
    }

    &:hover {
      background-color: #e9e9eb;
    }
  }

  .action-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 16px;
    border-top: 1px solid #eee;
    margin-top: 8px;

    .post-time {
      color: #999;
      font-size: 13px;
    }

    .buttons {
      display: flex;
      gap: 8px;

      .btn {
        padding: 6px 12px;
        border: 1px solid #e0e0e0;
        border-radius: 4px;
        font-size: 13px;
        cursor: pointer;
        transition: all 0.2s ease;
        background: transparent;
        color: #666;

        &:hover {
          background: #f5f7fa;
        }

        &.primary {
          background: #409eff;
          color: white;
          border-color: #409eff;

          &:hover {
            background: #66b1ff;
          }
        }

        &.success {
          background: #67c23a;
          color: white;
          border-color: #67c23a;

          &:hover {
            background: #85ce61;
          }
        }

        &.warning {
          background: #e6a23c;
          color: white;
          border-color: #e6a23c;

          &:hover {
            background: #ebb563;
          }
        }

        &.danger {
          background: #f56c6c;
          color: white;
          border-color: #f56c6c;

          &:hover {
            background: #f78989;
          }
        }
      }
    }
  }
}

/* 自动回复对话框样式 */
.auto-reply-container {
  .reply-item {
    margin-bottom: 24px;
    padding: 16px;
    border: 1px solid #e4e7ed;
    border-radius: 8px;
    background-color: #fafafa;

    &:last-child {
      margin-bottom: 0;
    }

    .reply-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      .reply-title {
        font-weight: 500;
        font-size: 14px;
        color: #303133;
      }

      .type-buttons {
        display: flex;
        gap: 8px;
      }
    }

    .content-area {
      margin-bottom: 12px;
    }

    .delete-btn {
      text-align: right;

      .text-danger {
        color: #f56c6c;

        &:hover {
          color: #f78989;
        }
      }
    }
  }

  .image-preview-container {
    display: flex;
    flex-direction: column;
    gap: 12px;

    // 单张图片预览样式
    .single-image-preview {
      display: flex;
      justify-content: center;
      padding: 16px;
      background: #f5f7fa;
      border-radius: 8px;
      border: 2px dashed #dcdfe6;
      transition: all 0.3s ease;

      &:hover {
        border-color: #409eff;
        background: #ecf5ff;
      }
    }

    .image-gallery-row {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .image-item {
      position: relative;
      border-radius: 8px;
      overflow: hidden;
      border: 2px solid #e4e7ed;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
      background: #fff;

      &:hover {
        border-color: #409eff;
        box-shadow: 0 4px 12px rgba(64, 158, 255, 0.2);
        transform: translateY(-2px);
      }

      img {
        width: 150px !important;
        height: 150px !important;
        object-fit: cover !important;
        display: block !important;
      }

      .image-info {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        padding: 6px 8px;
        background: linear-gradient(to top, rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0.4));
        border-radius: 0 0 6px 6px;

        .image-name {
          color: white;
          font-size: 12px;
          font-weight: 500;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }

      .image-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.6);
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.3s ease;

        &:hover {
          opacity: 1;
        }

        .overlay-buttons {
          display: flex;
          gap: 12px;

          .el-button {
            color: white;
            font-size: 20px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 50%;
            padding: 8px;
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;

            &:hover {
              background: rgba(255, 255, 255, 0.3);
              transform: scale(1.1);
            }
          }
        }
      }
    }

    .second-row {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .view-more-btn {
        cursor: pointer;
        color: #409eff;
        font-size: 14px;

        .more-images-placeholder {
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }

      .image-uploader-compact {
        :deep(.image-gallery) {
          display: grid;
          grid-template-columns: repeat(auto-fill, 150px);
          gap: 12px;
          margin-bottom: 16px;
          max-height: 300px;
          overflow-y: auto;
          padding: 8px;
          border: 1px solid #e4e7ed;
          border-radius: 6px;
          background-color: #fff;
          justify-content: start;

          .image-item {
            position: relative;
            border-radius: 6px;
            overflow: hidden;
            border: 1px solid #c0c4cc;

            img {
              width: 150px !important;
              height: 150px !important;
              object-fit: cover !important;
              display: block !important;
            }

            .image-info {
              position: absolute;
              bottom: 0;
              left: 0;
              right: 0;
              padding: 4px;
              background: rgba(0, 0, 0, 0.7);
              border-radius: 0 0 6px 6px;

              .image-name {
                color: white;
                font-size: 12px;
                font-weight: 500;
                text-align: center;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
              }
            }

            .image-overlay {
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              bottom: 0;
              background: rgba(0, 0, 0, 0.5);
              display: flex;
              align-items: center;
              justify-content: center;
              opacity: 0;
              transition: opacity 0.3s;

              &:hover {
                opacity: 1;
              }

              .el-button {
                color: white;
                font-size: 18px;
              }
            }
          }
        }
      }
    }

    .image-uploader-compact {
      :deep(.el-upload) {
        width: 100%;
        display: flex;
        justify-content: center;
      }
    }

    .upload-loading-compact {
      width: 200px;
      height: 200px;
      border: 2px solid #409eff;
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #ecf5ff;

      .el-icon {
        font-size: 32px;
        color: #409eff;
        margin-bottom: 12px;
      }

      .loading-text {
        color: #409eff;
        font-size: 14px;
        font-weight: 500;
      }
    }

    .upload-placeholder-compact {
      width: 200px;
      height: 200px;
      border: 2px dashed #dcdfe6;
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s ease;
      background: linear-gradient(135deg, #fafbfc 0%, #f5f7fa 100%);
      padding: 16px;
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: radial-gradient(circle at center, rgba(64, 158, 255, 0.05) 0%, transparent 70%);
        opacity: 0;
        transition: opacity 0.3s ease;
      }

      &:hover {
        border-color: #409eff;
        background: linear-gradient(135deg, #ecf5ff 0%, #e6f4ff 100%);
        box-shadow: 0 2px 12px rgba(64, 158, 255, 0.15);

        &::before {
          opacity: 1;
        }

        .upload-icon {
          transform: translateY(-4px);
          color: #409eff;
        }
      }

      .upload-icon {
        font-size: 40px;
        color: #909399;
        margin-bottom: 12px;
        transition: all 0.3s ease;
      }

      .el-upload__text {
        color: #303133;
        font-size: 15px;
        font-weight: 600;
        margin-bottom: 12px;
      }

      .el-upload__tip {
        display: flex;
        flex-direction: column;
        gap: 6px;
        width: 100%;

        .tip-item {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #909399;
          font-size: 11px;
          line-height: 1.4;
          padding: 0 4px;

          .tip-icon {
            font-size: 14px;
            color: #c0c4cc;
            flex-shrink: 0;
          }

          span {
            flex: 1;
            text-align: left;
          }
        }
      }
    }

    .batch-upload-compact {
      margin-left: 12px;
    }
  }
}

/* 全屏图片预览对话框样式 */
:deep(.fullscreen-image-dialog) {
  .el-dialog__body {
    padding: 0;
  }
}

.fullscreen-image-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
  background: #f5f5f5;

  .fullscreen-image {
    max-width: 100%;
    max-height: 80vh;
    object-fit: contain;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
}

/* 自动上下线设置对话框样式 */
.auto-control-container {
  .control-section {
    margin-bottom: 24px;
    padding: 16px;
    border: 1px solid #e4e7ed;
    border-radius: 8px;
    background-color: #fafafa;

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      h3 {
        font-size: 16px;
        color: #303133;
        margin: 0;
      }
    }

    .section-content {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;

      .el-time-picker {
        width: 150px;
      }

      .help-text {
        display: flex;
        align-items: center;
        gap: 4px;
        color: #909399;
        font-size: 13px;

        .el-icon {
          font-size: 16px;
        }
      }
    }
  }

  .feature-info {
    margin-top: 16px;
    padding: 12px;
    background: #f0f9eb;
    border: 1px solid #e1f3d8;
    border-radius: 6px;

    .el-alert {
      border: none;
      background-color: #f0f9eb;
      color: #67c23a;

      .el-alert__title {
        color: #67c23a;
      }

      .el-alert__content {
        ul {
          padding-left: 20px;
          list-style-type: disc;

          li {
            margin-bottom: 8px;
            font-size: 13px;
            color: #909399;
          }
        }
      }
    }
  }
}
</style>
