import { request } from "@/utils/request";

// 获取站内信列表
export function getMessages(params) {
  return request.Get("/notify-list", { params });
}

//获取未读消息数量
export function getMessagesNotRead() {
  return request.Get("/notify-unread-count");
}

//获取未读消息数量
export function readMessageAPI() {
  return request.Post("/set-read", {
    notifyId: "",
  });
}
