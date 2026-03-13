// Billions Unique Zoom Experience & KYC Gate

document.addEventListener('DOMContentLoaded', () => {
    const kycGate = document.getElementById('kyc-gate');
    const app = document.getElementById('app');
    const badge = document.getElementById('gate-badge');
    const botToken = document.getElementById('gate-bot');
    const humanImg = document.getElementById('gate-human-img');
    const scanner = document.getElementById('gate-scanner');
    const failedFeedback = document.getElementById('failed-feedback');
    const shieldFeedback = document.getElementById('shield-feedback');
    const successCheck = document.getElementById('success-check');
    const finalSplash = document.getElementById('final-verified-splash');
    const targetHuman = document.getElementById('target-human');
    const msg = document.getElementById('gate-msg');

    let isVerified = false;
    let isSequencing = false;

    // Audio Assets for KYC Gate
    const soundHumanScan = new Audio('/src/assets/id-verified.mp3');
    const soundHumanSuccess = new Audio('/src/assets/check-mark.mp3');
    const soundBotScan = new Audio('/src/assets/id-verified.mp3');
    const soundBotShutdown = new Audio('/src/assets/shutdown.mp3');
    const soundEntry = new Audio("/src/assets/shouldn't-be.mp3");
    soundEntry.loop = true;

    // Global Audio State
    let isMuted = false;
    const allSounds = [soundHumanScan, soundHumanSuccess, soundBotScan, soundBotShutdown, soundEntry];
    const muteBtn = document.getElementById('btn-mute');
    const muteIcon = muteBtn?.querySelector('.mute-icon');

    if (muteBtn) {
        muteBtn.addEventListener('click', () => {
            isMuted = !isMuted;
            allSounds.forEach(s => s.muted = isMuted);
            if (muteIcon) muteIcon.textContent = isMuted ? '🔇' : '🔊';
            muteBtn.classList.toggle('muted', isMuted);
        });
    }

    // 1. KYC Gate Interaction
    badge.addEventListener('dragstart', (e) => {
        if (isVerified || isSequencing) return;
        e.dataTransfer.setData('text/plain', 'token');
        badge.style.opacity = '0.5';
    });

    badge.addEventListener('dragend', () => badge.style.opacity = '1');

    botToken.addEventListener('dragstart', (e) => {
        if (isVerified || isSequencing) return;
        e.dataTransfer.setData('text/plain', 'decoy');
        botToken.style.opacity = '0.5';
    });

    botToken.addEventListener('dragend', () => botToken.style.opacity = '1');

    // --- Touch Support for Mobile ---
    function enableTouchDrag(el, type) {
        let startX, startY, initialX, initialY;

        el.addEventListener('touchstart', (e) => {
            if (isVerified || isSequencing) return;
            const touch = e.touches[0];
            startX = touch.clientX;
            startY = touch.clientY;
            const rect = el.getBoundingClientRect();
            initialX = rect.left;
            initialY = rect.top;
            el.style.position = 'fixed';
            el.style.zIndex = '1000';
            el.style.width = rect.width + 'px';
            el.style.left = initialX + 'px';
            el.style.top = initialY + 'px';
            el.style.opacity = '0.8';
        }, { passive: false });

        el.addEventListener('touchmove', (e) => {
            if (isVerified || isSequencing) return;
            e.preventDefault();
            const touch = e.touches[0];
            const dx = touch.clientX - startX;
            const dy = touch.clientY - startY;
            el.style.left = (initialX + dx) + 'px';
            el.style.top = (initialY + dy) + 'px';
        }, { passive: false });

        el.addEventListener('touchend', (e) => {
            if (isVerified || isSequencing) return;
            const touch = e.changedTouches[0];
            const rect = targetHuman.getBoundingClientRect();
            
            // Hit detection
            if (touch.clientX >= rect.left && touch.clientX <= rect.right &&
                touch.clientY >= rect.top && touch.clientY <= rect.bottom) {
                if (type === 'token') startVerification();
                else triggerBotSequence();
            } else {
                // Reset position
                el.style.position = '';
                el.style.zIndex = '';
                el.style.width = '';
                el.style.left = '';
                el.style.top = '';
                el.style.opacity = '1';
            }
        });
    }

    enableTouchDrag(badge, 'token');
    enableTouchDrag(botToken, 'decoy');

    // Handle Drop Scanning
    kycGate.addEventListener('dragover', (e) => {
        e.preventDefault();
    });

    kycGate.addEventListener('drop', (e) => {
        e.preventDefault();
        const type = e.dataTransfer.getData('text/plain');
        const rect = targetHuman.getBoundingClientRect();
        
        if (e.clientX >= rect.left && e.clientX <= rect.right &&
            e.clientY >= rect.top && e.clientY <= rect.bottom) {
            
            if (type === 'token') {
                startVerification();
            } else if (type === 'decoy') {
                triggerBotSequence();
            }
        } else {
            msg.textContent = 'Awaiting Verification...';
        }
    });

    function startVerification() {
        if (isVerified || isSequencing) return;
        isVerified = true;
        isSequencing = true;

        // ANIMATION STARTS ONLY ON DROP
        msg.textContent = 'VERIFYING NETWORK...';
        scanner.classList.remove('hidden');
        badge.style.opacity = '0';
        badge.style.pointerEvents = 'none';

        // Play Verification Sound
        soundHumanScan.play().catch(e => console.log("Audio play blocked:", e));

        // Extended scanning duration (3s longer than previous 1.8s)
        setTimeout(() => {
            scanner.classList.add('hidden');
            completeVerification();
        }, 4800);
    }

    function triggerBotSequence() {
        if (isVerified || isSequencing) return;
        isSequencing = true;
        
        // Phase 1: Scan
        msg.textContent = 'SECURITY CHALLENGE DETECTED...';
        scanner.classList.remove('hidden');
        
        // Hide token while scanning
        botToken.style.opacity = '0';
        botToken.style.pointerEvents = 'none';
        
        // Play Bot Scan Sound (Using id-verified for consistency)
        soundHumanScan.play().catch(e => console.log("Audio play blocked:", e));

        setTimeout(() => {
            // Phase 2: Failed (Red X)
            scanner.classList.add('hidden');
            failedFeedback.classList.remove('hidden');
            msg.textContent = 'THREAT IDENTIFIED: ACCESS DENIED';
            msg.style.color = '#FF4B4B';
            
            // Stop Scan and Play Shutdown
            soundHumanScan.pause();
            soundHumanScan.currentTime = 0;
            soundBotShutdown.play().catch(e => console.log("Audio play blocked:", e));

            setTimeout(() => {
                // Phase 3: Shield
                failedFeedback.classList.add('hidden');
                shieldFeedback.classList.remove('hidden');
                msg.textContent = 'NETWORK SECURED: BLOCKING ATTACK';
                msg.style.color = '#00C2FF';
                
                setTimeout(() => {
                    // Reset
                    shieldFeedback.classList.add('hidden');
                    msg.textContent = 'Awaiting Verification...';
                    msg.style.color = '';
                    isSequencing = false;
                    
                    // Reset Bot Token Position & Visibility
                    botToken.style.position = '';
                    botToken.style.zIndex = '';
                    botToken.style.width = '';
                    botToken.style.left = '';
                    botToken.style.top = '';
                    botToken.style.opacity = '1';
                    botToken.style.pointerEvents = 'auto';
                }, 2000);
            }, 2000);
        }, 2000);
    }

    function completeVerification() {
        // Show checkmark and swap to masked profile
        humanImg.src = '/src/assets/profile_human_with_mask.png';
        successCheck.classList.remove('hidden');
        msg.textContent = 'IDENTITY CONFIRMED';
        msg.style.color = '#00C2FF';

        // Play Success Sound
        soundHumanSuccess.play().catch(e => console.log("Audio play blocked:", e));

        // Show final splash
        setTimeout(() => {
            finalSplash.classList.remove('hidden');

            // Site entry phase out
            setTimeout(() => {
                kycGate.classList.add('hidden');
                app.classList.remove('blurred');
                
                // Play Entry Sound
                soundEntry.play().catch(e => console.log("Audio play blocked:", e));

                document.body.style.height = '800vh';
                initZoomEngine();
            }, 2000);
        }, 800);
    }

    // 2. 3D Zoom Engine
    function initZoomEngine() {
        const layers = document.querySelectorAll('.zoom-layer');
        let ticked = false;

        const updateLayers = () => {
            const scrollY = window.scrollY;
            const viewportH = window.innerHeight;
            const scrollProgress = scrollY / (document.body.scrollHeight - viewportH);

            // Map scroll to actual depth (0 to 3.0)
            const currentDepth = scrollProgress * 3.0;

            // Toggle Floating Hub at the end
            const hub = document.getElementById('floating-game-hub');
            if (scrollProgress > 0.84) {
                hub.classList.remove('hidden');
            } else {
                hub.classList.add('hidden');
            }

            layers.forEach((layer) => {
                const depth = parseFloat(layer.getAttribute('data-depth'));
                const diff = currentDepth - depth;

                const scale = Math.pow(4, diff); // Exponential zoom
                let opacity = 1 - Math.abs(diff) * 1.5;

                // Adjust positioning along Z axis
                const translateZ = diff * 1000;

                if (opacity <= 0) {
                    layer.style.visibility = 'hidden';
                    layer.style.opacity = '0';
                } else {
                    layer.style.visibility = 'visible';
                    layer.style.opacity = opacity;
                    layer.style.transform = `translateZ(${translateZ}px) scale(${scale})`;
                }
            });
            
            ticked = false;
        };

        window.addEventListener('scroll', () => {
            if (!ticked) {
                window.requestAnimationFrame(updateLayers);
                ticked = true;
            }
        });
        
        updateLayers();
    }

    // Initial check - Run zoom engine immediately so the first layer shows
    document.body.style.height = isVerified ? '600vh' : '100vh';
    initZoomEngine();

    // Modal and Minigame Logic
    const gameModal = document.getElementById('game-modal');
    const modalClose = document.querySelector('.modal-close');
    const startBtn = document.getElementById('start-game-btn');
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('current-score');
    const gameOverMsg = document.getElementById('game-over-msg');
    
    // Preload Game Assets
    const snakeImg = new Image();
    snakeImg.src = '/src/assets/profile_human_with_mask.png';
    const botImg = new Image();
    botImg.src = '/src/assets/bot.png';
    const playerImg = new Image();
    playerImg.src = '/src/assets/profile_human.png';
    const powerupImg = new Image();
    powerupImg.src = '/src/assets/check_with_circle_green.png';
    const mazeBg = new Image();
    mazeBg.src = '/src/assets/clean_game_background.png';
    const zkImg = new Image();
    zkImg.src = '/src/assets/billions_logo.png';
    const scanOverlayImg = new Image();
    scanOverlayImg.src = '/src/assets/billions_scanning.png';
    const checkImg = new Image();
    checkImg.src = '/src/assets/check_with_circle_green.png';
    const verifiedImg = new Image();
    verifiedImg.src = '/src/assets/identity_verified.png';
    const basicBadgeImg = new Image();
    basicBadgeImg.src = '/src/assets/basicBadge.png';
    const verifiedBadgeImg = new Image();
    verifiedBadgeImg.src = '/src/assets/verifiedBadge.png';
    const premiumBadgeImg = new Image();
    premiumBadgeImg.src = '/src/assets/premiumBadge.png';
    const humanMaskImg = new Image();
    humanMaskImg.src = '/src/assets/profile_human_with_mask.png';
    const failedImg = new Image();
    failedImg.src = '/src/assets/failed.png';
    const shieldImg = new Image();
    shieldImg.src = '/src/assets/shield.png';
    const walletImg = new Image();
    walletImg.src = '/src/assets/wallet.png';
    const arenaBg = new Image();
    arenaBg.src = '/src/assets/white_background.png';
    const zkProofImg = new Image();
    zkProofImg.src = '/src/assets/zk_proof_icon.png';
    const zkSecuredImg = new Image();
    zkSecuredImg.src = '/src/assets/zk_secured.png';
    
    // MoS Asset Aliases
    const whiteBg = arenaBg;
    const profileHumanImg = playerImg;
    const profileMaskedImg = humanMaskImg;
    const logoImg = zkImg;
    const checkCircleImg = checkImg;
    
    // Mask Assets for Sudoku
    const sudokuMasks = [];
    for (let i = 1; i <= 9; i++) {
        const img = new Image();
        img.src = `/src/assets/mask${i}.png`;
        sudokuMasks.push(img);
    }

    let gameActive = false;
    let gameType = 'snake';
    let highScores = JSON.parse(localStorage.getItem('billions_highscores')) || {
        snake: 0, pacman: 0, runner: 0, scanlab: 0, survival: 0, walletraid: 0, mos: 0, sudoku: 0
    };
    
    // UI Elements
    const gameInstructions = {
        'sudoku': {
            goal: 'Arrange 9 unique masks in every row, column, and 3x3 block without duplicates.',
            pc: 'Click a cell to select, then click a mask from the palette below. [X] clears a cell.',
            mobile: 'Tap a cell to select, then tap a mask from the palette below. [X] clears a cell.'
        },
        'snake': {
            goal: 'Collect rogue bots to expand the human ZK-chain. Do not hit walls or yourself!',
            pc: 'WASD or Arrow Keys to change direction.',
            mobile: 'Use the D-Pad to change direction.'
        },
        'pacman': {
            goal: 'Verify all network nodes while avoiding bots. Power-ups grant temporary bot-clearance.',
            pc: 'WASD or Arrow Keys to move through the maze.',
            mobile: 'Use the D-Pad to navigate the maze.'
        },
        'runner': {
            goal: 'Leap over bots and collect proofs to reach the terminal. Full meter grants invincibility.',
            pc: 'Space, W, or Up Arrow to jump. Double jump supported.',
            mobile: 'Tap the Jump button or Up D-Pad to jump/double jump.'
        },
        'scanlab': {
            goal: 'Classify characters as HUMAN or BOT as they pass through the scanner.',
            pc: 'A/Left for Human, D/Right for Bot. [H] and [B] also work.',
            mobile: 'Tap the [HUMAN] or [BOT] buttons below the scanner.'
        },
        'survival': {
            goal: 'Defend the core! Blast bots to level up and collect proofs and shields.',
            pc: 'WASD to move, Mouse Click to aim and shoot.',
            mobile: 'Move with the D-Pad, Tap the screen to shoot at targets.'
        },
        'walletraid': {
            goal: 'Secure wallets before bots steal them. Stay near a wallet to verify it.',
            pc: 'WASD or Arrow Keys to move. Capture wallets by standing on them.',
            mobile: 'Use the D-Pad to move and secure wallets.'
        },
        'mos': {
            goal: 'Smash bots for rewards and click unmasked humans to verify them.',
            pc: 'Click bots to smash. Click unmasked humans to verify them with the Billions logo.',
            mobile: 'Tap bots to smash. Tap unmasked humans to verify them with the Billions logo.'
        }
    };

    const scanControls = document.getElementById('scan-controls');
    const healthContainer = document.getElementById('health-container');
    const dpadControls = document.querySelector('.mobile-controls');
    const jumpBtn = document.getElementById('btn-jump');
    const fireBtn = document.getElementById('btn-fire');

    // Snake State
    let score = 0;
    let snake = [];
    let food = {};
    let dx = 100;
    let dy = 0;
    let gameSpeed = 120; // Medium default
    let nextDir = { x: 100, y: 0 };

    // Pac-Man State
    let maze = [];
    let player = { x: 0, y: 0, gridX: 1, gridY: 1, dir: { x: 0, y: 0 }, nextDir: { x: 0, y: 0 } };
    let enemies = [];
    let nodes = [];
    let powerups = [];
    let authMode = false;
    
    // Survival State
    let startTime = 0;
    let survivalTimer = 0;
    let xp = 0;
    let level = 1;
    let projectiles = [];
    let drops = [];
    let spawnRate = 2000;
    let playerHealth = 100;
    let attackSpeed = 800;
    let lastAttack = 0;
    let lastSpawn = 0;
    let survivalShield = 0;
    let keys = {};
    let lastSnakeUpdate = 0;
    let authTimer = null;
    const tileSize = 100; // For a 12x8 grid on 1200x800px canvas
    const warpCycle = [1, 4, 7, 10];
    
    // Wallet Raid State
    let wallets = [];
    let currentWave = 1;
    let waveTimer = 0;
    let walletShields = []; // Powerups for Wallet Raid

    // Mask or Smash State
    let mosEntities = []; // {x, y, vx, vy, type, width, height, isMasked}
    let mosSpawnTimer = 0;
    let mosDifficulty = 1;

    // Sudoku State
    let sudokuGrid = [];
    let sudokuSolution = [];
    let selectedCell = null; // {r, c}
    let sudokuTimer = 0;
    let sudokuInterval = null;

    // Runner State
    let runnerPlayer = { x: 100, y: 600, dy: 0, jumping: false, jumpCount: 0, width: 120, height: 120 };
    let runnerObstacles = [];
    let runnerCollectibles = [];
    let runnerBgOffset = 0;
    let runnerMeter = 0;
    let runnerVerified = false;
    let runnerSpeed = 10;
    const runnerGround = 600;
    const runnerGravity = 0.8;
    const runnerJumpForce = -22;

    // Scan Lab State
    let scanQueue = [];
    let scanHealth = 3;
    let scanStreak = 0;
    let scanFeedback = null;
    let scanTimer = 0;
    let scanSpeed = 5;

    // Difficulty Speed Maps
    const difficultySpeeds = {
        250: { pac: 4, run: 6, scan: 3, bot: 2, surv: 3, sbot: 1.5 },  // Easy
        120: { pac: 5, run: 10, scan: 5, bot: 4, surv: 5, sbot: 3 }, // Medium
        70: { pac: 10, run: 15, scan: 8, bot: 5, surv: 8, sbot: 5 }  // Hard
    };

    const diffBtns = document.querySelectorAll('.diff-btn');
    diffBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            diffBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            gameSpeed = parseInt(btn.dataset.speed);
            const subSpeeds = difficultySpeeds[gameSpeed];
            // Apply to active game context instantly if needed or for next reset
            scanSpeed = subSpeeds.scan;
            runnerSpeed = subSpeeds.run;
        });
    });

    function openModal(gameTypeSelected) {
        gameType = gameTypeSelected;
        gameModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        
        // Modal Titles & UI Visibility
        const modalTitle = gameModal.querySelector('.section-title');
        scanControls.classList.add('hidden');
        healthContainer.classList.add('hidden');
        dpadControls.classList.add('hidden');

        // Mobile Action Buttons visibility
        jumpBtn.classList.add('hidden');
        fireBtn.classList.add('hidden');

        if (gameType === 'snake') {
            modalTitle.textContent = 'HUMAN ZK-CHAIN';
            dpadControls.classList.remove('hidden');
        } else if (gameType === 'pacman') {
            modalTitle.textContent = 'BOT OUTBREAK';
            dpadControls.classList.remove('hidden');
        } else if (gameType === 'runner') {
            modalTitle.textContent = 'ZK PROOF RUSH';
            dpadControls.classList.remove('hidden');
            jumpBtn.classList.remove('hidden');
        } else if (gameType === 'sudoku') {
            modalTitle.textContent = 'ZK MASK SUDOKU';
            document.getElementById('sudoku-palette').classList.remove('hidden');
        } else if (gameType === 'survival') {
            modalTitle.textContent = 'BOT SWARM SURVIVAL';
            healthContainer.classList.remove('hidden');
            dpadControls.classList.remove('hidden');
            fireBtn.classList.remove('hidden');
        } else if (gameType === 'walletraid') {
            modalTitle.textContent = 'WALLET RAID';
            dpadControls.classList.remove('hidden');
            fireBtn.classList.add('hidden'); // No firing in Wallet Raid
        } else if (gameType === 'scanlab') {
            modalTitle.textContent = 'IDENTITY SCAN LAB';
            dpadControls.classList.add('hidden'); // Scanlab is button/key based
            scanControls.classList.remove('hidden');
            healthContainer.classList.remove('hidden');
        } else if (gameType === 'mos') {
            modalTitle.textContent = 'MASK OR SMASH';
            dpadControls.classList.add('hidden'); // No dpad for MoS
            fireBtn.classList.add('hidden');
        }
        
        // Inject Instructions
        const instrBox = document.getElementById('game-instructions');
        const data = gameInstructions[gameType];
        if (data) {
            instrBox.innerHTML = `
                <div class="instr-section">
                    <div class="instr-title">GOAL</div>
                    <div class="instr-text">${data.goal}</div>
                </div>
                <div class="instr-controls-grid">
                    <div class="instr-section">
                        <div class="instr-title">PC</div>
                        <div class="instr-text">${data.pc}</div>
                    </div>
                    <div class="instr-section">
                        <div class="instr-title">MOBILE</div>
                        <div class="instr-text">${data.mobile}</div>
                    </div>
                </div>
            `;
            instrBox.classList.remove('hidden');
        }
        
        resetGame();
    }

    function closeModal() {
        gameModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
        gameActive = false;
        document.getElementById('sudoku-palette').classList.add('hidden');
        if (sudokuInterval) clearInterval(sudokuInterval);
        if (typeof authTimer !== 'undefined') clearTimeout(authTimer);
    }

    function setupPacman() {
        // 12x8 Giga-Maze (1: wall, 0: path, 2: powerup, 3: player start, 4: bot start)
        maze = [
            [1,1,1,1,1,1,1,1,1,1,1,1],
            [1,3,0,0,0,1,0,0,0,2,0,1],
            [1,0,1,1,0,0,0,1,1,1,0,1],
            [1,0,0,0,0,1,0,0,0,0,0,1],
            [1,1,0,1,1,4,4,1,1,0,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,1,1,0,1,1,0,1,1,2,1],
            [1,0,0,0,0,0,0,0,0,0,0,1] // Closed corners as per user request
        ];
        
        nodes = [];
        powerups = [];
        enemies = [];
        
        for (let y = 0; y < 8; y++) {
            for (let x = 0; x < 12; x++) {
                if (maze[y][x] === 0) nodes.push({ x, y, collected: false });
                if (maze[y][x] === 2) powerups.push({ x, y, collected: false });
                if (maze[y][x] === 3) {
                    player = { gridX: x, gridY: y, x: x * tileSize, y: y * tileSize, dir: { x: 0, y: 0 }, nextDir: { x: 0, y: 0 } };
                }
                if (maze[y][x] === 4) {
                    enemies.push({ 
                        gridX: x, gridY: y, 
                        x: x * tileSize, y: y * tileSize, 
                        dir: { x: 0, y: 0 }, 
                        speed: 4, 
                        color: ['#FF0000', '#00FF00', '#FF00FF', '#00FFFF'][enemies.length % 4] 
                    });
                }
            }
        }
        authMode = false;
        score = 0;
        scoreElement.textContent = score;
    }

    function setupRunner() {
        const subSpeeds = difficultySpeeds[gameSpeed] || difficultySpeeds[120];
        runnerPlayer = { x: 100, y: runnerGround, dy: 0, jumping: false, jumpCount: 0, width: 120, height: 120 };
        runnerObstacles = [];
        runnerCollectibles = [];
        runnerMeter = 0;
        runnerVerified = false;
        runnerSpeed = subSpeeds.run;
        score = 0;
        scoreElement.textContent = score;
    }

    function setupScanLab() {
        const subSpeeds = difficultySpeeds[gameSpeed] || difficultySpeeds[120];
        scanHealth = 3;
        scanStreak = 0;
        score = 0;
        scanQueue = [];
        scanFeedback = null;
        scanTimer = 0;
        scanSpeed = subSpeeds.scan;
        scoreElement.textContent = score;
        updateHealthUI();
        spawnScanBatch();
    }

    function setupSurvival() {
        const subSpeeds = difficultySpeeds[gameSpeed] || difficultySpeeds[120];
        player = { x: canvas.width / 2, y: canvas.height / 2, width: 90, height: 90, speed: subSpeeds.surv };
        enemies = [];
        projectiles = [];
        drops = [];
        xp = 0;
        level = 1;
        playerHealth = 100;
        survivalTimer = 0;
        lastSpawn = 0;
        spawnRate = 2000;
        lastAttack = 0;
        attackSpeed = 800;
        survivalShield = 0;
        score = 0;
        startTime = Date.now();
        scoreElement.textContent = score;
    }

    function setupWalletRaid() {
        const subSpeeds = difficultySpeeds[gameSpeed] || difficultySpeeds[120];
        player = { x: canvas.width / 2, y: canvas.height / 2, width: 90, height: 90, speed: subSpeeds.surv };
        enemies = [];
        wallets = [];
        walletShields = [];
        currentWave = 1;
        waveTimer = 0;
        score = 0;
        playerHealth = 100;
        survivalShield = 0;
        scoreElement.textContent = score;
        for (let i = 0; i < 5; i++) {
            spawnWallet();
        }
    }

    function setupSudoku() {
        score = 0;
        scoreElement.textContent = "00:00"; // Using score display for timer
        sudokuTimer = 0;
        selectedCell = null;
        
        // Generate a valid Sudoku solution
        sudokuSolution = generateSudokuSolution();
        // Create puzzle by removing numbers
        sudokuGrid = createSudokuPuzzle(sudokuSolution, 40); // 40 hints
        
        if (sudokuInterval) clearInterval(sudokuInterval);
        sudokuInterval = setInterval(() => {
            if (gameActive) {
                sudokuTimer++;
                const mins = Math.floor(sudokuTimer / 60).toString().padStart(2, '0');
                const secs = (sudokuTimer % 60).toString().padStart(2, '0');
                scoreElement.textContent = `${mins}:${secs}`;
            }
        }, 1000);
    }

    function generateSudokuSolution() {
        const board = Array(9).fill().map(() => Array(9).fill(0));
        fillSudoku(board);
        return board;
    }

    function fillSudoku(board) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (board[row][col] === 0) {
                    const nums = [1,2,3,4,5,6,7,8,9].sort(() => Math.random() - 0.5);
                    for (let num of nums) {
                        if (isSudokuValid(board, row, col, num)) {
                            board[row][col] = num;
                            if (fillSudoku(board)) return true;
                            board[row][col] = 0;
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    function isSudokuValid(board, row, col, num) {
        for (let i = 0; i < 9; i++) {
            if (board[row][i] === num || board[i][col] === num) return false;
            const boxRow = 3 * Math.floor(row / 3) + Math.floor(i / 3);
            const boxCol = 3 * Math.floor(col / 3) + i % 3;
            if (board[boxRow][boxCol] === num) return false;
        }
        return true;
    }

    function createSudokuPuzzle(solution, hints) {
        const puzzle = solution.map(row => row.map(cell => ({ v: cell, fixed: true, conflict: false })));
        let toRemove = 81 - hints;
        while (toRemove > 0) {
            const r = Math.floor(Math.random() * 9);
            const c = Math.floor(Math.random() * 9);
            if (puzzle[r][c].v !== 0) {
                puzzle[r][c].v = 0;
                puzzle[r][c].fixed = false;
                toRemove--;
            }
        }
        return puzzle;
    }

    function spawnWallet() {
        wallets.push({
            x: 100 + Math.random() * (canvas.width - 200),
            y: 100 + Math.random() * (canvas.height - 200),
            secured: false,
            securityProgress: 0
        });
    }

    function setupVerifyLadder() {
        const subSpeeds = difficultySpeeds[gameSpeed] || difficultySpeeds[120];
        player = { x: canvas.width / 2, y: canvas.height / 2, width: 90, height: 90, speed: subSpeeds.surv };
        enemies = [];
        ladderProofs = [];
        badgeTier = 0;
        proofsCollected = 0;
        score = 0;
        playerHealth = 100;
        survivalShield = 0;
        scoreElement.textContent = score;
        lastSpawn = 0;
        lastAttack = 0;
    }

    function spawnScanBatch() {
        for (let i = 0; i < 5; i++) {
            const type = Math.random() > 0.4 ? 'human' : 'bot';
            scanQueue.push({
                x: canvas.width + (i * 300),
                y: 200,
                type: type,
                img: type === 'human' ? (Math.random() > 0.5 ? playerImg : humanMaskImg) : botImg,
                scanned: false
            });
        }
    }

    function updateHealthUI() {
        healthContainer.textContent = '❤️'.repeat(scanHealth);
    }

    function resetGame() {
        score = 0;
        scoreElement.textContent = score;
        gameOverMsg.classList.add('hidden');
        startBtn.style.display = 'block';
        gameActive = false;

        if (gameType === 'snake') {
            snake = [
                { x: 600, y: 400 },
                { x: 500, y: 400 },
                { x: 400, y: 400 }
            ];
            nextDir = { x: 100, y: 0 };
            dx = 100; dy = 0;
            spawnFood();
        } else if (gameType === 'pacman') {
            setupPacman();
        } else if (gameType === 'runner') {
            setupRunner();
        } else if (gameType === 'survival') {
            setupSurvival();
        } else if (gameType === 'walletraid') {
            setupWalletRaid();
        } else if (gameType === 'verifyladder') {
            setupVerifyLadder();
        } else if (gameType === 'sudoku') {
            setupSudoku();
        } else {
            setupScanLab();
        }
        
        draw();
    }

    function spawnFood() {
        let newX, newY;
        let onSnake = true;
        
        while (onSnake) {
            newX = Math.floor(Math.random() * 12) * 100;
            newY = Math.floor(Math.random() * 8) * 100;
            onSnake = snake.some(part => part.x === newX && part.y === newY);
        }
        
        food = { x: newX, y: newY };
    }

    function drawHUD() {
        const lightBgGames = ['mos', 'walletraid', 'sudoku', 'survival', 'snake', 'runner', 'scanlab'];
        const isLightBg = lightBgGames.includes(gameType);
        
        ctx.fillStyle = isLightBg ? '#000' : '#fff';
        ctx.font = 'bold 24px Outfit';
        ctx.textAlign = 'right';
        
        let hs = highScores[gameType] || 0;
        if (gameType === 'survival' || gameType === 'sudoku') {
            const currentMins = Math.floor((gameType === 'survival' ? (Date.now() - startTime)/1000 : sudokuTimer) / 60).toString().padStart(2, '0');
            const currentSecs = (Math.floor(gameType === 'survival' ? (Date.now() - startTime)/1000 : sudokuTimer) % 60).toString().padStart(2, '0');
            
            ctx.fillText(`TIME: ${currentMins}:${currentSecs}`, canvas.width - 20, 40);
            ctx.font = 'bold 18px Outfit';
            ctx.fillStyle = isLightBg ? 'rgba(0, 0, 0, 0.6)' : 'rgba(255, 255, 255, 0.6)';
            ctx.fillText(`BEST: ${hs}s`, canvas.width - 20, 70);
        } else {
            ctx.fillText(`SCORE: ${score}`, canvas.width - 20, 40);
            ctx.font = 'bold 18px Outfit';
            ctx.fillStyle = isLightBg ? 'rgba(0, 0, 0, 0.6)' : 'rgba(255, 255, 255, 0.6)';
            ctx.fillText(`BEST: ${hs}`, canvas.width - 20, 70);
        }
        ctx.textAlign = 'left';
    }

    function draw() {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (gameType === 'snake') {
            ctx.drawImage(arenaBg, 0, 0, canvas.width, canvas.height);
            ctx.drawImage(botImg, food.x + 5, food.y + 5, 90, 90);
            
            // Draw Chain Links (Connecting lines)
            ctx.strokeStyle = '#00C2FF';
            ctx.lineWidth = 10;
            ctx.beginPath();
            snake.forEach((part, i) => {
                const centerX = part.x + 50;
                const centerY = part.y + 50;
                if (i === 0) {
                    ctx.moveTo(centerX, centerY);
                } else {
                    ctx.lineTo(centerX, centerY);
                }
            });
            ctx.stroke();

            // Draw Segments
            snake.forEach((part, i) => {
                const img = i === 0 ? zkImg : humanMaskImg;
                ctx.drawImage(img, part.x + 5, part.y + 5, 90, 90);
            });
            drawHUD();
        } else if (gameType === 'pacman') {
            // ... (Pacman drawing)
            ctx.globalAlpha = 0.3;
            ctx.drawImage(mazeBg, 0, 0, canvas.width, canvas.height);
            ctx.globalAlpha = 1.0;
            // Walls, Nodes, Powerups, Enemies, Player
            ctx.fillStyle = '#0052FF';
            for (let y = 0; y < 8; y++) {
                for (let x = 0; x < 12; x++) {
                    if (maze[y][x] === 1) ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
                }
            }
            nodes.forEach(n => { if (!n.collected) { ctx.fillStyle = '#00C2FF'; ctx.beginPath(); ctx.arc(n.x * tileSize + 50, n.y * tileSize + 50, 8, 0, Math.PI*2); ctx.fill(); }});
            powerups.forEach(p => { if (!p.collected) ctx.drawImage(powerupImg, p.x * tileSize+10, p.y * tileSize+10, 80, 80); });
            enemies.forEach(e => ctx.drawImage(botImg, e.x+10, e.y+10, 80, 80));
            ctx.drawImage(authMode ? humanMaskImg : playerImg, player.x+10, player.y+10, 80, 80);
            
            if (authMode) {
                ctx.strokeStyle = '#00C2FF';
                ctx.lineWidth = 6;
                ctx.strokeRect(player.x+5, player.y+5, tileSize-10, tileSize-10);
                ctx.lineWidth = 1;
            }
            drawHUD();
        } else if (gameType === 'survival') {
            ctx.drawImage(arenaBg, 0, 0, canvas.width, canvas.height);
            // Drops
            drops.forEach(d => {
                let img = zkProofImg;
                if (d.type === 'heal') img = walletImg;
                if (d.type === 'shield') img = shieldImg;
                ctx.drawImage(img, d.x - 25, d.y - 25, 50, 50);
            });
            // Projectiles
            ctx.fillStyle = '#00C2FF';
            projectiles.forEach(p => {
                ctx.beginPath();
                ctx.arc(p.x, p.y, 8, 0, Math.PI*2);
                ctx.fill();
            });
            // Enemies
            enemies.forEach(e => {
                ctx.drawImage(botImg, e.x, e.y, 80, 80);
            });
            // Player
            ctx.drawImage(survivalShield > 0 ? humanMaskImg : playerImg, player.x, player.y, player.width, player.height);
            if (survivalShield > 0) {
                ctx.strokeStyle = '#00C2FF';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(player.x + player.width/2, player.y + player.height/2, 60, 0, Math.PI*2);
                ctx.stroke();
            }
            drawSurvivalHUD();
            drawHUD();
        } else if (gameType === 'runner') {
            const bgW = canvas.width;
            ctx.drawImage(mazeBg, -runnerBgOffset, 0, bgW, canvas.height);
            ctx.drawImage(mazeBg, bgW - runnerBgOffset, 0, bgW, canvas.height);
            runnerObstacles.forEach(obs => ctx.drawImage(botImg, obs.x, obs.y, obs.width, obs.height));
            runnerCollectibles.forEach(col => ctx.drawImage(zkImg, col.x, col.y, col.width, col.height));

            if (runnerVerified) {
                ctx.shadowBlur = 30;
                ctx.shadowColor = '#00C2FF';
            }
            const pImg = runnerVerified ? humanMaskImg : playerImg;
            ctx.drawImage(pImg, runnerPlayer.x, runnerPlayer.y, runnerPlayer.width, runnerPlayer.height);
            ctx.shadowBlur = 0;

            ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            ctx.fillRect(400, 40, 400, 30);
            const meterW = (runnerMeter / 100) * 400;
            ctx.fillStyle = runnerVerified ? '#00C2FF' : '#0052FF';
            ctx.fillRect(400, 40, meterW, 30);
            
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 2;
            ctx.strokeRect(400, 40, 400, 30);
            
            ctx.fillStyle = '#000';
            ctx.font = 'bold 20px Outfit';
            ctx.textAlign = 'center';
            ctx.fillText(runnerVerified ? 'VERIFIED MODE ACTIVE' : 'VERIFICATION METER', 600, 30);
            ctx.textAlign = 'left'; 
            drawHUD();
        } else if (gameType === 'walletraid') {
            ctx.drawImage(arenaBg, 0, 0, canvas.width, canvas.height);
            wallets.forEach(w => {
                const img = w.secured ? zkSecuredImg : walletImg;
                ctx.drawImage(img, w.x - 45, w.y - 45, 90, 90);
                if (!w.secured && w.securityProgress > 0) {
                    ctx.strokeStyle = '#00C2FF';
                    ctx.beginPath();
                    ctx.arc(w.x, w.y, 60, 0, Math.PI * 2 * (w.securityProgress / 100));
                    ctx.stroke();
                }
            });
            // Draw Shields
            walletShields.forEach(s => {
                ctx.drawImage(shieldImg, s.x, s.y, 60, 60);
            });
            enemies.forEach(e => ctx.drawImage(botImg, e.x - 40, e.y - 40, 80, 80));
            ctx.drawImage(survivalShield > 0 ? humanMaskImg : playerImg, player.x, player.y, player.width, player.height);
            if (survivalShield > 0) {
                ctx.strokeStyle = '#00C2FF';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(player.x + 45, player.y + 45, 60, 0, Math.PI*2);
                ctx.stroke();
            }
            drawHUD();
            ctx.fillStyle = '#0052FF';
            ctx.font = 'bold 24px Outfit';
            ctx.fillText(`WAVE: ${currentWave}`, 20, 40);
        } else if (gameType === 'mos') {
            ctx.drawImage(whiteBg, 0, 0, canvas.width, canvas.height);
            
            mosEntities.forEach(ent => {
                ctx.drawImage(ent.img, ent.x, ent.y, ent.width, ent.height);
            });

            // Draw Feedback stickers
            if (scanFeedback) {
                ctx.drawImage(scanFeedback.img, scanFeedback.x, scanFeedback.y, 100, 100);
            }

            drawHUD();
        } else if (gameType === 'sudoku') {
            ctx.drawImage(arenaBg, 0, 0, canvas.width, canvas.height);
            
            const gridSize = 720;
            const cellSize = gridSize / 9;
            const offsetX = (canvas.width - gridSize) / 2;
            const offsetY = (canvas.height - gridSize) / 2;

            // Draw Cells
            sudokuGrid.forEach((row, r) => {
                row.forEach((cell, c) => {
                    const x = offsetX + c * cellSize;
                    const y = offsetY + r * cellSize;
                    
                    // Highlight selected
                    if (selectedCell && selectedCell.r === r && selectedCell.c === c) {
                        ctx.fillStyle = 'rgba(0, 82, 255, 0.2)';
                        ctx.fillRect(x, y, cellSize, cellSize);
                    }
                    
                    // Highlight conflicts
                    if (cell.conflict) {
                        ctx.fillStyle = 'rgba(255, 0, 0, 0.4)';
                        ctx.fillRect(x, y, cellSize, cellSize);
                        ctx.strokeStyle = '#ff0000';
                        ctx.lineWidth = 4;
                        ctx.strokeRect(x+2, y+2, cellSize-4, cellSize-4);
                    }

                    // Draw Mask
                    if (cell.v !== 0) {
                        ctx.drawImage(sudokuMasks[cell.v - 1], x + 10, y + 10, cellSize - 20, cellSize - 20);
                        if (cell.fixed) {
                            ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
                            ctx.fillRect(x, y, cellSize, cellSize);
                        }
                    }
                });
            });

            // Draw Grid Lines
            ctx.strokeStyle = 'rgba(0, 82, 255, 0.5)';
            ctx.lineWidth = 2;
            for (let i = 0; i <= 9; i++) {
                const pos = i * cellSize;
                // Bold lines for 3x3
                ctx.lineWidth = (i % 3 === 0) ? 5 : 2;
                
                // Vertical
                ctx.beginPath();
                ctx.moveTo(offsetX + pos, offsetY);
                ctx.lineTo(offsetX + pos, offsetY + gridSize);
                ctx.stroke();
                
                // Horizontal
                ctx.beginPath();
                ctx.moveTo(offsetX, offsetY + pos);
                ctx.lineTo(offsetX + gridSize, offsetY + pos);
                ctx.stroke();
            }

            if (hasSudokuConflicts()) {
                ctx.fillStyle = '#ff4b4b';
                ctx.font = '900 32px Outfit';
                ctx.textAlign = 'center';
                ctx.fillText('NETWORK CONFLICTS DETECTED', canvas.width / 2, 40);
            }

            drawHUD();
        } else {
            ctx.drawImage(mazeBg, 0, 0, canvas.width, canvas.height);
            ctx.drawImage(scanOverlayImg, 400, 100, 400, 400);
            scanQueue.forEach(item => ctx.drawImage(item.img, item.x, item.y, 250, 250));
            let badge = basicBadgeImg;
            if (scanStreak >= 20) badge = premiumBadgeImg;
            else if (scanStreak >= 10) badge = verifiedBadgeImg;
            ctx.drawImage(badge, 50, 50, 80, 80);
            if (scanFeedback) ctx.drawImage(scanFeedback.img, scanFeedback.x, scanFeedback.y, 100, 100);
            drawHUD();
        }
    }

    function movePacman() {
        // Pixel-based movement for smoothness
        const subSpeeds = difficultySpeeds[gameSpeed] || difficultySpeeds[120];
        const speed = subSpeeds.pac;
        
        // Decide next direction if at tile center
        if (player.x % tileSize === 0 && player.y % tileSize === 0) {
            player.gridX = player.x / tileSize;
            player.gridY = player.y / tileSize;

            // Check if we can apply nextDir
            const nextX = player.gridX + player.nextDir.x;
            const nextY = player.gridY + player.nextDir.y;
            if (nextX >= 0 && nextX < 12 && nextY >= 0 && nextY < 8 && maze[nextY][nextX] !== 1) {
                player.dir = { ...player.nextDir };
            }
            
            // If current dir is blocked, stop
            const stopX = player.gridX + player.dir.x;
            const stopY = player.gridY + player.dir.y;
            
            // Allow moving "down" out of the map IF at a warp point
            if (stopY === 8 && warpCycle.includes(player.gridX) && player.dir.y === 1) {
                // Let it through to trigger warp logic
            } else if (stopX < 0 || stopX >= 12 || stopY < 0 || stopY >= 9 || (stopY < 8 && maze[stopY][stopX] === 1)) {
                player.dir = { x: 0, y: 0 };
            }

            // Collect Nodes
            nodes.forEach(node => {
                if (!node.collected && node.x === player.gridX && node.y === player.gridY) {
                    node.collected = true;
                    score += 10;
                    scoreElement.textContent = score;
                }
            });

            // Collect Powerups
            powerups.forEach(pu => {
                if (!pu.collected && pu.x === player.gridX && pu.y === player.gridY) {
                    pu.collected = true;
                    score += 50;
                    scoreElement.textContent = score;
                    activateAuthMode();
                }
            });
        }

        player.x += player.dir.x * speed;
        player.y += player.dir.y * speed;

        // Warp Logic: Bottom Edge Trigger (Pixel threshold)
        if (player.y > 720 && player.dir.y === 1) {
            const currentIdx = warpCycle.indexOf(player.gridX);
            if (currentIdx !== -1) {
                const nextIdx = (currentIdx + 1) % warpCycle.length;
                player.gridX = warpCycle[nextIdx];
                player.x = player.gridX * tileSize;
                player.y = 700;
                player.dir = { x: 0, y: -1 }; // Snap back in
                player.nextDir = { x: 0, y: -1 };
            }
        }

        // Boundary Clamp Security
        player.x = Math.max(0, Math.min(canvas.width - tileSize, player.x));
        player.y = Math.max(0, Math.min(canvas.height - tileSize, player.y));
    }

    function activateAuthMode() {
        authMode = true;
        if (authTimer) clearTimeout(authTimer);
        authTimer = setTimeout(() => {
            authMode = false;
        }, 8000); // 8 seconds for giga-scale
    }

    function moveEnemies() {
        const subSpeeds = difficultySpeeds[gameSpeed] || difficultySpeeds[120];
        const eSpeed = subSpeeds.bot;
        enemies.forEach(en => {
            // Very simple AI: Move towards player if not blocked
            if (en.x % tileSize === 0 && en.y % tileSize === 0) {
                en.gridX = en.x / tileSize;
                en.gridY = en.y / tileSize;

                // Collision with player
                if (en.gridX === player.gridX && en.gridY === player.gridY) {
                    if (authMode) {
                        // Reset enemy to start (Home base at x=5,6 y=4)
                        en.gridX = 5; en.gridY = 4;
                        en.x = en.gridX * tileSize;
                        en.y = en.gridY * tileSize;
                        score += 100;
                        scoreElement.textContent = score;
                        return;
                    } else {
                        endGame();
                    }
                }

                // Decide direction
                const possibleDirs = [
                    { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }
                ].filter(d => {
                    const nx = en.gridX + d.x;
                    const ny = en.gridY + d.y;
                    // Allowance for warp
                    if (ny === 8 && warpCycle.includes(en.gridX) && d.y === 1) return true;
                    return nx >= 0 && nx < 12 && ny >= 0 && ny < 8 && maze[ny][nx] !== 1;
                });

                if (possibleDirs.length > 0) {
                    // Random or Chase Player
                    if (Math.random() > 0.6) {
                        en.dir = possibleDirs[Math.floor(Math.random() * possibleDirs.length)];
                    } else {
                        // Chase
                        let bestDir = possibleDirs[0];
                        let minDist = 1000;
                        possibleDirs.forEach(d => {
                            const nx = en.gridX + d.x;
                            const ny = en.gridY + d.y;
                            const dist = Math.abs(nx - player.gridX) + Math.abs(ny - player.gridY);
                            if (dist < minDist) {
                                minDist = dist;
                                bestDir = d;
                            }
                        });
                        en.dir = bestDir;
                    }
                }
            }
            en.x += en.dir.x * eSpeed;
            en.y += en.dir.y * eSpeed;

            // Warp Logic for Bots
            if (en.y > 700 && en.dir.y === 1) {
                const cIdx = warpCycle.indexOf(en.gridX);
                if (cIdx !== -1) {
                    const nIdx = (cIdx + 1) % warpCycle.length;
                    en.gridX = warpCycle[nIdx];
                    en.x = en.gridX * tileSize;
                    en.y = 700;
                    en.dir = { x: 0, y: -1 };
                }
            }

            // Boundary Clamp Security
            en.x = Math.max(0, Math.min(canvas.width - tileSize, en.x));
            en.y = Math.max(0, Math.min(canvas.height - tileSize, en.y));
        });
    }

    function moveRunner() {
        // Scrolling
        runnerBgOffset = (runnerBgOffset + runnerSpeed / 2) % canvas.width;
        
        // Physics
        runnerPlayer.dy += runnerGravity;
        runnerPlayer.y += runnerPlayer.dy;
        
        if (runnerPlayer.y > runnerGround) {
            runnerPlayer.y = runnerGround;
            runnerPlayer.dy = 0;
            runnerPlayer.jumping = false;
            runnerPlayer.jumpCount = 0;
        }

        // Spawn Objects
        if (Math.random() < 0.02) spawnRunnerObjects();

        // Move & Check Obstacles
        for (let i = runnerObstacles.length - 1; i >= 0; i--) {
            const obs = runnerObstacles[i];
            obs.x -= runnerSpeed;

            // Collision
            if (
                runnerPlayer.x < obs.x + obs.width - 20 &&
                runnerPlayer.x + runnerPlayer.width - 20 > obs.x &&
                runnerPlayer.y < obs.y + obs.height - 20 &&
                runnerPlayer.y + runnerPlayer.height - 20 > obs.y
            ) {
                if (runnerVerified) {
                    // Destroy obstacle
                    runnerObstacles.splice(i, 1);
                    score += 50;
                    scoreElement.textContent = score;
                } else {
                    return endGame();
                }
            }

            if (obs.x < -200) runnerObstacles.splice(i, 1);
        }

        // Move & Check Collectibles
        for (let i = runnerCollectibles.length - 1; i >= 0; i--) {
            const col = runnerCollectibles[i];
            col.x -= runnerSpeed;

            if (
                runnerPlayer.x < col.x + col.width &&
                runnerPlayer.x + runnerPlayer.width > col.x &&
                runnerPlayer.y < col.y + col.height &&
                runnerPlayer.y + runnerPlayer.height > col.y
            ) {
                runnerCollectibles.splice(i, 1);
                score += 20;
                scoreElement.textContent = score;
                runnerMeter = Math.min(100, runnerMeter + 10);
                if (runnerMeter >= 100 && !runnerVerified) activateVerifiedMode();
            }

            if (col.x < -200) runnerCollectibles.splice(i, 1);
        }

        // Increase difficulty
        runnerSpeed += 0.001;
    }

    function spawnRunnerObjects() {
        const type = Math.random();
        if (type < 0.4) {
            // Obstacle (Bot)
            runnerObstacles.push({ x: canvas.width + 100, y: runnerGround + 20, width: 80, height: 80 });
        } else if (type < 0.7) {
            // Collectible (ZK Proof)
            const y = Math.random() > 0.5 ? runnerGround - 150 : runnerGround - 50;
            runnerCollectibles.push({ x: canvas.width + 100, y: y, width: 60, height: 60 });
        }
    }

    function moveSnake() {
        dx = nextDir.x;
        dy = nextDir.y;
        const head = { x: snake[0].x + dx, y: snake[0].y + dy };
        snake.unshift(head);

        if (head.x === food.x && head.y === food.y) {
            score += 10;
            scoreElement.textContent = score;
            spawnFood();
        } else {
            snake.pop();
        }

        // Wall & Self Collision
        if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height || 
            snake.slice(1).some(p => p.x === head.x && p.y === head.y)) {
            endGame();
        }
    }

    function activateVerifiedMode() {
        runnerVerified = true;
        runnerSpeed += 5;
        if (authTimer) clearTimeout(authTimer);
        authTimer = setTimeout(() => {
            runnerVerified = false;
            runnerSpeed -= 5;
            runnerMeter = 0;
        }, 6000);
    }

    function endGame() {
        gameActive = false;
        gameOverMsg.classList.remove('hidden');

        // High Score Processing
        let currentScore = score;
        if (gameType === 'survival') currentScore = survivalTimer;
        
        if (currentScore > (highScores[gameType] || 0)) {
            highScores[gameType] = currentScore;
            localStorage.setItem('billions_highscores', JSON.stringify(highScores));
        }

        if (gameType === 'survival') {
            gameOverMsg.innerHTML = `GAME OVER!<br>SURVIVED: ${survivalTimer}s<br>SCORE: ${score}`;
        } else {
            gameOverMsg.textContent = 'GAME OVER! Press Start to Retry';
        }
        startBtn.style.display = 'block';
    }

    function gameLoop(timestamp) {
        if (!gameActive) return;
        
        if (gameType === 'snake') {
            if (timestamp - lastSnakeUpdate > gameSpeed) {
                moveSnake();
                draw();
                lastSnakeUpdate = timestamp;
            }
            requestAnimationFrame(gameLoop);
        } else if (gameType === 'walletraid') {
            moveWalletRaid();
            draw();
            requestAnimationFrame(gameLoop);
        } else if (gameType === 'mos') {
            moveMos();
            draw();
            requestAnimationFrame(gameLoop);
        } else if (gameType === 'pacman') {
            movePacman();
            moveEnemies();
            draw();
            if (nodes.every(n => n.collected)) {
                gameOverMsg.textContent = 'NETWORK SECURED! YOU WIN';
                return endGame();
            }
            requestAnimationFrame(gameLoop);
        } else if (gameType === 'runner') {
            moveRunner();
            draw();
            requestAnimationFrame(gameLoop);
        } else if (gameType === 'survival') {
            moveSurvival();
            draw();
            requestAnimationFrame(gameLoop);
        } else if (gameType === 'sudoku') {
            draw();
            requestAnimationFrame(gameLoop);
        } else {
            // Scan Lab loop
            moveScanLab();
            draw();
            requestAnimationFrame(gameLoop);
        }
    }

    function moveScanLab() {
        if (scanQueue.length === 0) spawnScanBatch();

        const current = scanQueue[0];
        scanQueue.forEach(item => {
            item.x -= scanSpeed;
        });

        // Automated failure if it slides past scanner (x=400 to 800)
        // Scanner is at 400. Objects move left. If item.x < 350, it's missed.
        if (current && current.x < 350 && !current.scanned) {
            handleScanResult(false); // Missed it
            scanQueue.shift();
        }

        // Feedback timer
        if (scanFeedback) {
            scanTimer++;
            if (scanTimer > 30) {
                scanFeedback = null;
                scanTimer = 0;
            }
        }

        // Difficulty Increase
        scanSpeed += 0.0005;
    }

    function handleScanResult(isCorrect, type) {
        if (isCorrect) {
            score += 100;
            scanStreak++;
            // Show shield for bots, verified badge for humans
            scanFeedback = { 
                img: type === 'human' ? verifiedImg : shieldImg, 
                x: 550, y: 350 
            };
        } else {
            scanHealth--;
            scanStreak = 0;
            updateHealthUI();
            scanFeedback = { img: failedImg, x: 550, y: 350 };
            if (scanHealth <= 0) endGame();
        }
        scoreElement.textContent = score;
    }

    // Survival Engine
    function moveSurvival() {
        const subSpeeds = difficultySpeeds[gameSpeed] || difficultySpeeds[120];
        
        // Player Movement
        let moveX = 0;
        let moveY = 0;
        if (keys['arrowup'] || keys['w']) moveY -= 1;
        if (keys['arrowdown'] || keys['s']) moveY += 1;
        if (keys['arrowleft'] || keys['a']) moveX -= 1;
        if (keys['arrowright'] || keys['d']) moveX += 1;
        
        if (moveX !== 0 || moveY !== 0) {
            const mag = Math.sqrt(moveX * moveX + moveY * moveY);
            player.x += (moveX / mag) * player.speed;
            player.y += (moveY / mag) * player.speed;
        }
        
        // Clamp player
        player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
        player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));
        
        // Spawn Enemies
        const now = Date.now();
        if (gameActive) survivalTimer = Math.floor((now - startTime) / 1000);
        
        if (now - lastSpawn > spawnRate) {
            spawnSurvivalEnemy();
            lastSpawn = now;
            spawnRate = Math.max(400, spawnRate - 10);
        }
        
        // Move Enemies
        enemies.forEach((enemy) => {
            const edx = (player.x + player.width/2) - (enemy.x + 40);
            const edy = (player.y + player.height/2) - (enemy.y + 40);
            const dist = Math.sqrt(edx * edx + edy * edy);
            if (dist > 0) {
                enemy.x += (edx / dist) * subSpeeds.sbot;
                enemy.y += (edy / dist) * subSpeeds.sbot;
            }
            
            // Player Collision
            if (dist < 60) {
                if (survivalShield > 0) {
                    survivalShield -= 0.5;
                } else {
                    playerHealth -= 0.5;
                    if (playerHealth <= 0) endGame();
                }
            }
        });
        
        // Auto Shoot removed - now manual
        
        // Update Projectiles
        projectiles.forEach((p, pi) => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > canvas.width || p.y < 0 || p.y > canvas.height) {
                projectiles.splice(pi, 1);
                return;
            }
            // Enemy Collision
            enemies.forEach((e, ei) => {
                const bdx = (e.x + 40) - p.x;
                const bdy = (e.y + 40) - p.y;
                const bdist = Math.sqrt(bdx * bdx + bdy * bdy);
                if (bdist < 40) {
                    // Enemy Dead
                    const dropType = Math.random() < 0.1 ? (Math.random() < 0.5 ? 'heal' : 'shield') : 'xp';
                    drops.push({ x: e.x + 40, y: e.y + 40, type: dropType });
                    enemies.splice(ei, 1);
                    projectiles.splice(pi, 1);
                    score += 10;
                    scoreElement.textContent = score;
                }
            });
        });
        
        // Update Drops
        drops.forEach((d, di) => {
            const ddx = (player.x + player.width/2) - d.x;
            const ddy = (player.y + player.height/2) - d.y;
            const ddist = Math.sqrt(ddx * ddx + ddy * ddy);
            if (ddist < 50) {
                if (d.type === 'xp') {
                    xp += 1;
                    if (xp >= level * 10) levelUp();
                } else if (d.type === 'heal') {
                    playerHealth = Math.min(100, playerHealth + 20);
                } else if (d.type === 'shield') {
                    survivalShield = 100;
                }
                drops.splice(di, 1);
            }
        });
    }

    function spawnSurvivalEnemy() {
        let x, y;
        if (Math.random() < 0.5) {
            x = Math.random() < 0.5 ? -100 : canvas.width + 100;
            y = Math.random() * canvas.height;
        } else {
            x = Math.random() * canvas.width;
            y = Math.random() < 0.5 ? -100 : canvas.height + 100;
        }
        enemies.push({ x, y });
    }

    function shootSurvival(targetX, targetY) {
        const now = Date.now();
        if (now - lastAttack < attackSpeed) return;
        lastAttack = now;

        const pdx = targetX - (player.x + player.width/2);
        const pdy = targetY - (player.y + player.height/2);
        const pdist = Math.sqrt(pdx * pdx + pdy * pdy);
        
        if (pdist > 0) {
            projectiles.push({
                x: player.x + player.width/2,
                y: player.y + player.height/2,
                vx: (pdx / pdist) * 12,
                vy: (pdy / pdist) * 12
            });
        }
    }

    function levelUp() {
        xp = 0;
        level++;
        player.speed += 0.2;
        attackSpeed = Math.max(150, attackSpeed - 40);
    }

    function drawSurvivalHUD() {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(20, 20, 200, 20);
        ctx.fillStyle = '#FF4B4B';
        ctx.fillRect(20, 20, (playerHealth / 100) * 200, 20);
        
        // XP Bar
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(20, 50, 200, 10);
        ctx.fillStyle = '#00C2FF';
        ctx.fillRect(20, 50, (xp / (level * 10)) * 200, 10);
        
        ctx.fillStyle = '#000'; // Black for white background
        ctx.font = 'bold 20px Outfit';
        ctx.fillText(`LVL ${level}`, 20, 90);
    }

    function moveWalletRaid() {
        const subSpeeds = difficultySpeeds[gameSpeed] || difficultySpeeds[120];
        
        // Player Movement (Generic)
        let moveX = 0, moveY = 0;
        if (keys['arrowup'] || keys['w']) moveY -= 1;
        if (keys['arrowdown'] || keys['s']) moveY += 1;
        if (keys['arrowleft'] || keys['a']) moveX -= 1;
        if (keys['arrowright'] || keys['d']) moveX += 1;
        if (moveX !== 0 || moveY !== 0) {
            const mag = Math.sqrt(moveX * moveX + moveY * moveY);
            player.x += (moveX / mag) * player.speed;
            player.y += (moveY / mag) * player.speed;
        }
        player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
        player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));

        if (survivalShield > 0) survivalShield -= 0.1;

        // Wave Logic
        waveTimer++;
        if (waveTimer > 600) { // Every ~10 seconds
            currentWave++;
            waveTimer = 0;
            spawnWallet();
            // Spawn shield chance
            if (Math.random() > 0.5) {
                walletShields.push({
                    x: Math.random() * (canvas.width - 100),
                    y: Math.random() * (canvas.height - 100)
                });
            }
        }

        // Spawn Enemies per wave
        if (enemies.length < Math.ceil((currentWave + 2) / 2)) {
            enemies.push({
                x: Math.random() > 0.5 ? -50 : canvas.width + 50,
                y: Math.random() * canvas.height,
                target: null
            });
        }

        // Powerup logic
        walletShields.forEach((s, si) => {
            const sdx = (player.x + 45) - (s.x + 25);
            const sdy = (player.y + 45) - (s.y + 25);
            const sdist = Math.sqrt(sdx*sdx + sdy*sdy);
            if (sdist < 60) {
                survivalShield = 150; // ~2.5 seconds of invuln
                // Action: Eliminate ALL bots on pickup
                if (enemies.length > 0) {
                    score += enemies.length * 100;
                    enemies = []; // Network Purge
                    scoreElement.textContent = score;
                }
                walletShields.splice(si, 1);
            }
        });

        // Wallet Logic: Player Securing
        wallets.forEach(w => {
            if (!w.secured) {
                const pdx = (player.x + 45) - w.x;
                const pdy = (player.y + 45) - w.y;
                const pdist = Math.sqrt(pdx * pdx + pdy * pdy);
                if (pdist < 80) {
                    w.securityProgress += 1;
                    if (w.securityProgress >= 100) {
                        w.secured = true;
                        score += 500;
                        scoreElement.textContent = score;
                    }
                } else if (w.securityProgress > 0) {
                    w.securityProgress -= 0.2;
                }
            }
        });

        // Enemy Logic: Stealing
        enemies.forEach((e, ei) => {
            const targetWallets = wallets.filter(w => !w.secured);
            
            if (targetWallets.length === 0) {
                // If no wallets, target player
                const edx = (player.x + 45) - e.x;
                const edy = (player.y + 45) - e.y;
                const dist = Math.sqrt(edx * edx + edy * edy);
                if (dist > 0) {
                    e.x += (edx / dist) * subSpeeds.sbot;
                    e.y += (edy / dist) * subSpeeds.sbot;
                }
                if (dist < 40) {
                    if (survivalShield > 0) {
                        enemies.splice(ei, 1);
                        score += 100;
                        scoreElement.textContent = score;
                    } else {
                        endGame();
                    }
                }
            } else {
                // Target nearest unsecured wallet - RE-SCAN EVERY FRAME
                let minDist = 3000;
                let bestTarget = null;
                targetWallets.forEach(tw => {
                    const tdist = Math.sqrt(Math.pow(tw.x - e.x, 2) + Math.pow(tw.y - e.y, 2));
                    if (tdist < minDist) {
                        minDist = tdist;
                        bestTarget = tw;
                    }
                });
                
                if (bestTarget) {
                    const edx = bestTarget.x - e.x;
                    const edy = bestTarget.y - e.y;
                    const dist = Math.sqrt(edx * edx + edy * edy);
                    
                    if (dist > 2) {
                        e.x += (edx / dist) * (subSpeeds.sbot * 0.8);
                        e.y += (edy / dist) * (subSpeeds.sbot * 0.8);
                    } else {
                        // Reached wallet! STEAL!
                        const walletIdx = wallets.indexOf(bestTarget);
                        if (walletIdx > -1) {
                            wallets.splice(walletIdx, 1);
                            if (wallets.filter(w => !w.secured).length === 0 && wallets.length < 3) {
                                endGame();
                            }
                        }
                    }
                }

                // Check collision with player even when targeting wallets
                const pdx = (player.x + 45) - e.x;
                const pdy = (player.y + 45) - e.y;
                const pdist = Math.sqrt(pdx * pdx + pdy * pdy);
                if (pdist < 45) {
                    if (survivalShield > 0) {
                        enemies.splice(ei, 1);
                        score += 100;
                        scoreElement.textContent = score;
                    } else {
                        endGame();
                    }
                }
            }
        });
    }

    function moveMos() {
        const difficultyData = difficultySpeeds[gameSpeed] || difficultySpeeds[120];
        let speedMultiplier = (difficultyData.pac / 5); 
        if (gameSpeed === 250) speedMultiplier = 0.4; // Explicit 50% reduction for Easy

        mosSpawnTimer++;
        const spawnRate = Math.max(40, 120 - Math.floor(mosDifficulty * 4));
        if (mosSpawnTimer > spawnRate) {
            spawnMosEntity();
            mosSpawnTimer = 0;
        }

        mosEntities.forEach((ent, index) => {
            ent.x += ent.vx * (1 + (mosDifficulty - 1) * 0.05) * speedMultiplier;
            ent.y += ent.vy * (1 + (mosDifficulty - 1) * 0.05) * speedMultiplier;

            // Bounds check - if entity leaves screen
            if (ent.x < -100 || ent.x > canvas.width + 100 || ent.y < -100 || ent.y > canvas.height + 100) {
                if (ent.type === 'bot') {
                    // Bot escaped! Penalty.
                    score = Math.max(0, score - 50);
                } else if (ent.type === 'human' && !ent.isMasked) {
                    // Unmasked human escaped! Penalty.
                    score = Math.max(0, score - 20);
                }
                mosEntities.splice(index, 1);
                scoreElement.textContent = score;
            }
        });

        mosDifficulty += 0.0003;
    }

    function spawnMosEntity() {
        const type = Math.random() < 0.4 ? 'bot' : 'human';
        let isMasked = false;
        let img = botImg;

        if (type === 'human') {
            isMasked = Math.random() < 0.75; // 75% masked, 25% unmasked
            img = isMasked ? profileMaskedImg : profileHumanImg;
        }

        // Left-side spawn only
        let x = -100;
        let y = 100 + Math.random() * (canvas.height - 300); // Only middle band
        const speed = 4 + Math.random() * 3;
        let vx = speed;
        let vy = 0; // Pure horizontal movement

        mosEntities.push({ x, y, vx, vy, type, isMasked, img, width: 140, height: 140 });
    }

    let lastPointerPos = null;

    canvas.addEventListener('mousedown', (e) => {
        if (gameType !== 'mos') return;
        const rect = canvas.getBoundingClientRect();
        const mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
        const mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
        
        // Check smash bots or verify humans
        mosEntities.forEach((ent, index) => {
            const dist = Math.sqrt(Math.pow(mouseX - (ent.x + 70), 2) + Math.pow(mouseY - (ent.y + 70), 2));
            if (dist < 85) {
                if (ent.type === 'bot') {
                    mosEntities.splice(index, 1);
                    score += 50;
                    scoreElement.textContent = score;
                    // Feedback
                    scanFeedback = { img: checkCircleImg, x: ent.x, y: ent.y };
                    setTimeout(() => scanFeedback = null, 500);
                } else if (ent.type === 'human' && !ent.isMasked) {
                    ent.isMasked = true;
                    ent.img = profileMaskedImg;
                    score += 100;
                    scoreElement.textContent = score;
                    // Feedback effect - USE LOGO
                    scanFeedback = { img: logoImg, x: ent.x, y: ent.y };
                    setTimeout(() => scanFeedback = null, 500);
                } else if (ent.type === 'human' && ent.isMasked) {
                    // Penalty/Interaction for clicking already masked human - they disappear
                    mosEntities.splice(index, 1);
                    score = Math.max(0, score - 20);
                    scoreElement.textContent = score;
                    scanFeedback = { img: failedImg, x: ent.x, y: ent.y };
                    setTimeout(() => scanFeedback = null, 500);
                }
            }
        });
    });

    window.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        lastPointerPos = {
            x: (e.clientX - rect.left) * (canvas.width / rect.width),
            y: (e.clientY - rect.top) * (canvas.height / rect.height)
        };
    });

    window.addEventListener('mouseup', () => {
        // mosLogo removed
    });

    // Touch support for MOS
    canvas.addEventListener('touchstart', (e) => {
        if (gameType !== 'mos') return;
        const rect = canvas.getBoundingClientRect();
        const touchX = (e.touches[0].clientX - rect.left) * (canvas.width / rect.width);
        const touchY = (e.touches[0].clientY - rect.top) * (canvas.height / rect.height);
        
        // Check smash bots or verify humans
        mosEntities.forEach((ent, index) => {
            const dist = Math.sqrt(Math.pow(touchX - (ent.x + 70), 2) + Math.pow(touchY - (ent.y + 70), 2));
            if (dist < 95) {
                if (ent.type === 'bot') {
                    mosEntities.splice(index, 1);
                    score += 50;
                    scoreElement.textContent = score;
                    scanFeedback = { img: checkCircleImg, x: ent.x, y: ent.y };
                    setTimeout(() => scanFeedback = null, 500);
                } else if (ent.type === 'human' && !ent.isMasked) {
                    ent.isMasked = true;
                    ent.img = profileMaskedImg;
                    score += 100;
                    scoreElement.textContent = score;
                    scanFeedback = { img: logoImg, x: ent.x, y: ent.y };
                    setTimeout(() => scanFeedback = null, 500);
                } else if (ent.type === 'human' && ent.isMasked) {
                    mosEntities.splice(index, 1);
                    score = Math.max(0, score - 20);
                    scoreElement.textContent = score;
                    scanFeedback = { img: failedImg, x: ent.x, y: ent.y };
                    setTimeout(() => scanFeedback = null, 500);
                }
            }
        });
    });

    canvas.addEventListener('touchmove', (e) => {
        if (gameType !== 'mos' || !mosLogo.dragging) return;
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        lastPointerPos = {
            x: (e.touches[0].clientX - rect.left) * (canvas.width / rect.width),
            y: (e.touches[0].clientY - rect.top) * (canvas.height / rect.height)
        };
    });

    canvas.addEventListener('touchend', () => {
        // mosLogo removed
    });

    const btnHuman = document.getElementById('btn-human');
    const btnBot = document.getElementById('btn-bot');

    function processClassification(choice) {
        if (!gameActive || gameType !== 'scanlab') return;
        const current = scanQueue[0];
        // Only classify if within scanning range
        if (current && current.x > 350 && current.x < 650) {
            current.scanned = true;
            handleScanResult(current.type === choice, current.type);
            scanQueue.shift();
        }
    }

    if (btnHuman) btnHuman.addEventListener('click', () => processClassification('human'));
    if (btnBot) btnBot.addEventListener('click', () => processClassification('bot'));

    // Events
    document.querySelectorAll('.mini-card').forEach(card => {
        card.addEventListener('click', () => {
            if (card.classList.contains('locked')) return;
            openModal(card.dataset.game);
        });
    });

    modalClose.addEventListener('click', closeModal);

    // Initialize Sudoku Palette
    const palette = document.getElementById('sudoku-palette');
    // Add Clear Button first
    const clearDiv = document.createElement('div');
    clearDiv.className = 'palette-item clear-btn';
    clearDiv.dataset.value = 0;
    clearDiv.innerHTML = '<span style="color:#ff4444; font-weight:800; font-size:1.5rem;">X</span>';
    clearDiv.title = "Clear Cell";
    clearDiv.addEventListener('click', () => {
        if (!gameActive || gameType !== 'sudoku' || !selectedCell) return;
        const cell = sudokuGrid[selectedCell.r][selectedCell.c];
        if (cell.fixed) return;
        cell.v = 0;
        checkSudokuConflicts();
    });
    palette.appendChild(clearDiv);

    for (let i = 1; i <= 9; i++) {
        const div = document.createElement('div');
        div.className = 'palette-item';
        div.dataset.value = i;
        const img = new Image();
        img.src = `/src/assets/mask${i}.png`;
        div.appendChild(img);
        div.addEventListener('click', () => {
            if (!gameActive || gameType !== 'sudoku' || !selectedCell) return;
            const cell = sudokuGrid[selectedCell.r][selectedCell.c];
            if (cell.fixed) return;
            
            // Set value
            cell.v = parseInt(div.dataset.value);
            
            // Highlight conflicts
            checkSudokuConflicts();
            
            // Check win
            if (isSudokuFull() && !hasSudokuConflicts()) {
                setTimeout(endSudoku, 300);
            }
        });
        palette.appendChild(div);
    }

    function checkSudokuConflicts() {
        const gridValues = sudokuGrid.map(r => r.map(c => c.v));
        sudokuGrid.forEach((row, ri) => {
            row.forEach((cell, ci) => {
                if (cell.v === 0) { cell.conflict = false; return; }
                const v = cell.v;
                gridValues[ri][ci] = 0; // Temp clear to check others
                cell.conflict = !isSudokuValid(gridValues, ri, ci, v);
                gridValues[ri][ci] = v;
            });
        });
    }

    function isSudokuFull() {
        return sudokuGrid.every(row => row.every(cell => cell.v !== 0));
    }

    function hasSudokuConflicts() {
        return sudokuGrid.some(row => row.some(cell => cell.conflict));
    }

    function endSudoku() {
        gameActive = false;
        clearInterval(sudokuInterval);
        const time = sudokuTimer;
        // High score logic (lower is better for time)
        if (highScores.sudoku === 0 || time < highScores.sudoku) {
            highScores.sudoku = time;
            localStorage.setItem('billions_highscores', JSON.stringify(highScores));
        }
        gameOverMsg.textContent = `NETWORK VERIFIED! TIME: ${time}s`;
        gameOverMsg.classList.remove('hidden');
        startBtn.style.display = 'block';
    }

    canvas.addEventListener('click', (e) => {
        if (!gameActive || gameType !== 'sudoku') return;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (canvas.width / rect.width);
        const y = (e.clientY - rect.top) * (canvas.height / rect.height);
        
        // Grid is centered, 720x720 area
        const gridSize = 720;
        const offsetX = (canvas.width - gridSize) / 2;
        const offsetY = (canvas.height - gridSize) / 2;
        
        if (x >= offsetX && x <= offsetX + gridSize && y >= offsetY && y <= offsetY + gridSize) {
            const c = Math.floor((x - offsetX) / (gridSize / 9));
            const r = Math.floor((y - offsetY) / (gridSize / 9));
            selectedCell = { r, c };
            draw(); // Force redraw to show selection instantly
        }
    });

    startBtn.addEventListener('click', () => {
        if (gameActive) return;
        resetGame();
        gameActive = true;
        document.getElementById('game-instructions').classList.add('hidden'); // Hide instructions on start
        startBtn.style.display = 'none';
        gameOverMsg.textContent = 'GAME OVER! Press Start to Retry';
        gameLoop();
    });

    // Keyboard Controls (WASD + Arrows)
    window.addEventListener('keydown', e => {
        keys[e.key] = true;
        if (!gameActive) return;
        const key = e.key.toLowerCase();

        // Prevent page scrolling with controls
        const gameKeys = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '];
        if (gameKeys.includes(key)) {
            e.preventDefault();
        }

        if (gameType === 'snake') {
            if ((key === 'arrowup' || key === 'w') && dy === 0) nextDir = { x: 0, y: -100 };
            if ((key === 'arrowdown' || key === 's') && dy === 0) nextDir = { x: 0, y: 100 };
            if ((key === 'arrowleft' || key === 'a') && dx === 0) nextDir = { x: -100, y: 0 };
            if ((key === 'arrowright' || key === 'd') && dx === 0) nextDir = { x: 100, y: 0 };
        } else if (gameType === 'pacman') {
            if (key === 'arrowup' || key === 'w') player.nextDir = { x: 0, y: -1 };
            if (key === 'arrowdown' || key === 's') player.nextDir = { x: 0, y: 1 };
            if (key === 'arrowleft' || key === 'a') player.nextDir = { x: -1, y: 0 };
            if (key === 'arrowright' || key === 'd') player.nextDir = { x: 1, y: 0 };
        } else if (gameType === 'runner') {
            if ((key === 'arrowup' || key === 'w' || key === ' ') && runnerPlayer.jumpCount < 2) {
                runnerPlayer.dy = runnerJumpForce;
                runnerPlayer.jumping = true;
                runnerPlayer.jumpCount++;
            }
        } else if (gameType === 'scanlab') {
            if (key === 'h' || key === 'a' || key === 'arrowleft') processClassification('human');
            if (key === 'b' || key === 'd' || key === 'arrowright') processClassification('bot');
        }
    });

    // D-Pad Controls (Hold-to-Move)
    const dpadMap = {
        'dpad-up':    { key: 'w', axis: 'y', snake: { x: 0, y: -100 }, pac: { x: 0, y: -1 } },
        'dpad-down':  { key: 's', axis: 'y', snake: { x: 0, y: 100 },  pac: { x: 0, y: 1 } },
        'dpad-left':  { key: 'a', axis: 'x', snake: { x: -100, y: 0 }, pac: { x: -1, y: 0 } },
        'dpad-right': { key: 'd', axis: 'x', snake: { x: 100, y: 0 },  pac: { x: 1, y: 0 } }
    };

    Object.keys(dpadMap).forEach(id => {
        const btn = document.getElementById(id);
        if (!btn) return;

        const startMove = (e) => {
            e.preventDefault();
            const move = dpadMap[id];
            keys[move.key] = true;
            keys[move.key.toUpperCase()] = true; // Support both cases

            if (gameType === 'snake') {
                if (move.axis === 'y' && dy === 0) nextDir = move.snake;
                if (move.axis === 'x' && dx === 0) nextDir = move.snake;
            } else if (gameType === 'pacman') {
                player.nextDir = move.pac;
            } else if (gameType === 'runner') {
                if (id === 'dpad-up' && runnerPlayer.jumpCount < 2) {
                    runnerPlayer.dy = runnerJumpForce;
                    runnerPlayer.jumping = true;
                    runnerPlayer.jumpCount++;
                }
            }
        };

        const stopMove = () => {
            keys[dpadMap[id].key] = false;
            keys[dpadMap[id].key.toUpperCase()] = false;
        };

        btn.addEventListener('mousedown', startMove);
        btn.addEventListener('touchstart', startMove, { passive: false });
        btn.addEventListener('mouseup', stopMove);
        btn.addEventListener('touchend', stopMove);
        btn.addEventListener('mouseleave', stopMove);
    });

    // Swipe Controls
    let touchStartX = 0;
    let touchStartY = 0;
    canvas.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    canvas.addEventListener('touchend', (e) => {
        const touchEndX = e.changedTouches[0].screenX;
        const touchEndY = e.changedTouches[0].screenY;
        const diffX = touchEndX - touchStartX;
        const diffY = touchEndY - touchStartY;

        if (Math.abs(diffX) > Math.abs(diffY)) {
            if (gameType === 'snake') {
                if (diffX > 50 && dx === 0) nextDir = { x: 100, y: 0 };
                else if (diffX < -50 && dx === 0) nextDir = { x: -100, y: 0 };
            } else if (gameType === 'pacman') {
                if (diffX > 50) player.nextDir = { x: 1, y: 0 };
                else if (diffX < -50) player.nextDir = { x: -1, y: 0 };
            }
        } else {
            if (gameType === 'snake') {
                if (diffY > 50 && dy === 0) nextDir = { x: 0, y: 100 };
                else if (diffY < -50 && dy === 0) nextDir = { x: 0, y: -100 };
            } else if (gameType === 'pacman') {
                if (diffY > 50) player.nextDir = { x: 0, y: 1 };
                else if (diffY < -50) player.nextDir = { x: 0, y: -1 };
            } else {
                if (diffY < -50 && runnerPlayer.jumpCount < 2) {
                    runnerPlayer.dy = runnerJumpForce;
                    runnerPlayer.jumping = true;
                    runnerPlayer.jumpCount++;
                }
            }
        }
    }, { passive: true });

    // Manual Shooting (Survival)
    canvas.addEventListener('mousedown', e => {
        if (!gameActive || gameType !== 'survival') return;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const tx = (e.clientX - rect.left) * scaleX;
        const ty = (e.clientY - rect.top) * scaleY;
        shootSurvival(tx, ty);
    });

    canvas.addEventListener('touchstart', e => {
        if (!gameActive || gameType !== 'survival') return;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const touch = e.touches[0];
        const tx = (touch.clientX - rect.left) * scaleX;
        const ty = (touch.clientY - rect.top) * scaleY;
        shootSurvival(tx, ty);
    }, { passive: true });

    window.addEventListener('keyup', e => {
        keys[e.key] = false;
    });

    // Cinematic Slow Scroll Logic
    function slowScrollTo(targetTop, duration) {
        const startTop = window.scrollY;
        const change = targetTop - startTop;
        const startTime = performance.now();

        function animateScroll(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Ease in-out quadratic
            const ease = progress < 0.5 
                ? 2 * progress * progress 
                : 1 - Math.pow(-2 * progress + 2, 2) / 2;

            window.scrollTo(0, startTop + change * ease);

            if (progress < 1) {
                requestAnimationFrame(animateScroll);
            }
        }
        requestAnimationFrame(animateScroll);
    }

    const goToEndBtn = document.getElementById('btn-go-to-end');
    if (goToEndBtn) {
        goToEndBtn.addEventListener('click', (e) => {
            e.preventDefault();
            slowScrollTo(document.body.scrollHeight, 3500); // 3.5s for deep zoom
        });
    }

    const scrollTopBtn = document.getElementById('btn-scroll-top');
    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal(); // Close game if open
            slowScrollTo(0, 3500); // 3.5s for zoom out
        });
    }

    // Handle Canvas Resizing - ULTRA SCALE 3x Landscape
    canvas.width = 1200;
    canvas.height = 800;

    // Action Buttons Logic
    const handleJumpAction = (e) => {
        e.preventDefault();
        if (gameType === 'runner' && runnerPlayer.jumpCount < 2) {
            runnerPlayer.dy = runnerJumpForce;
            runnerPlayer.jumping = true;
            runnerPlayer.jumpCount++;
        }
    };

    const handleFireAction = (e) => {
        e.preventDefault();
        if (gameType === 'survival' || gameType === 'walletraid') {
            // Shoot in movement direction or default right
            let vx = 12, vy = 0;
            if (keys['w'] || keys['arrowup']) { vx = 0; vy = -12; }
            else if (keys['s'] || keys['arrowdown']) { vx = 0; vy = 12; }
            else if (keys['a'] || keys['arrowleft']) { vx = -12; vy = 0; }
            else if (keys['d'] || keys['arrowright']) { vx = 12; vy = 0; }
            
            projectiles.push({
                x: player.x + (player.width/2),
                y: player.y + (player.height/2),
                vx, vy
            });
        }
    };

    if (jumpBtn) {
        jumpBtn.addEventListener('mousedown', handleJumpAction);
        jumpBtn.addEventListener('touchstart', handleJumpAction, { passive: false });
    }
    if (fireBtn) {
        fireBtn.addEventListener('mousedown', handleFireAction);
        fireBtn.addEventListener('touchstart', handleFireAction, { passive: false });
    }
});
