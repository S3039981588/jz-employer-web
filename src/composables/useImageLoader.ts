import { ref } from 'vue'
import { useMessageCache } from './useMessageCache'
import { Message } from '../types/message'

export function useImageLoader(isAtBottom: boolean, scrollToBottom: () => void) {
  const messageCache = useMessageCache()
  const imageObserver = ref<IntersectionObserver | null>(null)
  const imageLoadQueue = ref<Set<string>>(new Set()) // 图片加载队列
  const maxConcurrentLoads = 3 // 最大并发加载数
  
  // 初始化图片观察器
  const initImageObserver = () => {
    if (imageObserver.value) {
      imageObserver.value.disconnect()
    }
    
    imageObserver.value = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement
            const msgID = img.dataset.msgId
            
            if (!msgID) return
            
            // 从缓存获取图片URL
            const cachedUrl = messageCache.getCachedImageUrl(msgID)
            if (cachedUrl) {
              img.src = cachedUrl
            } else {
              // 将图片添加到加载队列
              const originalUrl = img.dataset.originalUrl
              if (originalUrl && !imageLoadQueue.value.has(msgID)) {
                imageLoadQueue.value.add(msgID)
                processImageQueue()
              }
            }
            
            // 停止观察已加载的图片
            imageObserver.value?.unobserve(img)
          }
        })
      },
      {
        root: null,
        rootMargin: '100px', // 增加预加载距离
        threshold: 0.1
      }
    )
  }
  
  // 处理图片加载队列
  const processImageQueue = async () => {
    // 获取当前正在加载的图片数量
    const currentLoading = Array.from(imageLoadQueue.value).filter(msgID => {
      const img = document.querySelector(`img[data-msg-id="${msgID}"]`) as HTMLImageElement
      return img && !img.complete
    }).length
    
    // 如果已达到最大并发数，等待下一次处理
    if (currentLoading >= maxConcurrentLoads) {
      return
    }
    
    // 获取队列中的图片
    const pendingImages = Array.from(imageLoadQueue.value)
      .filter(msgID => {
        const img = document.querySelector(`img[data-msg-id="${msgID}"]`) as HTMLImageElement
        return img && !img.src
      })
      .slice(0, maxConcurrentLoads - currentLoading)
    
    // 并发加载图片
    await Promise.all(
      pendingImages.map(async msgID => {
        const img = document.querySelector(`img[data-msg-id="${msgID}"]`) as HTMLImageElement
        if (!img || !img.dataset.originalUrl) return
        
        try {
          const thumbnailUrl = await createThumbnail(img.dataset.originalUrl, msgID)
          img.src = thumbnailUrl
          messageCache.cacheImageUrl(msgID, thumbnailUrl)
        } catch (error) {
          console.error('图片加载失败:', error)
          img.src = img.dataset.originalUrl // 加载失败时使用原图
        } finally {
          imageLoadQueue.value.delete(msgID)
        }
      })
    )
    
    // 如果队列中还有图片，继续处理
    if (imageLoadQueue.value.size > 0) {
      processImageQueue()
    }
  }
  
  // 创建缩略图（使用 Web Worker）
  const createThumbnail = async (originalUrl: string, msgID: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      
      const processImage = () => {
        try {
          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d')
          
          if (!ctx) {
            reject(new Error('无法创建 Canvas 上下文'))
            return
          }
          
          // 计算缩略图尺寸
          const maxWidth = 200
          const maxHeight = 200
          let width = img.width
          let height = img.height
          
          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width)
              width = maxWidth
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height)
              height = maxHeight
            }
          }
          
          canvas.width = width
          canvas.height = height
          
          // 使用高质量的缩放算法
          ctx.imageSmoothingEnabled = true
          ctx.imageSmoothingQuality = 'high'
          
          // 绘制缩略图
          ctx.drawImage(img, 0, 0, width, height)
          
          // 转换为 WebP 格式（如果浏览器支持）
          const format = 'image/webp'
          const quality = 0.8
          
          try {
            const thumbnailUrl = canvas.toDataURL(format, quality)
            resolve(thumbnailUrl)
          } catch {
            // 如果不支持 WebP，回退到 JPEG
            const thumbnailUrl = canvas.toDataURL('image/jpeg', quality)
            resolve(thumbnailUrl)
          }
        } catch (error) {
          reject(error)
        }
      }
      
      img.onload = processImage
      img.onerror = () => reject(new Error('图片加载失败'))
      
      // 添加超时处理
      const timeout = setTimeout(() => {
        img.src = ''
        reject(new Error('图片加载超时'))
      }, 30000) // 30秒超时
      
      img.onload = () => {
        clearTimeout(timeout)
        processImage()
      }
      
      img.src = originalUrl
    })
  }
  
  // 处理所有消息中的图片
  const processAllMessageImages = (messages: { value: Message[] } | undefined, isProcessingMessages: { value: boolean } | undefined) => {
    if (!messages || !messages.value || !isProcessingMessages) return;
    
    isProcessingMessages.value = true
    
    // 初始化图片观察器
    initImageObserver()
    
    // 处理所有图片消息
    messages.value.forEach(msg => {
      if (msg.type === 'TIMImageElem' && msg.imageUrl) {
        const imgElements = document.querySelectorAll(`img[data-msg-id="${msg.msgID}"]`) as NodeListOf<HTMLImageElement>
        imgElements.forEach(img => {
          if (!img.src || img.src === '') {
            img.dataset.originalUrl = msg.imageUrl
            imageObserver.value?.observe(img)
          }
        })
      }
    })
    
    isProcessingMessages.value = false
  }
  
  // 确保图片使用缩略图
  const ensureImageThumbnail = (msg: Message): Promise<string> => {
    if (msg.type === 'TIMImageElem' && msg.imageUrl) {
      const cachedUrl = messageCache.getCachedImageUrl(msg.msgID)
      if (cachedUrl) {
        return Promise.resolve(cachedUrl)
      }
      
      // 创建缩略图
      return createThumbnail(msg.imageUrl, msg.msgID).then(thumbnailUrl => {
        messageCache.cacheImageUrl(msg.msgID, thumbnailUrl)
        return thumbnailUrl
      })
    }
    return Promise.resolve(msg.imageUrl || '')
  }
  
  return {
    processAllMessageImages,
    ensureImageThumbnail
  }
} 