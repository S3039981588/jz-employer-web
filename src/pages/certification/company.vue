<script setup>
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { ref, reactive, computed, onMounted } from "vue";
import { Plus, Loading } from "@element-plus/icons-vue";
import { submitCompanyVerificationAPI, uploadImageAPI } from "@/api/certification";
import { useAppStore } from "@/stores/appStore";

const router = useRouter();
const appStore = useAppStore();

// 初始化
onMounted(() => {
  // 回显数据（如果之前有企业认证被拒绝的数据）
  loadRejectedData();
});

// 当前步骤
const currentStep = ref(0);

// 提交中状态
const submitting = ref(false);

// 上传中状态
const uploading = ref({
  businessLicense: false,
  idCardFront: false,
  idCardBack: false,
});

// 表单数据
const formData = reactive({
  // 步骤1：企业信息
  companyName: "",
  creditCode: "",
  businessScope: "",
  establishDate: "",
  companyAddress: "",

  // 步骤2：提交材料（存储URL）
  businessLicenseUrl: "",
  idCardFrontUrl: "",
  idCardBackUrl: "",

  // 步骤3：资料填写
  adminName: "",
  adminIdCard: "",
  adminPhone: "",
  nickname: "",
});

// 文件预览
const businessLicensePreview = ref("");
const idCardFrontPreview = ref("");
const idCardBackPreview = ref("");

// 步骤定义
const steps = [
  { title: "企业信息", icon: "1" },
  { title: "提交材料", icon: "2" },
  { title: "资料填写", icon: "3" },
];

// 获取拒绝信息
const rejectionInfo = computed(() => {
  const { verification_status, verification_type, reject_reason } = appStore.verificationStatus;
  if (verification_status === "rejected" && verification_type === "company") {
    return {
      show: true,
      reason: reject_reason || "您的认证未通过审核，请修改后重新提交"
    };
  }
  return { show: false, reason: "" };
});

// 回显被拒绝的数据
const loadRejectedData = () => {
  const { verification_status, verification_type } = appStore.verificationStatus;
  
  if (verification_status === "rejected" && verification_type === "company") {
    const certData = appStore.verificationStatus;
    
    // 回显企业信息
    if (certData.company_name) formData.companyName = certData.company_name;
    if (certData.company_code) formData.creditCode = certData.company_code;
    if (certData.business_scope) formData.businessScope = certData.business_scope;
    if (certData.business_term) formData.establishDate = certData.business_term;
    if (certData.company_address) formData.companyAddress = certData.company_address;
    
    // 回显管理员信息
    if (certData.admin_name) formData.adminName = certData.admin_name;
    if (certData.admin_id_number) formData.adminIdCard = certData.admin_id_number;
    if (certData.admin_phone) formData.adminPhone = certData.admin_phone;
    if (certData.nickname) formData.nickname = certData.nickname;
    
    // 回显图片
    if (certData.business_license_url) {
      formData.businessLicenseUrl = certData.business_license_url;
      businessLicensePreview.value = certData.business_license_url;
    }
    if (certData.admin_id_front_url) {
      formData.idCardFrontUrl = certData.admin_id_front_url;
      idCardFrontPreview.value = certData.admin_id_front_url;
    }
    if (certData.admin_id_back_url) {
      formData.idCardBackUrl = certData.admin_id_back_url;
      idCardBackPreview.value = certData.admin_id_back_url;
    }
  }
};

// 上传文件处理
const handleFileUpload = async (field, event) => {
  const file = event.target.files[0];
  if (!file) return;

  // 验证文件类型
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
  if (!validTypes.includes(file.type)) {
    ElMessage.error('只支持 JPG、PNG、GIF 格式的图片');
    return;
  }

  // 验证文件大小（5MB）
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 5MB');
    return;
  }

  try {
    // 设置上传状态
    if (field === "businessLicense") {
      uploading.value.businessLicense = true;
    } else if (field === "idCardFront") {
      uploading.value.idCardFront = true;
    } else if (field === "idCardBack") {
      uploading.value.idCardBack = true;
    }

    // 显示预览
    const reader = new FileReader();
    reader.onload = (e) => {
      if (field === "businessLicense") {
        businessLicensePreview.value = e.target.result;
      } else if (field === "idCardFront") {
        idCardFrontPreview.value = e.target.result;
      } else if (field === "idCardBack") {
        idCardBackPreview.value = e.target.result;
      }
    };
    reader.readAsDataURL(file);

    // 确定图片类型
    let imageType = "";
    if (field === "businessLicense") {
      imageType = "business_license_url";
    } else if (field === "idCardFront") {
      imageType = "admin_id_front_url";
    } else if (field === "idCardBack") {
      imageType = "admin_id_back_url";
    }

    // 上传到服务器
    const result = await uploadImageAPI(file);

    if (result.code === 200 && result.url) {
      // 保存图片URL
      if (field === "businessLicense") {
        formData.businessLicenseUrl = result.url;
        ElMessage.success('营业执照上传成功');
      } else if (field === "idCardFront") {
        formData.idCardFrontUrl = result.url;
        ElMessage.success('身份证正面上传成功');
      } else if (field === "idCardBack") {
        formData.idCardBackUrl = result.url;
        ElMessage.success('身份证反面上传成功');
      }
    } else {
      throw new Error(result.message || '上传失败');
    }
  } catch (error) {
    console.error('图片上传失败:', error);
    ElMessage.error(error.message || '图片上传失败，请重试');

    // 清除预览
    if (field === "businessLicense") {
      businessLicensePreview.value = '';
      formData.businessLicenseUrl = '';
    } else if (field === "idCardFront") {
      idCardFrontPreview.value = '';
      formData.idCardFrontUrl = '';
    } else if (field === "idCardBack") {
      idCardBackPreview.value = '';
      formData.idCardBackUrl = '';
    }
  } finally {
    // 取消上传状态
    if (field === "businessLicense") {
      uploading.value.businessLicense = false;
    } else if (field === "idCardFront") {
      uploading.value.idCardFront = false;
    } else if (field === "idCardBack") {
      uploading.value.idCardBack = false;
    }
  }
};

// 触发文件选择
const triggerFileInput = (refName) => {
  document.getElementById(refName).click();
};

// 上一步
const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--;
  }
};

// 返回选择页
const goBackToSelect = () => {
  router.push("/certification/select");
};

// 验证社会信用代码格式（18位）
const validateCreditCode = (code) => {
  const reg = /^[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}$/;
  return reg.test(code);
};

// 验证身份证号格式
const validateIdCard = (idCard) => {
  const reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
  return reg.test(idCard);
};

// 验证手机号格式
const validatePhone = (phone) => {
  const reg = /^1[3-9]\d{9}$/;
  return reg.test(phone);
};

// 下一步
const nextStep = () => {
  // 验证当前步骤
  if (currentStep.value === 0) {
    // 只验证必填项：企业名称和社会信用代码
    if (!formData.companyName || !formData.creditCode) {
      ElMessage.warning("请填写企业名称和社会信用代码");
      return;
    }

    if (!validateCreditCode(formData.creditCode)) {
      ElMessage.warning("社会信用代码格式不正确");
      return;
    }
  } else if (currentStep.value === 1) {
    // 只验证必填项：营业执照
    if (!formData.businessLicenseUrl) {
      ElMessage.warning("请上传营业执照");
      return;
    }
  }

  if (currentStep.value < steps.length - 1) {
    currentStep.value++;
  }
};

// 提交认证
const handleSubmit = async () => {
  // 只验证必填项：账号昵称
  if (!formData.nickname) {
    ElMessage.warning("请填写账号昵称");
    return;
  }

  // 如果填写了身份证号，验证格式
  if (formData.adminIdCard && !validateIdCard(formData.adminIdCard)) {
    ElMessage.warning("管理员身份证号格式不正确");
    return;
  }

  // 如果填写了手机号，验证格式
  if (formData.adminPhone && !validatePhone(formData.adminPhone)) {
    ElMessage.warning("管理员手机号格式不正确");
    return;
  }

  if (submitting.value) return;

  try {
    submitting.value = true;

    const submitData = {
      company_name: formData.companyName,
      company_code: formData.creditCode,
      company_address: formData.companyAddress,
      business_scope: formData.businessScope,
      business_term: formData.establishDate,
      admin_name: formData.adminName,
      admin_id_number: formData.adminIdCard,
      admin_phone: formData.adminPhone,
      nickname: formData.nickname,
      business_license_url: formData.businessLicenseUrl,
      admin_id_front_url: formData.idCardFrontUrl,
      admin_id_back_url: formData.idCardBackUrl,
    };

    const result = await submitCompanyVerificationAPI(submitData);

    if (result.code === 200) {
      ElMessage.success(result.message || "提交成功，请等待审核");
      // 延迟跳转，让用户看到成功提示
      setTimeout(() => {
        router.push("/certification/pending");
      }, 1500);
    } else {
      ElMessage.error(result.message || "提交失败，请重试");
    }
  } catch (error) {
    console.error("提交企业认证失败:", error);
    ElMessage.error(error.message || "提交失败，请检查网络连接");
  } finally {
    submitting.value = false;
  }
};
</script>

<template>
  <div class="certification-container">
    <div class="certification-wrapper">
      <h1 class="title">企业认证信息</h1>

      <!-- 步骤指示器 -->
      <div class="steps-container">
        <div class="steps-wrapper">
          <div v-for="(step, index) in steps" :key="index" class="step-item"
            :class="{ active: currentStep >= index, current: currentStep === index }">
            <div class="step-circle">{{ step.icon }}</div>
            <div class="step-title">{{ step.title }}</div>
            <div v-if="index < steps.length - 1" class="step-line"></div>
          </div>
        </div>
      </div>

      <!-- 拒绝原因提示 -->
      <div v-if="rejectionInfo.show" class="rejection-notice">
        <div class="rejection-icon">
          <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="20" height="20">
            <path fill="currentColor" d="M512 64a448 448 0 1 1 0 896 448 448 0 0 1 0-896zm0 832a384 384 0 1 0 0-768 384 384 0 0 0 0 768zm48-176a48 48 0 1 1-96 0 48 48 0 0 1 96 0zm-48-464a32 32 0 0 1 32 32v288a32 32 0 0 1-64 0V288a32 32 0 0 1 32-32z"/>
          </svg>
        </div>
        <div class="rejection-content">
          <div class="rejection-title">认证未通过</div>
          <div class="rejection-reason">{{ rejectionInfo.reason }}</div>
        </div>
      </div>

      <!-- 表单内容 -->
      <div class="content-box">
        <!-- 步骤1：企业信息 -->
        <div v-show="currentStep === 0" class="step-content">
          <div class="form-group">
            <label class="form-label">企业名称 <span class="required">*</span></label>
            <input v-model="formData.companyName" type="text" class="form-input" placeholder="请输入企业名称" />
          </div>

          <div class="form-group">
            <label class="form-label">社会信用代码 <span class="required">*</span></label>
            <input v-model="formData.creditCode" type="text" class="form-input" placeholder="例：91454546325467853" />
          </div>

          <div class="form-group">
            <label class="form-label">企业注册地址</label>
            <input v-model="formData.companyAddress" type="text" class="form-input" placeholder="请输入企业注册地址" />
          </div>
          <div class="form-group">
            <label class="form-label">经营范围</label>
            <input v-model="formData.businessScope" type="text" class="form-input" placeholder="请输入经营范围" />
          </div>

          <div class="form-group">
            <label class="form-label">成立日期</label>
            <el-date-picker v-model="formData.establishDate" type="date" placeholder="请选择成立日期" format="YYYY-MM-DD"
              value-format="YYYY-MM-DD" style="width: 100%" />
          </div>
        </div>

        <!-- 步骤2：提交材料 -->
        <div v-show="currentStep === 1" class="step-content">
          <div class="upload-section">
            <div class="upload-item">
              <div class="upload-label">营业执照 <span class="required">*</span> <span class="tip">请上传彩色原件扫描件或数码照</span></div>
              <div class="upload-box" @click="!uploading.businessLicense && triggerFileInput('businessLicenseInput')">
                <img v-if="businessLicensePreview" :src="businessLicensePreview" class="preview-image" alt="营业执照" />
                <div v-else-if="uploading.businessLicense" class="upload-placeholder">
                  <el-icon class="is-loading" :size="30">
                    <Loading />
                  </el-icon>
                  <div class="upload-text">上传中...</div>
                </div>
                <div v-else class="upload-placeholder">
                  <el-icon :size="30">
                    <Plus />
                  </el-icon>
                  <div class="upload-text">点击上传</div>
                </div>
              </div>
              <input id="businessLicenseInput" type="file" accept="image/*" style="display: none"
                @change="handleFileUpload('businessLicense', $event)" />
            </div>

            <div class="upload-row">
              <div class="upload-item-small">
                <div class="upload-label">管理员身份证 <span class="tip">个人信息页</span></div>
                <div class="upload-box-small" @click="!uploading.idCardFront && triggerFileInput('idCardFrontInput')">
                  <img v-if="idCardFrontPreview" :src="idCardFrontPreview" class="preview-image" alt="身份证正面" />
                  <div v-else-if="uploading.idCardFront" class="upload-placeholder">
                    <el-icon class="is-loading" :size="24">
                      <Loading />
                    </el-icon>
                    <div class="upload-text-small">上传中...</div>
                  </div>
                  <div v-else class="upload-placeholder">
                    <el-icon :size="24">
                      <Plus />
                    </el-icon>
                    <div class="upload-text-small">点击上传</div>
                  </div>
                </div>
                <input id="idCardFrontInput" type="file" accept="image/*" style="display: none"
                  @change="handleFileUpload('idCardFront', $event)" />
              </div>

              <div class="upload-item-small">
                <div class="upload-label">国徽面</div>
                <div class="upload-box-small" @click="!uploading.idCardBack && triggerFileInput('idCardBackInput')">
                  <img v-if="idCardBackPreview" :src="idCardBackPreview" class="preview-image" alt="身份证反面" />
                  <div v-else-if="uploading.idCardBack" class="upload-placeholder">
                    <el-icon class="is-loading" :size="24">
                      <Loading />
                    </el-icon>
                    <div class="upload-text-small">上传中...</div>
                  </div>
                  <div v-else class="upload-placeholder">
                    <el-icon :size="24">
                      <Plus />
                    </el-icon>
                    <div class="upload-text-small">点击上传</div>
                  </div>
                </div>
                <input id="idCardBackInput" type="file" accept="image/*" style="display: none"
                  @change="handleFileUpload('idCardBack', $event)" />
              </div>
            </div>
          </div>
        </div>

        <!-- 步骤3：资料填写 -->
        <div v-show="currentStep === 2" class="step-content">
          <div class="info-title">管理员信息</div>

          <div class="form-group">
            <label class="form-label">姓名</label>
            <input v-model="formData.adminName" type="text" class="form-input" placeholder="请输入姓名" />
          </div>

          <div class="form-group">
            <label class="form-label">身份证</label>
            <input v-model="formData.adminIdCard" type="text" class="form-input" placeholder="请输入身份证号" />
          </div>

          <div class="form-group">
            <label class="form-label">手机号</label>
            <input v-model="formData.adminPhone" type="text" class="form-input" placeholder="请输入手机号" />
          </div>

          <div class="form-group">
            <label class="form-label">账号昵称 <span class="required">*</span></label>
            <input v-model="formData.nickname" type="text" class="form-input" placeholder="请输入账号昵称" />
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="actions">
          <button v-if="currentStep === 0" class="back-btn" @click="goBackToSelect">返回认证选择</button>
          <button v-else class="prev-btn" @click="prevStep" :disabled="submitting">上一步</button>
          <button v-if="currentStep < steps.length - 1" class="next-btn" @click="nextStep">下一步</button>
          <button v-else class="submit-btn" @click="handleSubmit" :disabled="submitting">
            {{ submitting ? '提交中...' : '完成' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.certification-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100vh;
  background: linear-gradient(to bottom, #63D285 35%, #EFF4F1 35%);
  padding: 40px 20px 60px;
  box-sizing: border-box;
}

.certification-wrapper {
  max-width: 900px;
  width: 100%;
  margin: 0 auto;
  box-sizing: border-box;
}

.title {
  font-size: 28px;
  font-weight: 600;
  color: white;
  text-align: center;
  margin-bottom: 30px;
}

// 步骤指示器
.steps-container {
  background: white;
  border-radius: 12px 12px 0 0;
  padding: 30px 40px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  box-sizing: border-box;
}

// 拒绝原因提示
.rejection-notice {
  background: #FFF5F5;
  border-left: 3px solid #F56C6C;
  padding: 12px 16px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 0;
}

.rejection-icon {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  
  svg {
    width: 20px;
    height: 20px;
    fill: #F56C6C;
  }
}

.rejection-content {
  flex: 1;
  min-width: 0;
}

.rejection-title {
  font-size: 14px;
  font-weight: 600;
  color: #F56C6C;
  margin-bottom: 4px;
}

.rejection-reason {
  font-size: 13px;
  color: #666;
  line-height: 1.6;
  word-break: break-word;
}

.steps-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  max-width: 600px;
  margin: 0 auto;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  flex: 1;

  &.active .step-circle {
    background: var(--primary-color, #63D285);
    color: white;
    border-color: var(--primary-color, #63D285);
  }

  &.current .step-title {
    color: var(--primary-color, #63D285);
    font-weight: 600;
  }
}

.step-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 2px solid #ddd;
  background: white;
  color: #999;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 16px;
  z-index: 2;
  transition: all 0.3s;
}

.step-title {
  margin-top: 8px;
  font-size: 14px;
  color: #666;
  white-space: nowrap;
}

.step-line {
  position: absolute;
  top: 18px;
  left: 50%;
  right: -50%;
  height: 2px;
  background: #e0e0e0;
  z-index: 1;
}

.step-item.active .step-line {
  background: var(--primary-color, #63D285);
}

// 内容区域
.content-box {
  background: white;
  border-radius: 0 0 12px 12px;
  padding: 40px 60px 50px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  min-height: 450px;
  box-sizing: border-box;
}

.step-content {
  animation: fadeIn 0.3s;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: var(--primary-color, #63D285);
  margin-bottom: 30px;

  i {
    width: 20px;
    height: 20px;
  }
}

.form-group {
  margin-bottom: 24px;
}

.form-label {
  display: block;
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
  font-weight: 500;

  .required {
    color: #f56c6c;
    margin-left: 2px;
  }
}

.form-input {
  width: 100%;
  height: 44px;
  padding: 0 16px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.3s;

  &:focus {
    outline: none;
    border-color: var(--primary-color, #63D285);
  }

  &::placeholder {
    color: #c0c4cc;
  }
}

// 上传区域
.upload-section {
  padding: 20px 0;
}

.upload-item {
  margin-bottom: 30px;
}

.upload-label {
  font-size: 14px;
  color: #333;
  margin-bottom: 12px;
  font-weight: 500;

  .required {
    color: #f56c6c;
    margin-left: 2px;
  }

  .tip {
    color: #999;
    font-size: 12px;
    font-weight: normal;
    margin-left: 8px;
  }
}

.upload-box {
  width: 280px;
  height: 180px;
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  overflow: hidden;
  background: #fafafa;

  &:hover {
    border-color: var(--primary-color, #63D285);
    background: #f0f9f4;
  }
}

.upload-row {
  display: flex;
  gap: 40px;
}

.upload-item-small {
  flex: 1;
}

.upload-box-small {
  width: 200px;
  height: 130px;
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  overflow: hidden;
  background: #fafafa;

  &:hover {
    border-color: var(--primary-color, #63D285);
    background: #f0f9f4;
  }
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #999;
}

.upload-text {
  margin-top: 8px;
  font-size: 14px;
}

.upload-text-small {
  margin-top: 6px;
  font-size: 12px;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.info-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 20px;
  padding-left: 12px;
  border-left: 3px solid var(--primary-color, #63D285);
}

// 操作按钮
.actions {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #f0f0f0;
}

.back-btn,
.prev-btn,
.next-btn,
.submit-btn {
  min-width: 110px;
  height: 44px;
  padding: 0 32px;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.back-btn,
.prev-btn {
  background: white;
  border: 1px solid #dcdfe6;
  color: #606266;

  &:hover:not(:disabled) {
    border-color: var(--primary-color, #63D285);
    color: var(--primary-color, #63D285);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.next-btn,
.submit-btn {
  background: var(--primary-color, #63D285);
  border: none;
  color: white;

  &:hover:not(:disabled) {
    background: var(--primary-dark, #4caf7c);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(99, 210, 133, 0.4);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}
</style>
