// ===== BIRTHDAY SITE FOR KARINA =====

(() => {
    'use strict';

    // ===== DOM ELEMENTS =====
    const stageLogin = document.getElementById('stage-login');
    const stageHeart = document.getElementById('stage-heart');
    const stageCelebration = document.getElementById('stage-celebration');
    const stageMenu = document.getElementById('stage-menu');

    const nameInput = document.getElementById('name-input');
    const nameSubmit = document.getElementById('name-submit');
    const nameError = document.getElementById('name-error');

    const phoneModal = document.getElementById('phone-modal');
    const phoneInput = document.getElementById('phone-input');
    const phoneSubmit = document.getElementById('phone-submit');
    const phoneError = document.getElementById('phone-error');

    const heartWrapper = document.getElementById('heart-wrapper');
    const heartFill = document.getElementById('heart-fill');
    const heartPercentage = document.getElementById('heart-percentage');
    const heartHint = document.getElementById('heart-hint');
    const heartProgressFill = document.getElementById('heart-progress-fill');

    const heartsCanvas = document.getElementById('hearts-canvas');
    const ctx = heartsCanvas.getContext('2d');
    const celebrationContent = document.getElementById('celebration-content');
    const birthdayText = document.getElementById('birthday-text');
    const notAllText = document.getElementById('not-all-text');

    // ===== STATE =====
    let heartLevel = 0; // 0 to 100
    let heartDrainInterval = null;
    let heartFilled = false;
    let animationFrameId = null;
    let fallingHearts = [];

    // ===== BIRTHDAY MESSAGES =====
    const birthdayMessages = [
        'С днём рождения, любимая! 💜',
        'Happy Birthday, my love! 💜',
        'Туған күніңмен, жаным! 💜',
        'Joyeux anniversaire, mon amour! 💜',
        'Feliz cumpleaños, mi amor! 💜',
        'Alles Gute zum Geburtstag! 💜',
        'お誕生日おめでとう! 💜',
        'Buon compleanno, amore mio! 💜',
        'Doğum günün kutlu olsun! 💜',
        '생일 축하해, 내 사랑! 💜',
    ];

    // ===== STAGE 1: NAME VERIFICATION =====
    function switchStage(from, to) {
        from.classList.remove('active');
        setTimeout(() => {
            to.classList.add('active');
        }, 400);
    }

    function handleNameSubmit() {
        const name = nameInput.value.trim().toLowerCase();
        if (name === 'карина' || name === 'karina') {
            nameError.textContent = '';
            // Show phone modal
            phoneModal.classList.add('active');
            setTimeout(() => phoneInput.focus(), 500);
        } else if (name === '') {
            nameError.textContent = 'Введите имя';
            shakeElement(document.querySelector('.login-card'));
        } else {
            nameError.textContent = 'Доступ только для особенного человека 💜';
            shakeElement(document.querySelector('.login-card'));
        }
    }

    nameSubmit.addEventListener('click', handleNameSubmit);
    nameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleNameSubmit();
    });

    // ===== STAGE 1.5: PHONE VERIFICATION =====
    function handlePhoneSubmit() {
        const phone = phoneInput.value.trim().replace(/\s/g, '').replace(/-/g, '');
        const validPhones = ['+77007335026', '87007335026', '77007335026'];
        
        if (validPhones.includes(phone)) {
            phoneError.textContent = '';
            phoneModal.classList.remove('active');
            // Transition to heart stage
            setTimeout(() => {
                switchStage(stageLogin, stageHeart);
                startHeartDrain();
            }, 600);
        } else if (phone === '') {
            phoneError.textContent = 'Введите номер';
            shakeElement(document.querySelector('.modal-card'));
        } else {
            phoneError.textContent = 'Неверный номер. Подумай хорошенько 😏';
            shakeElement(document.querySelector('.modal-card'));
        }
    }

    phoneSubmit.addEventListener('click', handlePhoneSubmit);
    phoneInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handlePhoneSubmit();
    });

    // ===== SHAKE ANIMATION =====
    function shakeElement(el) {
        el.classList.remove('shake');
        void el.offsetWidth; // trigger reflow
        el.classList.add('shake');
    }

    // ===== STAGE 2: HEART FILLING =====
    function updateHeart() {
        // heartFill rect: y goes from 512 (empty) to 0 (full)
        const yPos = 512 - (heartLevel / 100) * 512;
        heartFill.setAttribute('y', yPos);
        heartPercentage.textContent = Math.round(heartLevel) + '%';
        heartProgressFill.style.width = heartLevel + '%';

        if (heartLevel >= 100 && !heartFilled) {
            heartFilled = true;
            clearInterval(heartDrainInterval);
            heartHint.textContent = '💜💜💜';
            setTimeout(() => {
                startCelebration();
            }, 800);
        }
    }

    function startHeartDrain() {
        heartDrainInterval = setInterval(() => {
            if (!heartFilled && heartLevel > 0) {
                heartLevel = Math.max(0, heartLevel - 0.15);
                updateHeart();
            }
        }, 50);
    }

    heartWrapper.addEventListener('click', (e) => {
        if (heartFilled) return;

        heartLevel = Math.min(100, heartLevel + 7);
        updateHeart();

        // Create burst effect
        const rect = heartWrapper.getBoundingClientRect();
        const burst = document.createElement('div');
        burst.className = 'click-burst';
        burst.textContent = '💜';
        burst.style.left = (e.clientX - rect.left) + 'px';
        burst.style.top = (e.clientY - rect.top) + 'px';
        heartWrapper.appendChild(burst);
        setTimeout(() => burst.remove(), 600);
    });

    // Prevent context menu on heart
    heartWrapper.addEventListener('contextmenu', (e) => e.preventDefault());

    // ===== STAGE 3: CELEBRATION =====
    function startCelebration() {
        switchStage(stageHeart, stageCelebration);
        resizeCanvas();
        startFallingHearts();
        rotateBirthdayMessages();

        // Show "но это ещё не всё" after 3 seconds
        setTimeout(() => {
            notAllText.classList.add('visible');
        }, 3000);

        // Transition to menu after 6 seconds
        setTimeout(() => {
            stopFallingHearts();
            switchStage(stageCelebration, stageMenu);
        }, 6000);
    }

    // ===== FALLING HEARTS CANVAS =====
    function resizeCanvas() {
        heartsCanvas.width = window.innerWidth;
        heartsCanvas.height = window.innerHeight;
    }

    window.addEventListener('resize', () => {
        if (heartsCanvas.width > 0) resizeCanvas();
    });

    class FallingHeart {
        constructor() {
            this.reset();
            this.y = -20 - Math.random() * 100;
        }

        reset() {
            this.x = Math.random() * heartsCanvas.width;
            this.y = -20;
            this.size = 10 + Math.random() * 18;
            this.speed = 1.5 + Math.random() * 2.5;
            this.opacity = 0.2 + Math.random() * 0.5;
            this.wobbleSpeed = 0.02 + Math.random() * 0.03;
            this.wobbleAmount = 20 + Math.random() * 30;
            this.wobbleOffset = Math.random() * Math.PI * 2;
            this.rotation = Math.random() * Math.PI * 2;
            this.rotationSpeed = (Math.random() - 0.5) * 0.04;
        }

        update() {
            this.y += this.speed;
            this.x += Math.sin(this.y * this.wobbleSpeed + this.wobbleOffset) * 0.8;
            this.rotation += this.rotationSpeed;

            if (this.y > heartsCanvas.height + 30) {
                this.reset();
            }
        }

        draw(ctx) {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = `hsl(${270 + Math.random() * 20}, 80%, 75%)`;
            
            const s = this.size;
            ctx.beginPath();
            ctx.moveTo(0, s * 0.3);
            ctx.bezierCurveTo(-s * 0.5, -s * 0.3, -s, s * 0.1, 0, s);
            ctx.bezierCurveTo(s, s * 0.1, s * 0.5, -s * 0.3, 0, s * 0.3);
            ctx.fill();
            
            ctx.restore();
        }
    }

    function startFallingHearts() {
        fallingHearts = [];
        for (let i = 0; i < 60; i++) {
            const h = new FallingHeart();
            h.y = Math.random() * heartsCanvas.height;
            fallingHearts.push(h);
        }
        animateHearts();
    }

    function animateHearts() {
        ctx.clearRect(0, 0, heartsCanvas.width, heartsCanvas.height);
        for (const heart of fallingHearts) {
            heart.update();
            heart.draw(ctx);
        }
        animationFrameId = requestAnimationFrame(animateHearts);
    }

    function stopFallingHearts() {
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
        }
        ctx.clearRect(0, 0, heartsCanvas.width, heartsCanvas.height);
    }

    // ===== ROTATING BIRTHDAY MESSAGES =====
    let msgIndex = 0;
    let msgInterval = null;

    function rotateBirthdayMessages() {
        birthdayText.textContent = birthdayMessages[0];
        msgIndex = 0;

        msgInterval = setInterval(() => {
            msgIndex = (msgIndex + 1) % birthdayMessages.length;
            birthdayText.style.opacity = '0';
            setTimeout(() => {
                birthdayText.textContent = birthdayMessages[msgIndex];
                birthdayText.style.opacity = '1';
            }, 400);
        }, 1800);
    }

    // ===== MENU CARDS → DETAIL PAGES =====
    const pageMap = {
        '1': document.getElementById('page-letter'),
        '2': document.getElementById('page-photos'),
        '3': document.getElementById('page-song'),
        '4': document.getElementById('page-surprise'),
    };

    document.querySelectorAll('.menu-card').forEach(card => {
        card.addEventListener('click', () => {
            const cardId = card.getAttribute('data-card');
            const page = pageMap[cardId];
            if (page) {
                page.classList.add('active');
                // Initialize page-specific logic
                if (cardId === '1') initLetterPage();
                if (cardId === '3') initSongPage();
                if (cardId === '4') initSurprisePage();
            }
        });
    });

    // Back buttons
    document.querySelectorAll('[data-back]').forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.closest('.detail-page');
            page.classList.remove('active');
            // Reset pages when leaving
            resetSongPage();
        });
    });

    // ===== PAGE 1: LETTER =====
    let letterInitialized = false;

    function initLetterPage() {
        if (letterInitialized) return;
        const envelope = document.getElementById('letter-envelope');
        const paper = document.getElementById('letter-paper');
        const letterBody = document.getElementById('letter-body');

        envelope.addEventListener('click', () => {
            if (envelope.classList.contains('opened')) return;
            envelope.classList.add('opened');

            // Show paper after envelope opens
            setTimeout(() => {
                envelope.style.display = 'none';
                paper.classList.add('visible');

                // Reveal paragraphs one by one
                const paragraphs = letterBody.querySelectorAll('p');
                paragraphs.forEach((p, i) => {
                    setTimeout(() => {
                        p.classList.add('visible');
                    }, 300 + i * 500);
                });
            }, 800);
        });

        letterInitialized = true;
    }

    // ===== PAGE 3: SONG =====
    let songPlaying = false;

    function initSongPage() {
        // Lyrics are already in the DOM, just set up listeners
    }

    const playerPlay = document.getElementById('player-play');
    const playIcon = document.getElementById('play-icon');
    const vinylRecord = document.getElementById('vinyl-record');
    const progressBar = document.getElementById('player-progress-bar');
    const progressContainer = document.getElementById('player-progress-container');
    const playerCurrent = document.getElementById('player-current');
    const playerDuration = document.getElementById('player-duration');
    const myAudio = document.getElementById('my-audio');

    // Format time in M:SS
    function formatTime(seconds) {
        if (isNaN(seconds)) return "0:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return mins + ':' + String(secs).padStart(2, '0');
    }

    // When audio metadata is loaded, show the total duration
    myAudio.addEventListener('loadedmetadata', () => {
        playerDuration.textContent = formatTime(myAudio.duration);
    });

    // Update progress bar and current time as song plays
    myAudio.addEventListener('timeupdate', () => {
        const pct = (myAudio.currentTime / myAudio.duration) * 100;
        progressBar.style.width = pct + '%';
        playerCurrent.textContent = formatTime(myAudio.currentTime);
    });

    // Handle end of song
    myAudio.addEventListener('ended', () => {
        songPlaying = false;
        playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
        vinylRecord.classList.remove('spinning');
    });

    // Click on progress bar to seek
    progressContainer.addEventListener('click', (e) => {
        const rect = progressContainer.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const width = rect.width;
        const clickPct = clickX / width;
        myAudio.currentTime = clickPct * myAudio.duration;
    });

    playerPlay.addEventListener('click', () => {
        if (!myAudio.src || myAudio.src.endsWith('song.mp3')) {
            // Just a fallback check in case the file isn't there, 
            // but we try to play it anyway.
        }

        songPlaying = !songPlaying;
        if (songPlaying) {
            // Play
            myAudio.play().catch(e => console.log("Audio play failed:", e));
            playIcon.innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>';
            vinylRecord.classList.add('spinning');
        } else {
            // Pause
            myAudio.pause();
            playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
            vinylRecord.classList.remove('spinning');
        }
    });

    function resetSongPage() {
        if (songPlaying) {
            songPlaying = false;
            myAudio.pause();
            playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
            vinylRecord.classList.remove('spinning');
        }
    }

    // ===== PAGE 4: SURPRISE =====
    let surpriseOpened = false;

    function initSurprisePage() {
        if (surpriseOpened) return;

        const giftContainer = document.getElementById('gift-box-container');
        const giftLid = document.getElementById('gift-lid');
        const surpriseContent = document.getElementById('surprise-content');

        giftContainer.addEventListener('click', () => {
            if (surpriseOpened) return;
            surpriseOpened = true;

            // Open lid
            giftLid.classList.add('open');

            // Burst confetti
            createConfetti(giftContainer);

            // After animation, show content
            setTimeout(() => {
                giftContainer.classList.add('hidden');
                surpriseContent.classList.add('visible');

                // Stagger wish cards
                const wishCards = document.querySelectorAll('.wish-card');
                wishCards.forEach((card, i) => {
                    setTimeout(() => {
                        card.classList.add('visible');
                    }, 200 + i * 300);
                });

                // Show final message after all wishes
                setTimeout(() => {
                    document.getElementById('final-message').classList.add('visible');
                }, 200 + wishCards.length * 300 + 500);
            }, 1200);
        });
    }

    function createConfetti(origin) {
        const rect = origin.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const colors = ['#c084fc', '#a855f7', '#9333ea', '#d8b4fe', '#f0abfc', '#e879f9'];

        for (let i = 0; i < 40; i++) {
            const piece = document.createElement('div');
            piece.className = 'confetti-piece';
            const angle = (Math.PI * 2 * i) / 40;
            const distance = 80 + Math.random() * 180;
            const tx = Math.cos(angle) * distance;
            const ty = Math.sin(angle) * distance - 100;
            const rot = (Math.random() * 720 - 360) + 'deg';

            piece.style.cssText = `
                left: ${cx}px;
                top: ${cy}px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                --tx: ${tx}px;
                --ty: ${ty}px;
                --rot: ${rot};
                width: ${6 + Math.random() * 8}px;
                height: ${6 + Math.random() * 8}px;
                border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
                animation-duration: ${1 + Math.random() * 0.8}s;
            `;
            document.body.appendChild(piece);
            setTimeout(() => piece.remove(), 2000);
        }
    }

    // ===== AUTO FOCUS =====
    setTimeout(() => nameInput.focus(), 500);

})();

