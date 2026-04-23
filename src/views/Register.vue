<template>
    <div class="register-container">
        <div class="register-page">
            <button class="back-btn" type="button" @click="goHome">返回主界面</button>
            <h1>用户注册</h1>
            <div class="register-form">
                <label class="field">
                    <span class="field-label">手机号</span>
                    <input v-model.trim="phone" class="field-input" type="text" placeholder="请输入手机号" />
                </label>
                <label class="field">
                    <span class="field-label">验证码</span>
                    <div class="code-wrap">
                        <input
                            v-model.trim="smsCode"
                            class="field-input code-input"
                            type="text"
                            placeholder="请输入验证码"
                        />
                        <button
                            class="code-btn"
                            type="button"
                            :disabled="codeLoading || countdown > 0"
                            @click="handleSendCode"
                        >
                            {{ countdown > 0 ? `${countdown}s` : '发送验证码' }}
                        </button>
                    </div>
                </label>
                <label class="field">
                    <span class="field-label">账号</span>
                    <input v-model.trim="account" class="field-input" type="text" placeholder="请输入账号" />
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
                        <button class="toggle-btn" type="button" @click="showPassword = !showPassword">
                            {{ showPassword ? '隐藏' : '显示' }}
                        </button>
                    </div>
                </label>
                <button class="register-btn" type="button" :disabled="loading" @click="handleRegister">
                    {{ loading ? '注册中...' : '注册' }}
                </button>
                <button class="to-login-btn" type="button" @click="goLogin">已有账号，去登录</button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { closeToast, showFailToast, showSuccessToast } from 'vant'
import { mockRegisterRequest, mockSendSmsCode } from '../mock/useMock'

const router = useRouter()
const phone = ref('')
const smsCode = ref('')
const account = ref('')
const password = ref('')
const showPassword = ref(false)
const codeLoading = ref(false)
const loading = ref(false)
const countdown = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

function goHome() {
    router.push('/')
}

function goLogin() {
    router.push('/login')
}

function validatePhone() {
    const phoneReg = /^1\d{10}$/
    if (!phone.value) {
        showFailToast('手机号不能为空')
        return false
    }
    if (!phoneReg.test(phone.value)) {
        showFailToast('手机号格式不正确')
        return false
    }
    return true
}

function startCountdown() {
    countdown.value = 60
    timer = setInterval(() => {
        countdown.value -= 1
        if (countdown.value <= 0 && timer) {
            clearInterval(timer)
            timer = null
        }
    }, 1000)
}

async function handleSendCode() {
    closeToast()
    if (codeLoading.value || countdown.value > 0) return
    if (!validatePhone()) return
    codeLoading.value = true
    try {
        const res = await mockSendSmsCode(phone.value)
        if (res.ok) {
            showSuccessToast(`验证码已发送：${res.code}`)
            startCountdown()
        }
    } catch {
        showFailToast('发送验证码失败，请稍后重试')
    } finally {
        codeLoading.value = false
    }
}

function validateRegisterForm() {
    if (!validatePhone()) return false
    if (!smsCode.value || !account.value || !password.value) {
        showFailToast('验证码、账号和密码不能为空')
        return false
    }
    if (password.value.length < 6) {
        showFailToast('密码长度不能小于6位')
        return false
    }
    return true
}

async function handleRegister() {
    closeToast()
    if (loading.value) return
    if (!validateRegisterForm()) return
    loading.value = true
    try {
        const res = await mockRegisterRequest(account.value, password.value, phone.value, smsCode.value)
        if (!res.ok) {
            if (res.code === 'INVALID_SMS_CODE') {
                showFailToast('验证码错误')
                return
            }
            if (res.code === 'ACCOUNT_EXISTS') {
                showFailToast('账号已存在')
                return
            }
            if (res.code === 'PHONE_EXISTS') {
                showFailToast('手机号已被注册')
                return
            }
        }
        showSuccessToast('注册成功，请登录')
        router.push('/login')
    } catch {
        showFailToast('注册失败，请稍后重试')
    } finally {
        loading.value = false
    }
}

onBeforeUnmount(() => {
    if (timer) {
        clearInterval(timer)
        timer = null
    }
})
</script>

<style scoped>
.register-container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
}

.register-page {
    position: relative;
    width: 100%;
    max-width: 520px;
    background: #fff;
    border-radius: 12px;
    padding: 24px;
    padding-top: 56px;
}

.register-form {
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

.code-wrap {
    position: relative;
}

.code-input {
    padding-right: 110px;
}

.code-btn {
    position: absolute;
    right: 6px;
    top: 50%;
    transform: translateY(-50%);
    height: 30px;
    padding: 0 10px;
    border: 1px solid #1989fa;
    border-radius: 6px;
    background: #fff;
    color: #1989fa;
    cursor: pointer;
}

.code-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.password-wrap {
    position: relative;
}

.password-input {
    padding-right: 72px;
}

.register-btn,
.to-login-btn {
    width: 100%;
    height: 40px;
    border-radius: 8px;
    font-size: 15px;
    cursor: pointer;
}

.register-btn {
    border: none;
    background: #1989fa;
    color: #fff;
}

.register-btn:disabled {
    opacity: 0.7;
    cursor: not-allowed;
}

.to-login-btn {
    border: 1px solid #1989fa;
    background: #fff;
    color: #1989fa;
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
