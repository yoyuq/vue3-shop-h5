<template>
    <div class="user-page">
        <h1>用户界面</h1>
        <p class="desc">地址管理、收藏列表、订单记录。</p>

        <section class="panel">
            <div class="panel-head">
                <h3>地址列表</h3>
                <div class="btn-row">
                    <button type="button" @click="addressExpanded = !addressExpanded">
                        {{ addressExpanded ? '收起列表' : '展开列表' }}
                    </button>
                </div>
            </div>
            <div v-if="addressExpanded">
                <div class="btn-row">
                    <button type="button" class="primary" @click="toggleAddressForm">
                        {{ showAddressForm ? '收起新增地址' : '新增地址' }}
                    </button>
                    <button v-if="selectedAddressIds.length" type="button" class="danger" @click="removeSelectedAddresses">
                        删除选中地址
                    </button>
                </div>
                <div v-if="addressList.length" class="address-list">
                    <article v-for="item in addressList" :key="item.id" class="address-item">
                        <label class="select-item">
                            <input v-model="selectedAddressIds" type="checkbox" :value="item.id" />
                            <span>选择</span>
                        </label>
                        <p>{{ item.isDefault ? '[默认] ' : '' }}{{ item.receiver }} {{ item.phone }}</p>
                        <p>{{ item.province }} {{ item.city }} {{ item.district }} {{ item.detail }}</p>
                        <div class="btn-row">
                            <button type="button" @click="setAsDefault(item.id)">设为默认</button>
                            <button type="button" @click="startEdit(item.id)">编辑</button>
                        </div>
                    </article>
                </div>
                <van-empty v-else description="暂无地址，请先新增" />
            </div>
            <p v-else class="collapsed-tip">点击“展开列表”后可选择与操作地址内容。</p>

            <div v-if="addressExpanded && (showAddressForm || editingId)" class="form-wrap">
                <h4>{{ editingId ? '编辑地址' : '新增地址' }}</h4>
                <div class="form-grid">
                    <input v-model.trim="form.receiver" placeholder="收货人" />
                    <input v-model.trim="form.phone" placeholder="手机号" />
                    <select v-model="form.province" @change="onProvinceChange">
                        <option value="">选择省</option>
                        <option v-for="province in provinceOptions" :key="province" :value="province">{{ province }}</option>
                    </select>
                    <select v-model="form.city" :disabled="!form.province" @change="onCityChange">
                        <option value="">选择市</option>
                        <option v-for="city in cityOptions" :key="city" :value="city">{{ city }}</option>
                    </select>
                    <select v-model="form.district" :disabled="!form.city">
                        <option value="">选择区</option>
                        <option v-for="district in districtOptions" :key="district" :value="district">{{ district }}</option>
                    </select>
                    <input v-model.trim="form.detail" placeholder="详细地址（街道/门牌号）" />
                </div>
                <div class="btn-row">
                    <button type="button" class="primary" @click="submitAddress">{{ editingId ? '保存修改' : '新增地址' }}</button>
                    <button type="button" @click="resetForm">重置</button>
                </div>
            </div>
        </section>

        <section class="panel">
            <div class="panel-head">
                <h3>收藏列表</h3>
                <button type="button" @click="favoriteExpanded = !favoriteExpanded">
                    {{ favoriteExpanded ? '收起列表' : '展开列表' }}
                </button>
            </div>
            <div v-if="favoriteExpanded">
                <div v-if="favoriteProducts.length" class="favorite-list">
                    <article v-for="item in favoriteProducts" :key="item.id" class="favorite-item">
                        <img :src="item.image" :alt="item.name" />
                        <div class="favorite-main">
                            <p>{{ item.name }}</p>
                            <p class="sub-text">规格：{{ item.spec }}</p>
                            <p class="sub-text">价格：¥{{ item.price }}</p>
                        </div>
                        <button type="button" class="favorite-remove" @click="removeFavorite(item.id)">删除</button>
                    </article>
                </div>
                <van-empty v-else description="暂无收藏商品" />
            </div>
            <p v-else class="collapsed-tip">点击“展开列表”后可查看收藏商品。</p>
        </section>

        <section class="panel">
            <div class="panel-head">
                <h3>订单记录</h3>
                <button type="button" @click="orderExpanded = !orderExpanded">
                    {{ orderExpanded ? '收起列表' : '展开列表' }}
                </button>
            </div>
            <div v-if="orderExpanded">
                <div v-if="orderList.length" class="order-list">
                    <article v-for="order in orderList" :key="order.id" class="order-item">
                        <p>订单号：{{ order.id }}</p>
                        <p>下单时间：{{ formatTime(order.createdAt) }}</p>
                        <p>
                            收货地址：{{ order.address.receiver }} {{ order.address.phone }}，
                            {{ order.address.province }}{{ order.address.city }}{{ order.address.district }}{{ order.address.detail }}
                        </p>
                        <p class="order-total">订单金额：¥{{ order.totalAmount.toFixed(2) }}</p>
                        <div class="order-products">
                            <p v-for="product in order.products" :key="`${order.id}_${product.productId}`">
                                {{ product.name }}（{{ product.spec }}）x{{ product.quantity }}，小计 ¥{{ product.subtotal.toFixed(2) }}
                            </p>
                        </div>
                        <div class="btn-row">
                            <button type="button" class="danger" @click="removeOrderItem(order.id)">删除订单记录</button>
                        </div>
                    </article>
                </div>
                <van-empty v-else description="暂无订单记录" />
            </div>
            <p v-else class="collapsed-tip">点击“展开列表”后可查看订单信息。</p>
        </section>

        <div class="bottom-actions">
            <van-button type="primary" block @click="goHome">返回首页</van-button>
            <van-button type="danger" block class="logout-btn" @click="logout">退出登录</van-button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { showFailToast, showSuccessToast } from 'vant'
import { useRoute, useRouter } from 'vue-router'
import {
    REGION_TREE,
    addAddress,
    deleteAddress,
    getAddressList,
    setDefaultAddress,
    type AddressItem,
    updateAddress,
} from '../mock/addressState'
import { getOrderList, removeOrder, type OrderItem } from '../mock/orderState'
import { getMockProductById } from '../mock/productsMock'
import { getFavoriteProductIds, removeFavoriteProduct } from '../mock/shopState'

const router = useRouter()
const route = useRoute()
const addressList = ref<AddressItem[]>(getAddressList())
const orderList = ref<OrderItem[]>(getOrderList())
const selectedAddressIds = ref<number[]>([])
const showAddressForm = ref(false)
const addressExpanded = ref(false)
const favoriteExpanded = ref(false)
const orderExpanded = ref(false)
const editingId = ref<number | null>(null)

const form = ref({
    receiver: '',
    phone: '',
    province: '',
    city: '',
    district: '',
    detail: '',
})

const provinceOptions = Object.keys(REGION_TREE)
const cityOptions = computed(() => {
    if (!form.value.province) return []
    return Object.keys(REGION_TREE[form.value.province] || {})
})
const districtOptions = computed(() => {
    if (!form.value.province || !form.value.city) return []
    return REGION_TREE[form.value.province]?.[form.value.city] || []
})
const favoriteProducts = computed(() =>
    getFavoriteProductIds()
        .map((id) => getMockProductById(id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item))
)

function reloadAddressList() {
    addressList.value = getAddressList()
}

function reloadOrderList() {
    orderList.value = getOrderList()
}

function onProvinceChange() {
    form.value.city = ''
    form.value.district = ''
}

function onCityChange() {
    form.value.district = ''
}

function validateForm() {
    const { receiver, phone, province, city, district, detail } = form.value
    if (!receiver || !phone || !province || !city || !district || !detail) {
        showFailToast('请完整填写地址信息')
        return false
    }
    return true
}

function submitAddress() {
    if (!validateForm()) return
    const payload = { ...form.value }
    if (editingId.value) {
        updateAddress(editingId.value, payload)
        showSuccessToast('地址已更新')
    } else {
        addAddress(payload)
        showSuccessToast('地址新增成功')
    }
    reloadAddressList()
    resetForm()
    showAddressForm.value = false
}

function resetForm() {
    editingId.value = null
    form.value = {
        receiver: '',
        phone: '',
        province: '',
        city: '',
        district: '',
        detail: '',
    }
}

function startEdit(id: number) {
    const target = addressList.value.find((item) => item.id === id)
    if (!target) return
    showAddressForm.value = true
    editingId.value = id
    form.value = {
        receiver: target.receiver,
        phone: target.phone,
        province: target.province,
        city: target.city,
        district: target.district,
        detail: target.detail,
    }
}

function removeSelectedAddresses() {
    selectedAddressIds.value.forEach((id) => deleteAddress(id))
    selectedAddressIds.value = []
    reloadAddressList()
    showSuccessToast('已删除选中地址')
}

function setAsDefault(id: number) {
    setDefaultAddress(id)
    reloadAddressList()
    showSuccessToast('已设为默认地址')
}

function removeFavorite(productId: number) {
    removeFavoriteProduct(productId)
    showSuccessToast('已从收藏中删除')
}

function toggleAddressForm() {
    showAddressForm.value = !showAddressForm.value
    if (!showAddressForm.value) {
        resetForm()
    }
}

function formatTime(time: string) {
    const date = new Date(time)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(
        2,
        '0'
    )} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

function removeOrderItem(orderId: number) {
    removeOrder(orderId)
    reloadOrderList()
    showSuccessToast('订单记录已删除')
}

function goHome() {
    router.push('/')
}

function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('current_account')
    showSuccessToast('已退出登录')
    router.push('/login')
}

onMounted(() => {
    reloadAddressList()
    reloadOrderList()
    if (route.query.tab === 'address') {
        showSuccessToast('请先添加地址后再结算')
        showAddressForm.value = true
    }
})
</script>

<style scoped>
.user-page {
    width: 100%;
    max-width: 520px;
    margin: 16px auto;
    padding: 24px;
    background: #fff;
    border-radius: 12px;
}

.desc {
    margin: 8px 0 14px;
    color: #666;
}

.panel {
    border: 1px solid #e8edf6;
    border-radius: 10px;
    padding: 12px;
    margin-bottom: 14px;
}

.panel-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
}

.collapsed-tip {
    margin-top: 8px;
    color: #666;
    font-size: 13px;
}

.form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-top: 10px;
}

.form-wrap {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px dashed #e4ebf6;
}

.form-grid input,
.form-grid select {
    height: 36px;
    border: 1px solid #d7dfec;
    border-radius: 8px;
    padding: 0 10px;
}

.btn-row {
    margin-top: 12px;
    display: flex;
    gap: 12px;
}

.btn-row button {
    height: 34px;
    border-radius: 8px;
    border: 1px solid #d7dfec;
    background: #fff;
    padding: 0 12px;
    cursor: pointer;
}

.btn-row .primary {
    background: #1989fa;
    border-color: #1989fa;
    color: #fff;
}

.btn-row .danger {
    border-color: #f3b7b7;
    color: #d93025;
    background: #fff6f6;
}

.address-list {
    display: grid;
    gap: 10px;
    margin-top: 10px;
}

.address-item {
    border: 1px solid #edf2f8;
    border-radius: 8px;
    padding: 10px;
}

.select-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 6px;
    color: #666;
    font-size: 13px;
}

.favorite-list {
    display: grid;
    gap: 10px;
    margin-top: 10px;
}

.favorite-item {
    border: 1px solid #edf2f8;
    border-radius: 8px;
    padding: 10px;
    display: flex;
    gap: 12px;
    align-items: center;
}

.favorite-main {
    flex: 1;
}

.favorite-item img {
    width: 72px;
    height: 72px;
    border-radius: 8px;
    object-fit: cover;
}

.sub-text {
    color: #666;
    font-size: 13px;
    margin-top: 4px;
}

.favorite-remove {
    margin-left: auto;
    border: 1px solid #f3b7b7;
    color: #d93025;
    background: #fff6f6;
    border-radius: 8px;
    height: 32px;
    padding: 0 12px;
    cursor: pointer;
}

.order-list {
    display: grid;
    gap: 10px;
    margin-top: 10px;
}

.order-item {
    border: 1px solid #edf2f8;
    border-radius: 8px;
    padding: 10px;
    display: grid;
    gap: 4px;
}

.order-total {
    color: #ee0a24;
    font-weight: 700;
}

.order-products {
    margin-top: 6px;
    padding-top: 6px;
    border-top: 1px dashed #e4ebf6;
    color: #555;
}

.bottom-actions {
    display: grid;
    gap: 14px;
}

.logout-btn {
    margin-top: 2px;
}

.user-page p,
.user-page h1,
.user-page h3,
.user-page h4,
.user-page span {
    cursor: default;
}

.bottom-actions :deep(button) {
    cursor: pointer;
}
</style>
