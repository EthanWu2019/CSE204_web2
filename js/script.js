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
    document.body.classList.add('no-scroll');
});

document.addEventListener('click', (e) => {
    if (!checklistContent.contains(e.target) && e.target !== checklistBtn) {
        checklistContent.classList.add('hidden');
        checklistBtn.classList.remove('active');
    }
    if (!profileContent.contains(e.target) && e.target !== profileBtn) {
        profileContent.classList.add('hidden');
        profileBtn.classList.remove('active');
    }
    if (e.target === spotifyOverlay) {
        spotifyOverlay.classList.add('hidden');
        document.body.classList.remove('no-scroll');
    }
});

window.addEventListener('scroll', () => {
    if (window.scrollY > window.innerHeight * 0.5) {
        bttBtn.classList.remove('hidden');
    } else {
        bttBtn.classList.add('hidden');
    }
});

bttBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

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

const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const searchDropdown = document.getElementById('search-dropdown');

function renderSearchHistory() {
    let history = JSON.parse(localStorage.getItem('searchHistory')) || [];
    searchDropdown.innerHTML = '';
    
    if (history.length === 0) {
        searchDropdown.innerHTML = '<div class="dropdown-item" style="opacity:0.5; text-align:center;">No recent searches</div>';
        return;
    }

    history.forEach((term, index) => {
        const item = document.createElement('div');
        item.className = 'history-item-container';
        
        const textSpan = document.createElement('span');
        textSpan.className = 'history-text';
        textSpan.innerText = term;
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-history-btn';
        deleteBtn.innerText = '×';
        
        textSpan.addEventListener('mousedown', () => {
            searchInput.value = term;
            searchForm.dispatchEvent(new Event('submit'));
        });
        
        deleteBtn.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            history.splice(index, 1);
            localStorage.setItem('searchHistory', JSON.stringify(history));
            renderSearchHistory();
        });
        
        item.appendChild(textSpan);
        item.appendChild(deleteBtn);
        searchDropdown.appendChild(item);
    });

    const clearBtn = document.createElement('div');
    clearBtn.className = 'clear-all-btn';
    clearBtn.innerText = 'Clear All History';
    clearBtn.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        localStorage.setItem('searchHistory', JSON.stringify([]));
        renderSearchHistory();
    });
    searchDropdown.appendChild(clearBtn);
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
            <a href="${bm.url}" class="glass-btn small-btn add-btn-glass">${bm.name}</a>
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


let weatherChartInstance = null;
const cityInput = document.getElementById('city-input');
const cityDropdown = document.getElementById('city-dropdown');
let cityDebounce;

async function fetchWeatherByCoords(lat, lon, locationName) {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&past_days=1`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("API Error");
        const data = await res.json();
        
        const current = data.current;
        document.getElementById('weather-current').innerHTML = `
            <div>${locationName}</div>
            <div>Temp: ${current.temperature_2m}°C</div>
            <div>Hum: ${current.relative_humidity_2m}%</div>
            <div>Wind: ${current.wind_speed_10m} km/h</div>
        `;

        const daily = data.daily;
        const targetDates = daily.time.slice(0, 5);
        const maxTemps = daily.temperature_2m_max.slice(0, 5);
        const minTemps = daily.temperature_2m_min.slice(0, 5);

        const todayDate = new Date();
        todayDate.setHours(0, 0, 0, 0);

        const labels = targetDates.map(dStr => {
            const dateObj = new Date(dStr + 'T00:00:00');
            const diffTime = dateObj - todayDate;
            const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays === -1) return 'Yesterday';
            if (diffDays === 0) return 'Today';
            if (diffDays === 1) return 'Tomorrow';
            return `${dateObj.getMonth() + 1}/${dateObj.getDate()}`;
        });
        
        renderWeatherChart(labels, maxTemps, minTemps);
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


async function fetchVisitorInfo() {
    const visitorData = document.getElementById('visitor-data');
    visitorData.innerHTML = 'Gathering data...';
    
    const ua = navigator.userAgent;
    let browser = "Unknown";
    if (ua.includes("Firefox")) browser = "Firefox";
    else if (ua.includes("Chrome")) browser = "Chrome";
    else if (ua.includes("Safari")) browser = "Safari";
    else if (ua.includes("Edge")) browser = "Edge";
    
    let os = "Unknown";
    if (ua.includes("Win")) os = "Windows";
    else if (ua.includes("Mac")) os = "MacOS";
    else if (ua.includes("Linux")) os = "Linux";
    else if (ua.includes("Android")) os = "Android";
    else if (ua.includes("like Mac")) os = "iOS";

    const screenRes = window.screen.width + "x" + window.screen.height;
    const lang = navigator.language;

    try {
        const res = await fetch('https://ipapi.co/json/');
        const data = await res.json();
        
        visitorData.innerHTML = `
            <div style="font-size: 0.85rem; line-height: 1.4;">
                <div>IP: ${data.ip}</div>
                <div>Loc: ${data.city}, ${data.region}, ${data.country_name}</div>
                <div>ISP: ${data.org}</div>
                <div style="margin-top: 5px; border-top: 1px solid rgba(255,255,255,0.2); padding-top: 5px;">
                    <div>OS: ${os}</div>
                    <div>Browser: ${browser}</div>
                    <div>Screen: ${screenRes}</div>
                    <div>Lang: ${lang}</div>
                </div>
            </div>
        `;
    } catch (err) {
        visitorData.innerHTML = `
            <div style="font-size: 0.85rem; line-height: 1.4;">
                <div>IP/Loc: Blocked or Error</div>
                <div style="margin-top: 5px; border-top: 1px solid rgba(255,255,255,0.2); padding-top: 5px;">
                    <div>OS: ${os}</div>
                    <div>Browser: ${browser}</div>
                    <div>Screen: ${screenRes}</div>
                    <div>Lang: ${lang}</div>
                </div>
            </div>
        `;
    }
}
document.getElementById('refresh-visitor').addEventListener('click', fetchVisitorInfo);
fetchVisitorInfo();


const stickyNote = document.getElementById('sticky-note-text');
const clearNoteBtn = document.getElementById('clear-note');
stickyNote.value = localStorage.getItem('stickyNoteText') || '';

stickyNote.addEventListener('input', () => {
    localStorage.setItem('stickyNoteText', stickyNote.value);
});

clearNoteBtn.addEventListener('click', () => {
    stickyNote.value = '';
    localStorage.removeItem('stickyNoteText');
});


async function fetchExchangeRate() {
    try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD');
        const data = await res.json();
        document.getElementById('exchange-data').innerHTML = `
            <div style="margin-bottom: 5px;">1 USD = ${data.rates.CNY.toFixed(2)} CNY</div>
            <div style="margin-bottom: 5px;">1 USD = ${data.rates.EUR.toFixed(2)} EUR</div>
            <div style="margin-bottom: 5px;">1 USD = ${data.rates.GBP.toFixed(2)} GBP</div>
        `;
    } catch (error) { document.getElementById('exchange-data').innerHTML = `Error`; }
}
fetchExchangeRate();


function updateBattery() {
    if (navigator.getBattery) {
        navigator.getBattery().then(battery => {
            const level = Math.round(battery.level * 100);
            const status = battery.charging ? "Charging" : "Discharging";
            document.getElementById('battery-data').innerHTML = `
                <div style="font-size: 1.5rem; font-weight: bold; margin-bottom: 5px;">${level}%</div>
                <div>Status: ${status}</div>
            `;
            battery.addEventListener('levelchange', updateBattery);
            battery.addEventListener('chargingchange', updateBattery);
        });
    } else {
        document.getElementById('battery-data').innerHTML = "Battery API not supported.";
    }
}
document.getElementById('refresh-battery').addEventListener('click', updateBattery);
updateBattery();


document.getElementById('github-btn').addEventListener('click', async () => {
    const user = document.getElementById('github-input').value.trim();
    if (!user) return;
    document.getElementById('github-data').innerHTML = 'Searching...';
    try {
        const res = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        document.getElementById('github-data').innerHTML = `
            <div style="display: flex; gap: 15px; align-items: center;">
                <img src="${data.avatar_url}" style="width: 50px; height: 50px; border-radius: 50%;" alt="Avatar">
                <div>
                    <div style="font-weight: bold;">${data.name || data.login}</div>
                    <div style="font-size: 0.85rem; opacity: 0.8;">Repos: ${data.public_repos}</div>
                </div>
            </div>
            <div style="font-size: 0.85rem; margin-top: 10px; opacity: 0.9;">${data.bio || 'No bio available.'}</div>
        `;
    } catch (err) {
        document.getElementById('github-data').innerHTML = 'User not found.';
    }
});


function fetchQuote() {
    document.getElementById('quote-data').innerHTML = 'Loading...';
    fetch('https://cse2004.com/api/quotes/random')
        .then(r => r.json())
        .then(data => {
            document.getElementById('quote-data').innerHTML = `
                <p style="font-style: italic; margin-bottom: 10px;">"${data.text}"</p>
                <p style="text-align: right; font-size: 0.9rem;">- ${data.author}</p>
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
                <p style="margin-bottom: 8px; font-size: 0.95rem;">Q: ${data.setup}</p>
                <p style="font-size: 0.95rem;">A: ${data.punchline}</p>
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


function fetchTrivia() {
    document.getElementById('trivia-data').innerHTML = 'Loading...';
    fetch('https://opentdb.com/api.php?amount=1')
        .then(r => r.json())
        .then(data => {
            const q = data.results[0];
            document.getElementById('trivia-data').innerHTML = `
                <p style="font-size: 0.95rem; margin-bottom: 10px;">${q.question}</p>
                <button id="show-trivia-ans" class="glass-btn small-btn">Show Answer</button>
                <p id="trivia-ans-text" class="hidden" style="margin-top: 10px; color: #a8ffb2;">${q.correct_answer}</p>
            `;
            document.getElementById('show-trivia-ans').addEventListener('click', (e) => {
                e.target.classList.add('hidden');
                document.getElementById('trivia-ans-text').classList.remove('hidden');
            });
        }).catch(() => document.getElementById('trivia-data').innerHTML = 'Error');
}
document.getElementById('refresh-trivia').addEventListener('click', fetchTrivia);
fetchTrivia();


function fetchDog() {
    document.getElementById('dog-data').innerHTML = 'Loading...';
    fetch('https://dog.ceo/api/breeds/image/random')
        .then(r => r.json())
        .then(data => {
            document.getElementById('dog-data').innerHTML = `<img src="${data.message}" alt="Random Dog">`;
        }).catch(() => document.getElementById('dog-data').innerHTML = 'Error');
}
document.getElementById('refresh-dog').addEventListener('click', fetchDog);
fetchDog();


function fetchPokemon() {
    document.getElementById('pokemon-data').innerHTML = 'Catching...';
    const randomId = Math.floor(Math.random() * 1010) + 1;
    fetch(`https://pokeapi.co/api/v2/pokemon/${randomId}`)
        .then(r => r.json())
        .then(data => {
            const name = data.name.charAt(0).toUpperCase() + data.name.slice(1);
            document.getElementById('pokemon-data').innerHTML = `
                <img src="${data.sprites.front_default}" alt="${name}" style="width: 120px; height: 120px; filter: drop-shadow(0 0 10px rgba(255,255,255,0.5));">
                <div style="font-size: 1.1rem; margin-top: -10px;">${name}</div>
            `;
        }).catch(() => document.getElementById('pokemon-data').innerHTML = 'Error');
}
document.getElementById('refresh-pokemon').addEventListener('click', fetchPokemon);
fetchPokemon();


document.getElementById('yesno-btn').addEventListener('click', async () => {
    const q = document.getElementById('yesno-input').value.trim();
    if (!q) return;
    document.getElementById('yesno-data').innerHTML = 'Thinking...';
    try {
        const res = await fetch('https://yesno.wtf/api');
        const data = await res.json();
        const answerText = data.answer.toUpperCase();
        document.getElementById('yesno-data').innerHTML = `
            <div style="font-size: 1.5rem; margin-bottom: 5px;">${answerText}</div>
            <img src="${data.image}" alt="${data.answer}">
        `;
    } catch (err) {
        document.getElementById('yesno-data').innerText = 'Error';
    }
});


document.getElementById('agify-btn').addEventListener('click', async () => {
    const name = document.getElementById('agify-input').value.trim();
    if (!name) return;
    document.getElementById('agify-data').innerText = 'Guessing...';
    try {
        const res = await fetch(`https://api.agify.io?name=${encodeURIComponent(name)}`);
        const data = await res.json();
        document.getElementById('agify-data').innerHTML = `People named ${data.name} are typically around ${data.age} years old.`;
    } catch (err) { document.getElementById('agify-data').innerText = 'Error'; }
});


async function fetchISS() {
    try {
        const res = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
        const data = await res.json();
        document.getElementById('iss-data').innerHTML = `
            <p style="font-size: 0.9rem;">Lat: ${data.latitude.toFixed(4)}</p>
            <p style="font-size: 0.9rem;">Lon: ${data.longitude.toFixed(4)}</p>
            <p style="font-size: 0.9rem;">Vel: ${Math.round(data.velocity)} km/h</p>
            <p style="font-size: 0.9rem;">Alt: ${Math.round(data.altitude)} km</p>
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