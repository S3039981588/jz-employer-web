import { useAppStore } from "@/stores/appStore";
import { request } from "@/utils/request";

/**
 * @param {"password" | "code"} requestType 请求类型
 * */
export async function loginAPI(
  requestType = "password",
  phone,
  pwd,
  captchaVerification
) {
  let result;
  if (requestType === "password")
    result = await request.Post(
      "/login-pwd",
      { phone, pwd, captchaVerification },
      { meta: { authRole: "login" } }
    );
  if (requestType === "code")
    result = await request.Post(
      "/login-code",
      { phone, code: pwd },
      { meta: { authRole: "login" } }
    );

  return result;
}

// 获取验证码
export function getVerificationCodeAPI(data) {
  return request.Post("/send/sms-code", data);
}

export async function initUserInfo() {
  const appStore = useAppStore();
  const result = await request.Get("/get-account");
  if (result.code === 200) {
    // 映射后端返回的字段到 appStore
    appStore.userInfo = {
      userId: result.data.id,
      avatar: result.data.avatar,
      nickname: result.data.nickname,
      mobile: result.data.mobile,
      phone: result.data.mobile, // 兼容旧字段
      level: result.data.level,
      name: result.data.nickname, // 使用 nickname 作为 name
      avatar_path: result.data.avatar, // 兼容旧字段
      status: result.data.status,
      imAccount: result.data.imAccount,
      remark: result.data.remark,
      createTime: result.data.createTime,
    };
  }
}

export function checkRegistrationStatusAPI() {
  return request.Get("/get-auth-status");
}

// 发送短信验证码-注册
export function sendSafeSmsCodeAPI(data) {
  return request.Post("/send/safe-sms-code", data);
}

// 注册
export function registerAPI(data) {
  return request.Post("/register-code", data);
}

// 获取注册状态
export function getAuthStatusAPI() {
  return request.Get("/get-auth-status");
}

// 注册后认证信息
export function updateInfoAPI(data) {
  return request.Post("/update-info", data);
}