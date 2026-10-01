import request from '@/utils/request'

// XC: 工作台概览统计（设备/用户/群组/游离设备 + 最近登录）
export function overview () {
  return request({
    url: '/overview',
  })
}
