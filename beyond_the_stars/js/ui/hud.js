/* =========================================
   BEYOND THE STARS
   HEADS UP DISPLAY SYSTEM

   Version : 1.0
   STEP    : UI - 02

   Features:
   - Player Status Display
   - Survival Indicators
   - Spaceship Status
   - Chapter Information
   - Playtime Display
   - Pause / Resume
   - Responsive HUD
   - Real-time GameState Connection
========================================= */

(() => {

"use strict";


/* =========================================
   01. HUD CONFIGURATION
========================================= */

const HUD_CONFIG = {

    updateInterval: 1000,

    hiddenScenes: [
        "title",
        "settings",
        "credits"
    ],

    criticalThreshold: 25,

    warningThreshold: 75

};


/* =========================================
   02. HUD MANAGER
========================================= */

const HUDManager = {


    initialized: false,

    visible: false,

    updateTimer: null,

    elements: {},


    /* =====================================
       INITIALIZE
    ===================================== */

    init() {

        if (this.initialized) return;

        this.initialized = true;


        this.createHUD();

        this.cacheElements();

        this.bindEvents();

        this.update();


        this.updateTimer = setInterval(

            () => {

                this.update();

            },

            HUD_CONFIG.updateInterval

        );


        console.log(

            "BEYOND THE STARS : HUD INITIALIZED"

        );

    },


    /* =====================================
       CREATE HUD
    ===================================== */

    createHUD() {

        if (document.getElementById("btsHUD")) {

            return;

        }


        const hud = document.createElement("div");

        hud.id = "btsHUD";

        hud.className = "bts-hud";

        hud.setAttribute("aria-label", "게임 상태 정보");


        hud.innerHTML = `

            <div class="bts-hud-top">


                <!-- CHAPTER -->

                <div class="bts-hud-chapter">

                    <span class="bts-hud-caption">

                        CURRENT MISSION

                    </span>

                    <div
                        class="bts-hud-chapter-title"
                        data-hud="chapter"
                    >

                        PROLOGUE

                    </div>

                </div>


                <!-- PLAYTIME -->

                <div class="bts-hud-time">

                    <span class="bts-hud-caption">

                        MISSION TIME

                    </span>

                    <div
                        class="bts-hud-time-value"
                        data-hud="time"
                    >

                        00:00

                    </div>

                </div>


                <!-- PAUSE -->

                <button

                    class="bts-hud-pause"

                    type="button"

                    data-action="pause-game"

                    data-no-advance

                    aria-label="게임 일시정지"

                >

                    Ⅱ

                </button>


            </div>



            <!-- PLAYER STATUS -->

            <div class="bts-hud-player">


                <div class="bts-hud-section-title">

                    <span>DEV STATUS</span>

                    <span class="bts-hud-online">

                        ● SYSTEM ONLINE

                    </span>

                </div>


                <!-- HEALTH -->

                <div class="bts-hud-metric">

                    <div class="bts-hud-metric-info">

                        <span>HEALTH</span>

                        <span data-hud="health-text">

                            100%

                        </span>

                    </div>

                    <div class="bts-hud-track">

                        <div

                            class="bts-hud-fill health-fill"

                            data-fill="health"

                        ></div>

                    </div>

                </div>


                <!-- HUNGER -->

                <div class="bts-hud-metric">

                    <div class="bts-hud-metric-info">

                        <span>HUNGER</span>

                        <span data-hud="hunger-text">

                            15%

                        </span>

                    </div>

                    <div class="bts-hud-track">

                        <div

                            class="bts-hud-fill hunger-fill"

                            data-fill="hunger"

                        ></div>

                    </div>

                </div>


                <!-- FATIGUE -->

                <div class="bts-hud-metric">

                    <div class="bts-hud-metric-info">

                        <span>FATIGUE</span>

                        <span data-hud="fatigue-text">

                            10%

                        </span>

                    </div>

                    <div class="bts-hud-track">

                        <div

                            class="bts-hud-fill fatigue-fill"

                            data-fill="fatigue"

                        ></div>

                    </div>

                </div>


            </div>



            <!-- SPACESHIP STATUS -->

            <div class="bts-hud-ship">


                <div class="bts-hud-section-title">

                    <span>SPACESHIP SYSTEMS</span>

                    <span class="bts-hud-online">

                        ● OPERATIONAL

                    </span>

                </div>


                <div class="bts-hud-ship-grid">


                    <div class="bts-hud-ship-item">

                        <span>OXYGEN</span>

                        <strong data-hud="oxygen">

                            100%

                        </strong>

                    </div>


                    <div class="bts-hud-ship-item">

                        <span>POWER</span>

                        <strong data-hud="power">

                            100%

                        </strong>

                    </div>


                    <div class="bts-hud-ship-item">

                        <span>FUEL</span>

                        <strong data-hud="fuel">

                            100%

                        </strong>

                    </div>


                    <div class="bts-hud-ship-item">

                        <span>HULL</span>

                        <strong data-hud="hull">

                            100%

                        </strong>

                    </div>


                </div>

            </div>


        `;


        document.body.appendChild(hud);


        this.injectStyles();

    },


    /* =====================================
       INJECT HUD STYLES
    ===================================== */

    injectStyles() {

        if (document.getElementById("btsHUDStyles")) {

            return;

        }


        const style = document.createElement("style");

        style.id = "btsHUDStyles";


        style.textContent = `

            .bts-hud {

                position: fixed;

                top: 20px;

                left: 50%;

                transform: translateX(-50%);

                width: min(900px, calc(100% - 40px));

                z-index: 500;

                display: none;

                grid-template-columns: 1fr 1fr;

                gap: 12px;

                color: #eaf6ff;

                font-family: inherit;

                pointer-events: none;

            }


            .bts-hud.active {

                display: grid;

                animation: btsHudAppear .6s ease;

            }


            .bts-hud-top {

                grid-column: 1 / -1;

                display: flex;

                align-items: center;

                justify-content: space-between;

                gap: 20px;

                padding: 14px 20px;

                background: rgba(5, 17, 35, .88);

                border: 1px solid rgba(115, 207, 255, .25);

                border-radius: 12px;

                backdrop-filter: blur(18px);

                box-shadow: 0 8px 35px rgba(0,0,0,.25);

            }


            .bts-hud-caption {

                display: block;

                font-size: 9px;

                letter-spacing: 2px;

                color: #7baccb;

                margin-bottom: 5px;

            }


            .bts-hud-chapter-title {

                font-size: 14px;

                font-weight: 700;

                letter-spacing: 1px;

                color: #b8eaff;

            }


            .bts-hud-time-value {

                font-size: 17px;

                font-weight: 700;

                font-variant-numeric: tabular-nums;

                color: #8ce8ff;

            }


            .bts-hud-pause {

                width: 38px;

                height: 38px;

                border: 1px solid rgba(140, 220, 255, .35);

                border-radius: 8px;

                background: rgba(40, 100, 140, .2);

                color: #b9edff;

                font-size: 17px;

                cursor: pointer;

                pointer-events: auto;

                transition: .2s;

            }


            .bts-hud-pause:hover {

                background: rgba(70, 170, 220, .35);

                border-color: #8ce8ff;

            }


            .bts-hud-player,

            .bts-hud-ship {

                padding: 18px;

                background: rgba(5, 17, 35, .86);

                border: 1px solid rgba(115, 207, 255, .2);

                border-radius: 12px;

                backdrop-filter: blur(16px);

                box-shadow: 0 8px 30px rgba(0,0,0,.2);

            }


            .bts-hud-section-title {

                display: flex;

                justify-content: space-between;

                align-items: center;

                font-size: 10px;

                font-weight: 700;

                letter-spacing: 1.5px;

                margin-bottom: 15px;

                color: #c4eaff;

            }


            .bts-hud-online {

                color: #72e6b2;

                font-size: 8px;

                letter-spacing: 1px;

            }


            .bts-hud-metric {

                margin-bottom: 12px;

            }


            .bts-hud-metric:last-child {

                margin-bottom: 0;

            }


            .bts-hud-metric-info {

                display: flex;

                justify-content: space-between;

                font-size: 10px;

                margin-bottom: 6px;

                color: #a8c8df;

            }


            .bts-hud-track {

                width: 100%;

                height: 5px;

                background: rgba(255,255,255,.09);

                border-radius: 10px;

                overflow: hidden;

            }


            .bts-hud-fill {

                height: 100%;

                width: 0%;

                border-radius: 10px;

                transition: width .5s ease;

            }


            .health-fill {

                background: linear-gradient(

                    90deg,

                    #40dca7,

                    #8affd1

                );

            }


            .hunger-fill {

                background: linear-gradient(

                    90deg,

                    #f4a54f,

                    #ffce79

                );

            }


            .fatigue-fill {

                background: linear-gradient(

                    90deg,

                    #8d83ff,

                    #c5a6ff

                );

            }


            .bts-hud-fill.is-critical {

                background: linear-gradient(

                    90deg,

                    #ff5353,

                    #ff9898

                );

            }


            .bts-hud-ship-grid {

                display: grid;

                grid-template-columns: 1fr 1fr;

                gap: 16px;

            }


            .bts-hud-ship-item {

                display: flex;

                flex-direction: column;

                gap: 6px;

            }


            .bts-hud-ship-item span {

                font-size: 9px;

                letter-spacing: 1px;

                color: #7baccb;

            }


            .bts-hud-ship-item strong {

                font-size: 17px;

                color: #8ce8ff;

                font-variant-numeric: tabular-nums;

            }


            .bts-hud-ship-item strong.is-critical {

                color: #ff7373;

            }


            @keyframes btsHudAppear {

                from {

                    opacity: 0;

                    transform: translate(-50%, -15px);

                }

                to {

                    opacity: 1;

                    transform: translate(-50%, 0);

                }

            }


            @media (max-width: 600px) {

                .bts-hud {

                    top: 8px;

                    width: calc(100% - 16px);

                    gap: 7px;

                }


                .bts-hud-top {

                    padding: 10px 12px;

                    gap: 8px;

                }


                .bts-hud-chapter-title {

                    font-size: 11px;

                }


                .bts-hud-time-value {

                    font-size: 14px;

                }


                .bts-hud-player,

                .bts-hud-ship {

                    padding: 11px;

                }


                .bts-hud-section-title {

                    font-size: 8px;

                    letter-spacing: .5px;

                }


                .bts-hud-online {

                    font-size: 7px;

                }


                .bts-hud-metric-info {

                    font-size: 9px;

                }


                .bts-hud-ship-grid {

                    gap: 12px;

                }


                .bts-hud-ship-item strong {

                    font-size: 14px;

                }

            }

        `;


        document.head.appendChild(style);

    },


    /* =====================================
       CACHE ELEMENTS
    ===================================== */

    cacheElements() {

        this.elements = {

            root: document.getElementById("btsHUD"),

            chapter: document.querySelector(

                '[data-hud="chapter"]'

            ),

            time: document.querySelector(

                '[data-hud="time"]'

            )

        };

    },


    /* =====================================
       EVENT CONNECTION
    ===================================== */

    bindEvents() {

        if (!window.BTS || !window.BTS.events) {

            console.warn(

                "HUD: BTS event system unavailable."

            );

            return;

        }


        const events = window.BTS.events;


        const refreshEvents = [

            "bts:needsupdate",

            "bts:playerchange",

            "bts:shipchange",

            "bts:statechange",

            "bts:staterestored",

            "bts:statereset",

            "bts:stateready",

            "bts:chapterchange",

            "bts:foodconsumed",

            "bts:sleep",

            "bts:celestialdiscovered"

        ];


        refreshEvents.forEach(eventName => {

            events.on(

                eventName,

                () => this.update()

            );

        });


        events.on(

            "bts:screenchange",

            data => {

                this.handleScene(data.scene);

            }

        );


        events.on(

            "bts:start",

            () => {

                this.show();

                this.update();

            }

        );


        events.on(

            "bts:newgame",

            () => {

                this.show();

                this.update();

            }

        );


        events.on(

            "bts:pause",

            () => {

                this.setPauseButton(true);

            }

        );


        events.on(

            "bts:resume",

            () => {

                this.setPauseButton(false);

            }

        );


        events.on(

            "bts:gameover",

            () => {

                this.hide();

            }

        );


        events.on(

            "bts:storycomplete",

            () => {

                this.hide();

            }

        );

    },


    /* =====================================
       SCENE HANDLING
    ===================================== */

    handleScene(sceneName) {

        if (

            HUD_CONFIG.hiddenScenes.includes(sceneName)

        ) {

            this.hide();

            return;

        }


        if (

            window.BTS &&

            window.BTS.app.started

        ) {

            this.show();

        }


    },


    /* =====================================
       UPDATE ALL HUD DATA
    ===================================== */

    update() {

        if (!this.elements.root) return;


        if (!window.GameState) return;


        const state = window.GameState.getState();


        if (!state) return;


        this.updatePlayer(state.player);

        this.updateShip(state.ship);

        this.updateChapter(state.story);

        this.updateTime();

    },


    /* =====================================
       PLAYER STATUS
    ===================================== */

    updatePlayer(player) {

        if (!player) return;


        this.setMetric(

            "health",

            player.health,

            player.maxHealth,

            true

        );


        this.setMetric(

            "hunger",

            player.hunger,

            100,

            false

        );


        this.setMetric(

            "fatigue",

            player.fatigue,

            100,

            false

        );

    },


    /* =====================================
       SHIP STATUS
    ===================================== */

    updateShip(ship) {

        if (!ship) return;


        const properties = [

            "oxygen",

            "power",

            "fuel",

            "hull"

        ];


        properties.forEach(property => {

            const element = document.querySelector(

                `[data-hud="${property}"]`

            );


            if (!element) return;


            const value = Math.round(

                ship[property] ?? 0

            );


            element.textContent = `${value}%`;


            element.classList.toggle(

                "is-critical",

                value <= HUD_CONFIG.criticalThreshold

            );

        });

    },


    /* =====================================
       METRIC UPDATE
    ===================================== */

    setMetric(

        name,

        value,

        maximum,

        reverse = false

    ) {

        const numericValue = Math.max(

            0,

            Math.min(

                maximum,

                Number(value) || 0

            )

        );


        const percentage = (

            numericValue / maximum

        ) * 100;


        const fill = document.querySelector(

            `[data-fill="${name}"]`

        );


        const text = document.querySelector(

            `[data-hud="${name}-text"]`

        );


        if (fill) {

            fill.style.width = `${percentage}%`;


            const critical = reverse

                ? percentage <= HUD_CONFIG.criticalThreshold

                : percentage >= HUD_CONFIG.warningThreshold;


            fill.classList.toggle(

                "is-critical",

                critical

            );

        }


        if (text) {

            text.textContent =

                `${Math.round(percentage)}%`;

        }

    },


    /* =====================================
       CHAPTER UPDATE
    ===================================== */

    updateChapter(story) {

        if (!story) return;


        const chapter =

            window.GameState.getCurrentChapter();


        if (!chapter || !this.elements.chapter) {

            return;

        }


        this.elements.chapter.textContent =

            chapter.title;

    },


    /* =====================================
       PLAYTIME UPDATE
    ===================================== */

    updateTime() {

        if (!this.elements.time) return;


        let seconds = 0;


        if (

            window.BTS &&

            window.BTS.game

        ) {

            seconds = window.BTS.game.elapsed();

        }


        const minutes = Math.floor(

            seconds / 60

        );


        const remainingSeconds = seconds % 60;


        this.elements.time.textContent =

            `${String(minutes).padStart(2, "0")}:` +

            `${String(remainingSeconds).padStart(2, "0")}`;

    },


    /* =====================================
       PAUSE BUTTON
    ===================================== */

    setPauseButton(paused) {

        const button = document.querySelector(

            ".bts-hud-pause"

        );


        if (!button) return;


        if (paused) {

            button.dataset.action = "resume-game";

            button.textContent = "▶";

            button.setAttribute(

                "aria-label",

                "게임 재개"

            );

        } else {

            button.dataset.action = "pause-game";

            button.textContent = "Ⅱ";

            button.setAttribute(

                "aria-label",

                "게임 일시정지"

            );

        }

    },


    /* =====================================
       SHOW HUD
    ===================================== */

    show() {

        if (!this.elements.root) return;


        this.elements.root.classList.add("active");


        this.visible = true;


        this.update();

    },


    /* =====================================
       HIDE HUD
    ===================================== */

    hide() {

        if (!this.elements.root) return;


        this.elements.root.classList.remove("active");


        this.visible = false;

    },


    /* =====================================
       DESTROY
    ===================================== */

    destroy() {

        if (this.updateTimer) {

            clearInterval(this.updateTimer);

            this.updateTimer = null;

        }


        if (this.elements.root) {

            this.elements.root.remove();

        }


        this.initialized = false;

        this.visible = false;

        this.elements = {};

    }

};


/* =========================================
   03. GLOBAL CONNECTION
========================================= */

window.HUDManager = HUDManager;


if (window.BTS) {

    window.BTS.hud = HUDManager;

}


/* =========================================
   04. INITIALIZATION
========================================= */

function initializeHUD() {

    HUDManager.init();

}


if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        initializeHUD,

        { once: true }

    );

} else {

    initializeHUD();

}


/* =========================================
   END OF HUD.JS
========================================= */

})();