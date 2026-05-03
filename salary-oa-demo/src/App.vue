<template>
  <el-config-provider :locale="zhCn">
    <!-- 登录页：只显示页面，不显示侧边栏 -->
    <div v-if="route.meta.hidden" class="login-page">
      <router-view />
    </div>

    <!-- 正常页面：显示侧边栏 + 顶部 -->
    <div v-else class="app-container">
      <el-aside :width="isCollapse ? '64px' : '220px'" class="aside-container">
        <div class="logo">
          <span v-if="!isCollapse">薪资OA Pro</span>
          <span v-else>OA</span>
        </div>
        <el-menu
          :default-active="route.path"
          router
          :collapse="isCollapse"
          background-color="#1f2937"
          text-color="#9ca3af"
          active-text-color="#fff"
          class="sidebar-menu"
        >
          <el-menu-item index="/dashboard">
            <el-icon><i class="el-icon-odometer"></i></el-icon>
            <template #title>仪表盘</template>
          </el-menu-item>
          <el-menu-item index="/employee">
            <el-icon><i class="el-icon-user"></i></el-icon>
            <template #title>员工管理</template>
          </el-menu-item>
          <el-menu-item index="/salary-calc">
            <el-icon><i class="el-icon-calculator"></i></el-icon>
            <template #title>薪资核算</template>
          </el-menu-item>
          <el-menu-item index="/salary-slip">
            <el-icon><i class="el-icon-document"></i></el-icon>
            <template #title>工资条查询</template>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <el-container class="main-container">
        <el-header class="header-container">
          <div class="header-left">
            <el-icon class="collapse-icon" @click="isCollapse = !isCollapse">
              <i class="el-icon-fold" v-if="!isCollapse"></i>
              <i class="el-icon-expand" v-else></i>
            </el-icon>
            <el-breadcrumb separator="/">
              <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
              <el-breadcrumb-item>{{ currentPageTitle }}</el-breadcrumb-item>
            </el-breadcrumb>
          </div>
          <div class="header-right">
            <el-dropdown @command="handleCommand">
              <div class="user-info">
                <el-avatar :size="32" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
                <span class="username">管理员</span>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="logout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>

        <el-main class="content-container">
          <router-view v-slot="{ Component }">
            <transition name="fade-slide" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </el-main>
      </el-container>
    </div>
  </el-config-provider>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { onMounted } from 'vue'
import { initDefaultEmployee, initSocialConfig } from './utils/storage'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const isCollapse = ref(false)

const handleCommand = (command) => {
  if (command === 'logout') {
    localStorage.removeItem('isLogin')
    router.push('/login')
  }
}

const currentPageTitle = computed(() => {
  return route.meta?.title || '仪表盘'
})

onMounted(() => {
  initSocialConfig()
  initDefaultEmployee()
})
</script>

<style scoped>
.login-page {
  width: 100vw;
  height: 100vh;
}
.app-container {
  display: flex;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background-color: #f3f4f6;
}
.aside-container {
  background-color: #1f2937;
  height: 100%;
  transition: width 0.3s ease;
  overflow: hidden;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  z-index: 10;
}
.logo {
  height: 60px;
  line-height: 60px;
  text-align: center;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  background-color: #111827;
  border-bottom: 1px solid #374151;
  letter-spacing: 1px;
}
.sidebar-menu {
  border: none;
}
.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.header-container {
  background-color: #fff;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 60px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}
.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}
.collapse-icon {
  font-size: 20px;
  color: #6b7280;
  cursor: pointer;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 24px;
}
.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}
.username {
  font-size: 14px;
  color: #374151;
  font-weight: 500;
}
.content-container {
  background-color: #f3f4f6;
  overflow-y: auto;
  padding: 24px;
}
</style>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 0;
}
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-thumb {
  background: #c1c5cd;
  border-radius: 3px;
}
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.25s ease;
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(15px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-15px);
}
:deep(.el-card) {
  transition: all 0.3s ease;
  border-radius: 10px;
}
:deep(.el-card:hover) {
  transform: translateY(-3px);
  box-shadow: 0 10px 25px rgba(0,0,0,0.07) !important;
}
</style>