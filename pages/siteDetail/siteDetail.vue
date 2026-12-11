<template>
	<view class="detail-page">
		<scroll-view class="detail-page__content" scroll-y>
			<view v-if="stationDetail?.announcement" class="detail-card detail-notice">
				<view class="detail-notice__label">
					<image class="detail-notice__icon" src="/static/detail/notice.png" mode="aspectFit" />
					<text>公告</text>
				</view>
				<view class="detail-notice__divider" />
				<view class="detail-notice__content">
					<view
						class="detail-notice__track"
						:class="{ 'detail-notice__track--scrolling': noticeScrollDuration }"
						:style="{ animationDuration: noticeScrollDuration }"
					>
						<view class="detail-notice__text">{{ stationDetail.announcement }}</view>
						<view v-if="noticeScrollDuration" class="detail-notice__text" aria-hidden="true">
							{{ stationDetail.announcement }}
						</view>
					</view>
				</view>
			</view>

			<view v-if="stationDetail" class="detail-card detail-station">
				<text class="detail-station__name">{{ stationDetail.name }}</text>
				<view v-if="stationDetail.tags.length" class="detail-station__tags">
					<text v-for="tag in stationDetail.tags" :key="tag" class="detail-station__tag">{{ tag }}</text>
				</view>
				<scroll-view
					v-if="stationImages.length"
					class="detail-station__gallery"
					scroll-x
					:show-scrollbar="false"
				>
					<view class="detail-station__image-list">
						<image
							v-for="(imageUrl, index) in stationImages"
							:key="imageUrl"
							class="detail-station__image"
							:src="imageUrl"
							mode="aspectFill"
							aria-role="button"
							:aria-label="`放大查看第 ${index + 1} 张电站图片`"
							@tap="previewStationImage(imageUrl)"
						/>
					</view>
				</scroll-view>
				<view
					class="detail-station__location"
					aria-role="button"
					:aria-label="`在地图中查看${stationDetail.address}`"
					@tap="openStationLocation"
				>
					<text class="detail-station__address">{{ stationDetail.address }}</text>
					<view v-if="stationDetail.distance" class="detail-station__distance">
						<image class="detail-station__distance-icon" src="/static/detail/navigation.png" mode="aspectFit" />
						<text>{{ stationDetail.distance }}</text>
					</view>
				</view>
			</view>

			<view v-if="stationDetail" class="detail-card detail-charging">
				<view class="detail-charging__title">
					<view class="detail-charging__title-accent" />
					<text>详情</text>
				</view>
				<view v-if="chargingPiles.length" class="detail-charging__piles">
					<view
						v-for="pile in chargingPiles"
						:key="pile.type"
						class="detail-charging__pile"
						:class="`detail-charging__pile--${pile.type}`"
					>
						<text class="detail-charging__pile-type">{{ pile.label }}</text>
						<text class="detail-charging__pile-count">空闲{{ pile.counts[0] }}/{{ pile.counts[1] }}</text>
					</view>
				</view>
				<view class="detail-charging__row">
					<text class="detail-charging__label">最大充电功率：</text>
					<text class="detail-charging__value">{{ stationDetail.maxPowerKw }} kW</text>
					<view class="detail-charging__more">
						<text>全部终端</text>
						<image class="detail-charging__more-icon" src="/static/detail/chevron-right.png" mode="aspectFit" />
					</view>
				</view>
				<view class="detail-charging__row">
					<text class="detail-charging__label">当前时段：</text>
					<text class="detail-charging__value">
						{{ stationDetail.currentPeriod.startTime }}–{{ stationDetail.currentPeriod.endTime }}
					</text>
					<view class="detail-charging__more">
						<text>全部时段</text>
						<image class="detail-charging__more-icon" src="/static/detail/chevron-right.png" mode="aspectFit" />
					</view>
				</view>
				<view class="detail-charging__price">
					<text>￥</text>
					<text class="detail-charging__price-value">{{ stationDetail.price.toFixed(2) }}</text>
					<text>/度</text>
				</view>
				<view class="detail-charging__row">
					<view class="detail-charging__entry-label">
						<image class="detail-charging__entry-icon" src="/static/detail/discount.png" mode="aspectFit" />
						<text class="detail-charging__coupon-text">优惠</text>
					</view>
					<view class="detail-charging__more">
						<text>查看全部</text>
						<image class="detail-charging__more-icon" src="/static/detail/chevron-right.png" mode="aspectFit" />
					</view>
				</view>
				<view class="detail-charging__divider" />
				<view class="detail-charging__row">
					<view class="detail-charging__entry-label">
						<image class="detail-charging__entry-icon" src="/static/detail/P.png" mode="aspectFit" />
						<text>停车费用规则</text>
					</view>
					<view class="detail-charging__more">
						<text>绑定爱车</text>
						<image
							class="detail-charging__more-icon detail-charging__more-icon--add"
							src="/static/detail/add.png"
							mode="aspectFit"
						/>
					</view>
				</view>
				<view v-if="stationDetail.park" class="detail-charging__parking-rule">
					<text>{{ stationDetail.park }}</text>
				</view>
				<text class="detail-charging__parking-tip">充电前绑定爱车，部分场站享停车费减免，规则以场站公示为准。</text>
			</view>
			<view v-else class="detail-card detail-empty">未找到该电站</view>
			<view class="detail-page__bottom-space" />
		</scroll-view>
		<view v-if="stationDetail" class="detail-footer">
			<view class="detail-footer__favorite">
				<image class="detail-footer__favorite-icon" src="/static/detail/star.png" mode="aspectFit" />
				<text>收藏</text>
			</view>
			<view class="detail-footer__scan" aria-role="button" aria-label="扫码充电" @tap="scanCode">
				<image class="detail-footer__scan-icon" src="/static/detail/scan.png" mode="aspectFit" />
				<text>扫码充电</text>
			</view>
		</view>
	</view>
</template>

<script setup>
	import { computed, ref } from 'vue'
	import { onLoad, onReady, onResize } from '@dcloudio/uni-app'
	import stationDetailData from '../../mock/station-details.json'
	import mockStations from '../../mock/stations.json'
	import { scanCode } from '../../services/scan.js'

	// 共享示例图片来自 Wikimedia Commons（CC0）。
	// https://commons.wikimedia.org/wiki/File:BankOfChinaCanadaBuildingEVCharging.jpg
	const { images: stationImages, details: stationDetails } = stationDetailData
	const stationDetail = ref(null)
	const noticeScrollDuration = ref('')
	const noticeScrollSpeed = 36

	const chargingPiles = computed(() => {
		if (!stationDetail.value) {
			return []
		}
		const { slow, fast, speeding } = stationDetail.value.piles
		return [
			{ type: 'slow', label: '慢充', counts: slow },
			{ type: 'fast', label: '快充', counts: fast },
			{ type: 'speeding', label: '超充', counts: speeding }
		].filter(({ counts }) => counts[1] > 0)
	})

	onLoad(({ id } = {}) => {
		const stationId = Number(id ?? mockStations[0]?.id)
		const station = mockStations.find(({ id }) => id === stationId)
		const detail = stationDetails[stationId]
		if (station && detail) {
			stationDetail.value = { ...station, ...detail }
		}
	})

	function updateNoticeScroll() {
		if (!stationDetail.value?.announcement) {
			return
		}
		const query = uni.createSelectorQuery()
		query.select('.detail-notice__content').boundingClientRect()
		query.select('.detail-notice__text').boundingClientRect()
		query.exec(([content, text]) => {
			noticeScrollDuration.value = content?.width && text?.width > content.width
				? `${(text.width + uni.upx2px(48)) / noticeScrollSpeed}s`
				: ''
		})
	}

	onReady(updateNoticeScroll)
	onResize(updateNoticeScroll)

	function openStationLocation() {
		const { latitude, longitude, name, address } = stationDetail.value
		uni.openLocation({
			latitude,
			longitude,
			name,
			address,
			fail() {
				uni.showToast({ title: '地图打开失败', icon: 'none' })
			}
		})
	}

	function previewStationImage(imageUrl) {
		uni.previewImage({
			current: imageUrl,
			urls: stationImages
		})
	}
</script>

<style>
	.detail-page {
		display: flex;
		flex-direction: column;
		height: 100vh;
		background-color: var(--smart-bg-color);
		overflow: hidden;
	}

	.detail-page__content {
		flex: 1;
		min-height: 0;
		height: 0;
	}

	.detail-page__bottom-space {
		height: 20rpx;
	}

	.detail-card {
		display: flex;
		flex-direction: column;
		padding: 26rpx 28rpx;
		margin: 0 32rpx 20rpx;
		border: 2rpx solid var(--smart-border-color);
		border-radius: 32rpx;
		background-color: var(--smart-card-color);
		box-shadow: 0 6rpx 16rpx rgba(1, 30, 79, 0.08);
		box-sizing: border-box;
	}

	.detail-charging,
	.detail-empty {
		margin-bottom: 0;
	}

	.detail-empty {
		align-items: center;
		margin-top: 20rpx;
		color: var(--smart-text-secondary);
		font-size: 26rpx;
	}

	.detail-notice {
		flex-direction: row;
		align-items: center;
		height: 80rpx;
		padding: 0 28rpx;
		margin-top: 20rpx;
		border-radius: 40rpx;
	}

	.detail-notice__label {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		color: #011E4F;
		font-size: 28rpx;
		font-weight: 600;
		white-space: nowrap;
	}

	.detail-notice__icon {
		width: 40rpx;
		height: 40rpx;
		margin-right: 8rpx;
	}

	.detail-notice__divider {
		flex-shrink: 0;
		width: 2rpx;
		height: 28rpx;
		margin: 0 20rpx;
		background-color: var(--smart-border-color);
	}

	.detail-notice__content {
		display: flex;
		flex: 1;
		min-width: 0;
		height: 40rpx;
		overflow: hidden;
		color: var(--smart-text-secondary);
		font-size: 26rpx;
		line-height: 40rpx;
	}

	.detail-notice__track {
		display: flex;
		flex: none;
		flex-wrap: nowrap;
	}

	.detail-notice__text {
		flex: none;
		white-space: nowrap;
	}

	.detail-notice__track--scrolling {
		animation-name: detail-notice-scroll;
		animation-timing-function: linear;
		animation-iteration-count: infinite;
	}

	.detail-notice__track--scrolling .detail-notice__text {
		margin-right: 48rpx;
	}

	@keyframes detail-notice-scroll {
		from {
			transform: translateX(0);
		}
		to {
			transform: translateX(-50%);
		}
	}

	.detail-station__name {
		color: var(--smart-text-color);
		font-size: 36rpx;
		font-weight: 700;
		line-height: 48rpx;
	}

	.detail-station__tags {
		display: flex;
		flex-wrap: wrap;
		gap: 8rpx 12rpx;
		margin-top: 12rpx;
	}

	.detail-station__tag {
		padding: 4rpx 12rpx;
		border-radius: 4rpx;
		background-color: #E6E8EC;
		color: #0C1424;
		font-size: 24rpx;
		line-height: 32rpx;
	}

	.detail-station__gallery {
		width: 100%;
		height: 152rpx;
		margin-top: 20rpx;
		white-space: nowrap;
	}

	.detail-station__image-list {
		display: inline-flex;
		vertical-align: top;
	}

	.detail-station__image {
		display: block;
		flex-shrink: 0;
		width: 236rpx;
		height: 152rpx;
		margin-right: 20rpx;
		border-radius: 12rpx;
		background-color: #E6E8EC;
	}

	.detail-station__location {
		display: flex;
		align-items: center;
		margin-top: 20rpx;
		color: #1A1D1B;
		font-size: 26rpx;
		line-height: 36rpx;
	}

	.detail-station__address {
		flex: 1;
		min-width: 0;
	}

	.detail-station__distance {
		display: flex;
		flex-shrink: 0;
		flex-direction: column;
		align-items: center;
		margin-left: 16rpx;
		font-size: 24rpx;
		white-space: nowrap;
	}

	.detail-station__distance-icon {
		width: 24rpx;
		height: 24rpx;
		margin-bottom: 4rpx;
	}

	.detail-charging__title {
		display: flex;
		align-items: center;
		color: var(--smart-text-color);
		font-size: 32rpx;
		font-weight: 700;
		line-height: 44rpx;
	}

	.detail-charging__title-accent {
		flex-shrink: 0;
		width: 6rpx;
		height: 36rpx;
		margin-right: 12rpx;
		border-radius: 3rpx;
		background-color: #011E4F;
	}

	.detail-charging__piles {
		display: flex;
		flex-direction: column;
		gap: 12rpx;
		margin-top: 40rpx;
	}

	.detail-charging__pile {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 76rpx;
		padding: 0 16rpx;
		border-radius: 12rpx;
		box-sizing: border-box;
		font-size: 24rpx;
		font-weight: 600;
		line-height: 32rpx;
		white-space: nowrap;
	}

	.detail-charging__pile-type {
		flex-shrink: 0;
		min-width: 44rpx;
		height: 44rpx;
		padding: 0 10rpx;
		border-radius: 8rpx;
		background-color: var(--detail-pile-color);
		box-sizing: border-box;
		color: #FFFFFF;
		line-height: 44rpx;
		text-align: center;
		white-space: nowrap;
	}

	.detail-charging__pile-count {
		color: var(--detail-pile-color);
	}

	.detail-charging__pile--slow {
		--detail-pile-color: #167A39;
		background-color: rgba(22, 122, 57, 0.1);
	}

	.detail-charging__pile--fast {
		--detail-pile-color: #B34600;
		background-color: rgba(179, 70, 0, 0.1);
	}

	.detail-charging__pile--speeding {
		--detail-pile-color: #C8231C;
		background-color: rgba(200, 35, 28, 0.1);
	}

	.detail-charging__row {
		display: flex;
		align-items: center;
		margin-top: 40rpx;
		color: #1A1D1B;
		font-size: 26rpx;
		line-height: 36rpx;
	}

	.detail-charging__label {
		flex-shrink: 0;
		width: 196rpx;
		white-space: nowrap;
	}

	.detail-charging__value {
		flex: 1;
		min-width: 0;
		font-size: 32rpx;
		font-weight: 700;
		line-height: 40rpx;
	}

	.detail-charging__more {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		margin-left: 16rpx;
		color: var(--smart-text-secondary);
		font-size: 24rpx;
		white-space: nowrap;
	}

	.detail-charging__more-icon {
		width: 24rpx;
		height: 24rpx;
		margin-left: 4rpx;
	}

	.detail-charging__more-icon--add {
		width: 30rpx;
		height: 30rpx;
	}

	.detail-charging__price,
	.detail-charging__parking-rule {
		border-radius: 12rpx;
		background-color: rgba(1, 30, 79, 0.1);
	}

	.detail-charging__price {
		display: flex;
		align-items: baseline;
		justify-content: center;
		height: 88rpx;
		padding: 8rpx 16rpx;
		margin-top: 40rpx;
		box-sizing: border-box;
		color: #011E4F;
		font-size: 24rpx;
		line-height: 32rpx;
		white-space: nowrap;
	}

	.detail-charging__price-value {
		font-size: 64rpx;
		font-weight: 700;
		line-height: 72rpx;
	}

	.detail-charging__entry-label {
		display: flex;
		flex: 1;
		align-items: center;
		min-width: 0;
		font-size: 30rpx;
		font-weight: 700;
		line-height: 40rpx;
	}

	.detail-charging__entry-icon {
		flex-shrink: 0;
		width: 40rpx;
		height: 40rpx;
		margin-right: 16rpx;
	}

	.detail-charging__coupon-text {
		color: #F85721;
	}

	.detail-charging__divider {
		height: 2rpx;
		margin-top: 40rpx;
		background-color: #EFEFEF;
	}

	.detail-charging__parking-rule {
		padding: 16rpx;
		margin-top: 16rpx;
		color: #64748B;
		font-size: 24rpx;
		line-height: 32rpx;
	}

	.detail-charging__parking-tip {
		margin-top: 16rpx;
		color: #011E4F;
		font-size: 24rpx;
		line-height: 32rpx;
	}

	.detail-footer {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		gap: 24rpx;
		height: 144rpx;
		padding: 0 32rpx;
		padding-bottom: env(safe-area-inset-bottom);
		box-sizing: content-box;
		background-color: #fff;
	}

	.detail-footer__favorite,
	.detail-footer__scan {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 96rpx;
		border-radius: 48rpx;
	}

	.detail-footer__favorite {
		flex: none;
		flex-direction: column;
		gap: 4rpx;
		width: 104rpx;
		background-color: #E8ECF5;
		color: #011E4F;
		font-size: 24rpx;
		line-height: 32rpx;
	}

	.detail-footer__favorite-icon {
		width: 40rpx;
		height: 40rpx;
	}

	.detail-footer__scan {
		flex: 1;
		min-width: 0;
		gap: 12rpx;
		background-color: #011E4F;
		color: #fff;
		font-size: 32rpx;
		font-weight: 700;
		line-height: 44rpx;
		white-space: nowrap;
	}

	.detail-footer__scan-icon {
		flex-shrink: 0;
		width: 44rpx;
		height: 44rpx;
	}
</style>
