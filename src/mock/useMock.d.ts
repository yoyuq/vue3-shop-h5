export interface MockLoginResult {
    token: string
    user: {
        account: string
        phone: string
    }
}

export interface MockUserPreview {
    account: string
    phone: string
}

export function mockLoginRequest(
    formAccount: string,
    formPhone: string,
    formPassword: string
): Promise<MockLoginResult>

export function getMockUsers(): MockUserPreview[]
