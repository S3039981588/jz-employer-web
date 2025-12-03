// 平台配置信息
const platformConfigs = {
  // 优直聘兼职配置
  yzp: {
    platformName: "优直聘兼职",
    companyName: "南京优聘之家网络科技有限公司",
    appName: "优直聘兼职",
    customerService: "400-1010-157", // 可根据实际情况修改
    court: "南京互联网法院",
    privacyUpdateDate: "2025年05月30日",
    privacyEffectiveDate: "2025年05月30日",
    agreementUpdateDate: "2025年5月9日",
    agreementEffectiveDate: "2025年5月9日",
  },

  // 学姐兼职配置 (显式配置)
  xj: {
    platformName: "学姐兼职",
    companyName: "淮安君仁人力资源有限公司",
    appName: "学姐兼职",
    customerService: "400-1010-157",
    court: "南京互联网法院",
    privacyUpdateDate: "2025年05月30日",
    privacyEffectiveDate: "2025年05月30日",
    agreementUpdateDate: "2025年5月9日",
    agreementEffectiveDate: "2025年5月9日",
  },
  // 自由兼职配置
  ziyou: {
    platformName: "自由兼职",
    companyName: "淮安君仁人力资源有限公司",
    appName: "自由兼职",
    customerService: "400-1010-157",
    court: "南京互联网法院",
    privacyUpdateDate: "2025年07月10日",
    privacyEffectiveDate: "2025年07月10日",
    agreementUpdateDate: "2025年07月10日",
    agreementEffectiveDate: "2025年07月10日",
  },
  //  青时聘配置
  qsp: {
    platformName: "青时聘兼职",
    companyName: "淮安睿聘人力资源有限公司",
    appName: "青时聘兼职",
    customerService: "400-1010-157",
    court: "南京互联网法院",
    privacyUpdateDate: "2025年07月18日",
    privacyEffectiveDate: "2025年07月18日",
    agreementUpdateDate: "2025年07月18日",
    agreementEffectiveDate: "2025年07月18日",
  },
  //  派单猫配置
  pdm: {
    platformName: "派单猫兼职",
    companyName: "淮安市尚策人力资源有限公司",
    appName: "派单猫兼职",
    customerService: "400-1010-157",
    court: "南京互联网法院",
    privacyUpdateDate: "2025年11月06日",
    privacyEffectiveDate: "2025年11月06日",
    agreementUpdateDate: "2025年11月06日",
    agreementEffectiveDate: "2025年11月06日",
  },
  // 兼团团
  jtt: {
    platformName: "兼团团兼职",
    companyName: "淮安市尚策人力资源有限公司",
    appName: "兼团团兼职",
    customerService: "400-1010-157",
    court: "南京互联网法院",
    privacyUpdateDate: "2025年11月25日",
    privacyEffectiveDate: "2025年11月25日",
    agreementUpdateDate: "2025年11月25日",
    agreementEffectiveDate: "2025年11月25日",
  },
  // 可以继续添加其他平台配置
  // example: {
  //   platformName: '示例平台',
  //   companyName: '示例公司',
  //   appName: '示例APP',
  //   customerService: '400-000-0000',
  //   court: '北京互联网法院',
  //   privacyUpdateDate: '2025年01月01日',
  //   privacyEffectiveDate: '2025年01月01日',
  //   agreementUpdateDate: '2025年1月1日',
  //   agreementEffectiveDate: '2025年1月1日'
  // }
};

/**
 * 根据路由参数获取平台配置
 * @param {string} routeParam - 路由参数 (如: 'yzp', 'xj')
 * @returns {object} 平台配置对象
 */
export function getPlatformConfig(routeParam) {
  // 如果没有传入参数或参数不存在于配置中，返回默认配置
  if (!routeParam || !platformConfigs[routeParam]) {
    return platformConfigs.default;
  }

  return platformConfigs[routeParam];
}

/**
 * 根据当前路由获取平台配置
 * @param {object} route - Vue路由对象
 * @returns {object} 平台配置对象
 */
export function getPlatformConfigFromRoute(route) {
  const routeParam = route.query.name || route.params.name;
  return getPlatformConfig(routeParam);
}

/**
 * 获取所有可用的平台配置键
 * @returns {array} 平台配置键数组
 */
export function getAvailablePlatforms() {
  return Object.keys(platformConfigs).filter((key) => key !== "default");
}

/**
 * 检查平台配置是否存在
 * @param {string} routeParam - 路由参数
 * @returns {boolean} 是否存在该配置
 */
export function isPlatformConfigExists(routeParam) {
  return routeParam && platformConfigs.hasOwnProperty(routeParam);
}

// 导出配置对象供直接使用
export { platformConfigs };

// 默认导出获取配置的方法
export default getPlatformConfig;
