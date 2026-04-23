export type ProductItem = {
    id: number
    name: string
    price: string
    sales: string
    image: string
    spec: string
    description: string
    detailDescription: string[]
}

type BaseProductItem = {
    name: string
    keyword: string
    spec: string
    description: string
}

const baseProducts: BaseProductItem[] = [
    { name: '轻便跑鞋', keyword: 'sneakers', spec: '42码/黑白配色', description: '鞋面透气，适合日常通勤和慢跑训练。' },
    { name: '降噪蓝牙耳机', keyword: 'headphones', spec: '曜石黑/蓝牙5.3', description: '支持主动降噪与环境音模式切换。' },
    { name: '智能手表', keyword: 'watch', spec: '44mm/星空灰', description: '支持心率监测、睡眠分析与运动记录。' },
    { name: '机械键盘', keyword: 'keyboard', spec: '青轴/87键', description: '金属上盖，支持热插拔与RGB灯效。' },
    { name: '城市双肩包', keyword: 'backpack', spec: '20L/深灰色', description: '多仓位收纳，内置笔记本电脑夹层。' },
    { name: '清新香水', keyword: 'perfume', spec: '50ml/木质花香', description: '前调柑橘，后调木香，留香持久。' },
    { name: '丝绒口红', keyword: 'lipstick', spec: '哑光豆沙色', description: '质地顺滑，显色饱满，不易拔干。' },
    { name: '精品咖啡豆', keyword: 'coffee', spec: '500g/中度烘焙', description: '坚果与可可风味，适合手冲和意式。' },
    { name: '保湿护肤套装', keyword: 'skincare', spec: '洁面+爽肤水+面霜', description: '温和保湿，改善干燥紧绷肤感。' },
    { name: '微单相机', keyword: 'camera', spec: '24MP/套机镜头', description: '支持4K视频拍摄与高速连拍。' },
    { name: '平板电脑', keyword: 'tablet', spec: '11英寸/256GB', description: '高刷屏幕，办公娱乐均可胜任。' },
    { name: '人体工学座椅', keyword: 'chair', spec: '可调腰托/灰色', description: '分区承托，久坐也能保持舒适。' },
    { name: '便携音响', keyword: 'speaker', spec: '防水IPX7/深蓝', description: '低频饱满，户外使用更安心。' },
    { name: '无线吸尘器', keyword: 'vacuum', spec: '手持款/60分钟续航', description: '多吸头配置，适配全屋清洁场景。' },
    { name: '多功能料理机', keyword: 'blender', spec: '1.5L/预约功能', description: '支持搅拌、研磨、豆浆等模式。' },
    { name: '轻薄防风夹克', keyword: 'jacket', spec: 'L码/藏青色', description: '轻量材质，防风防泼水。' },
    { name: '真皮钱包', keyword: 'wallet', spec: '短款/棕色', description: '头层牛皮材质，做工细腻耐用。' },
    { name: '潮流太阳镜', keyword: 'sunglasses', spec: '偏光镜片/黑框', description: '防眩光设计，户外驾车更清晰。' },
    { name: '畅销图书', keyword: 'book', spec: '平装/中文版', description: '口碑爆款，内容兼具深度与趣味。' },
    { name: '益智积木玩具', keyword: 'toy', spec: '680片/6岁+', description: '锻炼动手能力与空间想象力。' },
]

function generateMockProducts(): ProductItem[] {
    return baseProducts.map((item, index) => ({
        id: index + 1,
        name: `${item.name} ${index + 1}号`,
        price: (89 + index * 37).toFixed(2),
        sales: `${820 + index * 286}`,
        image: `https://loremflickr.com/400/400/${item.keyword}?lock=${index + 11}`,
        spec: item.spec,
        description: item.description,
        detailDescription: [
            `${item.name} 采用精选材料打造，兼顾耐用性与舒适体验，适合日常高频使用场景。`,
            `在规格 ${item.spec} 下，产品对细节做了针对性优化，能够稳定满足通勤、居家或轻专业需求。`,
            `支持 7 天无理由退换（不影响二次销售），提供基础售后保障，使用更安心。`,
        ],
    }))
}

export function getMockProducts(): ProductItem[] {
    return generateMockProducts()
}

export function getMockProductById(productId: number): ProductItem | undefined {
    return generateMockProducts().find((item) => item.id === productId)
}
