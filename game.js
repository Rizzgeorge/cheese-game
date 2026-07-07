// Game state
const gameState = {
    totalCheese: 0,
    clickValue: 1,
    perSecond: 0,
    totalClicks: 0,
    streak: 0,
    bestStreak: 0,
    lastClickTime: 0,
    upgrades: {},
    achievements: {}
};

// Upgrades configuration
const upgradesConfig = {
    mouse: {
        name: 'Mouse 🐭',
        baseCost: 10,
        baseProduction: 0.1,
        description: 'A little mouse helps you grate cheese'
    },
    goat: {
        name: 'Goat 🐐',
        baseCost: 100,
        baseProduction: 1,
        description: 'A goat produces milk for cheese'
    },
    cow: {
        name: 'Cow 🐄',
        baseCost: 500,
        baseProduction: 5,
        description: 'A cow produces lots of milk'
    },
    factory: {
        name: 'Cheese Factory 🏭',
        baseCost: 2000,
        baseProduction: 25,
        description: 'An industrial cheese production facility'
    },
    robot: {
        name: 'Cheese Robot 🤖',
        baseCost: 10000,
        baseProduction: 100,
        description: 'AI-powered cheese creation'
    },
    alien: {
        name: 'Alien Portal 👽',
        baseCost: 50000,
        baseProduction: 500,
        description: 'Portal to an alien cheese dimension'
    }
};

// Achievements configuration
const achievementsConfig = {
    firstClick: {
        name: 'First Bite',
        emoji: '👅',
        requirement: () => gameState.totalClicks >= 1
    },
    milestoneHundred: {
        name: 'Century',
        emoji: '💯',
        requirement: () => gameState.totalCheese >= 100
    },
    milestoneThousand: {
        name: 'Cheesier',
        emoji: '🧀',
        requirement: () => gameState.totalCheese >= 1000
    },
    milestoneMillion: {
        name: 'Cheese King',
        emoji: '👑',
        requirement: () => gameState.totalCheese >= 1000000
    },
    rapidClicker: {
        name: 'Rapid Clicker',
        emoji: '⚡',
        requirement: () => gameState.totalClicks >= 1000
    },
    upgradeCollector: {
        name: 'Upgrade Enthusiast',
        emoji: '🎁',
        requirement: () => Object.values(gameState.upgrades).reduce((a, b) => a + b, 0) >= 10
    },
    fullUpgrade: {
        name: 'Full Arsenal',
        emoji: '🛡️',
        requirement: () => Object.values(gameState.upgrades).every(count => count > 0)
    },
    production: {
        name: 'Producer',
        emoji: '⚙️',
        requirement: () => gameState.perSecond >= 10
    }
};

// Initialize game
function initGame() {
    // Initialize upgrades
    Object.keys(upgradesConfig).forEach(key => {
        gameState.upgrades[key] = 0;
    });

    // Initialize achievements
    Object.keys(achievementsConfig).forEach(key => {
        gameState.achievements[key] = false;
    });

    loadGame();
    renderUI();
    setupEventListeners();

    // Auto-save every 5 seconds
    setInterval(saveGame, 5000);

    // Update per-second production
    setInterval(updateProduction, 1000);
}

// Event listeners
function setupEventListeners() {
    document.getElementById('cheeseButton').addEventListener('click', clickCheese);
    document.getElementById('resetButton').addEventListener('click', resetGame);
}

// Click cheese
function clickCheese() {
    const now = Date.now();
    if (now - gameState.lastClickTime <= 2000) {
        gameState.streak += 1;
    } else {
        gameState.streak = 1;
    }

    gameState.bestStreak = Math.max(gameState.bestStreak, gameState.streak);
    gameState.lastClickTime = now;
    gameState.totalCheese += gameState.clickValue;
    gameState.totalClicks += 1;
    spawnCheeseBurst();
    checkAchievements();
    updateDisplay();
}

// Update production per second
function updateProduction() {
    let production = 0;
    Object.entries(gameState.upgrades).forEach(([key, count]) => {
        production += upgradesConfig[key].baseProduction * count;
    });
    
    gameState.perSecond = production;
    gameState.totalCheese += production;
    checkAchievements();
    updateDisplay();
}

// Buy upgrade
function buyUpgrade(upgradeKey) {
    const upgrade = upgradesConfig[upgradeKey];
    const cost = getUpgradeCost(upgradeKey);

    if (gameState.totalCheese >= cost) {
        gameState.totalCheese -= cost;
        gameState.upgrades[upgradeKey] += 1;
        updateClickValue();
        checkAchievements();
        renderUI();
    }
}

// Get upgrade cost
function getUpgradeCost(upgradeKey) {
    const upgrade = upgradesConfig[upgradeKey];
    const count = gameState.upgrades[upgradeKey];
    return Math.floor(upgrade.baseCost * Math.pow(1.15, count));
}

// Update click value
function updateClickValue() {
    gameState.clickValue = 1 + gameState.upgrades.mouse * 0.1 + gameState.upgrades.goat * 0.5;
}

// Check and unlock achievements
function checkAchievements() {
    Object.entries(achievementsConfig).forEach(([key, config]) => {
        if (!gameState.achievements[key] && config.requirement()) {
            gameState.achievements[key] = true;
            showNotification(`🏆 Achievement Unlocked: ${config.name}!`);
        }
    });
}

// Update display
function updateDisplay() {
    document.getElementById('totalCheese').textContent = formatNumber(gameState.totalCheese);
    document.getElementById('perSecond').textContent = formatNumber(gameState.perSecond);
    document.getElementById('totalClicks').textContent = formatNumber(gameState.totalClicks);
    document.getElementById('clickValue').textContent = formatNumber(gameState.clickValue);
    document.getElementById('streakValue').textContent = formatNumber(gameState.streak);
}

// Render UI
function renderUI() {
    renderUpgrades();
    renderAchievements();
    updateDisplay();
}

// Render upgrades
function renderUpgrades() {
    const upgradesList = document.getElementById('upgradesList');
    upgradesList.innerHTML = '';

    Object.entries(upgradesConfig).forEach(([key, upgrade]) => {
        const count = gameState.upgrades[key];
        const cost = getUpgradeCost(key);
        const canAfford = gameState.totalCheese >= cost;

        const button = document.createElement('button');
        button.className = 'upgrade-button';
        if (!canAfford) button.disabled = true;

        button.innerHTML = `
            <div class="upgrade-info">
                <div>
                    <div class="upgrade-name">${upgrade.name}</div>
                    <div style="font-size: 0.8em; opacity: 0.8;">Owned: ${count} | +${formatNumber(upgrade.baseProduction)}/s each</div>
                </div>
                <div class="upgrade-cost">${formatNumber(cost)}</div>
            </div>
        `;

        button.addEventListener('click', () => buyUpgrade(key));
        upgradesList.appendChild(button);
    });
}

// Render achievements
function renderAchievements() {
    const achievementsGrid = document.getElementById('achievementsGrid');
    achievementsGrid.innerHTML = '';

    Object.entries(achievementsConfig).forEach(([key, achievement]) => {
        const div = document.createElement('div');
        div.className = 'achievement';
        if (gameState.achievements[key]) div.classList.add('unlocked');

        div.innerHTML = `
            ${achievement.emoji}
            <div class="achievement-tooltip">${achievement.name}</div>
        `;
        div.title = achievement.name;

        achievementsGrid.appendChild(div);
    });
}

// Format numbers
function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(2) + 'K';
    return Math.floor(num).toString();
}

function spawnCheeseBurst() {
    const button = document.getElementById('cheeseButton');
    const burst = document.createElement('span');
    burst.className = 'floating-cheese';
    burst.textContent = '🧀';
    burst.style.left = `${Math.random() * 100}%`;
    burst.style.top = `${Math.random() * 60 + 20}%`;
    button.appendChild(burst);

    setTimeout(() => burst.remove(), 800);
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #d4a574;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
        font-weight: bold;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Save and load game
function saveGame() {
    localStorage.setItem('cheeseGameState', JSON.stringify(gameState));
}

function loadGame() {
    const saved = localStorage.getItem('cheeseGameState');
    if (saved) {
        const loaded = JSON.parse(saved);
        Object.assign(gameState, loaded);
        updateClickValue();
    }
}

function resetGame() {
    if (confirm('Are you sure you want to reset the game? This cannot be undone!')) {
        localStorage.removeItem('cheeseGameState');
        Object.keys(gameState.upgrades).forEach(key => {
            gameState.upgrades[key] = 0;
        });
        Object.keys(gameState.achievements).forEach(key => {
            gameState.achievements[key] = false;
        });
        gameState.totalCheese = 0;
        gameState.totalClicks = 0;
        gameState.streak = 0;
        gameState.bestStreak = 0;
        gameState.lastClickTime = 0;
        gameState.clickValue = 1;
        gameState.perSecond = 0;
        updateClickValue();
        renderUI();
        showNotification('Game reset!');
    }
}

// Start game
initGame();