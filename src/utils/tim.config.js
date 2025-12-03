// 腾讯云IM配置
export const timConfig = {
  // SDKAppID
  SDKAppID: 1600076991,

  // 日志级别
  logLevel: 0, // 0: 普通级别，1: 详细级别，2: 调试级别

  // 是否开启控制台日志
  consoleLog: process.env.NODE_ENV === "development",

  // 是否开启本地存储
  useLocalStorage: true,

  // 是否开启消息已读回执
  enableReadReceipt: true,

  // 是否开启消息撤回
  enableMessageRevoke: true,

  // 是否开启消息编辑
  enableMessageEdit: true,

  // 是否开启消息转发
  enableMessageForward: true,

  // 是否开启消息引用
  enableMessageQuote: true,

  // 是否开启消息搜索
  enableMessageSearch: true,

  // 是否开启消息翻译
  enableMessageTranslation: true,

  // 是否开启消息提醒
  enableMessageNotification: true,

  // 是否开启消息草稿
  enableMessageDraft: true,

  // 是否开启消息历史记录
  enableMessageHistory: true,

  // 是否开启消息撤回时间限制（单位：秒）
  messageRevokeTimeLimit: 120,

  // 是否开启消息编辑时间限制（单位：秒）
  messageEditTimeLimit: 120,

  // 是否开启消息转发时间限制（单位：秒）
  messageForwardTimeLimit: 120,

  // 是否开启消息引用时间限制（单位：秒）
  messageQuoteTimeLimit: 120,

  // 是否开启消息搜索时间限制（单位：秒）
  messageSearchTimeLimit: 120,

  // 是否开启消息翻译时间限制（单位：秒）
  messageTranslationTimeLimit: 120,

  // 是否开启消息提醒时间限制（单位：秒）
  messageNotificationTimeLimit: 120,

  // 是否开启消息草稿时间限制（单位：秒）
  messageDraftTimeLimit: 120,

  // 是否开启消息历史记录时间限制（单位：秒）
  messageHistoryTimeLimit: 120,
};

// 验证配置
export const validateTimConfig = () => {
  if (!timConfig.SDKAppID) {
    console.error("腾讯云IM SDKAppID 未配置");
    return false;
  }

  if (isNaN(timConfig.SDKAppID)) {
    console.error("腾讯云IM SDKAppID 格式错误");
    return false;
  }

  return true;
};

// 获取配置
export const getTimConfig = () => {
  if (!validateTimConfig()) {
    throw new Error("腾讯云IM配置验证失败");
  }

  return timConfig;
};
