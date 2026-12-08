/* =========================================
   BEYOND THE STARS
   PAUSE MANAGER

   Version : 1.0
   STEP    : PAUSE SYSTEM

   Responsibilities:
   - Game Pause
   - Game Resume
   - Pause Interface
   - Save Connection
   - Settings Connection
   - Title Navigation
   - Keyboard Support
   - Mobile Support
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */

const PAUSE_CONFIG = {

    animationDuration: 300,

    pauseOnEscape: true,

    pauseOnVisibilityChange: false,

    allowSave: true,

    allowSettings: true,

    allowTitleReturn: true

};


/* =========================================
   02. PAUSE MANAGER
========================================= */

const PauseManager = {


    initialized: false,

    overlay: null,

    isVisible: false,


/* =========================================
   03. INITIALIZATION
========================================= */

    init() {

        if (this.initialized) return;

        this.initialized = true;


        this.createInterface();

        this.bindEvents();

        this.bindKeyboard();


        console.log(
            "BEYOND THE STARS : PAUSE MANAGER INITIALIZED"
        );

    },


/* =========================================
   04. CREATE PAUSE INTERFACE
========================================= */

    createInterface() {

        if (document.querySelector("#pauseOverlay")) {

            this.overlay = document.querySelector(
                "#pauseOverlay"
            );

            return;

        }


        const overlay = document.createElement("div");

        overlay.id = "pauseOverlay";

        overlay.className = "pause-overlay";

        overlay.setAttribute("aria-hidden", "true");

        overlay.setAttribute("role", "dialog");

        overlay.setAttribute("aria-modal", "true");

        overlay.setAttribute(
            "aria-label",
            "게임 일시정지 메뉴"
        );


        overlay.innerHTML = `

            <div class="pause-backdrop"></div>

            <div class="pause-panel">

                <div class="pause-header">

                    <span class="pause-eyebrow">
                        BEYOND THE STARS
                    </span>

                    <h1 class="pause-title">
                        PAUSED
                    </h1>

                    <p class="pause-subtitle">
                        우주의 시간이 잠시 멈췄습니다.
                    </p>

                </div>


                <div class="pause-divider"></div>


                <div class="pause-menu">

                    <button
                        class="pause-button primary"
                        data-action="resume-game"
                    >

                        <span class="pause-button-icon">
                            ▶
                        </span>

                        <span>계속하기</span>

                    </button>


                    <button
                        class="pause-button"
                        data-action="save-game"
                    >

                        <span class="pause-button-icon">
                            ◈
                        </span>

                        <span>게임 저장</span>

                    </button>


                    <button
                        class="pause-button"
                        data-action="open-settings"
                    >

                        <span class="pause-button-icon">
                            ⚙
                        </span>

                        <span>환경 설정</span>

                    </button>


                    <button
                        class="pause-button danger"
                        data-action="return-title"
                    >

                        <span class="pause-button-icon">
                            ↩
                        </span>

                        <span>타이틀로 돌아가기</span>

                    </button>

                </div>


                <div class="pause-footer">

                    <span>
                        PRESS ESC TO RESUME
                    </span>

                </div>

            </div>

        `;


        const root = document.querySelector("#gameRoot");

        (root || document.body).appendChild(overlay);


        this.overlay = overlay;

    },


/* =========================================
   05. EVENT CONNECTION
========================================= */

    bindEvents() {


        /* GAME PAUSE */

        BTS.events.on(

            "bts:pause",

            () => {

                this.show();

            }

        );


        /* GAME RESUME */

        BTS.events.on(

            "bts:resume",

            () => {

                this.hide();

            }

        );


        /* ESCAPE KEY */

        BTS.events.on(

            "bts:escape",

            () => {

                if (PAUSE_CONFIG.pauseOnEscape) {

                    this.toggle();

                }

            }

        );


        /* SCREEN CHANGE */

        BTS.events.on(

            "bts:screenchange",

            data => {

                if (data.scene === "title") {

                    this.hide();

                    if (BTS.app.paused) {

                        BTS.game.resume();

                    }

                }

            }

        );


        /* GAME RESET */

        BTS.events.on(

            "bts:reset",

            () => {

                this.hide();

            }

        );


        /* GAME OVER */

        BTS.events.on(

            "bts:gameover",

            () => {

                this.hide();

            }

        );


        /* WINDOW VISIBILITY */

        BTS.events.on(

            "bts:windowhidden",

            () => {

                if (
                    PAUSE_CONFIG.pauseOnVisibilityChange &&
                    BTS.app.started &&
                    !BTS.app.paused &&
                    BTS.app.currentScene !== "title"
                ) {

                    BTS.game.pause();

                }

            }

        );

    },


/* =========================================
   06. KEYBOARD SUPPORT
========================================= */

    bindKeyboard() {

        document.addEventListener(

            "keydown",

            event => {

                if (event.key === "Escape") {

                    if (!BTS.app.started) return;

                    if (BTS.app.currentScene === "title") return;

                    if (BTS.app.paused) return;

                    BTS.game.pause();

                }

            }

        );

    },


/* =========================================
   07. SHOW PAUSE MENU
========================================= */

    show() {

        if (!this.overlay) return;

        if (this.isVisible) return;


        this.isVisible = true;


        this.overlay.hidden = false;

        this.overlay.setAttribute(
            "aria-hidden",
            "false"
        );


        requestAnimationFrame(() => {

            this.overlay.classList.add("active");

        });


        document.body.classList.add(
            "game-is-paused"
        );


        BTS.events.emit(
            "bts:pausemenuopen"
        );


    },


/* =========================================
   08. HIDE PAUSE MENU
========================================= */

    hide() {

        if (!this.overlay) return;

        if (!this.isVisible) return;


        this.isVisible = false;


        this.overlay.classList.remove(
            "active"
        );


        this.overlay.setAttribute(
            "aria-hidden",
            "true"
        );


        document.body.classList.remove(
            "game-is-paused"
        );


        setTimeout(() => {

            if (!this.isVisible) {

                this.overlay.hidden = true;

            }

        }, PAUSE_CONFIG.animationDuration);


        BTS.events.emit(
            "bts:pausemenuclose"
        );


    },


/* =========================================
   09. TOGGLE PAUSE
========================================= */

    toggle() {

        if (BTS.app.paused) {

            BTS.game.resume();

        } else {

            BTS.game.pause();

        }

    },


/* =========================================
   10. RESUME GAME
========================================= */

    resume() {

        if (!BTS.app.paused) return;

        BTS.game.resume();

    },


/* =========================================
   11. SAVE GAME
========================================= */

    saveGame() {

        if (!PAUSE_CONFIG.allowSave) return;

        BTS.events.emit(
            "bts:save"
        );

    },


/* =========================================
   12. OPEN SETTINGS
========================================= */

    openSettings() {

        if (!PAUSE_CONFIG.allowSettings) return;

        BTS.events.emit(
            "bts:settings"
        );

    },


/* =========================================
   13. RETURN TO TITLE
========================================= */

    returnToTitle() {

        if (!PAUSE_CONFIG.allowTitleReturn) return;


        const confirmed = window.confirm(

            "타이틀 화면으로 돌아가시겠습니까?\n" +
            "저장하지 않은 진행 상황은 사라질 수 있습니다."

        );


        if (!confirmed) return;


        BTS.screen.show("title");

    },


/* =========================================
   14. PUBLIC API
========================================= */

    isPaused() {

        return BTS.app.paused;

    },


    getInterface() {

        return this.overlay;

    }

};


/* =========================================
   15. GLOBAL CONNECTION
========================================= */

window.PauseManager = PauseManager;


/* =========================================
   16. INITIALIZATION
========================================= */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => {

            PauseManager.init();

        },

        { once: true }

    );

} else {

    PauseManager.init();

}


/* =========================================
   END OF PAUSE MANAGER
========================================= */


})();