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
        const isHttpUnauthorized = response.status === 401;
        const isBusinessUnauthorized = response.code === 401;
        
        console.log('检查401状态:', { 
          status: response.status, 
          code: response.code,
          isHttpUnauthorized,
          isBusinessUnauthorized
        });
        
        return isHttpUnauthorized || isBusinessUnauthorized;
      },

      // 当token过期时触发，在此函数中触发刷新token
      handler: async () => {
        console.log('401处理器被触发');
        const appStore = useAppStore();
        const imStore = useIMStore();

        try {
          await imStore.logout(); // 先退出IM
        } catch (error) {
          console.error("IM登出失败:", error);
        }

        appStore.reset(); // 清除用户信息
        ElMessage.error("登录已过期，请重新登录");

        // 跳转到登录页
        setTimeout(() => {
          console.log('准备跳转到登录页');
          router.push("/login");
        }, 1500);

        throw new Error("登录已过期，请重新登录");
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
    console.log('响应拦截器:', { status: response.status, url: response.url });
    
    // 先检查HTTP状态码
    if (response.status === 401) {
      console.log('检测到HTTP 401状态码，直接处理登出');
      
      // 直接处理401，不依赖isExpired
      const appStore = useAppStore();
      const imStore = useIMStore();
      
      try {
        await imStore.logout();
      } catch (error) {
        console.error("IM登出失败:", error);
      }
      
      appStore.reset();
      ElMessage.error("登录已过期，请重新登录");
      
      setTimeout(() => {
        router.push("/login");
      }, 1500);
      
      throw new Error("登录已过期");
    }

    // 检查是否为blob响应
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      // JSON响应处理
      const data = await response.json();
      
      console.log('JSON响应数据:', { code: data?.code, msg: data?.msg });

      // 检查业务状态码是否为401
      if (data?.code === 401) {
        console.log('检测到业务状态码401，直接处理登出');
        
        // 直接处理401，不依赖isExpired
        const appStore = useAppStore();
        const imStore = useIMStore();
        
        try {
          await imStore.logout();
        } catch (error) {
          console.error("IM登出失败:", error);
        }
        
        appStore.reset();
        ElMessage.error("登录已过期，请重新登录");
        
        setTimeout(() => {
          router.push("/login");
        }, 1500);
        
        throw new Error("登录已过期");
      }

      if (data?.code != 200) {
        ElMessage.error(data.msg || "请求失败");
      }

      if (!data && response.status !== 200) {
        throw new Error(response.statusText);
      }

      return data;
    } else {
      // Blob响应或其他类型响应，直接返回
      return response;
    }
  }),
});
