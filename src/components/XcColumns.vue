<template>
  <el-popover placement="bottom-end" :width="200" trigger="click">
    <template #reference>
      <el-button circle text aria-label="column-setting">
        <el-icon :size="16"><Setting /></el-icon>
      </el-button>
    </template>
    <div class="xc-columns">
      <div class="xc-columns__title">{{ T('ColumnSetting') }}</div>
      <el-checkbox
        v-for="col in columns"
        :key="col.key"
        :model-value="!col.hidden"
        @change="col.hidden = !col.hidden"
      >
        {{ T(col.label) }}
      </el-checkbox>
    </div>
  </el-popover>
</template>

<script setup>
  // XC: 列设置（XC-RD-PLAN-002 §7.2）——列显隐，本地记忆
  // 用法：配合 useColumnSetting(pageKey, defs)，columns 为响应式数组。
  import { Setting } from '@element-plus/icons'
  import { T } from '@/utils/i18n'

  defineProps({
    columns: { type: Array, required: true },
  })
</script>

<style scoped lang="scss">
  .xc-columns {
    display: flex;
    flex-direction: column;
    gap: 2px;

    &__title {
      font-size: 12px;
      font-weight: 600;
      color: var(--xc-text-2);
      padding-bottom: 6px;
      margin-bottom: 4px;
      border-bottom: 1px solid var(--xc-border-light);
    }

    :deep(.el-checkbox) {
      height: 28px;
    }
  }
</style>
