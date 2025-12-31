// 服务商状态
const MerchantStatus = {
  0: 'UNAVAILABLE', // 不可用
  1: 'NORMAL', // 正常
  10: 'FREEZE' // 冻结
}
// 服务商退出申请状态
const UnionMerchantExitStatus = {
  1: "APPLICATION", // 申请中
  10: "REVOKE", // 撤销 - 可删除
  50: "REJECT", //拒绝 - 可删除
  100: "AGREE" // 同意
}
// 会长申请状态
const UnionApplyStatus = {
  "0": "WAIT_FOR_PROCESSING", //等待处理
  "1": "AGREE",
  "2": "REJECT",
  "10": "REVOKE"
}
const Role = {
  20: "MICROSERVICE",
  30: "UNION",
  40: "SERVICE",
}
export const unionEnum = {
  MerchantStatus,
  UnionMerchantExitStatus,
  UnionApplyStatus,
  Role
}
