// im.ts
import { defineStore } from "pinia";
import { ref, computed } from "vue";
import TencentCloudChat from "@tencentcloud/chat";
import TIMService from "@/utils/tim";

export const useIMStore = defineStore(
  "im",
  () => {
    // 状态
    const isSDKReady = ref(false);
    const isLogin = ref(false);
    const currentConversation = ref("");
    const conversationList = ref([]);
    const messageList = ref({});
    const userInfo = ref(null);
    const loading = ref(false);
    const userSig = ref("");
    const userID = ref("");
    const newMessageList = ref([]);
    // 客户备注映射 { customerImAccount: remark }
    const customerRemarks = ref({});

    // 计算属性
    const currentMessages = computed(
      () => messageList.value[currentConversation.value] || [],
    );

    // 计算总未读数
    const totalUnreadCount = computed(() => {
      if (!Array.isArray(conversationList.value)) return 0;

      const total = conversationList.value.reduce((sum, conversation) => {
        return sum + (conversation.unreadCount || 0);
      }, 0);

      return total > 99 ? 99 : total;
    });

    // 事件监听注册与注销
    let eventRegistered = false;
    function registerEvents() {
      if (eventRegistered) return;
      TIMService.on("SDK_READY", handleSDKReady);
      TIMService.on("MESSAGE_RECEIVED", handleMessageReceived);
      TIMService.on("CONVERSATION_LIST_UPDATED", handleConversationListUpdate);
      console.log("注册事件");
      eventRegistered = true;
    }
    function unregisterEvents() {
      TIMService.off("SDK_READY", handleSDKReady);
      TIMService.off("MESSAGE_RECEIVED", handleMessageReceived);
      TIMService.off("CONVERSATION_LIST_UPDATED", handleConversationListUpdate);
      eventRegistered = false;
    }

    // 登录状态锁，防止重复登录
    let isLogging = false;

    // 登录
    async function login(userIDSource, userSigSource) {
      // 防止重复登录
      if (isLogging) {
        console.log("IM正在登录中，跳过重复登录请求");
        return;
      }

      // 如果已经登录了相同的用户，跳过
      if (isLogin.value && userID.value === userIDSource) {
        console.log("IM已登录相同用户，跳过登录", userIDSource);
        return;
      }

      try {
        isLogging = true;
        // 先重置所有状态
        console.log("进入im初始化，参数:", { userIDSource, userSigSource });
        reset();
        console.log("重置状态完成");
        await logout(); // 确保先登出
        console.log("登出完成");
        loading.value = true;

        // 检查参数
        if (!userIDSource || !userSigSource) {
          throw new Error("登录参数无效");
        }

        console.log("开始登录IM");
        await TIMService.loginIM(userIDSource, userSigSource);
        console.log("IM登录成功");

        isLogin.value = true;
        userInfo.value = { userID: userIDSource, userSig: userSigSource };
        // 保存用户ID和userSig
        console.log("更新用户信息");
        userID.value = userIDSource;
        userSig.value = userSigSource;

        // 注册事件监听
        console.log("注册事件监听");
        registerEvents();

        // 等待SDK就绪
        console.log("等待SDK就绪");
        if (!isSDKReady.value) {
          await new Promise((resolve) => {
            const checkReady = () => {
              if (isSDKReady.value) {
                resolve();
              } else {
                setTimeout(checkReady, 100);
              }
            };
            checkReady();
          });
        }
        console.log("SDK已就绪");

        // 不再在这里直接获取会话列表，而是等待 CONVERSATION_LIST_UPDATED 事件
        console.log("等待会话列表更新事件...");
      } catch (error) {
        console.error("登录失败:", error);
        throw error;
      } finally {
        loading.value = false;
        isLogging = false;
      }
    }

    // 登出
    async function logout() {
      try {
        loading.value = true;
        // 先注销事件监听
        unregisterEvents();
        // 执行登出操作
        await TIMService.logoutIM();
        // 最后重置所有状态
        reset();
      } catch (error) {
        console.error("登出失败:", error);
        throw error;
      } finally {
        loading.value = false;
      }
    }

    // SDK 就绪
    function handleSDKReady() {
      console.log("handleSDKReady被调用");
      isSDKReady.value = true;
    }
    async function handleMessageReceived(event) {
      console.log("handleMessageReceived被调用", event);
      newMessageList.value = Array.isArray(event.data) ? [...event.data] : [];
      console.log("newMessageList", newMessageList.value);
    }

    // 会话列表更新
    async function handleConversationListUpdate(event) {
      try {
        console.log("会话列表更新事件触发", event);
        // 获取并合并会话列表
        await getMergedConversationList();
      } catch (error) {
        console.error("处理会话列表更新事件失败:", error);
      }
    }

    // 发送文本消息
    async function sendTextMessage(receiver, text) {
      try {
        console.log(receiver, text, "receiver, text");

        const message = await TIMService.createTextMessage(receiver, text);

        const result = await TIMService.sendMessage(message);

        console.log("发送消息结果:", result);
        return result;
      } catch (error) {
        console.error("发送消息失败:", error);
        return false;
      }
    }

    // 发送图片消息
    async function sendImageMessage(receiver, file) {
      try {
        const message = await TIMService.createImageMessage(receiver, file);

        const result = await TIMService.sendMessage(message);

        console.log("发送图片消息结果:", result);
        return result;
      } catch (error) {
        console.error("发送图片消息失败:", error);
        return false;
      }
    }

    // 发送视频消息
    async function sendVideoMessage(receiver, file) {
      try {
        const message = await TIMService.createVideoMessage(receiver, file);

        const result = await TIMService.sendMessage(message);

        console.log("发送视频消息结果:", result);
        return result;
      } catch (error) {
        console.error("发送视频消息失败:", error);
        return false;
      }
    }

    // 切换当前会话
    async function setCurrentConversation(id) {
      console.log("切换会话:", id);
      if (!id) {
        console.error("无效的会话ID");
        return;
      }

      // 确保会话ID格式正确
      const conversationID = id.startsWith("C2C") ? id : `C2C${id}`;

      if (currentConversation.value === conversationID) {
        console.log("会话未变化，无需切换");
        return;
      }

      console.log("设置新会话:", conversationID);
      currentConversation.value = conversationID;

      try {
        // 获取新会话的消息列表
        await getMessageList(conversationID);
        console.log("新会话消息加载完成");
      } catch (error) {
        console.error("加载新会话消息失败:", error);
        throw error;
      }
    }

    // 重置状态
    function reset() {
      isSDKReady.value = false;
      isLogin.value = false;
      currentConversation.value = "";
      conversationList.value = [];
      messageList.value = {};
      userInfo.value = null;
      loading.value = false;
      userSig.value = "";
      userID.value = "";
      newMessageList.value = [];
      customerRemarks.value = {};
      // 清理事件监听
      if (eventRegistered) {
        unregisterEvents();
      }
      // 清理本地存储的会话数据
      localStorage.removeItem("im-conversationList");
      localStorage.removeItem("im-messageList");
    }

    // 格式化消息内容为显示文本
    function formatMessageContent(message) {
      if (!message) return "暂无消息";

      // 根据消息类型返回不同的显示文本
      switch (message.type) {
        case TencentCloudChat.TYPES.MSG_TEXT:
          return message.payload?.text || "文本消息";
        case TencentCloudChat.TYPES.MSG_IMAGE:
          // 对于图片消息，返回图片信息对象而不是简单文本
          if (
            message.payload?.imageInfoArray &&
            message.payload.imageInfoArray.length > 0
          ) {
            // 查找合适的图片版本 (默认优先选择压缩图)
            const thumbnailImage = message.payload.imageInfoArray.find(
              (item) => item.type === 1,
            ); // 198p压缩图
            const mediumImage = message.payload.imageInfoArray.find(
              (item) => item.type === 2,
            ); // 720p压缩图
            const originalImage = message.payload.imageInfoArray.find(
              (item) => item.type === 0,
            ); // 原图

            return {
              type: "image",
              uuid: message.payload.uuid,
              imageFormat: message.payload.imageFormat,
              // 提供不同尺寸的图片URL
              smallImageUrl: thumbnailImage?.url || "",
              mediumImageUrl: mediumImage?.url || "",
              originalImageUrl: originalImage?.url || "",
              // 图片尺寸
              width: originalImage?.width || 0,
              height: originalImage?.height || 0,
              // 文本表示，用于不支持图片显示的场合
              text: "[图片]",
            };
          }
          return "[图片]";
        case TencentCloudChat.TYPES.MSG_AUDIO:
          return "[语音]";
        case TencentCloudChat.TYPES.MSG_VIDEO:
          return "[视频]";
        case TencentCloudChat.TYPES.MSG_FILE:
          return "[文件]";
        case TencentCloudChat.TYPES.MSG_CUSTOM:
          // 处理自定义消息
          if (message.payload?.data) {
            try {
              const customData =
                typeof message.payload.data === "string"
                  ? JSON.parse(message.payload.data)
                  : message.payload.data;

              // 联系方式卡片
              if (customData.businessID === "ContactCard") {
                return {
                  type: "contactCard",
                  name: customData.name || "联系人",
                  contact: customData.contact || "",
                  contactType: customData.type || "微信",
                  imageUrl: customData.imageUrl || "",
                  description: message.payload.description || "联系方式",
                  text: "[联系方式]",
                };
              }
            } catch (error) {
              console.error("解析自定义消息失败:", error);
            }
          }
          return "[自定义消息]";
        case TencentCloudChat.TYPES.MSG_LOCATION:
          return "[位置]";
        case TencentCloudChat.TYPES.MSG_FACE:
          return "[表情]";
        default:
          return "[未知消息类型]";
      }
    }

    async function getMessageReadReceiptList(messageList) {
      try {
        const result = await TIMService.getMessageReadReceiptList(messageList);
        return result;
      } catch (error) {
        console.error("获取消息已读回执列表失败:", error);
        return false;
      }
    }

    // 获取消息列表
    async function getMessageList(conversationID, nextReqMessageID) {
      try {
        loading.value = true;

        // 如果没有传入 conversationID，使用当前会话的 ID
        const targetConversationID =
          conversationID || currentConversation.value;

        if (!targetConversationID.startsWith("C2C")) {
          targetConversationID = `C2C${targetConversationID}`;
        }

        console.log(targetConversationID, "targetConversationID");

        if (!targetConversationID) {
          console.warn("未指定会话ID，无法获取消息列表");
          return {
            messages: [],
            nextReqMessageID: "",
            isCompleted: true,
          };
        }

        // 获取会话消息列表
        const imResponse = await TIMService.getMessages(
          targetConversationID,
          nextReqMessageID,
        );

        console.log("获取聊天记录成功:", imResponse.data);

        const messageList = imResponse.data.messageList; // 消息列表
        const nextReqID = imResponse.data.nextReqMessageID; // 用于续拉，分页续拉时需传入该字段
        const isCompleted = imResponse.data.isCompleted; // 表示是否已经拉完所有消息

        // 注意：这里不需要 async map，否则会返回 Promise 数组
        const formattedMessages = messageList.map((msg) => {
          // 获取当前登录用户ID，用于判断消息是否由自己发送
          const loginUserID =
            userID.value || (userInfo.value && userInfo.value.userID) || "";
          const isMe = msg.from === loginUserID;

          // 提取消息内容
          let content = "";
          let messageType = "text";
          let imageInfo = null;
          let contactCardInfo = null;

          if (msg.type === TencentCloudChat.TYPES.MSG_TEXT) {
            content = msg.payload?.text || "";
          } else if (msg.type === TencentCloudChat.TYPES.MSG_IMAGE) {
            // 处理图片消息
            const formattedContent = formatMessageContent(msg);
            if (
              typeof formattedContent === "object" &&
              formattedContent.type === "image"
            ) {
              messageType = "image";
              content = "[图片]"; // 兼容纯文本显示
              imageInfo = {
                smallImageUrl: formattedContent.smallImageUrl,
                mediumImageUrl: formattedContent.mediumImageUrl,
                originalImageUrl: formattedContent.originalImageUrl,
                width: formattedContent.width,
                height: formattedContent.height,
              };
            } else {
              content = formattedContent;
            }
          } else if (msg.type === TencentCloudChat.TYPES.MSG_VIDEO) {
            // 处理视频消息
            messageType = "video";
            content = "[视频]";
            if (msg.payload) {
              imageInfo = {
                videoUrl: msg.payload.videoUrl || "",
                snapshotUrl:
                  msg.payload.snapshotUrl || msg.payload.thumbUrl || "",
                videoSize: msg.payload.videoSize || 0,
                videoSecond: msg.payload.videoSecond || 0,
              };
            }
          } else if (msg.type === TencentCloudChat.TYPES.MSG_CUSTOM) {
            // 处理自定义消息
            const formattedContent = formatMessageContent(msg);
            if (
              typeof formattedContent === "object" &&
              formattedContent.type === "contactCard"
            ) {
              messageType = "contactCard";
              content = "[联系方式]"; // 兼容纯文本显示
              contactCardInfo = {
                name: formattedContent.name,
                contact: formattedContent.contact,
                contactType: formattedContent.contactType,
                imageUrl: formattedContent.imageUrl,
                description: formattedContent.description,
              };
            } else {
              content = formattedContent;
            }
          } else {
            content = formatMessageContent(msg);
          }

          // 格式化时间
          const timestamp = msg.time;
          const date = new Date(timestamp * 1000);
          const time = date.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });

          // 返回格式化后的消息对象
          return {
            msgID: msg.ID,
            phone: msg.from,
            sender: isMe ? "我" : msg.nick || msg.from,
            content: content,
            time: time,
            isMe: isMe,
            avatar: msg.avatar || (isMe ? "" : ""), // 头像需要在组件中设置
            timestamp: timestamp,
            status: msg.status,
            messageType: messageType,
            imageInfo: imageInfo,
            videoInfo: messageType === "video" ? imageInfo : null,
            contactCardInfo: contactCardInfo,
            isDateSeparator: false,
            needReadReceipt: msg.needReadReceipt,
            isPeerRead: isMe ? msg.isPeerRead : msg.readReceiptInfo.isPeerRead,
            message: msg,
          };
        });
        return {
          messages: formattedMessages,
          nextReqMessageID: nextReqID,
          isCompleted: isCompleted,
        };
      } catch (error) {
        console.error("获取聊天记录失败:", error);
        return {
          messages: [],
          nextReqMessageID: "",
          isCompleted: true,
        };
      } finally {
        loading.value = false;
      }
    }

    // 清楚单个会话未读数
    async function clearConversationUnreadCount(conversationID) {
      try {
        const result =
          await TIMService.clearConversationUnreadCount(conversationID);
        return result;
      } catch (error) {
        console.error("清除会话未读数失败:", error);
        return false;
      }
    }

    // 合并 SDK 会话和业务接口会话，并更新 pinia store
    async function getMergedConversationList() {
      try {
        // 获取 SDK 会话列表
        const sdkRes = await TIMService.getSDKConversationList();
        if (!sdkRes || !sdkRes.data) {
          return [];
        }
        console.log(sdkRes.data, "sdkRes.data");

        let conversations = sdkRes.data?.conversationList || sdkRes.data || [];

        // 处理会话列表中的自定义消息显示
        conversations = conversations.map((conversation) => {
          if (
            conversation.lastMessage &&
            conversation.lastMessage.type === TencentCloudChat.TYPES.MSG_CUSTOM
          ) {
            try {
              const payload = conversation.lastMessage.payload;
              if (payload && payload.data) {
                const customData =
                  typeof payload.data === "string"
                    ? JSON.parse(payload.data)
                    : payload.data;

                // 如果是联系方式卡片，使用description作为显示文本
                if (
                  customData.businessID === "ContactCard" &&
                  payload.description
                ) {
                  conversation.lastMessage.messageForShow = payload.description;
                }
              }
            } catch (error) {
              console.error("处理会话列表自定义消息失败:", error);
            }
          }
          return conversation;
        });

        conversationList.value = conversations;
        if (
          !Array.isArray(conversationList.value) ||
          conversationList.value.length === 0
        ) {
          console.warn("SDK会话列表为空或格式不正确");
        }
        console.log("更新后的会话列表:", conversationList.value);
        return conversationList.value;
      } catch (error) {
        console.error("获取合并会话列表失败:", error);
        return [];
      }
    }

    // 发送消息已读回执
    async function sendMessageReadReceipt(messageObjects) {
      try {
        const result = await TIMService.sendMessageReadReceipt(messageObjects);
        return result;
      } catch (error) {
        console.error("发送消息已读回执失败:", error);
        return {
          code: -1,
          data: null,
          message: error.message || "发送消息已读回执失败",
        };
      }
    }

    // 置顶消息
    async function pinConversation(conversationID, isPinned) {
      const result = await TIMService.pinConversation(conversationID, isPinned);
      return result;
    }

    // 性别映射
    const genderMap = {
      Gender_Type_Male: "男",
      Gender_Type_Female: "女",
      Gender_Type_Unknown: "未知",
    };

    // 计算年龄的函数
    const calculateAge = (birthday) => {
      if (!birthday) return null;
      const birthDate = new Date(birthday * 1000);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();

      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ) {
        age--;
      }

      return age;
    };

    // 获取用户资料
    async function getUserProfile(userID) {
      try {
        if (!userID) {
          console.warn("用户ID不能为空");
          return null;
        }

        const result = await TIMService.getUserProfile([userID]);

        if (result.code === 0 && result.data && result.data.length > 0) {
          const profile = result.data[0];
          return {
            userID: profile.userID,
            nick: profile.nick || profile.userID,
            gender: genderMap[profile.gender] || "未知",
            age: calculateAge(profile.birthday),
            birthday: profile.birthday,
          };
        }
        return null;
      } catch (error) {
        console.error("获取用户资料失败:", error);
        return null;
      }
    }

    // 设置全量备注映射
    function setCustomerRemarks(map) {
      customerRemarks.value = map && typeof map === "object" ? { ...map } : {};
    }

    // 更新单个客户备注（本地）
    function updateCustomerRemarkLocal(customerImAccount, remark) {
      if (!customerImAccount) return;
      customerRemarks.value = {
        ...customerRemarks.value,
        [customerImAccount]: remark || "",
      };
    }

    // 从会话列表中删除指定会话
    function removeConversationFromList(customerImAccount) {
      try {
        if (!customerImAccount) {
          console.warn("客户IM账号不能为空");
          return false;
        }

        // 构建会话ID
        const conversationID = customerImAccount.startsWith("C2C") 
          ? customerImAccount 
          : `C2C${customerImAccount}`;

        // 从会话列表中过滤掉该会话
        const index = conversationList.value.findIndex(
          (conversation) => conversation.conversationID === conversationID
        );

        if (index !== -1) {
          conversationList.value.splice(index, 1);
          console.log(`已从会话列表中删除会话: ${conversationID}`);
          
          // 如果删除的是当前会话，清空当前会话
          if (currentConversation.value === conversationID) {
            currentConversation.value = "";
          }
          
          return true;
        } else {
          console.warn(`未找到会话: ${conversationID}`);
          return false;
        }
      } catch (error) {
        console.error("删除会话失败:", error);
        return false;
      }
    }

    return {
      // 状态
      isSDKReady,
      isLogin,
      currentConversation,
      conversationList,
      messageList,
      userInfo,
      loading,
      userSig,
      userID,
      newMessageList,
      customerRemarks,

      // 计算属性
      currentMessages,
      totalUnreadCount,

      // 方法
      login,
      logout,
      sendTextMessage,
      sendImageMessage,
      sendVideoMessage,
      setCurrentConversation,
      reset,
      getMessageList,
      formatMessageContent,
      clearConversationUnreadCount,
      getMergedConversationList,
      getMessageReadReceiptList,
      sendMessageReadReceipt,
      pinConversation,
      getUserProfile,
      removeConversationFromList,
      setCustomerRemarks,
      updateCustomerRemarkLocal,
      tim: TIMService,
    };
  },
  {
    persist: true,
  },
);
