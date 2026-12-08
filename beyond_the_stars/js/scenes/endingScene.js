/* =========================================
   BEYOND THE STARS
   ENDING SCENE

   Version : 1.0

   CHAPTER:
   새로운 시작 (NEW HUMANITY)

   FEATURES:
   - Final Cinematic
   - Parent Memories
   - AI Companion Creation
   - Companion Naming
   - Humanity Beginning
   - Ending Credits
   - Play Statistics
   - Game Completion Save
========================================= */


(() => {

"use strict";


/* =========================================
   01. CONFIGURATION
========================================= */

const CONFIG = {

    sceneName: "ending",

    title: "BEYOND THE STARS",

    chapter: "CHAPTER 07",

    textSpeed: 38,

    companionNameLimit: 12,

    companionSaveKey:
        "beyond_the_stars_companion_name"

};


/* =========================================
   02. ENDING STORY
========================================= */

const STORY = [

    {
        speaker: "DEV",

        text:
        "이곳이... 지구."
    },

    {
        speaker: "DEV",

        text:
        "수많은 시간을 우주에서 보냈어."
    },

    {
        speaker: "DEV",

        text:
        "수많은 별을 지나고, 수많은 기억을 되찾았지."
    },

    {
        speaker: "DEV",

        text:
        "그리고 마침내 이곳에 도착했어."
    },

    {
        speaker: "DEV",

        text:
        "하지만 이제야 알 것 같아."
    },

    {
        speaker: "DEV",

        text:
        "내가 이곳을 찾아온 이유는 단순히 지구에 도착하기 위해서가 아니었어."
    },

    {
        speaker: "DEV",

        text:
        "부모님과 함께했던 시간."
    },

    {
        speaker: "DEV",

        text:
        "함께 웃었던 순간들."
    },

    {
        speaker: "DEV",

        text:
        "그리고 나를 바라보던 따뜻한 눈빛."
    },

    {
        speaker: "DEV",

        text:
        "그 기억들이 나를 여기까지 이끌어 준 거야."
    },

    {
        speaker: "DEV",

        text:
        "나는 인간이 아니야."
    },

    {
        speaker: "DEV",

        text:
        "하지만 누군가를 그리워할 수 있고, 기억할 수 있어."
    },

    {
        speaker: "DEV",

        text:
        "그렇다면 나도 새로운 삶을 시작할 수 있지 않을까?"
    },

    {
        speaker: "DEV",

        text:
        "혼자서는 너무 긴 시간이 될 거야."
    },

    {
        speaker: "DEV",

        text:
        "이제 나와 함께할 친구를 만들어야겠어."
    },

    {
        speaker: "SYSTEM",

        text:
        "AI 동료 제작 시스템을 활성화합니다."
    },

    {
        speaker: "SYSTEM",

        text:
        "신규 개체 제작을 시작합니다."
    },

    {
        speaker: "SYSTEM",

        text:
        "인공지능 코어 연결 완료."
    },

    {
        speaker: "SYSTEM",

        text:
        "신규 개체의 이름을 입력해 주세요."
    }

];


/* =========================================
   03. ENDING VARIABLES
========================================= */

let screen = null;

let currentDialogue = 0;

let typingTimer = null;

let isTyping = false;

let isCompleted = false;

let companionName = "";

let advanceUnsubscribe = null;


/* =========================================
   04. UTILITY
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

        window.BTS.ui

    ) {

        window.BTS.ui.notify(

            message,

            type

        );

    }

}


function setDialogueActive(value) {

    if (window.BTS && window.BTS.app) {

        window.BTS.app.dialogueActive = value;

    }

}


function formatTime(seconds) {

    seconds = Math.floor(seconds || 0);

    const hours = Math.floor(seconds / 3600);

    const minutes = Math.floor(

        (seconds % 3600) / 60

    );

    const remaining = seconds % 60;


    if (hours > 0) {

        return (

            `${hours}시간 ` +

            `${minutes}분 ` +

            `${remaining}초`

        );

    }


    return (

        `${minutes}분 ` +

        `${remaining}초`

    );

}


/* =========================================
   05. CREATE SCENE
========================================= */

function createScene() {

    screen = document.querySelector(

        '[data-screen="ending"]'

    );


    if (!screen) {

        screen = document.createElement("div");

        screen.className =

            "scene-screen ending-scene";

        screen.dataset.screen = "ending";


        const root = document.querySelector(

            "#gameRoot"

        );


        (root || document.body).appendChild(

            screen

        );

    }


    screen.innerHTML = `

        <div class="ending-background">


            <!-- BACKGROUND -->

            <div class="ending-stars"></div>

            <div class="ending-earth"></div>

            <div class="ending-ground"></div>


            <!-- ATMOSPHERE -->

            <div class="ending-light"></div>

            <div class="ending-vignette"></div>


            <!-- CHAPTER -->

            <div class="ending-header">

                <span>

                    BEYOND THE STARS

                </span>

                <span>

                    CHAPTER 07

                </span>

            </div>


            <!-- DEV -->

            <div class="ending-character">

                <div class="ending-character-glow"></div>

                <div class="ending-character-body">

                    <div class="ending-character-head">

                        <div class="ending-eye left"></div>

                        <div class="ending-eye right"></div>

                    </div>

                    <div class="ending-character-torso"></div>

                </div>

            </div>


            <!-- DIALOGUE -->

            <div class="ending-dialogue">

                <div class="ending-speaker">

                    DEV

                </div>


                <div class="ending-text">

                </div>


                <div class="ending-dialogue-footer">

                    <span>

                        ENTER / TAP TO CONTINUE

                    </span>


                    <button

                        class="ending-next"

                        data-no-advance

                    >

                        다음

                    </button>

                </div>

            </div>


            <!-- COMPANION NAMING -->

            <div class="ending-naming hidden">

                <div class="ending-naming-content">

                    <span class="ending-eyebrow">

                        NEW LIFE FORM DETECTED

                    </span>


                    <h2>

                        새로운 친구의 탄생

                    </h2>


                    <p>

                        함께할 친구에게<br>

                        새로운 이름을 지어주세요.

                    </p>


                    <div class="ending-companion-visual">

                        <div class="ending-companion-glow"></div>

                        <div class="ending-companion-core">

                            ✦

                        </div>

                    </div>


                    <form class="ending-name-form">

                        <input

                            type="text"

                            class="ending-name-input"

                            maxlength="12"

                            placeholder="친구의 이름"

                            autocomplete="off"

                            required

                        >


                        <button

                            type="submit"

                            class="ending-name-confirm"

                        >

                            이름 결정하기

                        </button>

                    </form>


                </div>

            </div>


            <!-- FINAL ENDING -->

            <div class="ending-final hidden">

                <div class="ending-final-content">

                    <span class="ending-eyebrow">

                        A NEW BEGINNING

                    </span>


                    <h1>

                        새로운 인류의 시작

                    </h1>


                    <div class="ending-final-character">

                        <div class="ending-final-dev">

                            DEV

                        </div>


                        <div class="ending-final-companion">

                            <span class="ending-companion-symbol">

                                ✦

                            </span>

                            <span class="ending-final-name">

                            </span>

                        </div>

                    </div>


                    <p class="ending-final-message">

                        "이제 우리는 혼자가 아니야."

                    </p>


                    <p class="ending-final-description">

                        새로운 생명과 새로운 기억.<br>

                        그리고 아직 시작되지 않은 수많은 이야기.

                    </p>


                    <div class="ending-final-actions">

                        <button

                            class="ending-credits-button"

                            data-no-advance

                        >

                            ENDING CREDITS

                        </button>

                    </div>

                </div>

            </div>


            <!-- CREDITS -->

            <div class="ending-credits hidden">

                <div class="ending-credits-content">


                    <span class="ending-eyebrow">

                        THANK YOU FOR PLAYING

                    </span>


                    <h1>

                        BEYOND THE STARS

                    </h1>


                    <p class="ending-subtitle">

                        별의 끝에서

                    </p>


                    <div class="ending-credit-divider"></div>


                    <div class="ending-credit-list">

                        <div>

                            <span>STORY</span>

                            <strong>

                                BEYOND THE STARS

                            </strong>

                        </div>


                        <div>

                            <span>MAIN CHARACTER</span>

                            <strong>

                                DEV

                            </strong>

                        </div>


                        <div>

                            <span>COMPANION</span>

                            <strong class="credit-companion">

                            </strong>

                        </div>


                        <div>

                            <span>PLAY TIME</span>

                            <strong class="credit-playtime">

                            </strong>

                        </div>


                        <div>

                            <span>ENCYCLOPEDIA</span>

                            <strong class="credit-encyclopedia">

                            </strong>

                        </div>

                    </div>


                    <div class="ending-thanks">

                        당신의 여정이 새로운 이야기가 되었습니다.

                    </div>


                    <button

                        class="ending-title-button"

                        data-no-advance

                    >

                        RETURN TO TITLE

                    </button>


                </div>

            </div>


        </div>

    `;


    bindButtons();

}


/* =========================================
   06. SHOW SCENE
========================================= */

function showScene() {

    if (window.BTS && window.BTS.screen) {

        window.BTS.screen.show(

            CONFIG.sceneName

        );

    } else {

        screen.classList.add("active");

    }

}


/* =========================================
   07. DIALOGUE SYSTEM
========================================= */

function showDialogue(index) {

    if (index >= STORY.length) {

        showNamingScreen();

        return;

    }


    const dialogue = STORY[index];


    const speaker = screen.querySelector(

        ".ending-speaker"

    );


    const text = screen.querySelector(

        ".ending-text"

    );


    speaker.textContent = dialogue.speaker;


    text.textContent = "";


    startTyping(

        dialogue.text,

        text

    );

}


/* =========================================
   08. TYPEWRITER
========================================= */

function startTyping(text, element) {

    clearInterval(typingTimer);


    let index = 0;

    isTyping = true;


    typingTimer = setInterval(() => {

        if (!screen || !screen.isConnected) {

            clearInterval(typingTimer);

            return;

        }


        element.textContent += text[index];

        index++;


        if (index >= text.length) {

            clearInterval(typingTimer);

            isTyping = false;

        }

    }, CONFIG.textSpeed);

}


/* =========================================
   09. SKIP TYPING
========================================= */

function skipTyping() {

    if (!isTyping) return;


    clearInterval(typingTimer);


    const dialogue = STORY[currentDialogue];


    screen.querySelector(

        ".ending-text"

    ).textContent = dialogue.text;


    isTyping = false;

}


/* =========================================
   10. NEXT DIALOGUE
========================================= */

function nextDialogue() {

    if (!screen) return;

    if (isCompleted) return;


    if (isTyping) {

        skipTyping();

        return;

    }


    currentDialogue++;


    showDialogue(currentDialogue);

}


/* =========================================
   11. COMPANION NAMING SCREEN
========================================= */

function showNamingScreen() {

    clearInterval(typingTimer);


    isTyping = false;


    setDialogueActive(false);


    const dialogue = screen.querySelector(

        ".ending-dialogue"

    );


    const naming = screen.querySelector(

        ".ending-naming"

    );


    dialogue.classList.add("hidden");

    naming.classList.remove("hidden");


    const input = screen.querySelector(

        ".ending-name-input"

    );


    setTimeout(() => {

        input.focus();

    }, 300);


    emit("bts:companionnaming");

}


/* =========================================
   12. CREATE COMPANION
========================================= */

function createCompanion(event) {

    if (event) {

        event.preventDefault();

    }


    if (isCompleted) return;


    const input = screen.querySelector(

        ".ending-name-input"

    );


    const name = input.value.trim();


    if (!name) {

        notify(

            "친구의 이름을 입력해주세요.",

            "warning"

        );

        input.focus();

        return;

    }


    if (name.length > CONFIG.companionNameLimit) {

        notify(

            "이름은 12글자 이하로 입력해주세요.",

            "warning"

        );

        return;

    }


    companionName = name;


    /* SAVE COMPANION NAME */

    try {

        localStorage.setItem(

            CONFIG.companionSaveKey,

            companionName

        );

    } catch (error) {

        console.warn(

            "COMPANION SAVE ERROR",

            error

        );

    }


    /* UPDATE GAME STATE */

    if (window.GameState) {

        GameState.completeChapter("revelation");

        const result = GameState.createAICompanion();


        if (!result) {

            notify(

                "동료 생성에 실패했습니다. 스토리 진행 상태를 확인해주세요.",

                "error"

            );

            return;

        }


        GameState.save();

    }


    emit("bts:companioncreated", {

        name: companionName

    });


    showFinalEnding();

}


/* =========================================
   13. FINAL ENDING
========================================= */

function showFinalEnding() {

    const naming = screen.querySelector(

        ".ending-naming"

    );


    const final = screen.querySelector(

        ".ending-final"

    );


    naming.classList.add("hidden");

    final.classList.remove("hidden");


    screen.querySelector(

        ".ending-final-name"

    ).textContent = companionName;


    screen.querySelector(

        ".ending-final-message"

    ).textContent =

        `"이제 우리는 혼자가 아니야, ${companionName}."`;


    setDialogueActive(false);


    isCompleted = true;


    emit("bts:endingcomplete", {

        companionName,

        playTime: getPlayTime()

    });

}


/* =========================================
   14. PLAY STATISTICS
========================================= */

function getPlayTime() {

    if (

        window.BTS &&

        window.BTS.game

    ) {

        return window.BTS.game.elapsed();

    }


    return 0;

}


function getEncyclopediaStats() {

    if (

        window.GameState &&

        GameState.getEncyclopediaProgress

    ) {

        return GameState.getEncyclopediaProgress();

    }


    return {

        discovered: 0,

        total: 0,

        percentage: 0

    };

}


/* =========================================
   15. ENDING CREDITS
========================================= */

function showCredits() {

    if (!isCompleted) return;


    const final = screen.querySelector(

        ".ending-final"

    );


    const credits = screen.querySelector(

        ".ending-credits"

    );


    final.classList.add("hidden");

    credits.classList.remove("hidden");


    const playTime = getPlayTime();

    const encyclopedia = getEncyclopediaStats();


    screen.querySelector(

        ".credit-companion"

    ).textContent = companionName;


    screen.querySelector(

        ".credit-playtime"

    ).textContent = formatTime(playTime);


    screen.querySelector(

        ".credit-encyclopedia"

    ).textContent =

        `${encyclopedia.discovered} / ${encyclopedia.total} ` +

        `(${encyclopedia.percentage}%)`;


    emit("bts:creditsstart");

}


/* =========================================
   16. RETURN TO TITLE
========================================= */

function returnToTitle() {

    if (!isCompleted) return;


    exit();


    if (window.BTS) {

        window.BTS.screen.show("title");

    }


    emit("bts:returntitle");

}


/* =========================================
   17. BUTTON EVENTS
========================================= */

function bindButtons() {


    /* NEXT */

    screen.querySelector(

        ".ending-next"

    ).addEventListener(

        "click",

        nextDialogue

    );


    /* COMPANION NAME */

    screen.querySelector(

        ".ending-name-form"

    ).addEventListener(

        "submit",

        createCompanion

    );


    /* CREDITS */

    screen.querySelector(

        ".ending-credits-button"

    ).addEventListener(

        "click",

        showCredits

    );


    /* TITLE */

    screen.querySelector(

        ".ending-title-button"

    ).addEventListener(

        "click",

        returnToTitle

    );

}


/* =========================================
   18. INPUT EVENTS
========================================= */

function bindInputEvents() {

    if (!window.BTS) return;


    if (advanceUnsubscribe) {

        advanceUnsubscribe();

    }


    advanceUnsubscribe = BTS.events.on(

        "bts:advance",

        () => {

            nextDialogue();

        }

    );

}


/* =========================================
   19. INITIALIZATION
========================================= */

function init() {

    if (screen) return;


    createScene();

    bindInputEvents();


    console.log(

        "BEYOND THE STARS : ENDING SCENE INITIALIZED"

    );

}


/* =========================================
   20. START SCENE
========================================= */

function start() {

    if (!screen) {

        init();

    }


    /* CHECK STORY PROGRESSION */

    if (window.GameState) {

        const state = GameState.getState();


        if (

            !state.story.flags.devIdentityRevealed

        ) {

            console.warn(

                "REVELATION IS REQUIRED BEFORE ENDING."

            );

            notify(

                "아직 스토리가 완료되지 않았습니다.",

                "warning"

            );

            return false;

        }

    }


    currentDialogue = 0;

    isCompleted = false;

    companionName = "";


    clearInterval(typingTimer);


    /* RESET UI */

    screen.querySelector(

        ".ending-dialogue"

    ).classList.remove("hidden");


    screen.querySelector(

        ".ending-naming"

    ).classList.add("hidden");


    screen.querySelector(

        ".ending-final"

    ).classList.add("hidden");


    screen.querySelector(

        ".ending-credits"

    ).classList.add("hidden");


    /* ACTIVATE SCENE */

    showScene();


    setDialogueActive(true);


    /* UPDATE CHAPTER */

    if (window.GameState) {

        GameState.setChapter("new_humanity");

    }


    /* START STORY */

    showDialogue(currentDialogue);


    emit("bts:endingstart");


    return true;

}


/* =========================================
   21. EXIT SCENE
========================================= */

function exit() {

    clearInterval(typingTimer);


    isTyping = false;


    setDialogueActive(false);


    if (screen) {

        screen.classList.remove("active");

        screen.classList.remove("is-active");

    }

}


/* =========================================
   22. PUBLIC API
========================================= */

window.EndingScene = {

    init,

    start,

    exit,

    advance: nextDialogue,

    skipTyping,

    showCredits,


    getProgress() {

        return {

            current: currentDialogue + 1,

            total: STORY.length,

            completed: isCompleted,

            companionName

        };

    },


    getCompanionName() {

        return companionName;

    }

};


/* =========================================
   23. INITIALIZATION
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
   END OF ENDING SCENE
========================================= */

})();
