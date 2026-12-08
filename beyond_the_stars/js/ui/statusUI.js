/* =========================================
   BEYOND THE STARS
   STATUS UI SYSTEM

   Version : 1.0
   STEP    : 10

   Responsibilities:
   - Player Health UI
   - Hunger UI
   - Fatigue UI
   - Spaceship Status UI
   - Chapter Display
   - Play Time Display
   - Real-time State Synchronization
========================================= */


(() => {


/* =========================================
   01. STATUS UI MANAGER
========================================= */


const StatusUI = {


    initialized: false,

    container: null,

    updateTimer: null,


    /* =====================================
       02. INITIALIZE
    ===================================== */


    init() {

        if (this.initialized) return;

        this.injectStyles();

        this.createHUD();

        this.bindEvents();

        this.initialized = true;

        this.update();

        this.updateVisibility();


        console.log(
            "BEYOND THE STARS : STATUS UI INITIALIZED"
        );

    },


    /* =====================================
       03. CREATE HUD
    ===================================== */


    createHUD() {

        if (document.querySelector("#btsStatusHUD")) {

            this.container = document.querySelector(
                "#btsStatusHUD"
            );

            return;

        }


        const hud = document.createElement("aside");

        hud.id = "btsStatusHUD";

        hud.className = "bts-status-hud";

        hud.setAttribute(
            "aria-label",
            "DEV 상태 정보"
        );


        hud.innerHTML = `

            <div class="bts-hud-panel">


                <!-- HEADER -->

                <div class="bts-hud-header">

                    <div class="bts-hud-brand">

                        <div class="bts-hud-indicator"></div>

                        <div>

                            <span class="bts-hud-title">
                                DEV SYSTEM
                            </span>

                            <span class="bts-hud-subtitle">
                                LIFE SUPPORT MONITOR
                            </span>

                        </div>

                    </div>


                    <div class="bts-hud-clock"
                         data-hud="time">

                        00:00

                    </div>

                </div>


                <!-- CHAPTER -->

                <div class="bts-hud-chapter">

                    <span class="bts-hud-section-label">
                        CURRENT MISSION
                    </span>

                    <div data-hud="chapter">

                        잊혀진 기억

                    </div>

                </div>


                <!-- PLAYER STATUS -->

                <div class="bts-hud-section">

                    <div class="bts-hud-section-title">

                        <span>PLAYER STATUS</span>

                        <span class="bts-hud-live">
                            ● LIVE
                        </span>

                    </div>


                    <!-- HEALTH -->

                    <div class="bts-meter">

                        <div class="bts-meter-info">

                            <span>HEALTH</span>

                            <span data-hud="health-value">
                                100 / 100
                            </span>

                        </div>


                        <div class="bts-meter-track">

                            <div
                                class="bts-meter-fill health-fill"
                                data-fill="health">
                            </div>

                        </div>

                    </div>


                    <!-- HUNGER -->

                    <div class="bts-meter">

                        <div class="bts-meter-info">

                            <span>HUNGER</span>

                            <span data-hud="hunger-value">
                                15%

                            </span>

                        </div>


                        <div class="bts-meter-track">

                            <div
                                class="bts-meter-fill hunger-fill"
                                data-fill="hunger">
                            </div>

                        </div>

                    </div>


                    <!-- FATIGUE -->

                    <div class="bts-meter">

                        <div class="bts-meter-info">

                            <span>FATIGUE</span>

                            <span data-hud="fatigue-value">
                                10%

                            </span>

                        </div>


                        <div class="bts-meter-track">

                            <div
                                class="bts-meter-fill fatigue-fill"
                                data-fill="fatigue">
                            </div>

                        </div>

                    </div>

                </div>


                <!-- SPACESHIP STATUS -->

                <div class="bts-hud-section ship-section">

                    <div class="bts-hud-section-title">

                        <span>SPACESHIP STATUS</span>

                        <span class="bts-hud-live">
                            ● ONLINE
                        </span>

                    </div>


                    <div class="bts-ship-grid">


                        <div class="bts-ship-item">

                            <span>HULL</span>

                            <strong data-hud="hull-value">
                                100%
                            </strong>

                            <div class="bts-mini-track">

                                <div
                                    data-fill="hull"
                                    class="bts-meter-fill hull-fill">
                                </div>

                            </div>

                        </div>


                        <div class="bts-ship-item">

                            <span>OXYGEN</span>

                            <strong data-hud="oxygen-value">
                                100%
                            </strong>

                            <div class="bts-mini-track">

                                <div
                                    data-fill="oxygen"
                                    class="bts-meter-fill oxygen-fill">
                                </div>

                            </div>

                        </div>


                        <div class="bts-ship-item">

                            <span>POWER</span>

                            <strong data-hud="power-value">
                                100%
                            </strong>

                            <div class="bts-mini-track">

                                <div
                                    data-fill="power"
                                    class="bts-meter-fill power-fill">
                                </div>

                            </div>

                        </div>


                        <div class="bts-ship-item">

                            <span>FUEL</span>

                            <strong data-hud="fuel-value">
                                100%
                            </strong>

                            <div class="bts-mini-track">

                                <div
                                    data-fill="fuel"
                                    class="bts-meter-fill fuel-fill">
                                </div>

                            </div>

                        </div>


                    </div>

                </div>


                <!-- FOOTER -->

                <div class="bts-hud-footer">

                    <span>BEYOND THE STARS</span>

                    <span data-hud="system">
                        SYSTEM NORMAL
                    </span>

                </div>


            </div>

        `;


        document.body.appendChild(hud);

        this.container = hud;

    },


    /* =====================================
       04. UPDATE METER
    ===================================== */


    setMeter(name, value, max = 100, reverse = false) {

        if (!this.container) return;


        const fill = this.container.querySelector(
            `[data-fill="${name}"]`
        );


        const valueElement = this.container.querySelector(
            `[data-hud="${name}-value"]`
        );


        if (!fill) return;


        const percentage = Math.max(

            0,

            Math.min(

                100,

                (value / max) * 100

            )

        );


        fill.style.width = `${percentage}%`;


        const dangerValue = reverse
            ? percentage <= 20
            : percentage >= 80;


        const warningValue = reverse
            ? percentage <= 40
            : percentage >= 60;


        fill.classList.toggle(
            "is-warning",
            warningValue && !dangerValue
        );


        fill.classList.toggle(
            "is-danger",
            dangerValue
        );


        if (valueElement) {

            if (name === "health") {

                valueElement.textContent =
                    `${Math.ceil(value)} / ${max}`;

            } else {

                valueElement.textContent =
                    `${Math.ceil(value)}%`;

            }

        }

    },


    /* =====================================
       05. UPDATE PLAYER STATUS
    ===================================== */


    updatePlayer() {

        if (!window.GameState) return;


        const player = GameState.getPlayer();

        if (!player) return;


        this.setMeter(

            "health",

            player.health,

            player.maxHealth,

            true

        );


        this.setMeter(

            "hunger",

            player.hunger

        );


        this.setMeter(

            "fatigue",

            player.fatigue

        );

    },


    /* =====================================
       06. UPDATE SPACESHIP STATUS
    ===================================== */


    updateShip() {

        if (!window.GameState) return;


        const ship = GameState.getShip();

        if (!ship) return;


        this.setMeter(

            "hull",

            ship.hull,

            100,

            true

        );


        this.setMeter(

            "oxygen",

            ship.oxygen,

            100,

            true

        );


        this.setMeter(

            "power",

            ship.power,

            100,

            true

        );


        this.setMeter(

            "fuel",

            ship.fuel,

            100,

            true

        );

    },


    /* =====================================
       07. UPDATE CHAPTER
    ===================================== */


    updateChapter() {

        if (!window.GameState) return;


        const chapter = GameState.getCurrentChapter();


        if (!chapter) return;


        const element = this.container.querySelector(

            '[data-hud="chapter"]'

        );


        if (element) {

            element.textContent = chapter.title;

        }

    },


    /* =====================================
       08. UPDATE PLAY TIME
    ===================================== */


    updateTime() {

        if (!window.BTS) return;


        const elapsed = BTS.game.elapsed();


        const minutes = Math.floor(

            elapsed / 60

        );


        const seconds = elapsed % 60;


        const formatted =

            String(minutes).padStart(2, "0") +

            ":" +

            String(seconds).padStart(2, "0");


        const element = this.container.querySelector(

            '[data-hud="time"]'

        );


        if (element) {

            element.textContent = formatted;

        }

    },


    /* =====================================
       09. UPDATE SYSTEM STATUS
    ===================================== */


    updateSystemStatus() {

        if (!window.GameState) return;


        const player = GameState.getPlayer();

        const ship = GameState.getShip();


        const element = this.container.querySelector(

            '[data-hud="system"]'

        );


        if (!element) return;


        let status = "SYSTEM NORMAL";


        if (player.health <= 20) {

            status = "CRITICAL HEALTH";

        }

        else if (ship.oxygen <= 20) {

            status = "OXYGEN WARNING";

        }

        else if (ship.hull <= 20) {

            status = "HULL CRITICAL";

        }

        else if (player.hunger >= 80) {

            status = "HUNGER WARNING";

        }

        else if (player.fatigue >= 80) {

            status = "FATIGUE WARNING";

        }


        element.textContent = status;


        element.classList.toggle(

            "system-danger",

            status !== "SYSTEM NORMAL"

        );

    },


    /* =====================================
       10. UPDATE ALL
    ===================================== */


    update() {

        if (!this.container) return;


        this.updatePlayer();

        this.updateShip();

        this.updateChapter();

        this.updateTime();

        this.updateSystemStatus();

    },


    /* =====================================
       11. EVENT CONNECTION
    ===================================== */


    bindEvents() {

        if (!window.BTS) return;


        const events = BTS.events;


        const refresh = () => {

            this.update();

        };


        events.on(

            "bts:needsupdate",

            refresh

        );


        events.on(

            "bts:playerchange",

            refresh

        );


        events.on(

            "bts:shipchange",

            refresh

        );


        events.on(

            "bts:statechange",

            refresh

        );


        events.on(

            "bts:chapterchange",

            refresh

        );


        events.on(

            "bts:foodconsumed",

            refresh

        );


        events.on(

            "bts:sleep",

            refresh

        );


        events.on(

            "bts:staterestored",

            refresh

        );


        events.on(

            "bts:statereset",

            refresh

        );


        events.on(

            "bts:screenchange",

            () => {

                this.updateVisibility();

                this.update();

            }

        );


        events.on(

            "bts:start",

            () => {

                this.updateVisibility();

                this.update();

            }

        );


        events.on(

            "bts:newgame",

            () => {

                this.updateVisibility();

                this.update();

            }

        );


    },


    /* =====================================
       12. VISIBILITY
    ===================================== */


    updateVisibility() {

        if (!this.container) return;


        const scene = BTS.app.currentScene;


        const started = BTS.app.started;


        if (scene === "title" || !started) {

            this.container.classList.remove("visible");

        }

        else {

            this.container.classList.add("visible");

        }

    },


    /* =====================================
       13. CSS INJECTION
    ===================================== */


    injectStyles() {

        if (document.querySelector("#btsStatusStyles")) {

            return;

        }


        const style = document.createElement("style");

        style.id = "btsStatusStyles";


        style.textContent = `


        /* HUD CONTAINER */


        .bts-status-hud {

            position: fixed;

            top: max(20px, env(safe-area-inset-top));

            left: max(20px, env(safe-area-inset-left));

            width: 310px;

            z-index: 900;

            pointer-events: none;

            opacity: 0;

            transform: translateX(-20px);

            transition:

                opacity .5s ease,

                transform .5s ease;

            font-family: inherit;

            color: #e8f4ff;

        }


        .bts-status-hud.visible {

            opacity: 1;

            transform: translateX(0);

        }


        /* MAIN PANEL */


        .bts-hud-panel {

            padding: 20px;

            border: 1px solid rgba(125, 205, 255, .22);

            border-radius: 16px;

            background:

                linear-gradient(

                    145deg,

                    rgba(9, 24, 44, .94),

                    rgba(4, 12, 27, .92)

                );

            backdrop-filter: blur(18px);

            -webkit-backdrop-filter: blur(18px);

            box-shadow:

                0 12px 40px rgba(0, 0, 0, .35),

                inset 0 1px 0 rgba(255, 255, 255, .06);

        }


        /* HEADER */


        .bts-hud-header {

            display: flex;

            justify-content: space-between;

            align-items: center;

            padding-bottom: 16px;

            border-bottom: 1px solid rgba(140, 200, 255, .13);

        }


        .bts-hud-brand {

            display: flex;

            align-items: center;

            gap: 11px;

        }


        .bts-hud-indicator {

            width: 9px;

            height: 9px;

            border-radius: 50%;

            background: #63e6c0;

            box-shadow: 0 0 12px #63e6c0;

            animation: btsPulse 2s infinite;

        }


        .bts-hud-title {

            display: block;

            font-size: 13px;

            font-weight: 800;

            letter-spacing: 2px;

        }


        .bts-hud-subtitle {

            display: block;

            margin-top: 4px;

            font-size: 8px;

            letter-spacing: 1.3px;

            color: #7896b5;

        }


        .bts-hud-clock {

            font-size: 19px;

            font-weight: 700;

            font-variant-numeric: tabular-nums;

            color: #91e4ff;

            letter-spacing: 1px;

        }


        /* CHAPTER */


        .bts-hud-chapter {

            padding: 15px 0;

            border-bottom: 1px solid rgba(140, 200, 255, .13);

        }


        .bts-hud-section-label {

            display: block;

            margin-bottom: 7px;

            font-size: 9px;

            letter-spacing: 1.5px;

            color: #7797b9;

        }


        .bts-hud-chapter [data-hud="chapter"] {

            font-size: 15px;

            font-weight: 700;

            color: #e8f5ff;

        }


        /* SECTION */


        .bts-hud-section {

            padding-top: 16px;

        }


        .bts-hud-section-title {

            display: flex;

            justify-content: space-between;

            align-items: center;

            margin-bottom: 14px;

            font-size: 10px;

            font-weight: 800;

            letter-spacing: 1.4px;

            color: #9cb9d7;

        }


        .bts-hud-live {

            color: #63e6c0;

            font-size: 8px;

            letter-spacing: 1px;

        }


        /* METERS */


        .bts-meter {

            margin-bottom: 13px;

        }


        .bts-meter-info {

            display: flex;

            justify-content: space-between;

            margin-bottom: 7px;

            font-size: 10px;

            letter-spacing: .7px;

            color: #c3d6e9;

        }


        .bts-meter-track {

            height: 5px;

            overflow: hidden;

            border-radius: 10px;

            background: rgba(255, 255, 255, .09);

        }


        .bts-meter-fill {

            width: 100%;

            height: 100%;

            border-radius: 10px;

            transition:

                width .5s ease,

                background .3s ease;

        }


        .health-fill {

            background: linear-gradient(

                90deg,

                #36c995,

                #7af0c5

            );

        }


        .hunger-fill {

            background: linear-gradient(

                90deg,

                #e8a34d,

                #ffcf79

            );

        }


        .fatigue-fill {

            background: linear-gradient(

                90deg,

                #8a83ed,

                #b6a7ff

            );

        }


        .hull-fill {

            background: #65c6ff;

        }


        .oxygen-fill {

            background: #63e6c0;

        }


        .power-fill {

            background: #e8cf72;

        }


        .fuel-fill {

            background: #b39aff;

        }


        /* WARNING STATES */


        .bts-meter-fill.is-warning {

            background: #ffbd58 !important;

        }


        .bts-meter-fill.is-danger {

            background: #ff596d !important;

            box-shadow: 0 0 8px rgba(255, 89, 109, .45);

        }


        /* SPACESHIP */


        .ship-section {

            padding-top: 17px;

            border-top: 1px solid rgba(140, 200, 255, .13);

        }


        .bts-ship-grid {

            display: grid;

            grid-template-columns: 1fr 1fr;

            gap: 15px 18px;

        }


        .bts-ship-item {

            display: flex;

            flex-direction: column;

            gap: 6px;

        }


        .bts-ship-item span {

            font-size: 9px;

            letter-spacing: 1px;

            color: #829fbd;

        }


        .bts-ship-item strong {

            font-size: 14px;

            font-weight: 700;

            color: #e6f5ff;

        }


        .bts-mini-track {

            height: 3px;

            border-radius: 10px;

            overflow: hidden;

            background: rgba(255, 255, 255, .1);

        }


        /* FOOTER */


        .bts-hud-footer {

            display: flex;

            justify-content: space-between;

            margin-top: 18px;

            padding-top: 12px;

            border-top: 1px solid rgba(140, 200, 255, .13);

            font-size: 8px;

            letter-spacing: 1px;

            color: #6686a5;

        }


        .bts-hud-footer [data-hud="system"] {

            color: #63e6c0;

        }


        .bts-hud-footer .system-danger {

            color: #ff596d !important;

            animation: btsWarning 1s infinite;

        }


        /* ANIMATIONS */


        @keyframes btsPulse {

            0%, 100% {

                opacity: 1;

                box-shadow: 0 0 12px #63e6c0;

            }

            50% {

                opacity: .4;

                box-shadow: 0 0 3px #63e6c0;

            }

        }


        @keyframes btsWarning {

            0%, 100% {

                opacity: 1;

            }

            50% {

                opacity: .45;

            }

        }


        /* MOBILE */


        @media (max-width: 600px) {


            .bts-status-hud {

                top: max(8px, env(safe-area-inset-top));

                left: max(8px, env(safe-area-inset-left));

                width: min(270px, calc(100vw - 16px));

            }


            .bts-hud-panel {

                padding: 13px;

                border-radius: 12px;

            }


            .bts-hud-header {

                padding-bottom: 10px;

            }


            .bts-hud-title {

                font-size: 11px;

            }


            .bts-hud-clock {

                font-size: 15px;

            }


            .bts-hud-chapter {

                padding: 10px 0;

            }


            .bts-hud-section {

                padding-top: 11px;

            }


            .bts-meter {

                margin-bottom: 9px;

            }


            .bts-ship-grid {

                gap: 10px 14px;

            }


            .bts-hud-footer {

                margin-top: 12px;

            }

        }


        `;


        document.head.appendChild(style);

    }

};


/* =========================================
   14. GLOBAL CONNECTION
========================================= */


window.StatusUI = StatusUI;


if (window.BTS) {

    window.BTS.statusUI = StatusUI;

}


/* =========================================
   15. INITIALIZATION
========================================= */


if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => {

            StatusUI.init();

        }

    );

}

else {

    StatusUI.init();

}


/* =========================================
   END OF STATUS UI
========================================= */


})();