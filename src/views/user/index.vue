<template>
  <div>
    <PageHeader>
      <template #actions>
        <el-button type="primary" @click="toAdd">{{ T('Add') }}</el-button>
      </template>
    </PageHeader>

    <div class="xc-panel xc-search">
      <XcSearchBar :items="searchItems" :model="listQuery" @search="handlerQuery" @reset="onReset" />
    </div>

    <div class="xc-panel xc-list">
      <div class="xc-toolbar">
        <div class="xc-toolbar__left">
          <template v-if="selection.length">
            <span class="xc-toolbar__count">{{ T('SelectedItems', { param: String(selection.length) }) }}</span>
            <el-button size="small" plain type="warning" @click="batchDisable">{{ T('BatchDisable') }}</el-button>
          </template>
          <el-button @click="toExport">{{ T('Export') }}</el-button>
        </div>
        <div class="xc-toolbar__right">
          <el-tooltip :content="T('Refresh')" placement="top">
            <el-button circle text @click="getList()">
              <el-icon :size="16"><Refresh /></el-icon>
            </el-button>
          </el-tooltip>
          <XcColumns :columns="columns" />
        </div>
      </div>
      <div class="xc-list__body">
        <el-table
          class="xc-table xc-table--rich"
          :data="listRes.list"
          v-loading="listRes.loading"
          row-key="id"
          @selection-change="onSelectionChange"
        >
          <el-table-column type="selection" width="46" />
          <el-table-column v-if="isVisible('id')" prop="id" label="ID" width="70" />
          <el-table-column v-if="isVisible('username')" :label="T('Username')" min-width="220">
            <template #default="{ row }">
              <div class="xc-cell-main">{{ row.nickname || row.username }}</div>
              <div class="xc-cell-sub">{{ row.email || row.username }}</div>
            </template>
          </el-table-column>
          <el-table-column v-if="isVisible('type')" :label="T('UserType')" width="110">
            <template #default="{ row }">
              <span class="xc-pill" :class="row.type === 2 ? 'xc-pill--warning' : 'xc-pill--neutral'">
                {{ row.type === 2 ? T('UserTypeManaged') : T('UserTypeNormal') }}
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="isVisible('status')" :label="T('Status')" width="100">
            <template #default="{ row }">
              <span class="xc-pill" :class="row.status === ENABLE_STATUS ? 'xc-pill--success' : 'xc-pill--danger'">
                {{ row.status === ENABLE_STATUS ? T('Enabled') : T('Disabled') }}
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="isVisible('remark')" :label="T('Remark')" min-width="120">
            <template #default="{ row }">
              <span>{{ row.remark || '—' }}</span>
            </template>
          </el-table-column>
          <el-table-column v-if="isVisible('created_at')" prop="created_at" :label="T('CreatedAt')" width="170" />
          <el-table-column :label="T('Actions')" width="140" fixed="right" align="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="toEdit(row)">{{ T('Edit') }}</el-button>
              <el-dropdown>
                <el-button link type="primary" style="margin-left: 10px">{{ T('More') }}</el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="toggleStatus(row)">
                      {{ row.status === ENABLE_STATUS ? T('Disable') : T('Enable') }}
                    </el-dropdown-item>
                    <el-dropdown-item @click="toTag(row)">{{ T('UserTags') }}</el-dropdown-item>
                    <el-dropdown-item @click="toAddressBook(row)">{{ T('UserAddressBook') }}</el-dropdown-item>
                    <el-dropdown-item @click="changePass(row)">{{ T('ResetPassword') }}</el-dropdown-item>
                    <el-dropdown-item divided @click="remove(row)">{{ T('Delete') }}</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-table-column>
          <template #empty>
            <el-empty :image-size="72" :description="listQuery.username ? T('NoMatchingData') : T('NoData')" />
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
  import { useRepositories, useDel, useToEditOrAdd, useChangePwd } from '@/views/user/composables'
  import { T } from '@/utils/i18n'
  import { DISABLE_STATUS, ENABLE_STATUS } from '@/utils/common_options'
  import { update } from '@/api/user'
  import { ElMessageBox, ElMessage } from 'element-plus'
  import { Refresh } from '@element-plus/icons'
  import { onMounted, ref, watch } from 'vue'

  // 列表
  const {
    listRes,
    listQuery,
    handlerQuery,
    getList,
    getGroups,
    toExport,
  } = useRepositories()

  onMounted(getGroups)
  onMounted(getList)

  watch(() => listQuery.page, getList)
  watch(() => listQuery.page_size, handlerQuery)

  const { toEdit, toAdd, toAddressBook, toTag } = useToEditOrAdd()
  const { changePass } = useChangePwd()
  const { del } = useDel()

  // 搜索栏（后端用户列表仅支持用户名过滤）
  const searchItems = [
    { key: 'username', label: 'Username', type: 'input', placeholder: 'Username' },
  ]
  const onReset = () => {
    handlerQuery()
  }

  // 列设置（本地记忆）
  const { columns, isVisible } = useColumnSetting('user', [
    { key: 'id', label: 'ID' },
    { key: 'username', label: 'Username' },
    { key: 'type', label: 'UserType' },
    { key: 'status', label: 'Status' },
    { key: 'remark', label: 'Remark' },
    { key: 'created_at', label: 'CreatedAt' },
  ])

  // 行选中与批量禁用
  const selection = ref([])
  const onSelectionChange = (val) => {
    selection.value = val
  }

  const batchDisable = async () => {
    const targets = selection.value.filter(r => r.status === ENABLE_STATUS)
    if (!targets.length) {
      ElMessage.warning(T('PleaseSelectData'))
      return
    }
    const cf = await ElMessageBox.confirm(T('Confirm?', { param: T('BatchDisable') }), {
      confirmButtonText: T('Confirm'),
      cancelButtonText: T('Cancel'),
      type: 'warning',
    }).catch(_ => false)
    if (!cf) {
      return
    }
    const results = await Promise.allSettled(targets.map(r => update({ ...r, status: DISABLE_STATUS })))
    const failed = results.filter(r => r.status === 'rejected' || !r.value).length
    if (failed) {
      ElMessage.error(`${T('OperationFail')} (${targets.length - failed}/${targets.length})`)
    } else {
      ElMessage.success(T('OperationSuccess'))
    }
    getList()
  }

  // 行内 启用/禁用（二次确认）
  const toggleStatus = async (row) => {
    const next = row.status === ENABLE_STATUS ? DISABLE_STATUS : ENABLE_STATUS
    const cf = await ElMessageBox.confirm(
      T('Confirm?', { param: next === ENABLE_STATUS ? T('Enable') : T('Disable') }),
      {
        confirmButtonText: T('Confirm'),
        cancelButtonText: T('Cancel'),
        type: 'warning',
      }
    ).catch(_ => false)
    if (!cf) {
      return
    }
    const res = await update({ ...row, status: next }).catch(_ => false)
    if (res) {
      ElMessage.success(T('OperationSuccess'))
      getList()
    }
  }

  // 删除
  const remove = async (row) => {
    const res = await del(row.id)
    if (res) {
      getList(listQuery)
    }
  }
</script>

<style scoped>
</style>
