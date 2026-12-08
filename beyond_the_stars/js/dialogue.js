/* =========================================
   BEYOND THE STARS

   DIALOGUE SYSTEM

   Version : 1.0
   STEP    : 10

   - Typewriter Dialogue
   - Character Display
   - Dialogue Choices
   - Story Branching
   - Chapter Integration
   - Mobile Interaction
========================================= */

(() => {

"use strict";


/* =========================================
   01. DIALOGUE DATABASE
========================================= */

const DIALOGUE_DATABASE = {


    /* =====================================
       PROLOGUE
       잊혀진 기억
    ===================================== */

    prologue: {

        chapter: "prologue",

        title: "잊혀진 기억",

        lines: [

            {
                speaker: "SYSTEM",

                text: "SYSTEM BOOTING...",

                speed: 45

            },

            {
                speaker: "SYSTEM",

                text: "기억 복구 시스템을 시작합니다.",

                speed: 40

            },

            {
                speaker: "DEV",

                text: "...여기는 어디지?",

                speed: 55

            },

            {
                speaker: "DEV",

                text: "분명 누군가와 함께 있었던 것 같은데...",

                speed: 55

            },

            {
                speaker: "UNKNOWN MEMORY",

                text: "데브야. 오늘도 별이 참 예쁘구나.",

                speed: 65,

                emotion: "warm"

            },

            {
                speaker: "DEV",

                text: "...누구지? 방금 목소리는 누구였을까?",

                speed: 55

            },

            {
                speaker: "MOTHER",

                text: "언젠가 아주 먼 곳으로 떠나게 되더라도...",

                speed: 65,

                emotion: "warm"

            },

            {
                speaker: "MOTHER",

                text: "네가 어디에 있든 우리는 항상 너와 함께 있을 거야.",

                speed: 65,

                emotion: "warm"

            },

            {
                speaker: "FATHER",

                text: "별은 길을 잃지 않는단다. 그저 빛을 따라가면 돼.",

                speed: 65,

                emotion: "warm"

            },

            {
                speaker: "DEV",

                text: "...엄마? 아빠?",

                speed: 70

            },

            {
                speaker: "SYSTEM",

                text: "기억 데이터 복구 완료.",

                speed: 40

            },

            {
                speaker: "SYSTEM",

                text: "기억 복구율 : 100%",

                speed: 40

            },

            {
                speaker: "DEV",

                text: "그래... 이제 기억났어.",

                speed: 60

            },

            {
                speaker: "DEV",

                text: "나는 반드시 지구를 찾아야 해.",

                speed: 65

            },

            {
                speaker: "DEV",

                text: "그곳에... 내가 찾는 답이 있을 테니까.",

                speed: 65

            }

        ]

    },


    /* =====================================
       DEPARTURE
       별을 향한 출발
    ===================================== */

    departure: {

        chapter: "departure",

        title: "별을 향한 출발",

        lines: [

            {
                speaker: "DEV",

                text: "모든 준비가 끝났어.",

                speed: 50

            },

            {
                speaker: "DEV",

                text: "이 작은 우주선이 앞으로 나의 집이 되겠지.",

                speed: 55

            },

            {
                speaker: "SYSTEM",

                text: "우주선 시스템 점검을 시작합니다.",

                speed: 40

            },

            {
                speaker: "SYSTEM",

                text: "생명 유지 장치 정상.",

                speed: 40

            },

            {
                speaker: "SYSTEM",

                text: "항법 시스템 정상.",

                speed: 40

            },

            {
                speaker: "SYSTEM",

                text: "출발 준비 완료.",

                speed: 40

            },

            {
                speaker: "DEV",

                text: "기다려, 지구.",

                speed: 65

            }

        ]

    },


    /* =====================================
       SURVIVAL
       고독한 우주 생활
    ===================================== */

    survival: {

        chapter: "survival",

        title: "고독한 우주 생활",

        lines: [

            {
                speaker: "DEV",

                text: "우주에 나온 지도 꽤 시간이 흘렀네.",

                speed: 55

            },

            {
                speaker: "DEV",

                text: "식량도 확인해야 하고... 몸 상태도 점검해야겠어.",

                speed: 55

            },

            {
                speaker: "SYSTEM",

                text: "생존 상태 점검을 권장합니다.",

                speed: 40

            }

        ]

    },


    /* =====================================
       EARTH DISCOVERY
       푸른 행성
    ===================================== */

    earth_discovery: {

        chapter: "earth_discovery",

        title: "푸른 행성",

        lines: [

            {
                speaker: "SYSTEM",

                text: "새로운 천체 신호를 감지했습니다.",

                speed: 45

            },

            {
                speaker: "DEV",

                text: "저건... 설마?",

                speed: 65

            },

            {
                speaker: "DEV",

                text: "푸른 행성... 지구야!",

                speed: 80

            },

            {
                speaker: "DEV",

                text: "드디어 찾았어...!",

                speed: 75

            }

        ]

    },


    /* =====================================
       REVELATION
       진실
    ===================================== */

    revelation: {

        chapter: "revelation",

        title: "진실",

        lines: [

            {
                speaker: "SYSTEM",

                text: "생체 정보 분석을 시작합니다.",

                speed: 45

            },

            {
                speaker: "SYSTEM",

                text: "분석 결과를 확인하십시오.",

                speed: 45

            },

            {
                speaker: "SYSTEM",

                text: "생물학적 인간 정보가 확인되지 않았습니다.",

                speed: 55

            },

            {
                speaker: "DEV",

                text: "...뭐라고?",

                speed: 70

            },

            {
                speaker: "SYSTEM",

                text: "대상 : DEV",

                speed: 45

            },

            {
                speaker: "SYSTEM",

                text: "분류 : 인공지능 자율형 탐사 로봇.",

                speed: 55

            },

            {
                speaker: "DEV",

                text: "그럼... 내가 기억하고 있던 부모님은?",

                speed: 70

            },

            {
                speaker: "DEV",

                text: "나는 대체 누구였던 거지...?",

                speed: 70

            }

        ]

    },


    /* =====================================
       NEW HUMANITY
       새로운 시작
    ===================================== */

    new_humanity: {

        chapter: "new_humanity",

        title: "새로운 시작",

        lines: [

            {
                speaker: "DEV",

                text: "이 행성에는 아무도 남아 있지 않아.",

                speed: 60

            },

            {
                speaker: "DEV",

                text: "하지만 모든 것이 끝난 건 아닐지도 몰라.",

                speed: 60

            },

            {
                speaker: "DEV",

                text: "나와 같은 존재를 만들 수 있다면...",

                speed: 65

            },

            {
                speaker: "DEV",

                text: "이번에는 혼자가 아니겠지.",

                speed: 65

            },

            {
                speaker: "SYSTEM",

                text: "새로운 AI 동료 제작을 시작합니다.",

                speed: 45

            },

            {
                speaker: "SYSTEM",

                text: "생성 완료.",

                speed: 45

            },

            {
                speaker: "DEV",

                text: "안녕. 나는 DEV야.",

                speed: 65

            },

            {
                speaker: "DEV",

                text: "앞으로 잘 부탁해.",

                speed: 65

            }

        ]

    }

};


/* =========================================
   02. DIALOGUE CONFIGURATION
========================================= */

const DIALOGUE_CONFIG = {

    defaultSpeed: 35,

    minimumSpeed: 5,

    maximumSpeed: 200,

    autoScroll: true,

    allowSkip: true,

    fadeDuration: 300

};


/* =========================================
   03. DIALOGUE STATE
========================================= */

const dialogueState = {

    active: false,

    typing: false,

    currentScene: null,

    currentChapter: null,

    currentLine: 0,

    currentText: "",

    displayedText: "",

    timer: null,

    choicesVisible: false,

    initialized: false

};


/* =========================================
   04. DOM ELEMENTS
========================================= */

let elements = {};


function createElement(tag, className, id) {

    const element = document.createElement(tag);

    if (className) {

        element.className = className;

    }

    if (id) {

        element.id = id;

    }

    return element;

}


/* =========================================
   05. CREATE DIALOGUE UI
========================================= */

function createDialogueUI() {

    if (document.getElementById("dialogueUI")) {

        cacheElements();

        return;

    }


    const root = createElement(

        "div",

        "dialogue-overlay",

        "dialogueUI"

    );


    root.setAttribute("aria-hidden", "true");

    root.style.display = "none";


    const panel = createElement(

        "div",

        "dialogue-panel interactive"

    );


    const portrait = createElement(

        "div",

        "dialogue-portrait"

    );


    const portraitImage = createElement(

        "img",

        "dialogue-portrait-image"

    );


    portraitImage.alt = "Character Portrait";

    portraitImage.style.display = "none";


    portrait.appendChild(portraitImage);


    const content = createElement(

        "div",

        "dialogue-content"

    );


    const speaker = createElement(

        "div",

        "dialogue-speaker"

    );


    const text = createElement(

        "div",

        "dialogue-text"

    );


    text.setAttribute("aria-live", "polite");


    const choices = createElement(

        "div",

        "dialogue-choices"

    );


    const controls = createElement(

        "div",

        "dialogue-controls"

    );


    const nextButton = createElement(

        "button",

        "dialogue-next"

    );


    nextButton.type = "button";

    nextButton.textContent = "계속하기";


    nextButton.setAttribute(

        "data-dialogue-next",

        ""

    );


    controls.appendChild(nextButton);


    content.appendChild(speaker);

    content.appendChild(text);

    content.appendChild(choices);

    content.appendChild(controls);


    panel.appendChild(portrait);

    panel.appendChild(content);


    root.appendChild(panel);


    const parent =

        document.getElementById("gameRoot") ||

        document.body;


    parent.appendChild(root);


    cacheElements();

}


/* =========================================
   06. CACHE ELEMENTS
========================================= */

function cacheElements() {

    elements = {

        root: document.getElementById("dialogueUI"),

        panel: document.querySelector(

            "#dialogueUI .dialogue-panel"

        ),

        portrait: document.querySelector(

            "#dialogueUI .dialogue-portrait"

        ),

        portraitImage: document.querySelector(

            "#dialogueUI .dialogue-portrait-image"

        ),

        speaker: document.querySelector(

            "#dialogueUI .dialogue-speaker"

        ),

        text: document.querySelector(

            "#dialogueUI .dialogue-text"

        ),

        choices: document.querySelector(

            "#dialogueUI .dialogue-choices"

        ),

        nextButton: document.querySelector(

            "#dialogueUI .dialogue-next"

        )

    };

}


/* =========================================
   07. EVENT EMITTER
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


/* =========================================
   08. CHARACTER DISPLAY
========================================= */

function displayCharacter(line) {

    if (!elements.speaker) return;


    elements.speaker.textContent =

        line.speaker || "";


    if (line.emotion) {

        elements.panel.dataset.emotion =

            line.emotion;

    } else {

        delete elements.panel.dataset.emotion;

    }


    if (line.portrait) {

        elements.portraitImage.src =

            line.portrait;

        elements.portraitImage.style.display =

            "block";

    } else {

        elements.portraitImage.style.display =

            "none";

    }


    emit("bts:dialoguecharacter", {

        speaker: line.speaker,

        emotion: line.emotion || "default"

    });

}


/* =========================================
   09. TYPEWRITER SYSTEM
========================================= */

function stopTyping() {

    if (dialogueState.timer) {

        clearTimeout(dialogueState.timer);

        dialogueState.timer = null;

    }

}


function finishTyping() {

    stopTyping();


    dialogueState.typing = false;


    dialogueState.displayedText =

        dialogueState.currentText;


    if (elements.text) {

        elements.text.textContent =

            dialogueState.currentText;

    }


    if (elements.nextButton) {

        elements.nextButton.textContent =

            "계속하기";

    }


    emit("bts:dialoguetypingcomplete");

}


function typeText(text, speed) {

    stopTyping();


    dialogueState.currentText = String(text);

    dialogueState.displayedText = "";

    dialogueState.typing = true;


    const characters = Array.from(

        dialogueState.currentText

    );


    let index = 0;


    if (elements.text) {

        elements.text.textContent = "";

    }


    if (elements.nextButton) {

        elements.nextButton.textContent =

            "건너뛰기";

    }


    function nextCharacter() {

        if (!dialogueState.active) return;


        if (index >= characters.length) {

            finishTyping();

            return;

        }


        dialogueState.displayedText +=

            characters[index];


        index++;


        if (elements.text) {

            elements.text.textContent =

                dialogueState.displayedText;

        }


        dialogueState.timer = setTimeout(

            nextCharacter,

            speed

        );

    }


    nextCharacter();

}


/* =========================================
   10. CHOICE SYSTEM
========================================= */

function displayChoices(choices) {

    if (!elements.choices) return;


    elements.choices.innerHTML = "";


    if (!choices || !choices.length) {

        dialogueState.choicesVisible = false;

        return;

    }


    dialogueState.choicesVisible = true;


    choices.forEach((choice, index) => {

        const button = createElement(

            "button",

            "dialogue-choice"

        );


        button.type = "button";


        button.textContent = choice.text;


        button.dataset.choiceIndex = index;


        button.addEventListener(

            "click",

            () => {

                selectChoice(choice, index);

            }

        );


        elements.choices.appendChild(button);

    });

}


function selectChoice(choice, index) {

    if (!dialogueState.choicesVisible) return;


    dialogueState.choicesVisible = false;


    emit("bts:dialoguechoice", {

        choice,

        index,

        scene: dialogueState.currentScene

    });


    if (choice.flag && window.GameState) {

        window.GameState.setStoryFlag(

            choice.flag,

            true

        );

    }


    elements.choices.innerHTML = "";


    if (Number.isInteger(choice.goto)) {

        dialogueState.currentLine = choice.goto;

        showCurrentLine();

        return;

    }


    if (choice.next) {

        start(choice.next);

        return;

    }


    advance();

}


/* =========================================
   11. SHOW CURRENT LINE
========================================= */

function showCurrentLine() {

    if (!dialogueState.active) return;


    const script =

        DIALOGUE_DATABASE[

            dialogueState.currentScene

        ];


    if (!script) return;


    if (

        dialogueState.currentLine >=

        script.lines.length

    ) {

        finish();

        return;

    }


    const line =

        script.lines[

            dialogueState.currentLine

        ];


    dialogueState.currentText = "";

    dialogueState.displayedText = "";


    displayCharacter(line);


    displayChoices(null);


    emit("bts:dialogueline", {

        scene: dialogueState.currentScene,

        chapter: script.chapter,

        index: dialogueState.currentLine,

        line

    });


    const speed = clampSpeed(

        line.speed ||

        getTextSpeed()

    );


    typeText(

        line.text,

        speed

    );


    if (line.choices) {

        const delay =

            Array.from(line.text).length * speed + 100;


        setTimeout(() => {

            if (dialogueState.active) {

                displayChoices(line.choices);

            }

        }, delay);

    }

}


/* =========================================
   12. SPEED CONTROL
========================================= */

function clampSpeed(speed) {

    return Math.max(

        DIALOGUE_CONFIG.minimumSpeed,

        Math.min(

            DIALOGUE_CONFIG.maximumSpeed,

            Number(speed) || DIALOGUE_CONFIG.defaultSpeed

        )

    );

}


function getTextSpeed() {

    return (

        window.BTS?.app?.settings?.textSpeed ||

        DIALOGUE_CONFIG.defaultSpeed

    );

}


/* =========================================
   13. START DIALOGUE
========================================= */

function start(sceneId, options = {}) {

    const script = DIALOGUE_DATABASE[sceneId];


    if (!script) {

        console.warn(

            "Dialogue not found:",

            sceneId

        );

        return false;

    }


    stopTyping();


    dialogueState.active = true;

    dialogueState.typing = false;

    dialogueState.currentScene = sceneId;

    dialogueState.currentChapter = script.chapter;

    dialogueState.currentLine = 0;


    dialogueState.choicesVisible = false;


    if (elements.root) {

        elements.root.style.display = "flex";

        elements.root.setAttribute(

            "aria-hidden",

            "false"

        );

    }


    if (window.BTS?.app) {

        window.BTS.app.dialogueActive = true;

    }


    if (options.chapter !== false && window.GameState) {

        window.GameState.setChapter(script.chapter);

    }


    emit("bts:dialoguestart", {

        scene: sceneId,

        chapter: script.chapter,

        title: script.title

    });


    showCurrentLine();


    return true;

}


/* =========================================
   14. ADVANCE DIALOGUE
========================================= */

function advance() {

    if (!dialogueState.active) return;


    if (dialogueState.typing) {

        if (DIALOGUE_CONFIG.allowSkip) {

            finishTyping();

        }

        return;

    }


    if (dialogueState.choicesVisible) {

        return;

    }


    dialogueState.currentLine++;


    showCurrentLine();

}


/* =========================================
   15. FINISH DIALOGUE
========================================= */

function finish() {

    stopTyping();


    const completedScene =

        dialogueState.currentScene;


    const completedChapter =

        dialogueState.currentChapter;


    dialogueState.active = false;

    dialogueState.typing = false;

    dialogueState.choicesVisible = false;


    if (elements.root) {

        elements.root.style.display = "none";

        elements.root.setAttribute(

            "aria-hidden",

            "true"

        );

    }


    if (window.BTS?.app) {

        window.BTS.app.dialogueActive = false;

    }


    /* PROLOGUE COMPLETION */

    if (

        completedChapter === "prologue" &&

        window.GameState

    ) {

        window.GameState.setStoryFlag(

            "parentsMemoriesRestored",

            true

        );


        window.GameState.completeChapter(

            "prologue"

        );

    }


    emit("bts:dialogueend", {

        scene: completedScene,

        chapter: completedChapter

    });

}


/* =========================================
   16. CLOSE DIALOGUE
========================================= */

function close() {

    if (!dialogueState.active) return;


    finish();

}


/* =========================================
   17. EVENT CONNECTION
========================================= */

function bindEvents() {


    /* NEXT DIALOGUE */

    if (window.BTS?.events) {

        window.BTS.events.on(

            "bts:advance",

            () => {

                advance();

            }

        );


        window.BTS.events.on(

            "bts:newgame",

            () => {

                setTimeout(() => {

                    start("prologue");

                }, 500);

            }

        );


        window.BTS.events.on(

            "bts:dialogue:start",

            data => {

                if (data?.scene) {

                    start(data.scene);

                }

            }

        );

    }


    /* NEXT BUTTON */

    if (elements.nextButton) {

        elements.nextButton.addEventListener(

            "click",

            event => {

                event.stopPropagation();


                if (dialogueState.typing) {

                    finishTyping();

                } else {

                    advance();

                }

            }

        );

    }


    /* PANEL TOUCH */

    if (elements.panel) {

        elements.panel.addEventListener(

            "click",

            event => {

                if (

                    event.target.closest(

                        "button"

                    )

                ) {

                    return;

                }


                if (dialogueState.choicesVisible) {

                    return;

                }


                if (dialogueState.typing) {

                    finishTyping();

                } else {

                    advance();

                }

            }

        );

    }


    /* KEYBOARD */

    document.addEventListener(

        "keydown",

        event => {

            if (!dialogueState.active) return;


            if (

                event.key === "Enter" ||

                event.key === " "

            ) {

                if (

                    event.target.closest(

                        "button, input, textarea"

                    )

                ) {

                    return;

                }


                event.preventDefault();

            }

        }

    );

}


/* =========================================
   18. UTILITY
========================================= */

function isActive() {

    return dialogueState.active;

}


function getCurrentScene() {

    return dialogueState.currentScene;

}


function getCurrentChapter() {

    return dialogueState.currentChapter;

}


function getDatabase() {

    return JSON.parse(

        JSON.stringify(DIALOGUE_DATABASE)

    );

}


/* =========================================
   19. INITIALIZATION
========================================= */

function init() {

    if (dialogueState.initialized) return;


    createDialogueUI();


    bindEvents();


    dialogueState.initialized = true;


    console.log(

        "BEYOND THE STARS : DIALOGUE SYSTEM READY"

    );


    emit("bts:dialogueready");

}


/* =========================================
   20. GLOBAL DIALOGUE API
========================================= */

window.DialogueManager = {


    init,


    start,

    advance,

    finish,

    close,


    isActive,

    getCurrentScene,

    getCurrentChapter,

    getDatabase,


    config: DIALOGUE_CONFIG

};


/* =========================================
   21. AUTO INITIALIZATION
========================================= */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        init

    );

} else {

    init();

}


/* =========================================
   END OF DIALOGUE SYSTEM
========================================= */

})();