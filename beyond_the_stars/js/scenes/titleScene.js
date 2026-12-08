/* =========================================
   BEYOND THE STARS
   TITLE SCENE

   Version : 1.0
   STEP    : SCENES 02

   Responsibilities:
   - Title Screen
   - New Game
   - Continue Game
   - Settings Connection
   - Credits Connection
   - Save Data Validation
   - Scene Registration
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */

const TITLE_CONFIG = {

    sceneName: "title",

    newGameScene: "prologue",

    settingsEvent: "bts:settingsopen",

    creditsEvent: "bts:creditsopen"

};


let titleScreen = null;

let initialized = false;


/* =========================================
   02. UTILITY FUNCTIONS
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


function notify(message, type = "info") {

    if (

        window.BTS &&

        window.BTS.ui &&

        window.BTS.ui.notify

    ) {

        window.BTS.ui.notify(

            message,

            type

        );

    }

}


function getTitleScreen() {

    return document.querySelector(

        '[data-screen="title"]'

    );

}


/* =========================================
   03. SAVE DATA CHECK
========================================= */


function hasSaveData() {

    if (

        !window.BTS ||

        !window.BTS.save

    ) {

        return false;

    }


    try {

        const saved = window.BTS.save.read();


        if (!saved) {

            return false;

        }


        return (

            typeof saved === "object" &&

            Object.keys(saved).length > 0

        );

    } catch (error) {

        console.error(

            "TITLE SAVE CHECK ERROR",

            error

        );


        return false;

    }

}


/* =========================================
   04. CONTINUE BUTTON
========================================= */


function updateContinueButton() {

    if (!titleScreen) return;


    const button = titleScreen.querySelector(

        '[data-title-action="continue"], #continueButton, #continue-btn'

    );


    if (!button) return;


    const available = hasSaveData();


    button.disabled = !available;


    button.setAttribute(

        "aria-disabled",

        String(!available)

    );


    button.classList.toggle(

        "disabled",

        !available

    );


    button.classList.toggle(

        "is-disabled",

        !available

    );


}


/* =========================================
   05. NEW GAME
========================================= */


function startNewGame() {

    if (!window.BTS) return false;


    const confirmed = window.confirm(

        "새로운 게임을 시작할까요?\n기존 진행 상황이 초기화됩니다."

    );


    if (!confirmed) return false;


    emit("bts:newgame");


    return true;

}


/* =========================================
   06. CONTINUE GAME
========================================= */


function continueGame() {

    if (!hasSaveData()) {

        notify(

            "이어할 수 있는 저장 데이터가 없습니다.",

            "warning"

        );


        updateContinueButton();


        return false;

    }


    emit("bts:continue");


    return true;

}


/* =========================================
   07. SETTINGS
========================================= */


function openSettings() {

    emit(

        TITLE_CONFIG.settingsEvent,

        {

            source: "title"

        }

    );


}


/* =========================================
   08. CREDITS
========================================= */


function openCredits() {

    emit(

        TITLE_CONFIG.creditsEvent,

        {

            source: "title"

        }

    );

}


/* =========================================
   09. ACTION RESOLVER
========================================= */


function resolveAction(element) {

    if (!element) return null;


    let action =

        element.dataset.titleAction ||

        element.dataset.menuAction ||

        element.dataset.action;


    if (action) {

        return action.toLowerCase();

    }


    const id = element.id.toLowerCase();


    const idActions = {

        newgamebutton: "new-game",

        "new-game-btn": "new-game",

        "new-game": "new-game",

        continuebutton: "continue",

        "continue-btn": "continue",

        "continue-game": "continue",

        settingsbutton: "settings",

        "settings-btn": "settings",

        creditsbutton: "credits",

        "credits-btn": "credits"

    };


    return idActions[id] || null;

}


/* =========================================
   10. BUTTON HANDLER
========================================= */


function handleAction(action) {

    switch (action) {


        case "new-game":

        case "newgame":

        case "start":

            startNewGame();

            break;


        case "continue":

        case "load":

            continueGame();

            break;


        case "settings":

            openSettings();

            break;


        case "credits":

            openCredits();

            break;


        default:

            return false;

    }


    return true;

}


/* =========================================
   11. EVENT CONNECTION
========================================= */


function bindEvents() {

    if (!titleScreen) return;


    if (titleScreen.dataset.titleBound === "true") {

        return;

    }


    titleScreen.dataset.titleBound = "true";


    titleScreen.addEventListener(

        "click",

        event => {

            const button = event.target.closest(

                "button, [role='button'], a"

            );


            if (!button) return;


            if (!titleScreen.contains(button)) {

                return;

            }


            const action = resolveAction(button);


            if (!action) return;


            if (button.disabled) return;


            if (

                button.getAttribute("aria-disabled") === "true"

            ) {

                return;

            }


            event.preventDefault();


            handleAction(action);

        }

    );

}


/* =========================================
   12. TITLE ANIMATION
========================================= */


function playTitleAnimation() {

    if (!titleScreen) return;


    titleScreen.classList.remove(

        "title-scene-enter"

    );


    void titleScreen.offsetWidth;


    titleScreen.classList.add(

        "title-scene-enter"

    );

}


/* =========================================
   13. SCENE LIFECYCLE
========================================= */


function enter() {

    titleScreen = getTitleScreen();


    if (!titleScreen) {

        console.warn(

            "TITLE SCREEN ELEMENT NOT FOUND"

        );

        return;

    }


    initialized = true;


    bindEvents();


    updateContinueButton();


    playTitleAnimation();


    emit("bts:titleentered");


    console.log(

        "BEYOND THE STARS : TITLE ENTERED"

    );

}


function update(deltaTime) {

    if (!initialized) return;


    /*

        TITLE SCENE UPDATE

        Reserved for:

        - Background animation
        - Star movement
        - Menu effects
        - Ambient visual effects

    */

}


function exit() {

    if (!titleScreen) return;


    titleScreen.classList.remove(

        "title-scene-enter"

    );


    emit("bts:titleexit");

}


/* =========================================
   14. SCENE REGISTRATION
========================================= */


function registerScene() {

    if (

        !window.BTS ||

        !window.BTS.scenes

    ) {

        console.error(

            "BTS SCENE MANAGER NOT FOUND"

        );

        return false;

    }


    const registered = window.BTS.scenes.register(

        TITLE_CONFIG.sceneName,

        {

            enter,

            update,

            exit

        }

    );


    if (registered) {

        console.log(

            "TITLE SCENE REGISTERED"

        );

    }


    return registered;

}


/* =========================================
   15. PUBLIC API
========================================= */


const TitleScene = {


    init: registerScene,


    enter,


    exit,


    update,


    startNewGame,


    continueGame,


    openSettings,


    openCredits,


    hasSaveData,


    refreshContinueButton: updateContinueButton,


    getStatus() {

        return {

            initialized,

            sceneName: TITLE_CONFIG.sceneName,

            saveAvailable: hasSaveData()

        };

    }

};


/* =========================================
   16. GLOBAL CONNECTION
========================================= */


window.BTS = window.BTS || {};


window.BTS.titleScene = TitleScene;


/* =========================================
   17. INITIALIZATION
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
   END OF TITLE SCENE
========================================= */


})();