<script setup>
import Content from "./content.vue";
import TopCharts from "./topCharts.vue";



</script>

<template>
  <div class="page-container">
    <div class="page-wrapper">
      <!-- 顶部数据概览 -->
      <div class="overview-section">
        <TopCharts />
      </div>

      <!-- 主要内容区域 -->
      <div class="main-content">
        <Content>

        </Content>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.page-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;

  .page-wrapper {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 24px;
  }

  .overview-section {
    margin-bottom: 24px;
    background: #fff;
    border-radius: 7px;
    box-shadow: 0px 3px 6px 1px rgba(0, 0, 0, 0.16);
    padding: 36px 19px 19px 19px;
    transition: all 0.3s ease;
 
  }

  .main-content {
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
    }

    .content-grid {
      width: 100%;
    }
  }
}

// // 响应式处理
// @media screen and (max-width: 1200px) {
//   .page-container {
//     .page-wrapper {
//       padding: 0 16px;
//     }

//     .overview-section,
//     .main-content {
//       padding: 16px;
//     }
//   }
// }

// // 暗色主题适配
// @media (prefers-color-scheme: dark) {
//   .page-container {
//     background-color: #1a1a1a;

//     .overview-section,
//     .main-content {
//       background: #242424;
//       box-shadow: 0 2px 12px rgba(0, 0, 0, 0.2);

//       &:hover {
//         box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
//       }
//     }
//   }
// }</style>
