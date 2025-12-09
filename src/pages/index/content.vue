<script setup>
import { ref } from "vue";
import { ArrowRightBold } from "@element-plus/icons-vue";
import Apply from "./apply.vue";
import Position from "./position.vue";

const currentTable = ref("最新报名");
</script>

<template>
  <div class="content-wrapper">
    <div class="content-header">
      <el-tabs v-model="currentTable" class="content-tabs">
        <el-tab-pane label="最新报名" name="最新报名">
        </el-tab-pane>
        <el-tab-pane label="在招职位" name="在招职位">
        </el-tab-pane>
      </el-tabs>

      <div class="sub-account-link" @click="$router.push('/user/subAccount')">
        <span>查看子账号</span>
        <el-icon>
          <ArrowRightBold />
        </el-icon>
      </div>
    </div>

    <Apply v-if="currentTable === '最新报名'" />

    <Position v-if="currentTable === '在招职位'" />


  </div>
</template>

<style lang="scss" scoped>
.content-wrapper {
  width: 100%;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  transition: box-shadow 0.2s;
  margin-bottom: 20px;
  overflow: hidden;

  ::v-deep(.table-section .el-table .el-table__header th) {
    background-color: var(--primary-lighter);
    color: var(--text-primary);
  }

  .content-header {
    padding: 18px 24px 0;
    background: #fff;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .content-tabs {
      :deep(.el-tabs__header) {
        margin-bottom: 0;
        padding: 8px 0;
        border-bottom: none;
      }

      :deep(.el-tabs__nav-wrap::after) {
        height: 0;
      }

      :deep(.el-tabs__nav) {
        border-radius: 8px;
        padding: 4px;
        background-color: var(--primary-lighter);
      }

      :deep(.el-tabs__item) {
        font-size: 14px;
        padding: 0 20px;
        height: 36px;
        line-height: 36px;
        border-radius: 6px;
        margin: 0 4px;
        transition: all 0.3s ease;
        color: #666;

        &.is-active {
          font-weight: 500;
          color: var(--primary-color);
          background: #fff;
          border-radius: 7px;
        }

        &:hover:not(.is-active) {
          color: var(--primary-color);
          background: rgba(255, 255, 255, 0.5);
        }
      }

      :deep(.el-tabs__active-bar) {
        display: none;
      }
    }
  }

  .sub-account-link {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #666;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s;
    padding: 6px 12px;
    border-radius: 6px;
    font-weight: 500;
    background: #f7f8fa;
    z-index: 1;

    &:hover {
      color: var(--primary-color);
      background-color: var(--primary-lighter);
    }

    .el-icon {
      font-size: 13px;
      transition: transform 0.2s;
    }

    &:hover .el-icon {
      transform: translateX(2px);
    }
  }

  .content-body {
    padding: 20px 24px;
    background: #fff;
  }
}
</style>
