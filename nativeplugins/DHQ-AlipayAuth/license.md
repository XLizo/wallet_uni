
想通过原生SDK实现的方式是因为不想弄重定向页面，主要是嫌麻烦。
本插件使用的是支付宝极简版，兼容Android与iOS。

### 使用步骤：

#### 一、勾选支付宝

需要在manifest.json --> App模块配置 --> Payment 勾选支付宝。

#### 二、导入插件

manifest.json --> App原生插件配置 --> 云端插件 中勾选本插件。

#### 三、重新打包自定义基座

完了之后重新打包Android和iOS自定义基座运行，最好是卸载APP后重新运行(当原生文件有变动的时候都需要重新打自定基座或者正式包)。


#### 四、js端调用

```

const AlipayAuth = uni.requireNativePlugin("DHQ-AlipayAuth")

//支付宝官方SDK参考链接：https://opendocs.alipay.com/open/218/wy75xo?pathHash=03eeb9c7
//传入参数后拼接的而成的链接参考：https://authweb.alipay.com/auth?auth_type=PURE_OAUTH_SDK&app_id=2016051801417322&scope=auth_user&state=init
    

	AlipayAuth.login({
		  appId: '200000000000004',  //你在支付宝平台申请的App ID
		  scheme: 'alixpayhbilderhello'  // 需要传到支付宝SDK的scheme,注意需要在manifest.json配置
		},
		(res) => {
			console.log('原生授权返回res', res)
			//客户端成功获取授权临时票据（code）,向业务服务器发起登录请求。
			let code = res.auth_code
	})
					
```

#### 返回事例

```

{"scope":"auth_user","result_code":"SUCCESS","state":"init","app_id":"2xxxxxxxxxxxx4","auth_code":"xxxxxxxxxxxxxxxxx"}

```


* 使用声明：本插件仅用于uni支付宝快速极简授权开发，不得使用本插件用于其他营业、转售目的，转发需注明出处。