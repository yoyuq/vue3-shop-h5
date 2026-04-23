<template>
    <div class="login-container">
        <div class="login-page">
            <h1>用户登录</h1>
            <div class="login-form">
                <label class="field">
                    <span class="field-label">账号</span>
                    <input
                        ref="accountInputRef"
                        v-model.trim="account"
                        class="field-input"
                        type="text"
                        placeholder="请输入账号"
                    />
                </label>
                <label class="field">
                    <span class="field-label">密码</span>
                    <div class="password-wrap">
                        <input
                            v-model.trim="password"
                            class="field-input password-input"
                            :type="showPassword ? 'text' : 'password'"
                            placeholder="请输入密码"
                        />
                        <button type="button" class="toggle-btn" @click="showPassword = !showPassword">
                            {{ showPassword ? '隐藏' : '显示' }}
                        </button>
                    </div>
                </label>
                <button class="login-btn" type="button" :disabled="loading" @click="handleLogin">
                    {{ loading ? '登录中...' : '登录' }}
                </button>
                <button class="user-btn" type="button" @click="goUser">用户界面</button>
                <button class="register-btn" type="button" @click="goRegister">没有账号，去注册</button>
                <button class="back-btn" type="button" @click="goHome">返回主界面</button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'
import { closeToast, showFailToast, showSuccessToast } from 'vant'
import { mockLoginRequest } from '../mock/useMock'

const router = useRouter()
const account = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const latestSubmitId = ref(0)
const accountInputRef = ref<HTMLInputElement | null>(null)
const loginSucceeded = ref(false)

function validateForm() {
    if (!account.value || !password.value) {
        showFailToast('账号和密码不能为空')
        return false
    }
    return true
}

function goHome() {
    router.push('/')
}

function goRegister() {
    router.push('/register')
}

function goUser() {
    router.push('/user')
}

async function handleLogin() {
    if (loading.value) return
    closeToast()
    if (!validateForm()) return
    loginSucceeded.value = false
    const submitId = ++latestSubmitId.value
    loading.value = true
    try {
        const res = await mockLoginRequest(account.value, password.value)
        if (submitId !== latestSubmitId.value) return

        if (!res.ok) {
            account.value = ''
            password.value = ''
            showPassword.value = false
            showFailToast('账号或密码错误')
            await nextTick()
            accountInputRef.value?.focus()
            return
        }

        loginSucceeded.value = true
        closeToast()
        localStorage.setItem('token', res.token)
        showSuccessToast('登录成功')
        await router.push('/?loggedIn=1')
    } catch (error) {
        if (submitId !== latestSubmitId.value || loginSucceeded.value) return
        closeToast()
        showFailToast('网络异常，请稍后重试')
    } finally {
        if (submitId === latestSubmitId.value) {
            loading.value = false
        }
    }
}
</script>
<style scoped>
.login-container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
}

.login-page {
    position: relative;
    width: 100%;
    padding: 24px;
    padding-top: 56px;
    max-width: 520px;
    background: #fff;
    border-radius: 12px;
}

.login-form {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.field {
    text-align: left;
}

.field-label {
    display: block;
    margin-bottom: 6px;
    color: #333;
    font-size: 14px;
}

.field-input {
    width: 100%;
    height: 40px;
    padding: 0 12px;
    border: 1px solid #dcdfe6;
    border-radius: 8px;
    font-size: 14px;
    outline: none;
    box-sizing: border-box;
    background: #fff;
    color: #222;
}

.field-input:focus {
    border-color: #1989fa;
}

.password-wrap {
    position: relative;
}

.password-input {
    padding-right: 72px;
}

.toggle-btn {
    position: absolute;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    border: none;
    background: transparent;
    color: #1989fa;
    font-size: 13px;
    cursor: pointer;
}

.login-btn {
    width: 100%;
    height: 40px;
    border: none;
    border-radius: 8px;
    background: #1989fa;
    color: #fff;
    font-size: 15px;
    cursor: pointer;
}

.login-btn:disabled {
    opacity: 0.7;
    cursor: not-allowed;
}

.register-btn {
    width: 100%;
    height: 40px;
    border: 1px solid #1989fa;
    border-radius: 8px;
    background: #fff;
    color: #1989fa;
    font-size: 15px;
    cursor: pointer;
}

.user-btn {
    width: 100%;
    height: 40px;
    border: 1px solid #7d8fb3;
    border-radius: 8px;
    background: #fff;
    color: #51648a;
    font-size: 15px;
    cursor: pointer;
}

.back-btn {
    position: absolute;
    top: 14px;
    right: 14px;
    height: 32px;
    padding: 0 12px;
    border: 1px solid #1989fa;
    border-radius: 8px;
    background: #fff;
    color: #1989fa;
    font-size: 13px;
    cursor: pointer;
}

</style>