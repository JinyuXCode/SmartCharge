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
				<station-card
					v-for="station in filteredStations"
					:key="station.id"
					:station="station"
					@select="openStationDetail"
				/>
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
				@markertap="selectMapStation"
				@callouttap="selectMapStation"
				@tap="clearMapStation"
			>
				<!-- #ifdef MP-WEIXIN -->
				<cover-view slot="callout">
					<cover-view
						v-for="station in mockStations"
						:key="station.id"
						:marker-id="station.id"
						class="index-map__callout"
						:class="{ 'index-map__callout--selected': selectedStation?.id === station.id }"
						@tap.stop="selectedStation = station"
					>
						<cover-view class="index-map__callout-shadow" />
						<cover-view class="index-map__callout-tip" />
						<cover-view class="index-map__callout-price">
							<cover-view>¥</cover-view>
							<cover-view class="index-map__callout-value">{{ station.price.toFixed(2) }}</cover-view>
							<cover-view>/度</cover-view>
						</cover-view>
					</cover-view>
				</cover-view>
				<!-- #endif -->
			</map>
		</view>
		<view class="index-bottom-nav">
			<view v-if="isMapView && selectedStation" class="index-map__station">
				<station-card :station="selectedStation" @select="openStationDetail" />
			</view>
			<bottom-nav current="home" />
		</view>
	</view>
</template>

<script setup>
	import { computed, nextTick, ref, watch } from 'vue'
	import { onPageScroll } from '@dcloudio/uni-app'
	import mockStations from '../../mock/stations.json'
	import { userLocation } from '../../services/location.js'

	const systemInfo = uni.getSystemInfoSync()
	const statusBarHeight = systemInfo.statusBarHeight || 0
	const headerHeight = statusBarHeight + uni.upx2px(112)
	const stationFiltersStickyThreshold = uni.upx2px(312)
	let navRightPadding = 0
	let menuButtonGap = 8
	let navContentTop = 0
	let listScrollTop = 0

	const initialMapScale = 14
	const targetMapScale = 16
	const isMapView = ref(false)
	const mapScale = ref(initialMapScale)
	const selectedStation = ref(null)
	const stationFilters = ['全部', '直流快充', '交流慢充', '仅看空闲', '3Km内', '价格最低']
	const activeStationFilter = ref(stationFilters[0])
	const stationFiltersFixed = ref(false)

	const filteredStations = computed(() => {
		switch (activeStationFilter.value) {
			case '直流快充':
				return mockStations.filter(({ piles }) => piles.fast[1] > 0 || piles.speeding[1] > 0)
			case '交流慢充':
				return mockStations.filter(({ piles }) => piles.slow[1] > 0)
			case '仅看空闲':
				return mockStations.filter(({ piles }) => Object.values(piles).some(([available]) => available > 0))
			case '3Km内':
				return mockStations.filter(station => Number.parseFloat(station.distance) <= 3)
			case '价格最低':
				return [...mockStations].sort((first, second) => first.price - second.price)
			default:
				return mockStations
		}
	})

	const stationLatitudes = mockStations.map(station => station.latitude)
	const stationLongitudes = mockStations.map(station => station.longitude)
	const south = Math.min(...stationLatitudes)
	const north = Math.max(...stationLatitudes)
	const west = Math.min(...stationLongitudes)
	const east = Math.max(...stationLongitudes)
	const stationMapCenter = { latitude: (south + north) / 2, longitude: (west + east) / 2 }
	const mapCenter = computed(() => userLocation.value ?? stationMapCenter)

	const stationMarkers = computed(() => mockStations.map(station => ({
		id: station.id,
		latitude: station.latitude,
		longitude: station.longitude,
		iconPath: '/static/index/point.png',
		width: 1,
		height: 1,
		// #ifdef MP-WEIXIN
		customCallout: {
			display: 'ALWAYS'
		},
		// #endif
		// #ifdef MP-ALIPAY
		label: {
			content: `¥${station.price.toFixed(2)}/度`,
			color: selectedStation.value?.id === station.id ? '#FFFFFF' : '#011E4F',
			bgColor: selectedStation.value?.id === station.id ? '#011E4F' : '#FFFFFF',
			fontSize: 12,
			borderRadius: 5,
			padding: 5
		}
		// #endif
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
		if (!mapVisible) {
			return
		}
		const zoomTimer = setInterval(() => {
			mapScale.value += 1
			if (mapScale.value === targetMapScale) {
				clearInterval(zoomTimer)
			}
		}, 180)
		onCleanup(() => clearInterval(zoomTimer))
	}, { flush: 'post' })

	function handleSearchTap() {
	}

	function selectMapStation(event) {
		const markerId = event.detail?.markerId ?? event.markerId
		selectedStation.value = mockStations.find(station => station.id === Number(markerId)) ?? null
	}

	function clearMapStation(event) {
		if ((event.detail?.markerId ?? event.markerId) == null) {
			selectedStation.value = null
		}
	}

	async function handleMapTap() {
		const scrollTop = listScrollTop
		selectedStation.value = null
		if (!isMapView.value) {
			mapScale.value = initialMapScale
		}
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

	function openStationDetail(id) {
		uni.navigateTo({ url: `/pages/siteDetail/siteDetail?id=${id}` })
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
		position: relative;
		z-index: 0;
		flex: 1;
		min-height: 0;
	}

	.index-map__canvas {
		display: block;
		width: 100%;
		height: 100%;
	}

	/* #ifdef MP-WEIXIN */
	.index-map__callout {
		position: relative;
		padding: 2px 3px 8px;
	}

	.index-map__callout-shadow {
		position: absolute;
		top: 3px;
		right: 2px;
		bottom: 6px;
		left: 2px;
		border-radius: 6px;
		background-color: rgba(1, 30, 79, 0.12);
		filter: blur(1px);
	}

	.index-map__callout-tip {
		position: absolute;
		bottom: 4px;
		left: 50%;
		width: 8px;
		height: 8px;
		margin-left: -4px;
		background-color: #FFFFFF;
		transform: rotate(45deg);
	}

	.index-map__callout-price {
		position: relative;
		display: flex;
		align-items: baseline;
		padding: 6px 8px;
		border-radius: 5px;
		background-color: #FFFFFF;
		color: #64748B;
		font-size: 10px;
		line-height: 12px;
		white-space: nowrap;
	}

	.index-map__callout-value {
		margin: 0 2px;
		color: #011E4F;
		font-size: 18px;
		font-weight: 700;
		line-height: 22px;
	}

	.index-map__callout--selected .index-map__callout-tip,
	.index-map__callout--selected .index-map__callout-price {
		background-color: #011E4F;
	}

	.index-map__callout--selected .index-map__callout-price,
	.index-map__callout--selected .index-map__callout-value {
		color: #FFFFFF;
	}
	/* #endif */

	.index-page--map .index-bottom-nav {
		position: fixed;
		right: 0;
		bottom: 0;
		left: 0;
		z-index: 10;
	}

	.index-map__station {
		position: absolute;
		right: 0;
		bottom: 100%;
		left: 0;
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
</style>
