import { shallowRef } from 'vue'

export const userLocation = shallowRef(null)

let locationPending = false

export async function refreshUserLocation() {
	if (locationPending) {
		return
	}
	locationPending = true
	try {
		const location = await uni.getLocation({ type: 'gcj02' })
		const latitude = Number(String(location.latitude).trim() || NaN)
		const longitude = Number(String(location.longitude).trim() || NaN)
		userLocation.value = Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180
			? { latitude, longitude }
			: null
	} catch {
		userLocation.value = null
	} finally {
		locationPending = false
	}
}
