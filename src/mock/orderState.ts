import { type AddressItem } from './addressState'
import { getCurrentUserBusinessData, updateCurrentUserBusinessData } from './useMock'

export type OrderProductItem = {
    productId: number
    name: string
    image: string
    spec: string
    price: string
    quantity: number
    subtotal: number
}

export type OrderItem = {
    id: number
    createdAt: string
    totalAmount: number
    address: AddressItem
    products: OrderProductItem[]
}

function readOrderStorage(): OrderItem[] {
    return getCurrentUserBusinessData().orders || []
}

function saveOrderStorage(list: OrderItem[]) {
    updateCurrentUserBusinessData((current) => ({
        ...current,
        orders: list,
    }))
}

export function getOrderList() {
    return readOrderStorage().sort((a, b) => Number(new Date(b.createdAt)) - Number(new Date(a.createdAt)))
}

export function createOrder(payload: Omit<OrderItem, 'id' | 'createdAt'>) {
    const list = readOrderStorage()
    list.unshift({
        id: Date.now(),
        createdAt: new Date().toISOString(),
        ...payload,
    })
    saveOrderStorage(list)
}

export function removeOrder(orderId: number) {
    const list = readOrderStorage().filter((item) => item.id !== orderId)
    saveOrderStorage(list)
}
