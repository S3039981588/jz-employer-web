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
  return request.Get("/post-status-count", {
    params,
  });
}

// 下线岗位
export function offlinePosition(postId) {
  return request.Post(`/post-pause`, {
    postId,
  });
}

//上线岗位
export function onlinePosition(postId) {
  return request.Post(`/post-open`, {
    postId,
  });
}

// 获取职位详情
export function positionDetail(params) {
  return request.Get(`/post-detail`, {
    params,
  });
}

// 获取二级分类
export function getPostCateList() {
  return request.Get("/post-cate-list");
}

// 创建职位
export function createPosition(data) {
  return request.Post("/post-add", data);
}
// 修改职位
export function updatePosition(data) {
  return request.Post("/post-update", data);
}

// 获取自动回复
export function getAutoMessages(params) {
  return request.Get(`/auto-response-list`, {
    params,
  });
}

// 更新自动回复
export function updateAutoMessages(data) {
  return request.Post("/set-auto-response", data);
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
export function getAutoSettings(postId) {
  return request.Get(`/auto-task`, {
    params: { postId },
  });
}

// 设置自动任务
export function setAutoTask(data) {
  return request.Post(`/set-auto-task`, data);
}

// 设置联系方式
export function setContact(data) {
  return request.Post(`/set-contact`, data);
}

// ========== 联系方式相关接口 ==========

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
