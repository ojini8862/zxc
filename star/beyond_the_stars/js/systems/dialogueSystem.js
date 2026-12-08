/* =========================================
   BEYOND THE STARS
   DIALOGUE SYSTEM

   Version : 1.0
   STEP    : SYSTEM

   Responsibilities:
   - Dialogue Manager
   - Character Dialogue
   - Typewriter Effect
   - Dialogue Choices
   - Character Portrait
   - Dialogue Animation
   - Story Integration
   - Event Integration
   - Keyboard / Touch Control
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */


const CONFIG = {

    typewriterSpeed: 30,

    animationDuration: 300,

    defaultClosable: true,

    defaultSkippable: true,

    showProgress: true,

    debugMode: false

};


/* =========================================
   02. DIALOGUE STATE
========================================= */


const STATE = {

    initialized: false,

    isOpen: false,

    isTyping: false,

    currentDialogue: null,

    currentDialogueId: null,

    currentIndex: 0,

    currentText: "",

    typingIndex: 0,

    typingTimer: null,

    overlay: null,

    panel: null,

    speaker: null,

    portrait: null,

    text: null,

    progress: null,

    nextButton: null,

    choices: null,

    options: {},

    eventBus: null

};


/* =========================================
   03. DIALOGUE DATABASE
========================================= */


const DIALOGUE_DATABASE = new Map();


/*
    Dialogue Structure:

    {

        id: "dialogue_id",

        title: "CHAPTER TITLE",

        lines: [

            {

                speaker: "DEV",

                text: "Hello.",

                portrait: null,

                emotion: "neutral"

            }

        ]

    }

*/


/* =========================================
   04. UTILITY FUNCTIONS
========================================= */


function log(...args) {

    if (!CONFIG.debugMode) return;

    console.log(

        "[BTS DIALOGUE]",

        ...args

    );

}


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


function clearTypingTimer() {

    if (STATE.typingTimer) {

        clearInterval(STATE.typingTimer);

        STATE.typingTimer = null;

    }

}


function getCurrentLine() {

    if (!STATE.currentDialogue) {

        return null;

    }


    return STATE.currentDialogue.lines[

        STATE.currentIndex

    ] || null;

}


/* =========================================
   05. STYLE SYSTEM
========================================= */


function createStyles() {

    if (

        document.getElementById(
            "btsDialogueStyles"
        )

    ) {

        return;

    }


    const style = document.createElement("style");

    style.id = "btsDialogueStyles";


    style.textContent = `


        /* DIALOGUE OVERLAY */

        .bts-dialogue-overlay {

            position: fixed;

            inset: 0;

            display: flex;

            align-items: flex-end;

            justify-content: center;

            padding: 35px;

            background:

                linear-gradient(

                    to bottom,

                    rgba(0,0,0,.05),

                    rgba(0,0,0,.45)

                );

            z-index: 12000;

            opacity: 0;

            visibility: hidden;

            pointer-events: none;

            transition:

                opacity .3s ease,

                visibility .3s ease;

        }


        .bts-dialogue-overlay.visible {

            opacity: 1;

            visibility: visible;

            pointer-events: auto;

        }


        /* DIALOGUE PANEL */

        .bts-dialogue-panel {

            position: relative;

            width: min(1000px, 100%);

            min-height: 190px;

            padding: 30px 35px;

            display: flex;

            gap: 25px;

            background:

                linear-gradient(

                    145deg,

                    rgba(10, 25, 45, .97),

                    rgba(3, 12, 27, .98)

                );

            border: 1px solid rgba(120, 210, 255, .35);

            border-radius: 14px;

            box-shadow:

                0 15px 60px rgba(0,0,0,.55),

                0 0 35px rgba(40,160,255,.12);

            transform: translateY(35px);

            transition:

                transform .3s ease;

        }


        .bts-dialogue-overlay.visible
        .bts-dialogue-panel {

            transform: translateY(0);

        }


        /* CHARACTER PORTRAIT */

        .bts-dialogue-portrait {

            flex-shrink: 0;

            width: 115px;

            height: 135px;

            display: flex;

            align-items: center;

            justify-content: center;

            overflow: hidden;

            background:

                linear-gradient(

                    145deg,

                    rgba(100,190,255,.18),

                    rgba(10,30,55,.8)

                );

            border: 1px solid rgba(120,210,255,.3);

            border-radius: 9px;

            color: #8eeaff;

            font-size: 35px;

            font-weight: bold;

        }


        .bts-dialogue-portrait img {

            width: 100%;

            height: 100%;

            object-fit: cover;

        }


        /* CONTENT */

        .bts-dialogue-content {

            flex: 1;

            min-width: 0;

            display: flex;

            flex-direction: column;

        }


        /* HEADER */

        .bts-dialogue-header {

            display: flex;

            align-items: center;

            justify-content: space-between;

            margin-bottom: 15px;

        }


        .bts-dialogue-speaker {

            color: #8eeaff;

            font-size: 14px;

            font-weight: bold;

            letter-spacing: 2px;

        }


        .bts-dialogue-progress {

            color: #63849e;

            font-size: 11px;

            letter-spacing: 1px;

        }


        /* TEXT */

        .bts-dialogue-text {

            min-height: 65px;

            color: #e3f2ff;

            font-size: 16px;

            line-height: 1.9;

            white-space: pre-wrap;

            word-break: keep-all;

        }


        /* FOOTER */

        .bts-dialogue-footer {

            display: flex;

            justify-content: flex-end;

            align-items: center;

            gap: 10px;

            margin-top: 18px;

        }


        /* NEXT BUTTON */

        .bts-dialogue-next {

            padding: 9px 20px;

            border: 1px solid rgba(100,210,255,.4);

            border-radius: 6px;

            background: rgba(70,160,220,.15);

            color: #a9eaff;

            font-size: 12px;

            cursor: pointer;

            transition: .2s;

        }


        .bts-dialogue-next:hover {

            background: rgba(70,180,255,.3);

        }


        /* CHOICES */

        .bts-dialogue-choices {

            display: flex;

            flex-direction: column;

            gap: 9px;

            margin-top: 15px;

        }


        .bts-dialogue-choice {

            width: 100%;

            padding: 12px 16px;

            text-align: left;

            background: rgba(100,180,255,.07);

            border: 1px solid rgba(120,200,255,.2);

            border-radius: 6px;

            color: #c9eaff;

            font-size: 13px;

            cursor: pointer;

            transition: .2s;

        }


        .bts-dialogue-choice:hover {

            background: rgba(70,170,255,.2);

            border-color: rgba(120,220,255,.6);

        }


        /* CLOSE BUTTON */

        .bts-dialogue-close {

            position: absolute;

            top: 12px;

            right: 15px;

            width: 28px;

            height: 28px;

            border: none;

            background: transparent;

            color: #7894aa;

            font-size: 20px;

            cursor: pointer;

        }


        /* MOBILE */

        @media (max-width: 600px) {

            .bts-dialogue-overlay {

                padding: 12px;

            }


            .bts-dialogue-panel {

                gap: 13px;

                padding: 24px 16px;

                min-height: 160px;

            }


            .bts-dialogue-portrait {

                width: 65px;

                height: 85px;

                font-size: 23px;

            }


            .bts-dialogue-text {

                font-size: 13px;

                line-height: 1.8;

                min-height: 60px;

            }


            .bts-dialogue-speaker {

                font-size: 12px;

            }


            .bts-dialogue-choice {

                font-size: 12px;

            }

        }


        /* REDUCED MOTION */

        @media (prefers-reduced-motion: reduce) {

            .bts-dialogue-overlay,

            .bts-dialogue-panel {

                transition: none;

            }

        }

    `;


    document.head.appendChild(style);

}


/* =========================================
   06. UI CREATION
========================================= */


function createUI() {

    if (STATE.overlay) return;


    const overlay = document.createElement("div");

    overlay.id = "btsDialogueOverlay";

    overlay.className = "bts-dialogue-overlay";


    const panel = document.createElement("section");

    panel.className = "bts-dialogue-panel";

    panel.setAttribute("role", "dialog");

    panel.setAttribute("aria-modal", "true");

    panel.setAttribute("aria-label", "대화");


    /* CLOSE BUTTON */

    const closeButton = document.createElement("button");

    closeButton.className = "bts-dialogue-close";

    closeButton.textContent = "×";

    closeButton.setAttribute(

        "aria-label",

        "대화 닫기"

    );


    closeButton.addEventListener(

        "click",

        () => {

            if (STATE.options.closable) {

                DialogueManager.stop("manual");

            }

        }

    );


    /* PORTRAIT */

    const portrait = document.createElement("div");

    portrait.className = "bts-dialogue-portrait";


    /* CONTENT */

    const content = document.createElement("div");

    content.className = "bts-dialogue-content";


    /* HEADER */

    const header = document.createElement("div");

    header.className = "bts-dialogue-header";


    const speaker = document.createElement("div");

    speaker.className = "bts-dialogue-speaker";


    const progress = document.createElement("div");

    progress.className = "bts-dialogue-progress";


    header.append(speaker, progress);


    /* TEXT */

    const text = document.createElement("div");

    text.className = "bts-dialogue-text";

    text.setAttribute("aria-live", "polite");


    /* CHOICES */

    const choices = document.createElement("div");

    choices.className = "bts-dialogue-choices";


    /* FOOTER */

    const footer = document.createElement("div");

    footer.className = "bts-dialogue-footer";


    const nextButton = document.createElement("button");

    nextButton.className = "bts-dialogue-next";

    nextButton.textContent = "다음 ▶";

    nextButton.hidden = true;


    nextButton.addEventListener(

        "click",

        () => DialogueManager.next()

    );


    footer.appendChild(nextButton);


    content.append(

        header,

        text,

        choices,

        footer

    );


    panel.append(

        closeButton,

        portrait,

        content

    );


    overlay.appendChild(panel);


    document.body.appendChild(overlay);


    STATE.overlay = overlay;

    STATE.panel = panel;

    STATE.speaker = speaker;

    STATE.portrait = portrait;

    STATE.text = text;

    STATE.progress = progress;

    STATE.nextButton = nextButton;

    STATE.choices = choices;


    /* CLICK TO ADVANCE */

    panel.addEventListener(

        "click",

        event => {

            if (

                event.target.closest("button")

            ) {

                return;

            }


            DialogueManager.next();

        }

    );

}


/* =========================================
   07. CHARACTER SYSTEM
========================================= */


function updateCharacter(line) {

    STATE.speaker.textContent =

        line.speaker || "UNKNOWN";


    STATE.portrait.replaceChildren();


    if (line.portrait) {

        const image = document.createElement("img");

        image.src = line.portrait;

        image.alt = line.speaker || "캐릭터";


        image.onerror = () => {

            image.remove();

            STATE.portrait.textContent =

                (line.speaker || "?").charAt(0);

        };


        STATE.portrait.appendChild(image);

    } else {

        STATE.portrait.textContent =

            (line.speaker || "?").charAt(0);

    }


    STATE.portrait.dataset.emotion =

        line.emotion || "neutral";

}


/* =========================================
   08. DIALOGUE PROGRESS
========================================= */


function updateProgress() {

    if (!CONFIG.showProgress) {

        STATE.progress.hidden = true;

        return;

    }


    STATE.progress.hidden = false;


    const total =

        STATE.currentDialogue.lines.length;


    STATE.progress.textContent =

        `${STATE.currentIndex + 1} / ${total}`;

}


/* =========================================
   09. TYPEWRITER SYSTEM
========================================= */


function startTypewriter(text) {

    clearTypingTimer();


    STATE.currentText = String(text);

    STATE.typingIndex = 0;

    STATE.isTyping = true;


    STATE.text.textContent = "";


    const characters = Array.from(

        STATE.currentText

    );


    const speed = Math.max(

        1,

        STATE.options.typewriterSpeed

    );


    STATE.typingTimer = setInterval(

        () => {

            if (

                STATE.typingIndex >= characters.length

            ) {

                revealText();

                return;

            }


            STATE.text.textContent +=

                characters[STATE.typingIndex];


            STATE.typingIndex++;

        },

        speed

    );

}


/* =========================================
   10. REVEAL FULL TEXT
========================================= */


function revealText() {

    if (!STATE.isTyping) return;


    clearTypingTimer();


    STATE.text.textContent = STATE.currentText;

    STATE.isTyping = false;


    showLineControls();


    emit("bts:dialogue:textcomplete", {

        dialogueId: STATE.currentDialogueId,

        lineIndex: STATE.currentIndex

    });

}


/* =========================================
   11. LINE CONTROLS
========================================= */


function showLineControls() {

    const line = getCurrentLine();


    STATE.choices.replaceChildren();


    STATE.nextButton.hidden = true;


    if (

        line &&

        Array.isArray(line.choices) &&

        line.choices.length > 0

    ) {

        renderChoices(line.choices);

        return;

    }


    STATE.nextButton.hidden = false;

}


/* =========================================
   12. CHOICE SYSTEM
========================================= */


function renderChoices(choices) {

    STATE.choices.replaceChildren();


    choices.forEach((choice, index) => {

        const button = document.createElement("button");

        button.className = "bts-dialogue-choice";

        button.textContent = choice.text;


        button.addEventListener(

            "click",

            () => {

                DialogueManager.choose(index);

            }

        );


        STATE.choices.appendChild(button);

    });

}


/* =========================================
   13. LINE RENDERING
========================================= */


function renderLine() {

    const line = getCurrentLine();


    if (!line) {

        DialogueManager.finish();

        return;

    }


    STATE.nextButton.hidden = true;

    STATE.choices.replaceChildren();


    updateCharacter(line);

    updateProgress();


    startTypewriter(line.text);


    emit("bts:dialogue:line", {

        dialogueId: STATE.currentDialogueId,

        index: STATE.currentIndex,

        line

    });


    log("DIALOGUE LINE", line);

}


/* =========================================
   14. DIALOGUE MANAGER
========================================= */


const DialogueManager = {


    init() {

        if (STATE.initialized) {

            connectBTS();

            return;

        }


        STATE.initialized = true;


        createStyles();

        createUI();

        bindKeyboard();

        connectBTS();


        console.log(

            "BEYOND THE STARS : DIALOGUE SYSTEM READY"

        );


        emit("bts:dialogue:ready");

    },


    /* REGISTER DIALOGUE */

    register(id, dialogue) {

        if (!id || !dialogue) {

            return false;

        }


        if (

            !Array.isArray(dialogue.lines) ||

            dialogue.lines.length === 0

        ) {

            return false;

        }


        DIALOGUE_DATABASE.set(

            id,

            {

                ...dialogue,

                id,

                lines: dialogue.lines

            }

        );


        log("DIALOGUE REGISTERED", id);


        return true;

    },


    /* REMOVE DIALOGUE */

    unregister(id) {

        return DIALOGUE_DATABASE.delete(id);

    },


    /* PLAY DIALOGUE */

    play(id, options = {}) {

        const dialogue =

            DIALOGUE_DATABASE.get(id);


        if (!dialogue) {

            console.warn(

                "[BTS] Dialogue not found:",

                id

            );

            return false;

        }


        if (STATE.isOpen) {

            this.stop("replaced");

        }


        STATE.currentDialogue = dialogue;

        STATE.currentDialogueId = id;

        STATE.currentIndex = 0;


        STATE.options = {

            closable: options.closable ??

                CONFIG.defaultClosable,

            skippable: options.skippable ??

                CONFIG.defaultSkippable,

            typewriterSpeed: options.typewriterSpeed ??

                CONFIG.typewriterSpeed,

            startIndex: options.startIndex ?? 0

        };


        STATE.currentIndex = Math.max(

            0,

            Math.min(

                STATE.options.startIndex,

                dialogue.lines.length - 1

            )

        );


        STATE.isOpen = true;


        STATE.overlay.classList.add("visible");


        const closeButton =

            STATE.panel.querySelector(

                ".bts-dialogue-close"

            );


        closeButton.hidden =

            !STATE.options.closable;


        renderLine();


        emit("bts:dialogue:start", {

            dialogueId: id,

            dialogue

        });


        if (dialogue.onStartEvent) {

            emit(dialogue.onStartEvent, {

                dialogueId: id

            });

        }


        log("DIALOGUE STARTED", id);


        return true;

    },


    /* NEXT LINE */

    next() {

        if (!STATE.isOpen) return false;


        if (STATE.isTyping) {

            if (STATE.options.skippable) {

                revealText();

            }

            return true;

        }


        const line = getCurrentLine();


        if (

            line &&

            line.choices &&

            line.choices.length > 0

        ) {

            return false;

        }


        if (

            STATE.currentIndex >=

            STATE.currentDialogue.lines.length - 1

        ) {

            this.finish();

            return true;

        }


        STATE.currentIndex++;


        renderLine();


        return true;

    },


    /* CHOICE SELECTION */

    choose(index) {

        if (!STATE.isOpen) return false;


        if (STATE.isTyping) return false;


        const line = getCurrentLine();


        if (!line || !line.choices) {

            return false;

        }


        const choice = line.choices[index];


        if (!choice) return false;


        emit("bts:dialogue:choice", {

            dialogueId: STATE.currentDialogueId,

            choice

        });


        /* STORY FLAG */

        if (choice.flag && window.GameState) {

            window.GameState.setStoryFlag(

                choice.flag,

                choice.value ?? true

            );

        }


        /* CUSTOM EVENT */

        if (choice.event) {

            emit(choice.event, {

                choice,

                dialogueId: STATE.currentDialogueId

            });

        }


        /* JUMP TO LINE */

        if (Number.isInteger(choice.nextIndex)) {

            STATE.currentIndex = Math.max(

                0,

                Math.min(

                    choice.nextIndex,

                    STATE.currentDialogue.lines.length - 1

                )

            );


            renderLine();

            return true;

        }


        /* START ANOTHER DIALOGUE */

        if (choice.nextDialogue) {

            this.play(

                choice.nextDialogue

            );

            return true;

        }


        return this.nextAfterChoice();

    },


    nextAfterChoice() {

        if (

            STATE.currentIndex >=

            STATE.currentDialogue.lines.length - 1

        ) {

            this.finish();

            return true;

        }


        STATE.currentIndex++;

        renderLine();


        return true;

    },


    /* FINISH */

    finish() {

        if (!STATE.isOpen) return;


        const dialogue = STATE.currentDialogue;

        const dialogueId = STATE.currentDialogueId;


        clearTypingTimer();


        /* COMPLETE STORY FLAG */

        if (

            dialogue.completeFlag &&

            window.GameState

        ) {

            window.GameState.setStoryFlag(

                dialogue.completeFlag,

                true

            );

        }


        emit("bts:dialogue:complete", {

            dialogueId

        });


        if (dialogue.onCompleteEvent) {

            emit(dialogue.onCompleteEvent, {

                dialogueId

            });

        }


        this.stop("complete");


    },


    /* STOP */

    stop(reason = "manual") {

        if (!STATE.isOpen) return;


        clearTypingTimer();


        const dialogueId = STATE.currentDialogueId;


        STATE.isOpen = false;

        STATE.isTyping = false;


        STATE.overlay.classList.remove("visible");


        STATE.choices.replaceChildren();


        STATE.nextButton.hidden = true;


        emit("bts:dialogue:stop", {

            dialogueId,

            reason

        });


        STATE.currentDialogue = null;

        STATE.currentDialogueId = null;

        STATE.currentIndex = 0;


        log("DIALOGUE STOPPED", reason);

    },


    /* STATUS */

    isPlaying() {

        return STATE.isOpen;

    },


    getStatus() {

        return {

            initialized: STATE.initialized,

            isOpen: STATE.isOpen,

            isTyping: STATE.isTyping,

            dialogueId: STATE.currentDialogueId,

            currentIndex: STATE.currentIndex

        };

    },


    /* DATABASE */

    getRegistered() {

        return Array.from(

            DIALOGUE_DATABASE.keys()

        );

    }

};


/* =========================================
   15. KEYBOARD SYSTEM
========================================= */


function bindKeyboard() {

    document.addEventListener(

        "keydown",

        event => {

            if (!STATE.isOpen) return;


            if (

                event.target.matches(

                    "input, textarea, select"

                )

            ) {

                return;

            }


            if (

                event.key === "Enter" ||

                event.key === " "

            ) {

                event.preventDefault();

                DialogueManager.next();

            }


            if (

                event.key === "Escape" &&

                STATE.options.closable

            ) {

                event.preventDefault();

                DialogueManager.stop("escape");

            }

        }

    );

}


/* =========================================
   16. BTS EVENT CONNECTION
========================================= */


function connectBTS() {

    if (!window.BTS) return;


    window.BTS.dialogue = DialogueManager;


    const events = window.BTS.events;


    if (

        !events ||

        typeof events.on !== "function" ||

        STATE.eventBus === events

    ) {

        return;

    }


    STATE.eventBus = events;


    /* PLAY DIALOGUE */

    events.on(

        "bts:dialogue:play",

        data => {

            if (!data) return;


            DialogueManager.play(

                data.id,

                data.options || {}

            );

        }

    );


    /* STOP DIALOGUE */

    events.on(

        "bts:dialogue:close",

        () => {

            DialogueManager.stop("event");

        }

    );

}


/* =========================================
   17. PUBLIC API
========================================= */


window.DialogueSystem = DialogueManager;


/* =========================================
   18. INITIALIZATION
========================================= */


if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => {

            DialogueManager.init();

        },

        { once: true }

    );

} else {

    DialogueManager.init();

}


/* =========================================
   END OF DIALOGUE SYSTEM
========================================= */


})();