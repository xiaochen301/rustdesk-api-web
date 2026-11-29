import { createRouter, createWebHashHistory } from 'vue-router'

const constantRoutes = [
  {
    path: '/login',
    name: 'Login',
    meta: { title: 'Login' },
    component: () => import('@/views/login/login.vue'),
  },
  {
    path: '/register',
    name: 'Register',
    meta: { title: 'Register' },
    component: () => import('@/views/register/index.vue'),
  },
  {
    path: '/404',
    name: '404',
    meta: { title: 'NotFound' },
    component: () => import('@/views/error-page/404.vue'),
    hidden: true,
  },
  {
    path: '/oauth/:code',
    meta: { title: 'OauthLogin' },
    component: () => import('@/views/oauth/login.vue'),
    hidden: true,
  },
  {
    path: '/oauth/bind/:code',
    meta: { title: 'OauthBind' },
    component: () => import('@/views/oauth/bind.vue'),
    hidden: true,
  },
]
export const asyncRoutes = [
  // XC: 根路径重定向（Root 须具名，否则 filterRoute 会将其丢弃）
  {
    path: '/',
    name: 'Root',
    redirect: '/dashboard',
    meta: { hide: true },
  },

  // ============================================================
  // XC: 信息架构（XC-RD-PLAN-002 第 4 章定稿）——
  // 顶层 5 功能域：工作台 / 用户与群组 / 游离设备 / 审计中心 / 系统设置；
  // 三处功能域使用真二级菜单承载子功能；全站不再有页面内导航标签栏。
  // ============================================================

  // 工作台（单页；壳路由不带 title，面包屑取自叶子）
  {
    path: '/dashboard',
    name: 'Dashboard',
    meta: { hide: true },
    component: () => import('@/layout/index.vue'),
    children: [
      {
        path: '',
        name: 'DashboardIndex',
        meta: { title: 'Dashboard', icon: 'HomeFilled' },
        component: () => import('@/views/dashboard/index.vue'),
      },
    ],
  },

  // 用户与群组（分组：用户管理 / 群组管理）
  {
    path: '/admin/org',
    name: 'AdminOrg',
    redirect: '/admin/org/user',
    meta: { title: 'OrgManage', icon: 'User' },
    component: () => import('@/layout/index.vue'),
    children: [
      {
        path: 'user',
        name: 'AdminOrgUser',
        meta: { title: 'UserManage', icon: 'UserFilled' },
        component: () => import('@/views/user/index.vue'),
      },
      {
        path: 'group',
        name: 'AdminOrgGroup',
        meta: { title: 'GroupManage', icon: 'Avatar' },
        component: () => import('@/views/group/index.vue'),
      },
    ],
  },

  // 游离设备（单页；壳路由不带 title）
  {
    path: '/admin/stray',
    name: 'StrayPeerShell',
    meta: { hide: true },
    component: () => import('@/layout/index.vue'),
    children: [
      {
        path: '',
        name: 'StrayPeer',
        meta: { title: 'StrayPeer', icon: 'Warning' },
        component: () => import('@/views/peer/stray.vue'),
      },
    ],
  },

  // 审计中心（分组：登录 / 连接 / 文件 / 分享）
  {
    path: '/admin/audit',
    name: 'AdminAudit',
    redirect: '/admin/audit/login',
    meta: { title: 'AuditCenter', icon: 'Tickets' },
    component: () => import('@/layout/index.vue'),
    children: [
      {
        path: 'login',
        name: 'AdminAuditLogin',
        meta: { title: 'LoginLog', icon: 'List' },
        component: () => import('@/views/login/log.vue'),
      },
      {
        path: 'conn',
        name: 'AdminAuditConn',
        meta: { title: 'AuditConnLog', icon: 'Connection' },
        component: () => import('@/views/audit/connList.vue'),
      },
      {
        path: 'file',
        name: 'AdminAuditFile',
        meta: { title: 'AuditFileLog', icon: 'Document' },
        component: () => import('@/views/audit/fileList.vue'),
      },
      {
        path: 'share',
        name: 'AdminAuditShare',
        meta: { title: 'ShareRecord', icon: 'Share' },
        component: () => import('@/views/share_record/index.vue'),
      },
    ],
  },

  // 系统设置（分组：基础配置 / OAuth 管理 / 服务端配置）
  {
    path: '/admin/settings',
    name: 'AdminSettings',
    redirect: '/admin/settings/base',
    meta: { title: 'SystemSettings', icon: 'Tools' },
    component: () => import('@/layout/index.vue'),
    children: [
      {
        path: 'base',
        name: 'AdminSettingsBase',
        meta: { title: 'BaseConfig', icon: 'Setting' },
        component: () => import('@/views/admin/settings/base.vue'),
      },
      {
        path: 'oauth',
        name: 'AdminSettingsOauth',
        meta: { title: 'OauthManage', icon: 'Key' },
        component: () => import('@/views/oauth/index.vue'),
      },
      {
        path: 'command',
        name: 'AdminSettingsCommand',
        meta: { title: 'ServerConfig', icon: 'Monitor' },
        component: () => import('@/views/rustdesk/control.vue'),
      },
    ],
  },

  // 普通用户域（保持现状）
  {
    path: '/my',
    name: 'My',
    redirect: '/my/info',
    meta: { title: 'My', icon: 'UserFilled' },
    component: () => import('@/layout/index.vue'),
    children: [
      {
        path: 'info',
        name: 'MyInfo',
        meta: { title: 'Userinfo', icon: 'User' /*keepAlive: true*/ },
        component: () => import('@/views/my/info.vue'),
      },
      {
        path: 'peer',
        name: 'MyPeer',
        meta: { title: 'MyPeer', icon: 'Monitor' /*keepAlive: true*/ },
        component: () => import('@/views/my/peer/index.vue'),
      },
      {
        path: 'address_book_collection',
        name: 'MyAddressBookCollection',
        meta: { title: 'MyAddressBookCollection', icon: 'Collection' /*keepAlive: true*/ },
        component: () => import('@/views/my/address_book/collection.vue'),
      },
      {
        path: 'address_book',
        name: 'MyAddressBookList',
        meta: { title: 'AddressBooks', icon: 'Notebook' /*keepAlive: true*/ },
        component: () => import('@/views/my/address_book/index.vue'),
      },
      {
        path: 'tag',
        name: 'MyTagList',
        meta: { title: 'MyTags', icon: 'CollectionTag' /*keepAlive: true*/ },
        component: () => import('@/views/my/tag/index.vue'),
      },
      {
        path: 'shareRecord',
        name: 'MyShareRecordList',
        meta: { title: 'MyShareRecord', icon: 'Share' /*keepAlive: true*/ },
        component: () => import('@/views/my/share_record/index.vue'),
      },
      {
        path: 'loginLog',
        name: 'MyLoginLog',
        meta: { title: 'MyLoginLog', icon: 'List' /*keepAlive: true*/ },
        component: () => import('@/views/my/login_log/index.vue'),
      },
    ],
  },

  // /user 仅承载不进菜单的功能页（hide: true），供页面间跳转
  {
    path: '/user',
    name: 'User',
    meta: { hide: true },
    component: () => import('@/layout/index.vue'),
    children: [
      {
        path: 'add',
        name: 'UserAdd',
        meta: { title: 'UserAdd', hide: true },
        component: () => import('@/views/user/edit.vue'),
      },
      {
        path: 'edit/:id',
        name: 'UserEdit',
        meta: { title: 'UserEdit', hide: true },
        component: () => import('@/views/user/edit.vue'),
      },
      {
        path: 'tag',
        name: 'UserTag',
        meta: { title: 'TagsManage', hide: true },
        component: () => import('@/views/tag/index.vue'),
      },
      {
        path: 'addressBook',
        name: 'UserAddressBook',
        meta: { title: 'AddressBookManage', hide: true },
        component: () => import('@/views/address_book/index.vue'),
      },
      {
        path: 'addressBookName',
        name: 'UserAddressBookName',
        meta: { title: 'AddressBookNameManage', hide: true },
        component: () => import('@/views/address_book/collection.vue'),
      },
      {
        path: 'userToken',
        name: 'UserToken',
        meta: { title: 'UserToken', hide: true },
        component: () => import('@/views/user/token.vue'),
      },
    ],
  },
]
export const lastRoutes = [
  // 旧路径兜底：/admin 直达用户管理（书签兼容）
  { path: '/admin', redirect: '/admin/org/user', meta: { hide: true } },
  { path: '/:catchAll(.*)', redirect: '/404', meta: { hide: true } },
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes: constantRoutes,
})

// XC: 部署新版本后旧页面请求已失效 chunk 时自动刷新恢复（30 秒窗口防循环刷新）
router.onError((error) => {
  if (/Failed to fetch dynamically imported module/i.test(error?.message || '')) {
    const last = Number(sessionStorage.getItem('xc-preload-reloaded') || 0)
    if (Date.now() - last > 30000) {
      sessionStorage.setItem('xc-preload-reloaded', String(Date.now()))
      window.location.reload()
    }
  }
})
