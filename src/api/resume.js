import { request } from "@/utils/request";
import { handleExportResponse } from "@/utils/download";

// 获取简历数量
export function getResumesNumAPI() {
  return request.Get(`/order-status-count`);
}

// 获取简历
export function getResumesListAPI(params) {
  return request.Get(`/order-list`, { params });
}

// 批量接受
export function acceptResumesJoB(params) {
  return request.Post(`/order-accept`, params);
}

// 批量拒绝
export function rejectResumesJoB(params) {
  return request.Post(`/order-reject`, params);
}

//  导出简历
export function exportResumesAPI(params) {
  return request
    .Get(`/order-export`, { params, responseType: "blob" })
    .then((response) => handleExportResponse(response, "简历明细.xlsx"));
}
