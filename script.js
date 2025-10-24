document.addEventListener('DOMContentLoaded', () => {
    const timeframeButtons = document.querySelectorAll('.timeframe-selector button');
    const dashboardContainer = document.querySelector('.dashboard-container');
    let currentView = 'daily';
    let timeData = [];

    function createActivityCard(activity) {
        const title = activity.title;
        const timeframeData = activity.timeframes[currentView] || { current: 0, previous: 0 };
        const titleSlug = title.toLowerCase().replace(/\s+/g, '-');

        const card = document.createElement('div');
        card.classList.add('activity-card');
        card.dataset.activity = title;
        card.classList.add(`activity-${titleSlug}`);

        const previousTextMap = {
            daily: 'Вчора',
            weekly: 'Минулого тижня',
            monthly: 'Минулого місяця'
        };

        card.innerHTML = `
            <div class="card-content">
                <div class="card-header">
                    <h2 class="activity-title">${title}</h2>
                    <button class="ellipsis" aria-label="Options for ${title}">...</button>
                </div>
                <div class="time-info">
                    <p class="current-hours">${timeframeData.current}hrs</p>
                    <p class="previous-hours">${previousTextMap[currentView]} - ${timeframeData.previous}hrs</p>
                </div>
            </div>
        `;
        return card;
    }

    function updateDashboard(timeframe, data) {
        currentView = timeframe;
        timeframeButtons.forEach(button => {
            button.classList.remove('active');
            if (button.dataset.timeframe === timeframe) {
                button.classList.add('active');
            }
        });

        const previousTextMap = {
           daily: 'Вчора',
           weekly: 'Минулого тижня',
           monthly: 'Минулого місяця'
       };

        data.forEach(activity => {
            const card = dashboardContainer.querySelector(`.activity-card[data-activity="${activity.title}"]`);
            if (card) {
                const currentHoursEl = card.querySelector('.current-hours');
                const previousHoursEl = card.querySelector('.previous-hours');
                const timeframeData = activity.timeframes[timeframe] || { current: 0, previous: 0 };

                if (currentHoursEl && previousHoursEl) {
                    currentHoursEl.textContent = `${timeframeData.current}hrs`;
                    previousHoursEl.textContent = `${previousTextMap[timeframe]} - ${timeframeData.previous}hrs`;
                }
            }
        });
    }

    fetch('data.json')
        .then(response => {
            if (!response.ok) {
                throw new Error(`Помилка HTTP! Статус: ${response.status}`);
            }
            return response.json(); 
        })
        .then(data => {
            timeData = data;
            data.forEach(activity => {
                const cardElement = createActivityCard(activity); 
                dashboardContainer.appendChild(cardElement);
            });

             timeframeButtons.forEach(button => {
                button.addEventListener('click', () => {
                    const selectedTimeframe = button.dataset.timeframe;
                    if (selectedTimeframe !== currentView) {
                         updateDashboard(selectedTimeframe, timeData);
                    }
                });
            });

             updateDashboard(currentView, timeData);

        })
        .catch(error => {
            console.error('Помилка отримання або обробки даних:', error);
            const userCard = dashboardContainer.querySelector('.user-card');
            dashboardContainer.innerHTML = '';
            if (userCard) dashboardContainer.appendChild(userCard);
            
            const errorMessage = document.createElement('p');
            errorMessage.classList.add('error-message');
            errorMessage.textContent = `Не вдалося завантажити дані відстеження часу. Будь ласка, перевірте файл data.json. (${error.message})`;
            dashboardContainer.appendChild(errorMessage);
        });
});