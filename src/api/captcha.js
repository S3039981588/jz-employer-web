import { request } from "@/utils/request";

/**
 * 获取滑块验证码
 * @param {string} data - 验证码类型，默认为 "blockPuzzle"
 */
export function getCaptchaAPI(data) {
  return request.Post("/captcha/get", data);
}

/**
 * 校验滑块验证码
 * @param {string} data - 验证信息
 */
export function checkCaptchaAPI(data) {
  return request.Post("/captcha/check", data);
}
