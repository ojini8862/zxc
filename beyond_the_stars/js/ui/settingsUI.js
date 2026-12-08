/* =========================================
   BEYOND THE STARS
   SETTINGS UI SYSTEM

   Version : 1.1
   FIX     : SETTINGS CONNECTION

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

        pausedBySettings: false,

        defaults: {

            musicVolume: 0.35,

            soundVolume: 0.45,

            vibration: true,

            textSpeed: 35

        },


        /* =================================
           02. SYSTEM CONNECTION
        ================================= */

        getBTS() {

            return window.BTS || null;

        },


        getSettings() {

            const bts = this.getBTS();

            if (!bts) {

                return this.defaults;

            }


            let settings =

                bts.app?.settings ||

                window.APP?.settings ||

                bts.state?.settings;


            if (!settings && bts.settings?.settings) {

                settings = bts.settings.settings;

            }


            if (!settings && bts.settings) {

                const manager = bts.settings;

                if (

                    "musicVolume" in manager ||

                    "soundVolume" in manager

                ) {

                    settings = manager;

                }

            }


            if (!settings) {

                if (!bts.app) {

                    bts.app = {};

                }


                bts.app.settings = {

                    ...this.defaults

                };


                settings = bts.app.settings;

            }


            Object.keys(this.defaults).forEach(key => {

                if (settings[key] === undefined) {

                    settings[key] = this.defaults[key];

                }

            });


            if (!bts.app) {

                bts.app = {};

            }


            if (!bts.app.settings) {

                bts.app.settings = settings;

            }


            return settings;

        },


        /* =================================
           03. INITIALIZATION
        ================================= */

        init() {

            if (this.initialized) return;


            if (!window.BTS) {

                console.warn(

                    "BTS system not found. Waiting..."

                );

                return;

            }


            this.createModal();

            this.bindEvents();


            this.initialized = true;


            console.log(

                "BEYOND THE STARS : SETTINGS UI READY"

            );

        },


        /* =================================
           04. CREATE SETTINGS WINDOW
        ================================= */

        createModal() {

            const existing = document.querySelector(

                "#settingsModal"

            );


            if (existing) {

                this.modal = existing;

                this.loadValues();

                return;

            }


            const modal = document.createElement("div");


            modal.id = "settingsModal";

            modal.className = "settings-modal";


            modal.innerHTML = `

                <div

                    class="settings-backdrop"

                    data-settings-close

                ></div>


                <div class="settings-panel">


                    <header class="settings-header">

                        <div>

                            <span class="settings-eyebrow">

                                SYSTEM CONFIGURATION

                            </span>


                            <h2>환경 설정</h2>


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

                                    <span>모바일 진동</span>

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

                                    <span

                                        class="settings-switch-slider"

                                    ></span>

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
           05. EVENT BINDING
        ================================= */

        bindEvents() {

            const modal = this.modal;

            const bts = this.getBTS();


            if (!modal || !bts) return;


            /* SETTINGS OPEN */

            bts.events?.on?.(

                "bts:settings",

                () => {

                    this.open();

                }

            );


            /* SETTINGS ESCAPE */

            bts.events?.on?.(

                "bts:escape",

                () => {

                    if (this.isOpen()) {

                        this.close();

                    }

                }

            );


            /* SETTING CHANGE */

            bts.events?.on?.(

                "bts:settingchange",

                data => {

                    if (!data) return;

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


                    const value =

                        event.target.type === "checkbox"

                            ? event.target.checked

                            : Number(event.target.value);


                    this.updateSetting(

                        setting,

                        value

                    );

                }

            );


            /* BUTTON EVENTS */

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
           06. OPEN SETTINGS
        ================================= */

        open() {

            if (!this.modal) return;


            this.loadValues();


            this.modal.classList.add("active");


            document.body.classList.add(

                "settings-open"

            );


            const bts = this.getBTS();


            const wasPaused = Boolean(

                bts?.app?.paused ||

                window.APP?.paused

            );


            this.pausedBySettings = !wasPaused;


            if (this.pausedBySettings) {

                bts?.game?.pause?.();

            }


            bts?.effect?.vibrate?.(15);

        },


        /* =================================
           07. CLOSE SETTINGS
        ================================= */

        close() {

            if (!this.modal) return;


            this.modal.classList.remove("active");


            document.body.classList.remove(

                "settings-open"

            );


            const bts = this.getBTS();


            if (this.pausedBySettings) {

                bts?.game?.resume?.();

            }


            this.pausedBySettings = false;

        },


        /* =================================
           08. CHECK OPEN STATE
        ================================= */

        isOpen() {

            return Boolean(

                this.modal &&

                this.modal.classList.contains("active")

            );

        },


        /* =================================
           09. UPDATE SETTING
        ================================= */

        updateSetting(setting, value) {

            if (!(setting in this.defaults)) {

                return;

            }


            const bts = this.getBTS();

            const settings = this.getSettings();


            if (typeof bts?.settings?.update === "function") {

                try {

                    bts.settings.update(

                        setting,

                        value

                    );

                } catch (error) {

                    console.warn(

                        "Settings manager update failed:",

                        error

                    );

                }

            }


            settings[setting] = value;


            this.saveSettings();


            this.updateValueLabel(

                setting,

                value

            );

        },


        /* =================================
           10. SAVE SETTINGS
        ================================= */

        saveSettings() {

            try {

                const bts = this.getBTS();

                const settings = this.getSettings();


                const saveKey =

                    bts?.config?.saveKey ||

                    "beyond_the_stars_save";


                localStorage.setItem(

                    `${saveKey}_settings`,

                    JSON.stringify(settings)

                );

            } catch (error) {

                console.warn(

                    "SETTINGS SAVE ERROR",

                    error

                );

            }

        },


        /* =================================
           11. UPDATE VALUE LABEL
        ================================= */

        updateValueLabel(setting, value) {

            if (!this.modal) return;


            const label = this.modal.querySelector(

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
           12. UPDATE CONTROL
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
           13. LOAD SETTINGS
        ================================= */

        loadValues() {

            const settings = this.getSettings();


            Object.keys(this.defaults).forEach(

                setting => {

                    const value =

                        settings[setting] !== undefined

                            ? settings[setting]

                            : this.defaults[setting];


                    this.updateControl(

                        setting,

                        value

                    );

                }

            );

        },


        /* =================================
           14. RESET SETTINGS
        ================================= */

        reset() {

            Object.keys(this.defaults).forEach(

                setting => {

                    this.updateSetting(

                        setting,

                        this.defaults[setting]

                    );

                }

            );


            this.loadValues();


            const bts = this.getBTS();


            bts?.ui?.notify?.(

                "설정이 기본값으로 복원되었습니다.",

                "success"

            );

        }

    };


    /* =====================================
       15. GLOBAL CONNECTION
    ===================================== */

    window.SettingsUI = SettingsUI;


    /* =====================================
       16. INITIALIZATION
    ===================================== */

    function initializeSettings() {

        SettingsUI.init();


        if (!SettingsUI.initialized) {

            setTimeout(

                initializeSettings,

                500

            );

        }

    }


    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initializeSettings,

            { once: true }

        );

    } else {

        initializeSettings();

    }


})();
