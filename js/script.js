// --- 1. Global Click & Toggles (Checklist, Profile, Spotify) ---
const checklistBtn = document.getElementById('checklist-toggle');
const checklistContent = document.getElementById('checklist-content');
const profileBtn = document.getElementById('profile-toggle');
const profileContent = document.getElementById('profile-content');
const spotifyBtn = document.getElementById('spotify-btn');
const spotifyOverlay = document.getElementById('spotify-overlay');
const bttBtn = document.getElementById('btt-btn');

checklistBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    checklistContent.classList.toggle('hidden');
    checklistBtn.classList.toggle('active');
    profileContent.classList.add('hidden');
    profileBtn.classList.remove('active');
});

profileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    profileContent.classList.toggle('hidden');
    profileBtn.classList.toggle('active');
    checklistContent.classList.add('hidden');
    checklistBtn.classList.remove('active');
});

spotifyBtn.addEventListener('click', () => {
    spotifyOverlay.classList.remove('hidden');
});

document.addEventListener('click', (e) => {
    // Hide Checklists
    if (!checklistContent.contains(e.target) && e.target !== checklistBtn) {
        checklistContent.classList.add('hidden');
        checklistBtn.classList.remove('active');
    }
    // Hide Profile
    if (!profileContent.contains(e.target) && e.target !== profileBtn) {
        profileContent.classList.add('hidden');
        profileBtn.classList.remove('active');
    }
    // Hide Spotify
    if (e.target === spotifyOverlay) {
        spotifyOverlay.classList.add('hidden');
    }
});

// --- 2. Scroll Listener for Back to Top ---
window.addEventListener('scroll', () => {
    if (window.scrollY > window.innerHeight) {
        bttBtn.classList.remove('hidden');
    } else {
        bttBtn.classList.add('hidden');
    }
});

bttBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// --- 3. Clock & Date ---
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

// --- 4. Google Search ---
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
    setTimeout(() => searchDropdown.classList.add('hidden'), 200);
});

searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (query) {
        let history = JSON.parse(localStorage.getItem('searchHistory')) || [];
        history = history.filter(item => item !== query);
        history.unshift(query);
        if (history.length > 5) history.pop();
        localStorage.setItem('searchHistory', JSON.stringify(history));
        window.location.href = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    }
});

// --- 5. Bookmarks ---
const bookmarksContainer = document.getElementById('bookmarks-container');
const addBookmarkBtn = document.getElementById('add-bookmark-btn');
const bookmarkForm = document.getElementById('bookmark-form');
const bmSaveBtn = document.getElementById('bm-save-btn');
const bmCancelBtn = document.getElementById('bm-cancel-btn');

function renderBookmarks() {
    const defaultBookmarks = [
        { name: 'Canvas', url: 'https://canvas.wustl.edu' },
        { name: 'GitHub', url: 'https://github.com' }
    ];
    const bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || defaultBookmarks;
    
    bookmarksContainer.innerHTML = '';
    bookmarks.forEach((bm, index) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'bookmark-item';
        wrapper.innerHTML = `
            <a href="${bm.url}" class="glass-btn small-btn">${bm.name}</a>
            <button class="delete-bm-btn" data-index="${index}">×</button>
        `;
        bookmarksContainer.appendChild(wrapper);
    });

    document.querySelectorAll('.delete-bm-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = e.target.getAttribute('data-index');
            bookmarks.splice(idx, 1);
            localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
            renderBookmarks();
        });
    });
}

addBookmarkBtn.addEventListener('click', () => {
    bookmarkForm.classList.remove('hidden');
    addBookmarkBtn.classList.add('hidden');
});

bmCancelBtn.addEventListener('click', () => {
    bookmarkForm.classList.add('hidden');
    addBookmarkBtn.classList.remove('hidden');
});

bmSaveBtn.addEventListener('click', () => {
    const name = document.getElementById('bm-name-input').value.trim();
    let url = document.getElementById('bm-url-input').value.trim();
    
    if (name && url) {
        if (!url.startsWith('http')) url = 'https://' + url;
        const bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || [];
        bookmarks.push({ name, url });
        localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
        
        document.getElementById('bm-name-input').value = '';
        document.getElementById('bm-url-input').value = '';
        bookmarkForm.classList.add('hidden');
        addBookmarkBtn.classList.remove('hidden');
        renderBookmarks();
    }
});
renderBookmarks();

// --- 6. Weather ---
let weatherChartInstance = null;
const cityInput = document.getElementById('city-input');
const cityDropdown = document.getElementById('city-dropdown');
let cityDebounce;

async function fetchWeatherByCoords(lat, lon, locationName) {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("API Error");
        const data = await res.json();
        
        const current = data.current;
        document.getElementById('weather-current').innerHTML = `
            <div><strong>${locationName}</strong></div>
            <div>Temp: ${current.temperature_2m}°C</div>
            <div>Hum: ${current.relative_humidity_2m}%</div>
            <div>Wind: ${current.wind_speed_10m} km/h</div>
        `;

        const daily = data.daily;
        const labels = daily.time.slice(0, 5).map(dStr => new Date(dStr).getDate() + '/' + (new Date(dStr).getMonth()+1));
        
        renderWeatherChart(labels, daily.temperature_2m_max.slice(0, 5), daily.temperature_2m_min.slice(0, 5));
    } catch (error) {
        document.getElementById('weather-current').innerHTML = `<span style="color:#ffcccc;">Error fetching weather.</span>`;
    }
}

function renderWeatherChart(labels, maxTemps, minTemps) {
    const ctx = document.getElementById('weather-chart').getContext('2d');
    if (weatherChartInstance) weatherChartInstance.destroy();
    Chart.defaults.color = 'rgba(255, 255, 255, 0.8)';
    
    weatherChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                { label: 'Max °C', data: maxTemps, borderColor: '#ff6384', backgroundColor: 'rgba(255,99,132,0.2)', tension: 0.3, fill: true },
                { label: 'Min °C', data: minTemps, borderColor: '#36a2eb', backgroundColor: 'rgba(54,162,235,0.2)', tension: 0.3, fill: true }
            ]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
}

cityInput.addEventListener('input', (e) => {
    clearTimeout(cityDebounce);
    const query = e.target.value.trim();
    if (query.length < 2) {
        cityDropdown.classList.add('hidden');
        return;
    }
    cityDebounce = setTimeout(async () => {
        try {
            const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5`);
            const data = await res.json();
            cityDropdown.innerHTML = '';
            
            if (data.results) {
                data.results.forEach(city => {
                    const div = document.createElement('div');
                    div.className = 'dropdown-item';
                    div.innerText = `${city.name}, ${city.admin1 || ''} ${city.country_code}`;
                    div.addEventListener('mousedown', () => {
                        cityInput.value = '';
                        cityDropdown.classList.add('hidden');
                        fetchWeatherByCoords(city.latitude, city.longitude, city.name);
                    });
                    cityDropdown.appendChild(div);
                });
                cityDropdown.classList.remove('hidden');
            }
        } catch(err) { console.error(err); }
    }, 400);
});

cityInput.addEventListener('blur', () => { setTimeout(() => cityDropdown.classList.add('hidden'), 200); });

if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
        pos => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude, "Current Location"),
        err => fetchWeatherByCoords(38.627, -90.199, "St. Louis (Default)")
    );
} else {
    fetchWeatherByCoords(38.627, -90.199, "St. Louis (Default)");
}

// --- 7. Widgets Fetch Functions with Refresh Hooks ---
async function fetchExchangeRate() {
    try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD');
        const data = await res.json();
        document.getElementById('exchange-data').innerHTML = `
            <div style="margin-bottom: 5px;">1 USD = ${data.rates.CNY.toFixed(2)} <strong>CNY</strong></div>
            <div style="margin-bottom: 5px;">1 USD = ${data.rates.EUR.toFixed(2)} <strong>EUR</strong></div>
            <div style="margin-bottom: 5px;">1 USD = ${data.rates.GBP.toFixed(2)} <strong>GBP</strong></div>
        `;
    } catch (error) { document.getElementById('exchange-data').innerHTML = `Error`; }
}
fetchExchangeRate();

function fetchQuote() {
    document.getElementById('quote-data').innerHTML = 'Loading...';
    fetch('https://cse2004.com/api/quotes/random')
        .then(r => r.json())
        .then(data => {
            document.getElementById('quote-data').innerHTML = `
                <p style="font-style: italic; margin-bottom: 10px;">"${data.text}"</p>
                <p style="text-align: right; font-weight: bold; font-size: 0.9rem;">- ${data.author}</p>
            `;
        }).catch(() => document.getElementById('quote-data').innerHTML = 'Error');
}
document.getElementById('refresh-quote').addEventListener('click', fetchQuote);
fetchQuote();

function fetchCatFact() {
    document.getElementById('cat-data').innerHTML = 'Loading...';
    fetch('https://catfact.ninja/fact')
        .then(r => r.json())
        .then(data => {
            document.getElementById('cat-data').innerHTML = `<p style="font-size: 0.95rem;">${data.fact}</p>`;
        }).catch(() => document.getElementById('cat-data').innerHTML = 'Error');
}
document.getElementById('refresh-cat').addEventListener('click', fetchCatFact);
fetchCatFact();

function fetchJoke() {
    document.getElementById('joke-data').innerHTML = 'Loading...';
    fetch('https://official-joke-api.appspot.com/random_joke')
        .then(r => r.json())
        .then(data => {
            document.getElementById('joke-data').innerHTML = `
                <p style="margin-bottom: 8px; font-size: 0.95rem;"><strong>Q:</strong> ${data.setup}</p>
                <p style="font-size: 0.95rem;"><strong>A:</strong> ${data.punchline}</p>
            `;
        }).catch(() => document.getElementById('joke-data').innerHTML = 'Error');
}
document.getElementById('refresh-joke').addEventListener('click', fetchJoke);
fetchJoke();

function fetchAdvice() {
    document.getElementById('advice-data').innerHTML = 'Loading...';
    fetch('https://api.adviceslip.com/advice')
        .then(r => r.json())
        .then(data => {
            document.getElementById('advice-data').innerHTML = `<p style="font-style: italic; font-size: 0.95rem;">"${data.slip.advice}"</p>`;
        }).catch(() => document.getElementById('advice-data').innerHTML = 'Error');
}
document.getElementById('refresh-advice').addEventListener('click', fetchAdvice);
fetchAdvice();

fetch('https://dog.ceo/api/breeds/image/random')
    .then(r => r.json())
    .then(data => {
        document.getElementById('dog-data').innerHTML = `<img src="${data.message}" alt="Random Dog">`;
    }).catch(() => document.getElementById('dog-data').innerHTML = 'Error');

document.getElementById('agify-btn').addEventListener('click', async () => {
    const name = document.getElementById('agify-input').value.trim();
    if (!name) return;
    document.getElementById('agify-data').innerText = 'Guessing...';
    try {
        const res = await fetch(`https://api.agify.io?name=${encodeURIComponent(name)}`);
        const data = await res.json();
        document.getElementById('agify-data').innerHTML = `People named <strong>${data.name}</strong> are typically around <strong>${data.age}</strong> years old.`;
    } catch (err) { document.getElementById('agify-data').innerText = 'Error'; }
});

async function fetchISS() {
    try {
        const res = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
        const data = await res.json();
        document.getElementById('iss-data').innerHTML = `
            <p style="font-size: 0.9rem;"><strong>Lat:</strong> ${data.latitude.toFixed(4)}</p>
            <p style="font-size: 0.9rem;"><strong>Lon:</strong> ${data.longitude.toFixed(4)}</p>
            <p style="font-size: 0.9rem;"><strong>Vel:</strong> ${Math.round(data.velocity)} km/h</p>
            <p style="font-size: 0.9rem;"><strong>Alt:</strong> ${Math.round(data.altitude)} km</p>
        `;
    } catch (err) { document.getElementById('iss-data').innerText = 'Error tracking ISS'; }
}
fetchISS();
setInterval(fetchISS, 10000);

document.getElementById('wolfram-btn').addEventListener('click', async () => {
    const query = document.getElementById('wolfram-input').value.trim();
    if (!query) return;
    document.getElementById('wolfram-data').innerText = 'Calculating...';
    try {
        const res = await fetch(`https://cse2004.com/api/wolfram?i=${encodeURIComponent(query)}`);
        const text = await res.text();
        document.getElementById('wolfram-data').innerText = text || "No explicit answer found.";
    } catch (err) { document.getElementById('wolfram-data').innerText = 'Error contacting Wolfram.'; }
});