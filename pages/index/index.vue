<template>
	<view class="index-page" :class="{ 'index-page--map': isMapView }">
		<view class="index-header" :style="{ paddingTop: `${statusBarHeight}px` }">
			<view class="index-header__bar" :style="headerBarStyle">
				<view
					class="index-header__search"
					aria-label="搜索目的地、电站"
					aria-role="button"
					hover-class="index-header__search--pressed"
					@tap="handleSearchTap"
				>
					<image class="index-header__search-icon" src="/static/index/search.png" mode="aspectFit" />
					<text class="index-header__search-placeholder">搜索目的地、电站...</text>
				</view>
				<view
					class="index-header__map"
					:aria-label="isMapView ? '列表' : '地图'"
					aria-role="button"
					hover-class="index-header__map--pressed"
					@tap="handleMapTap"
				>
					<image
						class="index-header__map-icon"
						:src="isMapView ? '/static/index/list.png' : '/static/index/map.png'"
						mode="aspectFit"
					/>
				</view>
			</view>
		</view>
		<view v-if="!isMapView" class="index-header-placeholder" :style="{ height: `${headerHeight}px` }" />
		<view v-show="!isMapView" class="index-banner">
			<image class="index-banner__image" src="/static/index/banner.png" mode="aspectFill" />
		</view>
		<view v-show="!isMapView" class="station-list">
			<view class="station-filters-slot">
				<view
					class="station-filters-shell"
					:class="{ 'station-filters-shell--fixed': stationFiltersFixed }"
					:style="{ top: `${headerHeight}px` }"
				>
					<scroll-view class="station-filters" scroll-x :show-scrollbar="false">
						<view class="station-filters__track">
							<view
								v-for="filter in stationFilters"
								:key="filter"
								class="station-filter"
								:class="{ 'station-filter--active': activeStationFilter === filter }"
								aria-role="button"
								:aria-label="filter"
								hover-class="station-filter--pressed"
								@tap="selectStationFilter(filter)"
							>
								{{ filter }}
							</view>
						</view>
					</scroll-view>
				</view>
			</view>
			<view class="station-cards">
				<view
					v-for="station in mockStations"
					:key="station.id"
					class="station-card"
				>
					<view class="station-card__header">
						<view class="station-card__title-row">
							<image class="station-card__title-icon" src="/static/index/icon.png" mode="aspectFit" />
							<text class="station-card__title">{{ station.titile }}</text>
							<image
								v-if="station.hot"
								class="station-card__hot"
								src="/static/index/hot.png"
								mode="aspectFit"
							/>
						</view>
						<view class="station-card__distance">
							<image
								class="station-card__distance-icon"
								src="/static/index/navigation.png"
								mode="aspectFit"
							/>
							<text>{{ station.distance }}</text>
						</view>
					</view>
					<view class="station-card__park-tag">
						<text class="station-card__park-symbol">P</text>
						<text class="station-card__park-name">{{ station.park }}</text>
					</view>
					<view class="station-card__footer">
						<view class="station-card__price">
							<text class="station-card__price-label">￥</text>
							<text class="station-card__price-value">{{ station.price.toFixed(2) }}</text>
							<text class="station-card__price-unit">/度</text>
						</view>
						<view class="station-card__piles">
							<view
								v-if="station.piles.slow[1] > 0"
								class="station-card__pile station-card__pile--slow"
							>
								<text class="station-card__pile-type">慢</text>
								<text class="station-card__pile-count">
									{{ station.piles.slow[0] }}/{{ station.piles.slow[1] }}
								</text>
							</view>
							<view
								v-if="station.piles.fast[1] > 0"
								class="station-card__pile station-card__pile--fast"
							>
								<text class="station-card__pile-type">快</text>
								<text class="station-card__pile-count">
									{{ station.piles.fast[0] }}/{{ station.piles.fast[1] }}
								</text>
							</view>
							<view
								v-if="station.piles.speeding[1] > 0"
								class="station-card__pile station-card__pile--speeding"
							>
								<text class="station-card__pile-type">超</text>
								<text class="station-card__pile-count">
									{{ station.piles.speeding[0] }}/{{ station.piles.speeding[1] }}
								</text>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view v-if="isMapView" class="index-map">
			<map
				class="index-map__canvas"
				:latitude="mapCenter.latitude"
				:longitude="mapCenter.longitude"
				:scale="mapScale"
				:markers="stationMarkers"
				:show-location="userLocation !== null"
			/>
		</view>
		<view class="index-bottom-nav">
			<bottom-nav current="home" />
		</view>
	</view>
</template>

<script setup>
	import { computed, nextTick, ref, watch } from 'vue'
	import { onPageScroll } from '@dcloudio/uni-app'
	import { userLocation } from '../../services/location.js'

	const systemInfo = uni.getSystemInfoSync()
	const statusBarHeight = systemInfo.statusBarHeight || 0
	const headerHeight = statusBarHeight + uni.upx2px(112)
	const stationFiltersStickyThreshold = uni.upx2px(312)
	let navRightPadding = 0
	let menuButtonGap = 8
	let navContentTop = 0
	let listScrollTop = 0

	const isMapView = ref(false)
	const mapScale = ref(14)
	const focusedMapScale = 15
	const defaultMapCenter = { latitude: 35.057484, longitude: 111.009106 }
	const mapCenter = computed(() => userLocation.value ?? defaultMapCenter)
	const stationFilters = ['全部', '直流快充', '交流慢充', '仅看空闲', '3Km内', '价格最低']
	const activeStationFilter = ref(stationFilters[0])
	const stationFiltersFixed = ref(false)
	const mockStationTemplates = [
		{
			id: 1,
			titile: '智充·科技园充电站',
			latitudeOffset: 0.0047,
			longitudeOffset: -0.0038,
			hot: true,
			distance: '0.8km',
			park: '充电免停 2 小时',
			price: 1.28,
			piles: {
				slow: [6, 12],
				fast: [4, 8],
				speeding: [1, 4]
			}
		},
		{
			id: 2,
			titile: '星河广场超级充电站',
			latitudeOffset: 0.0068,
			longitudeOffset: 0.0037,
			hot: true,
			distance: '1.2km',
			park: '充电免停 3 小时',
			price: 1.45,
			piles: {
				slow: [3, 8],
				fast: [7, 12],
				speeding: [2, 6]
			}
		},
		{
			id: 3,
			titile: '滨江公园充电站',
			latitudeOffset: -0.0042,
			longitudeOffset: 0.0042,
			hot: false,
			distance: '2.1km',
			park: '首小时 5 元，之后 2 元/小时',
			price: 0.98,
			piles: {
				slow: [10, 16],
				fast: [2, 6],
				speeding: [0, 0]
			}
		},
		{
			id: 4,
			titile: '智充·总部基地充电站',
			latitudeOffset: -0.0068,
			longitudeOffset: -0.0029,
			hot: false,
			distance: '2.8km',
			park: '凭充电订单免停 2 小时',
			price: 1.18,
			piles: {
				slow: [2, 10],
				fast: [5, 10],
				speeding: [1, 2]
			}
		},
		{
			id: 5,
			titile: '万象城快充站',
			latitudeOffset: 0.0008,
			longitudeOffset: 0.0014,
			hot: true,
			distance: '3.4km',
			park: '充电满 50 元免停 2 小时',
			price: 1.56,
			piles: {
				slow: [8, 10],
				fast: [1, 8],
				speeding: [3, 4]
			}
		}
	]

	const mockStations = computed(() => {
		const { latitude, longitude } = mapCenter.value
		return mockStationTemplates.map(({ latitudeOffset, longitudeOffset, ...station }) => ({
			...station,
			latitude: latitude + latitudeOffset,
			longitude: longitude + longitudeOffset
		}))
	})

	const stationMarkers = computed(() => mockStations.value.map(station => ({
		id: station.id,
		latitude: station.latitude,
		longitude: station.longitude,
		iconPath: '/static/index/icon.png',
		width: 24,
		height: 24,
		label: {
			content: `¥${station.price.toFixed(2)}/度`,
			color: '#FFFFFF',
			bgColor: '#1F283B',
			borderRadius: 8,
			padding: 5
		}
	})))

	// #ifdef MP-ALIPAY
	navRightPadding = 124
	menuButtonGap = 24
	// #endif

	// #ifdef MP-WEIXIN || MP-ALIPAY
	if (typeof uni.getMenuButtonBoundingClientRect === 'function') {
		const menuButton = uni.getMenuButtonBoundingClientRect()
		if (menuButton?.left) {
			navRightPadding = Math.max(systemInfo.windowWidth - menuButton.left + menuButtonGap, navRightPadding)
		}
		if (typeof menuButton?.top === 'number' && typeof menuButton?.height === 'number') {
			const searchHeight = uni.upx2px(72)
			const barHeight = uni.upx2px(112)
			const centeredTop = menuButton.top + menuButton.height / 2 - searchHeight / 2 - statusBarHeight
			navContentTop = Math.min(Math.max(centeredTop, 0), Math.max(barHeight - searchHeight, 0))
		}
	}
	// #endif

	const headerBarStyle = {
		...(navRightPadding ? { paddingRight: `${navRightPadding}px` } : {}),
		...(navContentTop ? { paddingTop: `${navContentTop}px` } : {})
	}

	function handlePageScroll({ scrollTop }) {
		if (isMapView.value) {
			return
		}
		listScrollTop = scrollTop
		const shouldFixFilters = scrollTop >= stationFiltersStickyThreshold
		if (stationFiltersFixed.value !== shouldFixFilters) {
			stationFiltersFixed.value = shouldFixFilters
		}
	}

	onPageScroll(handlePageScroll)

	watch(isMapView, (mapVisible, _previousMapView, onCleanup) => {
		if (!mapVisible || mapScale.value === focusedMapScale) {
			return
		}
		const zoomTimer = setTimeout(() => {
			mapScale.value = focusedMapScale
		}, 180)
		onCleanup(() => clearTimeout(zoomTimer))
	}, { flush: 'post' })

	function handleSearchTap() {
	}

	async function handleMapTap() {
		const scrollTop = listScrollTop
		isMapView.value = !isMapView.value
		if (isMapView.value || scrollTop <= 0) {
			return
		}
		await nextTick()
		if (!isMapView.value) {
			uni.pageScrollTo({ scrollTop, duration: 0 })
		}
	}

	function selectStationFilter(filter) {
		activeStationFilter.value = filter
	}
</script>

<style scoped>
	.index-page {
		min-height: 100vh;
		background-color: var(--smart-bg-color);
	}

	.index-page--map {
		display: flex;
		flex-direction: column;
		height: 100vh;
	}

	.index-header {
		position: fixed;
		top: 0;
		right: 0;
		left: 0;
		z-index: 30;
		background-color: #fff;
	}

	.index-page--map .index-header {
		position: relative;
		flex-shrink: 0;
	}

	.index-header-placeholder {
		width: 100%;
	}

	.index-header__bar {
		display: flex;
		align-items: flex-start;
		height: 112rpx;
		padding: 0 24rpx;
		box-sizing: border-box;
	}

	/* #ifdef MP-ALIPAY */
	.index-header__bar {
		padding-left: 88rpx;
	}
	/* #endif */

	.index-header__search {
		display: flex;
		flex: 1;
		align-items: center;
		min-width: 0;
		height: 72rpx;
		padding: 0 24rpx;
		border: 2rpx solid #64748B;
		border-radius: 36rpx;
		background-color: #EFEFEF;
		box-sizing: border-box;
		overflow: hidden;
	}

	.index-header__search--pressed {
		opacity: 0.72;
	}

	.index-header__search-icon {
		flex-shrink: 0;
		width: 32rpx;
		height: 32rpx;
	}

	.index-header__search-placeholder {
		flex: 1;
		min-width: 0;
		margin-left: 16rpx;
		overflow: hidden;
		color: #64748B;
		font-size: 24rpx;
		line-height: 32rpx;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.index-header__map {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		width: 72rpx;
		height: 72rpx;
		margin-left: 16rpx;
	}

	.index-header__map--pressed {
		opacity: 0.72;
	}

	.index-header__map-icon {
		width: 48rpx;
		height: 48rpx;
	}

	/* #ifdef MP-ALIPAY */
	.index-header__map-icon {
		transform: translateX(-10rpx);
	}
	/* #endif */

	.index-map {
		flex: 1;
		min-height: 0;
	}

	.index-map__canvas {
		display: block;
		width: 100%;
		height: 100%;
	}

	.index-page--map .index-bottom-nav {
		position: fixed;
		right: 0;
		bottom: 0;
		left: 0;
		z-index: 10;
	}

	.index-banner {
		width: 100%;
		height: 312rpx;
	}

	.index-banner__image {
		display: block;
		width: 100%;
		height: 312rpx;
	}

	.station-filters-slot {
		height: 112rpx;
		padding: 24rpx 0;
		box-sizing: border-box;
	}

	.station-filters-shell {
		height: 64rpx;
		padding: 0 24rpx;
		box-sizing: border-box;
	}

	.station-filters-shell--fixed {
		position: fixed;
		right: 0;
		left: 0;
		z-index: 20;
		height: 112rpx;
		padding: 24rpx;
		background-color: #fff;
		box-shadow: 0 8rpx 16rpx rgba(10, 14, 26, 0.1);
	}

	.station-filters {
		width: 100%;
		white-space: nowrap;
	}

	.station-filters__track {
		display: inline-flex;
	}

	.station-filter {
		display: inline-flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		height: 64rpx;
		padding: 0 28rpx;
		margin-right: 16rpx;
		border: 2rpx solid var(--smart-border-color);
		border-radius: 32rpx;
		background-color: var(--smart-card-color);
		box-sizing: border-box;
		color: #5F6762;
		font-size: 24rpx;
		line-height: 1;
	}

	.station-filter:last-child {
		margin-right: 0;
	}

	.station-filter--active {
		border-color: #011E4F;
		background-color: #011E4F;
		color: #FFFFFF;
	}

	.station-filter--pressed {
		opacity: 0.72;
	}

	.station-card {
		display: flex;
		flex-direction: column;
		height: 244rpx;
		padding: 26rpx 28rpx;
		margin: 0 32rpx 24rpx;
		border: 2rpx solid var(--smart-border-color);
		border-radius: 32rpx;
		background-color: var(--smart-card-color);
		box-shadow: 0 6rpx 16rpx rgba(1, 30, 79, 0.08);
		box-sizing: border-box;
	}

	.station-card__header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
	}

	.station-card__title-row {
		display: flex;
		flex: 1;
		align-items: center;
		min-width: 0;
		margin-right: 16rpx;
	}

	.station-card__title-icon {
		flex-shrink: 0;
		width: 36rpx;
		height: 36rpx;
		margin-right: 10rpx;
	}

	.station-card__title {
		flex: 0 1 auto;
		min-width: 0;
		overflow: hidden;
		color: var(--smart-text-color);
		font-size: 30rpx;
		font-weight: 600;
		line-height: 40rpx;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.station-card__hot {
		flex-shrink: 0;
		width: 78rpx;
		height: 40rpx;
		margin-left: 12rpx;
	}

	.station-card__distance {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		color: var(--smart-text-secondary);
		font-size: 24rpx;
		line-height: 40rpx;
	}

	.station-card__distance-icon {
		flex-shrink: 0;
		width: 24rpx;
		height: 24rpx;
		margin-right: 4rpx;
	}

	.station-card__park-tag {
		display: inline-flex;
		align-self: flex-start;
		align-items: center;
		max-width: 100%;
		height: 40rpx;
		padding: 0 12rpx;
		margin-top: 12rpx;
		border-radius: 4rpx;
		background-color: #E6E8EC;
		box-sizing: border-box;
		color: #0C1424;
	}

	.station-card__park-symbol {
		flex-shrink: 0;
		margin-right: 8rpx;
		font-weight: 700;
		font-size: 24rpx;
		line-height: 40rpx;
	}

	.station-card__park-name {
		min-width: 0;
		overflow: hidden;
		font-size: 24rpx;
		line-height: 40rpx;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.station-card__footer {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		margin-top: auto;
	}

	.station-card__price {
		display: flex;
		align-items: flex-end;
		flex-shrink: 0;
		color: #64748B;
	}

	.station-card__price-label {
		font-size: 24rpx;
		line-height: 24rpx;
	}

	.station-card__price-value {
		color: #011E4F;
		font-size: 64rpx;
		font-weight: 700;
		line-height: 64rpx;
	}

	.station-card__price-unit {
		margin-left: 4rpx;
		color: var(--smart-text-secondary);
		font-size: 24rpx;
		line-height: 24rpx;
	}

	.station-card__piles {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		min-width: 0;
	}

	.station-card__pile {
		display: inline-flex;
		flex-shrink: 0;
		align-items: stretch;
		height: 34rpx;
		margin-left: 14rpx;
		border-radius: 4rpx;
		background-color: rgba(187, 187, 187, 0.11);
		overflow: hidden;
		white-space: nowrap;
	}

	.station-card__pile-type {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		width: 34rpx;
		height: 34rpx;
		color: #FFFFFF;
		font-size: 22rpx;
		font-weight: 600;
		line-height: 1;
	}

	.station-card__pile-count {
		display: flex;
		align-items: center;
		padding: 0 8rpx;
		font-size: 22rpx;
		font-weight: 600;
		line-height: 1;
	}

	.station-card__pile--slow .station-card__pile-type {
		background-color: #2DC863;
	}

	.station-card__pile--slow .station-card__pile-count {
		color: #2DC863;
	}

	.station-card__pile--fast .station-card__pile-type {
		background-color: #ED5904;
	}

	.station-card__pile--fast .station-card__pile-count {
		color: #ED5904;
	}

	.station-card__pile--speeding .station-card__pile-type {
		background-color: #FF2E20;
	}

	.station-card__pile--speeding .station-card__pile-count {
		color: #FF2E20;
	}
</style>
