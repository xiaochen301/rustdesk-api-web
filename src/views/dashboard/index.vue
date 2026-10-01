<template>
  <div class="dashboard-page">
    <!-- 概览卡片 -->
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon devices">
          <el-icon :size="22"><Monitor /></el-icon>
        </div>
        <div class="stat-body">
          <div class="stat-value">{{ stat.peers }}</div>
          <div class="stat-label">{{ T('TotalDevices') }}</div>
          <div class="stat-sub">
            <span class="dot" :class="{ on: stat.peers_online > 0 }"></span>{{ T('OnlineNow', { param: stat.peers_online }) }}
          </div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon users">
          <el-icon :size="22"><User /></el-icon>
        </div>
        <div class="stat-body">
          <div class="stat-value">{{ stat.users }}</div>
          <div class="stat-label">{{ T('TotalUsers') }}</div>
          <div class="stat-sub">{{ T('ManagedNow', { param: stat.users_managed }) }}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon groups">
          <el-icon :size="22"><ChatRound /></el-icon>
        </div>
        <div class="stat-body">
          <div class="stat-value">{{ stat.groups }}</div>
          <div class="stat-label">{{ T('UserGroup') }}</div>
          <div class="stat-sub">{{ T('ModeBreakdown', { param: stat.groups_centralized, param2: stat.groups_equal }) }}</div>
        </div>
      </div>
      <div class="stat-card clickable" @click="$router.push('/user/stray')">
        <div class="stat-icon" :class="stat.stray_peers > 0 ? 'stray warn' : 'stray'">
          <el-icon :size="22"><Warning /></el-icon>
        </div>
        <div class="stat-body">
          <div class="stat-value">{{ stat.stray_peers }}</div>
          <div class="stat-label">{{ T('StrayPeer') }}</div>
          <div class="stat-sub" :class="{ warn: stat.stray_peers > 0 }">
            {{ stat.stray_peers > 0 ? T('ForHandle') : T('AllHandled') }}
            <el-icon v-if="stat.stray_peers > 0" :size="12"><ArrowRight /></el-icon>
          </div>
        </div>
      </div>
    </div>

    <!-- 最近登录 + 快速操作 -->
    <div class="panel-grid">
      <div class="panel">
        <div class="panel-header">{{ T('RecentLogins') }}</div>
        <el-table :data="recentLogins" size="small" v-loading="loading">
          <el-table-column prop="username" :label="T('Username')" min-width="110" show-overflow-tooltip />
          <el-table-column prop="client" :label="T('Client')" width="100" />
          <el-table-column prop="platform" :label="T('Platform')" width="100" />
          <el-table-column prop="ip" :label="T('Ip')" min-width="120" show-overflow-tooltip />
          <el-table-column prop="created_at" :label="T('Time')" width="150" />
          <template #empty>
            <div class="empty">{{ T('NoData') }}</div>
          </template>
        </el-table>
      </div>
      <div class="panel quick">
        <div class="panel-header">{{ T('QuickActions') }}</div>
        <div class="quick-list">
          <div class="quick-item" @click="$router.push('/user/index')">
            <el-icon :size="16"><User /></el-icon>
            <span>{{ T('UserManage') }}</span>
            <el-icon :size="12" class="go"><ArrowRight /></el-icon>
          </div>
          <div class="quick-item" @click="$router.push('/user/group')">
            <el-icon :size="16"><ChatRound /></el-icon>
            <span>{{ T('UserGroup') }}</span>
            <el-icon :size="12" class="go"><ArrowRight /></el-icon>
          </div>
          <div class="quick-item" @click="$router.push('/user/stray')">
            <el-icon :size="16"><Warning /></el-icon>
            <span>{{ T('StrayPeer') }}</span>
            <el-icon :size="12" class="go"><ArrowRight /></el-icon>
          </div>
          <div class="quick-item" @click="$router.push('/user/peer')">
            <el-icon :size="16"><Monitor /></el-icon>
            <span>{{ T('PeerManage') }}</span>
            <el-icon :size="12" class="go"><ArrowRight /></el-icon>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
  import { defineComponent, ref, onMounted } from 'vue'
  import { Monitor, User, ChatRound, Warning, ArrowRight } from '@element-plus/icons'
  import { overview } from '@/api/overview'
  import { T } from '@/utils/i18n'

  export default defineComponent({
    name: 'Dashboard',
    components: { Monitor, User, ChatRound, Warning, ArrowRight },
    setup () {
      const stat = ref({
        users: 0, users_managed: 0,
        peers: 0, peers_online: 0,
        groups: 0, groups_centralized: 0, groups_equal: 0,
        stray_peers: 0,
      })
      const recentLogins = ref([])
      const loading = ref(false)

      const load = async () => {
        loading.value = true
        try {
          const res = await overview()
          if (res && res.data) {
            if (res.data.stat) stat.value = res.data.stat
            recentLogins.value = res.data.recent_logins || []
          }
        } finally {
          loading.value = false
        }
      }
      onMounted(load)

      return { stat, recentLogins, loading, T }
    },
  })
</script>

<style scoped lang="scss">
  .dashboard-page {
    .stat-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 16px;

      @media (max-width: 1200px) {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 14px;
      background: var(--xc-bg-surface);
      border: 1px solid var(--xc-border);
      border-radius: var(--xc-radius-lg);
      padding: 18px 20px;
      box-shadow: var(--xc-shadow-sm);
      transition: box-shadow 0.15s ease;

      &.clickable {
        cursor: pointer;

        &:hover {
          box-shadow: var(--xc-shadow);
        }
      }

      .stat-icon {
        width: 46px;
        height: 46px;
        border-radius: var(--xc-radius);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;

        &.devices { background: var(--xc-primary-bg); color: var(--xc-primary); }
        &.users { background: var(--xc-success-bg); color: var(--xc-success); }
        &.groups { background: var(--xc-warning-bg); color: var(--xc-warning); }
        &.stray { background: var(--xc-bg-subtle); color: var(--xc-text-3); }
        &.stray.warn { background: var(--xc-danger-bg); color: var(--xc-danger); }
      }

      .stat-body {
        min-width: 0;

        .stat-value {
          font-size: 26px;
          font-weight: 600;
          line-height: 1.2;
          color: var(--xc-text-1);
          font-variant-numeric: tabular-nums;
        }

        .stat-label {
          font-size: 13px;
          color: var(--xc-text-2);
          margin: 2px 0;
        }

        .stat-sub {
          font-size: 12px;
          color: var(--xc-text-3);
          display: flex;
          align-items: center;
          gap: 4px;

          &.warn { color: var(--xc-danger); }

          .dot {
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: var(--xc-text-3);
            display: inline-block;

            &.on { background: var(--xc-success); }
          }
        }
      }
    }

    .panel-grid {
      display: grid;
      grid-template-columns: 1fr 320px;
      gap: 16px;

      @media (max-width: 1200px) {
        grid-template-columns: 1fr;
      }
    }

    .panel {
      background: var(--xc-bg-surface);
      border: 1px solid var(--xc-border);
      border-radius: var(--xc-radius-lg);
      padding: 16px 20px;
      box-shadow: var(--xc-shadow-sm);

      .panel-header {
        font-size: 15px;
        font-weight: 600;
        color: var(--xc-text-1);
        margin-bottom: 12px;
      }

      .empty {
        color: var(--xc-text-3);
        padding: 24px 0;
      }
    }

    .quick-list {
      display: flex;
      flex-direction: column;
      gap: 8px;

      .quick-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border: 1px solid var(--xc-border-light);
        border-radius: var(--xc-radius);
        cursor: pointer;
        color: var(--xc-text-2);
        font-size: 14px;
        transition: all 0.15s ease;

        &:hover {
          border-color: var(--xc-primary-border);
          background: var(--xc-primary-bg);
          color: var(--xc-primary);
        }

        span { flex: 1; }

        .go { color: var(--xc-text-3); }
      }
    }
  }
</style>
