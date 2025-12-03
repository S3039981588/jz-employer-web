import { request } from "@/utils/request";
import { useAppStore } from "@/stores/appStore";

/**
 * 获取我发布的职位
 * @param { "recruiting" | "paused" |  "ended" | "all" } status 当前职位的状态
 * */
export function getMyPushPosted(params) {
  return request.Get("/post-list", {
    params,
  });
}

/**
 * 获取用户已发布的推送数量
 *
 * @param params 请求参数
 * @returns 返回请求结果
 */
export function getMyPushPostedCount(params) {
  return request.Get("/api/job/my/posted/count/", {
    params,
  });
}

// 删除职位
export function deletePosition(job_id) {
  return request.Delete(`/api/job/delete/`, {
    job_id,
  });
}

// 下线岗位
export function offlinePosition(job_id) {
  return request.Put(`/api/job/pause/`, {
    job_id,
  });
}

//上先
export function onlinePosition(job_id) {
  return request.Put(`/api/job/resume/`, {
    job_id,
  });
}

// 获取职位详情
export function positionDetail(params) {
  return request.Get(`/api/job/info/`, {
    params,
  });
}

// 创建职位
export function createPosition(data) {
  return request.Post("/api/job/create/", data);
}
// 修改职位
export function updatePosition(data) {
  return request.Post("/api/job/update/", data);
}

// 获取自动回复
export function getAutoMessages(job_id) {
  return request.Get(`/api/job/get_auto_messages/`, {
    params: { job_id },
  });
}

// 更新自动回复
export function updateAutoMessages(data) {
  return request.Post("/api/job/update_auto_messages/", data);
}

// 上传图片
export function uploadImage(file) {
  const formData = new FormData();
  formData.append("file", file);

  // 调试信息
  console.log("FormData内容:");
  for (let [key, value] of formData.entries()) {
    console.log(key, value);
  }

  // 使用原生fetch避免Content-Type被设置为application/json
  const appStore = useAppStore();
  return fetch(import.meta.env.VITE_REQUEST_URL + "/img-upload", {
    method: "POST",
    headers: {
      "J-Access-Token": appStore.token,
    },
    body: formData,
  }).then((response) => response.json());
}

// 获取职位自动设置
export function getAutoSettings(job_id) {
  return request.Get(`/api/job/auto_settings/`, {
    params: { job_id },
  });
}

// 配置自动暂停设置
export function updateAutoPauseSettings(data) {
  return request.Post("/api/job/auto_pause/settings/", data);
}

// 配置自动恢复设置
export function updateAutoResumeSettings(data) {
  return request.Post("/api/job/auto_resume/settings/", data);
}

// 配置自动暂停天数设置
export function updateAutoPauseFreeDaysSettings(data) {
  return request.Post("/api/job/auto_pause_free_days/settings/", data);
}

// 获取职位联系管理配置
export function getContactManagement(job_id) {
  return request.Get(`/api/contact-management/get/`, {
    params: { job_id },
  });
}

// 获取职位联系管理配置
export function getContactManagementLibraries() {
  return request.Get(`/api/contact-management/libraries/`);
}

// 更新职位联系方式信息
export function updateContactManagement(data) {
  return request.Post("/api/contact-management/update/", data);
}

// ========== 微信号码库管理相关接口 ==========

// 获取联系方式列表
export function getContactList() {
  return request.Get("/contact-list");
}

// 添加联系方式
export function addContact(data) {
  return request.Post("/contact-add", data);
}

// 编辑联系方式
export function editContact(data) {
  return request.Post("/contact-update", data);
}

// 删除联系方式
export function deleteContact(data) {
  return request.Post("/contact-delete", data);
}
