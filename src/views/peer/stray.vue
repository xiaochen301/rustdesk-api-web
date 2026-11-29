<template>
  <div>
    <PageHeader />

    <div class="xc-panel xc-list">
      <div class="xc-toolbar">
        <div class="xc-toolbar__left"></div>
        <div class="xc-toolbar__right">
          <el-tooltip :content="T('Refresh')" placement="top">
            <el-button circle text @click="getList">
              <el-icon :size="16"><Refresh /></el-icon>
            </el-button>
          </el-tooltip>
        </div>
      </div>
      <div class="xc-list__body">
        <el-table class="xc-table" :data="listRes.list" v-loading="listRes.loading">
          <el-table-column prop="id" :label="T('PeerId')" width="150" />
          <el-table-column prop="hostname" :label="T('Hostname')" min-width="180" show-overflow-tooltip />
          <el-table-column prop="os" :label="T('Os')" width="160" show-overflow-tooltip />
          <el-table-column prop="version" :label="T('Version')" width="100" />
          <el-table-column :label="T('LastOnlineTime')" width="140">
            <template #default="{ row }">
              <span v-if="row.last_online_time" class="xc-cell-sub">{{ timeAgo(row.last_online_time * 1000) }}</span>
              <span v-else>—</span>
            </template>
          </el-table-column>
          <el-table-column :label="T('Actions')" width="110" fixed="right" align="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="toAdopt(row)">{{ T('Adopt') }}</el-button>
            </template>
          </el-table-column>
          <template #empty>
            <el-empty :description="T('StrayEmptyHint')" :image-size="64">
              <template #image>
                <el-icon :size="64" style="color: var(--xc-text-3); opacity: 0.5"><Monitor /></el-icon>
              </template>
              <el-button type="primary" @click="getList">{{ T('Refresh') }}</el-button>
            </el-empty>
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

    <el-dialog v-model="adoptVisible" :title="T('Adopt')" width="520">
      <el-form label-width="100px">
        <el-form-item :label="T('PeerId')">
          <span>{{ adoptRow.id }}</span>
        </el-form-item>
        <el-form-item :label="T('Hostname')">
          <span>{{ adoptRow.hostname }}</span>
        </el-form-item>
        <el-form-item :label="T('AdoptTo')" required>
          <el-select v-model="adoptUserId" filterable style="width: 100%" :placeholder="T('SelectManagedUser')">
            <el-option v-for="u in managedUsers" :key="u.id"
                       :label="u.username + (u.nickname ? '（' + u.nickname + '）' : '')"
                       :value="u.id"/>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="adoptVisible = false">{{ T('Cancel') }}</el-button>
        <el-button type="primary" @click="submitAdopt">{{ T('Submit') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
  import PageHeader from '@/components/PageHeader.vue'
  import { Monitor, Refresh } from '@element-plus/icons'
  import { onMounted, reactive, ref, watch } from 'vue'
  import { strayList, adopt } from '@/api/peer'
  import { list as userList } from '@/api/user'
  import { ElMessage } from 'element-plus'
  import { T } from '@/utils/i18n'
  import { timeAgo } from '@/utils/time'

  const listRes = reactive({
    list: [], total: 0, loading: false,
  })
  const listQuery = reactive({
    page: 1,
    page_size: 10,
  })

  const getList = async () => {
    listRes.loading = true
    const res = await strayList(listQuery).catch(_ => false)
    listRes.loading = false
    if (res) {
      listRes.list = res.data.list || []
      listRes.total = res.data.total
    }
  }
  const handlerQuery = () => {
    if (listQuery.page === 1) {
      getList()
    } else {
      listQuery.page = 1
    }
  }
  watch(() => listQuery.page, getList)
  watch(() => listQuery.page_size, handlerQuery)

  // 托管用户列表（收编目标，仅 type=2 可选）
  const managedUsers = ref([])
  const loadManagedUsers = async () => {
    const res = await userList({ page: 1, page_size: 500 }).catch(_ => false)
    if (res) {
      managedUsers.value = (res.data.list || []).filter(u => u.type === 2)
    }
  }

  const adoptVisible = ref(false)
  const adoptRow = ref({})
  const adoptUserId = ref(null)
  const toAdopt = async (row) => {
    adoptRow.value = row
    adoptUserId.value = null
    adoptVisible.value = true
    if (!managedUsers.value.length) {
      await loadManagedUsers()
    }
  }
  const submitAdopt = async () => {
    if (!adoptUserId.value) {
      ElMessage.warning(T('SelectManagedUser'))
      return false
    }
    const res = await adopt({ row_id: adoptRow.value.row_id, user_id: adoptUserId.value }).catch(_ => false)
    if (res) {
      ElMessage.success(T('OperationSuccess'))
      adoptVisible.value = false
      getList()
    }
  }

  onMounted(() => {
    getList()
    loadManagedUsers()
  })
</script>

<style scoped lang="scss">
</style>
