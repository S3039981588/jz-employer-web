import { ref, onUnmounted, Ref } from 'vue'
import { Message, MessageContainer } from '../types/message'

export function useMessageObserver() {
  const currentObserver = ref<IntersectionObserver | null>(null)
  const pendingObservations = ref<Set<string>>(new Set()) // 待观察的消息ID集合
  const observationDebounceTimer = ref<number | null>(null)
  
  // 更新消息观察器
  const updateMessageObserver = (
    messageContainer: MessageContainer,
    messages: { value: Message[] },
    pendingReadReceiptMsgIDs: { value: Set<string> },
    sendMessageReadReceipts: (messages: Message[]) => void
  ) => {
    // 清除旧的观察器和定时器
    cleanup()
    
    // 创建新的观察器
    const observer = new IntersectionObserver(
      (entries) => {
        // 使用一个临时数组收集本次需要发送已读回执的消息
        const visibleMsgItems: Message[] = []
        
        entries.forEach((entry) => {
          // 当消息元素进入视图
          if (entry.isIntersecting) {
            const msgElement = entry.target as HTMLElement
            const msgID = msgElement.getAttribute("data-msg-id")
            const needReadReceipt = msgElement.getAttribute("data-need-read-receipt") === "true"
            const isMe = msgElement.classList.contains("message-right")
            
            // 如果是对方发送的需要已读回执的消息
            if (
              msgID &&
              !isMe &&
              needReadReceipt &&
              !pendingReadReceiptMsgIDs.value.has(msgID)
            ) {
              // 从消息列表中找到这条消息
              const msg = messages.value.find((m) => m.msgID === msgID)
              if (msg && msg.message) {
                visibleMsgItems.push(msg)
                pendingReadReceiptMsgIDs.value.add(msgID)
                pendingObservations.value.delete(msgID) // 从待观察集合中移除
              }
            }
            
            // 停止观察已处理的消息
            observer.unobserve(msgElement)
          }
        })
        
        // 如果有需要发送已读回执的消息，使用防抖处理
        if (visibleMsgItems.length > 0) {
          if (observationDebounceTimer.value !== null) {
            clearTimeout(observationDebounceTimer.value)
          }
          
          observationDebounceTimer.value = window.setTimeout(() => {
            sendMessageReadReceipts(visibleMsgItems)
            observationDebounceTimer.value = null
          }, 300) // 300ms 防抖
        }
      },
      {
        threshold: 0.5, // 当消息元素有50%进入视图时触发
        rootMargin: '20px' // 提前20px开始观察
      }
    )
    
    // 获取所有对方发来的消息元素并开始观察
    const startObserving = () => {
      if (!messageContainer.value) return
      
      const messageElements = messageContainer.value.querySelectorAll(
        ".message-item.message-left"
      )
      
      messageElements.forEach((element) => {
        const msgID = element.getAttribute("data-msg-id")
        if (msgID && !pendingReadReceiptMsgIDs.value.has(msgID)) {
          pendingObservations.value.add(msgID)
          observer.observe(element)
        }
      })
    }
    
    // 使用 requestAnimationFrame 优化观察器初始化
    requestAnimationFrame(() => {
      startObserving()
    })
    
    currentObserver.value = observer
    return observer
  }
  
  // 清理函数
  const cleanup = () => {
    if (currentObserver.value) {
      currentObserver.value.disconnect()
      currentObserver.value = null
    }
    
    if (observationDebounceTimer.value !== null) {
      clearTimeout(observationDebounceTimer.value)
      observationDebounceTimer.value = null
    }
    
    pendingObservations.value.clear()
  }
  
  // 组件卸载时清理
  onUnmounted(cleanup)
  
  return {
    currentObserver,
    updateMessageObserver,
    pendingObservations
  }
} 