<template>
  <div>
    <PageHeader />

    <div class="xc-panel xc-search">
      <XcSearchBar :items="searchItems" :model="listQuery" @search="handlerQuery" @reset="onReset" />
    </div>

    <div class="xc-panel xc-list">
      <div class="xc-toolbar">
        <div class="xc-toolbar__left">
          <template v-if="multipleSelection.length">
            <span class="xc-toolbar__count">{{ T('SelectedItems', { param: String(multipleSelection.length) }) }}</span>
            <el-button size="small" plain type="danger" @click="toBatchDelete">{{ T('BatchDelete') }}</el-button>
          </template>
          <el-button @click="toExport">{{ T('Export') }}</el-button>
        </div>
        <div class="xc-toolbar__right">
          <el-tooltip :content="T('Refresh')" placement="top">
            <el-button circle text @click="getList">
              <el-icon :size="16"><Refresh /></el-icon>
            </el-button>
          </el-tooltip>
          <XcColumns :columns="columns" />
        </div>
      </div>
      <div class="xc-list__body">
        <el-table
          class="xc-table"
          :data="listRes.list"
          v-loading="listRes.loading"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="46" />
          <el-table-column v-if="isVisible('id')" prop="id" label="ID" width="80" />
          <el-table-column v-if="isVisible('owner')" :label="T('Owner')" width="120">
            <template #default="{ row }">
              <span v-if="row.user_id" class="xc-pill xc-pill--neutral">
                {{ allUsers?.find(u => u.id === row.user_id)?.username }}
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="isVisible('client')" prop="client" label="client" width="110" />
          <el-table-column v-if="isVisible('peer')" :label="T('Peer')" min-width="130">
            <template #default="{ row }">
              <span class="xc-mono">{{ row.device_id ? row.device_id : (row.peer?.id || '') }}</span>
            </template>
          </el-table-column>
          <el-table-column v-if="isVisible('uuid')" prop="uuid" label="uuid" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">
              <span class="xc-mono">{{ row.uuid || '' }}</span>
            </template>
          </el-table-column>
          <el-table-column v-if="isVisible('ip')" prop="ip" label="ip" width="140">
            <template #default="{ row }">
              <span class="xc-mono">{{ row.ip || '' }}</span>
            </template>
          </el-table-column>
          <el-table-column v-if="isVisible('type')" prop="type" label="type" width="90" />
          <el-table-column v-if="isVisible('platform')" prop="platform" label="Platform/UA" width="120" show-overflow-tooltip />
          <el-table-column v-if="isVisible('created_at')" prop="created_at" :label="T('CreatedAt')" width="170" />
          <el-table-column :label="T('Actions')" width="90" fixed="right" align="right">
            <template #default="{ row }">
              <el-button link type="danger" @click="del(row)">{{ T('Delete') }}</el-button>
            </template>
          </el-table-column>
          <template #empty>
            <el-empty :image-size="72" :description="T('NoData')" />
          </template>
        </el-table>
      </div>
      <div v-if="listRes.total" class="xc-pagination">
        <el-pagination
          layout="prev, pager, next, sizes, jumper"
          :page-sizes="[10,20,50,100]"
          v-model:page-size="listQuery.page_size"
          v-model:current-page="listQuery.page"
          :total="listRes.total"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
  import PageHeader from '@/components/PageHeader.vue'
  import XcSearchBar from '@/components/XcSearchBar.vue'
  import XcColumns from '@/components/XcColumns.vue'
  import { useColumnSetting } from '@/composables/useColumnSetting'
  import { computed, onActivated, onMounted, ref, watch } from 'vue'
  import { loadAllUsers } from '@/global'
  import { useRepositories } from '@/views/login/log.js'
  import { T } from '@/utils/i18n'
  import { Refresh } from '@element-plus/icons'

  const { allUsers, getAllUsers } = loadAllUsers()
  getAllUsers()

  const {
    listRes,
    listQuery,
    getList,
    handlerQuery,
    del,
    batchdel,
    toExport,
  } = useRepositories('admin')

  onMounted(getList)
  onActivated(getList)

  watch(() => listQuery.page, getList)

  watch(() => listQuery.page_size, handlerQuery)

  // 搜索栏（后端支持按用户过滤）
  const searchItems = computed(() => [
    {
      key: 'user_id',
      label: 'User',
      type: 'select',
      width: 180,
      options: (allUsers.value || []).map(u => ({ label: u.username, value: u.id })),
    },
  ])
  const onReset = () => {
    handlerQuery()
  }

  // 列设置
  const { columns, isVisible } = useColumnSetting('audit-login', [
    { key: 'id', label: 'ID' },
    { key: 'owner', label: 'Owner' },
    { key: 'client', label: 'client' },
    { key: 'peer', label: 'Peer' },
    { key: 'uuid', label: 'uuid' },
    { key: 'ip', label: 'ip' },
    { key: 'type', label: 'type' },
    { key: 'platform', label: 'Platform/UA' },
    { key: 'created_at', label: 'CreatedAt' },
  ])

  const multipleSelection = ref([])
  const handleSelectionChange = (val) => {
    multipleSelection.value = val
  }
  const toBatchDelete = () => {
    if (multipleSelection.value.length === 0) {
      return
    }
    batchdel(multipleSelection.value)
  }
</script>
