let scanning = false

export async function scanCode() {
	if (scanning) {
		return
	}

	scanning = true
	try {
		await uni.scanCode({})
		uni.showToast({ title: '扫码成功', icon: 'success' })
	} catch (error) {
		if (!/cancel|取消|:fail 10$/i.test(error?.errMsg || '')) {
			uni.showToast({ title: '扫码失败', icon: 'none' })
		}
	} finally {
		scanning = false
	}
}
