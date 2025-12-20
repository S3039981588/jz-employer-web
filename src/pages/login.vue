<script setup>
import { getVerificationCodeAPI, loginAPI, checkRegistrationStatusAPI } from "@/api/login";
import { getSimpleListAPI } from "@/api/user";
import { useCountdown } from "@vueuse/core";
import { ElMessage } from "element-plus";
import { ref, reactive, onUnmounted, nextTick } from "vue";
import { useRouter } from "vue-router";
import { User, Lock, Message } from "@element-plus/icons-vue";
import loginImg from "@/assets/image/loginImg.png";
import { useAppStore } from "@/stores/appStore";
import { Verify } from "@/components/Verifition";

const router = useRouter();

// 登录方式
const loginType = ref("code"); // code: 验证码登录, password: 密码登录

// 表单数据
const formData = reactive({
  phone: "",
  code: "",
  password: "",
  agreement: false, // 添加协议勾选字段
});

// 滑块验证码相关
const isCaptchaVerified = ref(false);
const verifyRef = ref(null);
const captchaVerification = ref("");
const captchaAction = ref(""); // 标记滑块验证的用途：'sendCode' 或 'login'

// 禁止页面滚动
const disableScroll = () => {
  document.body.style.overflow = 'hidden';
  document.body.style.position = 'fixed';
  document.body.style.width = '100%';
  document.body.style.top = `-${window.scrollY}px`;
};

// 恢复页面滚动
const enableScroll = () => {
  const scrollY = document.body.style.top;
  document.body.style.overflow = '';
  document.body.style.position = '';
  document.body.style.width = '';
  document.body.style.top = '';
  window.scrollTo(0, parseInt(scrollY || '0') * -1);
};

// 表单验证规则
const validatePhone = (rule, value, callback) => {
  if (!value) {
    callback(new Error("请输入手机号"));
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

const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error("请输入密码"));
  } else {
    callback();
  }
};

// 验证用户协议勾选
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
  password: [{ validator: validatePassword, trigger: "blur" }],
  agreement: [{ validator: validateAgreement, trigger: "change" }],
};

const formRef = ref(null);

// 倒计时相关
const { remaining, start, reset } = useCountdown(0, {});

// 切换登录方式
const switchLoginType = (type) => {
  loginType.value = type;
  formData.code = "";
  formData.password = "";
};

// 发送验证码
const sendCode = async () => {
  if (!formRef.value) return;

  try {
    // 发送验证码前需要验证手机号
    await formRef.value.validateField("phone");

    // 检查是否已通过滑块验证
    if (!isCaptchaVerified.value) {
      // 标记当前操作为发送验证码
      captchaAction.value = "sendCode";
      // 禁止页面滚动
      disableScroll();
      // 显示滑块验证码
      verifyRef.value.show();
      return;
    }

    // 已验证，发送验证码
    await doSendCode();
  } catch (error) {
    console.error(error);
  }
};

// 执行发送验证码
const doSendCode = async () => {
  try {
    start(60);
    const result = await getVerificationCodeAPI({
      phone: formData.phone,
      captchaVerification: captchaVerification.value
    });
    if (result.code === 200) {
      ElMessage.success("验证码发送成功");
      // 发送成功后重置验证状态，下次发送需要重新验证
      isCaptchaVerified.value = false;
      captchaVerification.value = "";
    } else {
      ElMessage.error(result?.msg || "验证码发送失败");
      reset(0);
    }
  } catch (error) {
    console.error(error);
    // 发送失败，重置倒计时
    reset(0);
  }
};


// 滑块验证成功回调
const handleCaptchaSuccess = async (params) => {
  try {

    console.log(params);

    isCaptchaVerified.value = true;
    captchaVerification.value = params.captchaVerification;
    // captchaToken.value = params.

    // 恢复页面滚动
    enableScroll();

    // 根据操作类型执行不同的后续操作
    if (captchaAction.value === "sendCode") {
      // 验证成功后发送验证码
      await doSendCode();
    } else if (captchaAction.value === "login") {
      // 验证成功后执行登录
      await doLogin();
    }

    // 重置操作标记
    captchaAction.value = "";

  } catch (error) {
    isCaptchaVerified.value = false;
    // 确保恢复滚动
    enableScroll();
  }
};


// 审核状态字典数据
const auditStatusDict = ref([]);
// 企业类型字典数据
const employerTypeDict = ref([]);

// 执行登录
const doLogin = async () => {
  try {
    let res = await loginAPI(
      loginType.value,
      formData.phone,
      loginType.value === "password" ? formData.password : formData.code,
      captchaVerification.value
    );

    if (res?.code == 200) {
      if (res.data.level == 0) {
        // 并发获取字典数据
        try {
          const [auditStatusResult, employerTypeResult] = await Promise.all([
            getSimpleListAPI({ type: "audit_status" }),
            getSimpleListAPI({ type: "employer_type" })
          ]);

          if (auditStatusResult?.code === 200) {
            console.log("审核状态字典:", auditStatusResult.data);
            auditStatusDict.value = auditStatusResult.data || [];
          }

          if (employerTypeResult?.code === 200) {
            console.log("企业类型字典:", employerTypeResult.data);
            employerTypeDict.value = employerTypeResult.data || [];
          }
        } catch (dictError) {
          console.error("获取字典数据失败:", dictError);
        }


        const certStatus = await checkRegistrationStatus();
        if (certStatus) {
          handleCertificationStatus(certStatus);
        } else {
          router.push("/home");
        }
      } else { router.push("/home"); }
    } else {
      // 登录失败，重置验证状态
      isCaptchaVerified.value = false;
    }
  } catch (error) {
    console.error("登录异常:", error);
    isCaptchaVerified.value = false;
  }
};

// 登录处理
const handleLogin = async () => {
  if (!formRef.value) return;

  try {
    if (loginType.value === "code") {
      // 验证码登录需要验证手机号和验证码
      await formRef.value.validateField(["phone", "code", "agreement"]);
    } else {
      // 密码登录需要验证密码
      await formRef.value.validateField(["phone", "password", "agreement"]);
    }

    if (!formData.agreement) {
      ElMessage.warning("请先阅读并同意用户协议和隐私政策");
      return;
    }


    // 检查是否已通过滑块验证
    if (loginType.value === 'password') {
      // 标记当前操作为登录
      captchaAction.value = "login";
      // 禁止页面滚动
      disableScroll();
      // 显示滑块验证码
      verifyRef.value.show();
      return;
    }

    // 已验证，直接登录
    await doLogin();
  } catch (error) {
    console.error(error);
  }
};

// 检查用户认证状态
const checkRegistrationStatus = async () => {
  try {
    const result = await checkRegistrationStatusAPI();
    if (result.code === 200) {
      return result.data;
    } else {
      return null;
    }
  } catch (error) {
    console.error("获取认证状态失败:", error);
    return null;
  }
};

// 根据字典值获取审核状态信息
const getAuditStatusInfo = (statusValue) => {
  if (!auditStatusDict.value || auditStatusDict.value.length === 0) {
    return null;
  }
  return auditStatusDict.value.find(item => item.value === String(statusValue));
};

// 根据字典值获取企业类型信息
const getEmployerTypeInfo = (typeValue) => {
  if (!employerTypeDict.value || employerTypeDict.value.length === 0) {
    return null;
  }
  return employerTypeDict.value.find(item => item.value === String(typeValue));
};

// 处理认证状态
const handleCertificationStatus = (certData) => {
  const appStore = useAppStore();

  // 解构后端返回的数据（使用新的字段名）
  const {
    name,
    employerType,
    authStatus,
    authFailDesc,
    realIdNoEnc,
    idCardRFileId,
    idCardFFileId,
    incorporationType,
    businessStatus,
    legalRepresentative,
    businessScope,
    registeredAssets,
    incorporationDate,
    companyAddr,
    businessLicenseFileId,
    adminName,
    adminMobileEnc,
    adminIdCardNoEnc,
    adminIdCardRFileId,
    adminIdCardFFileId
  } = certData;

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
    ElMessage.success(`欢迎回来，${name || typeLabel}`);
    router.push("/home");
  } else if (authStatus === 1 || authStatus === "1") {
    // 审核中
    const statusLabel = statusInfo?.label || "审核中";
    const typeLabel = employerTypeInfo?.label || "";
    ElMessage.warning(`您的${typeLabel}认证${statusLabel}，请耐心等待`);
    // 跳转到审核状态页面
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
      // 企业用户
      router.push("/certification/company");
    } else if (isPersonal) {
      // 个人用户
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
      // 企业用户 - 跳转到企业认证页面
      router.push("/certification/company");
    } else if (isPersonal) {
      // 个人用户 - 跳转到个人认证页面
      router.push("/certification/personal");
    } else {
      // 未知类型 - 跳转到认证类型选择页面
      router.push("/certification/select");
    }
  } else {
    // 未知状态，跳转到认证选择页面
    ElMessage.info("请先完成认证");
    router.push("/certification/select");
  }
};

const handleContactUs = () => {
  // 使用服务号的会话链接
  const serviceUrl = "https://work.weixin.qq.com/kfid/kfcdd33dd0264dce33b";

  window.open(serviceUrl, "_blank");
};

// 滑块验证关闭回调
const handleCaptchaClose = () => {
  // 恢复页面滚动
  enableScroll();
  // 重置操作标记
  captchaAction.value = "";
};

// 组件卸载时恢复滚动
onUnmounted(() => {
  enableScroll();
});
</script>

<template>
  <div class="login-container">

    <div class="login-card-wrapper">


      <div class="login-header">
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


      <div class="login-content">
        <div class="login-illustration">
          <img :src="loginImg" alt="Login Illustration" />
        </div>
        <div class="login-form-area">
          <div class="login-box">
            <h2>欢迎登录</h2>
            <p class="login-tip">请选择登录方式</p>
            <div class="login-type">
              <button :class="['type-btn', { active: loginType === 'code' }]" @click="switchLoginType('code')">
                验证码登录
              </button>
              <button :class="['type-btn', { active: loginType === 'password' }]" @click="switchLoginType('password')">
                密码登录
              </button>
            </div>
            <el-form ref="formRef" :model="formData" :rules="rules" class="login-form">
              <div class="form-group">
                <div class="input-wrapper">
                  <el-form-item prop="phone">
                    <el-input v-model="formData.phone" type="text"
                      :placeholder="loginType === 'code' ? '请输入手机号' : '请输入账号'" :prefix-icon="User"
                      @keyup.enter.native="handleLogin" />
                  </el-form-item>
                </div>
              </div>
              <div class="form-group" v-if="loginType === 'code'">
                <div class="code-wrapper">
                  <div class="input-wrapper">
                    <el-form-item prop="code">
                      <el-input v-model="formData.code" type="text" maxlength="6" placeholder="请输入验证码"
                        :prefix-icon="Message" autocomplete="off" @keyup.enter.native="handleLogin" />
                    </el-form-item>
                  </div>
                  <button class="code-btn" :class="{ disabled: remaining > 0 }" @click="sendCode" type="button"
                    :disabled="remaining > 0">
                    {{ remaining > 0 ? `${remaining}s` : "获取验证码" }}
                  </button>
                </div>
              </div>
              <div class="form-group" v-else>
                <div class="input-wrapper">
                  <el-form-item prop="password">
                    <el-input v-model="formData.password" type="password" placeholder="请输入密码" show-password
                      :prefix-icon="Lock" @keyup.enter.native="handleLogin" />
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
            <button class="submit-btn" @click="handleLogin">登录</button>
            <!-- <div class="register-link">
              还没有账号？<router-link to="/register">立即注册</router-link>
            </div> -->
          </div>
        </div>
      </div>


      <div class="login-footer">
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

    <!-- 滑块验证码组件 -->
    <Verify ref="verifyRef" mode="pop" captchaType="blockPuzzle" :imgSize="{ width: '310px', height: '155px' }"
      @success="handleCaptchaSuccess" @close="handleCaptchaClose" />
  </div>
</template>

<style lang="scss" scoped>
.login-container {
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


.login-card-wrapper {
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


.login-header {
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

.login-content {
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

.login-illustration {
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

.login-form-area {
  width: 420px;
  padding: 50px 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  box-sizing: border-box;

  .login-box {
    h2 {
      font-size: 26px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 8px;
    }

    .login-tip {
      color: var(--text-regular);
      font-size: 14px;
      margin-bottom: 20px;
    }
  }

  .login-type {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;

    .type-btn {
      flex: 1;
      height: 38px;
      border-radius: 6px;
      font-size: 14px;
      color: var(--text-regular);
      background: var(--bg-gray, #f0f2f5);
      border: 1px solid var(--border-color, #e0e0e0);
      transition: all 0.3s ease;

      &:hover {
        color: var(--primary-color);
        border-color: var(--primary-light, #b3e0c2);
        background: var(--primary-lighter, #e6f7ec);
      }

      &.active {
        color: var(--primary-color);
        background: var(--primary-light, #e6f7ec);
        border-color: var(--primary-color);
        font-weight: 500;
      }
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

  .register-link {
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
}



.login-footer {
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
