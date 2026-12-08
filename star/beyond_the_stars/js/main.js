/* =========================================
   BEYOND THE STARS
   MAIN GAME CONTROLLER

   Version : 1.0
   Type    : Main System
========================================= */


/* =========================================
   01. GAME CONFIGURATION
========================================= */

const GAME_CONFIG = {

    name: "BEYOND THE STARS",

    version: "1.0.0",

    targetPlayTime: 20 * 60,

    saveKey: "beyond_the_stars_save",

    defaultScene: "title",

    mobileVibration: true,

    debugMode: false

};


/* =========================================
   02. GAME STATE
========================================= */

const APP = {

    initialized: false,

    started: false,

    paused: false,

    currentScene: "title",

    previousScene: null,

    startTime: null,

    pausedTime: 0,

    pauseStartedAt: null,

    dialogueActive: false,

    settings: {

        musicVolume: 0.35,

        soundVolume: 0.45,

        vibration: true,

        textSpeed: 35

    }

};


/* =========================================
   03. EVENT SYSTEM
========================================= */

const EventManager = {

    events: new Map(),


    on(eventName, callback) {

        if (!this.events.has(eventName)) {

            this.events.set(eventName, []);

        }

        this.events.get(eventName).push(callback);

        return () => {

            this.off(eventName, callback);

        };

    },


    off(eventName, callback) {

        if (!this.events.has(eventName)) return;

        const callbacks = this.events.get(eventName);

        this.events.set(

            eventName,

            callbacks.filter(fn => fn !== callback)

        );

    },


    emit(eventName, data = {}) {

        if (GAME_CONFIG.debugMode) {

            console.log(
                `[BTS EVENT] ${eventName}`,
                data
            );

        }

        const callbacks = this.events.get(eventName);

        if (!callbacks) return;

        callbacks.forEach(callback => {

            try {

                callback(data);

            } catch (error) {

                console.error(
                    `Event Error: ${eventName}`,
                    error
                );

            }

        });

    }

};


/* =========================================
   04. DOM MANAGER
========================================= */

const DOM = {

    get(selector) {

        return document.querySelector(selector);

    },


    getAll(selector) {

        return document.querySelectorAll(selector);

    },


    create(tag, className = "") {

        const element = document.createElement(tag);

        if (className) {

            element.className = className;

        }

        return element;

    },


    remove(element) {

        if (element) {

            element.remove();

        }

    },


    show(element) {

        if (!element) return;

        element.style.display = "";

        element.classList.remove("hidden");

    },


    hide(element) {

        if (!element) return;

        element.classList.add("hidden");

    },


    setText(element, text) {

        if (!element) return;

        element.textContent = text;

    }

};


/* =========================================
   05. SCREEN MANAGER
========================================= */

const ScreenManager = {


    getScreens() {

        return DOM.getAll("[data-screen]");

    },


    show(sceneName, options = {}) {

        const target = DOM.get(
            `[data-screen="${sceneName}"]`
        );

        if (!target) {

            console.warn(
                `Scene not found: ${sceneName}`
            );

            return false;

        }


        this.getScreens().forEach(screen => {

            screen.classList.remove("active");

            screen.classList.remove("is-active");

            screen.setAttribute(
                "aria-hidden",
                "true"
            );

        });


        target.classList.add("active");

        target.classList.add("is-active");

        target.setAttribute(
            "aria-hidden",
            "false"
        );


        APP.previousScene = APP.currentScene;

        APP.currentScene = sceneName;


        EventManager.emit("bts:screenchange", {

            scene: sceneName,

            previousScene: APP.previousScene

        });


        if (options.fade !== false) {

            this.fadeIn(target);

        }


        return true;

    },


    fadeIn(element) {

        element.animate(

            [

                {

                    opacity: 0

                },

                {

                    opacity: 1

                }

            ],

            {

                duration: 600,

                easing: "ease-out"

            }

        );

    },


    async fadeOut(callback) {

        const overlay = DOM.get(
            "#screenFade"
        );

        if (!overlay) {

            if (callback) callback();

            return;

        }


        overlay.classList.add("active");

        await new Promise(resolve => {

            setTimeout(resolve, 1000);

        });


        if (callback) callback();

        overlay.classList.remove("active");

    }

};


/* =========================================
   06. GAME CONTROLLER
========================================= */

const GameController = {


    init() {

        if (APP.initialized) return;

        APP.initialized = true;


        console.log(
            "BEYOND THE STARS SYSTEM INITIALIZED"
        );


        ScreenManager.show(
            GAME_CONFIG.defaultScene,
            { fade: false }
        );


        InputManager.init();

        UIManager.init();

        EventManager.emit("bts:initialized");

    },


    start() {

        if (APP.started) return;

        APP.started = true;

        APP.paused = false;

        APP.startTime = Date.now();

        APP.pausedTime = 0;


        console.log(
            "GAME START"
        );


        EventManager.emit("bts:start", {

            timestamp: APP.startTime

        });


        EventManager.emit("bts:usergesture");

    },


    pause() {

        if (!APP.started || APP.paused) return;

        APP.paused = true;

        APP.pauseStartedAt = Date.now();


        EventManager.emit("bts:pause");

        console.log("GAME PAUSED");

    },


    resume() {

        if (!APP.paused) return;

        APP.pausedTime += (

            Date.now() - APP.pauseStartedAt

        );


        APP.paused = false;

        APP.pauseStartedAt = null;


        EventManager.emit("bts:resume");

        console.log("GAME RESUMED");

    },


    getElapsedTime() {

        if (!APP.startTime) return 0;

        let elapsed = Date.now() - APP.startTime;

        elapsed -= APP.pausedTime;


        if (APP.paused && APP.pauseStartedAt) {

            elapsed -= (

                Date.now() - APP.pauseStartedAt

            );

        }


        return Math.floor(elapsed / 1000);

    },


    getRemainingTime() {

        return Math.max(

            0,

            GAME_CONFIG.targetPlayTime -
            this.getElapsedTime()

        );

    }

};


/* =========================================
   07. INPUT MANAGER
========================================= */

const InputManager = {


    init() {

        this.bindKeyboard();

        this.bindTouch();

        this.bindButtons();

    },


    bindKeyboard() {

        document.addEventListener(

            "keydown",

            event => {

                const key = event.key;

                const typing = (

                    event.target.tagName === "INPUT" ||

                    event.target.tagName === "TEXTAREA"

                );


                if (typing) return;


                if (

                    key === "Enter" ||

                    key === " "

                ) {

                    if (key === " ") {

                        event.preventDefault();

                    }

                    this.advance();

                }


                if (key === "Escape") {

                    this.escape();

                }


                if (key.toLowerCase() === "i") {

                    EventManager.emit(
                        "bts:inventory"
                    );

                }


                if (key.toLowerCase() === "m") {

                    EventManager.emit(
                        "bts:map"
                    );

                }


                if (key.toLowerCase() === "e") {

                    EventManager.emit(
                        "bts:interact"
                    );

                }

            }

        );

    },


    bindTouch() {

        const root = DOM.get("#gameRoot");

        if (!root) return;


        root.addEventListener(

            "pointerup",

            event => {

                if (

                    event.target.closest(

                        "button, a, input, select, textarea, " +
                        ".interactive, [data-no-advance]"

                    )

                ) {

                    return;

                }


                if (!APP.dialogueActive) return;


                this.advance();

            }

        );

    },


    bindButtons() {

        document.addEventListener(

            "click",

            event => {

                const button = event.target.closest(
                    "[data-action]"
                );

                if (!button) return;


                const action = button.dataset.action;


                switch (action) {


                    case "start-game":

                        this.startGame();

                        break;


                    case "continue-game":

                        EventManager.emit(
                            "bts:continue"
                        );

                        break;


                    case "new-game":

                        this.newGame();

                        break;


                    case "pause-game":

                        GameController.pause();

                        break;


                    case "resume-game":

                        GameController.resume();

                        break;


                    case "next-dialogue":

                        this.advance();

                        break;


                    case "open-inventory":

                        EventManager.emit(
                            "bts:inventory"
                        );

                        break;


                    case "open-settings":

                        EventManager.emit(
                            "bts:settings"
                        );

                        break;


                    case "open-encyclopedia":

                        EventManager.emit(
                            "bts:encyclopedia"
                        );

                        break;


                    case "save-game":

                        EventManager.emit(
                            "bts:save"
                        );

                        break;


                    case "return-title":

                        ScreenManager.show("title");

                        break;

                }

            }

        );

    },


    advance() {

        if (APP.paused) return;

        if (!APP.dialogueActive) return;


        EventManager.emit(
            "bts:advance"
        );

    },


    escape() {

        if (APP.paused) {

            GameController.resume();

            return;

        }


        EventManager.emit(
            "bts:escape"
        );

    },


    startGame() {

        GameController.start();

        EventManager.emit(
            "bts:newgame"
        );

    },


    newGame() {

        EventManager.emit(
            "bts:reset"
        );

        GameController.start();

        EventManager.emit(
            "bts:newgame"
        );

    }

};


/* =========================================
   08. UI MANAGER
========================================= */

const UIManager = {


    init() {

        this.createNotificationContainer();

        this.bindVisibility();

    },


    createNotificationContainer() {

        if (DOM.get("#notificationContainer")) return;


        const container = DOM.create(
            "div",
            "notification-container"
        );

        container.id = "notificationContainer";


        document.body.appendChild(container);

    },


    notify(message, type = "info", duration = 2500) {

        const container = DOM.get(
            "#notificationContainer"
        );

        if (!container) return;


        const notification = DOM.create(
            "div",
            `game-notification ${type}`
        );


        notification.textContent = message;


        container.appendChild(notification);


        requestAnimationFrame(() => {

            notification.classList.add("show");

        });


        setTimeout(() => {

            notification.classList.remove("show");

            setTimeout(() => {

                notification.remove();

            }, 400);

        }, duration);

    },


    bindVisibility() {

        document.addEventListener(

            "visibilitychange",

            () => {

                if (document.hidden) {

                    EventManager.emit(
                        "bts:windowhidden"
                    );

                } else {

                    EventManager.emit(
                        "bts:windowvisible"
                    );

                }

            }

        );

    }

};


/* =========================================
   09. SAVE MANAGER
========================================= */

const SaveManager = {


    save(data) {

        try {

            const saveData = {

                version: GAME_CONFIG.version,

                savedAt: Date.now(),

                scene: APP.currentScene,

                elapsedTime: GameController.getElapsedTime(),

                settings: APP.settings,

                gameData: data || {}

            };


            localStorage.setItem(

                GAME_CONFIG.saveKey,

                JSON.stringify(saveData)

            );


            EventManager.emit(
                "bts:saved",
                saveData
            );


            UIManager.notify(
                "게임 데이터가 저장되었습니다.",
                "success"
            );


            return true;

        } catch (error) {

            console.error(
                "SAVE ERROR",
                error
            );


            UIManager.notify(
                "저장에 실패했습니다.",
                "error"
            );


            return false;

        }

    },


    load() {

        try {

            const raw = localStorage.getItem(
                GAME_CONFIG.saveKey
            );


            if (!raw) return null;


            const data = JSON.parse(raw);


            if (!data || !data.gameData) {

                return null;

            }


            EventManager.emit(
                "bts:loaded",
                data
            );


            return data;

        } catch (error) {

            console.error(
                "LOAD ERROR",
                error
            );

            return null;

        }

    },


    exists() {

        return localStorage.getItem(
            GAME_CONFIG.saveKey
        ) !== null;

    },


    delete() {

        localStorage.removeItem(
            GAME_CONFIG.saveKey
        );


        UIManager.notify(
            "저장 데이터가 삭제되었습니다.",
            "info"
        );

    }

};


/* =========================================
   10. EFFECT MANAGER
========================================= */

const EffectManager = {


    vibration(pattern = 30) {

        if (!GAME_CONFIG.mobileVibration) return;

        if (!APP.settings.vibration) return;


        if (

            typeof navigator.vibrate === "function"

        ) {

            navigator.vibrate(pattern);

        }

    },


    shake(intensity = 5, duration = 300) {

        const root = DOM.get("#gameRoot");

        if (!root) return;


        root.animate(

            [

                {

                    transform: "translate(0, 0)"

                },

                {

                    transform:
                        `translate(${intensity}px, -${intensity}px)`

                },

                {

                    transform:
                        `translate(-${intensity}px, ${intensity}px)`

                },

                {

                    transform: "translate(0, 0)"

                }

            ],

            {

                duration: duration,

                iterations: 2

            }

        );


        this.vibration(25);

    },


    flash(color = "white") {

        const overlay = DOM.create(
            "div",
            "screen-flash"
        );


        overlay.style.background = color;

        document.body.appendChild(overlay);


        setTimeout(() => {

            overlay.remove();

        }, 500);

    }

};


/* =========================================
   11. SETTINGS MANAGER
========================================= */

const SettingsManager = {


    update(setting, value) {

        if (!(setting in APP.settings)) return;


        APP.settings[setting] = value;


        EventManager.emit(
            "bts:settingchange",
            {

                setting,

                value

            }

        );


        this.save();

    },


    save() {

        try {

            localStorage.setItem(

                `${GAME_CONFIG.saveKey}_settings`,

                JSON.stringify(APP.settings)

            );

        } catch (error) {

            console.warn(
                "Settings save failed",
                error
            );

        }

    },


    load() {

        try {

            const saved = localStorage.getItem(

                `${GAME_CONFIG.saveKey}_settings`

            );


            if (!saved) return;


            const settings = JSON.parse(saved);


            APP.settings = {

                ...APP.settings,

                ...settings

            };

        } catch (error) {

            console.warn(
                "Settings load failed",
                error
            );

        }

    }

};


/* =========================================
   12. GLOBAL GAME API
========================================= */

window.BTS = {


    config: GAME_CONFIG,

    app: APP,


    events: {

        on: (name, callback) => {

            return EventManager.on(name, callback);

        },


        off: (name, callback) => {

            EventManager.off(name, callback);

        },


        emit: (name, data) => {

            EventManager.emit(name, data);

        }

    },


    screen: {

        show: (name, options) => {

            return ScreenManager.show(
                name,
                options
            );

        },


        fade: callback => {

            ScreenManager.fadeOut(callback);

        }

    },


    game: {

        start: () => GameController.start(),

        pause: () => GameController.pause(),

        resume: () => GameController.resume(),

        elapsed: () => GameController.getElapsedTime(),

        remaining: () => GameController.getRemainingTime()

    },


    save: {

        write: data => SaveManager.save(data),

        read: () => SaveManager.load(),

        exists: () => SaveManager.exists(),

        delete: () => SaveManager.delete()

    },


    ui: {

        notify: (message, type, duration) => {

            UIManager.notify(
                message,
                type,
                duration
            );

        }

    },


    effect: {

        vibrate: pattern => EffectManager.vibration(pattern),

        shake: (intensity, duration) => {

            EffectManager.shake(
                intensity,
                duration
            );

        },

        flash: color => EffectManager.flash(color)

    },


    settings: SettingsManager

};


/* =========================================
   13. INITIALIZE GAME
========================================= */

document.addEventListener(

    "DOMContentLoaded",

    () => {

        SettingsManager.load();

        GameController.init();


        console.log(

            "%c BEYOND THE STARS ",

            "background:#07182c;" +
            "color:#8eeaff;" +
            "font-size:20px;" +
            "padding:12px;" +
            "letter-spacing:4px;"

        );


        console.log(
            "All systems are waiting for activation."
        );

    }

);


/* =========================================
   END OF MAIN.JS
========================================= */