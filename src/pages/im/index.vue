<script setup>
import {
  ref,
  watch,
  nextTick,
  onMounted,
  onUnmounted,
  computed,
  toRaw,
} from "vue";
import { useRoute } from "vue-router";
import { useIMStore } from "@/stores/im";
import { useAppStore } from "@/stores/appStore";
import { storeToRefs } from "pinia";
import TencentCloudChat from "@tencentcloud/chat";
import { getPhrases, addPhrase, editPhrase, deletePhrase, getCustomerInfo, getCustomerOrderList, setCustomerRemark, getCustomerRemarks } from "@/api/im";
import { ElMessage, ElMessageBox } from "element-plus";
import { Star, More, Check, Edit } from "@element-plus/icons-vue";
import { Switch } from "@element-plus/icons-vue";
import { useMessageObserver } from "@/composables/useMessageObserver";
import { useConversation } from "@/composables/useConversation";
import { useImageLoader } from "@/composables/useImageLoader";
import { useScroll } from "@/composables/useScroll";
import QualityMarkDialog from "@/components/QualityMarkDialog.vue";
import TransferConversationDialog from "@/components/TransferConversationDialog.vue";

import picture from "@/assets/icon/picture.png";
import phrases from "@/assets/icon/phrases.png";

const route = useRoute();
const appStore = useAppStore();
const imStore = useIMStore();
const { conversationList, newMessageList, customerRemarks } = storeToRefs(imStore);
const pinnedConversations = ref(new Set()); // 添加置顶会话集合
let readReceiptInterval; // 声明定时器变量

// 定义允许的图片类型
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];


// 定义允许的视频类型
const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime", // .mov
];

// 检查图片类型是否允许
const isImageTypeAllowed = (file) => {
  return ALLOWED_IMAGE_TYPES.includes(file.type);
};

// 检查视频类型是否允许
const isVideoTypeAllowed = (file) => {
  return ALLOWED_VIDEO_TYPES.includes(file.type);
};

const quickReplies = ref([]);

const messages = ref([]);
// 记录是否已加载完所有历史消息
const isHistoryCompleted = ref(false);
// 记录下一页消息的请求ID
const nextReqMessageID = ref("");
// 控制是否显示加载中状态
const isLoadingMore = ref(false);

// 添加标志位，避免递归触发
const isProcessingMessages = ref(false);
// 新增：标记是否正在 prepend 历史消息
const isPrependingHistory = ref(false);

// 滚动到底部
const messageContainer = ref(null);

// 存储需要发送已读回执的消息ID集合
const pendingReadReceiptMsgIDs = ref(new Set());

// 格式化日期为年月日格式
const formatFullDate = (timestamp) => {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
};

// 检查两个时间戳是否属于同一天
const isSameDay = (timestamp1, timestamp2) => {
  const date1 = new Date(timestamp1 * 1000);
  const date2 = new Date(timestamp2 * 1000);
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

// 带日期分隔符的消息列表计算属性
const messagesWithDateSeparator = computed(() => {
  if (!messages.value.length) return [];

  const result = [];
  let lastMessageDate = null;

  // 对消息按时间排序
  const sortedMessages = [...messages.value].sort((a, b) => {
    return (a.timestamp || 0) - (b.timestamp || 0);
  });

  // 为每条消息添加日期分隔符
  sortedMessages.forEach((message) => {
    const timestamp =
      message.timestamp || Math.floor(new Date().getTime() / 1000);

    // 如果消息没有时间戳，使用当前时间
    if (!message.timestamp) {
      message.timestamp = timestamp;
    }

    // 第一条消息或者日期变化时添加分隔符
    if (lastMessageDate === null || !isSameDay(lastMessageDate, timestamp)) {
      // 添加日期分隔符
      result.push({
        isDateSeparator: true,
        content: formatFullDate(timestamp),
        timestamp: timestamp,
      });

      // 更新最后一条消息的日期
      lastMessageDate = timestamp;
    }

    // 添加消息
    result.push(message);
  });

  return result;
});

// 初始化组合式函数
const { messageCache, selectConversation } = useConversation();
const { currentObserver, updateMessageObserver } = useMessageObserver();
const { scrollToBottom, checkIfAtBottom, isAtBottom } =
  useScroll(messageContainer);
const { processAllMessageImages } = useImageLoader(isAtBottom, scrollToBottom);

// 带图片和视频检查的滚动到底部
const scrollToBottomWithImageCheck = () => {
  // 加载历史消息或禁止自动滚动时不执行滚动
  if (
    isLoadingMore.value ||
    isPrependingHistory.value ||
    preventAutoScroll.value
  ) {
    console.log("跳过滚动：正在加载历史消息或已禁止自动滚动");
    return;
  }

  nextTick(() => {
    const container = messageContainer.value;
    if (!container) return;

    // 立即执行一次滚动
    scrollToBottom(false);

    // 然后检查图片加载
    const imgs = container.querySelectorAll("img");
    const videos = container.querySelectorAll("video");
    const totalMedia = imgs.length + videos.length;
    if (imgs.length === 0) return; // 如果没有图片，不需要继续处理

    if (totalMedia === 0) return; // 如果没有媒体元素，不需要继续处理

    let loadedMedia = 0;

    // 处理图片加载

    imgs.forEach((img) => {
      if (img.complete) {
        loadedMedia++;
      } else {
        img.onload = () => {
          loadedMedia++;
          if (loadedMedia === totalMedia) {
            // 所有媒体加载完成后再次滚动
            scrollToBottom(false);
          }
        };
        img.onerror = () => {
          loadedMedia++;
          if (loadedMedia === totalMedia) {
            scrollToBottom(false);
          }
        };
      }
    });

    // 处理视频加载
    videos.forEach((video) => {
      if (video.readyState >= 2) { // HAVE_CURRENT_DATA or higher
        loadedMedia++;
      } else {
        video.onloadedmetadata = () => {
          loadedMedia++;
          if (loadedMedia === totalMedia) {
            // 所有媒体加载完成后再次滚动
            scrollToBottom(false);
          }
        };
        video.onerror = () => {
          loadedMedia++;
          if (loadedMedia === totalMedia) {
            scrollToBottom(false);
          }
        };
      }
    });

    // 如果所有媒体已经加载完成，立即滚动
    if (loadedMedia === totalMedia) {
      scrollToBottom(false);
    }

    // 设置超时保护，避免某些媒体加载失败导致永远不滚动
    setTimeout(() => {
      scrollToBottom(false);
    }, 1000);
  });
};

// 修改选择会话的方法 - 优化版本
const handleSelectPerson = async (person) => {
  if (!person) {
    console.error("无效的会话对象");
    return;
  }

  console.log(111, person);


  // 直接从 conversationList 查找
  const conversation = conversationList.value.find(
    (item) => item.userProfile.userID === person.userProfile.userID
  );

  if (!conversation) {
    console.error("未找到对应的会话对象");
    return;
  }

  // 如果是当前选中的会话，直接返回
  if (
    selectedPersonData.value?.userProfile?.userID ===
    conversation.userProfile.userID
  ) {
    fetchOrderList(); // 判断是否已经标记
    return;
  }

  const userID = conversation.userProfile.userID;
  const conversationID = `C2C${userID}`;

  // 【最高优先级】立即清除服务端未读计数
  try {
    await imStore.clearConversationUnreadCount(conversationID);
    console.log(`服务端未读计数已清除（最高优先级）: ${conversationID}`);
  } catch (error) {
    console.error("清除服务端未读计数失败（最高优先级）:", error);
  }

  // 立即更新选中状态，提升响应速度
  selectedPersonData.value = conversation;

  // 立即重置消息相关的状态，提供即时反馈
  messages.value = [];
  isHistoryCompleted.value = false;
  nextReqMessageID.value = "";
  isLoadingMore.value = false;
  pendingReadReceiptMsgIDs.value.clear();

  // 立即清零本地未读数，提供即时视觉反馈
  const currentConversation = conversationList.value.find(
    (item) => item.userProfile.userID === conversation.userProfile.userID
  );
  if (currentConversation) {
    currentConversation.unreadCount = 0;
    currentConversation._forceClearedUnread = true;
  }

  // 以下操作全部异步执行，不阻塞UI
  Promise.resolve().then(async () => {
    // 检查是否还是当前选中的会话（用户可能已经快速切换了）
    const isStillSelected = () =>
      selectedPersonData.value?.userProfile?.userID === userID;

    try {
      // 异步获取消息列表 - 优先级最高
      const fetchMessages = async () => {
        try {
          const initialMessages = await imStore.getMessageList(conversationID);

          // 再次检查是否还是当前选中的会话
          if (!isStillSelected()) {
            console.log("用户已切换会话，忽略消息加载结果");
            return;
          }

          if (initialMessages) {
            messages.value = initialMessages.messages || [];
            nextReqMessageID.value = initialMessages.nextReqMessageID || "";
            isHistoryCompleted.value = initialMessages.isCompleted || false;

            // 延迟执行滚动和已读处理，避免阻塞
            nextTick(() => {
              if (isStillSelected()) {
                scrollToBottomOptimized();
                // 稍微延迟处理已读消息，确保DOM已更新
                setTimeout(() => {
                  if (isStillSelected()) {
                    processVisibleMessages();
                  }
                }, 50);
              }
            });
          }
        } catch (error) {
          console.error("获取消息列表失败:", error);
        }
      };

      // 工具: 将YYYYMMDD生日转为年龄
      const computeAgeFromYYYYMMDD = (birthday) => {
        if (!birthday && birthday !== 0) return "";
        const str = String(birthday).trim();
        if (!/^\d{8}$/.test(str)) return "";
        const year = Number(str.slice(0, 4));
        const monthZeroBased = Number(str.slice(4, 6)) - 1;
        const day = Number(str.slice(6, 8));
        const birthDate = new Date(year, monthZeroBased, day);
        if (Number.isNaN(birthDate.getTime())) return "";
        const today = new Date();
        let age = today.getFullYear() - year;
        const monthDiff = today.getMonth() - monthZeroBased;
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
          age--;
        }
        return Math.max(age, 0);
      };

      // 异步获取用户资料 - 优先级较低
      const fetchUserProfile = async () => {
        try {
          // 获取 IM 用户资料
          const userProfile = await imStore.getUserProfile(userID);

          // 获取业务接口的客户信息（手机号等）
          let customerInfo = null;
          try {
            const customerRes = await getCustomerInfo(userID);
            if (customerRes.code === 200 && customerRes.data) {
              customerInfo = customerRes.data;
            }
          } catch (e) {
            console.error("获取客户业务信息失败:", e);
          }

          if (isStillSelected()) {
            // 确保对象结构存在
            if (!selectedPersonData.value.userProfile) {
              selectedPersonData.value.userProfile = {};
            }
            if (!selectedPersonData.value.userProfile.selfSignature) {
              selectedPersonData.value.userProfile.selfSignature = {};
            }

            // 更新 IM 用户资料
            if (userProfile) {
              selectedPersonData.value.userProfile.nick = userProfile.nick;
              selectedPersonData.value.userProfile.selfSignature.gender =
                userProfile.gender;
              selectedPersonData.value.userProfile.selfSignature.age =
                computeAgeFromYYYYMMDD(userProfile.birthday);
            }

            // 更新业务客户信息（手机号等）
            if (customerInfo) {
              selectedPersonData.value.userProfile.phone = customerInfo.phone || customerInfo.mobile || '';
              selectedPersonData.value.userProfile.remark = customerInfo.remark || '';
            }
          }

          fetchOrderList(); // 判断是否已经标记

        } catch (error) {
          console.error("获取用户资料失败:", error);
        }
      };

      // 设置会话方法
      const conversationWithMethod = {
        ...conversation,
        getMessageList: async ({ count, nextReqMessageID }) => {
          const res = await imStore.getMessageList(
            conversationID,
            nextReqMessageID,
            count
          );
          return {
            data: {
              messageList: res.messages || [],
              nextReqMessageID: res.nextReqMessageID || "",
              isCompleted: res.isCompleted || false,
            },
          };
        },
      };

      // 优先获取消息，用户资料可以后加载
      await fetchMessages();

      // 异步处理其他操作
      Promise.all([
        fetchUserProfile(),
        // 异步选择会话，不阻塞UI
        selectConversation(
          conversationWithMethod,
          messageContainer,
          messages,
          pendingReadReceiptMsgIDs,
          sendMessageReadReceipts,
          () => {
            // 会话选择完成后的回调
            if (isStillSelected()) {
              setTimeout(() => {
                processVisibleMessages();
              }, 100);
            }
          }
        ).catch(console.error),
      ]).catch(console.error);

    } catch (error) {
      console.error("选择会话失败:", error);
    }
  });
};

// 优化的滚动到底部函数 - 防抖版本
let scrollToBottomTimeout = null;
const scrollToBottomOptimized = () => {
  const container = messageContainer.value;
  if (!container) return;

  // 清除之前的滚动定时器，防抖
  if (scrollToBottomTimeout) {
    clearTimeout(scrollToBottomTimeout);
  }

  // 立即滚动到底部
  container.scrollTop = container.scrollHeight;

  // 防抖处理图片加载后的滚动
  scrollToBottomTimeout = setTimeout(() => {
    const imgs = container.querySelectorAll("img:not([data-scroll-handled])");
    if (imgs.length === 0) return;

    let loadedCount = 0;
    const totalImages = imgs.length;
    let hasScrolled = false;

    const onImageLoad = () => {
      loadedCount++;
      // 标记图片已处理，避免重复处理
      if (loadedCount >= totalImages && !hasScrolled) {
        hasScrolled = true;
        // 最终滚动调整
        requestAnimationFrame(() => {
          if (
            container.scrollHeight >
            container.scrollTop + container.clientHeight
          ) {
            container.scrollTop = container.scrollHeight;
          }
        });
      }
    };

    imgs.forEach((img) => {
      img.setAttribute("data-scroll-handled", "true");
      if (img.complete && img.naturalHeight > 0) {
        onImageLoad();
      } else {
        img.addEventListener("load", onImageLoad, { once: true });
        img.addEventListener("error", onImageLoad, { once: true });
      }
    });

    // 设置超时，避免无限等待
    setTimeout(() => {
      if (!hasScrolled) {
        hasScrolled = true;
        container.scrollTop = container.scrollHeight;
      }
    }, 1000);
  }, 16); // 约1帧的延迟
};

// 处理当前可见的所有消息 - 防抖版本
let processVisibleMessagesTimeout = null;
const processVisibleMessages = async () => {
  // 清除之前的定时器，防抖
  if (processVisibleMessagesTimeout) {
    clearTimeout(processVisibleMessagesTimeout);
  }

  processVisibleMessagesTimeout = setTimeout(async () => {
    console.log("processVisibleMessages 被调用");
    console.log("检查条件:", {
      hasSelectedPerson: !!selectedPersonData.value,
      hasContainer: !!messageContainer.value,
      isAtBottom: isAtBottom.value,
      messageCount: messages.value.length,
    });

    if (!selectedPersonData.value || !messageContainer.value) {
      console.log("跳过已读处理：缺少必要条件");
      return;
    }

    // 立即清零未读数，并强制清除服务端状态
    if (selectedPersonData.value?.userProfile?.userID) {
      const conversationID = `C2C${selectedPersonData.value.userProfile.userID}`;

      // 立即清零本地未读数并设置保护标记
      const currentConversation = conversationList.value.find(
        (item) =>
          item.userProfile.userID ===
          selectedPersonData.value.userProfile.userID
      );
      if (currentConversation) {
        currentConversation.unreadCount = 0;
        currentConversation._forceClearedUnread = true;
        console.log(
          `本地未读数已清零: ${selectedPersonData.value.userProfile.userID}`
        );
      }

      // 强制清除服务端未读计数
      try {
        await imStore.clearConversationUnreadCount(conversationID);
        console.log(`服务端未读计数已清除: ${conversationID}`);
      } catch (error) {
        console.error("清除服务端未读计数失败:", error);
      }
    }

    // 查找所有需要已读回执的消息，不依赖isAtBottom判断
    const pendingMessages = messages.value.filter(
      (msg) =>
        !msg.isMe &&
        msg.needReadReceipt &&
        msg.msgID &&
        !pendingReadReceiptMsgIDs.value.has(msg.msgID)
    );

    console.log(`找到 ${pendingMessages.length} 条需要已读回执的消息`);

    if (pendingMessages.length > 0) {
      // 将消息ID添加到已处理集合中
      pendingMessages.forEach((msg) => {
        if (msg.msgID) {
          pendingReadReceiptMsgIDs.value.add(msg.msgID);
        }
      });

      console.log(
        "准备发送已读回执，消息IDs:",
        pendingMessages.map((m) => m.msgID)
      );

      // 发送已读回执
      sendMessageReadReceipts(pendingMessages);
    }
  }, 100); // 100ms 防抖延迟
};

// 强制处理可见消息（用于会话切换后）
const forceProcessVisibleMessages = () => {
  console.log("强制处理可见消息");

  if (!selectedPersonData.value || !messageContainer.value) {
    console.log("跳过强制已读处理：缺少必要条件");
    return;
  }

  // 等待DOM更新后处理
  nextTick(() => {
    // 确保滚动到底部
    const container = messageContainer.value;
    if (container) {
      container.scrollTop = container.scrollHeight;

      // 不等待滚动完成，立即处理所有未读消息
      setTimeout(async () => {
        console.log(pendingReadReceiptMsgIDs.value);

        // 直接处理所有来自对方的消息，发送已读回执
        const messagesFromOther = messages.value.filter((msg) => {
          console.log(
            pendingReadReceiptMsgIDs.value.has(msg.msgID),
            "pendingReadReceiptMsgIDs.value.has(msg.msgID)"
          );

          return (
            !msg.isMe &&
            msg.needReadReceipt &&
            msg.msgID &&
            !pendingReadReceiptMsgIDs.value.has(msg.msgID)
          );
        });

        console.log(
          `找到 ${messagesFromOther.length} 条来自对方的消息，准备发送已读回执`
        );

        if (messagesFromOther.length > 0) {
          // 标记这些消息为待处理
          messagesFromOther.forEach((msg) => {
            if (msg.msgID) {
              pendingReadReceiptMsgIDs.value.add(msg.msgID);
            }
          });

          // 立即发送已读回执
          sendMessageReadReceipts(messagesFromOther);
        } else {
          console.log("没有来自对方的消息需要发送已读回执");
        }
      }, 50); // 减少延迟
    }
  });
};

const selectedPersonData = ref(null);
const selectedPersonCustomData = ref(null);

// 发送消息已读回执
const sendMessageReadReceipts = async (msgItems) => {
  if (!msgItems.length || !selectedPersonData.value) return;

  try {
    // 过滤出有message对象的消息
    const validMessages = msgItems.filter(
      (item) => item.message && !item.isMe && item.needReadReceipt
    );

    if (validMessages.length > 0) {
      console.log(`尝试发送已读回执，消息数量: ${validMessages.length}`);

      console.log(validMessages, "validMessages");

      // 从消息项中提取腾讯云消息对象
      const messageObjects = validMessages.map((item) => {
        // 递归函数用于查找最内层的message对象
        const findDeepestMessage = (msg) => {
          if (!msg) return null;
          if (msg.e2) return msg;
          if (msg.message) return findDeepestMessage(msg.message);
          return msg;
        };

        const deepestMessage = findDeepestMessage(item);
        return toRaw(deepestMessage);
      });

      console.log(messageObjects, "messageObjects");

      // 调用腾讯云IM SDK的发送已读回执方法
      if (messageObjects.length > 0) {
        try {
          await imStore.sendMessageReadReceipt(messageObjects);
          console.log("发送已读回执成功");

          // 立即更新消息的已读状态
          const msgIDs = validMessages.map((item) => item.msgID);
          messages.value.forEach((msg) => {
            if (msgIDs.includes(msg.msgID)) {
              msg.isPeerRead = true;
            }
          });

          // 强制更新本地会话未读数为0，并锁定状态
          const person = conversationList.value.find(
            (p) =>
              p.userProfile.userID ===
              selectedPersonData.value.userProfile.userID
          );
          if (person) {
            person.unreadCount = 0;
            // 标记为已强制清零，防止被后续刷新覆盖
            person._forceClearedUnread = true;
            console.log(`已强制清零未读数: ${person.userProfile.userID}`);
          }

          // 注：服务端未读计数已在最高优先级位置清除，此处无需重复调用
        } catch (innerError) {
          console.error("发送已读回执API调用失败:", innerError);
          // 发送失败时，从已处理集合中移除这些消息ID，以便重试
          msgItems.forEach((item) => {
            if (item.msgID) {
              pendingReadReceiptMsgIDs.value.delete(item.msgID);
            }
          });
        }
      } else {
        console.warn("没有有效的消息对象可以发送已读回执");
      }
    }
  } catch (error) {
    console.error("发送已读回执处理失败:", error);

    // 从待处理集合中移除失败的消息ID，以便下次重试
    msgItems.forEach((item) => {
      if (item.msgID) {
        pendingReadReceiptMsgIDs.value.delete(item.msgID);
      }
    });
  }
};

// 主动拉取消息已读回执
const pullMessageReadReceipts = async (MeMessageList) => {
  if (!selectedPersonData.value) return;

  try {
    // 从消息项中提取腾讯云消息对象
    const messageObjects = MeMessageList.map((item) => {
      if (item.message) return toRaw(item.message);
      return item;
    });

    console.log(messageObjects, "messageObjects");

    const result = await imStore.getMessageReadReceiptList(messageObjects);
    result.data.messageList.forEach((receipt) => {
      if (receipt.readReceiptInfo.isPeerRead) {
        const msg = messages.value.find((m) => m.msgID === receipt.ID);
        if (msg) {
          msg.isPeerRead = true;
        }
      }
    });
  } catch (error) {
    console.error("拉取消息已读回执失败:", error);
  }
};

const messageInput = ref(null); // 添加输入框引用

// 重发失败的消息
const resendMessage = async (message) => {
  if (!message || !selectedPersonData.value) return;

  // 根据消息类型重发
  if (message.messageType === "image" && message.imageInfo) {
    // 临时解决方案：提示用户重新选择图片发送
    ElMessageBox.confirm("需要重新选择图片发送", "重发图片", {
      confirmButtonText: "选择图片",
      cancelButtonText: "取消",
      type: "warning",
    })
      .then(() => {
        // 触发图片上传
        const input = document.getElementById("image-upload");
        if (input) {
          input.value = ""; // 清除input的值
          input.click();
        }
      })
      .catch(() => {
        // 用户取消
      });
  } else {
    // 重发文本消息
    const text = message.content;

    try {
      // 先从列表中移除失败消息
      const index = messages.value.findIndex((m) => m === message);
      if (index !== -1) {
        messages.value.splice(index, 1);
      }

      // 重新发送
      const now = new Date();
      const timestamp = Math.floor(now.getTime() / 1000);
      const timeStr = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      // 发送消息
      const imResponse = await imStore.sendTextMessage(
        selectedPersonData.value.userProfile.userID,
        text
      );

      if (!imResponse || !imResponse.data || !imResponse.data.message) {
        ElMessage.error("发送失败，请稍后重试");
        return;
      }

      // 添加到界面显示
      const newMessage = {
        conversationID: selectedPersonData.value.userProfile.userID,
        sender: appStore.userInfo.name,
        content: text,
        time: timeStr,
        isMe: true,
        avatar: appStore.userInfo.avatar_path,
        timestamp: timestamp,
        status: "sending",
        isDateSeparator: false,
        messageType: "text",
        msgID: imResponse.data.message.ID,
        message: imResponse.data.message,
        needReadReceipt: true,
      };

      messages.value.push(newMessage);

      // 滚动到底部
      handleMessageSent();

      // 更新消息状态为已发送
      const msgIndex = messages.value.findIndex(
        (m) => m.msgID === newMessage.msgID
      );
      if (msgIndex !== -1) {
        messages.value[msgIndex].status = "success";

        // 发送成功后，拉取消息已读状态
        setTimeout(() => {
          const myMessages = [imResponse.data.message];
          if (myMessages.length > 0) {
            pullMessageReadReceipts(myMessages);
          }
        }, 1000);
      }
    } catch (error) {
      console.error("重发消息失败:", error);
      ElMessage.error("重发消息失败，请重试");
    }
  }
};

// 消息发送后的通用处理
const handleMessageSent = () => {
  // 只有在不加载历史消息且未禁止自动滚动时才滚动到底部
  if (
    !isLoadingMore.value &&
    !isPrependingHistory.value &&
    !preventAutoScroll.value
  ) {
    // 使用nextTick确保DOM更新后再滚动
    nextTick(() => {
      scrollToBottomWithImageCheck();
    });
  }
};

// 发送消息
const sendMessage = async () => {
  if (!messageInput || !messageInput.value || !selectedPersonData.value) return;

  const nodes = Array.from(messageInput.value.childNodes);
  let hasContent = false;
  let textContent = "";
  const imagesToSend = [];

  // 首先收集所有内容
  for (const node of nodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent;
      if (text) {
        textContent += text;
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      if (node.tagName === "IMG") {
        const imgEl = node;
        if (imgEl.src && imgEl.src.startsWith("data:image")) {
          const arr = imgEl.src.split(",");
          const mime = arr[0].match(/:(.*?);/)[1];
          const bstr = atob(arr[1]);
          let n = bstr.length;
          const u8arr = new Uint8Array(n);
          while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
          }
          const file = new File([u8arr], "pasted_image.png", { type: mime });
          imagesToSend.push(file);
        }
      } else if (node.tagName === "BR") {
        // 处理换行符
        textContent += "\n";
      } else if (node.tagName === "DIV") {
        // 处理div换行
        if (textContent && !textContent.endsWith("\n")) {
          textContent += "\n";
        }
        textContent += node.textContent || "";
      } else {
        // 其他元素，提取文本内容
        textContent += node.textContent || "";
      }
    }
  }

  // 处理文本消息
  const trimmedText = textContent.trim();
  if (trimmedText) {
    hasContent = true;
    try {
      const now = new Date();
      const timestamp = Math.floor(now.getTime() / 1000);
      const timeStr = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      // 发送完整的文本消息
      const imResponse = await imStore.sendTextMessage(
        selectedPersonData.value.userProfile.userID,
        trimmedText
      );

      if (imResponse && imResponse.data && imResponse.data.message) {
        // 添加到界面显示
        const newMessage = {
          conversationID: selectedPersonData.value.userProfile.userID,
          sender: appStore.userInfo.name,
          content: trimmedText,
          time: timeStr,
          isMe: true,
          avatar: appStore.userInfo.avatar_path,
          timestamp: timestamp,
          status: "sending",
          isDateSeparator: false,
          messageType: "text",
          msgID: imResponse.data.message.ID,
          message: imResponse.data.message,
          needReadReceipt: true,
        };
        messages.value.push(newMessage);

        // 处理消息发送后的滚动
        handleMessageSent();

        // 更新消息状态为已发送，并更新服务器时间戳
        const index = messages.value.findIndex(
          (m) => m.msgID === newMessage.msgID
        );
        if (index !== -1) {
          // 更新服务器返回的时间戳
          const serverTimestamp = imResponse.data.message.time;
          const serverDate = new Date(serverTimestamp * 1000);
          const serverTimeStr = serverDate.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });

          messages.value[index].status = "success";
          messages.value[index].timestamp = serverTimestamp;
          messages.value[index].time = serverTimeStr;

          // 发送成功后，拉取消息已读状态
          setTimeout(() => {
            const myMessages = [imResponse.data.message];
            if (myMessages.length > 0) {
              pullMessageReadReceipts(myMessages);
            }
          }, 1000);
        }
      }
    } catch (error) {
      console.error("发送文本消息失败:", error);
      ElMessage.error("发送消息失败，请重试");
    }
  }

  // 处理图片消息
  for (const file of imagesToSend) {
    hasContent = true;
    await handleImageUpload(file);
  }

  if (!hasContent) return;

  // 清空输入框
  messageInput.value.innerHTML = "";
};

// 发送快捷回复
const sendQuickReply = async (content) => {
  const text = content?.trim();
  if (!text || !selectedPersonData.value) return;

  try {
    // 创建当前时间
    const now = new Date();
    const timestamp = Math.floor(now.getTime() / 1000);
    const timeStr = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    // 发送消息
    const imResponse = await imStore.sendTextMessage(
      selectedPersonData.value.userProfile.userID,
      text
    );

    if (!imResponse || !imResponse.data || !imResponse.data.message) {
      ElMessage.error("发送快捷回复失败");
      return;
    }

    // 先添加到界面显示
    const newMessage = {
      conversationID: selectedPersonData.value.userProfile.userID,
      sender: appStore.userInfo.name,
      content: text,
      time: timeStr,
      isMe: true,
      avatar: appStore.userInfo.avatar_path,
      timestamp: timestamp,
      status: "sending", // 标记为发送中
      isDateSeparator: false,
      messageType: "text",
      msgID: imResponse.data.message.ID,
      message: imResponse.data.message,
      needReadReceipt: true,
    };

    messages.value.push(newMessage);

    // 处理消息发送后的滚动
    handleMessageSent();

    // 更新消息状态为已发送，并更新服务器时间戳
    const index = messages.value.findIndex((m) => m.msgID === newMessage.msgID);
    if (index !== -1) {
      // 更新服务器返回的时间戳
      const serverTimestamp = imResponse.data.message.time;
      const serverDate = new Date(serverTimestamp * 1000);
      const serverTimeStr = serverDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      messages.value[index].status = "success";
      messages.value[index].timestamp = serverTimestamp;
      messages.value[index].time = serverTimeStr;

      // 发送成功后，拉取消息已读状态
      setTimeout(() => {
        const myMessages = [imResponse.data.message];
        if (myMessages.length > 0) {
          pullMessageReadReceipts(myMessages);
        }
      }, 1000);
    }
  } catch (error) {
    console.error("发送快捷回复失败:", error);
    ElMessage.error("发送快捷回复失败，请重试");
    // 更新消息状态为发送失败
    const failedMessage = messages.value.find((m) => m.status === "sending");
    if (failedMessage) {
      failedMessage.status = "failed";
    }
  }
};

// 图片压缩函数
const compressImage = async (
  file,
  maxWidth = 1200, // 增加最大宽度从800到1200
  maxHeight = 1200, // 增加最大高度从800到1200
  quality = 0.95 // 提高压缩质量从0.9到0.95
) => {
  return new Promise((resolve, reject) => {
    // 检查文件大小限制 (5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      reject(new Error("图片大小不能超过5MB"));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        // 获取原始尺寸
        let { width, height } = img;

        // 计算缩放比例
        let scale = 1;
        if (width > maxWidth || height > maxHeight) {
          scale = Math.min(maxWidth / width, maxHeight / height);
          width *= scale;
          height *= scale;
        }

        // 创建canvas进行压缩
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("无法创建canvas上下文"));
          return;
        }

        // 设置图片平滑处理
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        // 绘制图片
        ctx.drawImage(img, 0, 0, width, height);

        // 创建缩略图画布
        const thumbnailCanvas = document.createElement("canvas");
        const thumbRatio = Math.min(400 / width, 400 / height); // 增加缩略图尺寸从300到400
        const thumbWidth = Math.floor(width * thumbRatio);
        const thumbHeight = Math.floor(height * thumbRatio);
        thumbnailCanvas.width = thumbWidth;
        thumbnailCanvas.height = thumbHeight;
        const thumbCtx = thumbnailCanvas.getContext("2d");
        if (!thumbCtx) {
          reject(new Error("无法创建缩略图canvas上下文"));
          return;
        }

        // 设置缩略图平滑处理
        thumbCtx.imageSmoothingEnabled = true;
        thumbCtx.imageSmoothingQuality = "high";

        // 绘制缩略图
        thumbCtx.drawImage(img, 0, 0, thumbWidth, thumbHeight);

        // 获取压缩后的图片数据
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("图片压缩失败"));
              return;
            }

            // 获取缩略图数据
            thumbnailCanvas.toBlob(
              (thumbBlob) => {
                if (!thumbBlob) {
                  reject(new Error("缩略图创建失败"));
                  return;
                }

                // 创建URL用于预览
                const thumbnailUrl = URL.createObjectURL(thumbBlob);
                const compressedUrl = URL.createObjectURL(blob);

                resolve({
                  compressedBlob: blob,
                  thumbnailBlob: thumbBlob,
                  width,
                  height,
                  thumbnailUrl,
                  compressedUrl,
                });
              },
              "image/jpeg",
              0.95 // 提高缩略图质量从0.9到0.95
            );
          },
          "image/jpeg",
          quality // 使用传入的质量参数
        );
      };

      img.onerror = () => {
        reject(new Error("图片加载失败"));
      };

      img.src = e.target?.result;
    };

    reader.onerror = () => {
      reject(new Error("读取文件失败"));
    };

    reader.readAsDataURL(file);
  });
};



// 发送视频消息
const handleVideoUpload = async (file) => {
  if (!file || !isVideoTypeAllowed(file)) {
    ElMessage.error("不支持的视频格式，仅支持 MP4、WebM、OGG、MOV 格式");
    return;
  }

  // 检查视频大小限制 (100MB)
  const maxSize = 100 * 1024 * 1024;
  if (file.size > maxSize) {
    ElMessage.error("视频大小不能超过100MB");
    return;
  }

  try {
    // 先本地预览
    const now = new Date();
    const timestamp = Math.floor(now.getTime() / 1000);
    const timeStr = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const localMsgId = `local_${Date.now()}_${Math.random()}`;
    const videoUrl = URL.createObjectURL(file);

    const newMessage = {
      conversationID: selectedPersonData.value.userProfile.userID,
      sender: appStore.userInfo.name,
      content: "",
      time: timeStr,
      isMe: true,
      avatar: appStore.userInfo.avatar_path,
      timestamp: timestamp,
      status: "sending",
      isDateSeparator: false,
      messageType: "video",
      msgID: localMsgId,
      message: null,
      needReadReceipt: true,
      videoInfo: {
        videoUrl: videoUrl,
        snapshotUrl: "", // 视频封面
      },
    };

    messages.value.push(newMessage);

    // 处理消息发送后的滚动
    handleMessageSent();

    // 后台异步上传
    const imResponse = await imStore.sendVideoMessage(
      selectedPersonData.value.userProfile.userID,
      file
    );

    if (!imResponse || !imResponse.data || !imResponse.data.message) {
      ElMessage.error("发送视频消息失败，返回数据异常");
      // 失败时更新状态
      const idx = messages.value.findIndex((m) => m.msgID === localMsgId);
      if (idx !== -1) messages.value[idx].status = "failed";
      return;
    }

    // 上传成功后更新消息内容
    const idx = messages.value.findIndex((m) => m.msgID === localMsgId);
    if (idx !== -1) {
      // 更新服务器返回的时间戳
      const serverTimestamp = imResponse.data.message.time;
      const serverDate = new Date(serverTimestamp * 1000);
      const serverTimeStr = serverDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      messages.value[idx].msgID = imResponse.data.message.ID;
      messages.value[idx].message = imResponse.data.message;
      messages.value[idx].status = "success";
      messages.value[idx].timestamp = serverTimestamp;
      messages.value[idx].time = serverTimeStr;

      // 更新 videoInfo 的真实 url
      if (imResponse.data.message.payload) {
        const payload = imResponse.data.message.payload;
        messages.value[idx].videoInfo = {
          videoUrl: payload.videoUrl || videoUrl,
          snapshotUrl: payload.snapshotUrl || payload.thumbUrl || "",
          videoSize: payload.videoSize || file.size,
          videoSecond: payload.videoSecond || 0,
        };
      }

      // 发送成功后，拉取消息已读状态
      setTimeout(() => {
        const myMessages = [imResponse.data.message];
        if (myMessages.length > 0) {
          pullMessageReadReceipts(myMessages);
        }
      }, 1000);
    }
  } catch (error) {
    console.error("发送视频消息失败:", error);
    ElMessage.error("发送视频消息失败，请重试");
  }
};


// 发送图片消息
const handleImageUpload = async (file) => {
  if (!file || !isImageTypeAllowed(file)) {
    ElMessage.error("不支持的图片格式");
    return;
  }

  try {
    // 压缩图片
    const compressedImage = await compressImage(file);
    const compressedFile = new File(
      [compressedImage.compressedBlob],
      file.name,
      { type: compressedImage.compressedBlob.type }
    );

    // 先本地预览
    const now = new Date();
    const timestamp = Math.floor(now.getTime() / 1000);
    const timeStr = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const localMsgId = `local_${Date.now()}_${Math.random()}`;
    const newMessage = {
      conversationID: selectedPersonData.value.userProfile.userID,
      sender: appStore.userInfo.name,
      content: "",
      time: timeStr,
      isMe: true,
      avatar: appStore.userInfo.avatar_path,
      timestamp: timestamp,
      status: "sending",
      isDateSeparator: false,
      messageType: "image",
      msgID: localMsgId,
      message: null,
      needReadReceipt: true,
      imageInfo: {
        smallImageUrl: URL.createObjectURL(compressedFile),
        mediumImageUrl: URL.createObjectURL(compressedFile),
        localThumbnailUrl: URL.createObjectURL(compressedFile),
      },
    };

    messages.value.push(newMessage);

    // 处理消息发送后的滚动
    handleMessageSent();

    // 后台异步上传
    const imResponse = await imStore.sendImageMessage(
      selectedPersonData.value.userProfile.userID,
      compressedFile
    );

    if (!imResponse || !imResponse.data || !imResponse.data.message) {
      ElMessage.error("发送图片消息失败，返回数据异常");
      // 失败时可更新状态
      const idx = messages.value.findIndex((m) => m.msgID === localMsgId);
      if (idx !== -1) messages.value[idx].status = "failed";
      return;
    }

    // 上传成功后更新消息内容
    const idx = messages.value.findIndex((m) => m.msgID === localMsgId);
    if (idx !== -1) {
      // 更新服务器返回的时间戳
      const serverTimestamp = imResponse.data.message.time;
      const serverDate = new Date(serverTimestamp * 1000);
      const serverTimeStr = serverDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      messages.value[idx].msgID = imResponse.data.message.ID;
      messages.value[idx].message = imResponse.data.message;
      messages.value[idx].status = "success";
      messages.value[idx].timestamp = serverTimestamp;
      messages.value[idx].time = serverTimeStr;

      // 更新 imageInfo 的真实 url
      if (imResponse.data.message.payload?.imageInfoArray?.length > 0) {
        const [thumbnailImage, originalImage] =
          imResponse.data.message.payload.imageInfoArray.reduce(
            (acc, item) => {
              if (item.type === 1) acc[0] = item;
              if (item.type === 0) acc[1] = item;
              return acc;
            },
            [null, null]
          );

        messages.value[idx].imageInfo = {
          ...messages.value[idx].imageInfo,
          smallImageUrl: thumbnailImage?.url || messages.value[idx].imageInfo.smallImageUrl,
          mediumImageUrl: thumbnailImage?.url || messages.value[idx].imageInfo.mediumImageUrl,
          originalImageUrl: originalImage?.url || thumbnailImage?.url || messages.value[idx].imageInfo.mediumImageUrl,
          width: originalImage?.width || 200,
          height: originalImage?.height || 200,
          processed: true,
        };
      }

      // 发送成功后，拉取消息已读状态
      setTimeout(() => {
        const myMessages = [imResponse.data.message];
        if (myMessages.length > 0) {
          pullMessageReadReceipts(myMessages);
        }
      }, 1000); // 延迟1秒后检查已读状态
    }
  } catch (error) {
    console.error("发送图片消息失败:", error);
    ElMessage.error("发送图片消息失败，请重试");
  }
};

// 处理接收到的消息 - 性能优化版本
let messageReceivedTimeout = null;
const handleMessageReceived = async (eventData) => {
  if (!eventData.data || !Array.isArray(eventData.data)) {
    console.warn("收到无效的消息数据:", eventData);
    return;
  }

  // 防抖处理，避免频繁更新
  if (messageReceivedTimeout) {
    clearTimeout(messageReceivedTimeout);
  }

  const newMessages = [];
  let needRefreshConversationList = false;

  for (const msg of eventData.data) {
    // 添加安全检查，确保msg对象存在且具有conversationType属性
    if (!msg || typeof msg !== "object") {
      console.warn("跳过无效消息对象:", msg);
      continue;
    }

    // 使用可选链运算符访问conversationType属性
    if (msg?.conversationType === TencentCloudChat.TYPES.CONV_C2C) {
      // 创建消息对象
      const sender = msg.from; // 修改：使用 msg.from 获取发送者ID
      const timestamp = msg.time;
      const date = new Date(timestamp * 1000);
      const time = date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      console.log(conversationList.value, "conversationList.value");

      // 找到发送者的个人信息
      let senderPerson = conversationList.value.find(
        (p) => p.userProfile.userID === sender
      );

      console.log(senderPerson, "senderPerson", sender);

      // 如果找不到发送者信息，标记需要刷新会话列表
      if (!senderPerson) {
        console.warn(`未找到发送者信息: ${sender}，需要刷新会话列表`);
        needRefreshConversationList = true;
      }

      // 根据消息类型创建不同的消息对象
      let newMessage = {
        conversationID: sender,
        sender: senderPerson?.userProfile?.nick || sender,
        content: "",
        time,
        isMe: false,
        avatar: senderPerson?.userProfile?.avatar || "",
        timestamp: timestamp,
        isDateSeparator: false,
        messageType: "text",
        needReadReceipt: msg.needReadReceipt,
        isPeerRead: msg.isPeerRead,
        message: msg,
        msgID: msg.ID,
      };

      // 处理不同类型的消息
      switch (msg.type) {
        case TencentCloudChat.TYPES.MSG_TEXT:
          newMessage.content = msg.payload?.text || "未知内容";
          break;
        case TencentCloudChat.TYPES.MSG_IMAGE:
          newMessage.messageType = "image";
          newMessage.content = "[图片]";
          if (msg.payload?.imageInfoArray?.length > 0) {
            const [thumbnailImage, originalImage] =
              msg.payload.imageInfoArray.reduce(
                (acc, item) => {
                  if (item.type === 1) acc[0] = item;
                  if (item.type === 0) acc[1] = item;
                  return acc;
                },
                [null, null]
              );

            newMessage.imageInfo = {
              smallImageUrl: thumbnailImage?.url || "",
              mediumImageUrl: thumbnailImage?.url || "",
              originalImageUrl: originalImage?.url || "",
              width: originalImage?.width || 200,
              height: originalImage?.height || 200,
              processed: true,
            };
          }
          break;
        case TencentCloudChat.TYPES.MSG_VIDEO:
          newMessage.messageType = "video";
          newMessage.content = "[视频]";
          if (msg.payload) {
            newMessage.videoInfo = {
              videoUrl: msg.payload.videoUrl || "",
              snapshotUrl: msg.payload.snapshotUrl || msg.payload.thumbUrl || "",
              videoSize: msg.payload.videoSize || 0,
              videoSecond: msg.payload.videoSecond || 0,
            };
          }
          break;
        default:
          newMessage.content = "[未知消息类型]";
      }

      // 判断是否是当前聊天会话 - 确保判断逻辑正确
      const isCurrentChat =
        selectedPersonData.value?.userProfile?.userID === sender;
      const shouldAutoRead = isCurrentChat && isAtBottom.value;

      console.log("消息接收判断:", {
        sender,
        selectedPersonID: selectedPersonData.value?.userProfile?.userID,
        isCurrentChat,
        isAtBottom: isAtBottom.value,
        shouldAutoRead,
      });

      // 更新未读计数和已读状态
      if (!shouldAutoRead) {
        // 如果不是当前聊天或不在底部，增加未读数
        const personIndex = conversationList.value.findIndex(
          (p) => p.userProfile.userID === sender
        );
        if (personIndex !== -1) {
          const person = conversationList.value[personIndex];
          // 检查是否是已强制清零且是当前选中的会话
          const isCurrentSelectedAndCleared =
            selectedPersonData.value?.userProfile?.userID === sender &&
            person._forceClearedUnread;

          if (!isCurrentSelectedAndCleared) {
            person.unreadCount = (person.unreadCount || 0) + 1;
            console.log(`增加未读数: ${sender}, 未读数: ${person.unreadCount}`);
          } else {
            console.log(`跳过增加未读数：会话已被强制清零 ${sender}`);
          }
        }
      } else if (isCurrentChat) {
        // 如果是当前聊天且在底部，立即标记为已读
        const conversationID = `C2C${sender}`;
        imStore.clearConversationUnreadCount(conversationID);

        if (newMessage.needReadReceipt && newMessage.msgID) {
          if (!pendingReadReceiptMsgIDs.value.has(newMessage.msgID)) {
            pendingReadReceiptMsgIDs.value.add(newMessage.msgID);
            console.log("准备发送已读回执:", newMessage.msgID);
            setTimeout(() => sendMessageReadReceipts([newMessage]), 500);
          }
        }
      }

      // 如果是当前选中的会话，收集新消息
      if (isCurrentChat) {
        console.log("添加新消息到当前聊天:", newMessage.content);
        newMessages.push(newMessage);
      }
    }
  }

  // 如果需要刷新会话列表，先刷新
  if (needRefreshConversationList) {
    console.log("刷新会话列表...");
    await imStore.getMergedConversationList();
  }

  // 批量更新消息列表
  if (newMessages.length > 0) {
    console.log(`批量添加 ${newMessages.length} 条新消息到当前聊天`);
    messages.value = [...messages.value, ...newMessages];

    // 处理图片消息和滚动位置
    // 只有在不加载历史消息且未禁止自动滚动时才滚动到底部
    if (
      !isLoadingMore.value &&
      !isPrependingHistory.value &&
      !preventAutoScroll.value
    ) {
      console.log("收到新消息，执行滚动");
      scrollToBottomWithImageCheck();
    } else {
      console.log("收到新消息，但跳过滚动（加载历史中或已禁止滚动）");
    }
    updateMessageObserver(
      messageContainer,
      messages,
      pendingReadReceiptMsgIDs,
      sendMessageReadReceipts
    );
  }

  // 拉取自己发送的消息的已读状态
  const myMessages = messages.value.filter(
    (msg) => msg.isMe && msg.needReadReceipt && msg.message
  );
  if (myMessages.length > 0) {
    // 调用获取已读回执的方法
    pullMessageReadReceipts(myMessages.map((msg) => msg.message));
  }

  // 防抖处理最终的UI更新
  messageReceivedTimeout = setTimeout(() => {
    // 最后再次刷新会话列表，确保列表状态正确
    if (!needRefreshConversationList) {
      imStore.getMergedConversationList().catch(console.error);
    }
  }, 50);
};

// 添加滚动相关的状态
const lastScrollTop = ref(0);
const lastScrollTime = ref(Date.now());
const scrollVelocity = ref(0);
const isScrollingUp = ref(false);
const scrollRAF = ref(null); // 用于requestAnimationFrame
const isScrolling = ref(false); // 是否正在滚动
const scrollTimeout = ref(null); // 用于滚动结束检测

// 添加缺失的 preventAutoScroll 变量
const preventAutoScroll = ref(false);

// 优化的滚动处理函数
const handleScrollAction = () => {
  const container = messageContainer.value;
  if (!container) return;

  // 计算基本滚动数据
  const currentScrollTop = container.scrollTop;
  const currentTime = Date.now();
  const timeDiff = currentTime - lastScrollTime.value;
  const scrollDiff = currentScrollTop - lastScrollTop.value;

  // 只在滚动发生变化时更新速度
  if (scrollDiff !== 0) {
    scrollVelocity.value = Math.abs(scrollDiff / timeDiff);
    isScrollingUp.value = scrollDiff < 0;
  }

  // 更新记录值
  lastScrollTop.value = currentScrollTop;
  lastScrollTime.value = currentTime;

  // 检查是否需要加载更多消息
  if (isLoadingMore.value || isHistoryCompleted.value) return;

  // 使用缓存的scrollHeight来优化性能
  const scrollRatio = currentScrollTop / container.scrollHeight;

  // 优化的触发条件判断
  const shouldLoadMore =
    currentScrollTop <= 200 || // 基本条件
    (isScrollingUp.value &&
      scrollVelocity.value > 0.5 &&
      currentScrollTop <= 500) || // 快速滚动
    scrollRatio <= 0.01; // 比例条件

  if (shouldLoadMore) {
    loadMoreMessages();
  }

  // 在底部时处理可见消息
  if (container.scrollHeight - currentScrollTop - container.clientHeight < 1) {
    processVisibleMessages();
  }
};

// 使用requestAnimationFrame优化的滚动处理
const handleScrollRAF = () => {
  if (scrollRAF.value) {
    cancelAnimationFrame(scrollRAF.value);
  }

  scrollRAF.value = requestAnimationFrame(() => {
    handleScrollAction();
    scrollRAF.value = null;
  });

  // 重置滚动结束检测定时器
  if (scrollTimeout.value) {
    clearTimeout(scrollTimeout.value);
  }

  scrollTimeout.value = setTimeout(() => {
    isScrolling.value = false;
    // 滚动结束后的处理
    handleScrollEnd();
  }, 150);
};

// 滚动结束后的处理
const handleScrollEnd = () => {
  const container = messageContainer.value;
  if (!container) return;

  // 如果停在接近顶部的位置，确保加载更多消息
  if (
    container.scrollTop <= 500 &&
    !isLoadingMore.value &&
    !isHistoryCompleted.value
  ) {
    loadMoreMessages();
  }
};

// 优化后的滚动事件监听函数
const handleScroll = () => {
  if (!isScrolling.value) {
    isScrolling.value = true;
  }
  handleScrollRAF();
};

// 优化loadMoreMessages函数
const loadMoreMessages = async () => {
  if (
    !selectedPersonData.value ||
    isLoadingMore.value ||
    isHistoryCompleted.value
  )
    return;

  try {
    isLoadingMore.value = true;
    const conversationID = `C2C${selectedPersonData.value.userProfile.userID}`;

    // 记录当前滚动位置和高度
    const container = messageContainer.value;
    if (!container) {
      isLoadingMore.value = false;
      return;
    }

    const oldScrollHeight = container.scrollHeight;
    const oldScrollTop = container.scrollTop;
    const oldFirstMessage = messages.value[0]; // 记录第一条消息，用于后续定位

    // 获取更多消息
    const result = await imStore.getMessageList(
      conversationID,
      nextReqMessageID.value
    );

    // 更新状态
    nextReqMessageID.value = result.nextReqMessageID;
    isHistoryCompleted.value = result.isCompleted;

    // 使用Set优化去重过程
    const existingMessageIds = new Set(messages.value.map((m) => m.msgID));
    const newMessages = result.messages.filter(
      (m) => !existingMessageIds.has(m.msgID)
    );

    if (newMessages.length > 0) {
      // 更新消息列表前记录容器高度
      const beforeHeight = container.scrollHeight;

      // 批量更新消息列表
      messages.value = [...newMessages, ...messages.value];

      // 等待DOM更新完成
      await nextTick();

      // 找到原来第一条消息的元素
      if (oldFirstMessage) {
        const oldFirstElement = container.querySelector(
          `[data-msg-id="${oldFirstMessage.msgID}"]`
        );
        if (oldFirstElement) {
          // 滚动到原来的第一条消息位置
          oldFirstElement.scrollIntoView();
          // 微调回原来的相对位置
          container.scrollTop -= 50; // 留出一些空间，避免太贴顶
        }
      } else {
        // 如果找不到原来的消息，使用高度差来调整
        const newScrollHeight = container.scrollHeight;
        const heightDifference = newScrollHeight - oldScrollHeight;
        container.scrollTop = oldScrollTop + heightDifference;
      }

      // 处理图片加载
      const imgs = container.querySelectorAll("img");
      if (imgs.length > 0) {
        Promise.all(
          Array.from(imgs).map((img) => {
            if (img.complete) return Promise.resolve();
            return new Promise((resolve) => {
              img.onload = resolve;
              img.onerror = resolve;
            });
          })
        ).then(() => {
          // 图片加载完成后，再次调整到原来的消息位置
          if (oldFirstMessage) {
            const oldFirstElement = container.querySelector(
              `[data-msg-id="${oldFirstMessage.msgID}"]`
            );
            if (oldFirstElement) {
              oldFirstElement.scrollIntoView();
              container.scrollTop -= 50;
            }
          }
        });
      }
    }
  } catch (error) {
    console.error("加载更多历史消息失败:", error);
  } finally {
    isLoadingMore.value = false;
  }
};

// 在组件挂载时初始化
onMounted(async () => {
  // 处理路由参数，自动选中对应会话
  const targetConversationID = route.query.conversationID;
  if (targetConversationID) {
    console.log("目标会话ID:", targetConversationID);

    // 先尝试从会话列表中查找
    const list = conversationList.value;
    let targetConversation = list?.find(
      (item) => String(item.userProfile?.userID) === String(targetConversationID)
    );

    if (targetConversation) {
      console.log("在会话列表中找到目标会话");
      handleSelectPerson(targetConversation);
    } else {
      // 会话列表中没有（可能被刷出500条限制），直接加载会话
      console.log("会话列表中未找到，直接加载会话");
      try {
        // 获取用户资料
        const userProfile = await imStore.getUserProfile(targetConversationID);
        console.log("获取到用户资料:", userProfile);

        // 构建会话对象
        const conversation = {
          conversationID: `C2C${targetConversationID}`,
          type: 'C2C',
          unreadCount: 0,
          lastMessage: null,
          userProfile: {
            userID: targetConversationID,
            nick: userProfile?.nick || targetConversationID,
            avatar: userProfile?.avatar || '',
            selfSignature: {
              gender: userProfile?.gender || '',
              age: userProfile?.age || null
            }
          }
        };

        // 设置选中的会话
        selectedPersonData.value = conversation;
        messages.value = [];
        isHistoryCompleted.value = false;
        nextReqMessageID.value = "";

        // 获取历史消息
        const conversationID = `C2C${targetConversationID}`;
        const result = await imStore.getMessageList(conversationID);
        console.log("获取消息结果:", result);

        if (result.messages && result.messages.length > 0) {
          messages.value = result.messages;
          isHistoryCompleted.value = result.isCompleted;
          nextReqMessageID.value = result.nextReqMessageID;
          await nextTick();
          scrollToBottomOptimized();
        } else {
          isHistoryCompleted.value = true;
        }

        // 清除未读数
        await imStore.clearConversationUnreadCount(conversationID);

        fetchOrderList(); // 获取质量标记状态

      } catch (error) {
        console.error("加载会话失败:", error);
      }
    }
  }

  // 优化滚动事件监听器
  if (messageContainer.value) {
    const container = messageContainer.value;
    container.removeEventListener("scroll", handleScroll);
    container.addEventListener("scroll", handleScroll, {
      passive: true,
      capture: false,
    });
  }
});

// 在组件卸载时清理
onUnmounted(() => {
  // ... 其他现有代码 ...

  if (scrollRAF.value) {
    cancelAnimationFrame(scrollRAF.value);
  }
  if (scrollTimeout.value) {
    clearTimeout(scrollTimeout.value);
  }
  if (messageContainer.value) {
    messageContainer.value.removeEventListener("scroll", handleScroll);
  }
});

// 监听新消息
watch(
  newMessageList,
  (newVal) => {
    console.log("有新消息进来了", newVal);
    // 添加更多的安全检查
    if (newVal && Array.isArray(newVal) && newVal.length > 0) {
      try {
        handleMessageReceived({ data: newVal });
      } catch (error) {
        console.error("处理新消息时出错:", error);
      }
    }
  },
  { deep: true, immediate: true }
);

// 在 script setup 部分添加
const showQuickReplyEdit = ref(false);
const newQuickReply = ref("");
const editingIndex = ref(-1);

// 质量标记相关
const showQualityMarkDialog = ref(false);
const qualityMarkStatus = ref('质量标记');

// 转交会话相关
const showTransferDialog = ref(false);
// 获取职位列表
const fetchOrderList = () => {
  try {
    qualityMarkStatus.value = '质量标记'
    getCustomerOrderList(selectedPersonData.value?.userProfile?.userID)
      .then((res) => {
        if (res.code === 200 && res.data) {
          if (res.data.length > 0) {
            let has = res.data.filter(item => {
              return !!item.qualityMark
            })
            if (has.length >= res.data.length) {
              qualityMarkStatus.value = '已标记'
            }
          }
        } else {
          ElMessage.error(res.msg || '获取职位列表失败')
        }
      }).catch(err => {
        console.error('获取职位列表失败:', err)
      });
  } catch (error) {
    console.error('获取职位列表失败:', error)
  }
}

// 打开质量标记对话框
const openQualityMarkDialog = () => {
  if (!selectedPersonData.value?.userProfile?.userID) {
    ElMessage.warning('请先选择一个会话');
    return;
  }
  showQualityMarkDialog.value = true;
};

// 处理质量标记确认
const handleQualityMarkConfirm = (data) => {
  console.log('质量标记成功:', data);
  // 接口调用已在子组件中完成，这里可以做一些额外的处理
  // 例如：刷新会话列表、更新UI等
  fetchOrderList()
};

// 打开转交对话框
const openTransferDialog = () => {
  if (!selectedPersonData.value?.userProfile?.userID) {
    ElMessage.warning('请先选择一个会话');
    return;
  }
  showTransferDialog.value = true;
};

// 处理转交确认
const handleTransferConfirm = async (data) => {
  console.log('转交成功:', data);
  ElMessage.success(`已成功转交给 ${data.toAccount.nickname}`);

  // 清空当前选中的会话
  selectedPersonData.value = null;
  messages.value = [];

  // 如果需要删除会话，从会话列表中移除
  if (data.shouldRemoveConversation && data.customerAccount) {
    imStore.removeConversationFromList(data.customerAccount);
  } else {
    // 否则刷新会话列表
    await imStore.getMergedConversationList();
  }
};

// 获取常用语列表
const getPhrasesList = async () => {
  const res = await getPhrases();
  quickReplies.value = res.data;
};

// 添加常用语
const addQuickReply = async () => {
  if (newQuickReply.value.trim()) {
    if (editingIndex.value === -1) {
      await addPhrase(newQuickReply.value.trim());
    } else {
      let reply = quickReplies.value.find(
        (item) => item.id == editingIndex.value
      );
      if (reply) {
        await editPhrase(reply.id, newQuickReply.value.trim());
        editingIndex.value = -1;
      }
    }
    await getPhrasesList();
    newQuickReply.value = "";
  }
};

// 编辑常用语
const editQuickReply = (reply) => {
  editingIndex.value = reply.id;
  newQuickReply.value = reply.content;
};

// 删除常用语
const deleteQuickReply = async (reply) => {
  await deletePhrase(reply.id);
  await getPhrasesList();
};

// 使用常用语
const useQuickReply = (reply) => {
  // 直接发送常用语内容，而不是同步到输入框
  sendQuickReply(reply.content);
  showQuickReplyEdit.value = false;
};

const handlePaste = async (event) => {
  event.preventDefault();
  const items = event.clipboardData?.items;
  if (!items) return;

  for (const item of items) {
    if (item.type.indexOf("image") !== -1) {
      const file = item.getAsFile();
      if (file) {
        // 检查文件大小限制 (5MB)
        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
          ElMessage.error("图片大小不能超过5MB");
          return;
        }

        // 创建一个FileReader来读取图片
        const reader = new FileReader();
        reader.onload = (e) => {
          // 创建图片元素
          const img = document.createElement("img");
          img.src = e.target.result;
          img.style.maxWidth = "100px";
          img.style.maxHeight = "100px";
          img.style.margin = "0 4px";
          img.style.verticalAlign = "middle";

          // 将图片插入到光标位置
          const selection = window.getSelection();
          if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            range.insertNode(img);
            // 移动光标到图片后面
            range.setStartAfter(img);
            range.setEndAfter(img);
            selection.removeAllRanges();
            selection.addRange(range);
          } else {
            // 如果没有选区，就追加到末尾
            messageInput.value?.appendChild(img);
          }
        };
        reader.readAsDataURL(file);
      }
    } else if (item.type === "text/plain") {
      // 处理文本粘贴
      const text = await new Promise((resolve) => {
        item.getAsString(resolve);
      });

      // 使用更兼容的方式插入文本，保持换行符
      const selection = window.getSelection();
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.deleteContents();

        // 处理换行符，创建文本节点和br元素
        const lines = text.split("\n");
        for (let i = 0; i < lines.length; i++) {
          if (lines[i]) {
            const textNode = document.createTextNode(lines[i]);
            range.insertNode(textNode);
            range.setStartAfter(textNode);
            range.setEndAfter(textNode);
          }

          // 如果不是最后一行，添加换行符
          if (i < lines.length - 1) {
            const br = document.createElement("br");
            range.insertNode(br);
            range.setStartAfter(br);
            range.setEndAfter(br);
          }
        }

        selection.removeAllRanges();
        selection.addRange(range);
      } else {
        // 如果没有选区，就追加到末尾
        const lines = text.split("\n");
        for (let i = 0; i < lines.length; i++) {
          if (lines[i]) {
            messageInput.value?.appendChild(document.createTextNode(lines[i]));
          }
          if (i < lines.length - 1) {
            messageInput.value?.appendChild(document.createElement("br"));
          }
        }
      }
    }
  }
};

const isDragging = ref(false);

// 处理拖拽进入事件
const handleDragEnter = (e) => {
  e.preventDefault();
  e.stopPropagation();
  // 只有当拖拽到聊天框时才显示拖拽效果
  if (e.target.classList.contains("chat-container")) {
    isDragging.value = true;
  }
};

// 处理拖拽离开事件
const handleDragLeave = (e) => {
  e.preventDefault();
  e.stopPropagation();
  isDragging.value = false;
};

// 处理拖拽悬停事件
const handleDragOver = (e) => {
  e.preventDefault();
  e.stopPropagation();
};

// 处理拖拽放下事件
const handleDrop = async (e) => {
  e.preventDefault();
  e.stopPropagation();
  isDragging.value = false;

  // 如果拖拽到输入框，则不做处理
  if (e.target.classList.contains("message-input")) {
    return;
  }

  const files = e.dataTransfer.files;
  if (files.length > 0) {
    // 只处理图片文件
    const imageFiles = Array.from(files).filter((file) =>
      file.type.startsWith("image/")
    );
    if (imageFiles.length > 0) {
      // 处理每个图片文件
      for (const file of imageFiles) {
        await handleImageUpload(file);
      }
    }
  }
};

onMounted(() => {
  // 监听messages变化，确保所有图片都使用缩略图
  watch(
    messages,
    () => {
      // 避免递归触发
      if (!isProcessingMessages.value) {
        console.log("消息列表发生变化，处理图片");
        processAllMessageImages(messages, isProcessingMessages);
      }
    },
    { deep: true, flush: "post" }
  );

  // 初始检查是否在底部
  setTimeout(() => {
    checkIfAtBottom();
    // 初始化时处理可见消息
    processVisibleMessages();
    // 处理所有消息图片，确保显示缩略图
    processAllMessageImages(messages, isProcessingMessages);
  }, 200);

  getPhrasesList();
  fetchCustomerRemarks();

  // 添加拖拽事件监听
  const chatContainer = document.querySelector(".chat-container");
  if (chatContainer) {
    // 只在有选中会话时添加拖拽事件
    watch(
      selectedPersonData,
      (newVal) => {
        if (newVal) {
          chatContainer.addEventListener("dragenter", handleDragEnter);
          chatContainer.addEventListener("dragleave", handleDragLeave);
          chatContainer.addEventListener("dragover", handleDragOver);
          chatContainer.addEventListener("drop", handleDrop);
        } else {
          chatContainer.removeEventListener("dragenter", handleDragEnter);
          chatContainer.removeEventListener("dragleave", handleDragLeave);
          chatContainer.removeEventListener("dragover", handleDragOver);
          chatContainer.removeEventListener("drop", handleDrop);
        }
      },
      { immediate: true }
    );
  }

  // 监听窗口大小变化
  window.addEventListener("resize", handleResize);

  // 从本地存储恢复置顶状态
  const savedPinned = localStorage.getItem("pinnedConversations");
  if (savedPinned) {
    pinnedConversations.value = new Set(JSON.parse(savedPinned));
  }

  // 定期更新已读状态 - 每15秒检查一次
  readReceiptInterval = setInterval(() => {
    if (selectedPersonData.value) {
      const myMessages = messages.value.filter(
        (msg) =>
          msg.isMe && msg.needReadReceipt && !msg.isPeerRead && msg.message
      );
      if (myMessages.length > 0) {
        pullMessageReadReceipts(myMessages.map((msg) => msg.message));
      }
    }
  }, 15000);

  // 更新消息观察器
  updateMessageObserver(
    messageContainer,
    messages,
    pendingReadReceiptMsgIDs,
    sendMessageReadReceipts
  );
});

onUnmounted(() => {
  // 移除拖拽事件监听
  const chatContainer = document.querySelector(".chat-container");
  if (chatContainer) {
    chatContainer.removeEventListener("dragenter", handleDragEnter);
    chatContainer.removeEventListener("dragleave", handleDragLeave);
    chatContainer.removeEventListener("dragover", handleDragOver);
    chatContainer.removeEventListener("drop", handleDrop);
  }

  // 移除其他事件监听器
  window.removeEventListener("resize", handleResize);
  if (messageContainer.value) {
    messageContainer.value.removeEventListener("scroll", handleScroll);
  }
  if (currentObserver.value) {
    currentObserver.value.disconnect();
  }

  // 清理定时器
  if (readReceiptInterval) {
    clearInterval(readReceiptInterval);
  }
});

// 添加回车发送功能
const handleKeyDown = (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
};

const handleInput = (event) => {
  // 不再需要同步 inputMessage
};

// 在 script setup 部分添加
const handleFileSelect = (event) => {
  if (isLoadingConversation.value) {
    return;
  }

  console.log("文件选择器触发", event);
  const input = event.target;
  if (input.files && input.files.length > 0) {
    console.log("选择的文件:", input.files[0]);
    handleImageUpload(input.files[0]);
  }
};

// 处理视频文件选择
const handleVideoSelect = (event) => {
  if (isLoadingConversation.value) {
    return;
  }

  console.log("视频选择器触发", event);
  const input = event.target;
  if (input.files && input.files.length > 0) {
    console.log("选择的视频:", input.files[0]);
    handleVideoUpload(input.files[0]);
  }
};

// 触发图片上传
const triggerImageUpload = () => {
  const input = document.getElementById('image-upload');
  if (input) {
    input.value = '';
    input.click();
  }
};

// 触发视频上传
const triggerVideoUpload = () => {
  const input = document.getElementById('video-upload');
  if (input) {
    input.value = '';
    input.click();
  }
};

// 在 script setup 部分添加
const isLoadingConversation = ref(false);

// 预留置顶函数接口
const togglePinConversation = async (conversation) => {
  await imStore.pinConversation(
    conversation.conversationID,
    !conversation.isPinned
  );
};

const handleCommand = async (command, conversation, event) => {
  if (command === "pin") {
    await togglePinConversation(conversation);
  } else if (command === "remark") {
    await handleSetRemark(conversation);
  }
};

// 拉取所有客户备注并同步到 store
const fetchCustomerRemarks = async () => {
  try {
    const res = await getCustomerRemarks();
    if (res.code === 200) {
      imStore.setCustomerRemarks(res.data || {});
    }
  } catch (e) {
    console.error("获取客户备注失败:", e);
  }
};

// 设置客户备注
const handleSetRemark = async (conversation) => {
  const userID = conversation?.userProfile?.userID;
  if (!userID) {
    ElMessage.warning("无效的会话");
    return;
  }
  const currentRemark = customerRemarks.value?.[userID] || "";
  try {
    const { value } = await ElMessageBox.prompt("请输入备注名称", "设置备注", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      inputValue: currentRemark,
      inputPlaceholder: "请输入备注（留空则清除备注）",
      inputValidator: (val) => {
        if (val && val.length > 20) return "备注不能超过20个字符";
        return true;
      },
    });
    const remark = (value || "").trim();
    const res = await setCustomerRemark({ customerAccount: userID, remark });
    if (res.code === 200) {
      imStore.updateCustomerRemarkLocal(userID, remark);
      // 同步更新当前选中会话的显示
      if (selectedPersonData.value?.userProfile?.userID === userID) {
        selectedPersonData.value.userProfile.remark = remark;
      }
      ElMessage.success(remark ? "备注设置成功" : "备注已清除");
    } else {
      ElMessage.error(res.msg || "备注设置失败");
    }
  } catch (e) {
    // 用户取消或异常
    if (e && e !== "cancel" && e !== "close") {
      console.error("设置备注失败:", e);
    }
  }
};

// 格式化最后时间 - 缓存优化版本
const timeFormatCache = new Map();
let lastCacheTime = 0;

const formatLastTime = (timestamp) => {
  if (!timestamp) return "未知时间";

  // 使用缓存键，每分钟更新一次缓存
  const currentTime = Date.now();
  const cacheKey = `${timestamp}_${Math.floor(currentTime / 60000)}`;

  if (timeFormatCache.has(cacheKey)) {
    return timeFormatCache.get(cacheKey);
  }

  // 清理旧缓存（每10分钟清理一次）
  if (currentTime - lastCacheTime > 600000) {
    timeFormatCache.clear();
    lastCacheTime = currentTime;
  }

  const messageTime = new Date(timestamp * 1000);
  const diffMs = currentTime - messageTime.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));

  let result;
  if (diffMinutes < 1) result = "刚刚";
  else if (diffMinutes < 60) result = `${diffMinutes}分钟前`;
  else {
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) result = `${diffHours}小时前`;
    else {
      const diffDays = Math.floor(diffHours / 24);
      if (diffDays < 7) result = `${diffDays}天前`;
      else result = messageTime.toLocaleDateString();
    }
  }

  timeFormatCache.set(cacheKey, result);
  return result;
};

// 监听窗口大小变化，重新检查底部状态
const handleResize = () => {
  checkIfAtBottom();
  // 如果在底部且不在加载历史消息，则滚动到底部
  if (
    isAtBottom.value &&
    !isLoadingMore.value &&
    !isPrependingHistory.value &&
    !preventAutoScroll.value
  ) {
    console.log("窗口大小变化，执行滚动");
    scrollToBottom(false);
  }
};

// 监听当前会话变化
watch(
  () => imStore.currentConversation,
  (newConversation) => {
    if (
      newConversation &&
      !isLoadingMore.value &&
      !isPrependingHistory.value &&
      !preventAutoScroll.value
    ) {
      console.log("会话切换，执行滚动");
      scrollToBottomWithImageCheck();
      processAllMessageImages();
    } else if (newConversation) {
      console.log("会话切换，但跳过滚动（加载历史中或已禁止滚动）");
      processAllMessageImages();
    }
  }
);

// 组件卸载时清理
onUnmounted(() => {
  window.removeEventListener("resize", handleResize);
  if (messageContainer.value) {
    messageContainer.value.removeEventListener("scroll", handleScroll);
  }
  if (currentObserver.value) {
    currentObserver.value.disconnect();
  }

  // 清理定时器
  if (readReceiptInterval) {
    clearInterval(readReceiptInterval);
  }
});

// 使用缓存优化未读数计算
let unreadCountCache = null;
let lastConversationListLength = 0;
let lastUnreadCountUpdate = 0;



const totalUnreadCount = computed(() => {
  if (!Array.isArray(conversationList.value)) return 0;

  const currentLength = conversationList.value.length;
  const currentTime = Date.now();

  // 如果列表长度没变且缓存时间未超过1秒，使用缓存
  if (
    unreadCountCache !== null &&
    currentLength === lastConversationListLength &&
    currentTime - lastUnreadCountUpdate < 1000
  ) {
    return unreadCountCache;
  }

  const total = conversationList.value.reduce((sum, conversation) => {
    return sum + (conversation.unreadCount || 0);
  }, 0);

  const result = total > 99 ? "99+" : total;

  // 更新缓存
  unreadCountCache = result;
  lastConversationListLength = currentLength;
  lastUnreadCountUpdate = currentTime;

  return result;
});

// 优化会话列表渲染性能 - 使用计算属性缓存处理后的数据
const processedConversationList = computed(() => {
  if (!Array.isArray(conversationList.value)) return [];

  return conversationList.value.map((conversation) => {
    // 优先使用业务备注，其次使用 IM 昵称
    const userID = conversation.userProfile.userID;
    const remark = customerRemarks.value?.[userID] || "";
    const nick = conversation.userProfile.nick;
    const rawName = remark || nick || userID;
    const displayName = rawName?.length > 15 ? rawName.slice(0, 15) + "..." : rawName;

    // 预处理最后消息显示
    const lastMessageText =
      conversation.lastMessage?.messageForShow ||
      conversation.lastMessage?.payload?.text ||
      "暂无消息";

    // 预处理时间显示
    const timeDisplay = formatLastTime(conversation.lastMessage?.lastTime);

    return {
      ...conversation,
      displayName,
      remark,
      lastMessageText,
      timeDisplay,
      // 添加一个稳定的key用于Vue的diff算法优化
      _renderKey: `${userID}_${conversation.unreadCount}_${conversation.isPinned}_${remark}`,
    };
  });
});

// 虚拟滚动优化 - 当会话列表过长时启用
const VIRTUAL_SCROLL_THRESHOLD = 50; // 超过50个会话启用虚拟滚动
const ITEM_HEIGHT = 70; // 每个会话项的高度
const VISIBLE_COUNT = 10; // 可见区域显示的会话数量

const listContainer = ref(null);
const scrollTop = ref(0);

const visibleConversationList = computed(() => {
  const list = processedConversationList.value;

  // 少于阈值时，显示全部
  if (list.length <= VIRTUAL_SCROLL_THRESHOLD) {
    return list;
  }

  // 计算可见范围
  const startIndex = Math.max(0, Math.floor(scrollTop.value / ITEM_HEIGHT) - 2);
  const endIndex = Math.min(list.length, startIndex + VISIBLE_COUNT + 4);

  return list.slice(startIndex, endIndex).map((item, index) => ({
    ...item,
    _virtualIndex: startIndex + index,
    _offsetTop: (startIndex + index) * ITEM_HEIGHT,
  }));
});

const listHeight = computed(() => {
  return processedConversationList.value.length * ITEM_HEIGHT;
});

const shouldUseVirtualScroll = computed(() => {
  return processedConversationList.value.length > VIRTUAL_SCROLL_THRESHOLD;
});

// 虚拟滚动事件处理 - 防抖优化
let listScrollTimeout = null;
const handleListScroll = (event) => {
  // 立即更新滚动位置，确保响应性
  scrollTop.value = event.target.scrollTop;

  // 防抖处理其他可能的副作用
  if (listScrollTimeout) {
    clearTimeout(listScrollTimeout);
  }

  listScrollTimeout = setTimeout(() => {
    // 这里可以添加滚动完成后的处理逻辑
  }, 50);
};

// 监听会话列表数据变化，清理缓存
watch(conversationList, () => {
  // 当会话列表发生变化时，清理时间格式化缓存
  if (timeFormatCache.size > 100) {
    timeFormatCache.clear();
    lastCacheTime = Date.now();
  }

  // 清理未读数缓存
  unreadCountCache = null;
}, { deep: false }); // 只监听引用变化，不深度监听
</script>

<template>
  <div class="im-container">
    <div class="im-content">
      <!-- 会话列表 -->
      <div class="conversation-list">
        <div class="list-header">
          <span class="header-title">会话列表</span>
        </div>
        <div class="list-content" ref="listContainer" @scroll="handleListScroll">
          <div v-if="processedConversationList.length > 0">
            <!-- 虚拟滚动容器 -->
            <div v-if="shouldUseVirtualScroll" class="virtual-list-container" :style="{ height: listHeight + 'px' }">
              <div v-for="conversation in visibleConversationList" :key="conversation._renderKey"
                class="conversation-item" :class="{
                  active:
                    selectedPersonData?.userProfile.userID ===
                    conversation.userProfile.userID,
                  pinned: conversation.isPinned,
                }" :style="{
                  transform: `translateY(${conversation._offsetTop}px)`,
                  position: 'absolute',
                  width: '100%',
                  height: ITEM_HEIGHT + 'px',
                }" @click="handleSelectPerson(conversation)">
                <div class="avatar">
                  <img :src="conversation.userProfile.avatar" alt="avatar" />
                </div>
                <div class="info">
                  <div class="name-time">
                    <span class="name mr-auto">{{
                      conversation.displayName
                    }}</span>
                    <span class="topTime mr-2" v-if="conversation.isPinned">置顶</span>
                    <span class="time">{{ conversation.timeDisplay }}</span>
                    <el-dropdown trigger="click" @command="
                      (command) =>
                        handleCommand(command, conversation, $event)
                    ">
                      <div class="more-button" @click.stop>
                        <el-icon>
                          <More />
                        </el-icon>
                      </div>
                      <template #dropdown>
                        <el-dropdown-menu>
                          <el-dropdown-item :command="'pin'">
                            <el-icon>
                              <Star />
                            </el-icon>
                            <span>{{
                              conversation.isPinned ? "取消置顶" : "置顶"
                            }}</span>
                          </el-dropdown-item>
                          <el-dropdown-item :command="'remark'">
                            <el-icon>
                              <Edit />
                            </el-icon>
                            <span>{{ conversation.remark ? "修改备注" : "设置备注" }}</span>
                          </el-dropdown-item>
                        </el-dropdown-menu>
                      </template>
                    </el-dropdown>
                  </div>
                  <div class="info-bottom">
                    <span class="email">{{
                      conversation.lastMessageText
                    }}</span>
                    <el-badge v-if="conversation.unreadCount" :value="conversation.unreadCount" class="unread-badge" />
                  </div>
                </div>
              </div>
            </div>

            <!-- 普通列表渲染（会话数量较少时） -->
            <div v-else>
              <div v-for="conversation in processedConversationList" :key="conversation._renderKey"
                class="conversation-item" :class="{
                  active:
                    selectedPersonData?.userProfile.userID ===
                    conversation.userProfile.userID,
                  pinned: conversation.isPinned,
                }" @click="handleSelectPerson(conversation)">
                <div class="avatar">
                  <img :src="conversation.userProfile.avatar" alt="avatar" />
                </div>
                <div class="info">
                  <div class="name-time">
                    <span class="name mr-auto">{{
                      conversation.displayName
                    }}</span>
                    <span class="topTime mr-2" v-if="conversation.isPinned">置顶</span>
                    <span class="time">{{ conversation.timeDisplay }}</span>
                    <el-dropdown trigger="click" @command="
                      (command) =>
                        handleCommand(command, conversation, $event)
                    ">
                      <div class="more-button" @click.stop>
                        <el-icon>
                          <More />
                        </el-icon>
                      </div>
                      <template #dropdown>
                        <el-dropdown-menu>
                          <el-dropdown-item :command="'pin'">
                            <el-icon>
                              <Star />
                            </el-icon>
                            <span>{{
                              conversation.isPinned ? "取消置顶" : "置顶"
                            }}</span>
                          </el-dropdown-item>
                          <el-dropdown-item :command="'remark'">
                            <el-icon>
                              <Edit />
                            </el-icon>
                            <span>{{ conversation.remark ? "修改备注" : "设置备注" }}</span>
                          </el-dropdown-item>
                        </el-dropdown-menu>
                      </template>
                    </el-dropdown>
                  </div>
                  <div class="info-bottom">
                    <span class="email">{{
                      conversation.lastMessageText
                    }}</span>
                    <el-badge v-if="conversation.unreadCount" :value="conversation.unreadCount" class="unread-badge" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="empty-list">
            <el-empty description="欢迎使用杭州轻职科技招聘系统" :image-size="100" />
          </div>
        </div>
      </div>

      <!-- 聊天窗口 -->
      <div class="chat-window">
        <!-- 聊天头部 -->
        <div class="chat-header">
          <div class="header-left" v-if="selectedPersonData">
            <div class="header-info">
              <div class="header-name">
                {{ customerRemarks?.[selectedPersonData.userProfile.userID]
                  || selectedPersonData.userProfile.remark
                  || selectedPersonData.userProfile.nick }}
              </div>
              <div class="header-meta">
                <!-- <span v-if="selectedPersonData.userProfile.selfSignature?.gender">{{
                  selectedPersonData.userProfile.selfSignature.gender
                }}</span> -->
                <!-- <span v-if="selectedPersonData.userProfile.selfSignature?.age">·
                  {{ selectedPersonData.userProfile.selfSignature.age }}岁</span> -->
                <span v-if="selectedPersonData.userProfile.phone">{{ selectedPersonData.userProfile.phone }}</span>
                <!-- <span v-if="selectedPersonData.userProfile.remark" class="remark-text">
                  · {{ selectedPersonData.userProfile.remark }}
                </span> -->
              </div>
            </div>
          </div>
          <div class="header-left" v-else>
            <span class="header-name">欢迎使用杭州轻职科技招聘系统</span>
          </div>
          <div class="header-right">
            <!-- 转交按钮 -->
            <el-button v-if="selectedPersonData" type="primary" @click="openTransferDialog" :icon="Switch">
              转交
            </el-button>
          </div>
        </div>

        <!-- 聊天内容 -->

        <div class="chat-container" :class="{ dragging: isDragging }">
          <div class="chat-messages" ref="messageContainer" @scroll="handleScroll">
            <template v-if="selectedPersonData">
              <!-- 加载更多按钮 -->
              <!-- <div
                v-if="!isHistoryCompleted && messages.length > 0"
                class="load-more-btn"
              >
                <el-button
                  size="small"
                  @click="loadMoreMessages"
                  :disabled="isLoadingMore"
                >
                  加载更多历史消息
                </el-button>
              </div> -->

              <!-- 加载更多历史消息状态 -->
              <div v-if="isLoadingMore" class="loading-more">
                <el-icon class="is-loading">
                  <Loading />
                </el-icon>
                正在加载...
              </div>

              <!-- 消息列表 -->
              <template v-for="(message, index) in messagesWithDateSeparator" :key="index">
                <!-- 日期分隔线 -->
                <div v-if="message.isDateSeparator" class="date-separator">
                  <div class="date-line"></div>
                  <span class="date-text">{{ message.content }}</span>
                  <div class="date-line"></div>
                </div>
                <!-- 正常消息 -->
                <div v-else :class="[
                  'message-item',
                  message.isMe ? 'message-right' : 'message-left',
                ]" :data-msg-id="message.msgID" :data-need-read-receipt="message.needReadReceipt"
                  :data-is-peer-read="message.isPeerRead">
                  <el-avatar :size="32" :src="message.avatar" class="message-avatar" />
                  <div class="message-content">
                    <div class="message-info">
                      <span class="sender-name">{{ message.sender }}</span>
                      <span class="message-time">{{ message.time }}</span>
                      <span class="message-status status-sending" v-if="message.status === 'sending'">发送中</span>
                      <span class="message-status status-failed" v-else-if="message.status === 'failed'">发送失败</span>
                      <span class="message-status status-sent" v-else-if="message.isMe">已发送</span>
                    </div>
                    <!-- 根据消息类型显示不同内容 -->
                    <div class="message-text">
                      <!-- 文本消息 -->
                      <template v-if="
                        !message.messageType || message.messageType === 'text'
                      ">
                        <div class="text-content" v-html="message.content.replace(/\n/g, '<br>')"></div>
                      </template>

                      <!-- 图片消息 -->
                      <template v-else-if="
                        message.messageType === 'image' && message.imageInfo
                      ">
                        <div class="image-message">
                          <el-image class="message-image" :src="message.imageInfo.localThumbnailUrl ||
                            message.imageInfo.mediumImageUrl
                            " hide-on-click-modal :preview-src-list="[
                              message.imageInfo.originalImageUrl,
                            ]" :initial-index="0" :preview-teleported="true" fit="contain" draggable="true" />
                          <div class="loading-overlay" v-if="message.status === 'sending'">
                            <el-icon class="loading-icon">
                              <Loading />
                            </el-icon>
                          </div>
                          <div class="failed-overlay" v-if="message.status === 'failed'">
                            <el-icon class="failed-icon" @click="() => resendMessage(message)">
                              <WarningFilled />
                            </el-icon>
                          </div>
                        </div>
                      </template>

                      <!-- 视频消息 -->
                      <template v-else-if="
                        message.messageType === 'video' && message.videoInfo
                      ">
                        <div class="video-message">
                          <video class="message-video" :src="message.videoInfo.videoUrl"
                            :poster="message.videoInfo.snapshotUrl" controls preload="metadata" @loadedmetadata="() => {
                              if (!isLoadingMore && !isPrependingHistory && !preventAutoScroll) {
                                nextTick(() => scrollToBottom(false));
                              }
                            }"></video>
                          <div class="loading-overlay" v-if="message.status === 'sending'">
                            <el-icon class="loading-icon">
                              <Loading />
                            </el-icon>
                          </div>
                          <div class="failed-overlay" v-if="message.status === 'failed'">
                            <el-icon class="failed-icon" @click="() => resendMessage(message)">
                              <WarningFilled />
                            </el-icon>
                          </div>
                        </div>
                      </template>

                      <!-- 联系方式卡片消息 -->
                      <template v-else-if="
                        message.messageType === 'contactCard' && message.contactCardInfo
                      ">
                        <div class="contact-card-message">
                          <div class="card-header">
                            <div class="card-info">
                              <div class="card-name">{{ message.contactCardInfo.name }}</div>
                              <div class="card-type">{{ message.contactCardInfo.contactType }}</div>
                            </div>
                          </div>
                          <div class="card-contact">
                            <span class="contact-label">联系方式：</span>
                            <span class="contact-value">{{ message.contactCardInfo.contact }}</span>
                          </div>
                          <el-image v-if="message.contactCardInfo.imageUrl" :src="message.contactCardInfo.imageUrl"
                            class="card-qrcode" fit="contain" :preview-src-list="[message.contactCardInfo.imageUrl]"
                            :initial-index="0" :preview-teleported="true" />
                          <div class="card-description" v-if="message.contactCardInfo.description">
                            {{ message.contactCardInfo.description }}
                          </div>
                        </div>
                      </template>

                      <!-- 其他类型消息 -->
                      <template v-else>
                        {{ message.content }}
                      </template>
                    </div>

                    <span class="isRead" v-if="
                      message.isMe &&
                      message.isPeerRead &&
                      message.needReadReceipt
                    ">已读</span>
                    <span class="noRead" v-else-if="
                      message.isMe &&
                      !message.isPeerRead &&
                      message.needReadReceipt
                    ">未读</span>
                  </div>
                </div>
              </template>
            </template>
            <div v-else class="empty-chat-state">
              <el-empty description="请选择一个会话" />
            </div>
          </div>

          <div class="connect-box" v-if="selectedPersonData">
            <div class="connect-top">
              <div class="upload-buttons">
                <!-- 图片上传 -->
                <div class="upload-item">
                  <input type="file" id="image-upload" accept="image/*" class="file-input" @change="handleFileSelect"
                    @click="(e) => (e.target.value = '')" />
                  <div class="upload-icon-wrapper" @click="triggerImageUpload" title="发送图片">
                    <img :src="picture" class="upload-icon" alt="上传图片" />
                  </div>
                </div>

                <!-- 视频上传 -->
                <div class="upload-item">
                  <input type="file" id="video-upload" accept="video/*" class="file-input" @change="handleVideoSelect"
                    @click="(e) => (e.target.value = '')" />
                  <div class="upload-icon-wrapper" @click="triggerVideoUpload" title="发送视频">
                    <svg class="upload-icon video-icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M912 302.3L784 376V224c0-35.3-28.7-64-64-64H128c-35.3 0-64 28.7-64 64v576c0 35.3 28.7 64 64 64h592c35.3 0 64-28.7 64-64V648l128 73.7c21.3 12.3 48-3.1 48-27.6V330c0-24.6-26.7-40-48-27.7zM712 792H136V232h576v560zm176-167l-104-59.8V458.9L888 399v226z"
                        fill="currentColor" />
                    </svg>
                  </div>
                </div>
                <el-popover v-model:visible="showQuickReplyEdit" placement="top-start" :width="300" trigger="click">
                  <template #reference>
                    <img :src="phrases" class="connect-icon" />
                  </template>
                  <template #default>
                    <div class="quick-reply-popover">
                      <div class="quick-reply-header">
                        <span>常用语管理</span>
                      </div>
                      <div class="quick-reply-list" v-if="quickReplies.length > 0">
                        <div v-for="(reply, index) in quickReplies" :key="index" class="quick-reply-item">
                          <div class="quick-reply-content" @click="useQuickReply(reply)">
                            {{ reply.content }}
                          </div>
                          <div class="quick-reply-actions">
                            <el-button type="primary" link @click="editQuickReply(reply)">
                              <el-icon>
                                <Edit />
                              </el-icon>
                            </el-button>
                            <el-button type="danger" link @click="deleteQuickReply(reply)">
                              <el-icon>
                                <Delete />
                              </el-icon>
                            </el-button>
                          </div>
                        </div>
                      </div>

                      <el-empty description="暂无常用语，请添加" v-else class="quick-reply-empty" />
                      <div class="quick-reply-input">
                        <el-input type="textarea" v-model="newQuickReply" maxlength="100" :placeholder="editingIndex === -1 ? '添加新常用语' : '编辑常用语'
                          " :autosize="{ minRows: 3, maxRows: 3 }" resize="none" @keyup.enter="addQuickReply" />
                        <div class="input-footer">
                          <el-button type="primary" @click="addQuickReply" :disabled="!newQuickReply.trim()">
                            {{ editingIndex === -1 ? "添加" : "保存" }}
                          </el-button>
                        </div>
                      </div>
                    </div>
                  </template>
                </el-popover>
              </div>
            </div>
            <div ref="messageInput" contenteditable="true" class="message-input" placeholder="请输入消息..."
              @paste="handlePaste" @keydown="handleKeyDown" @input="handleInput" @drop.prevent></div>
            <div class="bottom-box">
              <div class="left-actions">
                <el-button type="primary" link @click="openQualityMarkDialog" class="quality-mark-btn"
                  :disabled="'已标记' == qualityMarkStatus">
                  <el-icon>
                    <Edit />
                  </el-icon>
                  {{ qualityMarkStatus }}
                </el-button>
              </div>
              <div class="right-actions">
                <div class="enter-box">按Enter键发送</div>
                <div class="send-btn" @click="sendMessage()">发送</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 质量标记对话框 -->
    <QualityMarkDialog v-model="showQualityMarkDialog" :user-id="selectedPersonData?.userProfile?.userID"
      @confirm="handleQualityMarkConfirm" />

    <!-- 转交会话对话框 -->
    <TransferConversationDialog v-model="showTransferDialog"
      :customer-im-account="selectedPersonData?.userProfile?.userID"
      :conversation-i-d="selectedPersonData?.conversationID" @confirm="handleTransferConfirm" />
  </div>
</template>

<style lang="scss" scoped>
.im-container {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  height: 800px;
  overflow: hidden;
  padding: 20px;
}

.im-content {
  width: 100%;
  max-width: 1600px;
  height: 760px;
  display: flex;
  background: var(--bg-color);
  border-radius: 24px;
  overflow: hidden;
  position: relative;
  box-shadow: var(--box-shadow);
}

// 会话列表样式
.conversation-list {
  width: 360px;
  height: 100%;
  background: var(--bg-color);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  transition: width 0.3s ease;

  @media (max-width: 1600px) {
    width: 320px;
  }

  @media (max-width: 1440px) {
    width: 300px;
  }

  .list-header {
    padding: 28px 32px;
    height: 80px;
    border-bottom: 1px solid var(--border-color);
    background: white;
    position: sticky;
    top: 0;
    z-index: 1;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 8px;

    @media (max-width: 1440px) {
      padding: 24px 28px;
    }

    .header-title {
      font-size: 20px;
      font-weight: 600;
      color: var(--text-primary);

      @media (max-width: 1440px) {
        font-size: 18px;
      }
    }

    .unread-badge {
      :deep(.el-badge__content) {
        background-color: var(--el-color-danger);
        border: none;
        height: 18px;
        padding: 0 6px;
        border-radius: 9px;
        font-size: 12px;
        font-weight: normal;
        line-height: 18px;
        transform: translateY(-2px);
      }
    }
  }

  .list-content {
    flex: 1;
    overflow-y: auto;
    padding: 16px 0;
    height: calc(100% - 80px);
    position: relative;

    &::-webkit-scrollbar {
      width: 12px;
    }

    &::-webkit-scrollbar-thumb {
      background: var(--border-color);
      border-radius: 4px;
      transition: background-color 0.3s ease;

      &:hover {
        background: var(--el-text-color-secondary);
      }
    }

    &::-webkit-scrollbar-track {
      background: transparent;
      border-radius: 4px;
    }

    .virtual-list-container {
      position: relative;
      overflow: hidden;
    }
  }

  .conversation-item {
    display: flex;
    padding: 8px 10px; // 进一步减小 padding
    cursor: pointer;
    transition: all 0.3s ease;
    border-left: 3px solid transparent;
    position: relative;

    &:hover {
      background: var(--bg-gray);
    }

    &.active {
      background: var(--primary-lighter);
      border-left-color: var(--primary-color);

      &::after {
        content: "";
        position: absolute;
        right: 0;
        top: 50%;
        transform: translateY(-50%);
        border: 6px solid transparent;
        border-right-color: var(--bg-gray);
      }

      .name {
        color: var(--primary-color) !important;
      }
    }

    .avatar {
      width: 38px; // 进一步减小头像尺寸
      height: 38px; // 进一步减小头像尺寸
      margin-right: 8px; // 进一步减小右边距
      flex-shrink: 0;

      @media (max-width: 1440px) {
        width: 36px; // 进一步减小头像尺寸
        height: 36px; // 进一步减小头像尺寸
        margin-right: 8px; // 保持或微调
      }

      img {
        width: 100%;
        height: 100%;
        border-radius: 16px;
        object-fit: cover;
        border: 1px solid var(--border-color);
        transition: all 0.3s ease;
      }
    }

    .info {
      flex: 1;
      overflow: hidden;
      padding-top: 1px; // 进一步减小上内边距

      .name-time {
        display: flex;
        margin-bottom: 4px; // 进一步减小下外边距
        align-items: center;

        .name {
          font-weight: 600;
          color: var(--text-primary);
          font-size: 13px; // 进一步减小字体大小
          transition: all 0.3s ease;

          @media (max-width: 1440px) {
            font-size: 12px; // 进一步减小字体大小
          }
        }

        .time {
          font-size: 10px; // 进一步减小字体大小
          color: var(--text-secondary);
        }

        .topTime {
          font-size: 10px;
          color: var(--el-color-primary);
          background: var(--el-color-primary-light-8);
          padding: 1px 4px;
          border-radius: 2px;
          font-weight: normal;
          margin-left: 10px;
        }
      }

      .info-bottom {
        display: flex;
        align-items: center;
        justify-content: space-between;

        .email {
          overflow: hidden;
          font-size: 10px; // 进一步减小字体大小
          color: var(--el-text-color-secondary);
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .unread-badge {
          :deep(.el-badge__content) {
            border: none;
          }
        }
      }
    }

    .more-button {
      cursor: pointer;
      padding: 6px;
      border-radius: 6px;
      transition: all 0.3s ease;

      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: center;

      .el-icon {
        font-size: 16px;

        transition: all 0.3s ease;
      }
    }
  }
}

// 聊天窗口样式
.chat-window {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--bg-gray);
  min-width: 0;
  position: relative;

  .chat-header {
    height: 80px;
    padding: 20px 40px;
    background: white;
    border-bottom: 1px solid var(--border-color);
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: sticky;
    top: 0;
    z-index: 1;
    flex-shrink: 0;

    @media (max-width: 1440px) {
      padding: 20px 32px;
      height: 72px;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 16px;

      .header-avatar {
        width: 48px;
        height: 48px;
        border-radius: 16px;
        object-fit: cover;
        border: 1px solid var(--border-color);
        background: #f5f7fa;

        @media (max-width: 1440px) {
          width: 40px;
          height: 40px;
        }
      }

      .header-info {
        display: flex;
        flex-direction: column;
        gap: 4px;

        .header-name {
          font-size: 18px;
          font-weight: 600;
          color: var(--text-primary);

          @media (max-width: 1440px) {
            font-size: 16px;
          }
        }

        .header-meta {
          font-size: 13px;
          color: var(--text-secondary);
          display: flex;
          gap: 8px;
          flex-wrap: wrap;

          @media (max-width: 1440px) {
            font-size: 12px;
          }
        }
      }
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }
  }

  .chat-container {
    flex: 1;
    height: calc(100% - 240px);
    display: flex;
    flex-direction: column;
    background-color: #fff;

    .chat-messages {
      flex: 1;
      padding: 16px;
      overflow-y: auto;
      overflow-x: hidden;
      border-bottom: 1px solid var(--art-border-color);

      @media (max-width: 1440px) {
        padding: 12px;
      }

      /* 加载更多按钮样式 */
      .load-more-btn {
        display: flex;
        justify-content: center;
        padding: 10px 0;
        margin-bottom: 10px;

        :deep(.el-button) {
          font-size: 13px;
          height: 32px;
          padding: 0 16px;
          border-radius: 16px;
          background: var(--el-color-primary-light-9);
          border-color: var(--el-color-primary-light-7);
          color: var(--el-color-primary);

          &:hover {
            background: var(--el-color-primary-light-8);
            border-color: var(--el-color-primary-light-6);
          }

          &:active {
            background: var(--el-color-primary-light-7);
            border-color: var(--el-color-primary-light-5);
          }

          &.is-disabled {
            background: var(--el-fill-color-light);
            border-color: var(--el-border-color-lighter);
            color: var(--el-text-color-placeholder);
          }
        }
      }

      /* 加载中状态样式 */
      .loading-more {
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 10px 0;
        margin-bottom: 10px;
        color: var(--el-text-color-secondary);
        font-size: 14px;

        .el-icon {
          margin-right: 5px;
          animation: rotating 2s linear infinite;
        }

        @keyframes rotating {
          0% {
            transform: rotate(0deg);
          }

          100% {
            transform: rotate(360deg);
          }
        }
      }

      .date-separator {
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 20px 0;

        .date-line {
          flex: 1;
          height: 1px;
          background-color: var(--el-border-color-lighter);
        }

        .date-text {
          padding: 0 15px;
          font-size: 13px;
          color: var(--el-text-color-secondary);
        }
      }

      &::-webkit-scrollbar {
        width: 5px !important;
      }

      .message-item {
        display: flex;
        flex-direction: row;
        gap: 8px;
        align-items: flex-start;
        width: 100%;
        margin-bottom: 30px;

        @media (max-width: 1440px) {
          margin-bottom: 24px;
        }

        .message-text {
          font-size: 14px;
          color: var(--art-gray-900);
          border-radius: 6px;
          white-space: pre-wrap; // 保持空白符序列，允许换行
          word-break: break-all; // 允许在单词内换行

          @media (max-width: 1440px) {
            font-size: 13px;
          }

          .text-content {
            line-height: 1.5;
            word-break: break-word;
            white-space: normal;
          }
        }

        &.message-left {
          justify-content: flex-start;

          .message-content {
            align-items: flex-start;

            .message-info {
              flex-direction: row;
            }

            .message-text {
              background-color: #f1f1f4;
            }
          }
        }

        &.message-right {
          flex-direction: row-reverse;

          .message-content {
            align-items: flex-end;

            .message-info {
              flex-direction: row-reverse;
            }

            .message-text {
              background-color: var(--el-color-primary-light-9);
            }
          }
        }

        .message-avatar {
          flex-shrink: 0;
        }

        .message-content {
          display: flex;
          flex-direction: column;
          max-width: 70%;

          @media (max-width: 1440px) {
            max-width: 75%;
          }

          .message-info {
            display: flex;
            gap: 8px;
            margin-bottom: 4px;
            font-size: 12px;

            .message-time {
              color: var(--el-text-color-secondary);
            }

            .sender-name {
              font-weight: 500;
            }

            .message-status {
              font-size: 12px;
              color: var(--el-text-color-secondary);

              &.status-read {
                color: var(--el-color-success);
              }

              &.status-sent {
                color: var(--el-text-color-secondary);
              }

              &.status-sending {
                color: var(--el-color-warning);
              }

              &.status-failed {
                color: var(--el-color-danger);
              }
            }
          }

          .message-text {
            padding: 10px 14px;
            line-height: 1.4;

            @media (max-width: 1440px) {
              padding: 8px 12px;
            }
          }
        }
      }

      .empty-chat-state {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;

        :deep(.el-empty__image) {
          width: 120px;
        }

        :deep(.el-empty__description) {
          margin-top: 20px;
          font-size: 16px;
          color: var(--el-text-color-secondary);
        }
      }
    }
  }
}

.empty-list {
  display: flex;
  align-items: center;
  justify-content: center;
  height: calc(100% - 120px);
}

.isRead {
  margin-top: 6px;
  color: var(--el-color-gray-500);
  font-size: 12px;
}

.noRead {
  margin-top: 6px;
  color: var(--el-color-primary);
  font-size: 12px;
}

.connect-box {
  background: var(--el-bg-color);
  border-radius: var(--el-border-radius-base);
  box-shadow: var(--el-box-shadow-light);
  padding: 16px;
  margin-top: 16px;

  @media (max-width: 1440px) {
    padding: 12px;
    margin-top: 12px;
  }

  .connect-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--el-border-color-lighter);

    .upload-buttons {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .upload-item {
      position: relative;

      .file-input {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        opacity: 0;
        cursor: pointer;
        z-index: -1;
      }

      .upload-icon-wrapper {
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        border-radius: 6px;
        transition: all 0.3s ease;
        background-color: var(--el-fill-color-light);

        &:hover {
          background-color: var(--el-color-primary-light-9);
          transform: translateY(-2px);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

          // .upload-icon {
          //   filter: brightness(0) saturate(100%) invert(47%) sepia(89%) saturate(1345%) hue-rotate(194deg) brightness(98%) contrast(101%);
          // }

          // .video-icon {
          //   color: var(--el-color-primary);
          // }
        }

        &:active {
          transform: translateY(0);
        }

        .upload-icon {
          width: 18px;
          height: 18px;
          transition: all 0.3s ease;
          display: block;
        }

        .video-icon {
          color: var(--el-text-color-regular);
          transition: all 0.3s ease;
        }
      }
    }

    >div:first-child {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .upload-file {
      position: relative;
      cursor: pointer;
      width: 20px;
      height: 20px;

      .file-input {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        opacity: 0;
        cursor: pointer;
      }
    }

    .connect-icon {
      width: 20px;
      height: 20px;
      cursor: pointer;
      transition: all 0.3s ease;

      &:hover {
        transform: scale(1.1);
      }
    }
  }
}

.choose-box {
  display: flex;
  gap: 8px;

  .choose-item {
    padding: 6px 16px;
    border-radius: var(--el-border-radius-base);
    background: var(--el-fill-color-lighter);
    color: var(--el-text-color-regular);
    cursor: pointer;
    transition: all 0.3s;
    font-size: var(--el-font-size-base);

    &:hover {
      background: var(--el-fill-color-dark);
    }
  }
}

.message-input {
  width: 100%;
  min-height: 100px;
  max-height: 200px;
  padding: 8px 12px;
  border: 1px solid var(--el-border-color);
  border-radius: var(--el-border-radius-base);
  margin: 12px 0;
  outline: none;
  font-size: var(--el-font-size-base);
  line-height: 1.5;
  color: var(--el-text-color-regular);
  overflow-y: auto;
  resize: none;
  font-family: inherit;
  background-color: white;

  @media (max-width: 1440px) {
    min-height: 80px;
    max-height: 160px;
    font-size: var(--el-font-size-small);
  }

  &:focus {
    border-color: var(--el-color-primary);
  }

  &:empty:before {
    content: attr(placeholder);
    color: var(--el-text-color-placeholder);
    position: absolute;
    pointer-events: none;
  }

  img {
    max-width: 100px;
    max-height: 100px;
    vertical-align: middle;
    margin: 0 4px;
  }
}

.bottom-box {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .left-actions {
    display: flex;
    align-items: center;
    gap: 12px;

    .quality-mark-btn {
      font-size: var(--el-font-size-base);
      padding: 8px 12px;

      @media (max-width: 1440px) {
        font-size: var(--el-font-size-small);
        padding: 6px 10px;
      }
    }
  }

  .right-actions {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .enter-box {
    color: var(--el-text-color-secondary);
    font-size: var(--el-font-size-extra-small);
  }

  .send-btn {
    padding: 8px 20px;
    background: var(--el-color-primary);
    color: var(--el-color-white);
    border-radius: var(--el-border-radius-base);
    cursor: pointer;
    transition: all 0.3s;
    font-size: var(--el-font-size-base);

    @media (max-width: 1440px) {
      padding: 6px 16px;
      font-size: var(--el-font-size-small);
    }

    &:hover {
      background: var(--el-color-primary-light-3);
    }

    &.active {
      background: var(--el-color-primary);
    }
  }
}

.quick-reply-popover {
  .quick-reply-header {
    font-size: var(--el-font-size-medium);
    font-weight: bold;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--el-border-color-lighter);
    color: var(--el-text-color-primary);
  }

  .quick-reply-list {
    max-height: 240px;
    overflow-y: auto;
    margin-bottom: 12px;
    padding-right: 4px;

    &::-webkit-scrollbar {
      width: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: var(--el-border-color-lighter);
      border-radius: 2px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    .quick-reply-item {
      display: flex;
      align-items: center;
      padding: 8px 12px;
      border-radius: var(--el-border-radius-base);
      margin-bottom: 8px;
      background: var(--el-fill-color-lighter);
      transition: all 0.3s ease;

      &:hover {
        background: var(--el-fill-color-dark);
        transform: translateX(4px);

        .quick-reply-actions {
          opacity: 1;
        }
      }

      .quick-reply-content {
        flex: 1;
        font-size: var(--el-font-size-base);
        color: var(--el-text-color-regular);
        cursor: pointer;
        margin-right: 8px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        line-height: 1.5;
      }

      .quick-reply-actions {
        display: flex;
        gap: 4px;
        opacity: 0.4;
      }
    }
  }

  .quick-reply-input {
    margin-top: 12px;

    .input-footer {
      display: flex;
      justify-content: flex-end;
      margin-top: 8px;
    }
  }
}

.chat-container {
  position: relative;
  transition: all 0.3s ease;
}

.chat-container.dragging {
  background-color: rgba(0, 0, 0, 0.05);
  border: 2px dashed #409eff;
}

.chat-container.dragging::after {
  content: "松开鼠标发送图片";
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 14px;
  pointer-events: none;
}

// 响应式布局
@media (max-width: 1600px) {
  .im-container {
    padding: 16px;
  }

  .im-content {
    height: 760px;
  }
}

@media (max-width: 1440px) {
  .im-container {
    padding: 12px;
  }

  .im-content {
    height: 760px;
  }
}

.image-message {
  position: relative;
  display: inline-block;
  max-width: 100px; // 从140px减小到100px
  border-radius: 8px;
  overflow: hidden;
  background-color: var(--el-fill-color-lighter);

  @media (max-width: 1440px) {
    max-width: 90px; // 从120px减小到90px
  }

  .message-image {
    display: block;
    width: 100%;
    max-height: 140px; // 从180px减小到140px
    border-radius: 8px;

    :deep(.el-image__inner) {
      object-fit: cover;
      max-height: 140px; // 从180px减小到140px
      width: 100%;
    }

    @media (max-width: 1440px) {
      max-height: 120px; // 从160px减小到120px

      :deep(.el-image__inner) {
        max-height: 120px; // 从160px减小到120px
      }
    }
  }

  .loading-overlay,
  .failed-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .loading-overlay {
    background: rgba(255, 255, 255, 0.8);

    .loading-icon {
      font-size: 24px;
      color: var(--el-color-primary);
    }
  }

  .failed-overlay {
    background: rgba(0, 0, 0, 0.5);
    cursor: pointer;

    .failed-icon {
      font-size: 24px;
      color: var(--el-color-danger);
    }
  }
}

// 视频消息样式
.video-message {
  position: relative;
  display: inline-block;
  max-width: 300px;
  border-radius: 8px;
  overflow: hidden;
  background-color: var(--el-fill-color-lighter);

  @media (max-width: 1440px) {
    max-width: 280px;
  }

  .message-video {
    display: block;
    width: 100%;
    max-height: 300px;
    border-radius: 8px;
    background-color: #000;

    @media (max-width: 1440px) {
      max-height: 280px;
    }
  }

  .loading-overlay,
  .failed-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .loading-overlay {
    background: rgba(255, 255, 255, 0.8);

    .loading-icon {
      font-size: 24px;
      color: var(--el-color-primary);
    }
  }

  .failed-overlay {
    background: rgba(0, 0, 0, 0.5);
    cursor: pointer;

    .failed-icon {
      font-size: 24px;
      color: var(--el-color-danger);
    }
  }
}

// 联系方式卡片样式
.contact-card-message {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px;
  min-width: 240px;
  max-width: 300px;

  .card-header {
    margin-bottom: 12px;

    .card-info {
      .card-name {
        font-size: 14px;
        font-weight: 500;
        color: #333;
        margin-bottom: 4px;
      }

      .card-type {
        font-size: 12px;
        color: #999;
      }
    }
  }

  .card-contact {
    background: #f5f7fa;
    padding: 8px 12px;
    border-radius: 4px;
    margin-bottom: 12px;
    font-size: 13px;

    .contact-label {
      color: #666;
      margin-right: 4px;
    }

    .contact-value {
      color: #333;
      font-weight: 500;
      user-select: text;
    }
  }

  .card-qrcode {
    width: 100%;
    max-width: 200px;
    height: auto;
    margin: 0 auto 12px;
    display: block;
    border-radius: 4px;
    cursor: pointer;

    :deep(.el-image__inner) {
      border-radius: 4px;
    }
  }

  .card-description {
    font-size: 12px;
    color: #999;
    line-height: 1.5;
    text-align: center;
  }
}

// 添加会话加载状态样式
.conversation-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 200px;
  color: var(--el-text-color-secondary);

  .el-icon {
    font-size: 32px;
    margin-bottom: 16px;
  }

  span {
    font-size: 14px;
  }
}

// 修改聊天容器样式，确保加载状态正确显示
.chat-container {
  position: relative;
  transition: all 0.3s ease;

  .chat-messages {
    position: relative;
    height: 100%;
    overflow-y: auto;
    overflow-x: hidden;
  }
}

// 添加禁用状态样式
.disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

.message-input {
  &.disabled {
    background-color: var(--el-fill-color-lighter);
    cursor: not-allowed;
  }
}

.send-btn {
  &.disabled {
    background-color: var(--el-fill-color) !important;
    cursor: not-allowed;
  }
}

.upload-file {
  &.disabled {
    img {
      opacity: 0.5;
    }
  }
}

.connect-icon {
  &.disabled {
    opacity: 0.5;
  }
}

.conversation-item {
  // ... existing styles ...
  position: relative;
  transition: all 0.3s ease;

  &.pinned {
    background: white;
    border-left: none;
    box-shadow: 0 1px 8px rgba(0, 0, 0, 0.06); // 微调阴影
    margin: 3px 0; // 微调 margin
    border-radius: 6px; // 微调圆角

    &::before {
      content: "";
      position: absolute;
      left: 0;
      top: 5px; // 调整以适应新的高度
      bottom: 5px; // 调整以适应新的高度
      width: 2px; // 减小宽度
      background: linear-gradient(to bottom,
          var(--el-color-primary),
          var(--el-color-primary-light-3));
      border-radius: 0 1px 1px 0; // 微调圆角
    }

    .info {
      .name {
        color: var(--el-color-primary);
        font-weight: 600;
        font-size: 13px; // 保持与普通项一致或微调
        position: relative;
      }
    }

    .pin-button {
      .el-icon {
        color: var(--el-color-primary);
        transform: scale(1.1);
      }
    }

    &:hover {
      transform: translateX(2px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
    }
  }

  .pin-button {
    position: absolute;
    right: 8px; // 调整位置
    top: 50%;
    transform: translateY(-50%);
    padding: 4px; // 减小 padding
    cursor: pointer;
    border-radius: 6px;
    transition: all 0.3s ease;
    opacity: 0;
    background: transparent;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
      background-color: var(--el-fill-color-light);

      .el-icon {
        color: var(--el-color-primary);
        transform: scale(1.1);
      }
    }

    .el-icon {
      font-size: 14px; // 调整图标大小
      color: var(--el-text-color-secondary);
      transition: all 0.3s ease;
    }
  }

  &:hover {
    .pin-button {
      opacity: 1;
    }
  }
}

// 添加分隔线样式
.list-content {
  position: relative;
  padding: 4px 0; // 调整 padding

  &::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    height: 1px;
    background: var(--el-border-color-lighter);
    margin: 4px 0; // 调整 margin
    display: none;
  }

  // 当有置顶会话时显示分隔线
  &:has(.conversation-item.pinned) {
    &::after {
      display: block;
    }
  }
}

// 下拉菜单样式
.el-dropdown-menu {
  padding: 4px 0;

  .el-dropdown-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    font-size: 14px;

    .el-icon {
      font-size: 16px;
    }

    &:hover {
      background-color: var(--el-fill-color-light);
    }
  }
}
</style>
