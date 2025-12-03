import { request } from "@/utils/request";

/**
 * 上传图片
 * @param {File} file - 图片文件
 * @returns {Promise} 返回图片URL
 */
export function uploadImageAPI(file) {
  const formData = new FormData();
  formData.append('file', file);
  return request.Post('/img-upload', formData);
}
