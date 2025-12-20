import { initUserInfo } from "@/api/login";
import { getLoginSig } from "@/api/im";
import router from "@/router";
import { useAppStore } from "@/stores/appStore";
import { useIMStore } from "@/stores/im";
import { createAlova } from "alova";
import { createServerTokenAuthentication } from "alova/client";
import adapterFetch from "alova/fetch";
import VueHook from "alova/vue";
import { ElMessage } from "element-plus";

const { onAuthRequired, onResponseRefreshToken } =
  createServerTokenAuthentication({
    async login(response) {
      const data = await response.clone().json();
      const appStore = useAppStore();
      if (data.code === 200 && data.data) {
        // 映射API返回的字段到appStore需要的格式
        appStore.requestLoginBody = {
          token: data.data.token,
          phone: data.data.mobile || data.data.phone || "",
          level: data.data.level || 0,
          company_name: data.data.pname || data.data.company_name || null,
          company_code: data.data.pid || data.data.company_code || null,
          expires: data.data.expires || "",
          initial_fund_issued: data.data.initial_fund_issued || null,
          random_password: data.data.random_password || "",
        };

        // 同时更新userInfo
        appStore.updateUserInfo({
          phone: data.data.mobile || data.data.phone || "",
          name: data.data.username || data.data.name || "",
          avatar_path: data.data.avatar || "",
        });

        initUserInfo();
        getLoginSig();
      }
    },
    refreshTokenOnSuccess: {
      // 响应时触发，可获取到response和method，并返回boolean表示token是否过期
      // 当服务端返回401时，表示token过期
      isExpired: (response) => {
        // 检查HTTP状态码或响应体中的code
        const isBusinessUnauthorized = response.code === 401;

        return isBusinessUnauthorized;
      },

      // 当token过期时触发，在此函数中触发刷新token
      handler: async (response) => {
        const appStore = useAppStore();
        const imStore = useIMStore();

        try {
          await imStore.logout(); // 先退出IM
        } catch (error) {}

        appStore.reset(); // 清除用户信息

        // 使用后端返回的错误信息
        const errorMsg = response.msg || response.message;
        ElMessage.error(errorMsg);

        // 跳转到登录页
        setTimeout(() => {
          router.push("/login");
        }, 1500);

        throw new Error(errorMsg);
      },
    },
  });

export const request = createAlova({
  requestAdapter: adapterFetch(),
  statesHook: VueHook,
  cacheFor: null,
  baseURL: import.meta.env.VITE_REQUEST_URL,
  beforeRequest: onAuthRequired((method) => {
    const appStore = useAppStore();

    // 检查请求体是否为 FormData
    const isFormData = method.data instanceof FormData;

    // 如果不是 FormData，设置 Content-Type 为 application/json
    // 如果是 FormData，让浏览器自动设置 Content-Type（包含 boundary）
    if (!isFormData) {
      method.config.headers = {
        "Content-Type": "application/json",
        ...method.config.headers,
      };
    } else {
      // FormData 情况下，确保 headers 对象存在但不设置 Content-Type
      method.config.headers = method.config.headers || {};
    }

    if (!method.config.headers["J-Access-Token"]) {
      method.config.headers["J-Access-Token"] = appStore.token;
    }
    // ...原请求前拦截器
  }),
  responded: onResponseRefreshToken(async (response) => {
    // 先检查HTTP状态码
    if (response.code === 401) {
      // 直接处理401，不依赖isExpired
      const appStore = useAppStore();
      const imStore = useIMStore();

      try {
        await imStore.logout();
      } catch (error) {}

      appStore.reset();

      const errorMsg = response.msg || response.message;
      ElMessage.error(errorMsg);

      setTimeout(() => {
        router.push("/login");
      }, 1500);

      throw new Error(errorMsg);
    }

    // 检查是否为blob响应
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      // JSON响应处理
      const data = await response.json();

      // 检查业务状态码是否为401
      if (data?.code === 401) {
        // 直接处理401，不依赖isExpired
        const appStore = useAppStore();
        const imStore = useIMStore();

        try {
          await imStore.logout();
        } catch (error) {}

        appStore.reset();

        const errorMsg = data.msg || data.message;
        ElMessage.error(errorMsg);

        setTimeout(() => {
          router.push("/login");
        }, 1500);

        throw new Error(errorMsg);
      }

      if (data?.code != 200) {
        ElMessage.error(data.msg || "请求失败");
      }

      if (!data && response.code !== 200) {
        throw new Error(response.msg || "请求失败");
      }

      return data;
    } else {
      // Blob响应或其他类型响应，直接返回
      return response;
    }
  }),
});
