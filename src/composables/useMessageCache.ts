import { ref } from 'vue'
import { Message } from '../types/message'

interface CacheItem<T> {
  data: T
  timestamp: number
}

export function useMessageCache() {
  // 消息缓存，使用 Map 存储，key 为会话ID
  const messageCache = new Map<string, CacheItem<Message[]>>()
  
  // 图片URL缓存
  const imageUrlCache = new Map<string, CacheItem<string>>()
  
  // 缓存配置
  const CACHE_CONFIG = {
    MAX_MESSAGE_CACHE_SIZE: 100, // 每个会话最多缓存的消息数
    MAX_IMAGE_CACHE_SIZE: 50,    // 最多缓存的图片数
    MESSAGE_CACHE_TTL: 30 * 60 * 1000, // 消息缓存过期时间（30分钟）
    IMAGE_CACHE_TTL: 60 * 60 * 1000    // 图片缓存过期时间（1小时）
  }
  
  // 检查缓存项是否过期
  const isCacheExpired = <T>(cacheItem: CacheItem<T> | undefined, ttl: number): boolean => {
    if (!cacheItem) return true
    return Date.now() - cacheItem.timestamp > ttl
  }
  
  // 清理过期的缓存
  const cleanExpiredCache = () => {
    // 清理过期的消息缓存
    Array.from(messageCache.entries()).forEach(([key, value]) => {
      if (isCacheExpired(value, CACHE_CONFIG.MESSAGE_CACHE_TTL)) {
        messageCache.delete(key)
      }
    })
    
    // 清理过期的图片缓存
    Array.from(imageUrlCache.entries()).forEach(([key, value]) => {
      if (isCacheExpired(value, CACHE_CONFIG.IMAGE_CACHE_TTL)) {
        imageUrlCache.delete(key)
      }
    })
  }
  
  // 定期清理过期缓存
  setInterval(cleanExpiredCache, 5 * 60 * 1000) // 每5分钟清理一次
  
  // 添加消息到缓存
  const addMessagesToCache = (conversationID: string, messages: Message[]) => {
    if (!conversationID || !messages.length) return
    
    // 获取现有缓存
    const existingCache = messageCache.get(conversationID)
    const existingMessages = existingCache?.data || []
    
    // 合并消息并去重
    const mergedMessages = [...existingMessages, ...messages].reduce((acc, msg) => {
      if (!acc.find(m => m.msgID === msg.msgID)) {
        acc.push(msg)
      }
      return acc
    }, [] as Message[])
    
    // 按时间戳排序
    mergedMessages.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0))
    
    // 如果超过缓存大小限制，删除最旧的消息
    if (mergedMessages.length > CACHE_CONFIG.MAX_MESSAGE_CACHE_SIZE) {
      mergedMessages.splice(0, mergedMessages.length - CACHE_CONFIG.MAX_MESSAGE_CACHE_SIZE)
    }
    
    // 更新缓存
    messageCache.set(conversationID, {
      data: mergedMessages,
      timestamp: Date.now()
    })
  }
  
  // 从缓存获取消息
  const getMessagesFromCache = (conversationID: string): Message[] => {
    const cacheItem = messageCache.get(conversationID)
    if (!cacheItem || isCacheExpired(cacheItem, CACHE_CONFIG.MESSAGE_CACHE_TTL)) {
      return []
    }
    return cacheItem.data
  }
  
  // 清除会话缓存
  const clearConversationCache = (conversationID: string) => {
    messageCache.delete(conversationID)
  }
  
  // 缓存图片URL
  const cacheImageUrl = (msgID: string, url: string) => {
    // 如果图片缓存达到上限，删除最旧的缓存
    if (imageUrlCache.size >= CACHE_CONFIG.MAX_IMAGE_CACHE_SIZE) {
      const oldestKey = Array.from(imageUrlCache.entries())
        .sort(([, a], [, b]) => a.timestamp - b.timestamp)[0][0]
      imageUrlCache.delete(oldestKey)
    }
    
    imageUrlCache.set(msgID, {
      data: url,
      timestamp: Date.now()
    })
  }
  
  // 获取缓存的图片URL
  const getCachedImageUrl = (msgID: string): string | undefined => {
    const cacheItem = imageUrlCache.get(msgID)
    if (!cacheItem || isCacheExpired(cacheItem, CACHE_CONFIG.IMAGE_CACHE_TTL)) {
      imageUrlCache.delete(msgID)
      return undefined
    }
    return cacheItem.data
  }
  
  // 清除所有缓存
  const clearAllCache = () => {
    messageCache.clear()
    imageUrlCache.clear()
  }
  
  // 获取缓存统计信息
  const getCacheStats = () => {
    return {
      messageCacheSize: messageCache.size,
      imageCacheSize: imageUrlCache.size,
      messageCacheKeys: Array.from(messageCache.keys()),
      imageCacheKeys: Array.from(imageUrlCache.keys())
    }
  }
  
  return {
    addMessagesToCache,
    getMessagesFromCache,
    clearConversationCache,
    cacheImageUrl,
    getCachedImageUrl,
    clearAllCache,
    getCacheStats
  }
} 