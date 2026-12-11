<template>
	<view class="station-notice" aria-role="button" aria-label="查看完整公告" @tap="openNotice">
		<view class="station-notice__label">
			<image class="station-notice__icon" src="/static/detail/notice.png" mode="aspectFit" />
			<text>公告</text>
		</view>
		<view class="station-notice__divider" />
		<view :id="contentId" class="station-notice__content">
			<view
				class="station-notice__track"
				:class="{ 'station-notice__track--scrolling': scrollDuration }"
				:style="{ animationDuration: scrollDuration }"
			>
				<view :id="textId" class="station-notice__text">{{ announcement }}</view>
				<view v-if="scrollDuration" class="station-notice__text" aria-hidden="true">{{ announcement }}</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	import { getCurrentInstance, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

	const props = defineProps({
		announcement: {
			type: String,
			required: true
		}
	})

	const { proxy, uid } = getCurrentInstance()
	const contentId = `station-notice-content-${uid}`
	const textId = `station-notice-text-${uid}`
	const scrollDuration = ref('')
	const scrollSpeed = 36

	function updateNoticeScroll() {
		const query = uni.createSelectorQuery().in(proxy)
		query.select(`#${contentId}`).boundingClientRect()
		query.select(`#${textId}`).boundingClientRect()
		query.exec(([content, text]) => {
			scrollDuration.value = content?.width && text?.width > content.width
				? `${(text.width + uni.upx2px(48)) / scrollSpeed}s`
				: ''
		})
	}

	function openNotice() {
		uni.showModal({
			title: '公告',
			content: props.announcement,
			showCancel: false,
			confirmText: '确定'
		})
	}

	onMounted(() => {
		updateNoticeScroll()
		uni.onWindowResize?.(updateNoticeScroll)
	})
	onUnmounted(() => uni.offWindowResize?.(updateNoticeScroll))
	watch(() => props.announcement, () => nextTick(updateNoticeScroll))
</script>

<style scoped>
	.station-notice {
		display: flex;
		align-items: center;
		height: 80rpx;
		padding: 0 28rpx;
		margin: 20rpx 32rpx;
		border: 2rpx solid var(--smart-border-color);
		border-radius: 40rpx;
		background-color: var(--smart-card-color);
		box-shadow: 0 6rpx 16rpx rgba(1, 30, 79, 0.08);
		box-sizing: border-box;
	}

	.station-notice__label {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		color: #011E4F;
		font-size: 28rpx;
		font-weight: 600;
		white-space: nowrap;
	}

	.station-notice__icon {
		width: 40rpx;
		height: 40rpx;
		margin-right: 8rpx;
	}

	.station-notice__divider {
		flex-shrink: 0;
		width: 2rpx;
		height: 28rpx;
		margin: 0 20rpx;
		background-color: var(--smart-border-color);
	}

	.station-notice__content {
		display: flex;
		flex: 1;
		min-width: 0;
		height: 40rpx;
		overflow: hidden;
		color: var(--smart-text-secondary);
		font-size: 26rpx;
		line-height: 40rpx;
	}

	.station-notice__track {
		display: flex;
		flex: none;
		flex-wrap: nowrap;
	}

	.station-notice__text {
		flex: none;
		white-space: nowrap;
	}

	.station-notice__track--scrolling {
		animation-name: station-notice-scroll;
		animation-timing-function: linear;
		animation-iteration-count: infinite;
	}

	.station-notice__track--scrolling .station-notice__text {
		margin-right: 48rpx;
	}

	@keyframes station-notice-scroll {
		from {
			transform: translateX(0);
		}
		to {
			transform: translateX(-50%);
		}
	}
</style>
