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
          max-height="750"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="46" />
          <el-table-column v-if="isVisible('id')" prop="id" label="ID" width="80" />
          <el-table-column v-if="isVisible('peer_id')" :label="T('Peer')" width="130">
            <template #default="{ row }">
              <span class="xc-mono">{{ row.peer_id || '' }}</span>
            </template>
          </el-table-column>
          <el-table-column v-if="isVisible('from_peer')" :label="T('FromPeer')" width="130">
            <template #default="{ row }">
              <span class="xc-mono">{{ row.from_peer || '' }}</span>
            </template>
          </el-table-column>
          <el-table-column v-if="isVisible('from_name')" prop="from_name" :label="T('FromName')" min-width="110" show-overflow-tooltip />
          <el-table-column v-if="isVisible('ip')" prop="ip" :label="T('Ip')" width="130">
            <template #default="{ row }">
              <span class="xc-mono">{{ row.ip || '' }}</span>
            </template>
          </el-table-column>
          <el-table-column v-if="isVisible('type')" :label="T('Type')" width="210">
            <template #default="{ row }">
              <span class="xc-pill" :class="row.type === 1 ? 'xc-pill--warning' : 'xc-pill--neutral'">
                <template v-if="row.type === 1">{{ T('ToRemote') }}<el-icon :size="12" style="margin: 0 3px"><Right /></el-icon>{{ row.peer_id }}</template>
                <template v-else>{{ T('ToLocal') }}<el-icon :size="12" style="margin: 0 3px"><Right /></el-icon>{{ row.from_peer }}</template>
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="isVisible('num')" prop="num" :label="T('Num')" width="80" />
          <el-table-column :label="T('FileInfo')" min-width="260">
            <template #default="{ row }">
              <template v-if="!row.is_file">
                <el-table size="small" :data="row.info?.files?.filter((v,k) => k<showDirFileNum)" fit>
                  <el-table-column prop="0" :label="T('FileName')" align="center" width="150" show-overflow-tooltip></el-table-column>
                  <el-table-column prop="1" :label="T('Size')" align="center">
                    <template #default="{row:_row}">
                      {{ sizeFormat(_row[1]) }}
                    </template>
                  </el-table-column>
                </el-table>
                <el-button size="small" v-if="row.info.files.length>showDirFileNum" style="width: 100%;margin-top: 5px" type="primary" @click="showAllFile(row.info.files)">
                  {{ T('More') }}({{ row.info.files.length - showDirFileNum }})
                </el-button>
              </template>
              <div v-else>
                {{ sizeFormat(row.info.files[0][1]) }}
              </div>
            </template>
          </el-table-column>
          <el-table-column v-if="isVisible('path')" prop="path" :label="T('Path')" min-width="120" show-overflow-tooltip />
          <el-table-column v-if="isVisible('uuid')" prop="uuid" label="uuid" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">
              <span class="xc-mono">{{ row.uuid || '' }}</span>
            </template>
          </el-table-column>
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

    <el-dialog v-model="allFilesVisible" :title="T('File')">
      <el-table :data="showFiles" max-height="800px">
        <el-table-column type="index" :label="T('IndexNum')" width="120" align="center"></el-table-column>
        <el-table-column prop="0" :label="T('FileName')" align="center"></el-table-column>
        <el-table-column prop="1" :label="T('Size')" align="center">
          <template #default="{row:_row}">
            {{ sizeFormat(_row[1]) }}
          </template>
        </el-table-column>
      </el-table>
      <el-button @click="allFilesVisible=false" style="margin-top: 20px;width: 100%" type="primary">{{ T('Close') }}</el-button>
    </el-dialog>
  </div>
</template>

<script setup>
  import PageHeader from '@/components/PageHeader.vue'
  import XcSearchBar from '@/components/XcSearchBar.vue'
  import XcColumns from '@/components/XcColumns.vue'
  import { useColumnSetting } from '@/composables/useColumnSetting'
  import { onActivated, onMounted, ref, watch } from 'vue'
  import { useFileRepositories } from '@/views/audit/reponsitories'
  import { T } from '@/utils/i18n'
  import { sizeFormat } from '@/utils/file'
  import { Refresh, Right } from '@element-plus/icons'

  const showDirFileNum = 3
  const {
    listRes,
    listQuery,
    getList,
    handlerQuery,
    del,
    batchdel,
    toExport,
  } = useFileRepositories()

  onMounted(getList)
  onActivated(getList)

  watch(() => listQuery.page, getList)

  watch(() => listQuery.page_size, handlerQuery)

  const allFilesVisible = ref(false)
  const showFiles = ref([])
  const showAllFile = (files) => {
    showFiles.value = files
    allFilesVisible.value = true
  }

  // 搜索栏（后端支持 设备/对端 过滤）
  const searchItems = [
    { key: 'peer_id', label: 'Peer', type: 'input', placeholder: 'Peer' },
    { key: 'from_peer', label: 'FromPeer', type: 'input', placeholder: 'FromPeer' },
  ]
  const onReset = () => {
    handlerQuery()
  }

  // 列设置（FileInfo 为固定主列，不进设置）
  const { columns, isVisible } = useColumnSetting('audit-file', [
    { key: 'id', label: 'ID' },
    { key: 'peer_id', label: 'Peer' },
    { key: 'from_peer', label: 'FromPeer' },
    { key: 'from_name', label: 'FromName' },
    { key: 'ip', label: 'Ip' },
    { key: 'type', label: 'Type' },
    { key: 'num', label: 'Num' },
    { key: 'path', label: 'Path' },
    { key: 'uuid', label: 'uuid' },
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
