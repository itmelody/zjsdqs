/**
 * 统一社会信用代码校验（GB 32100-2015）
 * 结构：登记管理部门(1) + 机构类别(1) + 登记管理机关行政区划码(6) + 主体标识码(组织机构代码9) + 校验码(1)
 * 校验码字符集：0-9 A B C D E F G H J K L M N P Q R T U W X Y（不含 I O S V Z）
 */

// 校验码字符表（31 个）
const CHAR_TABLE = '0123456789ABCDEFGHJKLMNPQRTUWXY'

// 字符 → 数值映射
const CHAR_VALUE: Record<string, number> = {}
for (let i = 0; i < CHAR_TABLE.length; i++) CHAR_VALUE[CHAR_TABLE[i]] = i

// 权重：Wi = 3^(i) mod 31（i = 0..16）
const WEIGHTS = [1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28]

/** 计算前 17 位的校验字符 */
export function computeCheckChar(first17: string): string | null {
  if (!/^[0-9A-HJ-NPQRTUWXY]{17}$/.test(first17)) return null
  let sum = 0
  for (let i = 0; i < 17; i++) sum += CHAR_VALUE[first17[i]] * WEIGHTS[i]
  return CHAR_TABLE[(31 - (sum % 31)) % 31]
}

/** 完整校验：18 位 + 字符集 + 校验位 */
export function validateCreditCode(code: string): boolean {
  const c = (code || '').trim().toUpperCase()
  if (!/^[0-9A-HJ-NPQRTUWXY]{18}$/.test(c)) return false
  const expected = computeCheckChar(c.slice(0, 17))
  return expected === c[17]
}
