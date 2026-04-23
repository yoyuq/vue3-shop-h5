export interface MockLoginResult {
    ok: true
    token: string
    user: {
        account: string
        phone: string
    }
}

export interface MockLoginFailedResult {
    ok: false
    code: 'INVALID_CREDENTIALS'
}

export interface MockUserPreview {
    account: string
    phone: string
}

export interface MockRegisterResult {
    ok: true
    user: {
        account: string
        phone: string
    }
}

export interface MockRegisterFailedResult {
    ok: false
    code: 'INVALID_SMS_CODE' | 'ACCOUNT_EXISTS' | 'PHONE_EXISTS'
}

export interface MockSmsCodeResult {
    ok: true
    code: string
}

export interface MockUserBusinessData {
    addresses: any[]
    cartItems: any[]
    favoriteIds: number[]
    orders: any[]
}

export function mockLoginRequest(
    formAccount: string,
    formPassword: string
): Promise<MockLoginResult | MockLoginFailedResult>

export function mockSendSmsCode(phone: string): Promise<MockSmsCodeResult>

export function mockRegisterRequest(
    formAccount: string,
    formPassword: string,
    formPhone: string,
    formCode: string
): Promise<MockRegisterResult | MockRegisterFailedResult>

export function getMockUsers(): MockUserPreview[]

export function getCurrentMockAccount(): string

export function getCurrentUserBusinessData(): MockUserBusinessData

export function updateCurrentUserBusinessData(
    updater: (current: MockUserBusinessData) => MockUserBusinessData
): void
