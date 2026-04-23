<template>
    <div v-if="product" class="detail-page">
        <div class="top-actions">
            <button type="button" class="ghost-btn" @click="goBack">返回</button>
            <button type="button" class="ghost-btn" @click="goHome">主界面</button>
        </div>

        <img :src="product.image" :alt="product.name" class="cover" />

        <h1 class="name">{{ product.name }}</h1>
        <p class="price">¥{{ product.price }}</p>
        <p class="meta">规格：{{ product.spec }}</p>
        <p class="meta">销量：{{ product.sales }}</p>
        <p class="desc">{{ product.description }}</p>
        <div class="detail-block">
            <h3>商品详情</h3>
            <p v-for="(paragraph, index) in product.detailDescription" :key="index" class="detail-paragraph">{{ paragraph }}</p>
        </div>

        <div class="cart-panel">
            <p>购物车已添加总数：{{ cartTotalCount }}</p>
            <div class="qty-control">
                <button type="button" class="qty-btn" @click="changeInputQty(-1)">-</button>
                <input v-model.number="inputQty" type="number" min="1" class="qty-input" @change="syncCartQuantity" />
                <button type="button" class="qty-btn" @click="changeInputQty(1)">+</button>
            </div>
        </div>

        <div class="bottom-actions">
            <button type="button" class="action-btn primary" @click="addToCart">加入购物车</button>
            <button type="button" class="action-btn" :class="{ liked: isFavorite }" @click="toggleFavorite">
                {{ isFavorite ? '已收藏' : '收藏商品' }}
            </button>
            <button type="button" class="action-btn" @click="shareProduct">分享(模拟)</button>
            <button type="button" class="action-btn cart-btn" @click="goCart">查看购物车</button>
        </div>
    </div>
    <div v-else class="detail-page">
        <p>商品不存在或已下架</p>
        <button type="button" class="action-btn primary" @click="goHome">返回主界面</button>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { showSuccessToast } from 'vant'
import { useRoute, useRouter } from 'vue-router'
import { getMockProductById } from '../mock/productsMock'
import {
    addProductToCart,
    getProductCartQuantity,
    isProductFavorite,
    setProductCartQuantity,
    toggleProductFavorite,
} from '../mock/shopState'

const router = useRouter()
const route = useRoute()
const productId = Number(route.params.id)
const inputQty = ref(getProductCartQuantity(productId))

const product = computed(() => getMockProductById(productId))
const isFavorite = computed(() => (product.value ? isProductFavorite(product.value.id) : false))
const cartTotalCount = computed(() => getProductCartQuantity(productId))

function goBack() {
    router.back()
}

function goHome() {
    router.push('/')
}

function goCart() {
    router.push('/cart')
}

function addToCart() {
    if (!product.value) return
    const qty = Math.max(1, Math.floor(inputQty.value || 1))
    inputQty.value = qty
    addProductToCart(product.value.id, qty)
    inputQty.value = getProductCartQuantity(product.value.id)
    showSuccessToast('已加入购物车')
}

function changeInputQty(delta: number) {
    inputQty.value = Math.max(1, Math.floor((inputQty.value || 1) + delta))
    syncCartQuantity()
}

function toggleFavorite() {
    if (!product.value) return
    const favoriteNow = toggleProductFavorite(product.value.id)
    showSuccessToast(favoriteNow ? '收藏成功' : '已取消收藏')
}

function shareProduct() {
    if (!product.value) return
    showSuccessToast(`已模拟分享：${product.value.name}`)
}

function syncCartQuantity() {
    if (!product.value) return
    const qty = Math.max(1, Math.floor(inputQty.value || 1))
    inputQty.value = qty
    setProductCartQuantity(product.value.id, qty)
    inputQty.value = getProductCartQuantity(product.value.id)
}
</script>

<style scoped>
.detail-page {
    max-width: 720px;
    margin: 16px auto;
    padding: 16px;
    background: #fff;
    border-radius: 12px;
}

.top-actions {
    display: flex;
    gap: 10px;
    margin-bottom: 12px;
}

.ghost-btn {
    border: 1px solid #cfd6e4;
    border-radius: 8px;
    height: 34px;
    padding: 0 14px;
    background: #fff;
    cursor: pointer;
}

.cover {
    width: 100%;
    height: 260px;
    border-radius: 10px;
    object-fit: cover;
}

.name {
    margin-top: 14px;
    font-size: 22px;
}

.price {
    margin-top: 8px;
    color: #ee0a24;
    font-size: 24px;
    font-weight: 700;
}

.meta {
    margin-top: 6px;
    color: #666;
}

.desc {
    margin-top: 10px;
    color: #333;
    line-height: 1.6;
}

.detail-block {
    margin-top: 14px;
    padding: 12px;
    background: #f8fbff;
    border-radius: 8px;
}

.detail-paragraph {
    margin-top: 6px;
    color: #444;
    line-height: 1.7;
}

.cart-panel {
    margin-top: 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border: 1px solid #e8edf6;
    border-radius: 8px;
    padding: 10px 12px;
}

.qty-control {
    display: flex;
    align-items: center;
    gap: 8px;
}

.qty-btn {
    width: 30px;
    height: 30px;
    border: 1px solid #cfd6e4;
    border-radius: 6px;
    background: #fff;
    cursor: pointer;
}

.qty-input {
    width: 70px;
    height: 30px;
    border: 1px solid #cfd6e4;
    border-radius: 6px;
    text-align: center;
}

.bottom-actions {
    margin-top: 16px;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
}

.action-btn {
    border: 1px solid #d6deed;
    background: #f8fafe;
    height: 40px;
    border-radius: 8px;
    cursor: pointer;
}

.action-btn.primary {
    background: #1989fa;
    color: #fff;
    border-color: #1989fa;
}

.action-btn.liked {
    border-color: #ff976a;
    color: #ff6a00;
    background: #fff7f2;
}

.cart-btn {
    background: #e8f4ff;
    border-color: #99c8ff;
}
</style>
