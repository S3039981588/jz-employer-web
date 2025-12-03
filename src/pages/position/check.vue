<script setup>
import { computed, ref } from "vue";
import contact from "./contact.vue";
import dayjs from "dayjs";
import { ElMessage, ElMessageBox } from "element-plus";
import { Delete, UploadFilled, Loading, ZoomIn, InfoFilled } from "@element-plus/icons-vue";
import {
  deletePosition,
  offlinePosition,
  onlinePosition,
  getAutoMessages,
  updateAutoMessages,
  uploadImage,
  getAutoSettings,
  updateAutoPauseSettings,
  updateAutoResumeSettings,
  updateAutoPauseFreeDaysSettings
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
  dayjs(props.item.created_time).format("YYYY-MM-DD HH:mm:ss")
);

// 自动回复相关状态
const autoReplyDialog = ref(false);
const autoReplyLoading = ref(false);
const autoMessages = ref([
  { type: 'text', content: '' },
  { type: 'text', content: '' },
  { type: 'text', content: '' }
]);

// 全屏预览相关状态
const fullscreenDialog = ref(false);
const fullscreenImage = ref('');
const fullscreenImageName = ref('');

// 自动控制相关状态
const autoControlDialog = ref(false);
const autoControlLoading = ref(false);
const autoSettings = ref({
  auto_pause_time: '',
  auto_pause_enabled: false,
  auto_resume_time: '',
  auto_resume_enabled: false,
  can_auto_pause: false,
  can_auto_resume: false,
  auto_pause_free_days: [], // 不自动上下线的日期数组
});

// 周几选项
const weekDayOptions = [
  { label: '周一', value: '0' },
  { label: '周二', value: '1' },
  { label: '周三', value: '2' },
  { label: '周四', value: '3' },
  { label: '周五', value: '4' },
  { label: '周六', value: '5' },
  { label: '周日', value: '6' },
];


const getContact = () => {
  contactDialog.value.showDialog();
}

async function handleDelete() {
  try {
    await ElMessageBox.confirm("您确定要删除该岗位吗？", "警告", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "error",
    });
    const result = await deletePosition(props.item.job_id);
    if (result.code === 200) {
      ElMessage.success("删除成功");
      emit("refresh");
    }
  } catch (error) {
    console.error("删除失败:", error);
  }
}

async function handleOffline() {
  try {
    await ElMessageBox.confirm("您确定要下线该岗位吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });
    const result = await offlinePosition(props.item.job_id);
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
    const result = await onlinePosition(props.item.job_id);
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
    query: { id: props.item.job_id, type },
  });
}

// 获取自动回复
async function getAutoReply() {
  try {
    autoReplyLoading.value = true;
    const result = await getAutoMessages(props.item.job_id);
    if (result.code === 200 && result.data) {
      console.log('原始数据:', result.data);
      autoReplyDialog.value = true;

      let parsedData = [];

      // 判断数据格式并处理
      if (Array.isArray(result.data)) {
        parsedData = result.data.map(item => {
          // 如果是字符串格式，需要解析
          if (typeof item === 'string') {
            try {
              // 将单引号替换为双引号，使其成为有效的JSON
              const jsonStr = item.replace(/'/g, '"');
              return JSON.parse(jsonStr);
            } catch (e) {
              console.error('解析字符串数据失败:', e, item);
              return null;
            }
          }
          // 如果已经是对象，直接使用
          else if (typeof item === 'object' && item !== null) {
            return item;
          }
          else {
            console.error('未知数据格式:', item);
            return null;
          }
        }).filter(item => item !== null);
      }

      console.log('解析后数据:', parsedData);

      // 按message_order排序
      const sortedData = parsedData.sort((a, b) => a.message_order - b.message_order);

      // 处理数据格式
      autoMessages.value = sortedData.map((item, index) => {
        return {
          type: item.content_type || 'text',
          content: item.content || (item.content_type === 'image' ? [] : ''),
          showAll: false
        };
      });

      console.log('最终数据:', autoMessages.value);

      // 确保有3个元素
      while (autoMessages.value.length < 3) {
        autoMessages.value.push({ type: 'text', content: '', showAll: false });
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
      job_id: props.item.job_id,
      auto_messages: autoMessages.value.map((message, index) => {
        return {
          message_order: index + 1,
          content_type: message.type,
          content: message.type === 'image' && Array.isArray(message.content)
            ? message.content
            : (message.content || '')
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
  const hasContent = (currentMessage.type === 'text' && currentMessage.content) ||
    (currentMessage.type === 'image' && Array.isArray(currentMessage.content) && currentMessage.content.length > 0);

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
  if (type === 'text') {
    autoMessages.value[index].content = '';
  } else if (type === 'image') {
    autoMessages.value[index].content = [];
  }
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

    // 检查当前已有图片数量
    const currentImages = autoMessages.value[index].content || [];
    const totalCount = currentImages.length + files.length;

    if (totalCount > 50) {
      ElMessage.error(`最多只能上传50张图片，当前已有${currentImages.length}张，您选择了${files.length}张`);
      return;
    }

    // 显示上传中状态
    const uploadingMsg = `正在上传${files.length}张图片...`;
    autoMessages.value[index].uploading = true;
    autoMessages.value[index].uploadingMsg = uploadingMsg;

    const uploadPromises = [];

    // 验证所有文件
    for (let file of files) {
      // 检查文件大小，不能超过2MB
      const maxSize = 2 * 1024 * 1024; // 2MB
      if (file.size > maxSize) {
        ElMessage.error(`图片"${file.name}"大小不能超过2MB，请选择较小的图片`);
        autoMessages.value[index].uploading = false;
        return;
      }

      // 检查文件类型
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        ElMessage.error(`图片"${file.name}"格式不支持，只支持jpg、png、gif、webp格式`);
        autoMessages.value[index].uploading = false;
        return;
      }

      // 添加上传任务
      uploadPromises.push(uploadImage(file));
    }

    try {
      // 并发上传所有图片
      const results = await Promise.all(uploadPromises);
      const successUrls = [];

      for (let i = 0; i < results.length; i++) {
        const result = results[i];
        if (result.code === 200 && result.url) {
          successUrls.push(result.url);
        } else {
          console.error(`图片${i + 1}上传失败:`, result);
        }
      }

      if (successUrls.length > 0) {
        // 添加到现有图片数组
        if (!Array.isArray(autoMessages.value[index].content)) {
          autoMessages.value[index].content = [];
        }
        autoMessages.value[index].content.push(...successUrls);

        ElMessage.success(`成功上传${successUrls.length}张图片`);
        if (successUrls.length < files.length) {
          ElMessage.warning(`${files.length - successUrls.length}张图片上传失败`);
        }
      } else {
        ElMessage.error("所有图片上传失败");
      }

    } catch (error) {
      console.error("批量上传图片失败:", error);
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

// 删除单张图片
function removeImage(messageIndex, imageIndex) {
  if (Array.isArray(autoMessages.value[messageIndex].content)) {
    autoMessages.value[messageIndex].content.splice(imageIndex, 1);
  }
}

// 切换图片显示模式
function toggleImageView(messageIndex) {
  if (!autoMessages.value[messageIndex].showAll) {
    autoMessages.value[messageIndex].showAll = true;
  } else {
    autoMessages.value[messageIndex].showAll = false;
  }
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
    if (autoMessages.value[index].type === 'image') {
      autoMessages.value[index] = { type: 'image', content: [], showAll: false };
    } else {
      autoMessages.value[index] = { type: 'text', content: '', showAll: false };
    }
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
    const result = await getAutoSettings(props.item.job_id);
    console.log('自动控制设置API返回:', result);

    if (result.code === 200 && result.data) {
      console.log('自动控制设置数据:', result.data);

      // 处理时间格式转换
      let autoPauseTime = '';
      let autoResumeTime = '';

      // 转换自动暂停时间
      if (result.data.auto_pause_time) {
        try {
          const [hours, minutes] = result.data.auto_pause_time.split(':');
          const date = new Date();
          date.setHours(parseInt(hours), parseInt(minutes), 0, 0);
          autoPauseTime = date;
        } catch (error) {
          console.error('解析自动暂停时间失败:', error);
          autoPauseTime = '';
        }
      }

      // 转换自动恢复时间
      if (result.data.auto_resume_time) {
        try {
          const [hours, minutes] = result.data.auto_resume_time.split(':');
          const date = new Date();
          date.setHours(parseInt(hours), parseInt(minutes), 0, 0);
          autoResumeTime = date;
        } catch (error) {
          console.error('解析自动恢复时间失败:', error);
          autoResumeTime = '';
        }
      }

      // 处理免上下线日期
      let freeDays = [];
      if (result.data.auto_pause_free_days) {
        if (typeof result.data.auto_pause_free_days === 'string') {
          freeDays = result.data.auto_pause_free_days.split(',').filter(day => day.trim() !== '');
        } else if (Array.isArray(result.data.auto_pause_free_days)) {
          freeDays = result.data.auto_pause_free_days;
        }
      }

      autoSettings.value = {
        auto_pause_time: autoPauseTime,
        auto_pause_enabled: result.data.auto_pause_enabled || false,
        auto_resume_time: autoResumeTime,
        auto_resume_enabled: result.data.auto_resume_enabled || false,
        can_auto_pause: result.data.can_auto_pause !== undefined ? result.data.can_auto_pause : true,
        can_auto_resume: result.data.can_auto_resume !== undefined ? result.data.can_auto_resume : true,
        auto_pause_free_days: freeDays,
      };
      console.log('处理后的自动控制设置:', autoSettings.value);
    } else {
      // 如果API没有返回数据，设置默认值
      autoSettings.value = {
        auto_pause_time: '',
        auto_pause_enabled: false,
        auto_resume_time: '',
        auto_resume_enabled: false,
        can_auto_pause: true,
        can_auto_resume: true,
        auto_pause_free_days: [],
      };
      console.log('使用默认的自动控制设置:', autoSettings.value);
    }
  } catch (error) {
    console.error("获取自动上下线设置失败:", error);
    ElMessage.error("获取设置失败");
    // 错误时也设置默认值
    autoSettings.value = {
      auto_pause_time: '',
      auto_pause_enabled: false,
      auto_resume_time: '',
      auto_resume_enabled: false,
      can_auto_pause: true,
      can_auto_resume: true,
      auto_pause_free_days: [],
    };
  } finally {
    autoControlLoading.value = false;
  }
}

// 打开自动控制对话框
function openAutoControlDialog() {
  autoControlDialog.value = true;
  getAutoControlSettings();
}

// 保存自动暂停设置
async function saveAutoPauseSettings() {
  try {
    autoControlLoading.value = true;

    // 格式化时间为HH:MM格式
    let formattedTime = '';
    if (autoSettings.value.auto_pause_time) {
      const time = new Date(autoSettings.value.auto_pause_time);
      const hours = time.getHours().toString().padStart(2, '0');
      const minutes = time.getMinutes().toString().padStart(2, '0');
      formattedTime = `${hours}:${minutes}`;
    }

    const result = await updateAutoPauseSettings({
      job_id: props.item.job_id,
      auto_pause_time: formattedTime,
      auto_pause_enabled: autoSettings.value.auto_pause_enabled,
    });

    if (result.code === 200) {
      ElMessage.success("自动暂停设置保存成功");
    } else {
      ElMessage.error(result.message || "保存失败");
    }
  } catch (error) {
    console.error("保存自动暂停设置失败:", error);
    ElMessage.error("保存失败，请重试");
  } finally {
    autoControlLoading.value = false;
  }
}

// 保存自动恢复设置
async function saveAutoResumeSettings() {
  try {
    autoControlLoading.value = true;

    // 格式化时间为HH:MM格式
    let formattedTime = '';
    if (autoSettings.value.auto_resume_time) {
      const time = new Date(autoSettings.value.auto_resume_time);
      const hours = time.getHours().toString().padStart(2, '0');
      const minutes = time.getMinutes().toString().padStart(2, '0');
      formattedTime = `${hours}:${minutes}`;
    }

    const result = await updateAutoResumeSettings({
      job_id: props.item.job_id,
      auto_resume_time: formattedTime,
      auto_resume_enabled: autoSettings.value.auto_resume_enabled,
    });

    if (result.code === 200) {
      ElMessage.success("自动恢复设置保存成功");
    } else {
      ElMessage.error(result.message || "保存失败");
    }
  } catch (error) {
    console.error("保存自动恢复设置失败:", error);
    ElMessage.error("保存失败，请重试");
  } finally {
    autoControlLoading.value = false;
  }
}

// 处理自动暂停开关切换
function handleAutoPauseSwitchChange() {
  // 开关切换时不发送请求，只更新本地状态
  console.log('自动暂停开关状态:', autoSettings.value.auto_pause_enabled);
}

// 处理自动恢复开关切换
function handleAutoResumeSwitchChange() {
  // 开关切换时不发送请求，只更新本地状态
  console.log('自动恢复开关状态:', autoSettings.value.auto_resume_enabled);
}

// 处理自动暂停时间改变
async function handleAutoPauseTimeChange() {
  // 只有当开关开启且有时间值时才发送请求
  if (autoSettings.value.auto_pause_enabled && autoSettings.value.auto_pause_time) {
    const time = new Date(autoSettings.value.auto_pause_time);
    const hours = time.getHours().toString().padStart(2, '0');
    const minutes = time.getMinutes().toString().padStart(2, '0');
    const formattedTime = `${hours}:${minutes}`;
    console.log('自动暂停时间改变，发送请求:', formattedTime);
    await saveAutoPauseSettings();
  } else {
    console.log('自动暂停时间改变，但不发送请求 - 开关状态:', autoSettings.value.auto_pause_enabled, '时间:', autoSettings.value.auto_pause_time);
  }
}

// 处理自动恢复时间改变
async function handleAutoResumeTimeChange() {
  // 只有当开关开启且有时间值时才发送请求
  if (autoSettings.value.auto_resume_enabled && autoSettings.value.auto_resume_time) {
    const time = new Date(autoSettings.value.auto_resume_time);
    const hours = time.getHours().toString().padStart(2, '0');
    const minutes = time.getMinutes().toString().padStart(2, '0');
    const formattedTime = `${hours}:${minutes}`;
    console.log('自动恢复时间改变，发送请求:', formattedTime);
    await saveAutoResumeSettings();
  } else {
    console.log('自动恢复时间改变，但不发送请求 - 开关状态:', autoSettings.value.auto_resume_enabled, '时间:', autoSettings.value.auto_resume_time);
  }
}

// 保存免上下线日期设置
async function saveFreeDaysSettings() {
  try {
    autoControlLoading.value = true;

    // 将数组转换为逗号分隔的字符串
    const freeDaysStr = Array.isArray(autoSettings.value.auto_pause_free_days) 
      ? autoSettings.value.auto_pause_free_days.join(',')
      : '';

    const result = await updateAutoPauseFreeDaysSettings({
      job_id: props.item.job_id,
      auto_pause_free_days: freeDaysStr,
    });

    if (result.code === 200) {
      ElMessage.success("免上下线日期设置保存成功");
    } else {
      ElMessage.error(result.message || "保存失败");
    }
  } catch (error) {
    console.error("保存免上下线日期设置失败:", error);
    ElMessage.error("保存失败，请重试");
  } finally {
    autoControlLoading.value = false;
  }
}

// 处理免上下线日期改变
async function handleFreeDaysChange() {
  console.log('免上下线日期改变:', autoSettings.value.auto_pause_free_days);
  await saveFreeDaysSettings();
}
</script>

<template>
  <contact ref="contactDialog" :item="props.item" />
  <div class="position-detail" @click="handleDetail('view')">
    <div class="position-header">
      <div class="header-top">
        <div class="title-wrapper">
          <h1 class="title">{{ props.item.title }}</h1>
        </div>
        <div class="salary-tag">
          <el-image :src="gold" class="salary-icon"></el-image>
          <span class="salary-value">{{ props.item.salary }}</span>
        </div>
      </div>
      <div class="basic-info">
        <div class="info-row">
          <span class="info-label">工作地址：</span>
          <span class="info-content">{{ props.item.city }}{{ props.item.location }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">工作日期：</span>
          <span class="info-content">{{ props.item.work_date }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">工作时间：</span>
          <span class="info-content">{{ props.item.work_time }}</span>
        </div>
      </div>
    </div>

    <div class="flex p-4" style="column-gap: 14px" v-if="props.item.tags.length > 0">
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
        <button class="btn warning" v-if="props.item.status === 'recruiting'" @click.stop="handleOffline">
          下线岗位
        </button>

        <button class="btn success" v-else-if="props.item.status === 'paused'" @click.stop="handleOnline">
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
            <el-button :type="message.type === 'text' ? 'primary' : ''" size="small"
              @click="updateMessageType(index, 'text')">
              文本
            </el-button>
            <el-button :type="message.type === 'image' ? 'primary' : ''" size="small"
              @click="updateMessageType(index, 'image')">
              图片
            </el-button>
          </div>
        </div>

        <!-- 文本类型 -->
        <div v-if="message.type === 'text'" class="content-area">
          <el-input v-model="message.content" type="textarea" :rows="3" placeholder="请输入自动回复文本内容" maxlength="500"
            show-word-limit />
        </div>

        <!-- 图片类型 -->
        <div v-else-if="message.type === 'image'" class="content-area">
          <div class="image-preview-container">
            <!-- 第一行：显示前3张图片 -->
            <div v-if="Array.isArray(message.content) && message.content.length > 0" class="image-gallery-row">
              <div v-for="(imageUrl, imageIndex) in (message.showAll ? message.content : message.content.slice(0, 3))"
                :key="imageIndex" class="image-item">
                <img :src="imageUrl" alt="预览图片"
                  style="width: 150px !important; height: 150px !important; object-fit: cover; display: block;" />
                <div class="image-info">
                  <div class="image-name" :title="getImageDisplayName(imageUrl)">
                    {{ getImageDisplayName(imageUrl) }}
                  </div>
                </div>
                <div class="image-overlay">
                  <div class="overlay-buttons">
                    <el-button link @click.stop="openFullscreenPreview(imageUrl)">
                      <el-icon>
                        <ZoomIn />
                      </el-icon>
                    </el-button>
                    <el-button link @click.stop="removeImage(index, imageIndex)">
                      <el-icon>
                        <Delete />
                      </el-icon>
                    </el-button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 第二行：查看剩余图片和上传控件 -->
            <div class="second-row">
              <!-- 查看剩余图片按钮 -->
              <div v-if="message.content.length > 3" class="view-more-btn" @click="toggleImageView(index)">
                <div class="more-images-placeholder">
                  <span v-if="!message.showAll">查看剩余{{ message.content.length - 3 }}张</span>
                  <span v-else>收起图片</span>
                </div>
              </div>

              <!-- 上传控件 -->
              <el-upload class="image-uploader-compact" :show-file-list="false"
                :http-request="(options) => handleImageUpload(index, [options.file])" accept="image/*" :limit="50"
                multiple :disabled="message.uploading">
                <div v-if="message.uploading" class="upload-loading-compact">
                  <el-icon class="is-loading">
                    <Loading />
                  </el-icon>
                  <div class="loading-text">上传中...</div>
                </div>
                <div v-else class="upload-placeholder-compact">
                  <el-icon><upload-filled /></el-icon>
                  <div class="el-upload__text">点击上传图片</div>
                  <div class="el-upload__tip">
                    最多上传50张图片，每张不超过2MB
                    <br>
                    当前已上传：{{ Array.isArray(message.content) ? message.content.length : 0 }} 张
                    <br>
                    <span style="color: red;">回复时随机选取一张发送</span>
                  </div>
                </div>
              </el-upload>
            </div>
          </div>
        </div>

        <!-- 清空按钮 -->
        <div
          v-if="(message.type === 'text' && message.content) || (message.type === 'image' && Array.isArray(message.content) && message.content.length > 0)"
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
      <!-- 自动暂停设置 -->
      <div class="control-section">
        <div class="section-header">
          <h3>自动暂停设置</h3>
          <el-switch v-model="autoSettings.auto_pause_enabled" @change="handleAutoPauseSwitchChange" />
        </div>
        <div class="section-content">
          <el-time-picker v-model="autoSettings.auto_pause_time" format="HH:mm" placeholder="选择暂停时间"
            :disabled="!autoSettings.auto_pause_enabled" @change="handleAutoPauseTimeChange" />
          <div class="help-text">
            <el-icon>
              <InfoFilled />
            </el-icon>
            <span>设置后，职位将在指定时间自动暂停</span>
          </div>
        </div>
      </div>

      <!-- 自动恢复设置 -->
      <div class="control-section">
        <div class="section-header">
          <h3>自动恢复设置</h3>
          <el-switch v-model="autoSettings.auto_resume_enabled" @change="handleAutoResumeSwitchChange" />
        </div>
        <div class="section-content">
          <el-time-picker v-model="autoSettings.auto_resume_time" format="HH:mm" placeholder="选择恢复时间"
            :disabled="!autoSettings.auto_resume_enabled" @change="handleAutoResumeTimeChange" />
          <div class="help-text">
            <el-icon>
              <InfoFilled />
            </el-icon>
            <span>设置后，职位将在指定时间自动恢复</span>
          </div>
        </div>
      </div>

      <!-- 免上下线日期设置 -->
      <div class="control-section">
        <div class="section-header">
          <h3>免上下线日期设置</h3>
        </div>
        <div class="section-content">
          <el-select
            v-model="autoSettings.auto_pause_free_days"
            multiple
            placeholder="选择不自动上下线的日期"
            @change="handleFreeDaysChange"
          >
            <el-option
              v-for="option in weekDayOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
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
              <li>自动暂停：在指定时间自动将职位状态改为"已暂停"</li>
              <li>自动恢复：在指定时间自动将职位状态改为"招聘中"</li>
              <li>免上下线日期：选择的日期将不会执行自动上下线操作</li>
              <li>时间格式：24小时制，如 09:30、18:00</li>
              <li>开启开关后，设置时间时自动保存并生效</li>
            </ul>
          </template>
        </el-alert>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="autoControlDialog = false">关闭</el-button>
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

    .image-gallery-row {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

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

        .overlay-buttons {
          display: flex;
          gap: 8px;

          .el-button {
            color: white;
            font-size: 18px;
            background: rgba(0, 0, 0, 0.3);
            border-radius: 4px;
            padding: 4px;

            &:hover {
              background: rgba(0, 0, 0, 0.5);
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

      .upload-loading-compact {
        width: 150px;
        height: 150px;
        border: 2px solid #409eff;
        border-radius: 6px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: #f0f9ff;

        .el-icon {
          font-size: 28px;
          color: #409eff;
          margin-bottom: 8px;
        }

        .loading-text {
          color: #409eff;
          font-size: 14px;
        }
      }

      .upload-placeholder-compact {
        width: 150px;
        height: 150px;
        border: 2px dashed #d9d9d9;
        border-radius: 6px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: border-color 0.3s;

        &:hover {
          border-color: #409eff;
        }

        .el-icon {
          font-size: 28px;
          color: #c0c4cc;
          margin-bottom: 8px;
        }

        .el-upload__text {
          color: #606266;
          font-size: 14px;
          margin-bottom: 4px;
        }

        .el-upload__tip {
          color: #909399;
          font-size: 12px;
          text-align: center;
          line-height: 1.4;
        }
      }

      .batch-upload-compact {
        margin-left: 12px;
      }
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
