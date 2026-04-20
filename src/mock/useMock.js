const mockUsers = [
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

export async function mockLoginRequest(formAccount, formPhone, formPassword) {
    await new Promise((resolve) => setTimeout(resolve, 500))

    if (formPhone === '18888888888') {
        throw new Error('NETWORK_ERROR')
    }

    const matchedUser = mockUsers.find(
        (user) =>
            user.account === formAccount &&
            user.phone === formPhone &&
            user.password === formPassword
    )

    if (!matchedUser) {
        throw new Error('INVALID_CREDENTIALS')
    }

    return {
        token: `${matchedUser.token}_${Date.now()}`,
        user: {
            account: matchedUser.account,
            phone: matchedUser.phone,
        },
    }
}

export function getMockUsers() {
    return mockUsers.map((user) => ({
        account: user.account,
        phone: user.phone,
    }))
}
