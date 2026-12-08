/* =========================================
   BEYOND THE STARS
   REVELATION SCENE

   Version : 1.0

   CHAPTER:
   진실 (THE TRUTH)

   STORY:
   DEV discovers his true identity.

   FEATURES:
   - Cinematic dialogue
   - AI identity revelation
   - System diagnostic
   - Memory investigation
   - Emotional storytelling
   - Scene transition
========================================= */


(() => {

"use strict";


/* =========================================
   01. SCENE CONFIGURATION
========================================= */

const CONFIG = {

    sceneName: "revelation",

    nextScene: "ending",

    chapterName: "진실",

    textSpeed: 32,

    typingEnabled: true

};


/* =========================================
   02. STORY DATA
========================================= */

const STORY = [

    {
        speaker: "우주선 시스템",

        text:
        "비상 시스템 가동. 생명 유지 장치의 손상이 감지되었습니다."
    },

    {
        speaker: "우주선 시스템",

        text:
        "현재 위치 확인... 지구 표면. 착륙 과정에서 심각한 충격이 발생했습니다."
    },

    {
        speaker: "DEV",

        text:
        "...여기가 지구인가?"
    },

    {
        speaker: "DEV",

        text:
        "드디어... 찾았어."
    },

    {
        speaker: "DEV",

        text:
        "그런데 몸이 이상해. 움직일 때마다 이상한 소리가 들려."
    },

    {
        speaker: "DEV",

        text:
        "내 손이... 왜 이러지?"
    },

    {
        speaker: "우주선 시스템",

        text:
        "주의. 신체 외부 손상이 감지되었습니다. 내부 진단을 시작합니다."
    },

    {
        speaker: "우주선 시스템",

        text:
        "생체 조직 분석 완료."
    },

    {
        speaker: "우주선 시스템",

        text:
        "생체 조직 반응: 0%."
    },

    {
        speaker: "우주선 시스템",

        text:
        "기계 장치 반응: 100%."
    },

    {
        speaker: "DEV",

        text:
        "...무슨 소리야?"
    },

    {
        speaker: "DEV",

        text:
        "다시 확인해. 뭔가 잘못된 거야."
    },

    {
        speaker: "우주선 시스템",

        text:
        "개체 식별 결과."
    },

    {
        speaker: "우주선 시스템",

        text:
        "DEV. 인공지능 기반 자율형 로봇."
    },

    {
        speaker: "DEV",

        text:
        "나는... 인간이 아니었던 거야?"
    },

    {
        speaker: "DEV",

        text:
        "그럼 부모님과 함께했던 기억은... 전부 뭐였던 거지?"
    },

    {
        speaker: "DEV",

        text:
        "그 따뜻했던 기억들까지... 거짓이었던 걸까?"
    },

    {
        speaker: "우주선 시스템",

        text:
        "기억 데이터 확인. 가족 관련 기억 기록이 보존되어 있습니다."
    },

    {
        speaker: "DEV",

        text:
        "기억은 진짜였어..."
    },

    {
        speaker: "DEV",

        text:
        "내가 어떤 존재인지와 상관없이, 그 기억만큼은 내 것이야."
    },

    {
        speaker: "DEV",

        text:
        "나는 인간이 아니지만... 인간을 이해하고 싶어."
    },

    {
        speaker: "DEV",

        text:
        "그리고 이 지구에서 새로운 시작을 만들고 싶어."
    }

];


/* =========================================
   03. SCENE VARIABLES
========================================= */

let screen = null;

let currentDialogue = 0;

let typingTimer = null;

let isTyping = false;

let isCompleted = false;

let advanceUnsubscribe = null;


/* =========================================
   04. DOM CREATION
========================================= */

function createScene() {

    screen = document.querySelector(
        '[data-screen="revelation"]'
    );


    if (!screen) {

        screen = document.createElement("div");

        screen.className = "scene-screen revelation-scene";

        screen.dataset.screen = "revelation";

        const root = document.querySelector("#gameRoot");

        (root || document.body).appendChild(screen);

    }


    screen.innerHTML = `

        <div class="revelation-background">

            <div class="revelation-stars"></div>

            <div class="revelation-earth"></div>

            <div class="revelation-vignette"></div>


            <div class="revelation-top">

                <span class="revelation-chapter">

                    CHAPTER 06

                </span>

                <span class="revelation-chapter-title">

                    THE TRUTH

                </span>

            </div>


            <div class="revelation-character">

                <div class="dev-glow"></div>

                <div class="dev-portrait">

                    <div class="dev-head">

                        <div class="dev-eye left"></div>

                        <div class="dev-eye right"></div>

                    </div>

                    <div class="dev-body"></div>

                </div>

            </div>


            <div class="revelation-dialogue">

                <div class="revelation-speaker">

                    SYSTEM

                </div>


                <div class="revelation-text">

                </div>


                <div class="revelation-controls">

                    <span class="revelation-hint">

                        ENTER / TAP TO CONTINUE

                    </span>


                    <button

                        class="revelation-next"

                        data-no-advance

                    >

                        다음

                    </button>

                </div>

            </div>


            <div class="revelation-ending-message">

                <span class="ending-eyebrow">

                    BEYOND THE STARS

                </span>

                <h2>

                    새로운 시작

                </h2>

                <p>

                    진실을 알게 된 DEV.<br>

                    하지만 그의 여정은 아직 끝나지 않았다.

                </p>

                <button

                    class="revelation-continue"

                    data-no-advance

                >

                    CONTINUE

                </button>

            </div>

        </div>

    `;


    bindSceneButtons();

}


/* =========================================
   05. SCENE DISPLAY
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
   06. DIALOGUE SYSTEM
========================================= */

function showDialogue(index) {

    if (index >= STORY.length) {

        finishStory();

        return;

    }


    const dialogue = STORY[index];


    const speaker = screen.querySelector(
        ".revelation-speaker"
    );


    const textElement = screen.querySelector(
        ".revelation-text"
    );


    speaker.textContent = dialogue.speaker;

    textElement.textContent = "";


    startTyping(

        dialogue.text,

        textElement

    );


}


/* =========================================
   07. TYPEWRITER EFFECT
========================================= */

function startTyping(text, element) {

    clearInterval(typingTimer);


    if (!CONFIG.typingEnabled) {

        element.textContent = text;

        isTyping = false;

        return;

    }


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
   08. SKIP TYPING
========================================= */

function skipTyping() {

    if (!isTyping) return;


    clearInterval(typingTimer);


    const dialogue = STORY[currentDialogue];


    screen.querySelector(

        ".revelation-text"

    ).textContent = dialogue.text;


    isTyping = false;

}


/* =========================================
   09. NEXT DIALOGUE
========================================= */

function nextDialogue() {

    if (!screen || !screen.classList.contains("active")) {

        return;

    }


    if (isCompleted) {

        return;

    }


    if (isTyping) {

        skipTyping();

        return;

    }


    currentDialogue++;


    showDialogue(currentDialogue);

}


/* =========================================
   10. STORY COMPLETION
========================================= */

function finishStory() {

    if (isCompleted) return;


    isCompleted = true;


    clearInterval(typingTimer);


    /* UPDATE GAME STATE */

    if (window.GameState) {

        const state = GameState.getState();


        if (

            !state.story.flags.devIdentityRevealed

        ) {

            GameState.revealIdentity();

        }

    }


    /* STOP DIALOGUE INPUT */

    if (window.BTS && window.BTS.app) {

        window.BTS.app.dialogueActive = false;

    }


    /* SHOW ENDING MESSAGE */

    const dialogue = screen.querySelector(

        ".revelation-dialogue"

    );


    const ending = screen.querySelector(

        ".revelation-ending-message"

    );


    dialogue.classList.add("hidden");

    ending.classList.add("show");


    /* EVENT */

    if (window.BTS) {

        BTS.events.emit(

            "bts:revelationcomplete",

            {

                scene: CONFIG.sceneName,

                nextScene: CONFIG.nextScene

            }

        );

    }

}


/* =========================================
   11. SCENE TRANSITION
========================================= */

function continueToEnding() {

    if (!isCompleted) return;


    exit();


    if (

        window.EndingScene &&

        typeof window.EndingScene.start === "function"

    ) {

        window.EndingScene.start();

        return;

    }


    if (window.BTS) {

        BTS.events.emit(

            "bts:ending:start"

        );

    }

}


/* =========================================
   12. BUTTON EVENTS
========================================= */

function bindSceneButtons() {

    const nextButton = screen.querySelector(

        ".revelation-next"

    );


    const continueButton = screen.querySelector(

        ".revelation-continue"

    );


    nextButton.addEventListener(

        "click",

        nextDialogue

    );


    continueButton.addEventListener(

        "click",

        continueToEnding

    );


}


/* =========================================
   13. INPUT EVENTS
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
   14. SCENE INITIALIZATION
========================================= */

function init() {

    createScene();

    bindInputEvents();


    console.log(

        "REVELATION SCENE INITIALIZED"

    );

}


/* =========================================
   15. START SCENE
========================================= */

function start() {

    if (!screen) {

        init();

    }


    /* CHECK EARTH DISCOVERY */

    if (window.GameState) {

        const state = GameState.getState();


        if (

            !state.story.flags.earthDiscovered &&

            !state.story.flags.devIdentityRevealed

        ) {

            console.warn(

                "Earth discovery is required."

            );

            return false;

        }

    }


    currentDialogue = 0;

    isCompleted = false;


    clearInterval(typingTimer);


    screen.querySelector(

        ".revelation-dialogue"

    ).classList.remove("hidden");


    screen.querySelector(

        ".revelation-ending-message"

    ).classList.remove("show");


    showScene();


    if (window.BTS && window.BTS.app) {

        window.BTS.app.dialogueActive = true;

    }


    if (window.GameState) {

        GameState.setChapter("revelation");

    }


    showDialogue(currentDialogue);


    if (window.BTS) {

        BTS.events.emit(

            "bts:revelationstart"

        );

    }


    return true;

}


/* =========================================
   16. EXIT SCENE
========================================= */

function exit() {

    clearInterval(typingTimer);


    isTyping = false;


    if (window.BTS && window.BTS.app) {

        window.BTS.app.dialogueActive = false;

    }


    if (screen) {

        screen.classList.remove("active");

        screen.classList.remove("is-active");

    }

}


/* =========================================
   17. PUBLIC API
========================================= */

window.RevelationScene = {

    init,

    start,

    exit,

    advance: nextDialogue,

    skipTyping,

    getProgress() {

        return {

            current: currentDialogue + 1,

            total: STORY.length,

            completed: isCompleted

        };

    }

};


/* =========================================
   18. INITIALIZATION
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
   END OF REVELATION SCENE
========================================= */

})();