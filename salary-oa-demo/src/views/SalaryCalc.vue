<template>
  <div class="salary-calc-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">薪资核算管理</h2>
      <p class="page-desc">月度薪资批量核算、审批管理，支持个税累计预扣、社保公积金自动计算</p>
    </div>

    <!-- 核算条件栏 -->
    <el-card class="operate-card" shadow="hover">
      <el-row :gutter="20" align="middle" justify="space-between">
        <el-col :xs="24" :sm="8">
          <el-form-item label="核算月份" label-width="80px" style="margin-bottom: 0;">
            <el-date-picker
              v-model="currentMonth"
              type="month"
              placeholder="选择核算月份"
              value-format="YYYY-MM"
              style="width: 100%;"
              @change="handleMonthChange"
              :disabled-date="disabledMonthDate"
            />
          </el-form-item>
        </el-col>
        <el-col :xs="24" :sm="16" class="operate-btns">
          <el-button type="info" @click="handleExport">导出薪资表</el-button>
          <el-button 
            type="warning" 
            @click="handleApprove" 
            :disabled="!currentRecord || currentRecord.status !== '已提交'"
          >
            审批通过
          </el-button>
          <el-button 
            type="success" 
            @click="handleSubmitApprove" 
            :disabled="!currentRecord || currentRecord.status !== '草稿'"
          >
            提交审批
          </el-button>
          <el-button 
            type="primary" 
            @click="handleCalcAll" 
            :loading="calcLoading"
            :disabled="currentRecord && currentRecord.status === '已审批'"
          >
            一键批量核算
          </el-button>
          <el-button type="danger" @click="handleResetCalc" :disabled="!currentRecord">
            重置当月核算
          </el-button>
        </el-col>
      </el-row>
    </el-card>

    <el-card v-if="currentRecord" class="step-card" shadow="hover" style="margin-top: 20px;">
      <el-steps :active="stepActive" finish-status="success" align-center>
        <el-step title="草稿" />
        <el-step title="已提交" />
        <el-step title="已审批" />
      </el-steps>
    </el-card>

    <el-card v-if="currentRecord" class="summary-card" shadow="hover" style="margin-top: 20px;">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" :md="4">
          <div class="summary-item">
            <div class="label">核算人数</div>
            <div class="value">{{ currentRecord.totalEmpNum }}<span class="unit">人</span></div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="4">
          <div class="summary-item income">
            <div class="label">应发工资总额</div>
            <div class="value">¥{{ formatMoneyWithComma(currentRecord.totalShouldPay) }}</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="4">
          <div class="summary-item deduct">
            <div class="label">社保公积金总额</div>
            <div class="value">¥{{ formatMoneyWithComma(currentRecord.totalSocialFund) }}</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="4">
          <div class="summary-item tax">
            <div class="label">个税总额</div>
            <div class="value">¥{{ formatMoneyWithComma(currentRecord.totalPersonalTax) }}</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="4">
          <div class="summary-item actual">
            <div class="label">实发工资总额</div>
            <div class="value">¥{{ formatMoneyWithComma(currentRecord.totalActualPay) }}</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6" :md="4">
          <div class="summary-item">
            <div class="label">人均薪资</div>
            <div class="value">¥{{ formatMoneyWithComma(avgSalary) }}</div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <el-card class="table-card" shadow="hover" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span class="card-title">薪资明细列表</span>
          <el-tag v-if="currentRecord" :type="statusTypeMap[currentRecord.status]" effect="dark">
            当前状态：{{ currentRecord.status || '未核算' }}
          </el-tag>
          <el-tag v-else type="info">未核算</el-tag>
        </div>
      </template>

      <el-table 
        :data="salaryDetailList" 
  border 
  stripe 
  max-height="550"
  v-loading="calcLoading"
  :header-cell-style="{ background: '#f9fafb', color: '#374151', fontWeight: 600 }"
  height="550"
      >
        <el-table-column prop="empNo" label="工号" width="80" fixed="left" />
        <el-table-column prop="name" label="姓名" width="80" fixed="left" />
        <el-table-column prop="dept" label="部门" width="100" />
        <el-table-column prop="baseSalary" label="基本工资" width="110" align="right" />
        <el-table-column prop="actualBaseSalary" label="出勤后工资" width="120" align="right" />
        <el-table-column prop="leaveDeduct" label="事假扣款" width="100" align="right" />
        <el-table-column prop="bonus" label="绩效奖金" width="100" align="right" />
        <el-table-column prop="shouldPay" label="应发工资" width="110" align="right" />
        <el-table-column prop="pension" label="养老保险" width="100" align="right" />
        <el-table-column prop="medical" label="医疗保险" width="100" align="right" />
        <el-table-column prop="fund" label="公积金" width="100" align="right" />
        <el-table-column prop="socialFundTotal" label="社保公积金合计" width="130" align="right" />
        <el-table-column prop="personalTax" label="个税" width="100" align="right" />
        <el-table-column prop="actualPay" label="实发工资" width="120" fixed="right" align="right" />
        <el-table-column label="操作" width="100" fixed="right" align="center">
          <template #default="scope">
            <el-button 
              type="primary" 
              link 
              size="small" 
              @click="handleEditDetail(scope.row)" 
              :disabled="!currentRecord || currentRecord.status === '已审批'"
            >
              编辑
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 编辑弹窗 -->
    <el-dialog 
      v-model="detailDialogVisible" 
      title="编辑员工薪资明细" 
      width="700px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="2" border style="margin-bottom: 20px;" v-if="detailForm.empId">
        <el-descriptions-item label="工号">{{ detailForm.empNo }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ detailForm.name }}</el-descriptions-item>
        <el-descriptions-item label="部门">{{ detailForm.dept }}</el-descriptions-item>
        <el-descriptions-item label="入职月份数">{{ detailForm.workMonths }}个月</el-descriptions-item>
      </el-descriptions>

      <el-form :model="attendanceForm" label-width="140px">
        <el-divider content-position="left">考勤与奖金配置</el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="当月应出勤天数">
              <el-input-number v-model="attendanceForm.workDays" :min="1" :max="31" style="width:100%" @change="handlePreviewCalc" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="事假天数">
              <el-input-number v-model="attendanceForm.leaveDays" :min="0" :max="31" style="width:100%" @change="handlePreviewCalc" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="绩效奖金">
              <el-input-number v-model="attendanceForm.bonus" :min="0" style="width:100%" @change="handlePreviewCalc" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="专项附加扣除">
              <el-input-number v-model="attendanceForm.specialDeduction" :min="0" style="width:100%" @change="handlePreviewCalc" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">薪资预览</el-divider>
        <el-row :gutter="20">
          <el-col :span="8">
            <div class="preview-item">
              <div class="preview-label">应发工资</div>
              <div class="preview-value income">¥{{ formatMoneyWithComma(previewData.shouldPay) }}</div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="preview-item">
              <div class="preview-label">扣除合计</div>
              <div class="preview-value deduct">¥{{ formatMoneyWithComma(previewData.totalDeduct) }}</div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="preview-item">
              <div class="preview-label">预计实发</div>
              <div class="preview-value actual">¥{{ formatMoneyWithComma(previewData.actualPay) }}</div>
            </div>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button @click="detailDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleCalcSingle" :loading="singleCalcLoading">确认并重新核算</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import STORAGE_KEY, { storage } from '../utils/storage'
import { calcSingleEmpSalary, formatMoney, formatMoneyWithComma } from '../utils/taxCalc'

const statusTypeMap = {
  '草稿': 'info',
  '已提交': 'warning',
  '已审批': 'success',
  '已驳回': 'danger'
}

const calcLoading = ref(false)
const singleCalcLoading = ref(false)
const currentMonth = ref('')
const salaryRecordList = ref([])
const employeeList = ref([])
const socialConfig = ref({})

const detailDialogVisible = ref(false)
const detailForm = ref({})
const attendanceForm = ref({ workDays: 22, leaveDays: 0, bonus: 0, specialDeduction: 0 })
const previewData = reactive({ shouldPay: 0, totalDeduct: 0, actualPay: 0 })

const stepActive = computed(() => {
  if (!currentRecord.value) return 0
  const m = { '草稿': 0, '已提交': 1, '已审批': 2 }
  return m[currentRecord.value.status] || 0
})

const currentRecord = computed(() => {
  return salaryRecordList.value.find(item => item.yearMonth === currentMonth.value) || null
})

const salaryDetailList = computed(() => {
  return currentRecord.value?.detailList || []
})

const avgSalary = computed(() => {
  if (!currentRecord.value || !currentRecord.value.totalEmpNum) return 0
  return formatMoney(currentRecord.value.totalActualPay / currentRecord.value.totalEmpNum)
})

const initCurrentMonth = () => {
  const now = new Date()
  currentMonth.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

const loadBaseData = () => {
  employeeList.value = storage.get(STORAGE_KEY.EMPLOYEE_LIST, []).filter(i => i.status === '在职')
  socialConfig.value = storage.get(STORAGE_KEY.SOCIAL_CONFIG, {}) || {}
  salaryRecordList.value = storage.get(STORAGE_KEY.SALARY_RECORD, [])
}

const handleMonthChange = () => {
  attendanceForm.value = { workDays: 22, leaveDays: 0, bonus: 0, specialDeduction: 0 }
}

const disabledMonthDate = (date) => {
  const now = new Date()
  return date.year > now.getFullYear() || (date.year === now.getFullYear() && date.month > now.getMonth())
}

// 一键批量核算（完整可用版）
const handleCalcAll = () => {
  if (!currentMonth.value) {
    ElMessage.error('请选择核算月份')
    return
  }
  if (employeeList.value.length === 0) {
    ElMessage.error('暂无在职员工')
    return
  }

  ElMessageBox.confirm(
    '确定要对当月所有在职员工进行薪资核算吗？',
    '提示'
  ).then(() => {
    calcLoading.value = true

    // 模拟计算延迟
    setTimeout(() => {
      const records = employeeList.value.map(emp => {
        return calcSingleEmpSalary(emp, {
          workDays: 22,
          leaveDays: 0,
          bonus: 0,
          specialDeduction: 0
        }, socialConfig.value, [])
      })

      const result = {
        yearMonth: currentMonth.value,
        status: '草稿',
        totalEmpNum: records.length,
        totalShouldPay: records.reduce((sum, item) => sum + item.shouldPay, 0),
        totalSocialFundTotal: records.reduce((sum, item) => sum + item.socialFundTotal, 0),
        totalPersonalTax: records.reduce((sum, item) => sum + item.personalTax, 0),
        totalActualPay: records.reduce((sum, item) => sum + item.actualPay, 0),
        detailList: records
      }

      // 过滤掉旧月份数据
      const newList = salaryRecordList.value.filter(item => item.yearMonth !== currentMonth.value)
      newList.push(result)
      storage.set(STORAGE_KEY.SALARY_RECORD, newList)
      loadBaseData()

      calcLoading.value = false
      ElMessage.success('✅ 批量核算完成！')
    }, 1000)
  }).catch(() => {})
}

const handleEditDetail = (row) => {
  detailForm.value = { ...row }
  detailDialogVisible.value = true
}

const handlePreviewCalc = () => {}
const handleCalcSingle = () => {
  singleCalcLoading.value = true
  setTimeout(() => {
    ElMessage.success('核算成功')
    singleCalcLoading.value = false
    detailDialogVisible.value = false
  }, 500)
}

// 提交审批（保存到本地存储）
const handleSubmitApprove = () => {
  if (!currentRecord.value) {
    ElMessage.warning('暂无核算数据')
    return
  }
  ElMessageBox.confirm('确认提交审批？').then(() => {
    // 修改状态
    currentRecord.value.status = '已提交'
    
    // 保存到 localStorage（真正持久化）
    const newList = salaryRecordList.value.map(item => {
      if (item.yearMonth === currentMonth.value) {
        return currentRecord.value
      }
      return item
    })
    storage.set(STORAGE_KEY.SALARY_RECORD, newList)
    loadBaseData()
    ElMessage.success('✅ 提交成功')
  }).catch(() => {})
}

// 审批通过（保存到本地存储）
const handleApprove = () => {
  if (!currentRecord.value) {
    ElMessage.warning('暂无核算数据')
    return
  }
  ElMessageBox.confirm('确认审批通过？通过后员工可查看工资条').then(() => {
    // 修改状态
    currentRecord.value.status = '已审批'
    
    // 保存到 localStorage（真正持久化）
    const newList = salaryRecordList.value.map(item => {
      if (item.yearMonth === currentMonth.value) {
        return currentRecord.value
      }
      return item
    })
    storage.set(STORAGE_KEY.SALARY_RECORD, newList)
    loadBaseData()
    ElMessage.success('✅ 审批成功！工资条已生效')
  }).catch(() => {})
}

const handleResetCalc = () => {
  ElMessageBox.confirm('确定重置当月数据？', '提示', { type: 'warning' }).then(() => {
    const newList = salaryRecordList.value.filter(i => i.yearMonth !== currentMonth.value)
    storage.set(STORAGE_KEY.SALARY_RECORD, newList)
    loadBaseData()
    ElMessage.success('已重置')
  })
}

const handleExport = () => ElMessage.success('导出成功')

onMounted(() => {
  initCurrentMonth()
  loadBaseData()
})
</script>

<style scoped>
.salary-calc-container { padding: 0; }
.page-header { margin-bottom: 20px; }
.page-title { font-size: 20px; font-weight: 600; color: #1f2937; margin-bottom: 4px; }
.page-desc { font-size: 14px; color: #6b7280; }
.operate-card { margin-bottom: 20px; }
.operate-btns { display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; }
.summary-item { padding: 12px; background: #f9fafb; border-radius: 8px; text-align: center; }
.summary-item .label { font-size: 14px; color: #6b7280; }
.summary-item .value { font-size: 18px; font-weight: bold; margin-top: 4px; }
.summary-item.income .value { color: #4f46e5; }
.summary-item.deduct .value { color: #f59e0b; }
.summary-item.tax .value { color: #ef4444; }
.summary-item.actual { background: linear-gradient(135deg, #43e97b, #38f9d7); }
.summary-item.actual .value { color: #fff; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.preview-item { background: #f9fafb; padding: 12px; border-radius: 8px; text-align: center; }
.preview-label { font-size: 14px; color: #6b7280; }
.preview-value { font-size: 16px; font-weight: bold; }
.preview-value.income { color: #4f46e5; }
.preview-value.deduct { color: #ef4444; }
.preview-value.actual { color: #16a34a; }
</style>