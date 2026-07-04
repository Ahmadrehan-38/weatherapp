(function(){
	const $ = sel => document.querySelector(sel)

	const cityInput = $('#city-input')
	const searchBtn = $('#search-btn')
	const unitToggle = $('#unit-toggle')
	const weatherCard = $('#weather-card')
	const locName = $('#loc-name')
	const weatherIcon = $('#weather-icon')
	const tempEl = $('#temp')
	const unitsEl = $('#units')
	const descEl = $('#description')
	const windEl = $('#wind')
	const windDirEl = $('#wind-dir')
	const timeEl = $('#time')
	const coordsEl = $('#coords')
	const statusEl = $('#status')

	let lastWeather = null
	let useF = false

	function setStatus(msg){
		statusEl.textContent = msg || ''
	}

	function weatherCodeToIcon(code){
		if(code === 0) return {icon:'☀️', text:'Clear sky'}
		if(code === 1 || code === 2) return {icon:'⛅', text:'Partly cloudy'}
		if(code === 3) return {icon:'☁️', text:'Overcast'}
		if(code === 45 || code === 48) return {icon:'🌫️', text:'Fog'}
		if([51,53,55].includes(code)) return {icon:'🌦️', text:'Drizzle'}
		if([56,57].includes(code)) return {icon:'🌧️', text:'Freezing drizzle'}
		if([61,63,65].includes(code)) return {icon:'🌧️', text:'Rain'}
		if([66,67].includes(code)) return {icon:'🌧️', text:'Freezing rain'}
		if([71,73,75,77,85,86].includes(code)) return {icon:'❄️', text:'Snow'}
		if([80,81,82].includes(code)) return {icon:'🌦️', text:'Rain showers'}
		if(code === 95) return {icon:'⛈️', text:'Thunderstorm'}
		if(code === 96 || code === 99) return {icon:'🌩️', text:'Thunderstorm with hail'}
		return {icon:'❔', text:'Unknown'}
	}

	function degToCompass(num){
		const val = Math.floor((num / 22.5) + 0.5)
		const arr = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW']
		return arr[(val % 16)]
	}

	function cToF(c){return (c * 9/5) + 32}

	function render(){
		if(!lastWeather) return
		const w = lastWeather
		const temp = useF ? Math.round(cToF(w.temperature)) : Math.round(w.temperature)
		tempEl.textContent = temp
		unitsEl.textContent = useF ? '°F' : '°C'
		const info = weatherCodeToIcon(w.weathercode)
		weatherIcon.textContent = info.icon
		descEl.textContent = info.text
		windEl.textContent = w.windspeed + ' m/s'
		windDirEl.textContent = degToCompass(w.winddirection) + ' (' + Math.round(w.winddirection) + '°)'
		timeEl.textContent = w.time
		coordsEl.textContent = `${w.latitude.toFixed(3)}, ${w.longitude.toFixed(3)}`
		weatherCard.classList.remove('hidden')
	}

	async function fetchGeocode(place){
		const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1`;
		const res = await fetch(url)
		if(!res.ok) throw new Error('Geocoding failed')
		const data = await res.json()
		if(!data.results || data.results.length === 0) throw new Error('Location not found')
		return data.results[0]
	}

	async function fetchWeather(lat, lon){
		const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`;
		const res = await fetch(url)
		if(!res.ok) throw new Error('Weather fetch failed')
		const data = await res.json()
		if(!data.current_weather) throw new Error('No current weather')
		return Object.assign({}, data.current_weather, {latitude: lat, longitude: lon})
	}

	async function doSearch(){
		const q = cityInput.value.trim()
		if(!q) return
		setStatus('Searching...')
		try{
			const place = await fetchGeocode(q)
			locName.textContent = place.name + (place.country ? (', ' + place.country) : '')
			const weather = await fetchWeather(place.latitude, place.longitude)
			lastWeather = weather
			render()
			setStatus('')
			// mark todo step as completed locally (UI only)
		}catch(err){
			setStatus(err.message)
			console.error(err)
		}
	}

	searchBtn.addEventListener('click', doSearch)
	cityInput.addEventListener('keydown', e => { if(e.key === 'Enter') doSearch() })
	unitToggle.addEventListener('change', e => { useF = e.target.checked; render() })

	// Try to load a default city
	const defaultCity = 'New York'
	cityInput.value = defaultCity
	doSearch()

})();

