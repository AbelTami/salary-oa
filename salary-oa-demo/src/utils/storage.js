const STORAGE_KEY = {
  EMPLOYEE_LIST: 'EMPLOYEE_LIST',
  SOCIAL_CONFIG: 'SOCIAL_CONFIG',
  SALARY_RECORD: 'SALARY_RECORD'
}

export default STORAGE_KEY

export const storage = {
  get(key, defaultValue = []) {
    try {
      const val = localStorage.getItem(key)
      if (!val) return defaultValue
      const res = JSON.parse(val)
      // 核心：如果是对象/数组，确保返回合法值，不返回 null/undefined
      return res ?? defaultValue
    } catch (e) {
      return defaultValue
    }
  },
  set(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data))
    } catch (e) {}
  },
  remove(key) {
    localStorage.removeItem(key)
  },
  clear() {
    localStorage.clear()
  }
}

// 初始化默认社保配置
export function initSocialConfig() {
  const has = storage.get(STORAGE_KEY.SOCIAL_CONFIG, null)
  if (has) return
  const defaultConfig = {
    pensionPersonalRate: 0.08,
    medicalPersonalRate: 0.02,
    unemploymentPersonalRate: 0.005,
    fundPersonalRate: 0.12
  }
  storage.set(STORAGE_KEY.SOCIAL_CONFIG, defaultConfig)
}

// 初始化默认员工
export function initDefaultEmployee() {
  const list = storage.get(STORAGE_KEY.EMPLOYEE_LIST, [])
  if (list?.length > 0) return
  const defaultEmp = [
    {
      id: '1001',
      empNo: '1001',
      name: '张三',
      dept: '技术部',
      baseSalary: 8000,
      socialBase: 8000,
      fundBase: 8000,
      entryDate: '2023-01-01',
      status: '在职',
      workMonths: 12
    }
  ]
  storage.set(STORAGE_KEY.EMPLOYEE_LIST, defaultEmp)
}