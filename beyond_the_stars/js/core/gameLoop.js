/* =========================================
   BEYOND THE STARS
   GAME LOOP ENGINE

   Version : 1.0
   STEP    : CORE SYSTEM

   Features:
   - Request Animation Frame
   - Fixed Update System
   - Frame Delta Time
   - FPS Monitoring
   - Pause / Resume Integration
   - Visibility Management
   - Update Callback System
   - Render Callback System
========================================= */


(() => {


/* =========================================
   01. GAME LOOP CONFIGURATION
========================================= */

const CONFIG = {

    targetFPS: 60,

    fixedTimeStep: 1 / 60,

    maxDeltaTime: 0.25,

    maxUpdatesPerFrame: 5,

    autoStart: true,

    debugMode: false

};


/* =========================================
   02. GAME LOOP STATE
========================================= */

const LOOP = {

    initialized: false,

    running: false,

    enabled: true,

    frame: 0,

    fps: 0,

    deltaTime: 0,

    elapsedTime: 0,

    accumulator: 0,

    lastFrameTime: 0,

    fpsCounter: 0,

    fpsTimer: 0,

    animationId: null,

    hidden: false

};


/* =========================================
   03. CALLBACK STORAGE
========================================= */

const callbacks = {

    update: [],

    fixedUpdate: [],

    render: []

};


let callbackId = 0;


/* =========================================
   04. UTILITY FUNCTIONS
========================================= */

function emit(eventName, data = {}) {

    if (

        window.BTS &&

        window.BTS.events

    ) {

        window.BTS.events.emit(

            eventName,

            data

        );

    }

}


function log(...args) {

    if (!CONFIG.debugMode) return;

    console.log(

        "[BTS GAME LOOP]",

        ...args

    );

}


function sortCallbacks(type) {

    callbacks[type].sort(

        (a, b) => a.priority - b.priority

    );

}


/* =========================================
   05. CALLBACK MANAGER
========================================= */

const CallbackManager = {


    register(type, callback, priority = 0) {

        if (!callbacks[type]) {

            return null;

        }


        if (typeof callback !== "function") {

            return null;

        }


        const id = ++callbackId;


        callbacks[type].push({

            id,

            callback,

            priority

        });


        sortCallbacks(type);


        return id;

    },


    remove(type, id) {

        if (!callbacks[type]) return false;


        const previousLength =

            callbacks[type].length;


        callbacks[type] = callbacks[type].filter(

            item => item.id !== id

        );


        return (

            previousLength !== callbacks[type].length

        );

    },


    clear(type) {

        if (!callbacks[type]) return false;


        callbacks[type] = [];

        return true;

    },


    execute(type, deltaTime, frameData) {

        if (!callbacks[type]) return;


        const list = [...callbacks[type]];


        for (const item of list) {

            try {

                item.callback(

                    deltaTime,

                    frameData

                );

            } catch (error) {

                console.error(

                    `[BTS] ${type} callback error`,

                    error

                );

            }

        }

    }

};


/* =========================================
   06. GAME STATUS CHECK
========================================= */

function canUpdate() {

    if (!LOOP.enabled) return false;

    if (LOOP.hidden) return false;


    if (!window.BTS) return false;


    if (!window.BTS.app.started) {

        return false;

    }


    if (window.BTS.app.paused) {

        return false;

    }


    if (window.BTS.app.currentScene === "title") {

        return false;

    }


    return true;

}


/* =========================================
   07. FIXED UPDATE SYSTEM
========================================= */

function fixedUpdate(deltaTime) {

    const frameData = {

        frame: LOOP.frame,

        fps: LOOP.fps,

        elapsedTime: LOOP.elapsedTime

    };


    CallbackManager.execute(

        "fixedUpdate",

        deltaTime,

        frameData

    );


    emit("bts:loop:fixedupdate", {

        deltaTime,

        ...frameData

    });

}


/* =========================================
   08. MAIN UPDATE SYSTEM
========================================= */

function update(deltaTime) {

    LOOP.elapsedTime += deltaTime;


    const frameData = {

        frame: LOOP.frame,

        fps: LOOP.fps,

        elapsedTime: LOOP.elapsedTime,

        deltaTime

    };


    CallbackManager.execute(

        "update",

        deltaTime,

        frameData

    );


    emit("bts:loop:update", frameData);

}


/* =========================================
   09. RENDER SYSTEM
========================================= */

function render(interpolation) {

    const frameData = {

        frame: LOOP.frame,

        fps: LOOP.fps,

        elapsedTime: LOOP.elapsedTime,

        interpolation

    };


    CallbackManager.execute(

        "render",

        interpolation,

        frameData

    );


    emit("bts:loop:render", frameData);

}


/* =========================================
   10. FPS MONITOR
========================================= */

function updateFPS(deltaTime) {

    LOOP.fpsCounter++;

    LOOP.fpsTimer += deltaTime;


    if (LOOP.fpsTimer >= 1) {

        LOOP.fps = Math.round(

            LOOP.fpsCounter / LOOP.fpsTimer

        );


        LOOP.fpsCounter = 0;

        LOOP.fpsTimer = 0;


        emit("bts:loop:fps", {

            fps: LOOP.fps

        });

    }

}


/* =========================================
   11. MAIN FRAME
========================================= */

function frame(timestamp) {

    if (!LOOP.running) return;


    LOOP.animationId =

        requestAnimationFrame(frame);


    if (!LOOP.lastFrameTime) {

        LOOP.lastFrameTime = timestamp;

        return;

    }


    let deltaTime = (

        timestamp - LOOP.lastFrameTime

    ) / 1000;


    LOOP.lastFrameTime = timestamp;


    deltaTime = Math.min(

        deltaTime,

        CONFIG.maxDeltaTime

    );


    LOOP.deltaTime = deltaTime;


    if (!canUpdate()) {

        LOOP.accumulator = 0;

        return;

    }


    LOOP.frame++;


    updateFPS(deltaTime);


    /* FIXED UPDATE */

    LOOP.accumulator += deltaTime;


    let updateCount = 0;


    while (

        LOOP.accumulator >= CONFIG.fixedTimeStep &&

        updateCount < CONFIG.maxUpdatesPerFrame

    ) {

        fixedUpdate(

            CONFIG.fixedTimeStep

        );


        LOOP.accumulator -=

            CONFIG.fixedTimeStep;


        updateCount++;

    }


    /* PREVENT EXCESSIVE BACKLOG */

    if (

        updateCount >= CONFIG.maxUpdatesPerFrame

    ) {

        LOOP.accumulator = 0;

    }


    /* NORMAL UPDATE */

    update(deltaTime);


    /* RENDER */

    const interpolation =

        LOOP.accumulator /

        CONFIG.fixedTimeStep;


    render(interpolation);

}


/* =========================================
   12. GAME LOOP CONTROLLER
========================================= */

const GameLoop = {


    init() {

        if (LOOP.initialized) return;


        LOOP.initialized = true;


        this.bindEvents();


        if (CONFIG.autoStart) {

            this.start();

        }


        log("GAME LOOP INITIALIZED");


        emit("bts:loop:initialized");

    },


    start() {

        if (LOOP.running) return;


        LOOP.running = true;

        LOOP.lastFrameTime = 0;

        LOOP.accumulator = 0;


        LOOP.animationId =

            requestAnimationFrame(frame);


        emit("bts:loop:start");


        log("GAME LOOP STARTED");

    },


    stop() {

        if (!LOOP.running) return;


        LOOP.running = false;


        if (LOOP.animationId !== null) {

            cancelAnimationFrame(

                LOOP.animationId

            );

        }


        LOOP.animationId = null;

        LOOP.lastFrameTime = 0;

        LOOP.accumulator = 0;


        emit("bts:loop:stop");


        log("GAME LOOP STOPPED");

    },


    enable() {

        LOOP.enabled = true;

        LOOP.lastFrameTime = 0;

    },


    disable() {

        LOOP.enabled = false;

        LOOP.accumulator = 0;

    },


    pause() {

        LOOP.lastFrameTime = 0;

        LOOP.accumulator = 0;

    },


    resume() {

        LOOP.lastFrameTime = 0;

        LOOP.accumulator = 0;

    },


    getStats() {

        return {

            running: LOOP.running,

            enabled: LOOP.enabled,

            frame: LOOP.frame,

            fps: LOOP.fps,

            deltaTime: LOOP.deltaTime,

            elapsedTime: LOOP.elapsedTime

        };

    },


    bindEvents() {

        if (

            !window.BTS ||

            !window.BTS.events

        ) {

            return;

        }


        /* GAME START */

        window.BTS.events.on(

            "bts:start",

            () => {

                this.resume();

            }

        );


        /* PAUSE */

        window.BTS.events.on(

            "bts:pause",

            () => {

                this.pause();

            }

        );


        /* RESUME */

        window.BTS.events.on(

            "bts:resume",

            () => {

                this.resume();

            }

        );


        /* RESET */

        window.BTS.events.on(

            "bts:reset",

            () => {

                LOOP.elapsedTime = 0;

                LOOP.frame = 0;

                LOOP.fps = 0;

                LOOP.fpsCounter = 0;

                LOOP.fpsTimer = 0;

                this.resume();

            }

        );


        /* WINDOW HIDDEN */

        window.BTS.events.on(

            "bts:windowhidden",

            () => {

                LOOP.hidden = true;

                this.pause();

            }

        );


        /* WINDOW VISIBLE */

        window.BTS.events.on(

            "bts:windowvisible",

            () => {

                LOOP.hidden = false;

                this.resume();

            }

        );

    }

};


/* =========================================
   13. PUBLIC GAME LOOP API
========================================= */

const PublicAPI = {


    start: () => GameLoop.start(),

    stop: () => GameLoop.stop(),

    pause: () => GameLoop.pause(),

    resume: () => GameLoop.resume(),

    enable: () => GameLoop.enable(),

    disable: () => GameLoop.disable(),


    getStats: () => GameLoop.getStats(),


    onUpdate: (callback, priority) =>

        CallbackManager.register(

            "update",

            callback,

            priority

        ),


    onFixedUpdate: (callback, priority) =>

        CallbackManager.register(

            "fixedUpdate",

            callback,

            priority

        ),


    onRender: (callback, priority) =>

        CallbackManager.register(

            "render",

            callback,

            priority

        ),


    removeUpdate: id =>

        CallbackManager.remove("update", id),


    removeFixedUpdate: id =>

        CallbackManager.remove("fixedUpdate", id),


    removeRender: id =>

        CallbackManager.remove("render", id)

};


/* =========================================
   14. GLOBAL CONNECTION
========================================= */

window.GameLoop = PublicAPI;


if (window.BTS) {

    window.BTS.loop = PublicAPI;

}


/* =========================================
   15. INITIALIZATION
========================================= */

function initialize() {

    if (!window.BTS) {

        console.warn(

            "[BTS] Main system not found."

        );

        return;

    }


    if (!window.BTS.loop) {

        window.BTS.loop = PublicAPI;

    }


    GameLoop.init();

}


if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        initialize,

        { once: true }

    );

} else {

    initialize();

}


/* =========================================
   END OF GAME LOOP
========================================= */

})();