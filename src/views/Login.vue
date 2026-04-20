<template>
    <div class="login-page">
        <h1>用户登录</h1>
        <p class="tip">请输入账号、手机号和密码完成登录</p>
        <van-form @submit="handleLogin">
            <van-field v-model="account" label="账号" placeholder="请输入账号" />
            <van-field v-model="phone" label="手机号" placeholder="请输入手机号" />
            <van-field v-model="password" label="密码" type="password" placeholder="请输入密码" />
            <van-button type="primary" block native-type="submit" :loading="loading">登录</van-button>
        </van-form>
        <p class="demo">
            测试账号：zhangsan / 13800138000 / 123456（可在 <code>src/mock/useMock.js</code> 里维护）
        </p>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showFailToast, showSuccessToast } from 'vant'
import { mockLoginRequest } from '../mock/useMock'

const router = useRouter()
const account = ref('')
const phone = ref('')
const password = ref('')
const loading = ref(false)

function validateForm() {
    const phoneReg = /^1\d{10}$/
    if (!account.value || !phone.value || !password.value) {
        showFailToast('账号、手机号和密码不能为空')
        return false
    }
    if (!phoneReg.test(phone.value)) {
        showFailToast('手机号格式不正确')
        return false
    }
    return true
}

async function handleLogin() {
    if (!validateForm()) return
    loading.value = true
    try {
        const res = await mockLoginRequest(account.value, phone.value, password.value)
        localStorage.setItem('token', res.token)
        showSuccessToast('登录成功')
        router.push('/?loggedIn=1')
    } catch (error) {
        if (error instanceof Error && error.message === 'INVALID_CREDENTIALS') {
            showFailToast('账号或密码错误')
            return
        }
        showFailToast('网络异常，请稍后重试')
    } finally {
        loading.value = false
    }
}
</script>
<style scoped>
.login-page {
    padding: 20px;
    max-width: 520px;
    margin: 20px auto;
    background: #fff;
    border-radius: 12px;
}

.tip {
    margin: 10px 0 16px;
    color: #666;
}

.demo {
    margin-top: 14px;
    font-size: 13px;
    color: #888;
}
</style>