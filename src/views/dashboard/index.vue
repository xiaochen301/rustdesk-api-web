<template>
  <div class="dashboard-page">
    <PageHeader />
    <!-- XC: 首屏焦点 —— 设备在线率 -->
    <section class="pulse">
      <div class="pulse__ring">
        <svg viewBox="0 0 120 120" class="ring">
          <circle class="ring__track" cx="60" cy="60" r="52"/>
          <circle class="ring__value" cx="60" cy="60" r="52" :stroke-dasharray="ringDash"/>
        </svg>
        <div class="pulse__center">
          <div class="pulse__pct">{{ onlineRate }}<span>%</span></div>
          <div class="pulse__cap">{{ T('OnlineRate') }}</div>
        </div>
      </div>
      <div class="pulse__detail">
        <h2 class="pulse__title">{{ T('FleetStatus') }}</h2>
        <ul class="pulse__rows">
          <li>
            <span class="xc-state xc-state--on"><i class="xc-dot xc-dot--on"/></span>
            <span class="pulse__k">{{ T('Online') }}</span>
            <b class="pulse__v">{{ stat.peers_online }}</b>
          </li>
          <li>
            <span class="xc-state xc-state--off"><i class="xc-dot xc-dot--off"/></span>
            <span class="pulse__k">{{ T('Offline') }}</span>
            <b class="pulse__v">{{ offlineCount }}</b>
          </li>
          <li>
            <span class="xc-state xc-state--warn"><i class="xc-dot xc-dot--warn"/></span>
            <span class="pulse__k">{{ T('StrayPeer') }}</span>
            <b class="pulse__v">{{ stat.stray_peers }}</b>
          </li>
        </ul>
      </div>
    </section>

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
          <div class="stat-label">{{ T('GroupManage') }}</div>
          <div class="stat-sub">{{ T('ModeBreakdown', { param: stat.groups_centralized, param2: stat.groups_equal }) }}</div>
        </div>
      </div>
      <div class="stat-card clickable" @click="$router.push('/admin/stray')">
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
          <el-table-column :label="T('Time')" width="140">
            <template #default="{ row }">
              <span v-if="row.created_at" :title="row.created_at">{{ fromCreated(row.created_at) }}</span>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <template #empty>
            <div class="empty">{{ T('NoData') }}</div>
          </template>
        </el-table>
      </div>
      <div class="panel quick">
        <div class="panel-header">{{ T('QuickActions') }}</div>
        <div class="quick-list">
          <div class="quick-item" @click="$router.push('/admin/org/user')">
            <el-icon :size="16"><User /></el-icon>
            <span>{{ T('UserManage') }}</span>
            <el-icon :size="12" class="go"><ArrowRight /></el-icon>
          </div>
          <div class="quick-item" @click="$router.push('/admin/org/group')">
            <el-icon :size="16"><ChatRound /></el-icon>
            <span>{{ T('GroupManage') }}</span>
            <el-icon :size="12" class="go"><ArrowRight /></el-icon>
          </div>
          <div class="quick-item" @click="$router.push('/admin/stray')">
            <el-icon :size="16"><Warning /></el-icon>
            <span>{{ T('StrayPeer') }}</span>
            <el-icon :size="12" class="go"><ArrowRight /></el-icon>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
  import { defineComponent, ref, computed, onMounted } from 'vue'
  import { Monitor, User, ChatRound, Warning, ArrowRight } from '@element-plus/icons'
  import PageHeader from '@/components/PageHeader.vue'
  import { overview } from '@/api/overview'
  import { T } from '@/utils/i18n'
  import { timeAgo } from '@/utils/time'

  export default defineComponent({
    name: 'Dashboard',
    components: { Monitor, User, ChatRound, Warning, ArrowRight, PageHeader },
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

      // XC: 在线率环形图
      const onlineRate = computed(() => {
        const total = stat.value.peers || 0
        if (!total) return 0
        return Math.round(((stat.value.peers_online || 0) / total) * 100)
      })
      const offlineCount = computed(() =>
        Math.max((stat.value.peers || 0) - (stat.value.peers_online || 0), 0))
      // 环周长 = 2πr（r=52）≈ 326.73
      const ringDash = computed(() => {
        const C = 326.73
        return `${(C * onlineRate.value / 100).toFixed(1)} ${C.toFixed(1)}`
      })

      // XC: 最近登录时间 → 相对时间（hover 显示精确时间）
      const fromCreated = (s) => {
        const ms = new Date(String(s).replace(' ', 'T')).getTime()
        return Number.isNaN(ms) ? s : timeAgo(ms)
      }

      return { stat, recentLogins, loading, T, onlineRate, offlineCount, ringDash, fromCreated }
    },
  })
</script>

<style scoped lang="scss">
  /* ---------- XC: 首屏在线率焦点 ---------- */
  .pulse {
    display: flex;
    align-items: center;
    gap: 28px;
    padding: 22px 26px;
    margin-bottom: 16px;
    background: var(--xc-bg-surface);
    border: 1px solid var(--xc-border);
    border-radius: var(--xc-radius-lg);
    box-shadow: var(--xc-shadow-sm);
  }

  .pulse__ring {
    position: relative;
    width: 132px;
    height: 132px;
    flex: none;
  }

  .ring {
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }

  .ring__track,
  .ring__value {
    fill: none;
    stroke-width: 10;
  }

  .ring__track { stroke: var(--xc-bg-hover); }

  .ring__value {
    stroke: var(--xc-success);
    stroke-linecap: round;
    transition: stroke-dasharray 0.6s ease;
  }

  .pulse__center {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
  }

  .pulse__pct {
    font-size: 30px;
    font-weight: 650;
    line-height: 1;
    letter-spacing: -0.02em;
    color: var(--xc-text-1);
  }

  .pulse__pct span {
    font-size: 15px;
    font-weight: 500;
    margin-left: 1px;
    color: var(--xc-text-3);
  }

  .pulse__cap {
    font-size: 12px;
    color: var(--xc-text-3);
  }

  .pulse__detail {
    flex: 1;
    min-width: 0;
  }

  .pulse__title {
    margin: 0 0 12px;
    font-size: 15px;
    font-weight: 600;
    color: var(--xc-text-1);
  }

  .pulse__rows {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .pulse__rows li {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 5px 0;
    font-size: 13px;
  }

  .pulse__k {
    flex: 1;
    color: var(--xc-text-2);
  }

  .pulse__v {
    font-weight: 600;
    color: var(--xc-text-1);
    font-variant-numeric: tabular-nums;
  }

  @media (max-width: 720px) {
    .pulse { flex-direction: column; align-items: flex-start; gap: 18px; }
  }

  /* ---------- XC: 以下为原有样式 ---------- */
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
