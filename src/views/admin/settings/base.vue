<template>
  <div>
    <PageHeader />
    <div class="xc-panel base-card">
      <!-- 后端 /admin/config/* 目前仅提供 GET 只读接口，故本页为只读展示 -->
      <div class="base-list" v-loading="loading">
        <div v-for="item in items" :key="item.key" class="base-list__row">
          <div class="base-list__label">{{ T(item.label) }}</div>
          <div class="base-list__value" :class="{ 'is-mono': item.mono }">
            <span>{{ display(item) }}</span>
            <el-button v-if="item.copy" link type="primary" class="base-list__copy" @click="copy(item, $event)">
              <el-icon :size="14"><CopyDocument /></el-icon>
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
  // XC: 「基础配置」独立页（XC-RD-PLAN-002 §5.7）——
  // 原「系统设置」聚合页拆分而来；内容为只读配置展示。
  import { reactive, ref, onMounted } from 'vue'
  import { T } from '@/utils/i18n'
  import { handleClipboard } from '@/utils/clipboard'
  import { CopyDocument } from '@element-plus/icons'
  import PageHeader from '@/components/PageHeader.vue'
  import { server as getServerConfig, app as getAppConfig, admin as getAdminConfig } from '@/api/config'

  const loading = ref(false)
  const config = reactive({})

  async function loadConfig () {
    loading.value = true
    try {
      const [s, a, ad] = await Promise.all([
        getServerConfig(),
        getAppConfig(),
        getAdminConfig(),
      ])
      Object.assign(config, s?.data || {}, a?.data || {}, ad?.data || {})
    } finally {
      loading.value = false
    }
  }

  onMounted(loadConfig)

  // 只读配置项清单：字段取自接口返回，标签取自 i18n
  const items = [
    { key: 'id_server', label: 'IdServer', mono: true },
    { key: 'relay_server', label: 'RelayServer', mono: true },
    { key: 'api_server', label: 'ApiServer', mono: true },
    { key: 'web_client', label: 'WebClient', bool: true },
    { key: 'title', label: 'AdminTitle' },
    { key: 'key', label: 'Key', mono: true, copy: true },
  ]

  const display = (item) => {
    const v = config[item.key]
    if (v === undefined || v === null || v === '') {
      return '-'
    }
    if (item.bool) {
      return T(Number(v) === 1 ? 'Enabled' : 'Disabled')
    }
    return v
  }

  const copy = (item, e) => {
    handleClipboard(String(config[item.key] ?? ''), e)
  }
</script>

<style scoped lang="scss">
  .base-card {
    padding: 6px 18px;
  }

  .base-list__row {
    display: flex;
    align-items: flex-start;
    gap: 16px;
    padding: 12px 0;
    border-bottom: 1px solid var(--xc-border-light);
  }

  .base-list__row:last-child {
    border-bottom: none;
  }

  .base-list__label {
    width: 110px;
    flex: none;
    font-size: 13px;
    line-height: 1.6;
    color: var(--xc-text-2);
  }

  .base-list__value {
    flex: 1;
    min-width: 0;
    font-size: 13px;
    line-height: 1.6;
    color: var(--xc-text-1);
    word-break: break-all;
  }

  .base-list__value.is-mono {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 12px;
  }

  .base-list__copy {
    margin-left: 4px;
    vertical-align: middle;
  }
</style>
