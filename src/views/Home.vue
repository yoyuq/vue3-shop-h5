<template>
    <div class="home-page">
        <h1>电尚首页</h1>
        <p class="desc">欢迎来到商城主界面</p>
        <p class="token">当前登录状态：{{ token ? '已登录' : '未登录' }}</p>
        <div class="actions">
            <van-button type="primary" @click="goCart">去购物车</van-button>
            <van-button v-if="!token" plain type="primary" @click="goLogin">去登录</van-button>
            <van-button v-else plain type="danger" @click="logout">退出登录</van-button>
        </div>
    </div>
</template>
<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useRoute } from 'vue-router'
import { showSuccessToast } from 'vant'

const router = useRouter()
const route = useRoute()

const token = computed(() => localStorage.getItem('token'))

function goLogin() {
    router.push('/login')
}

function goCart() {
    router.push('/cart')
}

function logout() {
    localStorage.removeItem('token')
    router.replace('/')
}

onMounted(() => {
    if (route.query.loggedIn === '1') {
        showSuccessToast('登录成功，欢迎回来')
        router.replace('/')
    }
})
</script>
<style scoped>
.home-page {
    padding: 20px;
}

.desc {
    margin: 8px 0;
    color: #666;
}

.token {
    margin-bottom: 16px;
    color: #333;
}

.actions {
    display: flex;
    gap: 12px;
}
</style>