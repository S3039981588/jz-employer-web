import { request } from "@/utils/request";

/**
 * 获取隐私政策内容
 * @param {string} packageName - 包名参数
 */
export function getPrivacyPolicyAPI(packageName) {
  return request.Get("/get-privacy-policy", {
    params: { packageName: packageName },
  });
}

/**
 * 获取用户协议内容
 * @param {string} packageName - 包名参数
 */
export function getUserAgreementAPI(packageName) {
  return request.Get("/get-user-agreement", {
    params: { packageName: packageName },
  });
}
