<template>
  <div class="salary-slip-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">工资条查询</h2>
      <p class="page-desc">员工工资条查询、打印、导出，支持历史薪资对比</p>
    </div>

    <!-- 查询栏 -->
    <el-card class="search-card" shadow="hover">
      <el-row :gutter="20" align="middle">
        <el-col :xs="24" :sm="6">
          <el-form-item label="选择月份" label-width="80px" style="margin-bottom: 0;">
            <el-date-picker
              v-model="currentMonth"
              type="month"
              placeholder="选择月份"
              value-format="YYYY-MM"
              style="width: 100%;"
              :disabled-date="disabledMonthDate"
            />
          </el-form-item>
        </el-col>
        <el-col :xs="24" :sm="6">
          <el-form-item label="所属部门" label-width="80px" style="margin-bottom: 0;">
            <el-select v-model="selectedDept" placeholder="请选择部门" clearable style="width: 100%;">
              <el-option v-for="dept in deptList" :key="dept" :label="dept" :value="dept" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :xs="24" :sm="6">
          <el-form-item label="选择员工" label-width="80px" style="margin-bottom: 0;">
            <el-select 
              v-model="selectedEmpId" 
              placeholder="请选择员工" 
              style="width: 100%;"
              filterable
            >
              <el-option
                v-for="emp in filterEmployeeList"
                :key="emp.id"
                :label="`${emp.name} - ${emp.empNo}`"
                :value="emp.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :xs="24" :sm="6">
          <el-button type="primary" @click="handleQuery" style="margin-right: 10px;">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- 工资条详情 -->
    <div v-if="slipData" class="slip-wrapper" id="slip-print-area">
      <el-card class="slip-card" shadow="hover">
        <!-- 工资条头部 -->
        <div class="slip-header">
          <div class="company-info">
            <h2 class="company-name">XX科技有限公司</h2>
            <p class="slip-title">员工工资条</p>
          </div>
          <div class="slip-meta">
            <p>核算月份：{{ currentMonth }}</p>
            <p>发放日期：{{ currentMonth }}-10</p>
          </div>
        </div>

        <!-- 员工基础信息 -->
        <div class="slip-info">
          <el-descriptions :column="4" border size="small">
            <el-descriptions-item label="工号">{{ slipData.empNo }}</el-descriptions-item>
            <el-descriptions-item label="姓名">{{ slipData.name }}</el-descriptions-item>
            <el-descriptions-item label="所属部门">{{ slipData.dept }}</el-descriptions-item>
            <el-descriptions-item label="入职月份数">{{ slipData.workMonths }}个月</el-descriptions-item>
          </el-descriptions>
        </div>

        <!-- 收入明细 -->
        <div class="slip-detail">
          <h4 class="detail-title income-title">一、收入明细</h4>
          <el-table :data="incomeList" :show-header="false" border size="small" style="width: 100%;">
            <el-table-column prop="label" width="150" align="center" />
            <el-table-column prop="value" width="150" align="right">
              <template #default="scope">
                <span class="income-text">¥{{ scope.row.value }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="label2" width="150" align="center" />
            <el-table-column prop="value2" width="150" align="right">
              <template #default="scope">
                <span class="income-text" v-if="scope.row.value2">¥{{ scope.row.value2 }}</span>
                <span v-else>-</span>
              </template>
            </el-table-column>
          </el-table>
          <div class="total-row income-total">
            <span>应发工资合计</span>
            <span class="amount">¥{{ formatMoneyWithComma(slipData.shouldPay) }}</span>
          </div>
        </div>

        <!-- 扣除明细 -->
        <div class="slip-detail">
          <h4 class="detail-title deduct-title">二、扣除明细</h4>
          <el-table :data="deductList" :show-header="false" border size="small" style="width: 100%;">
            <el-table-column prop="label" width="150" align="center" />
            <el-table-column prop="value" width="150" align="right">
              <template #default="scope">
                <span class="deduct-text">-¥{{ scope.row.value }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="label2" width="150" align="center" />
            <el-table-column prop="value2" width="150" align="right">
              <template #default="scope">
                <span class="deduct-text" v-if="scope.row.value2">-¥{{ scope.row.value2 }}</span>
                <span v-else>-</span>
              </template>
            </el-table-column>
          </el-table>
          <div class="total-row deduct-total">
            <span>扣除合计</span>
            <span class="amount">¥{{ formatMoneyWithComma(slipData.socialFundTotal + slipData.personalTax + (slipData.leaveDeduct || 0)) }}</span>
          </div>
        </div>

        <!-- 实发工资 -->
        <div class="slip-total">
          <div class="total-box">
            <span class="total-label">实发工资（人民币）</span>
            <span class="total-amount">¥{{ formatMoneyWithComma(slipData.actualPay) }}</span>
          </div>
          <div class="seal-box">
            <div class="seal">财务专用章</div>
          </div>
        </div>

        <!-- 备注 -->
        <div class="slip-footer">
          <p class="remark">★ 备注：此工资条为电子凭证，如有异议请于3个工作日内联系人力资源部</p>
        </div>
      </el-card>
    </div>

    <!-- 操作按钮 -->
    <div v-if="slipData" class="slip-operate">
      <el-button type="primary" @click="handlePrint">
        <el-icon><Printer /></el-icon>
        打印工资条
      </el-button>
      <el-button @click="handleExport">
        <el-icon><Download /></el-icon>
        导出PDF
      </el-button>
      <el-button @click="handleCompare">
        <el-icon><DataAnalysis /></el-icon>
        上月对比
      </el-button>
    </div>

    <!-- 空状态 -->
    <el-empty v-else description="请选择月份和员工查询工资条" style="margin-top: 60px;" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import STORAGE_KEY, { storage } from '../utils/storage'
import { formatMoneyWithComma } from '../utils/taxCalc'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

// 查询条件
const currentMonth = ref('')
const selectedDept = ref('')
const selectedEmpId = ref('')
// 数据列表
const employeeList = ref([])
const salaryRecordList = ref([])
// 工资条数据
const slipData = ref(null)

// 部门列表
const deptList = computed(() => {
  const depts = employeeList.value.map(item => item.dept)
  return [...new Set(depts)]
})

// 过滤后的员工列表
const filterEmployeeList = computed(() => {
  let list = [...employeeList.value]
  if (selectedDept.value) {
    list = list.filter(item => item.dept === selectedDept.value)
  }
  return list
})

// 收入明细列表
const incomeList = computed(() => {
  if (!slipData.value) return []
  return [
    {
      label: '基本工资',
      value: formatMoneyWithComma(slipData.value.baseSalary),
      label2: '出勤后基本工资',
      value2: formatMoneyWithComma(slipData.value.actualBaseSalary)
    },
    {
      label: '绩效奖金',
      value: formatMoneyWithComma(slipData.value.bonus),
      label2: '应发工资',
      value2: formatMoneyWithComma(slipData.value.shouldPay)
    }
  ]
})

// 扣除明细列表
const deductList = computed(() => {
  if (!slipData.value) return []
  return [
    {
      label: '事假扣款',
      value: formatMoneyWithComma(slipData.value.leaveDeduct || 0),
      label2: '养老保险',
      value2: formatMoneyWithComma(slipData.value.pension)
    },
    {
      label: '医疗保险',
      value: formatMoneyWithComma(slipData.value.medical),
      label2: '失业保险',
      value2: formatMoneyWithComma(slipData.value.unemployment)
    },
    {
      label: '公积金',
      value: formatMoneyWithComma(slipData.value.fund),
      label2: '社保公积金合计',
      value2: formatMoneyWithComma(slipData.value.socialFundTotal)
    },
    {
      label: '个人所得税',
      value: formatMoneyWithComma(slipData.value.personalTax),
      label2: '',
      value2: ''
    }
  ]
})

// 初始化当前月份
const initCurrentMonth = () => {
  const now = new Date()
  currentMonth.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

// 加载基础数据
const loadBaseData = () => {
  employeeList.value = storage.get(STORAGE_KEY.EMPLOYEE_LIST, [])
  salaryRecordList.value = storage.get(STORAGE_KEY.SALARY_RECORD, [])
}

// 查询工资条
const handleQuery = () => {
  if (!currentMonth.value) {
    ElMessage.error('请选择查询月份')
    return
  }
  if (!selectedEmpId.value) {
    ElMessage.error('请选择员工')
    return
  }

  const record = salaryRecordList.value.find(item => item.yearMonth === currentMonth.value)
  if (!record) {
    ElMessage.warning('该月份暂无薪资记录')
    slipData.value = null
    return
  }

  if (record.status !== '已审批') {
    ElMessage.warning('薪资未审批，无法查看')
    slipData.value = null
    return
  }

  const detail = record.detailList?.find(item => item.empId === selectedEmpId.value)
  if (!detail) {
    ElMessage.warning('该员工当月无薪资数据')
    slipData.value = null
    return
  }

  slipData.value = { ...detail }
}

// 重置
const handleReset = () => {
  currentMonth.value = ''
  selectedDept.value = ''
  selectedEmpId.value = ''
  slipData.value = null
  initCurrentMonth()
}

// 打印
const handlePrint = () => {
  window.print()
}

// 导出PDF
const handleExport = async () => {
  if (!slipData.value) {
    ElMessage.warning('暂无工资条可导出')
    return
  }

  try {
    ElMessage.info('正在生成PDF，请稍候...')

    // 拿到工资条区域
    const dom = document.getElementById('slip-print-area')

    const canvas = await html2canvas(dom, {
      useCORS: true,
      scale: 2.5,
      logging: false
    })

    const pdf = new jsPDF('p', 'mm', 'a4')
    const imgWidth = 210
    const imgHeight = (canvas.height * imgWidth) / canvas.width

    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, imgWidth, imgHeight)
    pdf.save(`工资条_${slipData.value.name}_${currentMonth.value}.pdf`)

    ElMessage.success('PDF导出成功！')
  } catch (e) {
    ElMessage.error('导出失败：' + e.message)
  }
}
// 上月对比
const handleCompare = () => {
  ElMessage.info('真实环境可对接薪资对比功能，展示环比变化')
}

// 禁止选择未来月份
const disabledMonthDate = (date) => {
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth()
  return date.year > currentYear || (date.year === currentYear && date.month > currentMonth)
}

onMounted(() => {
  initCurrentMonth()
  loadBaseData()
})
</script>

<style scoped>
.salary-slip-container {
  padding: 0;
}
.page-header {
  margin-bottom: 20px;
}
.page-title {
  font-size: 20px;
  color: #1f2937;
  font-weight: 600;
  margin-bottom: 4px;
}
.page-desc {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}
.search-card {
  margin-bottom: 20px;
}
.slip-wrapper {
  max-width: 900px;
  margin: 0 auto;
}
.slip-card {
  margin-bottom: 20px;
}
.slip-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 2px solid #4f46e5;
  margin-bottom: 20px;
}
.company-info {
  text-align: left;
}
.company-name {
  font-size: 22px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 4px 0;
}
.slip-title {
  font-size: 18px;
  font-weight: 500;
  color: #4f46e5;
  margin: 0;
}
.slip-meta {
  text-align: right;
}
.slip-meta p {
  margin: 0 0 4px 0;
  color: #6b7280;
  font-size: 14px;
}
.slip-info {
  margin-bottom: 20px;
}
.slip-detail {
  margin-bottom: 20px;
}
.detail-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
  padding-left: 8px;
  border-left: 4px solid;
}
.income-title {
  color: #16a34a;
  border-color: #16a34a;
}
.deduct-title {
  color: #ef4444;
  border-color: #ef4444;
}
.income-text {
  color: #16a34a;
  font-weight: 500;
}
.deduct-text {
  color: #ef4444;
  font-weight: 500;
}
.total-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  margin-top: 10px;
  border-radius: 6px;
  font-weight: 600;
  font-size: 16px;
}
.income-total {
  background: #f0fdf4;
  color: #16a34a;
}
.deduct-total {
  background: #fef2f2;
  color: #ef4444;
}
.total-row .amount {
  font-size: 18px;
}
.slip-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 10px;
  margin-top: 20px;
}
.total-box {
  color: #fff;
}
.total-label {
  font-size: 16px;
  opacity: 0.9;
  display: block;
  margin-bottom: 8px;
}
.total-amount {
  font-size: 32px;
  font-weight: bold;
}
.seal-box {
  position: relative;
}
.seal {
  width: 80px;
  height: 80px;
  border: 2px solid rgba(255, 0, 0, 0.7);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 0, 0, 0.7);
  font-size: 14px;
  font-weight: bold;
  transform: rotate(-15deg);
  background: rgba(255, 255, 255, 0.1);
}
.slip-footer {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px dashed #e5e7eb;
}
.remark {
  margin: 0;
  font-size: 13px;
  color: #9ca3af;
  text-align: center;
}
.slip-operate {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 20px;
}

/* 打印样式优化 */
@media print {
  .salary-slip-container {
    background: #fff;
  }
  .page-header,
  .search-card,
  .slip-operate {
    display: none !important;
  }
  .slip-wrapper {
    max-width: 100%;
  }
  .slip-card {
    box-shadow: none !important;
    border: none;
  }
}

:deep(.el-card) {
  transition: all 0.3s ease;
}
:deep(.el-card:hover) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08) !important;
}
</style>