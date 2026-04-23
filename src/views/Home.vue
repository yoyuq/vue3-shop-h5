<template>
    <div class="home-page">
        <div class="search-wrap">
            <input
                v-model.trim="searchKeyword"
                class="search-input"
                type="text"
                placeholder="搜索商品/品牌/优惠"
            />
            <button class="search-btn" type="button">搜索</button>
        </div>

        <p class="desc">欢迎来到商城主界面</p>

        <div class="banner-section">
            <div class="banner-track" :style="{ transform: `translateX(-${currentBanner * 100}%)` }">
                <div v-for="banner in banners" :key="banner.id" class="banner-item">
                    <img :src="banner.image" :alt="banner.title" />
                    <div class="banner-mask">
                        <h3>{{ banner.title }}</h3>
                        <p>{{ banner.subtitle }}</p>
                    </div>
                </div>
            </div>
            <div class="banner-dots">
                <span
                    v-for="(_, index) in banners"
                    :key="index"
                    class="dot"
                    :class="{ active: currentBanner === index }"
                    @click="currentBanner = index"
                ></span>
            </div>
        </div>

        <div class="nav-grid">
            <div v-for="item in navItems" :key="item.name" class="nav-item">
                <img :src="item.image" :alt="item.name" class="nav-image" />
                <span>{{ item.name }}</span>
            </div>
        </div>

        <section class="product-section">
            <div class="section-head">
                <h2>商品列表</h2>
                <div class="section-head-right">
                    <span>共 {{ products.length }} 件商品</span>
                    <div class="sort-dropdown" @mouseenter="handleSortMouseEnter" @mouseleave="closeSortMenu">
                        <button class="sort-trigger" type="button" @click="openSortMenuByClick">排序</button>
                        <div v-show="isSortMenuOpen" class="sort-menu">
                            <button
                                class="sort-btn"
                                type="button"
                                :class="{ active: sortType === 'priceAsc' }"
                                @click="selectSort('priceAsc')"
                            >
                                价格升序
                            </button>
                            <button
                                class="sort-btn"
                                type="button"
                                :class="{ active: sortType === 'priceDesc' }"
                                @click="selectSort('priceDesc')"
                            >
                                价格降序
                            </button>
                            <button
                                class="sort-btn"
                                type="button"
                                :class="{ active: sortType === 'salesDesc' }"
                                @click="selectSort('salesDesc')"
                            >
                                销量排序
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div class="product-grid">
                <article
                    v-for="item in sortedProducts"
                    :key="item.id"
                    class="product-card"
                    @click="goProductDetail(item.id)"
                >
                    <img :src="item.image" :alt="item.name" class="product-image" />
                    <h3 class="product-name">{{ item.name }}</h3>
                    <p class="product-price">¥{{ item.price }}</p>
                    <p class="product-sales">销量 {{ item.sales }}</p>
                </article>
            </div>
        </section>
        <!-- 商品最后  -->
        <div class="end">
            <hr />
            <footer class="footer">
                <div class="footer-nav">
                    <div class="column" v-for="navItem in navList" :key="navItem.title">
                        <h4>{{ navItem.title }}</h4>
                        <ul>
                            <li v-for="link in navItem.links" :key="link.text">
                                <a href="#">{{ link.text }}</a>
                            </li>
                        </ul>
                    </div>
                </div>
                <hr />
            </footer>
        </div>

        <div class="actions">
            <button
                v-if="isLoggedIn"
                class="action-btn status"
                type="button"
                :class="{ logged: isLoggedIn, unlogged: !isLoggedIn }"
                @click="handleUserEntry"
            >
                {{ isLoggedIn ? '已登录' : '未登录' }}
            </button>
            <button v-else class="action-btn secondary" type="button" @click="goLogin">去登录</button>
            <button class="action-btn primary" type="button" @click="goCart">去购物车</button>
        </div>
    </div>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { closeToast, showSuccessToast } from 'vant'
import { getMockProducts, type ProductItem } from '../mock/productsMock'

const router = useRouter()
const route = useRoute()
const isLoggedIn = ref(false)
const searchKeyword = ref('')
const currentBanner = ref(0)
const sortType = ref<'priceAsc' | 'priceDesc' | 'salesDesc'>('salesDesc')
const isSortMenuOpen = ref(false)
const lockUntilFirstHover = ref(false)
let bannerTimer: ReturnType<typeof setInterval> | null = null

const products = ref<ProductItem[]>(getMockProducts())
const sortedProducts = computed(() => {
    const list = [...products.value]
    if (sortType.value === 'priceAsc') {
        return list.sort((a, b) => Number(a.price) - Number(b.price))
    }
    if (sortType.value === 'priceDesc') {
        return list.sort((a, b) => Number(b.price) - Number(a.price))
    }
    return list.sort((a, b) => Number(b.sales) - Number(a.sales))
})

const banners = [
    {
        id: 1,
        title: '春季大促',
        subtitle: '全场低至 5 折起',
        image: 'https://picsum.photos/900/300?random=21',
    },
    {
        id: 2,
        title: '爆款秒杀',
        subtitle: '限时疯抢，先到先得',
        image: 'https://picsum.photos/900/300?random=22',
    },
    {
        id: 3,
        title: '新人专享',
        subtitle: '领 100 元礼包券',
        image: 'https://picsum.photos/900/300?random=23',
    },
]

const navItems = [
    { name: '分类', image: 'https://picsum.photos/120/120?random=31' },
    { name: '秒杀', image: 'https://picsum.photos/120/120?random=32' },
    { name: '优惠券', image: 'https://picsum.photos/120/120?random=33' },
    { name: '拼团', image: 'https://picsum.photos/120/120?random=34' },
    { name: '新品', image: 'https://picsum.photos/120/120?random=35' },
    { name: '排行榜', image: 'https://picsum.photos/120/120?random=36' },
]

const navList = [
    {title : '规则协议',links : [{text : '购物规则',url :'#'},{text : '平台服务协议' ,url :'#'}]},
    {title : '规则协议',links : [{text : '购物规则',url :'#'},{text : '平台服务协议' ,url :'#'}]},
    {title : '规则协议',links : [{text : '购物规则',url :'#'},{text : '平台服务协议' ,url :'#'}]},
]
function openSortMenuByClick() {
    isSortMenuOpen.value = true
    lockUntilFirstHover.value = true
}

function handleSortMouseEnter() {
    isSortMenuOpen.value = true
    if (lockUntilFirstHover.value) {
        lockUntilFirstHover.value = false
    }
}

function closeSortMenu() {
    if (lockUntilFirstHover.value) return
    isSortMenuOpen.value = false
}

function selectSort(type: 'priceAsc' | 'priceDesc' | 'salesDesc') {
    sortType.value = type
    isSortMenuOpen.value = true
}

function goLogin() {
    router.push('/login')
}

function goCart() {
    router.push('/cart')
}

function goProductDetail(productId: number) {
    router.push(`/product/${productId}`)
}

function handleUserEntry() {
    if (isLoggedIn.value) {
        router.push('/user')
        return
    }
    goLogin()
}

onMounted(() => {
    closeToast()
    isLoggedIn.value = Boolean(localStorage.getItem('token'))
    bannerTimer = setInterval(() => {
        currentBanner.value = (currentBanner.value + 1) % banners.length
    }, 2500)

    if (route.query.loggedIn === '1') {
        isLoggedIn.value = true
        showSuccessToast('登录成功，欢迎回来')
        router.replace('/')
    }
})

onBeforeUnmount(() => {
    if (bannerTimer) {
        clearInterval(bannerTimer)
        bannerTimer = null
    }
})
</script>
<style scoped>
.home-page {
    position: relative;
    padding: 20px;
    padding-top: 84px;
    padding-bottom: 24px;
    min-height: 100vh;
    max-width: 960px;
    margin: 0 auto;
}

.desc {
    margin: 8px 0;
    color: #666;
}

.actions {
    position: absolute;
    top: 18px;
    right: 20px;
    display: flex;
    gap: 12px;
}

.search-wrap {
    display: flex;
    gap: 10px;
    margin-bottom: 14px;
    padding-right: 260px;
}

.search-input {
    flex: 1;
    height: 38px;
    border: 1px solid #dcdfe6;
    border-radius: 20px;
    padding: 0 14px;
    outline: none;
}

.search-btn {
    height: 38px;
    border: none;
    border-radius: 20px;
    padding: 0 18px;
    background: #1989fa;
    color: #fff;
    cursor: pointer;
}

.banner-section {
    overflow: hidden;
    border-radius: 12px;
    position: relative;
    margin-bottom: 16px;
}

.banner-track {
    display: flex;
    transition: transform 0.4s ease;
}

.banner-item {
    min-width: 100%;
    position: relative;
}

.banner-item img {
    width: 100%;
    height: 190px;
    object-fit: cover;
    display: block;
}

.banner-mask {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 16px;
    color: #fff;
    background: linear-gradient(to top, rgba(0, 0, 0, 0.55), transparent);
    text-align: left;
}

.banner-mask h3 {
    margin: 0;
    font-size: 20px;
}

.banner-mask p {
    margin-top: 6px;
    font-size: 14px;
}

.banner-dots {
    position: absolute;
    bottom: 10px;
    right: 12px;
    display: flex;
    gap: 6px;
}

.dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.65);
    cursor: pointer;
}

.dot.active {
    width: 18px;
    border-radius: 12px;
    background: #fff;
}

.nav-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-bottom: 10px;
}

.nav-item {
    background: #fff;
    border-radius: 10px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    box-shadow: 0 1px 8px rgba(0, 0, 0, 0.05);
}

.nav-image {
    width: 56px;
    height: 56px;
    border-radius: 12px;
    object-fit: cover;
}

.product-section {
    margin-top: 16px;
}

.section-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
}

.section-head h2 {
    margin: 0;
    font-size: 20px;
}

.section-head span {
    color: #666;
    font-size: 13px;
}

.section-head-right {
    display: flex;
    align-items: center;
    gap: 10px;
}

.sort-dropdown {
    position: relative;
}

.sort-trigger {
    height: 30px;
    padding: 0 12px;
    border: 1px solid #dcdfe6;
    border-radius: 14px;
    background: #fff;
    cursor: pointer;
    color: #555;
}

.sort-trigger:hover {
    background: #e9edf5;
}

.sort-menu {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    width: 110px;
    background: #fff;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
    padding: 6px;
    z-index: 20;
}

.sort-btn {
    width: 100%;
    height: 30px;
    border: none;
    border-radius: 6px;
    background: transparent;
    text-align: left;
    padding: 0 8px;
    color: #555;
    cursor: pointer;
}

.sort-btn:hover {
    background: #dfe8f6;
}

.sort-btn.active {
    color: #1989fa;
    background: #eef6ff;
}

.product-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
}

.product-card {
    background: #fff;
    border-radius: 10px;
    padding: 10px;
    box-shadow: 0 1px 8px rgba(0, 0, 0, 0.05);
    text-align: left;
    cursor: pointer;
}

.product-image {
    width: 100%;
    height: 150px;
    object-fit: cover;
    border-radius: 8px;
    display: block;
}

.product-name {
    margin: 8px 0 4px;
    font-size: 14px;
    color: #222;
}

.product-price {
    margin: 0;
    color: #ee0a24;
    font-size: 16px;
    font-weight: 600;
}

.product-sales {
    margin: 4px 0 0;
    color: #888;
    font-size: 12px;
}

.action-btn {
    height: 36px;
    padding: 0 14px;
    border-radius: 8px;
    border: none;
    cursor: pointer;
}

.status {
    cursor: default;
}

.logged {
    background: #e8f9ef;
    color: #19a15f;
    border: 1px solid #9addbc;
}

.unlogged {
    background: #fff7e8;
    color: #d48806;
    border: 1px solid #ffd591;
}

.primary {
    background: #1989fa;
    color: #fff;
}

.secondary {
    background: #fff;
    color: #1989fa;
    border: 1px solid #1989fa;
}

.danger {
    background: #fff;
    color: #ee0a24;
    border: 1px solid #ee0a24;
}
.end {
    margin-top:30px ;
    width: 960px;
    background-color: #e8f9ef;
}
.footer{
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px 20px;
    color: #666;
    font-size: 14px;
}
.footer-nav{
    display: flex;
    justify-content: space-between;
    margin-bottom:30px;
}
</style>