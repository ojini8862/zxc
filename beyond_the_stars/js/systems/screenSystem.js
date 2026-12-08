/* =========================================
   BEYOND THE STARS
   SCREEN SYSTEM

   Version : 1.0
   STEP    : SYSTEM

   Responsibilities:
   - Screen Management
   - Screen Transition
   - Fade Animation
   - Current Screen Tracking
   - Previous Screen Tracking
   - Dynamic Screen Registration
   - Event Integration
   - Mobile Support
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */


const CONFIG = {

    selector: "[data-screen]",

    defaultScreen: "title",

    transitionDuration: 250,

    animationEnabled: true,

    debugMode: false

};


/* =========================================
   02. SCREEN STATE
========================================= */


const STATE = {

    initialized: false,

    currentScreen: null,

    previousScreen: null,

    transitioning: false,

    transitionId: 0,

    screens: new Map()

};


/* =========================================
   03. UTILITY FUNCTIONS
========================================= */


function emit(eventName, data = {}) {

    if (window.BTS?.events) {

        window.BTS.events.emit(

            eventName,

            data

        );

    }

}


function log(...args) {

    if (!CONFIG.debugMode) return;

    console.log(

        "[BTS SCREEN]",

        ...args

    );

}


function getElementName(element) {

    return element?.dataset.screen || null;

}


/* =========================================
   04. STYLE SYSTEM
========================================= */


function createStyles() {

    if (

        document.getElementById(
            "btsScreenStyles"
        )

    ) {

        return;

    }


    const style = document.createElement("style");

    style.id = "btsScreenStyles";


    style.textContent = `

        [data-screen].bts-screen-managed {

            opacity: 0;

            visibility: hidden;

            pointer-events: none;

            transition:

                opacity ${CONFIG.transitionDuration}ms ease,

                visibility 0s linear
                ${CONFIG.transitionDuration}ms;

        }


        [data-screen].bts-screen-managed.is-active {

            opacity: 1;

            visibility: visible;

            pointer-events: auto;

            transition:

                opacity ${CONFIG.transitionDuration}ms ease,

                visibility 0s;

        }


        @media (prefers-reduced-motion: reduce) {

            [data-screen].bts-screen-managed {

                transition: none !important;

            }

        }

    `;


    document.head.appendChild(style);

}


/* =========================================
   05. SCREEN REGISTRY
========================================= */


const ScreenRegistry = {


    refresh() {

        STATE.screens.clear();


        const elements = document.querySelectorAll(

            CONFIG.selector

        );


        elements.forEach(element => {

            const name = getElementName(element);


            if (!name) return;


            if (STATE.screens.has(name)) {

                console.warn(

                    `[BTS SCREEN] Duplicate screen: ${name}`

                );

                return;

            }


            element.classList.add(
                "bts-screen-managed"
            );


            element.hidden = false;


            STATE.screens.set(

                name,

                element

            );

        });


        return STATE.screens.size;

    },


    get(name) {

        return STATE.screens.get(name) || null;

    },


    getAll() {

        return Array.from(

            STATE.screens.keys()

        );

    },


    exists(name) {

        return STATE.screens.has(name);

    },


    getCount() {

        return STATE.screens.size;

    }

};


/* =========================================
   06. SCREEN VISIBILITY
========================================= */


const ScreenVisibility = {


    activate(element) {

        if (!element) return;


        element.classList.add("is-active");

        element.classList.add("active");


        element.setAttribute(

            "aria-hidden",

            "false"

        );


        if ("inert" in element) {

            element.inert = false;

        }

    },


    deactivate(element) {

        if (!element) return;


        element.classList.remove("is-active");

        element.classList.remove("active");


        element.setAttribute(

            "aria-hidden",

            "true"

        );


        if ("inert" in element) {

            element.inert = true;

        }

    },


    deactivateAll() {

        STATE.screens.forEach(element => {

            this.deactivate(element);

        });

    }

};


/* =========================================
   07. SCREEN TRANSITION
========================================= */


const ScreenTransition = {


    show(screenName, options = {}) {

        const {

            immediate = false,

            silent = false

        } = options;


        const target = ScreenRegistry.get(

            screenName

        );


        if (!target) {

            console.warn(

                `[BTS SCREEN] Screen not found: ${screenName}`

            );

            return false;

        }


        if (

            STATE.currentScreen === screenName

        ) {

            return true;

        }


        const previousName = STATE.currentScreen;


        const previousElement = previousName

            ? ScreenRegistry.get(previousName)

            : null;


        const transitionId = ++STATE.transitionId;


        STATE.transitioning = true;


        if (!silent) {

            emit("bts:screenwillchange", {

                previous: previousName,

                current: screenName

            });

        }


        /* HIDE PREVIOUS SCREEN */

        if (previousElement) {

            ScreenVisibility.deactivate(

                previousElement

            );

        }


        /* SHOW NEW SCREEN */

        ScreenVisibility.activate(target);


        STATE.previousScreen = previousName;

        STATE.currentScreen = screenName;


        document.body.dataset.currentScreen =

            screenName;


        /* COMPLETE TRANSITION */

        const finish = () => {

            if (

                transitionId !== STATE.transitionId

            ) {

                return;

            }


            STATE.transitioning = false;


            if (!silent) {

                emit("bts:screenchange", {

                    previous: previousName,

                    current: screenName,

                    screen: screenName

                });

            }


            emit("bts:screenchanged", {

                screen: screenName

            });


            log(

                "SCREEN CHANGED:",

                previousName,

                "→",

                screenName

            );

        };


        if (

            immediate ||

            !CONFIG.animationEnabled ||

            window.matchMedia(

                "(prefers-reduced-motion: reduce)"

            ).matches

        ) {

            finish();

        } else {

            setTimeout(

                finish,

                CONFIG.transitionDuration

            );

        }


        return true;

    },


    hide(screenName) {

        const target = ScreenRegistry.get(

            screenName

        );


        if (!target) return false;


        ScreenVisibility.deactivate(target);


        if (STATE.currentScreen === screenName) {

            STATE.previousScreen = screenName;

            STATE.currentScreen = null;

        }


        return true;

    }

};


/* =========================================
   08. SCREEN EVENT CONNECTION
========================================= */


function bindEvents() {

    if (!window.BTS?.events) return;


    /* REQUEST SCREEN CHANGE */

    window.BTS.events.on(

        "bts:screen:show",

        data => {

            if (!data) return;


            ScreenTransition.show(

                data.screen || data.name

            );

        }

    );


    /* REQUEST SCREEN HIDE */

    window.BTS.events.on(

        "bts:screen:hide",

        data => {

            if (!data) return;


            ScreenTransition.hide(

                data.screen || data.name

            );

        }

    );


    /* GAME RESET */

    window.BTS.events.on(

        "bts:reset",

        () => {

            ScreenTransition.show(

                CONFIG.defaultScreen

            );

        }

    );

}


/* =========================================
   09. SCREEN MANAGER
========================================= */


const ScreenManager = {


    init() {

        if (STATE.initialized) return;


        STATE.initialized = true;


        createStyles();


        ScreenRegistry.refresh();


        if (ScreenRegistry.getCount() === 0) {

            console.warn(

                "[BTS SCREEN] No screens found."

            );

            return;

        }


        bindEvents();


        /* FIND INITIAL SCREEN */

        const root = document.querySelector(

            "#gameRoot"

        );


        const requestedScreen =

            root?.dataset.startScreen ||

            document.body.dataset.startScreen;


        const activeScreen = Array.from(

            STATE.screens.entries()

        ).find(([name, element]) => {

            return (

                element.classList.contains("active") ||

                element.classList.contains("is-active")

            );

        });


        const initialScreen =

            requestedScreen ||

            activeScreen?.[0] ||

            CONFIG.defaultScreen;


        const target = ScreenRegistry.exists(

            initialScreen

        )

            ? initialScreen

            : ScreenRegistry.getAll()[0];


        ScreenVisibility.deactivateAll();


        ScreenTransition.show(

            target,

            {

                immediate: true,

                silent: true

            }

        );


        emit("bts:screeninitialized", {

            screen: target,

            total: ScreenRegistry.getCount()

        });


        log("SCREEN SYSTEM INITIALIZED");

    },


    show(name, options) {

        return ScreenTransition.show(

            name,

            options

        );

    },


    hide(name) {

        return ScreenTransition.hide(name);

    },


    showPrevious() {

        if (!STATE.previousScreen) {

            return false;

        }


        return this.show(

            STATE.previousScreen

        );

    },


    getCurrent() {

        return STATE.currentScreen;

    },


    getPrevious() {

        return STATE.previousScreen;

    },


    getScreens() {

        return ScreenRegistry.getAll();

    },


    exists(name) {

        return ScreenRegistry.exists(name);

    },


    refresh() {

        ScreenRegistry.refresh();

        return ScreenRegistry.getAll();

    },


    getStatus() {

        return {

            initialized: STATE.initialized,

            currentScreen: STATE.currentScreen,

            previousScreen: STATE.previousScreen,

            transitioning: STATE.transitioning,

            totalScreens: ScreenRegistry.getCount(),

            screens: ScreenRegistry.getAll()

        };

    }

};


/* =========================================
   10. PUBLIC API
========================================= */


const PublicAPI = {


    init: () => ScreenManager.init(),

    show: (name, options) =>

        ScreenManager.show(name, options),

    hide: name =>

        ScreenManager.hide(name),

    showPrevious: () =>

        ScreenManager.showPrevious(),

    getCurrent: () =>

        ScreenManager.getCurrent(),

    getPrevious: () =>

        ScreenManager.getPrevious(),

    getScreens: () =>

        ScreenManager.getScreens(),

    exists: name =>

        ScreenManager.exists(name),

    refresh: () =>

        ScreenManager.refresh(),

    getStatus: () =>

        ScreenManager.getStatus()

};


/* =========================================
   11. GLOBAL CONNECTION
========================================= */


window.ScreenManager = PublicAPI;


if (window.BTS) {

    window.BTS.screen = PublicAPI;

}


/* =========================================
   12. INITIALIZATION
========================================= */


function initialize() {

    if (!window.BTS) {

        console.warn(

            "[BTS SCREEN] BTS core not found."

        );

        return;

    }


    window.BTS.screen = PublicAPI;


    ScreenManager.init();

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
   END OF SCREEN SYSTEM
========================================= */


})();