// 提示形式
// 原生提示toast, 组件提示comToast, 弹框提示modalToast
// 描述信息
// 根据页面分类
// 依赖数据
// 是否由前端验证 (不需要根据发送请求来得知是否通过, 可以有依赖数据)
export const valid = {
  pages: {
    '个人中心': [
      {
        'message': "未绑定安全密码",
        'type': "modalToast",
        "case": "",
        "desc": "",
        "isFrontend": true
      }
    ]
  }
}
