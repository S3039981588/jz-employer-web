import { request } from "@/utils/request";
// 获取首页统计数据
export function getHomeStatus(params) {
  return request.Get("/dashboard-stats", {
    params
  });
}
