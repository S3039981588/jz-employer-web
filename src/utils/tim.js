// tim.ts
import TIM from "@tencentcloud/chat";
import TIMUploadPlugin from "tim-upload-plugin";
import { timConfig } from "./tim.config";

let tim = null;
let isReady = false;
let readyCallbacks = [];
let initPromise = null;
const _listeners = {};

// 存储登录状态
let loginState = {
  userID: "",
  userSig: "",
  isLogin: false,
};

// 存储会话列表
let conversationList = [];

// SDK_READY后是否已获取会话列表
let hasFetchedConversationList = false;

/**
 * 创建并返回 TIM 实例（单例）
 */
function getTIM() {
  if (!tim) {
    console.log("getTIM: 创建 TIM 实例");
    tim = TIM.create({
      SDKAppID: timConfig.SDKAppID,
    });
    tim.setLogLevel(0);
    tim.registerPlugin({ "tim-upload-plugin": TIMUploadPlugin });

    // 全局事件注册（只注册一次）
    tim.on(TIM.EVENT.SDK_READY, async () => {
      console.log("SDK_READY事件触发");
      try {
        isReady = true;
        console.log("设置 isReady = true");

        // 执行回调
        console.log("执行 readyCallbacks, 数量:", readyCallbacks.length);
        readyCallbacks.forEach((cb) => {
          try {
            cb();
          } catch (err) {
            console.error("执行 ready 回调出错:", err);
          }
        });
        readyCallbacks = [];

        // 触发监听器
        if (_listeners["SDK_READY"]) {
          console.log("触发 SDK_READY 监听器");
          _listeners["SDK_READY"].forEach((fn) => {
            try {
              fn();
            } catch (err) {
              console.error("执行 SDK_READY 监听器出错:", err);
            }
          });
        }

        // SDK_READY后只获取一次会话列表
        if (!hasFetchedConversationList) {
          console.log("首次获取会话列表");
          await getConversationList();
          hasFetchedConversationList = true;
          console.log("首次会话列表获取完成");
        }
      } catch (error) {
        console.error("SDK_READY 事件处理出错:", error);
      }
    });

    tim.on(TIM.EVENT.MESSAGE_RECEIVED, (...args) => {
      console.log("SDK推送消息事件", args);
      if (_listeners["MESSAGE_RECEIVED"]) {
        _listeners["MESSAGE_RECEIVED"].forEach((fn) => fn(...args));
      }
    });

    tim.on(TIM.EVENT.CONVERSATION_LIST_UPDATED, (...args) => {
      console.log("会话列表更新事件", args);
      const [event] = args;
      if (event.data) {
        conversationList = event.data;
        console.log("更新会话列表:", conversationList);
      }
      if (_listeners["CONVERSATION_LIST_UPDATED"]) {
        _listeners["CONVERSATION_LIST_UPDATED"].forEach((fn) => fn(...args));
      }
    });

    // 注册其他必要的事件
    tim.on(TIM.EVENT.SDK_NOT_READY, () => {
      console.log("SDK_NOT_READY事件触发");
      isReady = false;
    });

    tim.on(TIM.EVENT.KICKED_OUT, () => {
      console.log("被踢下线");
      isReady = false;
      loginState = {
        userID: "",
        userSig: "",
        isLogin: false,
      };
      conversationList = [];
      destroyInstance();
    });

    tim.on(TIM.EVENT.NET_STATE_CHANGE, (event) => {
      console.log("网络状态变化", event);
    });
  } else {
    console.log("getTIM: 已有 TIM 实例", tim);
  }
  return tim;
}

/**
 * 获取会话列表（仅SDK_READY后可用）
 */
async function getConversationList() {
  if (!isReady) {
    console.warn("SDK未就绪，不能获取会话列表");
    return [];
  }
  try {
    const tim = getTIM();
    const res = await tim.getConversationList();
    console.log("获取会话列表成功:", res);
    if (res.data) {
      conversationList = res.data.conversationList || res.data || [];
      console.log("更新会话列表:", conversationList);
    }
    return res;
  } catch (error) {
    console.error("获取会话列表失败:", error);
    throw error;
  }
}

/**
 * 销毁 TIM 实例
 */
function destroyInstance() {
  if (tim) {
    console.log("销毁 TIM 实例");
    tim.destroy();
    tim = null;
    isReady = false;
    readyCallbacks = [];
    initPromise = null;
    conversationList = [];
  }
}

// 等待 TIM 初始化和 SDK_READY
function waitForReady() {
  console.log("waitForReady: 调用");
  getTIM();
  if (isReady) {
    console.log("waitForReady: 已ready，直接resolve");
    return Promise.resolve();
  }
  if (!initPromise) {
    console.log("waitForReady: 未ready，挂起Promise");
    initPromise = new Promise((resolve) => {
      readyCallbacks.push(resolve);
    });
  }
  return initPromise;
}

const TIMService = {
  /**
   * 登录 IM
   */
  async loginIM(userID, userSig) {
    console.log("loginIM方法被调用", userID, userSig);
    const tim = getTIM();
    if (!userID || !userSig) {
      return Promise.reject("userID 或 userSig 缺失");
    }
    let timeoutId = setTimeout(() => {
      if (!isReady) {
        console.error(
          "TIM SDK 登录超时，可能 userID/userSig/SDKAppID 错误或网络异常",
          {
            userID,
            userSig,
            SDKAppID: timConfig.SDKAppID,
          },
        );
      }
    }, 10000);
    try {
      const res = await tim.login({ userID, userSig });
      clearTimeout(timeoutId);
      console.log("tim.login成功", res);
      // 保存登录状态
      loginState = {
        userID,
        userSig,
        isLogin: true,
      };
      // 登录成功后不立即获取会话列表，等SDK_READY事件
      hasFetchedConversationList = false;
      return res;
    } catch (err) {
      clearTimeout(timeoutId);
      console.error("tim.login失败", err);
      throw err;
    }
  },

  /**
   * 登出 IM
   */
  async logoutIM() {
    const status = this.getInstanceStatus();
    console.log(status, "退出登录检测状态");
    if (!status.isReady || !status.loginState.isLogin) {
      console.warn("SDK未就绪或未登录，无需登出");
      return;
    }
    const tim = getTIM();
    try {
      const res = await tim.logout();
      // 登出后销毁实例并清除登录状态
      loginState = {
        userID: "",
        userSig: "",
        isLogin: false,
      };
      conversationList = [];
      destroyInstance();
      return res;
    } catch (error) {
      console.error("登出失败", error);
      throw error;
    }
  },

  /**
   * 创建文本消息
   */
  async createTextMessage(conversationID, text) {
    await waitForReady();
    const tim = getTIM();
    const message = tim.createTextMessage({
      to: conversationID,
      conversationType: TIM.TYPES.CONV_C2C,
      needReadReceipt: true,
      payload: { text },
    });
    return message;
  },

  /**
   * 创建图片消息
   */
  async createImageMessage(conversationID, file) {
    await waitForReady();
    const tim = getTIM();
    const message = tim.createImageMessage({
      to: conversationID,
      conversationType: TIM.TYPES.CONV_C2C,
      payload: { file },
      needReadReceipt: true,
    });
    return message;
  },

  /**
   * 创建视频消息
   */
  async createVideoMessage(conversationID, file) {
    await waitForReady();
    const tim = getTIM();
    const message = tim.createVideoMessage({
      to: conversationID,
      conversationType: TIM.TYPES.CONV_C2C,
      payload: { file },
      needReadReceipt: true,
    });
    return message;
  },

  /**
   * 发送消息
   */
  async sendMessage(message) {
    await waitForReady();
    const tim = getTIM();
    if (!message) {
      return Promise.reject("message 缺失");
    }
    // 离线推送内容
    let pushDescription = "";
    if (message.type === TIM.TYPES.MSG_TEXT) {
      pushDescription = message.payload.text || "";
    } else if (message.type === TIM.TYPES.MSG_IMAGE) {
      pushDescription = "[图片]";
    } else if (message.type === TIM.TYPES.MSG_VIDEO) {
      pushDescription = "[视频]";
    } else {
      pushDescription = "[新消息]";
    }
    return tim.sendMessage(message, {
      offlinePushInfo: {
        title: "您有一条新消息",
        description: pushDescription,
        extension: JSON.stringify({
          jumpType: "im_msg",
          entity: {
            chatType: "C2C",
            sender: loginState.userID,
          },
        }),
        androidInfo: {
          OPPOChannelID: "push_oplus_category_service",
          VIVOCategory: "IM",
          HuaWeiCategory: "IM",
          HonorImportance: "NORMAL",
          OPPOCategory: "IM",
        },
      },
    });
  },

  /**
   * 获取 TIM SDK 会话列表
   */
  async getSDKConversationList() {
    await waitForReady();
    const tim = getTIM();
    const res = await tim.getConversationList();
    return res;
  },

  /**
   * 异步清除指定会话的未读消息计数
   */
  async clearConversationUnreadCount(conversationID) {
    try {
      await waitForReady();
      const tim = getTIM();
      console.log("TIM: 开始执行清除会话未读计数");
      console.log(conversationID, "conversationID");

      const result = await tim.setMessageRead({ conversationID });
      console.log("TIM: 清除会话未读计数执行成功:", result);
      return result;
    } catch (error) {
      console.error("TIM: 清除会话未读计数失败", error);
      return {
        code: error.code || -1,
        data: null,
        message: error.message || "清除会话未读计数失败",
      };
    }
  },
  /**
   * 获取消息已读回执列表
   */
  async getMessageReadReceiptList(messageList) {
    await waitForReady();
    const tim = getTIM();
    const res = await tim.getMessageReadReceiptList(messageList);
    console.log("获取消息已读回执列表成功:", res);
    return res;
  },

  /**
   * 发送消息已读回执
   */
  async sendMessageReadReceipt(messageObjects) {
    try {
      await waitForReady();
      const tim = getTIM();

      // 添加安全检查
      if (
        !messageObjects ||
        !Array.isArray(messageObjects) ||
        messageObjects.length === 0
      ) {
        console.warn("TIM: 无效的消息对象列表，无法发送已读回执");
        return { code: -1, data: null, message: "无效的消息对象列表" };
      }

      return tim.sendMessageReadReceipt(messageObjects);
    } catch (error) {
      console.error("TIM: 发送消息已读回执失败", error);
      return {
        code: error.code || -1,
        data: null,
        message: error.message || "发送已读回执失败",
      };
    }
  },
  /**
   * 置顶消息
   */
  async pinConversation(conversationID, isPinned) {
    await waitForReady();
    const tim = getTIM();
    return tim.pinConversation({ conversationID, isPinned });
  },
  /**
   * 获取用户资料
   */
  async getUserProfile(userIDList) {
    try {
      await waitForReady();
      const tim = getTIM();

      // 添加安全检查
      if (
        !userIDList ||
        !Array.isArray(userIDList) ||
        userIDList.length === 0
      ) {
        console.warn("TIM: 无效的用户ID列表");
        return { code: -1, data: null, message: "无效的用户ID列表" };
      }

      return tim.getUserProfile({
        userIDList,
        tagList: [
          "Tag_Profile_IM_Nick",
          "Tag_Profile_IM_Gender",
          "Tag_Profile_IM_Birthday",
        ],
      });
    } catch (error) {
      console.error("TIM: 获取用户资料失败", error);
      return {
        code: error.code || -1,
        data: null,
        message: error.message || "获取用户资料失败",
      };
    }
  },
  /**
   * 获取消息列表
   */
  async getMessages(conversationID, nextReqMessageID) {
    await waitForReady();
    const tim = getTIM();
    if (!conversationID) {
      return Promise.reject("conversationID 不能为空");
    }
    return tim.getMessageList({
      conversationID,
      nextReqMessageID,
    });
  },

  // 事件监听注册
  on(event, handler) {
    if (!_listeners[event]) _listeners[event] = [];
    _listeners[event].push(handler);
    if (event === "SDK_READY" && isReady) {
      handler();
    }
  },

  off(event, handler) {
    if (_listeners[event]) {
      _listeners[event] = _listeners[event].filter((fn) => fn !== handler);
    }
  },

  /**
   * 获取当前会话列表
   */
  getConversationList() {
    if (!isReady) {
      console.warn("SDK未就绪，不能获取会话列表");
      return [];
    }
    return conversationList;
  },

  // 获取当前实例状态
  getInstanceStatus() {
    return {
      isReady,
      tim: tim ? true : false,
      loginState,
      conversationList,
    };
  },

  waitForReady,
};

export default TIMService;
