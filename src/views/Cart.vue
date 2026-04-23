<template>
    <div class="cart-page">
        <h1>购物车</h1>
        <p class="desc">支持全选、默认单选、数量增减、删除和结算。</p>

        <div class="toolbar">
            <label class="select-all">
                <input type="checkbox" :checked="allSelected" @change="toggleSelectAll($event)" />
                <span>全选</span>
            </label>
            <span class="hint">不勾选全选时，默认单选模式</span>
        </div>

        <div v-if="cartRows.length" class="cart-list">
            <article v-for="row in cartRows" :key="row.productId" class="cart-item">
                <input
                    type="checkbox"
                    :checked="row.selected"
                    @change="handleCheckboxChange(row.productId, $event)"
                />
                <img :src="row.product.image" :alt="row.product.name" class="item-image" />
                <div class="item-body">
                    <h3 class="item-name">{{ row.product.name }}</h3>
                    <p class="item-meta">规格：{{ row.product.spec }}</p>
                    <p class="item-meta">单价：¥{{ row.product.price }}</p>
                    <div class="qty-wrap">
                        <button type="button" class="qty-btn" @click="changeQty(row.productId, -1)">-</button>
                        <span>{{ row.quantity }}</span>
                        <button type="button" class="qty-btn" @click="changeQty(row.productId, 1)">+</button>
                    </div>
                    <p class="subtotal">小计：¥{{ getSubtotal(row).toFixed(2) }}</p>
                    <button type="button" class="delete-btn" @click="removeItem(row.productId)">删除商品</button>
                </div>
            </article>
        </div>
        <van-empty v-else description="购物车为空~" />

        <div class="footer">
            <p>已选 {{ selectedCount }} 件</p>
            <p class="total">合计：¥{{ totalPrice.toFixed(2) }}</p>
        </div>
        <van-button type="success" block class="checkout-entry" @click="showCheckoutPanel = !showCheckoutPanel">
            {{ showCheckoutPanel ? '收起结算信息' : '去结算' }}
        </van-button>

        <div v-if="showCheckoutPanel" class="checkout">
            <h3>结算信息</h3>
            <div class="address-checkout">
                <h4>收货地址</h4>
                <div v-if="addressList.length" class="address-options">
                    <label v-for="address in addressList" :key="address.id" class="address-option">
                        <input v-model="selectedAddressId" type="radio" :value="address.id" />
                        <span>
                            {{ address.isDefault ? '[默认] ' : '' }}{{ address.receiver }} {{ address.phone }}，
                            {{ address.province }}{{ address.city }}{{ address.district }}{{ address.detail }}
                        </span>
                    </label>
                </div>
                <div v-else class="address-empty">
                    <p>当前用户暂无地址，请先添加地址后再结算。</p>
                    <van-button size="small" type="primary" @click="goAddAddress">去新增地址</van-button>
                </div>
            </div>
            <p>商品总件数：{{ totalQuantity }} 件</p>
            <p>应付金额：¥{{ totalPrice.toFixed(2) }}</p>
            <van-button type="success" block :disabled="selectedCount === 0" @click="checkout">确认结算</van-button>
        </div>
        <van-button type="primary" block class="back-btn" @click="goHome">返回首页</van-button>
    </div>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { showFailToast, showSuccessToast } from 'vant'
import { useRouter } from 'vue-router'
import { getMockProductById } from '../mock/productsMock'
import { getAddressList, getDefaultAddress } from '../mock/addressState'
import { createOrder } from '../mock/orderState'
import {
    getCartItems,
    removeCartItem,
    removeSelectedCartItems,
    updateCartItemQuantity,
    updateCartItemSelected,
} from '../mock/shopState'

const router = useRouter()
const isFullSelectMode = ref(false)
const showCheckoutPanel = ref(false)
const cartStorageRows = ref(getCartItems())
const addressList = ref(getAddressList())
const selectedAddressId = ref<number | null>(getDefaultAddress()?.id || null)

const cartRows = computed(() =>
    cartStorageRows.value
        .map((item) => ({
            ...item,
            product: getMockProductById(item.productId),
        }))
        .filter((item) => Boolean(item.product))
        .map((item) => ({ ...item, product: item.product! }))
)

const allSelected = computed(() => cartRows.value.length > 0 && cartRows.value.every((row) => row.selected))
const selectedCount = computed(() => cartRows.value.filter((row) => row.selected).length)
const totalQuantity = computed(() => cartRows.value.reduce((sum, row) => sum + row.quantity, 0))
const totalPrice = computed(() =>
    cartRows.value
        .filter((row) => row.selected)
        .reduce((sum, row) => sum + Number(row.product.price) * row.quantity, 0)
)

function goHome() {
    router.push('/')
}

function reloadCartRows() {
    cartStorageRows.value = getCartItems()
}

function reloadAddressList() {
    addressList.value = getAddressList()
    if (!selectedAddressId.value && addressList.value.length) {
        selectedAddressId.value = addressList.value[0].id
    }
}

function toggleItemSelected(productId: number, checked: boolean) {
    if (!isFullSelectMode.value && checked) {
        cartRows.value.forEach((row) => {
            if (row.productId !== productId && row.selected) {
                updateCartItemSelected(row.productId, false)
            }
        })
        updateCartItemSelected(productId, true)
        reloadCartRows()
        return
    }
    updateCartItemSelected(productId, checked)
    reloadCartRows()
}

function handleCheckboxChange(productId: number, event: Event) {
    const target = event.target as HTMLInputElement | null
    toggleItemSelected(productId, Boolean(target?.checked))
}

function toggleSelectAll(event: Event) {
    const target = event.target as HTMLInputElement | null
    const checked = Boolean(target?.checked)
    isFullSelectMode.value = checked
    if (checked) {
        cartRows.value.forEach((row) => updateCartItemSelected(row.productId, true))
    } else {
        cartRows.value.forEach((row, index) => {
            updateCartItemSelected(row.productId, index === 0)
        })
    }
    reloadCartRows()
}

function changeQty(productId: number, delta: number) {
    const row = cartRows.value.find((item) => item.productId === productId)
    if (!row) return
    updateCartItemQuantity(productId, row.quantity + delta)
    reloadCartRows()
}

function getSubtotal(row: { quantity: number; product: { price: string } }) {
    return Number(row.product.price) * row.quantity
}

function removeItem(productId: number) {
    removeCartItem(productId)
    reloadCartRows()
}

function checkout() {
    reloadAddressList()
    if (!addressList.value.length) {
        showFailToast('请先添加地址')
        goAddAddress()
        return
    }
    const selectedAddress = addressList.value.find((item) => item.id === selectedAddressId.value) || addressList.value[0]
    createOrder({
        totalAmount: totalPrice.value,
        address: selectedAddress,
        products: cartRows.value
            .filter((row) => row.selected)
            .map((row) => ({
                productId: row.productId,
                name: row.product.name,
                image: row.product.image,
                spec: row.product.spec,
                price: row.product.price,
                quantity: row.quantity,
                subtotal: Number(row.product.price) * row.quantity,
            })),
    })
    removeSelectedCartItems()
    reloadCartRows()
    showSuccessToast(`结算成功（模拟），支付 ¥${totalPrice.value.toFixed(2)}`)
}

function goAddAddress() {
    router.push('/user?tab=address')
}
</script>
<style scoped>
.cart-page {
    padding: 20px;
    max-width: 760px;
    margin: 20px auto;
    background: #fff;
    border-radius: 12px;
}

.desc {
    margin: 8px 0 16px;
    color: #666;
}

.toolbar {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 14px;
}

.select-all {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
}

.hint {
    color: #666;
    font-size: 13px;
}

.cart-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.cart-item {
    display: flex;
    gap: 12px;
    border: 1px solid #e8edf6;
    border-radius: 10px;
    padding: 10px;
}

.item-image {
    width: 110px;
    height: 110px;
    object-fit: cover;
    border-radius: 8px;
}

.item-body {
    flex: 1;
}

.item-name {
    font-size: 16px;
    margin-bottom: 6px;
}

.item-meta {
    color: #666;
    font-size: 14px;
    margin-bottom: 4px;
}

.qty-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 6px;
}

.qty-btn {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    border: 1px solid #cfd6e4;
    background: #fff;
    cursor: pointer;
}

.subtotal {
    margin-top: 8px;
    color: #ee0a24;
    font-weight: 600;
}

.delete-btn {
    margin-top: 8px;
    border: 1px solid #ffc6c6;
    background: #fff6f6;
    color: #d93025;
    border-radius: 6px;
    height: 30px;
    padding: 0 10px;
    cursor: pointer;
}

.footer {
    margin-top: 14px;
    padding-top: 10px;
    border-top: 1px solid #edf2f8;
    display: flex;
    justify-content: space-between;
}

.total {
    color: #ee0a24;
    font-weight: 700;
}

.checkout {
    margin-top: 14px;
    border: 1px solid #e8edf6;
    border-radius: 10px;
    padding: 12px;
    display: grid;
    gap: 8px;
}

.checkout-entry {
    margin-top: 12px;
}

.address-checkout {
    border: 1px dashed #d9e3f3;
    border-radius: 8px;
    padding: 8px;
}

.address-options {
    display: grid;
    gap: 6px;
    margin-top: 6px;
}

.address-option {
    display: flex;
    gap: 6px;
    align-items: flex-start;
    font-size: 13px;
}

.address-empty {
    margin-top: 6px;
    display: grid;
    gap: 8px;
    color: #666;
}

.back-btn {
    margin-top: 30px;
    margin-left: 30px;
}

.cart-page p,
.cart-page h1,
.cart-page h3,
.cart-page h4,
.cart-page span {
    cursor: default;
}
</style>