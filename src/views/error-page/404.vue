<template>
  <div class="not-found">
    <div class="nf-card">
      <div class="nf-code">404</div>
      <div class="nf-title">{{ T('NotFound') }}</div>
      <div class="nf-desc">{{ T('NotFoundDesc') }}</div>
      <el-button type="primary" @click="$router.push('/dashboard')">{{ T('BackToDashboard') }}</el-button>
    </div>
  </div>
</template>

<script>
  import { T } from '@/utils/i18n'

  export default {
    name: '404',
    methods: { T },
  }
</script>

<style scoped lang="scss">
  .not-found {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 60vh;

    .nf-card {
      text-align: center;
      padding: 48px 72px;
      background: var(--xc-bg-card, #fff);
      border: 1px solid var(--xc-border, #e5e7eb);
      border-radius: 12px;

      .nf-code {
        font-size: 64px;
        font-weight: 700;
        color: var(--xc-primary, #2563eb);
        line-height: 1;
        margin-bottom: 16px;
      }

      .nf-title {
        font-size: 18px;
        font-weight: 600;
        color: var(--xc-text-primary, #111827);
        margin-bottom: 8px;
      }

      .nf-desc {
        font-size: 14px;
        color: var(--xc-text-secondary, #6b7280);
        margin-bottom: 24px;
      }
    }
  }
</style>
