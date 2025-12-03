export interface Message {
  msgID: string
  type: string
  content: string
  timestamp: number
  lastTime: number
  isMe: boolean
  messageType: string
  imageUrl?: string
  imageInfo?: {
    smallImageUrl: string
    localThumbnailUrl?: string
  }
  message: any
  needReadReceipt?: boolean
  isPeerRead?: boolean
  [key: string]: any
}

export interface MessageContainer {
  value: HTMLElement | null
  querySelectorAll: (selector: string) => NodeListOf<Element>
}

export interface Conversation {
  conversationID: string
  getMessageList: (params: { count: number, nextReqMessageID: string }) => Promise<{
    data: {
      messageList: Message[]
      nextReqMessageID: string
      isCompleted: boolean
    }
  }>
} 