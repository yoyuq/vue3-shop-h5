import { getMockProductById } from './productsMock'
import { getCurrentUserBusinessData, updateCurrentUserBusinessData } from './useMock'

export type CartStorageItem = {
    productId: number
    quantity: number
    selected: boolean
}

function readCartStorage(): CartStorageItem[] {
    return getCurrentUserBusinessData().cartItems || []
}

function saveCartStorage(items: CartStorageItem[]) {
    updateCurrentUserBusinessData((current) => ({
        ...current,
        cartItems: items,
    }))
}

function readFavoriteStorage(): number[] {
    const favoriteIds = getCurrentUserBusinessData().favoriteIds || []
    return favoriteIds.filter((id) => typeof id === 'number')
}

function saveFavoriteStorage(ids: number[]) {
    updateCurrentUserBusinessData((current) => ({
        ...current,
        favoriteIds: ids,
    }))
}

export function getCartItems() {
    return readCartStorage().filter((item) => Boolean(getMockProductById(item.productId)))
}

export function getCartTotalCount() {
    return getCartItems().reduce((sum, item) => sum + item.quantity, 0)
}

export function getProductCartQuantity(productId: number) {
    const target = getCartItems().find((item) => item.productId === productId)
    return target ? target.quantity : 1
}

export function addProductToCart(productId: number, amount = 1) {
    const current = readCartStorage()
    const existed = current.find((item) => item.productId === productId)
    if (existed) {
        existed.quantity += amount
    } else {
        current.push({ productId, quantity: Math.max(1, amount), selected: true })
    }
    saveCartStorage(current)
}

export function setProductCartQuantity(productId: number, quantity: number) {
    const current = readCartStorage()
    const existed = current.find((item) => item.productId === productId)
    const validQuantity = Math.max(1, Math.floor(quantity || 1))
    if (existed) {
        existed.quantity = validQuantity
    } else {
        current.push({ productId, quantity: validQuantity, selected: true })
    }
    saveCartStorage(current)
}

export function updateCartItemQuantity(productId: number, quantity: number) {
    const current = readCartStorage()
    const target = current.find((item) => item.productId === productId)
    if (!target) return
    target.quantity = Math.max(1, quantity)
    saveCartStorage(current)
}

export function updateCartItemSelected(productId: number, selected: boolean) {
    const current = readCartStorage()
    const target = current.find((item) => item.productId === productId)
    if (!target) return
    target.selected = selected
    saveCartStorage(current)
}

export function updateAllCartSelected(selected: boolean) {
    const current = readCartStorage()
    saveCartStorage(current.map((item) => ({ ...item, selected })))
}

export function removeCartItem(productId: number) {
    const current = readCartStorage()
    saveCartStorage(current.filter((item) => item.productId !== productId))
}

export function removeSelectedCartItems() {
    const current = readCartStorage()
    saveCartStorage(current.filter((item) => !item.selected))
}

export function isProductFavorite(productId: number) {
    return readFavoriteStorage().includes(productId)
}

export function getFavoriteProductIds() {
    return readFavoriteStorage()
}

export function toggleProductFavorite(productId: number) {
    const current = readFavoriteStorage()
    if (current.includes(productId)) {
        const next = current.filter((id) => id !== productId)
        saveFavoriteStorage(next)
        return false
    }
    current.push(productId)
    saveFavoriteStorage(current)
    return true
}

export function removeFavoriteProduct(productId: number) {
    const current = readFavoriteStorage()
    saveFavoriteStorage(current.filter((id) => id !== productId))
}
