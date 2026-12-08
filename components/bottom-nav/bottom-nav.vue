<template>
	<view class="bottom-nav-space">
		<view class="bottom-nav">
			<view class="bottom-nav__items">
				<view
					v-for="item in items"
					:key="item.id"
					class="bottom-nav__item"
					:class="{ 'bottom-nav__item--current': item.id === current }"
					:aria-label="item.label"
					aria-role="button"
					hover-class="bottom-nav__item--pressed"
					@tap="activate(item)"
				>
					<image
						class="bottom-nav__icon"
						:class="{ 'bottom-nav__icon--scan': item.id === 'scan' }"
						:src="iconPath(item)"
						mode="aspectFit"
					/>
					<view v-if="item.url" class="bottom-nav__label">
						<text>{{ item.label }}</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	import { onMounted } from 'vue'

	const props = defineProps({
		current: {
			type: String,
			required: true
		}
	})

	const items = [
		{ id: 'home', label: '首页', url: '/pages/index/index' },
		{ id: 'store', label: '商城', url: '/pages/store/store' },
		{ id: 'scan', label: '扫码' },
		{ id: 'wallet', label: '钱包', url: '/pages/wallet/wallet' },
		{ id: 'mine', label: '我的', url: '/pages/mine/mine' }
	]

	let actionPending = false

	onMounted(() => uni.hideTabBar({ animation: false }))

	function iconPath(item) {
		if (item.id === 'scan') {
			return '/static/tabbar/QR.png'
		}

		// 素材中无后缀版本为白色，用于当前项。
		const suffix = item.id === props.current ? '' : '-active'
		return `/static/tabbar/${item.id}${suffix}.png`
	}

	async function activate(item) {
		if (item.id === props.current || actionPending) {
			return
		}

		actionPending = true
		try {
			if (item.url) {
				await uni.switchTab({ url: item.url })
			} else {
				await uni.scanCode({})
				uni.showToast({ title: '扫码成功', icon: 'success' })
			}
		} catch (error) {
			if (item.url) {
				uni.showToast({ title: '页面打开失败', icon: 'none' })
			} else if (!/cancel|取消|:fail 10$/i.test(error?.errMsg || '')) {
				uni.showToast({ title: '扫码失败', icon: 'none' })
			}
		} finally {
			actionPending = false
		}
	}
</script>

<style scoped>
	.bottom-nav-space {
		height: 120rpx;
		padding-bottom: env(safe-area-inset-bottom);
	}

	.bottom-nav {
		position: fixed;
		right: 0;
		bottom: 0;
		left: 0;
		z-index: 10;
		padding-bottom: env(safe-area-inset-bottom);
		border-top: 1rpx solid #1E3A5F;
		background-color: #0B0B0E;
	}

	.bottom-nav__items {
		display: flex;
		height: 120rpx;
	}

	.bottom-nav__item {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-width: 0;
		color: #4A4A50;
		font-size: 24rpx;
		line-height: 32rpx;
	}

	.bottom-nav__item--current {
		color: #FFFFFF;
	}

	.bottom-nav__item--pressed {
		opacity: 0.72;
	}

	.bottom-nav__icon {
		width: 48rpx;
		height: 48rpx;
	}

	.bottom-nav__icon--scan {
		width: 112rpx;
		height: 112rpx;
	}

	.bottom-nav__label {
		margin-top: 8rpx;
	}
</style>
