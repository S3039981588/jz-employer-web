<script setup>
import { sendSafeSmsCodeAPI, registerAPI, getAuthStatusAPI } from "@/api/login";
import { getSimpleListAPI } from "@/api/user";
import { useCountdown } from "@vueuse/core";
import { ElMessage } from "element-plus";
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import { useAppStore } from "@/stores/appStore";
import { User, Message, Phone } from "@element-plus/icons-vue";
import loginImg from "@/assets/image/loginImg.png";
import { Verify } from "@/components/Verifition";

const router = useRouter();
const appStore = useAppStore();

// 字典数据
const auditStatusDict = ref([]);
const employerTypeDict = ref([]);

// 表单数据
const formData = reactive({
  phone: "",
  code: "",
  name: "",
  agreement: false,
});

// 滑块验证码相关
const isCaptchaVerified = ref(false);
const verifyRef = ref(null);
const verifyRegisterRef = ref(null); // 注册按钮的滑块验证
const captchaVerification = ref("");
const registerCaptchaVerification = ref(""); // 注册按钮的验证参数

// 表单验证规则
const validatePhone = (rule, value, callback) => {
  if (!value) {
    callback(new Error("请输入手机号"));
  } else if (!/^1[3-9]\d{9}$/.test(value)) {
    callback(new Error("请输入正确的手机号"));
  } else {
    callback();
  }
};

const validateCode = (rule, value, callback) => {
  if (!value) {
    callback(new Error("请输入验证码"));
  } else if (!/^\d{6}$/.test(value)) {
    callback(new Error("验证码格式不正确"));
  } else {
    callback();
  }
};

const validateName = (rule, value, callback) => {
  if (!value) {
    callback(new Error("请输入姓名"));
  } else {
    callback();
  }
};

const validateAgreement = (rule, value, callback) => {
  if (!value) {
    callback(new Error("请阅读并同意用户协议和隐私政策"));
  } else {
    callback();
  }
};

const rules = {
  phone: [{ validator: validatePhone, trigger: "blur" }],
  code: [{ validator: validateCode, trigger: "blur" }],
  name: [{ validator: validateName, trigger: "blur" }],
  agreement: [{ validator: validateAgreement, trigger: "change" }],
};

const formRef = ref(null);

// 倒计时相关
const { remaining, start, reset } = useCountdown(0, {});

// 发送验证码
const sendCode = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validateField("phone");

    if (!isCaptchaVerified.value) {
      verifyRef.value.show();
      return;
    }

    await doSendCode();
  } catch (error) {
    console.error(error);
  }
};

// 执行发送验证码
const doSendCode = async () => {
  try {
    start(60);
    const result = await sendSafeSmsCodeAPI({
      phone: formData.phone,
      captchaVerification: captchaVerification.value
    });
    if (result.code === 200) {
      ElMessage.success("验证码发送成功");
      isCaptchaVerified.value = false;
      captchaVerification.value = "";
    } else {
      ElMessage.error(result?.msg || "验证码发送失败");
      reset(0);
    }
  } catch (error) {
    console.error(error);
    reset(0);
  }
};

// 滑块验证成功回调
const handleCaptchaSuccess = async (params) => {
  try {
    isCaptchaVerified.value = true;
    captchaVerification.value = params.captchaVerification;
    await doSendCode();
  } catch (error) {
    isCaptchaVerified.value = false;
  }
};

// 注册按钮点击 - 先验证滑块
const handleRegister = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    if (!formData.agreement) {
      ElMessage.warning("请先阅读并同意用户协议和隐私政策");
      return;
    }

    // 如果还没有验证滑块，先拉起滑块验证
    if (!registerCaptchaVerification.value) {
      verifyRegisterRef.value.show();
      return;
    }

    await doRegister();
  } catch (error) {
    console.error("注册失败:", error);
  }
};

// 执行注册
const doRegister = async () => {
  try {
    const result = await registerAPI({
      phone: formData.phone,
      code: formData.code,
      name: formData.name,
      captchaVerification: registerCaptchaVerification.value
    });

    if (result.code === 200) {
      ElMessage.success("注册成功");
      
      // 保存用户登录信息到 store（参考登录页面的逻辑）
      if (result.data) {
        // 映射API返回的字段到appStore需要的格式
        appStore.requestLoginBody = {
          token: result.data.token,
          phone: result.data.mobile || "",
          level: result.data.level || 0,
          company_name: result.data.pname || "",
          name: result.data.username || result.data.pname || "",
          avatar: result.data.avatar || "",
          userId: result.data.userId,
        };

        // 同时更新userInfo
        appStore.updateUserInfo({
          phone: result.data.mobile || "",
          name: result.data.username || result.data.pname || "",
          avatar_path: result.data.avatar || "",
          level: result.data.level || 0,
          userId: result.data.userId,
          avatar: result.data.avatar || "",
          username: result.data.username || "",
          mobile: result.data.mobile || "",
          pid: result.data.pid,
          pname: result.data.pname,
        });
      }
      
      // 注册成功后直接处理登录逻辑
      await handleAfterRegister(result.data);
    } else {
      ElMessage.error(result?.msg || "注册失败");
      // 注册失败，重置验证
      registerCaptchaVerification.value = "";
    }
  } catch (error) {
    console.error("注册失败:", error);
    registerCaptchaVerification.value = "";
  }
};

// 注册按钮的滑块验证成功回调
const handleRegisterCaptchaSuccess = async (params) => {
  try {
    registerCaptchaVerification.value = params.captchaVerification;
    await doRegister();
  } catch (error) {
    registerCaptchaVerification.value = "";
  }
};

// 注册成功后处理（相当于登录逻辑）
const handleAfterRegister = async (userData) => {
  try {
    // 并发获取字典数据
    const [auditStatusResult, employerTypeResult] = await Promise.all([
      getSimpleListAPI({ type: "audit_status" }),
      getSimpleListAPI({ type: "employer_type" })
    ]);
    
    if (auditStatusResult?.code === 200) {
      auditStatusDict.value = auditStatusResult.data || [];
    }
    
    if (employerTypeResult?.code === 200) {
      employerTypeDict.value = employerTypeResult.data || [];
    }

    // 检查认证状态
    const certStatus = await checkRegistrationStatus();
    if (certStatus) {
      handleCertificationStatus(certStatus);
    } else {
      router.push("/home");
    }
  } catch (error) {
    console.error("注册后处理失败:", error);
    router.push("/home");
  }
};

// 检查注册状态
const checkRegistrationStatus = async () => {
  try {
    const result = await getAuthStatusAPI();
    if (result?.code === 200) {
      return result.data;
    }
    return null;
  } catch (error) {
    console.error("获取认证状态失败:", error);
    return null;
  }
};

// 获取字典信息
const getAuditStatusInfo = (value) => {
  return auditStatusDict.value.find(item => item.value == value);
};

const getEmployerTypeInfo = (value) => {
  return employerTypeDict.value.find(item => item.value == value);
};

// 处理认证状态
const handleCertificationStatus = (certData) => {
  const { name, employerType, authStatus, authFailDesc } = certData;

  // 保存认证状态到 store
  appStore.updateVerificationStatus(certData);

  // 获取审核状态和企业类型信息
  const statusInfo = getAuditStatusInfo(authStatus);
  const employerTypeInfo = getEmployerTypeInfo(employerType);
  
  console.log("认证数据:", {
    name,
    employerType,
    employerTypeLabel: employerTypeInfo?.label,
    authStatus,
    authStatusLabel: statusInfo?.label,
    authFailDesc
  });

  // 判断是企业还是个人（根据字典表的label）
  const isCompany = employerTypeInfo?.label?.includes("企业");
  const isPersonal = employerTypeInfo?.label?.includes("个人");

  // 根据 authStatus 的值进行判断（0-未审核, 1-审核中, 2-已通过, 3-已拒绝）
  if (authStatus === 2 || authStatus === "2") {
    // 已通过认证，跳转首页
    const typeLabel = employerTypeInfo?.label || "用户";
    ElMessage.success(`欢迎，${name || typeLabel}`);
    router.push("/home");
  } else if (authStatus === 1 || authStatus === "1") {
    // 审核中
    const statusLabel = statusInfo?.label || "审核中";
    const typeLabel = employerTypeInfo?.label || "";
    ElMessage.warning(`您的${typeLabel}认证${statusLabel}，请耐心等待`);
    router.push("/certification/pending");
  } else if (authStatus === 3 || authStatus === "3") {
    // 认证被拒绝
    if (authFailDesc) {
      ElMessage.error(`认证未通过：${authFailDesc}`);
    } else {
      ElMessage.error("认证未通过，请重新提交认证信息");
    }

    // 根据企业类型跳转到对应的认证页面
    if (isCompany) {
      router.push("/certification/company");
    } else if (isPersonal) {
      router.push("/certification/personal");
    } else {
      router.push("/certification/select");
    }
  } else if (authStatus === 0 || authStatus === "0") {
    // 未审核，需要填写认证信息
    const typeLabel = employerTypeInfo?.label || "";
    ElMessage.info(`请完善您的${typeLabel}认证信息`);
    
    // 根据企业类型跳转到对应的认证填写页面
    if (isCompany) {
      router.push("/certification/company");
    } else if (isPersonal) {
      router.push("/certification/personal");
    } else {
      router.push("/certification/select");
    }
  } else {
    // 未知状态，跳转到认证选择页面
    ElMessage.info("请先完成认证");
    router.push("/certification/select");
  }
};

const handleContactUs = () => {
  const serviceUrl = "https://work.weixin.qq.com/kfid/kfcdd33dd0264dce33b";
  window.open(serviceUrl, "_blank");
};
</script>

<template>
  <div class="register-container">
    <div class="register-card-wrapper">
      <div class="register-header">
        <div class="header-brand">
          <div class="logo-wrapper">
            <img src="@/assets/image/logo.png" alt="logo" />
          </div>
          <div class="header-brand-text">
            <h1>轻职科技</h1>
            <p class="slogan">连接每一位优秀人才</p>
          </div>
        </div>
      </div>

      <div class="register-content">
        <div class="register-illustration">
          <img :src="loginImg" alt="Register Illustration" />
        </div>
        <div class="register-form-area">
          <div class="register-box">
            <h2>欢迎注册</h2>
            <p class="register-tip">请填写注册信息</p>
            
            <el-form ref="formRef" :model="formData" :rules="rules" class="register-form">
              <div class="form-group">
                <div class="input-wrapper">
                  <el-form-item prop="phone">
                    <el-input 
                      v-model="formData.phone" 
                      type="text"
                      placeholder="请输入手机号" 
                      :prefix-icon="Phone"
                      maxlength="11"
                    />
                  </el-form-item>
                </div>
              </div>
              
              <div class="form-group">
                <div class="code-wrapper">
                  <div class="input-wrapper">
                    <el-form-item prop="code">
                      <el-input 
                        v-model="formData.code" 
                        type="text" 
                        maxlength="6" 
                        placeholder="请输入验证码"
                        :prefix-icon="Message" 
                        autocomplete="off"
                      />
                    </el-form-item>
                  </div>
                  <button 
                    class="code-btn" 
                    :class="{ disabled: remaining > 0 }" 
                    @click="sendCode" 
                    type="button"
                    :disabled="remaining > 0"
                  >
                    {{ remaining > 0 ? `${remaining}s` : "获取验证码" }}
                  </button>
                </div>
              </div>

              <div class="form-group">
                <div class="input-wrapper">
                  <el-form-item prop="name">
                    <el-input 
                      v-model="formData.name" 
                      type="text"
                      placeholder="请输入姓名" 
                      :prefix-icon="User"
                    />
                  </el-form-item>
                </div>
              </div>

              <div class="form-group">
                <el-form-item prop="agreement">
                  <el-checkbox v-model="formData.agreement">
                    我已阅读并同意
                    <router-link to="/userAgreement?name=yzp" class="link">《用户协议》</router-link>
                    和
                    <router-link to="/privacyPolicy?name=yzp" class="link">《隐私政策》</router-link>
                  </el-checkbox>
                </el-form-item>
              </div>
            </el-form>
            
            <button class="submit-btn" @click="handleRegister">注册</button>
            
            <div class="login-link">
              已有账号？<router-link to="/login">立即登录</router-link>
            </div>
          </div>
        </div>
      </div>

      <div class="register-footer">
        <p>如需帮助，请拨打客服热线</p>
        <p class="phone">400-1010-157</p>
      </div>
    </div>

    <button class="contact-btn" @click="handleContactUs">
      <i class="el-icon">
        <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="20" height="20">
          <path fill="currentColor"
            d="M512 64C265.6 64 64 265.6 64 512s201.6 448 448 448 448-201.6 448-448S758.4 64 512 64z m193.6 580.8c-32 0-57.6-6.4-89.6-12.8l-89.6 44.8 25.6-76.8c-64-44.8-102.4-102.4-102.4-172.8 0-121.6 115.2-217.6 256-217.6 125.6 0 236.8 76.8 256 179.2-8-1.6-16-1.6-25.6-1.6-121.6 0-217.6 89.6-217.6 201.6 0 19.2 3.2 36.8 8 54.4-8 1.6-14.4 1.6-21.8 1.6z m-304-70.4l19.2 64 70.4-38.4c25.6 6.4 51.2 12.8 76.8 12.8 121.6 0 217.6-83.2 217.6-185.6S691.2 243.2 569.6 243.2c-121.6 0-217.6 83.2-217.6 185.6 0 57.6 38.4 108.8 89.6 147.2l-40 0z">
          </path>
        </svg>
      </i>
      <span>联系我们</span>
    </button>

    <!-- 发送验证码的滑块验证组件 -->
    <Verify 
      ref="verifyRef" 
      mode="pop" 
      captchaType="blockPuzzle" 
      :imgSize="{ width: '310px', height: '155px' }"
      @success="handleCaptchaSuccess" 
    />
    
    <!-- 注册按钮的滑块验证组件 -->
    <Verify 
      ref="verifyRegisterRef" 
      mode="pop" 
      captchaType="blockPuzzle" 
      :imgSize="{ width: '310px', height: '155px' }"
      @success="handleRegisterCaptchaSuccess" 
    />
  </div>
</template>

<style lang="scss" scoped>
.register-container {
  display: flex;
  flex-direction: column;
  flex: 1;
  width: 100vw;
  height: 100vh;
  overflow: auto;
  background: linear-gradient(to bottom, #4CBAC3 45%, #E8F5F7 55%);
  min-width: 1200px;
  min-height: 800px;
}

.register-card-wrapper {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  min-width: 1200px;
  min-height: 800px;
  position: relative;
  width: 100%;
}

.register-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: white;
  max-width: 1000px;
  min-width: 1000px;
  padding-bottom: 30px;

  .header-brand {
    display: flex;
    align-items: center;

    .logo-wrapper {
      background: #fff;
      box-shadow: 0px 3px 6px 1px rgba(0, 0, 0, 0.16);
      border-radius: 9px;
      opacity: 0.57;
      width: 101px;
      height: 101px;
      margin-right: 15px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 6px;

      img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        border-radius: 4px;
      }
    }

    .header-brand-text {
      h1 {
        font-size: 24px;
        font-weight: 600;
        margin: 0 0 4px 0;
      }

      .slogan {
        font-size: 14px;
        opacity: 0.9;
        margin: 0;
      }
    }
  }
}

.register-content {
  display: flex;
  max-width: 1000px;
  width: 90%;
  min-height: 560px;
  background-color: #fff;
  margin: 0 auto;
  border-radius: 12px;
  box-shadow: 0px 10px 30px rgba(0, 0, 0, 0.1);
  overflow: visible;
  min-width: 1000px;
  position: relative;
}

.register-illustration {
  flex: 1;
  padding: 40px;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    max-width: 100%;
    max-height: 400px;
    object-fit: contain;
  }
}

.register-form-area {
  width: 420px;
  padding: 50px 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  box-sizing: border-box;

  .register-box {
    h2 {
      font-size: 26px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 8px;
    }

    .register-tip {
      color: var(--text-regular);
      font-size: 14px;
      margin-bottom: 20px;
    }
  }

  .form-group {
    margin-bottom: 18px;

    :deep(.el-form-item) {
      margin-bottom: 0;
    }
  }

  .input-wrapper {
    position: relative;
    height: 44px;
  }

  :deep(.el-input) {
    .el-input__wrapper {
      background-color: var(--bg-color, #fff);
      border-radius: 6px;
      height: 44px;
      padding: 0 12px;
      box-shadow: none;
      border: 1px solid var(--border-color, #dcdfe6);
      transition: border-color 0.2s, box-shadow 0.2s;

      &:focus-within,
      &.is-focus {
        border-color: var(--primary-color);
        box-shadow: 0 0 0 2px var(--primary-light, rgba(97, 210, 134, 0.2));
      }
    }

    .el-input__inner {
      height: 100%;
      font-size: 14px;
      color: var(--text-primary);

      &::placeholder {
        color: var(--text-secondary, #a8abb2);
      }
    }

    .el-input__prefix {
      color: var(--text-secondary, #a8abb2);
    }
  }

  .code-wrapper {
    display: flex;
    gap: 10px;
    height: 44px;

    .input-wrapper {
      flex: 1;
    }

    .code-btn {
      width: 100px;
      height: 44px;
      border: none;
      border-radius: 6px;
      background: var(--primary-light, #e6f7ec);
      color: var(--primary-color);
      font-size: 13px;
      cursor: pointer;
      transition: all 0.3s ease;
      flex-shrink: 0;
      padding: 0;

      &:hover:not(.disabled) {
        background: var(--primary-color);
        color: white;
      }

      &.disabled {
        background: var(--bg-gray, #f0f2f5);
        color: var(--text-secondary, #a8abb2);
        cursor: not-allowed;
      }
    }
  }

  .submit-btn {
    width: 100%;
    height: 44px;
    background: var(--primary-color);
    border: none;
    border-radius: 6px;
    color: white;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
    margin-top: 16px;
    transition: all 0.3s ease;

    &:hover {
      background: var(--primary-dark, #4caf7c);
      transform: translateY(-2px);
      box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
    }

    &:active {
      transform: translateY(0);
      background: var(--primary-darker, #3e8e65);
    }
  }

  .login-link {
    text-align: center;
    margin-top: 16px;
    font-size: 14px;
    color: var(--text-regular);

    a {
      color: var(--primary-color);
      text-decoration: none;
      margin-left: 5px;

      &:hover {
        text-decoration: underline;
      }
    }
  }

  .form-group :deep(.el-checkbox) {
    margin-top: 16px;
    display: flex;
    align-items: center;
    color: var(--text-regular);
    font-size: 12px;

    .el-checkbox__label {
      display: flex;
      align-items: center;
      line-height: 1.5;
    }

    .link {
      color: var(--primary-color);
      text-decoration: none;
      margin: 0 3px;

      &:hover {
        text-decoration: underline;
      }
    }
  }

  :deep(.el-form-item__error) {
    padding-top: 3px;
    font-size: 12px;
    text-align: left;
  }
}

.register-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--primary-color);
  margin-top: 30px;
  font-size: 16px;
  font-weight: 600;

  .phone {
    text-decoration: none;
    margin-left: 10px;

    &:hover {
      text-decoration: underline;
    }
  }
}

.contact-btn {
  position: fixed;
  right: 0;
  top: 60%;
  transform: translateY(-50%);
  width: 40px;
  padding: 15px 0;
  background: var(--primary-color);
  border: none;
  border-radius: 8px 0 0 8px;
  color: white;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  box-shadow: -4px 0 12px rgba(0, 0, 0, 0.1);
  z-index: 999;
  min-width: 40px;

  .el-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
  }

  span {
    writing-mode: tb-rl;
    letter-spacing: 2px;
    white-space: nowrap;
  }

  &:hover {
    transform: translateY(-50%) translateX(-2px);
    box-shadow: -8px 0 16px rgba(97, 210, 134, 0.2);
  }

  &:active {
    transform: translateY(-50%) translateX(0);
  }
}
</style>
