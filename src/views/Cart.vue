<template>
    <div class="cart-page">
        <h1>购物车</h1>
        <p class="desc">这里是购物车界面，后续可接入商品列表和结算流程。</p>
        <van-empty description="购物车为空~" />
        <van-button type="primary" block class="back-btn" @click="goHome">返回首页</van-button>
    </div>
</template>
<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function goHome() {
    router.push('/')
}
</script>
<style scoped>
.cart-page {
    padding: 20px;
    max-width: 520px;
    margin: 20px auto;
    background: #fff;
    border-radius: 12px;
}

.desc {
    margin: 8px 0 16px;
    color: #666;
}

.back-btn {
    margin-top: 16px;
}
</style>