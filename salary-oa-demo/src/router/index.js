import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('../views/Dashboard.vue'),
    meta: { title: '仪表盘', icon: 'Odometer' }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { hidden: true }
  },
  {
    path: '/employee',
    name: 'employee',
    component: () => import('../views/Employee.vue'),
    meta: { title: '员工信息管理', icon: 'User' }
  },
  {
    path: '/salary-calc',
    name: 'salaryCalc',
    component: () => import('../views/SalaryCalc.vue'),
    meta: { title: '薪资核算管理', icon: 'Calculator' }
  },
  {
    path: '/salary-slip',
    name: 'salarySlip',
    component: () => import('../views/SalarySlip.vue'),
    meta: { title: '工资条查询', icon: 'Document' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// ✅ 核心：自动拦截所有页面 → 未登录直接跳登录页
router.beforeEach((to, from, next) => {
  const isLogin = localStorage.getItem('isLogin')

  // 已登录 → 放行
  if (isLogin) {
    next()
  } 
  // 未登录 + 访问的不是 login → 自动跳登录
  else if (to.path !== '/login') {
    next('/login')
  } 
  // 已经在登录页 → 放行
  else {
    next()
  }
})

export default router