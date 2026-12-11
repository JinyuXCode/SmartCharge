<template>
	<view class="station-card" aria-role="button" @tap="$emit('select', station.id)">
		<view class="station-card__header">
			<view class="station-card__title-row">
				<image class="station-card__title-icon" src="/static/index/icon.png" mode="aspectFit" />
				<text class="station-card__title">{{ station.name }}</text>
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
</template>

<script setup>
	defineProps({
		station: {
			type: Object,
			required: true
		}
	})
	defineEmits(['select'])
</script>

<style scoped>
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
		background-color: var(--station-pile-background);
		color: #FFFFFF;
		font-size: 22rpx;
		font-weight: 600;
		line-height: 1;
	}

	.station-card__pile-count {
		display: flex;
		align-items: center;
		padding: 0 8rpx;
		color: var(--station-pile-count-color);
		font-size: 22rpx;
		font-weight: 600;
		line-height: 1;
	}

	.station-card__pile--slow {
		--station-pile-background: #2FC365;
		--station-pile-count-color: #167A39;
	}

	.station-card__pile--fast {
		--station-pile-background: #FF6912;
		--station-pile-count-color: #B34600;
	}

	.station-card__pile--speeding {
		--station-pile-background: #FF2E20;
		--station-pile-count-color: #C8231C;
	}
</style>
