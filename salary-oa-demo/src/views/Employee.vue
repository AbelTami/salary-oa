<template>
  <div class="employee-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">员工信息管理</h2>
      <p class="page-desc">维护员工基础薪资信息、社保公积金基数，为薪资核算提供基础数据</p>
    </div>

    <!-- 操作栏 -->
    <el-card class="operate-card" shadow="hover">
      <el-row :gutter="20" align="middle" justify="space-between">
        <el-col :xs="24" :sm="16" :md="12">
          <el-row :gutter="10">
            <el-col :span="10">
              <el-input v-model="searchKey" placeholder="请输入姓名/工号搜索" clearable prefix-icon="Search">
              </el-input>
            </el-col>
            <el-col :span="7">
              <el-select v-model="statusFilter" placeholder="员工状态" clearable style="width: 100%;">
                <el-option label="在职" value="在职" />
                <el-option label="离职" value="离职" />
              </el-select>
            </el-col>
            <el-col :span="7">
              <el-button type="primary" @click="handleSearch">搜索</el-button>
            </el-col>
          </el-row>
        </el-col>
        <el-col :xs="24" :sm="8" :md="12" class="operate-btns">
          <el-button @click="handleExport">
            <el-icon><Download /></el-icon>
            导出数据
          </el-button>
          <el-button type="success" @click="handleImport">
            <el-icon><Upload /></el-icon>
            批量导入
          </el-button>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增员工
          </el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- 员工列表 -->
    <el-card class="table-card" shadow="hover" style="margin-top: 20px;">
      <el-table 
        :data="filterList" 
        border 
        stripe 
        v-loading="loading"
        :header-cell-style="{ background: '#f9fafb', color: '#374151', fontWeight: 600 }"
        @row-click="handleRowClick"
      >
        <el-table-column prop="empNo" label="工号" width="100" fixed="left" />
        <el-table-column prop="name" label="姓名" width="90" fixed="left" />
        <el-table-column prop="dept" label="所属部门" width="120" />
        <el-table-column prop="entryDate" label="入职日期" width="120" />
        <el-table-column prop="baseSalary" label="基本工资" width="130" align="right">
          <template #default="scope">¥{{ formatMoneyWithComma(scope.row.baseSalary) }}</template>
        </el-table-column>
        <el-table-column prop="socialBase" label="社保基数" width="130" align="right">
          <template #default="scope">¥{{ formatMoneyWithComma(scope.row.socialBase) }}</template>
        </el-table-column>
        <el-table-column prop="fundBase" label="公积金基数" width="130" align="right">
          <template #default="scope">¥{{ formatMoneyWithComma(scope.row.fundBase) }}</template>
        </el-table-column>
        <el-table-column prop="status" label="员工状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status === '在职' ? 'success' : 'info'" size="small" effect="dark">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template #default="scope">
            <div class="table-operate">
              <el-button type="primary" link size="small" @click.stop="handleEdit(scope.row)">编辑</el-button>
              <el-button type="danger" link size="small" @click.stop="handleDelete(scope.row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-box">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="filterList.length"
        />
      </div>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="dialogType === 'add' ? '新增员工' : '编辑员工'" 
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form 
        :model="formData" 
        :rules="formRules" 
        ref="formRef" 
        label-width="120px"
        :scroll-to-error="true"
      >
        <el-divider content-position="left">基础信息</el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工号" prop="empNo">
              <el-input v-model="formData.empNo" placeholder="请输入工号" :disabled="dialogType === 'edit'" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="formData.name" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="所属部门" prop="dept">
              <el-input v-model="formData.dept" placeholder="请输入所属部门" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入职日期" prop="entryDate">
              <el-date-picker 
                v-model="formData.entryDate" 
                type="date" 
                placeholder="请选择入职日期" 
                style="width: 100%;" 
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="员工状态" prop="status">
              <el-select v-model="formData.status" style="width: 100%;">
                <el-option label="在职" value="在职" />
                <el-option label="离职" value="离职" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="离职日期" v-if="formData.status === '离职'" prop="departureDate">
              <el-date-picker 
                v-model="formData.departureDate" 
                type="date" 
                placeholder="请选择离职日期" 
                style="width: 100%;" 
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">薪资配置</el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="基本工资" prop="baseSalary">
              <el-input-number 
                v-model="formData.baseSalary" 
                :min="0" 
                :step="100" 
                style="width: 100%;" 
                placeholder="请输入基本工资"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="绩效基数" prop="performanceBase">
              <el-input-number 
                v-model="formData.performanceBase" 
                :min="0" 
                :step="100" 
                style="width: 100%;" 
                placeholder="请输入绩效基数"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="社保缴纳基数" prop="socialBase">
              <el-input-number 
                v-model="formData.socialBase" 
                :min="0" 
                :step="100" 
                style="width: 100%;" 
                placeholder="请输入社保基数"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="公积金缴纳基数" prop="fundBase">
              <el-input-number 
                v-model="formData.fundBase" 
                :min="0" 
                :step="100" 
                style="width: 100%;" 
                placeholder="请输入公积金基数"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import STORAGE_KEY, { storage } from '../utils/storage'
import { formatMoneyWithComma } from '../utils/taxCalc'

// 响应式数据
const loading = ref(false)
const submitLoading = ref(false)
const searchKey = ref('')
const statusFilter = ref('')
const employeeList = ref([])

// 分页配置
const pagination = reactive({
  currentPage: 1,
  pageSize: 20
})

// 弹窗相关
const dialogVisible = ref(false)
const dialogType = ref('add')
const formRef = ref()
const formData = ref({
  empNo: '',
  name: '',
  dept: '',
  entryDate: '',
  departureDate: '',
  baseSalary: 0,
  performanceBase: 0,
  socialBase: 0,
  fundBase: 0,
  status: '在职'
})

// 表单校验规则
const formRules = {
  empNo: [{ required: true, message: '请输入工号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  dept: [{ required: true, message: '请输入所属部门', trigger: 'blur' }],
  entryDate: [{ required: true, message: '请选择入职日期', trigger: 'change' }],
  baseSalary: [{ required: true, message: '请输入基本工资', trigger: 'blur' }],
  socialBase: [{ required: true, message: '请输入社保基数', trigger: 'blur' }],
  fundBase: [{ required: true, message: '请输入公积金基数', trigger: 'blur' }],
  departureDate: [
    { 
      required: true, 
      message: '请选择离职日期', 
      trigger: 'change',
      validator: (rule, value, callback) => {
        if (formData.value.status === '离职' && !value) {
          callback(new Error('请选择离职日期'))
        } else {
          callback()
        }
      }
    }
  ]
}

// 过滤后的列表
const filterList = computed(() => {
  let list = [...employeeList.value]
  // 关键词搜索
  if (searchKey.value) {
    const key = searchKey.value.toLowerCase().trim()
    list = list.filter(item => 
      item.name.toLowerCase().includes(key) || item.empNo.toLowerCase().includes(key)
    )
  }
  // 状态筛选
  if (statusFilter.value) {
    list = list.filter(item => item.status === statusFilter.value)
  }
  return list
})

// 加载数据
const loadData = () => {
  loading.value = true
  employeeList.value = storage.get(STORAGE_KEY.EMPLOYEE_LIST, [])
  setTimeout(() => {
    loading.value = false
  }, 300)
}

// 搜索
const handleSearch = () => {
  pagination.currentPage = 1
  loadData()
}

// 新增员工
const handleAdd = () => {
  dialogType.value = 'add'
  dialogVisible.value = true
  formData.value = {
    empNo: '',
    name: '',
    dept: '',
    entryDate: '',
    departureDate: '',
    baseSalary: 0,
    performanceBase: 0,
    socialBase: 0,
    fundBase: 0,
    status: '在职'
  }
  // 重置表单校验
  nextTick(() => {
    formRef.value?.resetFields()
  })
}

// 编辑员工
const handleEdit = (row) => {
  dialogType.value = 'edit'
  dialogVisible.value = true
  formData.value = { ...row }
}

// 删除员工
const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除员工【${row.name}（工号：${row.empNo}）】吗？删除后相关薪资数据将无法关联，此操作不可恢复！`,
    '删除确认',
    {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning',
      dangerouslyUseHTMLString: true
    }
  ).then(() => {
    const newList = employeeList.value.filter(item => item.id !== row.id)
    storage.set(STORAGE_KEY.EMPLOYEE_LIST, newList)
    loadData()
    ElMessage.success('删除成功')
  }).catch(() => {})
}

// 提交表单
const handleSubmit = () => {
  formRef.value.validate((valid) => {
    if (!valid) return

    submitLoading.value = true
    const list = storage.get(STORAGE_KEY.EMPLOYEE_LIST, [])
    
    if (dialogType.value === 'add') {
      // 新增：校验工号唯一
      const hasSameEmpNo = list.some(item => item.empNo === formData.value.empNo)
      if (hasSameEmpNo) {
        ElMessage.error('工号已存在，请更换')
        submitLoading.value = false
        return
      }
      // 生成ID
      const maxId = list.length > 0 ? Math.max(...list.map(item => item.id)) : 0
      const newEmployee = {
        id: maxId + 1,
        ...formData.value,
        createTime: new Date().toLocaleString()
      }
      list.push(newEmployee)
    } else {
      // 编辑
      const index = list.findIndex(item => item.id === formData.value.id)
      if (index > -1) {
        list[index] = { 
          ...list[index],
          ...formData.value,
          updateTime: new Date().toLocaleString()
        }
      }
    }

    // 保存数据
    storage.set(STORAGE_KEY.EMPLOYEE_LIST, list)
    loadData()
    dialogVisible.value = false
    submitLoading.value = false
    ElMessage.success(dialogType.value === 'add' ? '新增成功' : '编辑成功')
  })
}

// 行点击
const handleRowClick = (row) => {
  handleEdit(row)
}

// 导入导出模拟
const handleImport = () => {
  ElMessage.info('真实环境可对接Excel导入插件，批量解析员工数据')
}
const handleExport = () => {
  ElMessage.info('导出功能已触发，正在生成Excel文件')
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.employee-container {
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
.operate-card {
  margin-bottom: 20px;
}
.operate-btns {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  flex-wrap: wrap;
}
.table-card {
  width: 100%;
}
.table-operate {
  display: flex;
  gap: 8px;
  justify-content: center;
}
.pagination-box {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>