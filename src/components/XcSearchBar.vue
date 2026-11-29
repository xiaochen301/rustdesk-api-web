<template>
  <div class="xc-search__inner">
    <div class="xc-search__fields">
      <div v-for="item in visibleItems" :key="item.key" class="xc-search__item">
        <span v-if="item.label" class="xc-search__label">{{ T(item.label) }}</span>

        <el-input
          v-if="!item.type || item.type === 'input'"
          v-model="model[item.key]"
          clearable
          :placeholder="item.placeholder ? T(item.placeholder) : ''"
          :style="{ width: (item.width || 200) + 'px' }"
          @keyup.enter="emit('search')"
        />

        <el-select
          v-else-if="item.type === 'select'"
          v-model="model[item.key]"
          clearable
          filterable
          :placeholder="T('PleaseSelect')"
          :style="{ width: (item.width || 168) + 'px' }"
        >
          <el-option
            v-for="opt in item.options || []"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
      </div>
    </div>

    <div class="xc-search__actions">
      <el-button v-if="collapsible" link type="primary" @click="expanded = !expanded">
        {{ expanded ? T('Collapse') : T('Expand') }}
      </el-button>
      <el-button @click="onReset">{{ T('Reset') }}</el-button>
      <el-button type="primary" @click="emit('search')">{{ T('Filter') }}</el-button>
    </div>
  </div>
</template>

<script setup>
  // XC: 列表页统一搜索栏（XC-RD-PLAN-002 §5.2）
  // items 数组驱动：{ key, label, type: 'input'|'select', options?, width?, placeholder? }
  // model 直接绑定页面的 listQuery（reactive 对象）。
  // 折叠规则（§7.1）：字段 >4 时默认收起（前 4 个 + 有值的字段仍显示）。
  import { computed, ref } from 'vue'
  import { T } from '@/utils/i18n'

  const props = defineProps({
    items: { type: Array, default: () => [] },
    model: { type: Object, required: true },
    collapsedLimit: { type: Number, default: 4 },
  })
  const emit = defineEmits(['search', 'reset'])

  const expanded = ref(false)

  const collapsible = computed(() => props.items.length > props.collapsedLimit)

  const hasValue = (key) => {
    const v = props.model[key]
    return !(v === '' || v === null || v === undefined || (Array.isArray(v) && !v.length))
  }

  const visibleItems = computed(() => {
    if (!collapsible.value || expanded.value) {
      return props.items
    }
    // 折叠：保留前 N 项 + 含已填值的字段（含值不隐藏）
    return props.items.filter((item, idx) => idx < props.collapsedLimit || hasValue(item.key))
  })

  // 重置：清空全部字段（置 undefined，axios 自动忽略），再由页面刷新
  const onReset = () => {
    props.items.forEach(item => {
      props.model[item.key] = undefined
    })
    emit('reset')
  }
</script>
