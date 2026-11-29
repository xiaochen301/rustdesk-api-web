<template>
  <div>
    <PageHeader>
      <template #actions>
        <el-button type="primary" @click="toAdd">{{ T('Add') }}</el-button>
      </template>
    </PageHeader>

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
          <el-table-column prop="id" label="ID" width="70" />
          <el-table-column prop="name" :label="T('Name')" min-width="160" show-overflow-tooltip />
          <el-table-column :label="T('GroupMode')" width="120">
            <template #default="{ row }">
              <span class="xc-pill" :class="row.type === 2 ? 'xc-pill--success' : 'xc-pill--info'">
                {{ row.type === 2 ? T('GroupModeEqual') : T('GroupModeCentralized') }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="created_at" :label="T('CreatedAt')" width="170" />
          <el-table-column :label="T('Actions')" width="210" fixed="right" align="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="toEdit(row)">{{ T('Edit') }}</el-button>
              <el-button link type="primary" @click="openMembers(row)">{{ T('Members') }}</el-button>
              <el-dropdown>
                <el-button link type="primary" style="margin-left: 10px">{{ T('More') }}</el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="del(row)">{{ T('Delete') }}</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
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

    <el-dialog v-model="formVisible" :title="!formData.id?T('Create'):T('Update')" width="800">
      <el-form class="dialog-form" ref="form" :model="formData" label-width="120px">
        <el-form-item :label="T('Name')" prop="name" required>
          <el-input v-model="formData.name"></el-input>
        </el-form-item>
        <el-form-item :label="T('GroupMode')" prop="type" required>
          <el-radio-group v-model="formData.type">
            <el-radio v-for="item in groupTypes" :key="item.value" :label="item.value" style="display: block">
              {{ item.label }}
              <span style="font-size: 12px;color: var(--xc-text-3)">{{ item.note }}</span>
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
      <div class="member-picker">
        <div class="member-picker__head">
          <span class="member-picker__title">{{ T('SelectMembers') }}</span>
          <span class="member-picker__hint">{{ T('MemberRoleHint') }}</span>
        </div>
        <div class="member-picker__list">
          <div v-for="u in addCandidateUsers" :key="u.id" class="member-picker__row">
            <el-checkbox v-model="memberToAdd" :value="u.id"/>
            <span class="member-picker__name">
              {{ u.username }}<span v-if="u.nickname && u.nickname !== u.username" class="member-picker__nick">（{{ u.nickname }}）</span>
            </span>
            <el-select v-model="addRoleMap[u.id]" size="small" class="member-picker__role"
                       :disabled="!memberToAdd.includes(u.id)">
              <el-option :label="T('GroupRoleAdmin')" value="admin"/>
              <el-option :label="T('GroupRoleMember')" value="member"/>
            </el-select>
          </div>
          <el-empty v-if="!addCandidateUsers.length" :description="T('NoMemberCandidates')" :image-size="56"/>
        </div>
        <div class="member-picker__foot">
          <span class="member-picker__count">{{ T('SelectedCount', { param: String(memberToAdd.length) }) }}</span>
          <el-button type="primary" @click="doAddMembers" :disabled="!memberToAdd.length">
            {{ T('AddMember') }}
          </el-button>
        </div>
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
                    size="small">{{ T('GroupRoleAdmin') }}</el-tag>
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
  import PageHeader from '@/components/PageHeader.vue'
  import { Refresh } from '@element-plus/icons'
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
    { label: T('GroupModeCentralized'), value: 1, note: T('GroupModeCentralizedNote') },
    { label: T('GroupModeEqual'), value: 2, note: T('GroupModeEqualNote') },
  ]
  const formVisible = ref(false)
  const formData = reactive({
    id: 0,
    name: '',
    type: 1,
    admin_ids: [],
  })

  const toEdit = async (row) => {
    formVisible.value = true
    formData.id = row.id
    formData.name = row.name
    formData.type = row.type
    formData.admin_ids = []
    const res = await detail(row.id).catch(_ => false)
    if (res) {
      formData.admin_ids = res.data.admin_ids || []
    }
  }
  const toAdd = () => {
    formVisible.value = true
    formData.id = 0
    formData.name = ''
    formData.type = 1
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
  // XC: 每个候选成员的群内角色（admin=群内管理员，member=普通成员）
  const addRoleMap = reactive({})
  const roleOf = (id) => addRoleMap[id] || 'member'
  const memberRes = reactive({
    list: [], total: 0, loading: false, adminIds: [],
  })
  const openMembers = async (row) => {
    memberGroup.value = row
    memberVisible.value = true
    memberToAdd.value = []
    Object.keys(addRoleMap).forEach(k => delete addRoleMap[k])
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
    const adminIds = memberToAdd.value.filter(id => roleOf(id) === 'admin')
    const res = await addMembers({
      group_id: memberGroup.value.id,
      user_ids: memberToAdd.value,
      admin_ids: adminIds,
    }).catch(_ => false)
    if (res) {
      ElMessage.success(T('OperationSuccess'))
      memberToAdd.value = []
      Object.keys(addRoleMap).forEach(k => delete addRoleMap[k])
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
