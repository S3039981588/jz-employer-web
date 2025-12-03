import { ref, nextTick } from 'vue'

export function useScroll(container: any) {
  const isAtBottom = ref(true)

  const scrollToBottom = (skipScroll = false) => {
    if (skipScroll) return; // 如果传入skipScroll为true，则不滚动
    
    nextTick(() => {
      if (container.value) {
        container.value.scrollTop = container.value.scrollHeight;
      }
    });
  }

  const checkIfAtBottom = () => {
    if (container.value) {
      const { scrollTop, scrollHeight, clientHeight } = container.value;
      // 如果滚动位置接近底部(20px误差范围内)，则认为在底部
      isAtBottom.value = scrollHeight - scrollTop - clientHeight < 20;
    }
  }

  return {
    scrollToBottom,
    checkIfAtBottom,
    isAtBottom
  }
} 