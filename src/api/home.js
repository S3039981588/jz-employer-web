
import { request } from "@/utils/request";
// 获取首页统计数据
export function getHomeStatus() {
    return request.Get('/api/recruiter/stats/');
}
