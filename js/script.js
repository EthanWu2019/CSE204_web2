// --- 1. Checklist Toggle Logic ---
const checklistBtn = document.getElementById('checklist-toggle');
const checklistContent = document.getElementById('checklist-content');

checklistBtn.addEventListener('click', () => {
    checklistContent.classList.toggle('hidden');
    checklistBtn.classList.toggle('active');
});

// --- 2. Clock & Date ---
function updateTime() {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    document.getElementById('time').innerText = `${hours}:${minutes}`;

    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
    document.getElementById('date').innerText = now.toLocaleDateString('en-US', options);
}
setInterval(updateTime, 1000);
updateTime();

// --- 3. Google Search & Custom History Dropdown (Browser API: localStorage) ---
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const searchDropdown = document.getElementById('search-dropdown');

function renderSearchHistory() {
    const history = JSON.parse(localStorage.getItem('searchHistory')) || [];
    searchDropdown.innerHTML = '';
    
    if (history.length === 0) {
        searchDropdown.innerHTML = '<div class="dropdown-item" style="opacity:0.5">No recent searches</div>';
        return;
    }

    history.forEach(term => {
        const item = document.createElement('div');
        item.className = 'dropdown-item';
        item.innerText = term;
        item.addEventListener('mousedown', () => {
            searchInput.value = term;
            searchForm.dispatchEvent(new Event('submit'));
        });
        searchDropdown.appendChild(item);
    });
}

searchInput.addEventListener('focus', () => {
    renderSearchHistory();
    searchDropdown.classList.remove('hidden');
});

searchInput.addEventListener('blur', () => {
    // Delay hiding so mousedown on dropdown items can fire first
    setTimeout(() => searchDropdown.classList.add('hidden'), 150);
});

searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (query) {
        let history = JSON.parse(localStorage.getItem('searchHistory')) || [];
        // Remove duplicate if exists, then add to top
        history = history.filter(item => item !== query);
        history.unshift(query);
        if (history.length > 5) history.pop();
        localStorage.setItem('searchHistory', JSON.stringify(history));
        
        window.location.href = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    }
});

// --- 4. Bookmarks (Browser API: localStorage) ---
const bookmarksContainer = document.getElementById('bookmarks-container');
const addBookmarkBtn = document.getElementById('add-bookmark-btn');

function renderBookmarks() {
    const defaultBookmarks = [
        { name: 'Canvas', url: 'https://canvas.wustl.edu' },
        { name: 'GitHub', url: 'https://github.com' }
    ];
    const bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || defaultBookmarks;
    
    bookmarksContainer.innerHTML = '';
    bookmarks.forEach(bm => {
        const a = document.createElement('a');
        a.href = bm.url;
        a.className = 'glass-btn';
        a.innerText = bm.name;
        bookmarksContainer.appendChild(a);
    });
}

addBookmarkBtn.addEventListener('click', () => {
    const name = prompt('Enter website name:');
    const url = prompt('Enter URL (include https://):');
    if (name && url) {
        const bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || [];
        bookmarks.push({ name, url });
        localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
        renderBookmarks();
    }
});
renderBookmarks();

// --- 5. Advanced Weather Module (Browser API: Geolocation + Data API: Open-Meteo + Chart.js) ---
let weatherChartInstance = null;

async function fetchWeatherByCoords(lat, lon, locationName = "Current Location") {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("API Error");
        const data = await res.json();
        
        // Update Current Stats
        const current = data.current;
        document.getElementById('weather-current').innerHTML = `
            <div><strong>${locationName}</strong></div>
            <div>Temp: ${current.temperature_2m}°C</div>
            <div>Humidity: ${current.relative_humidity_2m}%</div>
            <div>Wind: ${current.wind_speed_10m} km/h</div>
        `;

        // Update Chart (Next 5 Days)
        const daily = data.daily;
        const labels = daily.time.slice(0, 5).map(dateStr => {
            const d = new Date(dateStr);
            return `${d.getMonth()+1}/${d.getDate()}`;
        });
        const maxTemps = daily.temperature_2m_max.slice(0, 5);
        const minTemps = daily.temperature_2m_min.slice(0, 5);

        renderWeatherChart(labels, maxTemps, minTemps);
    } catch (error) {
        document.getElementById('weather-current').innerHTML = `<span style="color: #ffcccc;">Error fetching weather data.</span>`;
    }
}

async function searchCityWeather(city) {
    try {
        document.getElementById('weather-current').innerHTML = 'Searching...';
        // Geocoding API to get coordinates
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
        const geoData = await geoRes.json();
        
        if (!geoData.results || geoData.results.length === 0) {
            document.getElementById('weather-current').innerHTML = `<span style="color: #ffcccc;">City not found.</span>`;
            return;
        }
        
        const target = geoData.results[0];
        fetchWeatherByCoords(target.latitude, target.longitude, `${target.name}, ${target.country_code}`);
    } catch (error) {
        document.getElementById('weather-current').innerHTML = `<span style="color: #ffcccc;">Search failed.</span>`;
    }
}

function renderWeatherChart(labels, maxTemps, minTemps) {
    const ctx = document.getElementById('weather-chart').getContext('2d');
    
    // Destroy previous chart instance if exists
    if (weatherChartInstance) {
        weatherChartInstance.destroy();
    }

    Chart.defaults.color = 'rgba(255, 255, 255, 0.8)';
    
    weatherChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Max °C',
                    data: maxTemps,
                    borderColor: 'rgba(255, 99, 132, 1)',
                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Min °C',
                    data: minTemps,
                    borderColor: 'rgba(54, 162, 235, 1)',
                    backgroundColor: 'rgba(54, 162, 235, 0.2)',
                    tension: 0.3,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: { grid: { color: 'rgba(255, 255, 255, 0.1)' } },
                y: { grid: { color: 'rgba(255, 255, 255, 0.1)' } }
            }
        }
    });
}

// Geolocation Fallback Logic
if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
        (position) => fetchWeatherByCoords(position.coords.latitude, position.coords.longitude),
        (error) => {
            // Fallback to St. Louis if permission denied
            fetchWeatherByCoords(38.627, -90.199, "St. Louis (Default)");
        }
    );
} else {
    fetchWeatherByCoords(38.627, -90.199, "St. Louis (Default)");
}

// City Search Event Listener
document.getElementById('city-search-btn').addEventListener('click', () => {
    const city = document.getElementById('city-input').value.trim();
    if (city) searchCityWeather(city);
});

// --- 6. Market Data (Data API: Finnhub Real S&P 500 ETF Data) ---
async function fetchMarketData() {
    try {
        // Using SPY (S&P 500 ETF) via public free key for Finnhub
        const res = await fetch('https://finnhub.io/api/v1/quote?symbol=SPY&token=cbr2r2aad3i97ea6uqeg');
        if (!res.ok) throw new Error("API Limit");
        const data = await res.json();
        
        // c = Current price, d = Change, dp = Percent change
        const currentPrice = data.c.toFixed(2);
        const change = data.d.toFixed(2);
        const percentChange = data.dp.toFixed(2);
        
        const color = change >= 0 ? '#4caf50' : '#ff5252';
        const sign = change > 0 ? '+' : '';
        
        document.getElementById('market-data').innerHTML = `
            <div style="font-size: 2rem; font-weight: bold; margin-bottom: 5px;">$${currentPrice}</div>
            <div style="color: ${color}; font-size: 1.1rem;">
                ${sign}${change} (${sign}${percentChange}%)
            </div>
            <div style="font-size: 0.8rem; opacity: 0.7; margin-top: 5px;">Real-time SPY Tracker</div>
        `;
    } catch (error) {
        document.getElementById('market-data').innerHTML = `<span style="color: #ffcccc;">Could not load market data.</span>`;
    }
}
fetchMarketData();

// --- 7. Exchange Rates (Data API: Frankfurter) ---
async function fetchExchangeRate() {
    try {
        const res = await fetch('https://api.frankfurter.app/latest?from=USD&to=CNY,EUR,GBP');
        if (!res.ok) throw new Error("API Error");
        const data = await res.json();
        
        document.getElementById('exchange-data').innerHTML = `
            <div style="margin-bottom: 5px;">1 USD = ${data.rates.CNY} <strong>CNY</strong></div>
            <div style="margin-bottom: 5px;">1 USD = ${data.rates.EUR} <strong>EUR</strong></div>
            <div style="margin-bottom: 5px;">1 USD = ${data.rates.GBP} <strong>GBP</strong></div>
        `;
    } catch (error) {
        document.getElementById('exchange-data').innerHTML = `<span style="color: #ffcccc;">Could not load exchange rates.</span>`;
    }
}
fetchExchangeRate();