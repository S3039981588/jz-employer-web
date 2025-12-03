import { request } from "@/utils/request";

/**
 * 获取滑块验证码
 * @param {string} captchaType - 验证码类型，默认为 "blockPuzzle"
 */
export function getCaptchaAPI(captchaType = "blockPuzzle") {
  return request.Post("/captcha/get", { captchaType });
}

/**
 * 校验滑块验证码
 * @param {string} token - 验证码token
 * @param {string} pointJson - 验证信息
 */
export function checkCaptchaAPI(token, pointJson, captchaType = "blockPuzzle") {
  return request.Post("/captcha/check", {
    token,
    pointJson,
    captchaType,
  });
}
