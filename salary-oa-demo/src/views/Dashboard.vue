<template>
  <div class="dashboard-container">
    <h2 class="page-title">薪资数据概览</h2>
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="card-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-num">{{ employeeTotal }}</div>
          <div class="stat-label">在职员工总数</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-num">{{ calcTotal }}</div>
          <div class="stat-label">本月已核算人数</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-num">¥{{ totalShouldPay }}</div>
          <div class="stat-label">本月应发工资总额</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-num">¥{{ totalActualPay }}</div>
          <div class="stat-label">本月实发工资总额</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷操作 -->
    <el-card class="quick-card">
      <template #header>
        <span>快捷操作</span>
      </template>
      <el-row :gutter="10">
        <el-col :span="4">
          <el-button type="primary" @click="$router.push('/employee')">
            <el-icon><User /></el-icon>
            员工信息管理
          </el-button>
        </el-col>
        <el-col :span="4">
          <el-button type="success" @click="$router.push('/salary-calc')">
            <el-icon><Calculator /></el-icon>
            进入薪资核算
          </el-button>
        </el-col>
        <el-col :span="4">
          <el-button type="info" @click="$router.push('/salary-slip')">
            <el-icon><Document /></el-icon>
            工资条查询
          </el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- 最近核算记录 -->
    <el-card class="table-card" style="margin-top: 20px;">
      <template #header>
        <span>最近薪资核算记录</span>
      </template>
      <el-table :data="recentSalaryList" border stripe>
        <el-table-column prop="yearMonth" label="核算月份" width="120" />
        <el-table-column prop="totalEmpNum" label="核算人数" width="100" />
        <el-table-column prop="totalShouldPay" label="应发总额" width="140">
          <template #default="scope">¥{{ scope.row.totalShouldPay }}</template>
        </el-table-column>
        <el-table-column prop="totalActualPay" label="实发总额" width="140">
          <template #default="scope">¥{{ scope.row.totalActualPay }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === '已审批' ? 'success' : 'warning'">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="核算时间" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import STORAGE_KEY, { storage } from '../utils/storage'
import { formatMoney } from '../utils/taxCalc'

// 响应式数据
const employeeList = ref([])
const salaryRecordList = ref([])

// 计算统计数据
const employeeTotal = computed(() => {
  return employeeList.value.filter(item => item.status === '在职').length
})

const calcTotal = computed(() => {
  const currentMonth = getCurrentMonth()
  const currentRecord = salaryRecordList.value.find(item => item.yearMonth === currentMonth)
  return currentRecord ? currentRecord.detailList.length : 0
})

const totalShouldPay = computed(() => {
  const currentMonth = getCurrentMonth()
  const currentRecord = salaryRecordList.value.find(item => item.yearMonth === currentMonth)
  return currentRecord ? formatMoney(currentRecord.totalShouldPay) : 0
})

const totalActualPay = computed(() => {
  const currentMonth = getCurrentMonth()
  const currentRecord = salaryRecordList.value.find(item => item.yearMonth === currentMonth)
  return currentRecord ? formatMoney(currentRecord.totalActualPay) : 0
})

const recentSalaryList = computed(() => {
  return salaryRecordList.value.slice(-5).reverse().map(item => {
    return {
      ...item,
      createTime: item.createTime || '-'
    }
  })
})

// 工具方法：获取当前年月
const getCurrentMonth = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

// 加载数据
const loadData = () => {
  employeeList.value = storage.get(STORAGE_KEY.EMPLOYEE_LIST, [])
  salaryRecordList.value = storage.get(STORAGE_KEY.SALARY_RECORD, [])
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.dashboard-container {
  padding: 0;
}
.page-title {
  font-size: 20px;
  color: #303133;
  margin-bottom: 20px;
}
.card-row {
  margin-bottom: 20px;
}
.stat-card {
  text-align: center;
}
.stat-num {
  font-size: 32px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 8px;
}
.stat-label {
  font-size: 14px;
  color: #606266;
}
.quick-card {
  margin-bottom: 20px;
}
.table-card {
  width: 100%;
}
</style>