import { reactive, watch } from 'vue'

/**
 * XC: 列表页列设置（XC-RD-PLAN-002 §7.2）
 *
 * 用法：
 *   const { columns, isVisible } = useColumnSetting('user', [
 *     { key: 'id', label: 'ID' },
 *     { key: 'username', label: 'Username' },
 *   ])
 *   模板：<el-table-column v-if="isVisible('id')" ... />
 *   工具条：<XcColumns :columns="columns" />
 *
 * 记忆：localStorage['xc.cols.<pageKey>'] 存隐藏列 key 数组。
 */
export function useColumnSetting (pageKey, defs) {
  const storageKey = `xc.cols.${pageKey}`
  let hidden = []
  try {
    hidden = JSON.parse(localStorage.getItem(storageKey) || '[]')
    if (!Array.isArray(hidden)) hidden = []
  } catch (_) {
    hidden = []
  }

  const columns = reactive(
    defs.map(d => ({ key: d.key, label: d.label, hidden: hidden.includes(d.key) }))
  )

  const isVisible = (key) => {
    const col = columns.find(c => c.key === key)
    return col ? !col.hidden : true
  }

  const persist = () => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(columns.filter(c => c.hidden).map(c => c.key))
      )
    } catch (_) { /* 存储不可用时静默 */ }
  }

  watch(() => columns.map(c => c.hidden).join(','), persist)

  return { columns, isVisible }
}
