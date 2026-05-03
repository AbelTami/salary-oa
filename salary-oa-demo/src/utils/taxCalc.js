// 金额格式化 - 强制保留2位小数
export function formatMoney(num) {
  if (!num || isNaN(num)) return 0.00
  return parseFloat(Number(num).toFixed(2))
}

// 金额带千分位 + 保留2位小数
export function formatMoneyWithComma(num) {
  const n = formatMoney(num)
  return n.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// 单个员工薪资完整核算
export function calcSingleEmpSalary(emp, attendance, socialConfig, historySalaryList = []) {
  // 基础工资
  const baseSalary = formatMoney(emp.baseSalary || 0)
  // 应出勤 / 实际出勤
  const workDays = attendance.workDays || 22
  const leaveDays = attendance.leaveDays || 0
  // 日工资
  const daySalary = formatMoney(baseSalary / workDays)
  // 事假扣款
  const leaveDeduct = formatMoney(daySalary * leaveDays)
  // 出勤后基本工资
  const actualBaseSalary = formatMoney(baseSalary - leaveDeduct)

  // 绩效奖金
  const bonus = formatMoney(attendance.bonus || 0)
  // 应发工资
  const shouldPay = formatMoney(actualBaseSalary + bonus)

  // 社保基数 & 公积金基数
  const socialBase = formatMoney(emp.socialBase || 0)
  const fundBase = formatMoney(emp.fundBase || 0)

  // 个人社保部分
  const pension = formatMoney(socialBase * (socialConfig.pensionPersonalRate || 0))
  const medical = formatMoney(socialBase * (socialConfig.medicalPersonalRate || 0))
  const unemployment = formatMoney(socialBase * (socialConfig.unemploymentPersonalRate || 0))
  const fund = formatMoney(fundBase * (socialConfig.fundPersonalRate || 0))

  // 社保公积金合计
  const socialFundTotal = formatMoney(pension + medical + unemployment + fund)

  // 累计个税计算
  const specialDeduction = formatMoney(attendance.specialDeduction || 0)
  const month = new Date().getMonth() + 1
  // 累计收入、累计扣除
  let totalIncome = 0
  let totalDeduct = 0

  historySalaryList.forEach(item => {
    totalIncome = formatMoney(totalIncome + item.shouldPay)
    totalDeduct = formatMoney(totalDeduct + item.socialFundTotal + 5000 + item.specialDeduction)
  })

  // 加上当月
  totalIncome = formatMoney(totalIncome + shouldPay)
  totalDeduct = formatMoney(totalDeduct + socialFundTotal + 5000 + specialDeduction)

  // 累计应纳税所得额
  const taxableIncome = formatMoney(totalIncome - totalDeduct)
  
  // 个税税率表
  let taxRate = 0
  let quickDeduct = 0
  if (taxableIncome <= 36000) {
    taxRate = 0.03
    quickDeduct = 0
  } else if (taxableIncome <= 144000) {
    taxRate = 0.1
    quickDeduct = 2520
  } else if (taxableIncome <= 300000) {
    taxRate = 0.2
    quickDeduct = 16920
  } else if (taxableIncome <= 420000) {
    taxRate = 0.25
    quickDeduct = 31920
  } else if (taxableIncome <= 660000) {
    taxRate = 0.3
    quickDeduct = 52920
  } else if (taxableIncome <= 960000) {
    taxRate = 0.35
    quickDeduct = 85920
  } else {
    taxRate = 0.45
    quickDeduct = 181920
  }

  // 累计个税
  const totalTax = formatMoney(taxableIncome * taxRate - quickDeduct)
  // 已缴个税
  let paidTax = 0
  historySalaryList.forEach(item => {
    paidTax = formatMoney(paidTax + item.personalTax)
  })
  // 当月个税
  const personalTax = formatMoney(totalTax - paidTax)

  // 实发工资
  const actualPay = formatMoney(shouldPay - socialFundTotal - personalTax)

  return {
    empId: emp.id,
    empNo: emp.empNo,
    name: emp.name,
    dept: emp.dept,
    workMonths: emp.workMonths || 1,

    baseSalary,
    actualBaseSalary,
    leaveDeduct,
    bonus,
    shouldPay,

    pension,
    medical,
    unemployment,
    fund,
    socialFundTotal,

    specialDeduction,
    personalTax,
    actualPay
  }
}