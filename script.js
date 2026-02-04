// Game state
let currentLevel = 1;
let currentTime = { hours: 0, minutes: 0 };
let questionCount = 0;
let showingAnswer = false;
let canvas, ctx;
let isZoomed = false;
let zoomCenterAngle = 0;
let zoomTarget = 'minute'; // 'minute' or 'hour'

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('clockCanvas');
    ctx = canvas.getContext('2d');
    setupEventListeners();
    generateNewQuestion();
});

// Setup event listeners
function setupEventListeners() {
    // Level selector buttons
    document.querySelectorAll('.level-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.level-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentLevel = parseInt(btn.dataset.level);
            isZoomed = false; // Reset zoom when changing levels
            generateNewQuestion();
        });
    });

    // Action button (answer/next)
    document.getElementById('actionBtn').addEventListener('click', handleAction);

    // Canvas click for zoom (level 3 only)
    canvas.addEventListener('click', handleCanvasClick);
}

// Handle button click
function handleAction() {
    if (!showingAnswer) {
        showAnswer();
    } else {
        generateNewQuestion();
    }
}

// Generate a new question based on current level
function generateNewQuestion() {
    showingAnswer = false;
    isZoomed = false; // Reset zoom for new question
    document.getElementById('answerDisplay').textContent = '';
    document.getElementById('actionBtn').textContent = '答えを見る';

    if (currentLevel === 1) {
        // Level 1: On the hour or half past
        const isHalfPast = Math.random() < 0.5;
        currentTime.hours = Math.floor(Math.random() * 12) + 1;
        currentTime.minutes = isHalfPast ? 30 : 0;
    } else if (currentLevel === 2) {
        // Level 2: Multiples of 5 minutes
        currentTime.hours = Math.floor(Math.random() * 12) + 1;
        const minuteOptions = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
        currentTime.minutes = minuteOptions[Math.floor(Math.random() * minuteOptions.length)];
    } else {
        // Level 3: Any minute (1-minute precision)
        currentTime.hours = Math.floor(Math.random() * 12) + 1;
        currentTime.minutes = Math.floor(Math.random() * 60);
    }

    drawClock();
    questionCount++;
    document.getElementById('questionCount').textContent = questionCount;
}

// Handle canvas click for zoom (level 3 only)
function handleCanvasClick(event) {
    if (currentLevel !== 3) return; // Only for level 3

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const centerX = 200;
    const centerY = 200;

    // If already zoomed, clicking anywhere toggles zoom off
    if (isZoomed) {
        isZoomed = false;
        drawClock();
        return;
    }

    // Calculate minute hand position
    const minuteAngle = (currentTime.minutes * 6) * Math.PI / 180;
    const minuteHandX = centerX + 120 * Math.sin(minuteAngle);
    const minuteHandY = centerY - 120 * Math.cos(minuteAngle);

    // Calculate hour hand position
    const hourAngle = ((currentTime.hours % 12) * 30 + currentTime.minutes * 0.5) * Math.PI / 180;
    const hourHandX = centerX + 75 * Math.sin(hourAngle);
    const hourHandY = centerY - 75 * Math.cos(hourAngle);

    // Check distance to minute hand tip
    const minuteDistance = Math.sqrt(Math.pow(x - minuteHandX, 2) + Math.pow(y - minuteHandY, 2));

    // Check distance to hour hand tip
    const hourDistance = Math.sqrt(Math.pow(x - hourHandX, 2) + Math.pow(y - hourHandY, 2));

    // Check if click is near either hand (within 30px radius)
    if (minuteDistance < 30) {
        // Zoom on minute hand
        isZoomed = true;
        zoomTarget = 'minute';
        zoomCenterAngle = minuteAngle;
        drawClock();
    } else if (hourDistance < 30) {
        // Zoom on hour hand
        isZoomed = true;
        zoomTarget = 'hour';
        zoomCenterAngle = hourAngle;
        drawClock();
    }
}

// Draw the clock with Universal Design principles
function drawClock() {
    const centerX = 200;
    const centerY = 200;
    const radius = 190;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw zoomed view for level 3
    if (currentLevel === 3 && isZoomed) {
        drawZoomedClock(centerX, centerY, radius);
        return;
    }

    // LAYER 1: Clock face background
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fillStyle = 'white';
    ctx.fill();

    // LAYER 2: Clock border with inner white edge for separation
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#3498db'; // Darker blue for better contrast
    ctx.stroke();

    // Inner white edge to separate border from tick marks
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 5, 0, 2 * Math.PI);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'white';
    ctx.stroke();

    // LAYER 3: Tick marks (inside the border, not overlapping)
    for (let i = 0; i < 60; i++) {
        const angle = (i * 6) * Math.PI / 180;
        const isMajor = i % 5 === 0;

        // Major ticks (every 5 minutes) - thicker and longer
        if (isMajor) {
            const innerRadius = 155;
            const outerRadius = 180;

            ctx.beginPath();
            ctx.moveTo(
                centerX + innerRadius * Math.sin(angle),
                centerY - innerRadius * Math.cos(angle)
            );
            ctx.lineTo(
                centerX + outerRadius * Math.sin(angle),
                centerY - outerRadius * Math.cos(angle)
            );
            ctx.lineWidth = 4;
            ctx.strokeStyle = '#1a1a1a'; // Very dark for maximum contrast
            ctx.lineCap = 'round';
            ctx.stroke();
        } else {
            // Minor ticks - thinner and shorter
            const innerRadius = 168;
            const outerRadius = 180;

            ctx.beginPath();
            ctx.moveTo(
                centerX + innerRadius * Math.sin(angle),
                centerY - innerRadius * Math.cos(angle)
            );
            ctx.lineTo(
                centerX + outerRadius * Math.sin(angle),
                centerY - outerRadius * Math.cos(angle)
            );
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#666666'; // Gray for minor ticks
            ctx.lineCap = 'round';
            ctx.stroke();
        }
    }

    // LAYER 4: Numbers with white outline for maximum visibility
    ctx.font = '900 42px "Noto Sans JP", sans-serif'; // Larger, bolder
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 1; i <= 12; i++) {
        const angle = (i * 30 - 90) * Math.PI / 180;
        const numberRadius = 130;
        const x = centerX + numberRadius * Math.cos(angle);
        const y = centerY + numberRadius * Math.sin(angle);

        // White outline for contrast
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 4;
        ctx.strokeText(i.toString(), x, y);

        // Black fill
        ctx.fillStyle = '#1a1a1a';
        ctx.fillText(i.toString(), x, y);
    }

    // Calculate angles for hands
    const minuteAngle = (currentTime.minutes * 6) * Math.PI / 180;
    const hourAngle = ((currentTime.hours % 12) * 30 + currentTime.minutes * 0.5) * Math.PI / 180;

    // LAYER 5: Hour hand (short, thick, pink - simple line)
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
        centerX + 75 * Math.sin(hourAngle),
        centerY - 75 * Math.cos(hourAngle)
    );
    ctx.lineWidth = 16;
    ctx.strokeStyle = '#f8b4d9'; // Light pink like original
    ctx.lineCap = 'round';
    ctx.stroke();

    // LAYER 6: Minute hand (long, thin, magenta - simple line)
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
        centerX + 120 * Math.sin(minuteAngle),
        centerY - 120 * Math.cos(minuteAngle)
    );
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#e91e63'; // Magenta like original
    ctx.lineCap = 'round';
    ctx.stroke();

    // LAYER 7: Center dot
    ctx.beginPath();
    ctx.arc(centerX, centerY, 12, 0, 2 * Math.PI);
    ctx.fillStyle = 'white';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#e91e63';
    ctx.stroke();
}

// Show the answer
function showAnswer() {
    showingAnswer = true;
    const answerText = formatTime(currentTime.hours, currentTime.minutes);
    document.getElementById('answerDisplay').textContent = answerText;
    document.getElementById('actionBtn').textContent = '次の問題へ';
}

// Draw zoomed clock view (level 3) - Simple magnification
function drawZoomedClock(centerX, centerY, radius) {
    // Save the current context state
    ctx.save();

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Determine which hand to zoom on
    let handLength, handAngle, zoomOffset, scale;

    if (zoomTarget === 'minute') {
        // Minute hand zoom
        handAngle = (currentTime.minutes * 6) * Math.PI / 180;
        handLength = 120;
        zoomOffset = 60; // Distance from tip towards the scale
        scale = 2.5;
    } else {
        // Hour hand zoom
        handAngle = ((currentTime.hours % 12) * 30 + currentTime.minutes * 0.5) * Math.PI / 180;
        handLength = 75;
        zoomOffset = 50; // Distance from tip towards the scale
        scale = 3.0; // Slightly more zoom for shorter hour hand
    }

    // Position zoom center between the needle tip and the scale
    // This pushes the center circle out of view
    const zoomCenterX = centerX + (handLength + zoomOffset) * Math.sin(handAngle);
    const zoomCenterY = centerY - (handLength + zoomOffset) * Math.cos(handAngle);

    // Apply zoom transformation
    // Translate to zoom center, scale, then translate back
    ctx.translate(zoomCenterX, zoomCenterY);
    ctx.scale(scale, scale);
    ctx.translate(-zoomCenterX, -zoomCenterY);

    // LAYER 1: Clock face background
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fillStyle = 'white';
    ctx.fill();

    // LAYER 2: Clock border with inner white edge for separation
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#3498db';
    ctx.stroke();

    // Inner white edge
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 5, 0, 2 * Math.PI);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'white';
    ctx.stroke();

    // LAYER 3: Tick marks
    for (let i = 0; i < 60; i++) {
        const angle = (i * 6) * Math.PI / 180;
        const isMajor = i % 5 === 0;

        if (isMajor) {
            const innerRadius = 155;
            const outerRadius = 180;

            ctx.beginPath();
            ctx.moveTo(
                centerX + innerRadius * Math.sin(angle),
                centerY - innerRadius * Math.cos(angle)
            );
            ctx.lineTo(
                centerX + outerRadius * Math.sin(angle),
                centerY - outerRadius * Math.cos(angle)
            );
            ctx.lineWidth = 4;
            ctx.strokeStyle = '#1a1a1a';
            ctx.lineCap = 'round';
            ctx.stroke();
        } else {
            const innerRadius = 168;
            const outerRadius = 180;

            ctx.beginPath();
            ctx.moveTo(
                centerX + innerRadius * Math.sin(angle),
                centerY - innerRadius * Math.cos(angle)
            );
            ctx.lineTo(
                centerX + outerRadius * Math.sin(angle),
                centerY - outerRadius * Math.cos(angle)
            );
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#666666';
            ctx.lineCap = 'round';
            ctx.stroke();
        }
    }

    // LAYER 4: Numbers
    ctx.font = '900 42px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 1; i <= 12; i++) {
        const angle = (i * 30 - 90) * Math.PI / 180;
        const numberRadius = 130;
        const x = centerX + numberRadius * Math.cos(angle);
        const y = centerY + numberRadius * Math.sin(angle);

        // White outline
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 4;
        ctx.strokeText(i.toString(), x, y);

        // Black fill
        ctx.fillStyle = '#1a1a1a';
        ctx.fillText(i.toString(), x, y);
    }

    // Calculate angles for hands
    const minuteAngle = (currentTime.minutes * 6) * Math.PI / 180;
    const hourAngle = ((currentTime.hours % 12) * 30 + currentTime.minutes * 0.5) * Math.PI / 180;

    // LAYER 5: Hour hand
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
        centerX + 75 * Math.sin(hourAngle),
        centerY - 75 * Math.cos(hourAngle)
    );
    ctx.lineWidth = 16;
    ctx.strokeStyle = '#f8b4d9';
    ctx.lineCap = 'round';
    ctx.stroke();

    // LAYER 6: Minute hand
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
        centerX + 120 * Math.sin(minuteAngle),
        centerY - 120 * Math.cos(minuteAngle)
    );
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#e91e63';
    ctx.lineCap = 'round';
    ctx.stroke();

    // LAYER 7: Center dot
    ctx.beginPath();
    ctx.arc(centerX, centerY, 12, 0, 2 * Math.PI);
    ctx.fillStyle = 'white';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#e91e63';
    ctx.stroke();

    // Restore the context state
    ctx.restore();

    // Add instruction text (outside of zoom transform)
    ctx.font = '900 24px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1a1a1a';
    ctx.fillText('クリックで戻る', canvas.width / 2, 30);
}

// Format time as Japanese text
function formatTime(hours, minutes) {
    if (currentLevel === 3) {
        // Level 3: Use HH:MM format
        return `${hours}:${minutes.toString().padStart(2, '0')}`;
    }

    if (minutes === 0) {
        return `${hours}時`;
    } else if (minutes === 30) {
        return `${hours}時半`;
    } else {
        return `${hours}時${minutes}分`;
    }
}

// Add keyboard support
document.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleAction();
    } else if (e.key === '1') {
        document.querySelector('[data-level="1"]').click();
    } else if (e.key === '2') {
        document.querySelector('[data-level="2"]').click();
    } else if (e.key === '3') {
        document.querySelector('[data-level="3"]').click();
    }
});
