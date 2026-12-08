/* =========================================
   BEYOND THE STARS
   CREDITS SCENE

   Version : 1.0
   STEP    : SCENES 03

   Responsibilities:
   - Credits Screen
   - Developer Information
   - Special Thanks
   - Credits Animation
   - Return To Title
   - Scene Registration
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */

const CREDITS_CONFIG = {

    sceneName: "credits",

    titleScene: "title",

    animationDuration: 1000

};


let creditsScreen = null;

let initialized = false;

let eventsBound = false;


/* =========================================
   02. UTILITY FUNCTIONS
========================================= */


function emit(eventName, data = {}) {

    if (window.BTS?.events) {

        window.BTS.events.emit(

            eventName,

            data

        );

    }

}


function getCreditsScreen() {

    return document.querySelector(

        '[data-screen="credits"]'

    );

}


function notify(message, type = "info") {

    if (window.BTS?.ui?.notify) {

        window.BTS.ui.notify(

            message,

            type

        );

    }

}


/* =========================================
   03. SCENE TRANSITION
========================================= */


function goToScene(sceneName) {

    if (!window.BTS?.scenes) {

        return false;

    }


    return window.BTS.scenes.go(

        sceneName,

        {

            fade: true

        }

    );

}


/* =========================================
   04. RETURN TO TITLE
========================================= */


function returnToTitle() {

    emit("bts:creditsclosing");


    return goToScene(

        CREDITS_CONFIG.titleScene

    );

}


/* =========================================
   05. CREDITS ANIMATION
========================================= */


function playCreditsAnimation() {

    if (!creditsScreen) return;


    creditsScreen.classList.remove(

        "credits-scene-enter"

    );


    void creditsScreen.offsetWidth;


    creditsScreen.classList.add(

        "credits-scene-enter"

    );


    const content = creditsScreen.querySelector(

        ".credits-content"

    );


    if (content) {

        content.scrollTop = 0;

    }

}


/* =========================================
   06. BUTTON ACTION
========================================= */


function handleAction(action) {

    switch (action) {


        case "title":

        case "back":

        case "return":

        case "close":

            returnToTitle();

            return true;


        default:

            return false;

    }

}


/* =========================================
   07. BUTTON EVENT
========================================= */


function bindScreenEvents() {

    if (!creditsScreen) return;


    if (

        creditsScreen.dataset.creditsBound === "true"

    ) {

        return;

    }


    creditsScreen.dataset.creditsBound = "true";


    creditsScreen.addEventListener(

        "click",

        event => {

            const button = event.target.closest(

                "button, [role='button'], a"

            );


            if (!button) return;


            if (!creditsScreen.contains(button)) {

                return;

            }


            const action =

                button.dataset.creditsAction ||

                button.dataset.action ||

                "";


            if (!action) return;


            event.preventDefault();


            handleAction(

                action.toLowerCase()

            );

        }

    );

}


/* =========================================
   08. KEYBOARD CONTROL
========================================= */


function handleKeyboard(event) {

    if (

        window.BTS?.app?.currentScene !==

        CREDITS_CONFIG.sceneName

    ) {

        return;

    }


    if (event.key === "Escape") {

        event.preventDefault();


        returnToTitle();

    }

}


/* =========================================
   09. GLOBAL EVENT CONNECTION
========================================= */


function bindGlobalEvents() {

    if (eventsBound) return;


    if (!window.BTS?.events) return;


    eventsBound = true;


    /* OPEN CREDITS */

    window.BTS.events.on(

        "bts:creditsopen",

        () => {

            goToScene(

                CREDITS_CONFIG.sceneName

            );

        }

    );


    /* RETURN TO TITLE */

    window.BTS.events.on(

        "bts:creditsreturn",

        returnToTitle

    );


    document.addEventListener(

        "keydown",

        handleKeyboard

    );

}


/* =========================================
   10. SCENE LIFECYCLE
========================================= */


function enter() {

    creditsScreen = getCreditsScreen();


    if (!creditsScreen) {

        console.warn(

            "CREDITS SCREEN NOT FOUND"

        );

        return;

    }


    initialized = true;


    bindScreenEvents();


    playCreditsAnimation();


    emit("bts:creditsentered");


    console.log(

        "BEYOND THE STARS : CREDITS ENTERED"

    );

}


function update(deltaTime) {

    if (!initialized) return;


    /*

        FUTURE FEATURES:

        - Credits scrolling
        - Background stars
        - Ambient particles
        - Music synchronization

    */

}


function exit() {

    if (!creditsScreen) return;


    creditsScreen.classList.remove(

        "credits-scene-enter"

    );


    emit("bts:creditsleave");

}


/* =========================================
   11. SCENE REGISTRATION
========================================= */


function registerScene() {

    if (!window.BTS?.scenes) {

        console.error(

            "BTS SCENE MANAGER NOT FOUND"

        );

        return false;

    }


    bindGlobalEvents();


    if (

        window.BTS.scenes.exists(

            CREDITS_CONFIG.sceneName

        )

    ) {

        return true;

    }


    const success = window.BTS.scenes.register(

        CREDITS_CONFIG.sceneName,

        {

            enter,

            update,

            exit

        }

    );


    if (success) {

        console.log(

            "CREDITS SCENE REGISTERED"

        );

    }


    return success;

}


/* =========================================
   12. PUBLIC API
========================================= */


const CreditsScene = {


    init: registerScene,


    enter,


    exit,


    update,


    returnToTitle,


    getStatus() {

        return {

            initialized,

            sceneName: CREDITS_CONFIG.sceneName

        };

    }

};


/* =========================================
   13. GLOBAL CONNECTION
========================================= */


window.BTS = window.BTS || {};


window.BTS.creditsScene = CreditsScene;


/* =========================================
   14. INITIALIZATION
========================================= */


if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        registerScene,

        { once: true }

    );

} else {

    registerScene();

}


/* =========================================
   END OF CREDITS SCENE
========================================= */


})();