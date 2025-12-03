import { request } from "@/utils/request";

/**
 * 提交意见反馈
 * @param {Object} params - 反馈参数
 * @param {string} params.mobileEnc - 手机号
 * @param {string} params.content - 反馈内容
 * @param {string} params.contactType - 联系方式类型 (手机号/微信号/QQ号/QQ群号/公众号)
 * @param {string} params.contactContentEnc - 联系方式内容
 * @param {Array<string>} params.photoList - 图片URL列表
 */
export function sendFeedBackAPI(params) {
    return request.Post('/feedback', params);
}