<template>
  <footer class="footer">
    <div class="footer-copyright">
      <p>
        © {{ new Date().getFullYear() }} 杭州轻职科技有限公司.
        保留所有权利
      </p>
      <p>
        <a href="https://beian.miit.gov.cn/" target="_blank">浙ICP备2025195272号-1</a
        >
        <!-- <img
          src="@/assets/image/beian.png"
          alt="公安备案图标"
          width="16"
          height="16"
          style="margin-left: 5px"
        />
        <a
          href="https://beian.mps.gov.cn/#/query/webSearch?code=32011502013261"
          rel="noreferrer"
          target="_blank"
          >苏公网安备32011502013261号</a
        > -->
      </p>
    </div>
  </footer>
</template>

<script setup></script>

<style lang="scss" scoped>
.footer {
  min-height: 170px;
  max-height: 170px;
  width: 100%;
  background-color: #f7f8fa;
  margin-top: auto;
  z-index: 100;
  display: flex;
  justify-content: center;
  align-items: center;
  border-top: 1px solid #e4e7ed;
  padding: 20px;
  box-sizing: border-box;
}

.footer-copyright {
  text-align: center;

  p {
    margin: 10px 0;
    line-height: 1.6;
    color: #606266;

    &:last-child {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 8px;
    }

    a {
      color: inherit;
      text-decoration: none;

      &:hover {
        color: var(--primary-color, #409eff);
        text-decoration: underline;
      }
    }
  }
}
</style>
