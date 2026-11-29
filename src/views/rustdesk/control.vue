<template>
  <div>
    <PageHeader />

    <!-- 服务状态卡 -->
    <div class="xc-panel ctl-status">
      <div class="ctl-status__item">
        <span class="ctl-status__label">ID Server</span>
        <span class="xc-pill" :class="canSendIdServerCmd ? 'xc-pill--success' : 'xc-pill--danger'">
          {{ canSendIdServerCmd ? T('Available') : T('NotAvailable') }}
        </span>
        <el-button link type="primary" @click="refreshCanSendIdServerCmd">{{ T('Refresh') }}</el-button>
      </div>
      <div class="ctl-status__item">
        <span class="ctl-status__label">RELAY Server</span>
        <span class="xc-pill" :class="canSendRelayServerCmd ? 'xc-pill--success' : 'xc-pill--danger'">
          {{ canSendRelayServerCmd ? T('Available') : T('NotAvailable') }}
        </span>
        <el-button link type="primary" @click="refreshCanSendRelayServerCmd">{{ T('Refresh') }}</el-button>
      </div>
      <p class="ctl-status__tips" v-html="T('ServerCmdTips', {wiki: '<a target=\'_blank\' href=\'https://github.com/lejianwen/rustdesk-api/wiki/Rustdesk-Command\'>WIKI</a>'})"></p>
    </div>

    <!-- 视图模式（简单 / 高级）——功能切换 -->
    <div class="ctl-mode">
      <el-radio-group v-model="activeName">
        <el-radio-button value="Simple">{{ T('Simple') }}</el-radio-button>
        <el-radio-button value="Advanced">{{ T('Advanced') }}</el-radio-button>
      </el-radio-group>
    </div>

    <!-- 简单视图：设置卡栅格 -->
    <div v-show="activeName === 'Simple'" class="ctl-grid">
      <RelayServers ref="rs" :can-send="canSendIdServerCmd"/>
      <alwaysUseRelay :can-send="canSendIdServerCmd" @success="handleAlwaysUseRelaySuccess"/>
      <mustLogin :can-send="canControlMustLogin&&canSendIdServerCmd"/>
      <usage :can-send="canSendRelayServerCmd"/>
      <blocklist :can-send="canSendRelayServerCmd"/>
      <blacklist :can-send="canSendRelayServerCmd"/>
    </div>

    <!-- 高级视图：指令表 -->
    <div v-show="activeName === 'Advanced'" class="xc-panel xc-list">
      <div class="xc-toolbar">
        <div class="xc-toolbar__left">
          <el-button type="primary" :disabled="!canSendIdServerCmd"
                     @click="showCmd({cmd:'',option:'',target:ID_TARGET})">{{ T('Send') }} To Id</el-button>
          <el-button type="primary" :disabled="!canSendRelayServerCmd"
                     @click="showCmd({cmd:'',option:'',target:RELAY_TARGET})">{{ T('Send') }} To Relay</el-button>
          <el-button @click="toAdd">{{ T('Add') }}</el-button>
        </div>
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
          <el-table-column prop="cmd" label="cmd" min-width="120">
            <template #default="{ row }">
              <span class="xc-mono">{{ row.cmd }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="alias" label="alias" min-width="140" show-overflow-tooltip />
          <el-table-column prop="option" label="option" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">
              <span class="xc-mono">{{ row.option }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="explain" label="explain" min-width="160" show-overflow-tooltip />
          <el-table-column label="actions" width="190" fixed="right" align="right">
            <template #default="{ row }">
              <el-button link type="primary" :disabled="!canSendCmd(row.target)" @click="showCmd(row)">{{ T('Send') }}</el-button>
              <el-button v-if="row.id" link type="primary" @click="toUpdate(row)">{{ T('Edit') }}</el-button>
              <el-button v-if="row.id" link type="danger" @click="del(row)">{{ T('Delete') }}</el-button>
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

    <el-dialog v-model="formVisible">
      <el-form label-width="150">
        <el-form-item label="cmd">
          <el-input v-model="formData.cmd"></el-input>
        </el-form-item>
        <el-form-item label="alias">
          <el-input v-model="formData.alias"></el-input>
        </el-form-item>
        <el-form-item label="option">
          <el-input v-model="formData.option"></el-input>
        </el-form-item>
        <el-form-item label="target">
          <el-radio-group v-model="formData.target">
            <el-radio label="id_server" value="21115"></el-radio>
            <el-radio label="relay_server" value="21117"></el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="explain">
          <el-input v-model="formData.explain"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submit">{{ T('Submit') }}</el-button>
          <el-button @click="cancel">{{ T('Cancel') }}</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>

    <el-dialog :title="T('SendCmd')" v-model="showCmdForm">
      <el-form label-width="150" :disabled="!canSendCmd(customCmd.target)">
        <el-form-item label="cmd">
          <el-input v-model="customCmd.cmd"></el-input>
        </el-form-item>
        <el-form-item label="option">
          <el-input v-model="customCmd.option"></el-input>
          <el-text v-if="customCmd.example.trim()" style="margin-top: 5px">Example:
            <el-text type="primary">{{ customCmd.example }}</el-text>
          </el-text>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitCmd">{{ T('Send') }}</el-button>
        </el-form-item>
        <el-form-item :label="T('Result')">
          <el-input type="textarea" readonly disabled v-model="customCmd.res" rows="15"></el-input>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script setup>
  import PageHeader from '@/components/PageHeader.vue'
  import { create, list, remove, sendCmd, update } from '@/api/rustdesk'
  import { onMounted, reactive, ref, watch } from 'vue'
  import { T } from '@/utils/i18n'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { Refresh } from '@element-plus/icons'
  import { ID_TARGET, RELAY_TARGET } from '@/views/rustdesk/options'
  import blocklist from '@/views/rustdesk/blocklist.vue'
  import blacklist from '@/views/rustdesk/blacklist.vue'
  import alwaysUseRelay from '@/views/rustdesk/always_use_relay.vue'
  import RelayServers from '@/views/rustdesk/relay_servers.vue'
  import mustLogin from '@/views/rustdesk/must_login.vue'
  import usage from '@/views/rustdesk/usage.vue'

  const activeName = ref('Simple')

  const canSendIdServerCmd = ref(false)
  const checkCanSendIdServerCmd = async () => {
    const res = await sendCmd({ cmd: 'h', target: ID_TARGET }).catch(_ => false)
    canSendIdServerCmd.value = !!res.data
    if (canSendIdServerCmd.value) {
      const commands = res.data.split('\n').filter(i => i)
      canControlMustLogin.value = commands.some(i => i.includes('must-login'))
    }
  }

  const canControlMustLogin = ref(false)
  const refreshCanSendIdServerCmd = () => {
    checkCanSendIdServerCmd()
  }
  onMounted(refreshCanSendIdServerCmd)

  const canSendRelayServerCmd = ref(false)

  const checkCanSendRelayServerCmd = async () => {
    const res = await sendCmd({ cmd: 'h', target: RELAY_TARGET }).catch(_ => false)
    canSendRelayServerCmd.value = !!res.data
  }
  const refreshCanSendRelayServerCmd = () => {
    checkCanSendRelayServerCmd()
  }
  onMounted(refreshCanSendRelayServerCmd)

  const rs = ref(null)
  const handleAlwaysUseRelaySuccess = () => {
    rs.value.save()
  }

  const canSendCmd = (target) => {
    if (target === ID_TARGET) {
      return canSendIdServerCmd.value
    }
    if (target === RELAY_TARGET) {
      return canSendRelayServerCmd.value
    }
    return false
  }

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
  onMounted(getList)

  // 分页联动（原页面缺失——顺手补上）
  watch(() => listQuery.page, getList)
  watch(() => listQuery.page_size, handlerQuery)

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
  const formData = reactive({
    cmd: '',
    alias: '',
    option: '',
    target: '',
    explain: '',
  })
  const formVisible = ref(false)
  const toAdd = () => {
    formVisible.value = true
    formData.cmd = ''
    formData.alias = ''
    formData.option = ''
    formData.explain = ''
  }
  const toUpdate = (row) => {
    formVisible.value = true
    formData.id = row.id
    formData.cmd = row.cmd
    formData.alias = row.alias
    formData.option = row.option
    formData.target = row.target
    formData.explain = row.explain
  }
  const submit = async () => {
    if (!formData.cmd) {
      ElMessage.error(T('ParamRequired', { param: 'cmd' }))
      return
    }
    const api = formData.id ? update : create
    const res = await api(formData).catch(_ => false)
    if (res) {
      ElMessage.success(T('OperationSuccess'))
      formVisible.value = false
      getList()
    }
  }
  const cancel = () => {
    formVisible.value = false
  }

  const showCmdForm = ref(false)
  const customCmd = reactive({
    cmd: '',
    option: '',
    target: '',
    res: '',
    example: '',
  })
  const showCmd = (row) => {
    showCmdForm.value = true
    customCmd.cmd = row.cmd
    customCmd.option = ''
    customCmd.res = ''
    customCmd.target = row.target
    customCmd.example = `${row.cmd} ${row.option}`
  }
  const submitCmd = async () => {
    sendCmd(customCmd).then(res => {
      customCmd.res = res.data
      ElMessage.success(T('OperationSuccess'))
    })
  }
</script>

<style scoped lang="scss">
  /* 服务状态卡 */
  .ctl-status {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 32px;
    padding: 14px 18px;
    margin-bottom: 16px;
  }

  .ctl-status__item {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .ctl-status__label {
    font-size: 13px;
    font-weight: 600;
    color: var(--xc-text-1);
    letter-spacing: 0.02em;
  }

  .ctl-status__tips {
    width: 100%;
    margin: 0;
    padding: 8px 12px;
    font-size: 12px;
    line-height: 1.6;
    color: var(--xc-text-2);
    background: var(--xc-bg-subtle);
    border-radius: var(--xc-radius-sm);

    :deep(a) {
      color: var(--xc-primary);
    }
  }

  /* 视图模式切换 */
  .ctl-mode {
    margin-bottom: 16px;
  }

  /* 设置卡栅格 */
  .ctl-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
    gap: 16px;
    align-items: start;
  }

  /* 统一设置卡（作用于子组件根 .simple-card） */
  :deep(.simple-card) {
    margin: 0;
    min-width: 0;
    min-height: 0;
    width: auto;
    border: 1px solid var(--xc-border);
    border-radius: var(--xc-radius-lg);
    box-shadow: var(--xc-shadow-sm);
    background: var(--xc-bg-surface);

    .el-card__header {
      padding: 12px 18px;
      border-bottom: 1px solid var(--xc-border-light);
    }

    .card-header span {
      font-size: 13px;
      font-weight: 600;
      color: var(--xc-text-1);
      letter-spacing: 0.03em;
    }

    .el-card__body {
      padding: 16px 18px;
    }

    .el-form-item {
      margin-bottom: 12px;
    }

    .el-form-item:last-child {
      margin-bottom: 0;
    }
  }
</style>
