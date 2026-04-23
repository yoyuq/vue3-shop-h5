import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Login from '../views/Login.vue'
import Cart from '../views/Cart.vue'
import Register from '../views/Register.vue'
import ProductDetail from '../views/ProductDetail.vue'
import User from '../views/User.vue'

const routes = [
    {
        path: '/',
        name: 'Home',
        component: Home
    },
    {
        path: '/login',
        name: 'Login',
        component: Login
    },
    {
        path: '/register',
        name: 'Register',
        component: Register
    },
    {
        path:'/cart',
        name: 'Cart',
        component: Cart
    },
    {
        path: '/product/:id',
        name: 'ProductDetail',
        component: ProductDetail
    },
    {
        path: '/user',
        name: 'User',
        component: User
    }
]
const myRouter = createRouter({
    history: createWebHistory(),
    routes
})

myRouter.beforeEach((to) => {
    const hasToken = Boolean(localStorage.getItem('token'))

    if ((to.path === '/login' || to.path === '/register') && hasToken) {
        return '/'
    }

    if ((to.path === '/cart' || to.path === '/user') && !hasToken) {
        return '/login'
    }

    return true
})

export default myRouter