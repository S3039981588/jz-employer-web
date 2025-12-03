import { request } from "@/utils/request";

// 获取报名点数数据
export function getRecruiterStatsListAPI(params) {
  return request.Get("/api/recruiter/dashboard/stats/", { params });
}
