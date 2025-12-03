import { defineStore } from "pinia";
import { computed, ref } from "vue";

export const useAppStore = defineStore(
  "appStore",
  () => {
    const requestLoginBody = ref({
      company_code: null,
      company_name: null,
      expires: "",
      initial_fund_issued: null,
      phone: "",
      random_password: "",
      level: 0,
      token: "",
    });
    const userInfo = ref({
      phone: "",
      nickname:"",
      name: "",
      avatar_path: "",
      gender: "",
      birthday: "",
      occupation: "",
      email: "",
      wechat: "",
      qq: "",
    });
    
    // 认证状态
    const verificationStatus = ref({
      is_verified: false,
      verification_type: null, // personal, company
      verification_status: "none", // approved, pending, rejected, none, unknown
      company_name: "",
      company_code: "",
      company_address: "",
      business_scope: "",
      business_term: "",
      admin_name: "",
      admin_id_number: "",
      admin_phone: "",
      business_license_url: "",
      admin_id_front_url: "",
      admin_id_back_url: "",
      name: "",
      id_number: "",
      id_front_url: "",
      id_back_url: "",
      nickname: "",
      reject_reason: "",
      created_time: "",
    });
    
    const token = computed((_) => requestLoginBody.value?.token);
    const company_name = computed(
      (_) => requestLoginBody.value?.company_name || "-"
    ); // 公司名
    const phone = computed((_) => requestLoginBody.value?.phone || "-"); // 手机号
    const name = computed((_) => userInfo.value?.name || "-"); // 姓名
    const nickname = computed((_) => userInfo.value?.nickname || "-"); // 昵称
    const level = computed((_) => requestLoginBody.value?.level || 0); // 角色 0=管理员 1=客服
    
    // 是否已通过认证
    const isVerified = computed(() => verificationStatus.value?.is_verified === true);
    
    const reset = () => {
      userInfo.value = {};
      requestLoginBody.value = {};
      verificationStatus.value = {
        is_verified: false,
        verification_type: null,
        verification_status: "none",
        company_name: "",
        company_code: "",
        company_address: "",
        business_scope: "",
        business_term: "",
        admin_name: "",
        admin_id_number: "",
        admin_phone: "",
        business_license_url: "",
        admin_id_front_url: "",
        admin_id_back_url: "",
        name: "",
        id_number: "",
        id_front_url: "",
        id_back_url: "",
        nickname: "",
        reject_reason: "",
        created_time: "",
      };
    };
    
    const updateUserInfo = (data) => {
      userInfo.value = { ...userInfo.value, ...data };
    };
    
    const updateVerificationStatus = (data) => {
      verificationStatus.value = { ...verificationStatus.value, ...data };
    };
    
    return {
      requestLoginBody,
      userInfo,
      verificationStatus,
      token,
      company_name,
      reset,
      name,
      nickname, 
      phone,
      level,
      isVerified,
      updateUserInfo,
      updateVerificationStatus,
    };
  },
  {
    persist: true,
  }
);
