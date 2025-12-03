import { ref, Ref } from 'vue'
import { useMessageCache } from './useMessageCache'
import { useMessageObserver } from './useMessageObserver'
import { Message, MessageContainer, Conversation } from '../types/message'

export function useConversation() {
  const messageCache = useMessageCache()
  const { updateMessageObserver } = useMessageObserver()
  
  // 分页大小
  const PAGE_SIZE = 20
  
  // 选择会话
  const selectConversation = async (
    conversation: Conversation,
    messageContainer: MessageContainer,
    messages: { value: Message[] },
    pendingReadReceiptMsgIDs: { value: Set<string> },
    sendMessageReadReceipts: (messages: Message[]) => void,
    scrollToBottom: () => void
  ) => {
    try {
      // 移除缓存优先的逻辑，每次都从远程获取最新消息
      // 分页加载消息
      const messageList = await conversation.getMessageList({
        count: PAGE_SIZE,
        nextReqMessageID: ''
      })
      
      // 处理消息
      const processedMessages = messageList.data.messageList.map(msg => ({
        ...msg,
        message: msg, // 确保message属性存在
        type: msg.type || 'text',
        lastTime: msg.lastTime || msg.timestamp || Date.now(),
        content: msg.content || '',
        timestamp: msg.timestamp || Date.now(),
        isMe: msg.isMe || false,
        messageType: msg.messageType || 'text',
        imageUrl: msg.type === 'TIMImageElem' ? messageCache.getCachedImageUrl(msg.msgID) || msg.imageUrl : undefined
      })) as Message[]
      
      // 按时间戳排序
      processedMessages.sort((a, b) => a.lastTime - b.lastTime)
      
      // 更新消息列表
      messages.value = processedMessages
      
      // 缓存消息
      messageCache.addMessagesToCache(conversation.conversationID, processedMessages)
      
      // 更新消息观察器
      updateMessageObserver(
        messageContainer,
        messages,
        pendingReadReceiptMsgIDs,
        sendMessageReadReceipts
      )
      
      // 滚动到底部
      scrollToBottom()
    } catch (error) {
      console.error('加载消息失败:', error)
    }
  }
  
  // 加载更多历史消息
  const loadMoreMessages = async (
    conversation: Conversation,
    messages: { value: Message[] },
    nextReqMessageID: string
  ): Promise<{
    messages: Message[]
    nextReqMessageID: string
    isCompleted: boolean
  }> => {
    try {
      const messageList = await conversation.getMessageList({
        count: PAGE_SIZE,
        nextReqMessageID
      })
      
      const processedMessages = messageList.data.messageList.map(msg => ({
        ...msg,
        message: msg, // 确保message属性存在
        type: msg.type || 'text',
        lastTime: msg.lastTime || msg.timestamp || Date.now(),
        content: msg.content || '',
        timestamp: msg.timestamp || Date.now(),
        isMe: msg.isMe || false,
        messageType: msg.messageType || 'text',
        imageUrl: msg.type === 'TIMImageElem' ? messageCache.getCachedImageUrl(msg.msgID) || msg.imageUrl : undefined
      })) as Message[]
      
      // 合并消息
      messages.value = [...processedMessages, ...messages.value]
      
      // 更新缓存
      messageCache.addMessagesToCache(conversation.conversationID, processedMessages)
      
      return {
        messages: processedMessages,
        nextReqMessageID: messageList.data.nextReqMessageID,
        isCompleted: messageList.data.isCompleted
      }
    } catch (error) {
      console.error('加载更多消息失败:', error)
      return {
        messages: [],
        nextReqMessageID: '',
        isCompleted: true
      }
    }
  }
  
  return {
    messageCache,
    selectConversation,
    loadMoreMessages
  }
} 