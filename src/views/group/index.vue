<template>
  <div>
    <el-card class="list-query" shadow="hover">
      <el-form inline label-width="80px">
        <!--        <el-form-item label="名称">
                  <el-input v-model="listQuery.name"></el-input>
                </el-form-item>-->
        <el-form-item>
          <el-button type="primary" @click="handlerQuery">{{ T('Filter') }}</el-button>
          <el-button @click="toAdd">{{ T('Add') }}</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    <el-card class="list-body" shadow="hover">
      <el-table :data="listRes.list" v-loading="listRes.loading">
        <el-table-column prop="id" label="ID" align="center"></el-table-column>
        <el-table-column prop="name" :label="T('Name')" align="center"/>
        <el-table-column prop="type" :label="T('Type')" align="center">
          <template #default="{row}">
            <span v-if="row.type === 1">{{ T('CommonGroup') }}</span>
            <span v-else>{{ T('SharedGroup') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="T('GroupMode')" align="center">
          <template #default="{row}">
            <el-tag v-if="row.mode === 2" type="warning" effect="plain">{{ T('GroupModeEqual') }}</el-tag>
            <el-tag v-else type="info" effect="plain">{{ T('GroupModeCentralized') }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" :label="T('CreatedAt')" align="center"/>
        <el-table-column prop="updated_at" :label="T('UpdatedAt')" align="center"/>
        <el-table-column :label="T('Actions')" align="center" width="200" fixed="right">
          <template #default="{row}">
            <el-button link type="primary" @click="toEdit(row)">{{ T('Edit') }}</el-button>
            <el-button link type="primary" @click="openMembers(row)">{{ T('Members') }}</el-button>
            <el-button link type="danger" @click="del(row)" style="margin-left: 10px">{{ T('Delete') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    <el-card class="list-page" shadow="hover">
      <el-pagination background
                     layout="prev, pager, next, sizes, jumper"
                     :page-sizes="[10,20,50,100]"
                     v-model:page-size="listQuery.page_size"
                     v-model:current-page="listQuery.page"
                     :total="listRes.total">
      </el-pagination>
    </el-card>
    <el-dialog v-model="formVisible" :title="!formData.id?T('Create'):T('Update')" width="800">
      <el-form class="dialog-form" ref="form" :model="formData" label-width="120px">
        <el-form-item :label="T('Name')" prop="name" required>
          <el-input v-model="formData.name"></el-input>
        </el-form-item>
        <el-form-item :label="T('Type')" prop="type" required>
          <el-radio-group v-model="formData.type">
            <el-radio v-for="item in groupTypes" :key="item.value" :label="item.value" style="display: block">
              {{ item.label }}
              <span style="font-size: 12px;color: var(--xc-text-3)">{{ item.note }}</span>
            </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="T('GroupMode')" prop="mode" required>
          <el-radio-group v-model="formData.mode">
            <el-radio :value="1" style="display: block">
              {{ T('GroupModeCentralized') }}
              <span style="font-size: 12px;color: var(--xc-text-3)">{{ T('GroupModeCentralizedNote') }}</span>
            </el-radio>
            <el-radio :value="2" style="display: block">
              {{ T('GroupModeEqual') }}
              <span style="font-size: 12px;color: var(--xc-text-3)">{{ T('GroupModeEqualNote') }}</span>
            </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="T('GroupAdmins')">
          <el-select v-model="formData.admin_ids" multiple filterable clearable style="width: 100%"
                     :placeholder="T('PleaseSelect')">
            <el-option v-for="u in users" :key="u.id"
                       :label="u.username + (u.nickname ? '（' + u.nickname + '）' : '')"
                       :value="u.id"/>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button @click="formVisible = false">{{ T('Cancel') }}</el-button>
          <el-button @click="submit" type="primary">{{ T('Submit') }}</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
    <el-dialog v-model="memberVisible" :title="T('GroupMembers') + (memberGroup ? ' - ' + memberGroup.name : '')" width="760">
      <div style="margin-bottom: 12px; display: flex; gap: 8px">
        <el-select v-model="memberToAdd" multiple filterable clearable style="flex: 1"
                   :placeholder="T('SelectMembers')">
          <el-option v-for="u in addCandidateUsers" :key="u.id"
                     :label="u.username + (u.nickname ? '（' + u.nickname + '）' : '')"
                     :value="u.id"/>
        </el-select>
        <el-button type="primary" @click="doAddMembers" :disabled="!memberToAdd.length">
          {{ T('AddMember') }}
        </el-button>
      </div>
      <el-table :data="memberRes.list" v-loading="memberRes.loading" max-height="400">
        <el-table-column prop="id" label="ID" width="70" align="center"/>
        <el-table-column prop="username" :label="T('Username')" align="center"/>
        <el-table-column prop="nickname" :label="T('Nickname')" align="center"/>
        <el-table-column :label="T('Type')" align="center">
          <template #default="{row}">
            <el-tag v-if="row.type === 2" type="warning" effect="plain" size="small">{{ T('UserTypeManaged') }}</el-tag>
            <el-tag v-else type="info" effect="plain" size="small">{{ T('UserTypeNormal') }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="T('GroupAdmins')" align="center">
          <template #default="{row}">
            <el-tag v-if="memberRes.adminIds.includes(row.id)" type="primary" effect="plain"
                    size="small">{{ T('GroupAdmins') }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="T('Actions')" align="center" width="100">
          <template #default="{row}">
            <el-button link type="danger" @click="doRemoveMember(row)">{{ T('Remove') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="memberVisible = false">{{ T('Close') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
  import { onMounted, reactive, watch, ref, onActivated, computed } from 'vue'
  import { list, create, update, detail, remove, members, addMembers, removeMembers } from '@/api/group'
  import { list as userList } from '@/api/user'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { T } from '@/utils/i18n'

  const listRes = reactive({
    list: [], total: 0, loading: false,
  })
  const listQuery = reactive({
    page: 1,
    page_size: 10,
  })

  const getList = async () => {
    listRes.loading = true
    const res = await list(listQuery).catch(_ => false)
    listRes.loading = false
    if (res) {
      listRes.list = res.data.list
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

  const del = async (row) => {
    const cf = await ElMessageBox.confirm(T('Confirm?', { param: T('Delete') }), {
      confirmButtonText: T('Confirm'),
      cancelButtonText: T('Cancel'),
      type: 'warning',
    }).catch(_ => false)
    if (!cf) {
      return false
    }

    const res = await remove({ id: row.id }).catch(_ => false)
    if (res) {
      ElMessage.success(T('OperationSuccess'))
      getList()
    }
  }
  const users = ref([])
  const loadUsers = async () => {
    const res = await userList({ page: 1, page_size: 500 }).catch(_ => false)
    if (res) {
      users.value = res.data.list || []
    }
  }
  onMounted(() => {
    getList()
    loadUsers()
  })
  onActivated(getList)

  watch(() => listQuery.page, getList)

  watch(() => listQuery.page_size, handlerQuery)

  const groupTypes = [
    { label: T('CommonGroup'), value: 1, note: T('CommonGroupNote') },
    { label: T('SharedGroup'), value: 2, note: T('SharedGroupNote') },
  ]
  const formVisible = ref(false)
  const formData = reactive({
    id: 0,
    name: '',
    type: 1,
    mode: 1,
    admin_ids: [],
  })

  const toEdit = async (row) => {
    formVisible.value = true
    formData.id = row.id
    formData.name = row.name
    formData.type = row.type
    formData.mode = row.mode || 1
    formData.admin_ids = []
    const res = await detail(row.id).catch(_ => false)
    if (res) {
      formData.mode = res.data.mode || 1
      formData.admin_ids = res.data.admin_ids || []
    }
  }
  const toAdd = () => {
    formVisible.value = true
    formData.id = 0
    formData.name = ''
    formData.type = 1
    formData.mode = 1
    formData.admin_ids = []
  }
  const submit = async () => {
    const api = formData.id ? update : create
    const res = await api(formData).catch(_ => false)
    if (res) {
      ElMessage.success(T('OperationSuccess'))
      formVisible.value = false
      getList()
    }
  }

  // XC: 群组成员管理
  const memberVisible = ref(false)
  const memberGroup = ref(null)
  const memberToAdd = ref([])
  const memberRes = reactive({
    list: [], total: 0, loading: false, adminIds: [],
  })
  const openMembers = async (row) => {
    memberGroup.value = row
    memberVisible.value = true
    memberToAdd.value = []
    await loadMembers()
  }
  const loadMembers = async () => {
    memberRes.loading = true
    const res = await members({
      group_id: memberGroup.value.id, page: 1, page_size: 200,
    }).catch(_ => false)
    memberRes.loading = false
    if (res) {
      memberRes.list = res.data.list || []
      memberRes.total = res.data.total
      memberRes.adminIds = res.data.admin_ids || []
    }
  }
  const addCandidateUsers = computed(() => {
    const memberIds = new Set(memberRes.list.map(u => u.id))
    return users.value.filter(u => !memberIds.has(u.id))
  })
  const doAddMembers = async () => {
    if (!memberToAdd.value.length) {
      return
    }
    const res = await addMembers({
      group_id: memberGroup.value.id, user_ids: memberToAdd.value,
    }).catch(_ => false)
    if (res) {
      ElMessage.success(T('OperationSuccess'))
      memberToAdd.value = []
      await loadMembers()
    }
  }
  const doRemoveMember = async (row) => {
    const cf = await ElMessageBox.confirm(T('ConfirmRemoveMember', { param: row.username }), {
      confirmButtonText: T('Confirm'),
      cancelButtonText: T('Cancel'),
      type: 'warning',
    }).catch(_ => false)
    if (!cf) {
      return false
    }
    const res = await removeMembers({
      group_id: memberGroup.value.id, user_ids: [row.id],
    }).catch(_ => false)
    if (res) {
      ElMessage.success(T('OperationSuccess'))
      await loadMembers()
    }
  }

</script>

<style scoped lang="scss">

</style>
