// --- 1. Variables & Storage Tracking ---
let points = parseInt(localStorage.getItem('wellnessPoints')) || 0;
let streak = parseInt(localStorage.getItem('wellnessStreak')) || 0;
let completedDays = JSON.parse(localStorage.getItem('wellnessDays')) || [];
let currentDate = new Date();

// Quotes Arrays
const standardQuotes = ["You're doing amazing!", "Remember to stay hydrated!", "A small step is still progress.", "I'm so glad we're hanging out today!"];
const happyQuotes = ["Look at that streak!", "We are crushing these goals!", "Another day, another victory!", "You are a wellness machine!"];
const madQuotes = ["Hey! Where were you yesterday?", "You broke our streak!", "I was waiting all day for you...", "Don't let me down again."];

// --- 2. Core Functions ---

function saveData() {
    localStorage.setItem('wellnessPoints', points);
    localStorage.setItem('wellnessStreak', streak);
    localStorage.setItem('wellnessDays', JSON.stringify(completedDays));
    updateStats();
}

function updateStats() {
    document.getElementById('point-count').innerText = points;
    document.getElementById('streak-count').innerText = streak;
}

function updateCat(message) {
    const bubble = document.getElementById('cat-bubble');
    bubble.innerText = message;
    
    // Voice speech
    const speech = new SpeechSynthesisUtterance(message);
    window.speechSynthesis.speak(speech);
}

function petCat() {
    let quoteList = standardQuotes;
    if (streak > 2) quoteList = happyQuotes;
    if (streak === 0 && completedDays.length > 0) quoteList = madQuotes;
    
    const randomQuote = quoteList[Math.floor(Math.random() * quoteList.length)];
    updateCat(randomQuote);
}

// --- 3. Calendar Logic ---

function renderCalendar() {
    const monthYear = document.getElementById('month-year-display');
    const grid = document.getElementById('calendar-grid');
    grid.innerHTML = '';

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    monthYear.innerText = `${monthNames[month]} ${year}`;

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;

    for (let i = 1; i <= daysInMonth; i++) {
        const dateStr = `${year}-${month + 1}-${i}`;
        const dayDiv = document.createElement('div');
        dayDiv.className = 'day-cell';
        dayDiv.innerText = i;

        if (dateStr === todayStr) dayDiv.classList.add('today');
        
        if (completedDays.includes(dateStr)) {
            dayDiv.classList.add('completed');
        } else if (new Date(year, month, i) < new Date(today.getFullYear(), today.getMonth(), today.getDate())) {
            dayDiv.classList.add('missed');
        }
        grid.appendChild(dayDiv);
    }
}

function changeMonth(direction) {
    currentDate.setMonth(currentDate.getMonth() + direction);
    renderCalendar();
}

function completeDay() {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;

    if (completedDays.includes(todayStr)) {
        updateCat("We already finished today's main goals!");
        return;
    }

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = `${yesterday.getFullYear()}-${yesterday.getMonth() + 1}-${yesterday.getDate()}`;

    if (completedDays.includes(yesterdayStr) || completedDays.length === 0) {
        streak++;
        points += 10 + (streak * 2); 
        updateCat(`Day Complete! You are on a ${streak} day streak!`);
        dropConfettiAndBalloons();
    } else {
        streak = 1; 
        points += 10;
        updateCat(madQuotes[Math.floor(Math.random() * madQuotes.length)]); 
    }

    completedDays.push(todayStr);
    saveData();
    renderCalendar();
    document.getElementById('goal-list').innerHTML = '';
}

// --- 4. Goals and Shop ---

function addGoal() {
    const input = document.getElementById('goal-input');
    if (input.value.trim() === "") return;
    const li = document.createElement('li');
    li.innerHTML = `<span>${input.value}</span> <button onclick="completeGoal(this)" class="primary-btn" style="padding: 5px 10px;">Done</button>`;
    document.getElementById('goal-list').appendChild(li);
    input.value = "";
}

function completeGoal(btn) {
    points += 2; 
    saveData();
    btn.parentElement.style.textDecoration = "line-through";
    btn.remove();
    updateCat("Good job! Keep going!");
}

function feedCat() {
    if (points >= 5) {
        points -= 5;
        saveData();
        updateCat("Delicious! Thank you for taking care of me.");
    } else {
        updateCat("I'm hungry, but we need more points!");
    }
}

function buyItem(name, cost) {
    if (points >= cost) {
        points -= cost;
        saveData();
        updateCat(`Wow! The ${name} is amazing!`);
    } else {
        updateCat("Let's finish more goals to afford that!");
    }
}

// Special Shop Item: Get a new random cat picture!
function getNewCat(cost) {
    if (points >= cost) {
        points -= cost;
        saveData();
        const catImg = document.getElementById('cat-sprite');
        // Appending a random number to the URL forces the browser to fetch a new picture
        catImg.src = "https://cataas.com/cat?width=300&t=" + new Date().getTime();
        updateCat("A new furry friend has arrived!");
    } else {
        updateCat("We need 10 points to summon a new cat.");
    }
}

function resetData() {
    if(confirm("Are you sure you want to reset all your points and streaks?")) {
        localStorage.clear();
        points = 0; streak = 0; completedDays = [];
        saveData(); renderCalendar();
        updateCat("Everything has been reset. Let's start fresh!");
    }
}

document.getElementById('bg-upload').addEventListener('change', function(e) {
    const reader = new FileReader();
    reader.onload = function(event) {
        document.body.style.backgroundImage = `url(${event.target.result})`;
    };
    reader.readAsDataURL(e.target.files[0]);
});

// --- 5. Animations ---
function dropConfettiAndBalloons() {
    const container = document.getElementById('celebration-container');
    container.innerHTML = '';
    for (let i = 0; i < 15; i++) {
        let balloon = document.createElement('div');
        balloon.className = 'balloon';
        balloon.style.left = Math.random() * 100 + 'vw';
        balloon.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 50%)`;
        balloon.style.animationDuration = (Math.random() * 3 + 3) + 's';
        container.appendChild(balloon);
    }
    for (let i = 0; i < 50; i++) {
        let confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 50%)`;
        confetti.style.animationDuration = (Math.random() * 2 + 1) + 's';
        container.appendChild(confetti);
    }
    setTimeout(() => { container.innerHTML = ''; }, 6000);
}

// Initialize on load
updateStats();
renderCalendar();