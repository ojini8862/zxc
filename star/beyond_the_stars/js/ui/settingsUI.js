/* =========================================
   BEYOND THE STARS
   SETTINGS UI SYSTEM

   Version : 1.0

   Responsibilities:
   - Music Volume
   - Sound Volume
   - Vibration Settings
   - Dialogue Speed
   - Settings Persistence
   - Mobile Support
========================================= */


(() => {

    "use strict";


    /* =====================================
       01. SETTINGS UI MANAGER
    ===================================== */

    const SettingsUI = {


        initialized: false,

        modal: null,


        defaults: {

            musicVolume: 0.35,

            soundVolume: 0.45,

            vibration: true,

            textSpeed: 35

        },


        /* =================================
           02. INITIALIZATION
        ================================= */

        init() {

            if (this.initialized) return;

            if (!window.BTS) {

                console.warn(
                    "BTS system not found."
                );

                return;

            }


            this.initialized = true;


            this.createModal();

            this.bindEvents();


            console.log(
                "SETTINGS UI INITIALIZED"
            );

        },


        /* =================================
           03. CREATE SETTINGS WINDOW
        ================================= */

        createModal() {

            if (
                document.querySelector(
                    "#settingsModal"
                )
            ) {

                this.modal = document.querySelector(
                    "#settingsModal"
                );

                return;

            }


            const modal = document.createElement(
                "div"
            );


            modal.id = "settingsModal";

            modal.className = "settings-modal";


            modal.innerHTML = `

                <div class="settings-backdrop"
                     data-settings-close></div>


                <div class="settings-panel">

                    <header class="settings-header">

                        <div>

                            <span class="settings-eyebrow">
                                SYSTEM CONFIGURATION
                            </span>

                            <h2>설정</h2>

                            <p>
                                우주선 시스템 환경을 조정합니다.
                            </p>

                        </div>


                        <button
                            class="settings-close"
                            data-settings-close
                            aria-label="설정 닫기"
                        >

                            ×

                        </button>

                    </header>



                    <div class="settings-content">


                        <!-- MUSIC -->

                        <section class="settings-section">

                            <div class="settings-label">

                                <span>배경음악</span>

                                <span
                                    id="musicVolumeValue"
                                    class="settings-value"
                                >
                                    35%
                                </span>

                            </div>


                            <input

                                type="range"

                                id="musicVolume"

                                min="0"

                                max="1"

                                step="0.05"

                                data-setting="musicVolume"

                            >

                        </section>



                        <!-- SOUND -->

                        <section class="settings-section">

                            <div class="settings-label">

                                <span>효과음</span>

                                <span
                                    id="soundVolumeValue"
                                    class="settings-value"
                                >
                                    45%
                                </span>

                            </div>


                            <input

                                type="range"

                                id="soundVolume"

                                min="0"

                                max="1"

                                step="0.05"

                                data-setting="soundVolume"

                            >

                        </section>



                        <!-- TEXT SPEED -->

                        <section class="settings-section">

                            <div class="settings-label">

                                <span>대화 속도</span>

                                <span
                                    id="textSpeedValue"
                                    class="settings-value"
                                >
                                    35
                                </span>

                            </div>


                            <input

                                type="range"

                                id="textSpeed"

                                min="10"

                                max="80"

                                step="5"

                                data-setting="textSpeed"

                            >

                            <div class="settings-description">

                                숫자가 작을수록 대화가 빠르게 출력됩니다.

                            </div>

                        </section>



                        <!-- VIBRATION -->

                        <section class="settings-section">

                            <div class="settings-toggle-row">

                                <div>

                                    <span>
                                        모바일 진동
                                    </span>

                                    <p>
                                        충격 및 주요 이벤트 발생 시 진동합니다.
                                    </p>

                                </div>


                                <label class="settings-switch">

                                    <input

                                        type="checkbox"

                                        id="vibration"

                                        data-setting="vibration"

                                    >

                                    <span class="settings-switch-slider"></span>

                                </label>

                            </div>

                        </section>


                    </div>



                    <footer class="settings-footer">


                        <button
                            class="settings-reset"
                            data-settings-reset
                        >

                            기본값 복원

                        </button>


                        <button
                            class="settings-confirm"
                            data-settings-close
                        >

                            확인

                        </button>


                    </footer>


                </div>

            `;


            document.body.appendChild(modal);


            this.modal = modal;


            this.loadValues();

        },


        /* =================================
           04. EVENT BINDING
        ================================= */

        bindEvents() {


            const modal = this.modal;


            if (!modal) return;


            /* SETTINGS OPEN */

            BTS.events.on(

                "bts:settings",

                () => {

                    this.open();

                }

            );


            /* SETTINGS ESCAPE */

            BTS.events.on(

                "bts:escape",

                () => {

                    if (this.isOpen()) {

                        this.close();

                    }

                }

            );


            /* SETTING CHANGE */

            BTS.events.on(

                "bts:settingchange",

                data => {

                    this.updateControl(

                        data.setting,

                        data.value

                    );

                }

            );


            /* INPUT CHANGE */

            modal.addEventListener(

                "input",

                event => {

                    const setting =

                        event.target.dataset.setting;


                    if (!setting) return;


                    let value;


                    if (

                        event.target.type === "checkbox"

                    ) {

                        value = event.target.checked;

                    } else {

                        value = Number(

                            event.target.value

                        );

                    }


                    this.updateSetting(

                        setting,

                        value

                    );

                }

            );


            /* CLOSE BUTTON */

            modal.addEventListener(

                "click",

                event => {


                    if (

                        event.target.closest(
                            "[data-settings-close]"
                        )

                    ) {

                        this.close();

                    }


                    if (

                        event.target.closest(
                            "[data-settings-reset]"
                        )

                    ) {

                        this.reset();

                    }

                }

            );


        },


        /* =================================
           05. OPEN SETTINGS
        ================================= */

        open() {

            if (!this.modal) return;


            this.loadValues();


            this.modal.classList.add(
                "active"
            );


            document.body.classList.add(
                "settings-open"
            );


            BTS.game.pause();


            BTS.effect.vibrate(15);


        },


        /* =================================
           06. CLOSE SETTINGS
        ================================= */

        close() {

            if (!this.modal) return;


            this.modal.classList.remove(
                "active"
            );


            document.body.classList.remove(
                "settings-open"
            );


            BTS.game.resume();


        },


        /* =================================
           07. CHECK OPEN STATE
        ================================= */

        isOpen() {

            return (

                this.modal &&

                this.modal.classList.contains(
                    "active"
                )

            );

        },


        /* =================================
           08. UPDATE SETTING
        ================================= */

        updateSetting(setting, value) {

            if (!(setting in this.defaults)) {

                return;

            }


            BTS.settings.update(

                setting,

                value

            );


            this.updateValueLabel(

                setting,

                value

            );


        },


        /* =================================
           09. UPDATE VALUE LABEL
        ================================= */

        updateValueLabel(setting, value) {


            const label = document.querySelector(

                `#${setting}Value`

            );


            if (!label) return;


            if (

                setting === "musicVolume" ||

                setting === "soundVolume"

            ) {

                label.textContent =

                    Math.round(value * 100) + "%";

            }


            if (setting === "textSpeed") {

                label.textContent = value;

            }

        },


        /* =================================
           10. UPDATE CONTROL
        ================================= */

        updateControl(setting, value) {


            if (!this.modal) return;


            const control = this.modal.querySelector(

                `[data-setting="${setting}"]`

            );


            if (!control) return;


            if (control.type === "checkbox") {

                control.checked = Boolean(value);

            } else {

                control.value = value;

            }


            this.updateValueLabel(

                setting,

                value

            );

        },


        /* =================================
           11. LOAD SETTINGS
        ================================= */

        loadValues() {


            const settings = BTS.app.settings;


            Object.keys(this.defaults).forEach(

                setting => {

                    this.updateControl(

                        setting,

                        settings[setting]

                    );

                }

            );

        },


        /* =================================
           12. RESET SETTINGS
        ================================= */

        reset() {


            Object.keys(this.defaults).forEach(

                setting => {

                    BTS.settings.update(

                        setting,

                        this.defaults[setting]

                    );

                }

            );


            this.loadValues();


            BTS.ui.notify(

                "설정이 기본값으로 복원되었습니다.",

                "success"

            );


        }

    };


    /* =====================================
       13. GLOBAL CONNECTION
    ===================================== */

    window.SettingsUI = SettingsUI;


    /* =====================================
       14. INITIALIZE
    ===================================== */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            () => SettingsUI.init()

        );

    } else {

        SettingsUI.init();

    }


})();