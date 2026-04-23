const STORAGE_KEY = 'mock_users'
const CODE_STORAGE_KEY = 'mock_sms_codes'
const USER_DATA_STORAGE_KEY = 'mock_user_business_data'

const defaultMockUsers = [
    {
        account: 'zhangsan',
        phone: '13800138000',
        password: '123456',
        token: 'token_zhangsan',
    },
    {
        account: 'lisi',
        phone: '13900139000',
        password: 'abc123',
        token: 'token_lisi',
    },
    {
        account: 'wangwu',
        phone: '13700137000',
        password: 'qwe123',
        token: 'token_wangwu',
    },
]

function getMockUsersFromStorage() {
    const cache = localStorage.getItem(STORAGE_KEY)
    if (!cache) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultMockUsers))
        return [...defaultMockUsers]
    }

    try {
        const parsed = JSON.parse(cache)
        return Array.isArray(parsed) ? parsed : [...defaultMockUsers]
    } catch {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultMockUsers))
        return [...defaultMockUsers]
    }
}

function saveMockUsers(users) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users))
}

function getSmsCodeCache() {
    const cache = localStorage.getItem(CODE_STORAGE_KEY)
    if (!cache) return {}
    try {
        const parsed = JSON.parse(cache)
        return parsed && typeof parsed === 'object' ? parsed : {}
    } catch {
        return {}
    }
}

function saveSmsCodeCache(cache) {
    localStorage.setItem(CODE_STORAGE_KEY, JSON.stringify(cache))
}

function getUserDataMap() {
    const cache = localStorage.getItem(USER_DATA_STORAGE_KEY)
    if (!cache) return {}
    try {
        const parsed = JSON.parse(cache)
        return parsed && typeof parsed === 'object' ? parsed : {}
    } catch {
        return {}
    }
}

function saveUserDataMap(dataMap) {
    localStorage.setItem(USER_DATA_STORAGE_KEY, JSON.stringify(dataMap))
}

function createDefaultUserData() {
    return {
        addresses: [],
        cartItems: [],
        favoriteIds: [],
        orders: [],
    }
}

function ensureUserDataForAccount(account) {
    const dataMap = getUserDataMap()
    if (!dataMap[account]) {
        dataMap[account] = createDefaultUserData()
        saveUserDataMap(dataMap)
    }
}

export function getCurrentMockAccount() {
    return localStorage.getItem('current_account') || ''
}

export function getCurrentUserBusinessData() {
    const account = getCurrentMockAccount()
    if (!account) return createDefaultUserData()
    ensureUserDataForAccount(account)
    const dataMap = getUserDataMap()
    return dataMap[account] ? { ...dataMap[account] } : createDefaultUserData()
}

export function updateCurrentUserBusinessData(updater) {
    const account = getCurrentMockAccount()
    if (!account) return
    const dataMap = getUserDataMap()
    const current = dataMap[account] ? { ...dataMap[account] } : createDefaultUserData()
    const next = updater(current)
    dataMap[account] = next
    saveUserDataMap(dataMap)
}

export async function mockLoginRequest(formAccount, formPassword) {
    await new Promise((resolve) => setTimeout(resolve, 500))
    const mockUsers = getMockUsersFromStorage()

    const matchedUser = mockUsers.find(
        (user) => user.account === formAccount && user.password === formPassword
    )

    if (!matchedUser) {
        return {
            ok: false,
            code: 'INVALID_CREDENTIALS',
        }
    }
    ensureUserDataForAccount(matchedUser.account)
    localStorage.setItem('current_account', matchedUser.account)

    return {
        ok: true,
        token: `${matchedUser.token}_${Date.now()}`,
        user: {
            account: matchedUser.account,
            phone: matchedUser.phone,
        },
    }
}

export async function mockSendSmsCode(phone) {
    await new Promise((resolve) => setTimeout(resolve, 300))
    const code = '123456'
    const cache = getSmsCodeCache()
    cache[phone] = code
    saveSmsCodeCache(cache)
    return {
        ok: true,
        code,
    }
}

export async function mockRegisterRequest(formAccount, formPassword, formPhone, formCode) {
    await new Promise((resolve) => setTimeout(resolve, 500))

    const smsCache = getSmsCodeCache()
    if (smsCache[formPhone] !== formCode) {
        return {
            ok: false,
            code: 'INVALID_SMS_CODE',
        }
    }

    const mockUsers = getMockUsersFromStorage()
    const hasSameAccount = mockUsers.some((user) => user.account === formAccount)
    if (hasSameAccount) {
        return {
            ok: false,
            code: 'ACCOUNT_EXISTS',
        }
    }

    const hasSamePhone = mockUsers.some((user) => user.phone === formPhone)
    if (hasSamePhone) {
        return {
            ok: false,
            code: 'PHONE_EXISTS',
        }
    }

    const newUser = {
        account: formAccount,
        phone: formPhone,
        password: formPassword,
        token: `token_${formAccount}`,
    }
    mockUsers.push(newUser)
    saveMockUsers(mockUsers)
    ensureUserDataForAccount(formAccount)
    delete smsCache[formPhone]
    saveSmsCodeCache(smsCache)

    return {
        ok: true,
        user: {
            account: newUser.account,
            phone: newUser.phone,
        },
    }
}

export function getMockUsers() {
    const mockUsers = getMockUsersFromStorage()
    return mockUsers.map((user) => ({
        account: user.account,
        phone: user.phone,
    }))
}
