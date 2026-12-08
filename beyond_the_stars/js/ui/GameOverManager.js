/* =========================================
   BEYOND THE STARS
   GAME OVER MANAGER

   Version : 1.0

   Responsibilities:
   - Game Over Screen
   - Death Event Detection
   - Restart Game
   - Return To Title
   - Game State Connection
   - Mobile Support
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */

const GAMEOVER_CONFIG = {

    animationDuration: 450,

    showStatistics: true,

    confirmTitleReturn: true,

    allowRestart: true,

    allowTitleReturn: true

};


/* =========================================
   02. GAME OVER MANAGER
========================================= */

const GameOverManager = {

    initialized: false,

    visible: false,

    overlay: null,

    lastGameData: null,


/* =========================================
   03. INITIALIZATION
========================================= */

    init() {

        if (this.initialized) return;

        this.initialized = true;

        this.createInterface();

        this.bindEvents();

        this.bindButtons();

        console.log(
            "BEYOND THE STARS : GAME OVER MANAGER INITIALIZED"
        );

    },


/* =========================================
   04. CREATE INTERFACE
========================================= */

    createInterface() {

        if (document.querySelector("#gameOverOverlay")) {

            this.overlay = document.querySelector(
                "#gameOverOverlay"
            );

            return;

        }


        const overlay = document.createElement("div");

        overlay.id = "gameOverOverlay";

        overlay.className = "gameover-overlay";

        overlay.hidden = true;

        overlay.setAttribute(
            "aria-hidden",
            "true"
        );

        overlay.setAttribute(
            "role",
            "dialog"
        );

        overlay.setAttribute(
            "aria-modal",
            "true"
        );

        overlay.setAttribute(
            "aria-label",
            "게임 오버"
        );


        overlay.innerHTML = `

            <div class="gameover-backdrop"></div>


            <div class="gameover-content">


                <div class="gameover-decoration">

                    <div class="gameover-orbit"></div>

                    <div class="gameover-orbit orbit-two"></div>

                    <div class="gameover-core">

                        <span>!</span>

                    </div>

                </div>


                <div class="gameover-header">

                    <span class="gameover-eyebrow">

                        SYSTEM FAILURE

                    </span>


                    <h1 class="gameover-title">

                        GAME OVER

                    </h1>


                    <p class="gameover-subtitle">

                        생명 유지 시스템이 종료되었습니다.

                    </p>

                </div>


                <div class="gameover-divider"></div>


                <div class="gameover-statistics">

                    <div class="gameover-stat">

                        <span class="stat-label">

                            PLAYER

                        </span>

                        <span
                            class="stat-value"
                            id="gameoverPlayer"
                        >

                            DEV

                        </span>

                    </div>


                    <div class="gameover-stat">

                        <span class="stat-label">

                            CHAPTER

                        </span>

                        <span
                            class="stat-value"
                            id="gameoverChapter"
                        >

                            -

                        </span>

                    </div>


                    <div class="gameover-stat">

                        <span class="stat-label">

                            DISCOVERY

                        </span>

                        <span
                            class="stat-value"
                            id="gameoverDiscovery"
                        >

                            0%

                        </span>

                    </div>


                    <div class="gameover-stat">

                        <span class="stat-label">

                            PLAY TIME

                        </span>

                        <span
                            class="stat-value"
                            id="gameoverPlayTime"
                        >

                            00:00

                        </span>

                    </div>

                </div>


                <div class="gameover-message">

                    <p>

                        DEV의 여정이 여기서 멈췄습니다.

                    </p>

                    <p>

                        아직 발견하지 못한 별들이 남아 있습니다.

                    </p>

                </div>


                <div class="gameover-actions">


                    <button
                        class="gameover-button primary"
                        data-gameover-action="restart"
                    >

                        <span>↻</span>

                        다시 시작하기

                    </button>


                    <button
                        class="gameover-button secondary"
                        data-gameover-action="title"
                    >

                        <span>⌂</span>

                        타이틀로 돌아가기

                    </button>


                </div>


                <div class="gameover-footer">

                    BEYOND THE STARS

                </div>


            </div>

        `;


        document.body.appendChild(overlay);

        this.overlay = overlay;

    },


/* =========================================
   05. EVENT CONNECTION
========================================= */

    bindEvents() {


        /* PLAYER DEATH */

        BTS.events.on(

            "bts:playerdeath",

            data => {

                this.show(data);

            }

        );


        /* GAME OVER */

        BTS.events.on(

            "bts:gameover",

            () => {

                this.show();

            }

        );


        /* GAME RESET */

        BTS.events.on(

            "bts:reset",

            () => {

                this.hide();

            }

        );


        /* STORY RESET */

        BTS.events.on(

            "bts:statereset",

            () => {

                this.hide();

            }

        );

    },


/* =========================================
   06. BUTTON EVENTS
========================================= */

    bindButtons() {

        this.overlay.addEventListener(

            "click",

            event => {

                const button = event.target.closest(
                    "[data-gameover-action]"
                );

                if (!button) return;


                const action = button.dataset.gameoverAction;


                switch (action) {


                    case "restart":

                        this.restart();

                        break;


                    case "title":

                        this.returnToTitle();

                        break;

                }

            }

        );

    },


/* =========================================
   07. GET GAME STATISTICS
========================================= */

    getStatistics() {

        if (!window.GameState) {

            return null;

        }


        const data = GameState.getState();

        const player = data.player;

        const statistics = data.statistics;

        const progress =

            GameState.getEncyclopediaProgress();


        const chapter =

            GameState.getCurrentChapter();


        return {

            player: player.name,

            chapter: chapter
                ? chapter.title
                : "-",

            discovery: progress.percentage,

            playTime: Math.floor(
                statistics.playSeconds
            )

        };

    },


/* =========================================
   08. FORMAT PLAY TIME
========================================= */

    formatTime(seconds) {

        seconds = Math.max(
            0,
            Math.floor(seconds || 0)
        );


        const minutes = Math.floor(
            seconds / 60
        );


        const remainingSeconds = seconds % 60;


        return (

            String(minutes).padStart(2, "0") +

            ":" +

            String(remainingSeconds).padStart(2, "0")

        );

    },


/* =========================================
   09. UPDATE STATISTICS
========================================= */

    updateStatistics() {

        if (!GAMEOVER_CONFIG.showStatistics) {

            return;

        }


        const data = this.getStatistics();

        if (!data) return;


        document.querySelector(
            "#gameoverPlayer"
        ).textContent = data.player;


        document.querySelector(
            "#gameoverChapter"
        ).textContent = data.chapter;


        document.querySelector(
            "#gameoverDiscovery"
        ).textContent = data.discovery + "%";


        document.querySelector(
            "#gameoverPlayTime"
        ).textContent = this.formatTime(
            data.playTime
        );


        this.lastGameData = data;

    },


/* =========================================
   10. SHOW GAME OVER
========================================= */

    show(data = {}) {

        if (!this.overlay) return;

        if (this.visible) return;


        if (
            BTS.app.currentScene === "title"
        ) {

            return;

        }


        this.visible = true;


        this.updateStatistics();


        this.overlay.hidden = false;

        this.overlay.setAttribute(
            "aria-hidden",
            "false"
        );


        document.body.classList.add(
            "game-is-over"
        );


        requestAnimationFrame(() => {

            this.overlay.classList.add("active");

        });


        BTS.events.emit(
            "bts:gameoverdisplay",
            {

                data,

                statistics: this.lastGameData

            }

        );


        setTimeout(() => {

            const button = this.overlay.querySelector(
                '[data-gameover-action="restart"]'
            );

            if (button && this.visible) {

                button.focus();

            }

        }, GAMEOVER_CONFIG.animationDuration);

    },


/* =========================================
   11. HIDE GAME OVER
========================================= */

    hide() {

        if (!this.overlay) return;

        if (!this.visible) return;


        this.visible = false;


        this.overlay.classList.remove(
            "active"
        );


        this.overlay.setAttribute(
            "aria-hidden",
            "true"
        );


        document.body.classList.remove(
            "game-is-over"
        );


        setTimeout(() => {

            if (!this.visible) {

                this.overlay.hidden = true;

            }

        }, GAMEOVER_CONFIG.animationDuration);


        BTS.events.emit(
            "bts:gameoverhide"
        );

    },


/* =========================================
   12. RESTART GAME
========================================= */

    restart() {

        if (!GAMEOVER_CONFIG.allowRestart) {

            return;

        }


        if (!window.GameState) return;


        /* RESET GAME STATE */

        BTS.events.emit(
            "bts:reset"
        );


        /* RESET GAME CONTROLLER */

        BTS.app.started = false;

        BTS.app.paused = false;

        BTS.app.startTime = null;

        BTS.app.pausedTime = 0;

        BTS.app.pauseStartedAt = null;

        BTS.app.dialogueActive = false;


        /* HIDE GAME OVER */

        this.hide();


        /* START NEW GAME */

        BTS.game.start();


        BTS.events.emit(

            "bts:newgame",

            {

                restart: true

            }

        );


        BTS.events.emit(
            "bts:gamerestart"
        );


        BTS.ui.notify(

            "새로운 여정을 시작합니다.",

            "success"

        );

    },


/* =========================================
   13. RETURN TO TITLE
========================================= */

    returnToTitle() {

        if (!GAMEOVER_CONFIG.allowTitleReturn) {

            return;

        }


        if (GAMEOVER_CONFIG.confirmTitleReturn) {

            const confirmed = window.confirm(

                "타이틀 화면으로 돌아가시겠습니까?"

            );


            if (!confirmed) return;

        }


        this.hide();


        /* RESET CONTROLLER SESSION */

        BTS.app.started = false;

        BTS.app.paused = false;

        BTS.app.startTime = null;

        BTS.app.pausedTime = 0;

        BTS.app.pauseStartedAt = null;

        BTS.app.dialogueActive = false;


        BTS.events.emit(
            "bts:sessionend"
        );


        /* RETURN TO TITLE */

        BTS.screen.show("title");


    },


/* =========================================
   14. PUBLIC API
========================================= */

    isVisible() {

        return this.visible;

    },


    getLastGameData() {

        return this.lastGameData;

    }

};


/* =========================================
   15. GLOBAL CONNECTION
========================================= */

window.GameOverManager = GameOverManager;


/* =========================================
   16. INITIALIZATION
========================================= */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => {

            GameOverManager.init();

        },

        { once: true }

    );

} else {

    GameOverManager.init();

}


/* =========================================
   END OF GAME OVER MANAGER
========================================= */


})();