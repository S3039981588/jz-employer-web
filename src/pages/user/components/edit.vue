<script setup>
const model = defineModel({
    default: ""
});
const edit = ref(false)
const editValue = model.value;


</script>

<template>
    <div>{{ model }}</div>
</template>

<style scoped lang="scss"></style>