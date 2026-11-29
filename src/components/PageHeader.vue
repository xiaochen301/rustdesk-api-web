<template>
  <div class="page-header">
    <div class="page-header__main">
      <h1 class="page-header__title">{{ pageTitle }}</h1>
      <nav v-if="crumbs.length" class="page-header__crumbs" aria-label="面包屑">
        <template v-for="(crumb, i) in crumbs" :key="i">
          <span class="page-header__crumb" :class="{ 'is-current': i === crumbs.length - 1 }">{{ crumb }}</span>
          <span v-if="i < crumbs.length - 1" class="page-header__sep">/</span>
        </template>
      </nav>
    </div>
    <div v-if="$slots.actions" class="page-header__actions">
      <slot name="actions"></slot>
    </div>
  </div>
</template>

<script setup>
  // XC: 全站统一页头（XC-RD-PLAN-002 §5.1 页头体系）
  // 标题与面包屑均从路由 matched 链自动推导：
  //   面包屑 = matched 中带 meta.title 且非 hide 的层级，逐级 T() 显示；
  //   标题 = 面包屑最后一级（单页域即显示单级，如「游离设备」）。
  // 页面级操作按钮放 actions 插槽（右端，如「添加用户」）。
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'
  import { T } from '@/utils/i18n'

  const route = useRoute()

  const crumbs = computed(() =>
    route.matched
      .filter(r => r.meta?.title && !r.meta?.hide)
      .map(r => T(r.meta.title) || r.meta.title)
  )

  const pageTitle = computed(() => crumbs.value[crumbs.value.length - 1] || '')
</script>

<style scoped lang="scss">
  .page-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 16px;
  }

  .page-header__main {
    min-width: 0;
  }

  .page-header__title {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--xc-text-1);
  }

  .page-header__crumbs {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 3px;
    font-size: 12px;
    line-height: 1.5;
    color: var(--xc-text-2);
  }

  .page-header__crumb {
    &.is-current {
      font-weight: 500;
    }
  }

  .page-header__sep {
    color: var(--xc-text-2);
    opacity: 0.6;
  }

  .page-header__actions {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
    padding-top: 2px;
  }
</style>
