// Rewards data structure
const rewards = [
    {
        id: 'consistent-daily',
        icon: 'fas fa-calendar-check',
        title: 'Consistency Master',
        description: 'Complete all habits for 7 days straight',
        requiredPoints: 70,
        currentPoints: 0
    },
    {
        id: 'early-bird',
        icon: 'fas fa-sun',
        title: 'Early Bird',
        description: 'Complete morning habits before 8 AM for 5 days',
        requiredPoints: 50,
        currentPoints: 0
    },
    {
        id: 'habit-pioneer',
        icon: 'fas fa-flag',
        title: 'Habit Pioneer',
        description: 'Create and maintain 5 different habits',
        requiredPoints: 30,
        currentPoints: 0
    },
    {
        id: 'challenge-champion',
        icon: 'fas fa-trophy',
        title: 'Challenge Champion',
        description: 'Complete 3 different challenges',
        requiredPoints: 100,
        currentPoints: 0
    },
    {
        id: 'social-butterfly',
        icon: 'fas fa-users',
        title: 'Social Butterfly',
        description: 'Share progress with friends for 10 days',
        requiredPoints: 60,
        currentPoints: 0
    }
];

// Achievement history
let achievements = [];

// Initialize rewards data from localStorage
function initializeRewards() {
    const savedRewards = localStorage.getItem('habitRewards');
    if (savedRewards) {
        const parsedRewards = JSON.parse(savedRewards);
        rewards.forEach(reward => {
            const savedReward = parsedRewards.find(r => r.id === reward.id);
            if (savedReward) {
                reward.currentPoints = savedReward.currentPoints;
            }
        });
    }

    const savedAchievements = localStorage.getItem('habitAchievements');
    if (savedAchievements) {
        achievements = JSON.parse(savedAchievements);
    }

    updateUI();
}

// Update UI elements
function updateUI() {
    updateTrophyCase();
    renderRewardsGrid();
    renderAchievementsTimeline();
}

// Update trophy case statistics
function updateTrophyCase() {
    const totalPoints = rewards.reduce((sum, reward) => sum + reward.currentPoints, 0);
    const achievedCount = rewards.filter(reward => 
        reward.currentPoints >= reward.requiredPoints
    ).length;
    const bestStreak = localStorage.getItem('bestStreak') || 0;

    document.getElementById('totalPoints').textContent = totalPoints;
    document.getElementById('achievementsCount').textContent = achievedCount;
    document.getElementById('streakCount').textContent = bestStreak;
}

// Render rewards grid
function renderRewardsGrid() {
    const rewardsGrid = document.getElementById('rewardsGrid');
    rewardsGrid.innerHTML = '';

    rewards.forEach(reward => {
        const progress = Math.min((reward.currentPoints / reward.requiredPoints) * 100, 100);
        const isCompleted = reward.currentPoints >= reward.requiredPoints;

        const rewardCard = document.createElement('div');
        rewardCard.className = 'reward-card';
        rewardCard.innerHTML = `
            <div class="reward-icon">
                <i class="${reward.icon} ${isCompleted ? 'completed' : ''}"></i>
            </div>
            <h3 class="reward-title">${reward.title}</h3>
            <p class="reward-description">${reward.description}</p>
            <div class="reward-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%"></div>
                </div>
                <div class="progress-text">
                    ${reward.currentPoints}/${reward.requiredPoints} points
                </div>
            </div>
        `;

        rewardsGrid.appendChild(rewardCard);
    });
}

// Render achievements timeline
function renderAchievementsTimeline() {
    const timeline = document.getElementById('achievementsTimeline');
    timeline.innerHTML = '';

    achievements.sort((a, b) => b.date - a.date)
               .slice(0, 5)
               .forEach(achievement => {
        const timelineItem = document.createElement('div');
        timelineItem.className = 'timeline-item';
        timelineItem.innerHTML = `
            <div class="timeline-date">
                ${new Date(achievement.date).toLocaleDateString()}
            </div>
            <div class="timeline-content">
                <div class="timeline-reward">
                    <div class="timeline-icon">
                        <i class="${achievement.icon}"></i>
                    </div>
                    <div class="timeline-text">
                        <strong>${achievement.title}</strong>
                        <div>${achievement.description}</div>
                    </div>
                    <div class="timeline-points">
                        +${achievement.points} pts
                    </div>
                </div>
            </div>
        `;

        timeline.appendChild(timelineItem);
    });
}

// Add points to a specific reward
function addPoints(rewardId, points) {
    const reward = rewards.find(r => r.id === rewardId);
    if (reward) {
        const previousPoints = reward.currentPoints;
        reward.currentPoints = Math.min(reward.currentPoints + points, reward.requiredPoints);

        // Check if reward was just completed
        if (previousPoints < reward.requiredPoints && 
            reward.currentPoints >= reward.requiredPoints) {
            unlockAchievement(reward);
        }

        saveRewards();
        updateUI();
    }
}

// Unlock a new achievement
function unlockAchievement(reward) {
    const achievement = {
        id: reward.id,
        icon: reward.icon,
        title: reward.title,
        description: `Completed: ${reward.description}`,
        points: reward.requiredPoints,
        date: Date.now()
    };

    achievements.unshift(achievement);
    localStorage.setItem('habitAchievements', JSON.stringify(achievements));

    // Show notification
    showNotification(achievement);
}

// Show achievement notification
function showNotification(achievement) {
    // Implementation for showing a notification when achievement is unlocked
    console.log(`Achievement unlocked: ${achievement.title}`);
}

// Save rewards data to localStorage
function saveRewards() {
    localStorage.setItem('habitRewards', JSON.stringify(rewards));
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initializeRewards);

// Example of how to add points (can be called from other parts of the application)
// addPoints('consistent-daily', 10);