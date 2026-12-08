/* =========================================
   BEYOND THE STARS
   SCENE MANAGER

   Version : 1.0
   STEP    : SCENES 01

   Responsibilities:
   - Scene Registration
   - Scene Transition
   - Scene Lifecycle
   - Scene Update
   - Scene Rendering
   - Chapter Connection
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */

const SCENE_CONFIG = {

    defaultScene: "title",

    transitionDuration: 600,

    debugMode: false

};


/* =========================================
   02. SCENE STORAGE
========================================= */

const scenes = new Map();

let currentScene = null;

let previousScene = null;

let initialized = false;


/* =========================================
   03. UTILITY
========================================= */

function log(...args) {

    if (SCENE_CONFIG.debugMode) {

        console.log("[BTS SCENE]", ...args);

    }

}


function emit(eventName, data = {}) {

    window.BTS.events.emit(

        eventName,

        data

    );

}


function getScreen(sceneName) {

    return Array.from(

        document.querySelectorAll("[data-screen]")

    ).find(

        screen => screen.dataset.screen === sceneName

    );

}


/* =========================================
   04. SCENE REGISTRATION
========================================= */

function register(sceneName, config = {}) {

    if (!sceneName) return false;

    if (scenes.has(sceneName)) {

        console.warn(

            `Scene already registered: ${sceneName}`

        );

        return false;

    }


    const scene = {

        name: sceneName,

        enter: config.enter || null,

        update: config.update || null,

        render: config.render || null,

        exit: config.exit || null,

        data: config.data || {}

    };


    scenes.set(sceneName, scene);


    log("Scene registered:", sceneName);


    emit("bts:sceneregistered", {

        sceneName

    });


    return true;

}


/* =========================================
   05. SCENE TRANSITION
========================================= */

function go(sceneName, options = {}) {

    if (!window.BTS) return false;


    const screen = getScreen(sceneName);


    if (!screen) {

        console.warn(

            `Scene screen not found: ${sceneName}`

        );

        return false;

    }


    if (currentScene === sceneName) {

        return true;

    }


    const success = window.BTS.screen.show(

        sceneName,

        {

            fade: options.fade !== false

        }

    );


    return success;

}


/* =========================================
   06. SCENE CHANGE HANDLER
========================================= */

function handleSceneChange(data) {

    const nextSceneName = data.scene;


    if (currentScene === nextSceneName) {

        return;

    }


    /* EXIT PREVIOUS SCENE */

    if (currentScene) {

        const previous = scenes.get(

            currentScene

        );


        if (

            previous &&

            typeof previous.exit === "function"

        ) {

            try {

                previous.exit();

            } catch (error) {

                console.error(

                    "SCENE EXIT ERROR",

                    error

                );

            }

        }

    }


    previousScene = currentScene;

    currentScene = nextSceneName;


    /* ENTER NEW SCENE */

    const nextScene = scenes.get(

        currentScene

    );


    if (

        nextScene &&

        typeof nextScene.enter === "function"

    ) {

        try {

            nextScene.enter();

        } catch (error) {

            console.error(

                "SCENE ENTER ERROR",

                error

            );

        }

    }


    emit("bts:sceneentered", {

        currentScene,

        previousScene

    });


    log(

        "Scene changed:",

        previousScene,

        "→",

        currentScene

    );

}


/* =========================================
   07. SCENE UPDATE
========================================= */

function update(deltaTime) {

    if (!currentScene) return;


    const scene = scenes.get(currentScene);


    if (!scene || !scene.update) return;


    try {

        scene.update(deltaTime);

    } catch (error) {

        console.error(

            "SCENE UPDATE ERROR",

            error

        );

    }

}


/* =========================================
   08. SCENE RENDER
========================================= */

function render(deltaTime) {

    if (!currentScene) return;


    const scene = scenes.get(currentScene);


    if (!scene || !scene.render) return;


    try {

        scene.render(deltaTime);

    } catch (error) {

        console.error(

            "SCENE RENDER ERROR",

            error

        );

    }

}


/* =========================================
   09. CHAPTER CONNECTION
========================================= */

const CHAPTER_SCENES = {

    prologue: "prologue",

    departure: "departure",

    survival: "survival",

    exploration: "exploration",

    earth_discovery: "earth_discovery",

    revelation: "revelation",

    new_humanity: "new_humanity"

};


function changeChapter(chapterId) {

    const sceneName = CHAPTER_SCENES[chapterId];


    if (!sceneName) {

        console.warn(

            "Unknown chapter:",

            chapterId

        );

        return false;

    }


    return go(sceneName);

}


/* =========================================
   10. EVENT CONNECTION
========================================= */

function bindEvents() {


    /* SCREEN CHANGE */

    window.BTS.events.on(

        "bts:screenchange",

        data => {

            handleSceneChange(data);

        }

    );


    /* NEW GAME */

    window.BTS.events.on(

        "bts:newgame",

        () => {

            go("prologue");

        }

    );


    /* CHAPTER CHANGE */

    window.BTS.events.on(

        "bts:chapterchange",

        data => {

            changeChapter(

                data.currentChapter.id

            );

        }

    );


    /* GAME RESET */

    window.BTS.events.on(

        "bts:statereset",

        () => {

            currentScene = null;

            previousScene = null;

        }

    );

}


/* =========================================
   11. INITIALIZATION
========================================= */

function init() {

    if (initialized) return;


    if (!window.BTS || !window.BTS.events) {

        console.error(

            "BTS MAIN SYSTEM NOT FOUND"

        );

        return;

    }


    initialized = true;


    bindEvents();


    /* CONNECT TO GAME LOOP */

if (window.BTS.loop) {

    window.BTS.loop.onUpdate(update);

    window.BTS.loop.onRender(render);

}


    currentScene =

        window.BTS.app.currentScene ||

        SCENE_CONFIG.defaultScene;


    console.log(

        "BEYOND THE STARS : SCENE MANAGER READY"

    );

}


/* =========================================
   12. PUBLIC API
========================================= */

const SceneManager = {


    init,


    register,


    go,


    update,


    render,


    changeChapter,


    getCurrentScene() {

        return currentScene;

    },


    getPreviousScene() {

        return previousScene;

    },


    getRegisteredScenes() {

        return Array.from(

            scenes.keys()

        );

    },


    getScene(sceneName) {

        return scenes.get(sceneName) || null;

    },


    exists(sceneName) {

        return scenes.has(sceneName);

    },


    getStatus() {

        return {

            initialized,

            currentScene,

            previousScene,

            registeredScenes: scenes.size

        };

    }

};


/* =========================================
   13. GLOBAL CONNECTION
========================================= */

window.BTS.scenes = SceneManager;


/* =========================================
   14. INITIALIZE
========================================= */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        init,

        { once: true }

    );

} else {

    init();

}


/* =========================================
   END OF SCENE MANAGER
========================================= */


})();