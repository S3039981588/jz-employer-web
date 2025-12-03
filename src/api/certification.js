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

/**
 * 提交个人认证信息
 * @param {Object} data - 认证数据
 * @param {string} data.name - 真实姓名
 * @param {string} data.id_number - 身份证号码
 * @param {string} data.nickname - 账号昵称
 * @param {string} data.id_front_url - 身份证人像面图片URL
 * @param {string} data.id_back_url - 身份证国徽面图片URL
 */
export function submitPersonalVerificationAPI(data) {
    return request.Post('/api/recruiter/submit-personal-verification/', {
        name: data.name,
        id_number: data.id_number,
        nickname: data.nickname,
        id_front_url: data.id_front_url,
        id_back_url: data.id_back_url,
    });
}

/**
 * 提交企业认证信息
 * @param {Object} data - 认证数据
 * @param {string} data.company_name - 企业名称
 * @param {string} data.company_code - 社会信用代码
 * @param {string} data.business_scope - 经营范围
 * @param {string} data.business_term - 成立日期
 * @param {string} data.admin_name - 管理员姓名
 * @param {string} data.company_address - 企业注册地址
 * @param {string} data.admin_id_number - 管理员身份证号
 * @param {string} data.admin_phone - 管理员手机号
 * @param {string} data.nickname - 账号昵称
 * @param {string} data.business_license_url - 营业执照图片URL
 * @param {string} data.admin_id_front_url - 管理员身份证人像面图片URL
 * @param {string} data.admin_id_back_url - 管理员身份证国徽面图片URL
 */
export function submitCompanyVerificationAPI(data) {
    return request.Post('/api/recruiter/submit-company-verification/', {
        company_name: data.company_name,
        company_code: data.company_code,
        business_scope: data.business_scope,
        business_term: data.business_term,
        admin_name: data.admin_name,
        company_address: data.company_address,
        admin_id_number: data.admin_id_number,
        admin_phone: data.admin_phone,
        nickname: data.nickname,
        business_license_url: data.business_license_url,
        admin_id_front_url: data.admin_id_front_url,
        admin_id_back_url: data.admin_id_back_url,
    });
}

