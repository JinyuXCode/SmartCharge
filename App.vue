<script>
	import { refreshUserLocation } from './services/location.js'

	export default {
		onLaunch: function() {
			console.log('App Launch')
		},
		onShow: function() {
			console.log('App Show')
			refreshUserLocation()
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	page {
		--smart-bg-color: #0A0E1A;
		--smart-card-color: #111827;
		--smart-border-color: #1E3A5F;
		--smart-text-color: #F8FAFC;
		--smart-text-secondary: #94A3B8;

		min-height: 100vh;
		background-color: var(--smart-bg-color);
		color: var(--smart-text-color);
	}

	/* #ifdef MP-WEIXIN */
	::-webkit-scrollbar:horizontal {
		display: none;
		width: 0;
		height: 0;
	}
	/* #endif */

	/* #ifdef MP-ALIPAY */
	scroll-view::-webkit-scrollbar,
	scroll-view ::-webkit-scrollbar,
	scroll-view *::-webkit-scrollbar,
	.a-scroll-view-internal-scroll-x::-webkit-scrollbar,
	.a-scroll-view-internal-scroll-x ::-webkit-scrollbar,
	.a-scroll-view-internal-scroll-x *::-webkit-scrollbar,
	.station-filters::-webkit-scrollbar,
	.station-filters ::-webkit-scrollbar,
	.station-filters *::-webkit-scrollbar {
		display: none !important;
		width: 0 !important;
		height: 0 !important;
		color: transparent !important;
		background: transparent !important;
	}

	scroll-view::-webkit-scrollbar-thumb,
	scroll-view ::-webkit-scrollbar-thumb,
	.a-scroll-view-internal-scroll-x::-webkit-scrollbar-thumb,
	.a-scroll-view-internal-scroll-x ::-webkit-scrollbar-thumb,
	.station-filters::-webkit-scrollbar-thumb,
	.station-filters ::-webkit-scrollbar-thumb {
		display: none !important;
		width: 0 !important;
		height: 0 !important;
		background: transparent !important;
	}

	scroll-view::-webkit-scrollbar-track,
	scroll-view ::-webkit-scrollbar-track,
	scroll-view::-webkit-scrollbar-corner,
	scroll-view ::-webkit-scrollbar-corner,
	.a-scroll-view-internal-scroll-x::-webkit-scrollbar-track,
	.a-scroll-view-internal-scroll-x ::-webkit-scrollbar-track,
	.a-scroll-view-internal-scroll-x::-webkit-scrollbar-corner,
	.a-scroll-view-internal-scroll-x ::-webkit-scrollbar-corner {
		display: none !important;
		width: 0 !important;
		height: 0 !important;
		background: transparent !important;
	}
	/* #endif */

	.tab-placeholder {
		padding: 120rpx 32rpx 0;
		color: var(--smart-text-secondary);
		font-size: 28rpx;
		text-align: center;
	}
</style>
