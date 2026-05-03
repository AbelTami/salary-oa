import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

// 导出 PDF 通用方法
export function exportPDF(domId, fileName = '报表') {
  const dom = document.getElementById(domId)
  if (!dom) {
    alert('找不到导出区域，请检查页面')
    return
  }

  html2canvas(dom, {
    useCORS: true,
    scale: 2,
    logging: false
  }).then(canvas => {
    const pdf = new jsPDF('p', 'mm', 'a4')
    const imgWidth = 210
    const imgHeight = (canvas.height * imgWidth) / canvas.width

    const imgData = canvas.toDataURL('image/jpeg', 1.0)
    pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight)
    pdf.save(`${fileName}_${new Date().getTime()}.pdf`)
  })
}