<script setup>
import { RouterView, useRoute } from "vue-router";
import { computed } from "vue";
import Navbar from "./navbar.vue";
import Footer from "./footer.vue";

const route = useRoute();
const showFooter = computed(() => !route.path.includes("/im"));
</script>

<template>
  <Navbar />
  <div class="router-view">
    <RouterView />
  </div>
  <Footer v-if="showFooter" />
</template>

<style lang="scss" scoped>
.router-view {
  min-width: 1200px;
  width: 1200px;
  margin: 0 auto;
  padding-top: 20px;
}
</style>
