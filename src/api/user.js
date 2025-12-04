import { request } from "@/utils/request";

/**
 * 发送验证码 - 修改手机号
 * @param {Object} data - 修改手机号数据
 * @param {string} data.phone - 手机号
 */
export function sendUpdatePhoneCodeAPI(data) {
  return request.Post("/safe-send", data);
}

/**
 * 修改手机号
 * @param {Object} data - 修改手机号数据
 * @param {string} data.phone - 手机号
 * @param {string} data.code - 验证码
 */
export function updatePhoneAPI(data) {
  return request.Post("/change-mobile", data);
}

/**
 * 发送验证码 - 修改密码
 */
export function sendPasswordResetCodeAPI() {
  return request.Post("/safe-send-by-token");
}

/**
 * 修改密码
 * @param {Object} data - 修改密码数据
 * @param {string} data.code - 验证码
 * @param {string} data.pwd - 新密码（长度在8到20位之间，至少包含一个数字、一个大写字母、一个小写字母和一个特殊字符[!@#$%^&*]）
 */
export function changePasswordAPI(data) {
  return request.Post("/change-pwd", data);
}

/**
 * 获取字典数据
 * @param {Object} params - 查询参数
 */
export function getSimpleListAPI(params) {
  return request.Get("/simple-list", { params });
}

// 获取子账号列表
export function getSubAccountList(keyword) {
  return request.Get("/get-account-list", { params: { keyword } });
}

// 添加子账号
export function getEmployeeAdd(data) {
  return request.Post("/safe-create-account", data);
}

// 更新子账号
export function getEmployeeUpdate(data) {
  return request.Put("/safe-update-account", data);
}

// 更新在线状态
export function updateSubAccountStatus(data) {
  return request.Post("/on-off", data);
}

// 删除子账号
export function deleteSubAccount(data) {
  return request.Post("/safe-delete-account", data);
}

// 更新用户名
export function updateUserName(data) {
  return request.Post("/update-account", data);
}
