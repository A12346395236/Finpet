const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']
export const ATTACHMENT_LIMIT = 350 * 1024
export async function readLocalFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('檔案讀取失敗，請重新選取。'))
    reader.readAsDataURL(file)
  })
}
async function checkType(file, pdf = false) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const ascii = (start, end) => String.fromCharCode(...bytes.slice(start, end))
  const matches = file.type === 'image/png' ? bytes[0] === 137 && ascii(1, 4) === 'PNG'
    : file.type === 'image/jpeg' ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
    : file.type === 'image/webp' ? ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP'
    : pdf && file.type === 'application/pdf' && ascii(0, 5) === '%PDF-'
  if (!matches) throw new Error('檔案格式不符。請使用 PNG、JPEG、WebP' + (pdf ? ' 或 PDF。' : '。'))
}
export async function readAvatar(file) {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error('頭像僅支援 PNG、JPEG 或 WebP。')
  if (file.size > 5 * 1024 * 1024) throw new Error('頭像原圖不可超過 5 MB。')
  await checkType(file)
  const data = await readLocalFile(file)
  const image = new Image()
  await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error('無法解析這張圖片。')); image.src = data })
  const canvas = document.createElement('canvas')
  const ratio = Math.min(1, 400 / Math.max(image.naturalWidth, image.naturalHeight))
  canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio))
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  const result = canvas.toDataURL('image/jpeg', .82)
  if (result.length > 500000) throw new Error('圖片轉換後仍過大，請改用較小圖片。')
  return result
}
export async function readAttachment(file) {
  if (file.size > ATTACHMENT_LIMIT) throw new Error('每份附件不可超過 350 KB。')
  await checkType(file, true)
  return { id: crypto.randomUUID(), name: file.name.replace(/[\\/]/g, '_').slice(0, 120), mime: file.type, data: await readLocalFile(file) }
}
export function demoAttachment() {
  const canvas = document.createElement('canvas'); canvas.width = 720; canvas.height = 420
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#f5f6e6'; ctx.fillRect(0, 0, 720, 420)
  ctx.fillStyle = '#247442'; ctx.font = 'bold 32px sans-serif'; ctx.fillText('Finpet 示範附件', 45, 75)
  ctx.font = '22px sans-serif'; ctx.fillText('純介面測試用，非真實病歷', 45, 135)
  ctx.fillStyle = '#738566'; ctx.font = '18px sans-serif'; ctx.fillText('示範項目：例行照護紀錄', 45, 210); ctx.fillText('不含真實個人醫療資訊，不提供診斷。', 45, 260)
  return { id: crypto.randomUUID(), name: 'Finpet示範附件.png', mime: 'image/png', data: canvas.toDataURL('image/png') }
}
export function attachmentBlob(attachment) {
  const bytes = Uint8Array.from(atob(attachment.data.split(',')[1]), c => c.charCodeAt(0))
  return new Blob([bytes], { type: attachment.mime })
}
