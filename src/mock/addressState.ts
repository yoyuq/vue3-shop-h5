import { getCurrentUserBusinessData, updateCurrentUserBusinessData } from './useMock'

export type AddressItem = {
    id: number
    receiver: string
    phone: string
    province: string
    city: string
    district: string
    detail: string
    isDefault: boolean
}

export const REGION_TREE: Record<string, Record<string, string[]>> = {
    广东省: {
        广州市: ['天河区', '越秀区', '海珠区'],
        深圳市: ['南山区', '福田区', '宝安区'],
    },
    浙江省: {
        杭州市: ['西湖区', '拱墅区', '滨江区'],
        宁波市: ['海曙区', '鄞州区', '江北区'],
    },
    江苏省: {
        南京市: ['玄武区', '秦淮区', '鼓楼区'],
        苏州市: ['姑苏区', '工业园区', '吴中区'],
    },
}

function getAddressStorage(): AddressItem[] {
    return getCurrentUserBusinessData().addresses || []
}

function saveAddressStorage(list: AddressItem[]) {
    updateCurrentUserBusinessData((current) => ({
        ...current,
        addresses: list,
    }))
}

export function getAddressList() {
    const list = getAddressStorage()
    return [...list].sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
}

export function getDefaultAddress() {
    return getAddressList().find((item) => item.isDefault) || null
}

export function addAddress(payload: Omit<AddressItem, 'id' | 'isDefault'>) {
    const list = getAddressStorage()
    const id = Date.now()
    const hasDefault = list.some((item) => item.isDefault)
    list.push({ id, ...payload, isDefault: !hasDefault })
    saveAddressStorage(list)
}

export function updateAddress(id: number, payload: Omit<AddressItem, 'id' | 'isDefault'>) {
    const list = getAddressStorage()
    const target = list.find((item) => item.id === id)
    if (!target) return
    Object.assign(target, payload)
    saveAddressStorage(list)
}

export function deleteAddress(id: number) {
    const list = getAddressStorage()
    const next = list.filter((item) => item.id !== id)
    if (next.length && !next.some((item) => item.isDefault)) {
        next[0].isDefault = true
    }
    saveAddressStorage(next)
}

export function setDefaultAddress(id: number) {
    const list = getAddressStorage()
    const hasTarget = list.some((item) => item.id === id)
    if (!hasTarget) return
    const next = list.map((item) => ({
        ...item,
        isDefault: item.id === id,
    }))
    saveAddressStorage(next)
}
