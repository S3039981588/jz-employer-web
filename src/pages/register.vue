<script setup>
import { sendSafeSmsCodeAPI, registerAPI } from "@/api/login";
import { useCountdown } from "@vueuse/core";
import { ElMessage } from "element-plus";
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import { User, Message, Phone } from "@element-plus/icons-vue";
import loginImg from "@/assets/image/loginImg.png";
import { Verify } from "@/components/Verifition";

const router = useRouter();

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
const captchaVerification = ref("");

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

// 注册
const handleRegister = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    if (!formData.agreement) {
      ElMessage.warning("请先阅读并同意用户协议和隐私政策");
      return;
    }

    const result = await registerAPI({
      phone: formData.phone,
      code: formData.code,
      name: formData.name
    });

    if (result.code === 200) {
      ElMessage.success("注册成功，即将跳转到登录页");
      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } else {
      ElMessage.error(result?.msg || "注册失败");
    }
  } catch (error) {
    console.error("注册失败:", error);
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
            <h1>优聘之家</h1>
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

    <!-- 滑块验证码组件 -->
    <Verify 
      ref="verifyRef" 
      mode="pop" 
      captchaType="blockPuzzle" 
      :imgSize="{ width: '310px', height: '155px' }"
      @success="handleCaptchaSuccess" 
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
  background: linear-gradient(to bottom, #63D285 45%, #EFF4F1 55%);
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
      width: 101px;
      height: 101px;
      margin-right: 15px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 8px;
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
