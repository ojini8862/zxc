/* =========================================
   BEYOND THE STARS
   MAIN GAME CONTROLLER

   Version : 2.0
   Type    : Main System

   Responsibilities:
   - Global BTS API
   - Application State
   - Game Controller
   - Input Controller
   - Save / Load
   - Settings
   - Effects
========================================= */


(() => {

"use strict";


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
   02. GLOBAL APPLICATION STATE
========================================= */


const DEFAULT_SETTINGS = {

    musicVolume: 0.35,

    soundVolume: 0.45,

    vibration: true,

    textSpeed: 35

};


const APP = window.BTS?.app || {};


Object.assign(APP, {

    initialized: APP.initialized ?? false,

    started: APP.started ?? false,

    paused: APP.paused ?? false,

    currentScene: APP.currentScene || "title",

    previousScene: APP.previousScene || null,

    startTime: APP.startTime ?? null,

    pausedTime: APP.pausedTime ?? 0,

    pauseStartedAt: APP.pauseStartedAt ?? null,

    dialogueActive: APP.dialogueActive ?? false

});


APP.settings = {

    ...DEFAULT_SETTINGS,

    ...(APP.settings || {})

};


/* GAME TIME */

APP.time = APP.time || {

    elapsed: 0,

    remaining: GAME_CONFIG.targetPlayTime

};


/* =========================================
   03. GLOBAL BTS CONNECTION
========================================= */


const BTS = window.BTS || {};

window.BTS = BTS;


BTS.config = {

    ...GAME_CONFIG,

    ...(BTS.config || {})

};


BTS.app = APP;


/* =========================================
   04. EVENT SYSTEM CONNECTION
========================================= */


const externalEventManager =

    typeof EventManager !== "undefined"

        ? EventManager

        : null;


const localEvents = new Map();


const LocalEventManager = {


    on(name, callback) {

        if (!localEvents.has(name)) {

            localEvents.set(name, []);

        }

        localEvents.get(name).push(callback);

        return () => this.off(name, callback);

    },


    off(name, callback) {

        const callbacks = localEvents.get(name);

        if (!callbacks) return;

        localEvents.set(

            name,

            callbacks.filter(fn => fn !== callback)

        );

    },


    emit(name, data = {}) {

        const callbacks = localEvents.get(name);

        if (!callbacks) return;

        callbacks.forEach(callback => {

            try {

                callback(data);

            } catch (error) {

                console.error(

                    `[BTS EVENT ERROR] ${name}`,

                    error

                );

            }

        });

    }

};


const Events =

    BTS.events &&

    typeof BTS.events.on === "function" &&

    typeof BTS.events.emit === "function"

        ? BTS.events

        : externalEventManager

            ? {

                on: (name, callback) =>

                    externalEventManager.on(name, callback),

                off: (name, callback) =>

                    externalEventManager.off(name, callback),

                emit: (name, data) =>

                    externalEventManager.emit(name, data)

            }

            : LocalEventManager;


BTS.events = Events;


/* =========================================
   05. DOM MANAGER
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

    }

};


/* =========================================
   06. SCREEN SYSTEM CONNECTION
========================================= */


const externalScreenManager =

    typeof ScreenManager !== "undefined"

        ? ScreenManager

        : null;


const existingScreenAPI = BTS.screen;


const ScreenAPI = {


    show(name, options = {}) {

        const previous = APP.currentScene;


        let result;


        if (

            existingScreenAPI &&

            typeof existingScreenAPI.show === "function"

        ) {

            result = existingScreenAPI.show(

                name,

                options

            );

        }

        else if (

            externalScreenManager &&

            typeof externalScreenManager.show === "function"

        ) {

            result = externalScreenManager.show(

                name,

                options

            );

        }

        else {

            const target = DOM.get(

                `[data-screen="${name}"]`

            );


            if (!target) {

                console.warn(

                    "Scene not found:",

                    name

                );

                return false;

            }


            DOM.getAll("[data-screen]").forEach(screen => {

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


            Events.emit("bts:screenchange", {

                scene: name,

                previousScene: previous

            });


            result = true;

        }


        if (result !== false) {

            APP.previousScene = previous;

            APP.currentScene = name;

        }


        return result;

    },


    fade(callback) {

        if (

            existingScreenAPI &&

            typeof existingScreenAPI.fade === "function"

        ) {

            return existingScreenAPI.fade(callback);

        }


        if (

            externalScreenManager &&

            typeof externalScreenManager.fadeOut === "function"

        ) {

            return externalScreenManager.fadeOut(callback);

        }


        if (callback) callback();

    }

};


BTS.screen = ScreenAPI;


/* =========================================
   07. GAME TIME MANAGER
========================================= */


const GameTimeManager = {


    getElapsedTime() {

        if (!APP.startTime) return 0;


        let elapsed =

            Date.now() - APP.startTime;


        elapsed -= APP.pausedTime;


        if (

            APP.paused &&

            APP.pauseStartedAt

        ) {

            elapsed -= (

                Date.now() - APP.pauseStartedAt

            );

        }


        const seconds = Math.max(

            0,

            Math.floor(elapsed / 1000)

        );


        APP.time.elapsed = seconds;


        APP.time.remaining = Math.max(

            0,

            GAME_CONFIG.targetPlayTime - seconds

        );


        return seconds;

    },


    getRemainingTime() {

        this.getElapsedTime();

        return APP.time.remaining;

    },


    getSnapshot() {

        this.getElapsedTime();


        return {

            elapsed: APP.time.elapsed,

            remaining: APP.time.remaining

        };

    }

};


/* =========================================
   08. GAME CONTROLLER
========================================= */


const GameController = {


    init() {

        if (APP.initialized) return;


        APP.initialized = true;


        console.log(

            "BEYOND THE STARS : MAIN SYSTEM READY"

        );


        ScreenAPI.show(

            GAME_CONFIG.defaultScene,

            { fade: false }

        );


        InputManager.init();


        UIManager.init();


        Events.emit("bts:initialized");


    },


    start() {

        if (APP.started) return false;


        APP.started = true;

        APP.paused = false;

        APP.startTime = Date.now();

        APP.pausedTime = 0;

        APP.pauseStartedAt = null;


        Events.emit("bts:start", {

            timestamp: APP.startTime

        });


        Events.emit("bts:usergesture");


        console.log("GAME START");


        return true;

    },


    pause() {

        if (!APP.started || APP.paused) return;


        APP.paused = true;

        APP.pauseStartedAt = Date.now();


        Events.emit("bts:pause");


        console.log("GAME PAUSED");

    },


    resume() {

        if (!APP.paused) return;


        APP.pausedTime += (

            Date.now() - APP.pauseStartedAt

        );


        APP.paused = false;

        APP.pauseStartedAt = null;


        Events.emit("bts:resume");


        console.log("GAME RESUMED");

    },


    resetSession() {

        APP.started = false;

        APP.paused = false;

        APP.startTime = null;

        APP.pausedTime = 0;

        APP.pauseStartedAt = null;

        APP.time.elapsed = 0;

        APP.time.remaining = GAME_CONFIG.targetPlayTime;

    },


    getElapsedTime() {

        return GameTimeManager.getElapsedTime();

    },


    getRemainingTime() {

        return GameTimeManager.getRemainingTime();

    }

};


/* =========================================
   09. INPUT MANAGER
========================================= */


const InputManager = {


    initialized: false,


    init() {

        if (this.initialized) return;


        this.initialized = true;


        this.bindKeyboard();

        this.bindTouch();

        this.bindButtons();

    },


    bindKeyboard() {

        document.addEventListener(

            "keydown",

            event => {


                const target = event.target;


                const typing =

                    target instanceof Element &&

                    target.closest(

                        "input, textarea, select, " +

                        "[contenteditable='true']"

                    );


                if (typing) return;


                const key = event.key.toLowerCase();


                if (

                    key === "enter" ||

                    key === " "

                ) {

                    if (key === " ") {

                        event.preventDefault();

                    }

                    this.advance();

                }


                if (key === "escape") {

                    this.escape();

                }


                if (key === "i") {

                    Events.emit("bts:inventory");

                }


                if (key === "m") {

                    Events.emit("bts:map");

                }


                if (key === "e") {

                    Events.emit("bts:interact");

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


                const target = event.target;


                if (!(target instanceof Element)) return;


                const button = target.closest(

                    "[data-action]"

                );


                if (!button) return;


                const action = button.dataset.action;


                switch (action) {


                    case "start-game":

                        this.startGame();

                        break;


                    case "continue-game":

                        Events.emit("bts:continue");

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

                        Events.emit("bts:inventory");

                        break;


                    case "open-settings":

                        Events.emit("bts:settings");

                        break;


                    case "open-encyclopedia":

                        Events.emit("bts:encyclopedia");

                        break;


                    case "save-game":

                        Events.emit("bts:save");

                        break;


                    case "return-title":

                        ScreenAPI.show("title");

                        break;

                }

            }

        );

    },


    advance() {

        if (APP.paused) return;

        if (!APP.dialogueActive) return;


        Events.emit("bts:advance");

    },


    escape() {

        Events.emit("bts:escape");

    },


    startGame() {

        if (!GameController.start()) return;


        Events.emit("bts:newgame");

    },


    newGame() {

        Events.emit("bts:reset");


        GameController.resetSession();


        GameController.start();


        Events.emit("bts:newgame");

    }

};


/* =========================================
   10. NOTIFICATION SYSTEM CONNECTION
========================================= */


const existingNotify = BTS.ui?.notify;


const UIManager = {


    initialized: false,


    init() {

        if (this.initialized) return;


        this.initialized = true;


        if (!existingNotify) {

            this.createNotificationContainer();

        }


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


        if (existingNotify) {

            existingNotify(

                message,

                type,

                duration

            );

            return;

        }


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

                    Events.emit("bts:windowhidden");

                }

                else {

                    Events.emit("bts:windowvisible");

                }

            }

        );

    }

};


BTS.ui = BTS.ui || {};


if (typeof BTS.ui.notify !== "function") {

    BTS.ui.notify = (

        message,

        type,

        duration

    ) => {

        UIManager.notify(

            message,

            type,

            duration

        );

    };

}


/* =========================================
   11. SAVE MANAGER
========================================= */


const SaveManager = {


    save(data = {}) {

        try {


            const saveData = {

                version: GAME_CONFIG.version,

                savedAt: Date.now(),

                scene: APP.currentScene,

                elapsedTime: GameTimeManager.getElapsedTime(),

                settings: { ...APP.settings },

                gameData: data

            };


            localStorage.setItem(

                GAME_CONFIG.saveKey,

                JSON.stringify(saveData)

            );


            Events.emit("bts:saved", saveData);


            UIManager.notify(

                "게임 데이터가 저장되었습니다.",

                "success"

            );


            return true;

        }

        catch (error) {


            console.error("SAVE ERROR", error);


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


            Events.emit("bts:loaded", data);


            return data;

        }

        catch (error) {


            console.error("LOAD ERROR", error);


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
   12. SETTINGS MANAGER
========================================= */


const SettingsManager = {


    update(setting, value) {


        if (!(setting in APP.settings)) {

            return false;

        }


        APP.settings[setting] = value;


        Events.emit("bts:settingchange", {

            setting,

            value

        });


        this.save();


        return true;

    },


    save() {

        try {


            localStorage.setItem(

                `${GAME_CONFIG.saveKey}_settings`,

                JSON.stringify(APP.settings)

            );

            return true;

        }

        catch (error) {


            console.warn(

                "SETTINGS SAVE ERROR",

                error

            );


            return false;

        }

    },


    load() {

        try {


            const saved = localStorage.getItem(

                `${GAME_CONFIG.saveKey}_settings`

            );


            if (!saved) return;


            const settings = JSON.parse(saved);


            if (

                !settings ||

                typeof settings !== "object"

            ) {

                return;

            }


            APP.settings = {

                ...DEFAULT_SETTINGS,

                ...settings

            };

        }

        catch (error) {


            console.warn(

                "SETTINGS LOAD ERROR",

                error

            );

        }

    }

};


/* =========================================
   13. EFFECT MANAGER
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

                { transform: "translate(0, 0)" },

                {

                    transform:

                        `translate(${intensity}px, -${intensity}px)`

                },

                {

                    transform:

                        `translate(-${intensity}px, ${intensity}px)`

                },

                { transform: "translate(0, 0)" }

            ],

            {

                duration,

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
   14. GLOBAL GAME API
========================================= */


BTS.game = {


    ...(BTS.game || {}),


    start: () => GameController.start(),

    pause: () => GameController.pause(),

    resume: () => GameController.resume(),

    elapsed: () => GameTimeManager.getElapsedTime(),

    remaining: () => GameTimeManager.getRemainingTime(),

    getTime: () => GameTimeManager.getSnapshot()

};


BTS.save = {


    ...(BTS.save || {}),


    write: data => SaveManager.save(data),

    read: () => SaveManager.load(),

    exists: () => SaveManager.exists(),

    delete: () => SaveManager.delete()

};


BTS.settings = SettingsManager;


BTS.effect = {


    ...(BTS.effect || {}),


    vibrate: pattern => EffectManager.vibration(pattern),

    shake: (intensity, duration) =>

        EffectManager.shake(intensity, duration),

    flash: color => EffectManager.flash(color)

};


/* GAME STATE CONNECTION */

if (window.GameState) {

    BTS.state = window.GameState;

}


/* =========================================
   15. PUBLIC MANAGERS
========================================= */


BTS.managers = {


    game: GameController,

    input: InputManager,

    ui: UIManager,

    save: SaveManager,

    settings: SettingsManager,

    effects: EffectManager,

    time: GameTimeManager

};


/* =========================================
   16. INITIALIZATION
========================================= */


function initializeGame() {


    if (APP.initialized) return;


    SettingsManager.load();


    if (window.GameState) {

        BTS.state = window.GameState;

    }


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

        "ALL SYSTEMS ARE WAITING FOR ACTIVATION."

    );

}


if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        initializeGame,

        { once: true }

    );

}

else {

    initializeGame();

}


/* =========================================
   END OF MAIN GAME CONTROLLER
========================================= */


})();
