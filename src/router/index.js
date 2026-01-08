import { createRouter, createWebHistory } from "vue-router";
import NProgress from "nprogress";
import { useAppStore } from "@/stores/appStore";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/login",
      name: "Login",
      component: () => import("@/pages/login.vue"),
    },
    {
      path: "/register",
      name: "Register",
      component: () => import("@/pages/register.vue"),
    },
    // 认证相关路由
    {
      path: "/certification/select",
      name: "CertificationSelect",
      component: () => import("@/pages/certification/select.vue"),
    },
    {
      path: "/certification/personal",
      name: "PersonalCertification",
      component: () => import("@/pages/certification/personal.vue"),
    },
    {
      path: "/certification/company",
      name: "CompanyCertification",
      component: () => import("@/pages/certification/company.vue"),
    },
    {
      path: "/certification/pending",
      name: "CertificationPending",
      component: () => import("@/pages/certification/pending.vue"),
    },
    // 文档相关路由 - 统一使用Vue组件
    {
      path: "/privacyPolicy",
      name: "PrivacyPolicy",
      component: () => import("@/pages/doc/privacyPolicy.vue"),
    },
    {
      path: "/userAgreement",
      name: "UserAgreement",
      component: () => import("@/pages/doc/userAgreement.vue"),
    },
    // APP专用文档路由 - 通过接口获取内容
    {
      path: "/app/privacyPolicy",
      name: "AppPrivacyPolicy",
      component: () => import("@/pages/doc/appPrivacyPolicy.vue"),
    },
    {
      path: "/app/userAgreement",
      name: "AppUserAgreement",
      component: () => import("@/pages/doc/appUserAgreement.vue"),
    },
    // 主要应用路由
    {
      path: "/",
      name: "Layout",
      component: () => import("@/layout/index.vue"),
      redirect: "/home",
      beforeEnter: (to, from, next) => {
        const appStore = useAppStore();
        
        // 检查是否登录
        if (!appStore.token) {
          next({ path: "/login" });
          return;
        }
        
        // TODO: 未来启用注册功能后，恢复认证状态检查
        // const { verification_status } = appStore.verificationStatus;
        // if (verification_status === "pending") {
        //   next({ path: "/certification/pending" });
        //   return;
        // }
        // if (verification_status === "rejected") {
        //   next({ path: "/certification/select" });
        //   return;
        // }
        // if (verification_status === "none" || verification_status === "unknown" || !appStore.isVerified) {
        //   next({ path: "/certification/select" });
        //   return;
        // }
        
        // 已登录，允许访问
        next();
      },
      children: [
        {
          path: "/home",
          name: "Home",
          component: () => import("@/pages/index/index.vue"),
          meta: { roles: [0] }, // 只有管理员可以访问
        },
        {
          path: "/points",
          name: "Points",
          component: () => import("@/pages/points/index.vue"),
          meta: { roles: [0] }, // 只有管理员可以访问
        },
        {
          path: "/feedback",
          name: "Feedback",
          component: () => import("@/pages/feedback/index.vue"),
          meta: { roles: [0] }, // 只有管理员可以访问
        },
        {
          path: "/user",
          name: "User",
          component: () => import("@/pages/user/index.vue"),
          redirect: "/user/info",
          meta: { roles: [0, 1] }, // 所有角色都可以访问
          children: [
            {
              path: "info",
              name: "UserInfo",
              component: () => import("@/pages/user/pages/info.vue"),
              meta: { roles: [0, 1] }, // 所有角色都可以访问
            },
            {
              path: "subAccount",
              name: "SubAccount",
              component: () => import("@/pages/user/pages/subAccount.vue"),
              meta: { roles: [0] }, // 只有管理员可以访问
            },
            {
              path: "security",
              name: "Security",
              component: () => import("@/pages/user/pages/security.vue"),
              meta: { roles: [0, 1] }, // 所有角色都可以访问
            },
            {
              path: "contactManagement",
              name: "ContactManagement",
              component: () => import("@/pages/user/pages/contactManagement.vue"),
              meta: { roles: [0] }, // 只有管理员可以访问
            },
          ],
        },
        {
          path: "/position",
          name: "Position",
          component: () => import("@/pages/position/index.vue"),
          meta: { roles: [0] }, // 只有管理员可以访问
        },
        {
          path: "/position/detail",
          name: "PositionDetail",
          component: () => import("@/pages/position/detail.vue"),
          meta: { roles: [0] }, // 只有管理员可以访问
        },
        {
          path: "/resume",
          name: "Resume",
          component: () => import("@/pages/resume/index.vue"),
          meta: { roles: [0] }, // 只有管理员可以访问
        },
        {
          path: "/im",
          name: "IM",
          component: () => import("@/pages/im/index.vue"),
          meta: { roles: [0, 1] }, // 所有角色都可以访问
        },
      ],
      meta: {
        requiresAuth: true,
      },
    },
    // 404 路由应该在最后
    {
      path: "/:pathMatch(.*)*",
      name: "NotFound",
      component: () => import("@/pages/404.vue"),
    },
  ],
});

// 全局前置守卫
router.beforeEach((to, from, next) => {
  NProgress.start();

  const appStore = useAppStore();
  const userRole = appStore.level;

  // 允许访问的白名单路径（不需要认证状态检查）
  const whiteList = [
    '/login',
    '/certification/select',
    '/certification/personal',
    '/certification/company',
    '/certification/pending',
    '/privacyPolicy',
    '/userAgreement',
    '/app/privacyPolicy',
    '/app/userAgreement'
  ];

  // 如果是白名单路径，直接放行
  if (whiteList.includes(to.path)) {
    next();
    return;
  }

  // TODO: 未来启用注册功能后，恢复认证状态检查
  // if (appStore.token && to.meta.requiresAuth) {
  //   const { verification_status } = appStore.verificationStatus;
  //   if (verification_status === "pending" && to.path !== "/certification/pending") {
  //     next({ path: "/certification/pending" });
  //     return;
  //   }
  //   if (verification_status === "rejected" && !to.path.startsWith("/certification")) {
  //     next({ path: "/certification/select" });
  //     return;
  //   }
  //   if ((verification_status === "none" || verification_status === "unknown" || !appStore.isVerified) && !to.path.startsWith("/certification")) {
  //     next({ path: "/certification/select" });
  //     return;
  //   }
  // }

  // 检查路由是否需要权限
  if (to.meta.roles) {
    // 检查用户角色是否有权限访问
    if (!to.meta.roles.includes(userRole)) {
      // 无权限访问，重定向到沟通中心
      next({ path: "/im" });
      return;
    }
  }

  next();
});

// 全局后置钩子
router.afterEach(() => {
  NProgress.done();
});

export default router;
