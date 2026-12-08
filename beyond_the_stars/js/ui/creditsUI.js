/* =========================================
   BEYOND THE STARS
   CREDITS UI MANAGER

   Version : 1.0
   STEP    : UI 04

   Responsibilities:
   - Credits Content
   - Developer Information
   - Special Thanks
   - Final Message
   - Return Button
   - Credits Scene Connection
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */


const CREDITS_DATA = {


    title: "BEYOND THE STARS",

    subtitle: "A JOURNEY THROUGH THE STARS",


    sections: [

        {

            title: "CREATED BY",

            entries: [

                {

                    role: "GAME DESIGN · STORY · DEVELOPMENT",

                    name: "BEYOND THE STARS"

                }

            ]

        },


        {

            title: "THE JOURNEY",

            entries: [

                {

                    role: "A STORY ABOUT",

                    name: "MEMORY · LIFE · HUMANITY"

                },

                {

                    role: "A JOURNEY TO FIND",

                    name: "THE BLUE PLANET"

                }

            ]

        }

    ],


    thanks: {

        title: "SPECIAL THANKS",

        messages: [

            "이 이야기를 끝까지 함께해 준",

            "모든 플레이어에게 감사드립니다.",

            "",

            "여러분의 여정에도",

            "언제나 별빛이 함께하기를."

        ]

    },


    finalMessage: {

        lines: [

            "모든 여정에는 끝이 있지만,",

            "별을 향한 이야기는 계속됩니다."

        ],

        signature: "THANK YOU FOR PLAYING"

    }

};


/* =========================================
   02. STATE
========================================= */


let initialized = false;

let creditsScreen = null;

let creditsContent = null;

let eventBound = false;


/* =========================================
   03. DOM UTILITY
========================================= */


function createElement(

    tag,

    className = "",

    text = ""

) {

    const element = document.createElement(tag);


    if (className) {

        element.className = className;

    }


    if (text) {

        element.textContent = text;

    }


    return element;

}


/* =========================================
   04. GET CREDITS SCREEN
========================================= */


function getScreen() {

    return document.querySelector(

        '[data-screen="credits"]'

    );

}


/* =========================================
   05. CREATE MAIN CONTENT
========================================= */


function createMainContent() {

    creditsContent = createElement(

        "div",

        "credits-content"

    );


    creditsContent.dataset.creditsGenerated = "true";


    return creditsContent;

}


/* =========================================
   06. CREATE TITLE
========================================= */


function createTitle() {

    const container = createElement(

        "div",

        "credits-header"

    );


    const title = createElement(

        "h1",

        "credits-title",

        CREDITS_DATA.title

    );


    const subtitle = createElement(

        "p",

        "credits-subtitle",

        CREDITS_DATA.subtitle

    );


    container.append(

        title,

        subtitle

    );


    return container;

}


/* =========================================
   07. CREATE CREDIT SECTION
========================================= */


function createCreditSection(data) {

    const section = createElement(

        "section",

        "credits-section"

    );


    const heading = createElement(

        "h2",

        "",

        data.title

    );


    section.appendChild(heading);


    data.entries.forEach(entry => {


        const role = createElement(

            "div",

            "credits-role",

            entry.role

        );


        const name = createElement(

            "div",

            "credits-name",

            entry.name

        );


        section.append(

            role,

            name

        );

    });


    return section;

}


/* =========================================
   08. CREATE SPECIAL THANKS
========================================= */


function createThanksSection() {

    const section = createElement(

        "section",

        "credits-section credits-thanks"

    );


    const heading = createElement(

        "h2",

        "",

        CREDITS_DATA.thanks.title

    );


    section.appendChild(heading);


    CREDITS_DATA.thanks.messages.forEach(message => {


        const paragraph = createElement(

            "p",

            "",

            message

        );


        section.appendChild(paragraph);

    });


    return section;

}


/* =========================================
   09. CREATE FINAL MESSAGE
========================================= */


function createFinalMessage() {

    const section = createElement(

        "section",

        "credits-final"

    );


    CREDITS_DATA.finalMessage.lines.forEach(line => {


        const paragraph = createElement(

            "p",

            "",

            line

        );


        section.appendChild(paragraph);

    });


    const signature = createElement(

        "strong",

        "",

        CREDITS_DATA.finalMessage.signature

    );


    section.appendChild(signature);


    return section;

}


/* =========================================
   10. CREATE RETURN BUTTON
========================================= */


function createReturnButton() {

    const button = createElement(

        "button",

        "credits-return-button",

        "RETURN TO TITLE"

    );


    button.type = "button";


    button.dataset.creditsAction = "title";


    button.setAttribute(

        "aria-label",

        "타이틀 화면으로 돌아가기"

    );


    return button;

}


/* =========================================
   11. RENDER CREDITS
========================================= */


function render() {

    creditsScreen = getScreen();


    if (!creditsScreen) {

        console.warn(

            "CREDITS UI: SCREEN NOT FOUND"

        );

        return false;

    }


    /* REMOVE PREVIOUS CONTENT */

    const previousContent =

        creditsScreen.querySelector(

            ".credits-content"

        );


    if (previousContent) {

        previousContent.remove();

    }


    /* CREATE NEW CONTENT */

    creditsContent = createMainContent();


    /* HEADER */

    creditsContent.appendChild(

        createTitle()

    );


    /* CREDIT SECTIONS */

    CREDITS_DATA.sections.forEach(section => {


        creditsContent.appendChild(

            createCreditSection(section)

        );

    });


    /* SPECIAL THANKS */

    creditsContent.appendChild(

        createThanksSection()

    );


    /* FINAL MESSAGE */

    creditsContent.appendChild(

        createFinalMessage()

    );


    /* RETURN BUTTON */

    creditsContent.appendChild(

        createReturnButton()

    );


    /* CONNECT TO SCREEN */

    creditsScreen.appendChild(

        creditsContent

    );


    return true;

}


/* =========================================
   12. RESET SCROLL
========================================= */


function resetScroll() {

    if (!creditsContent) return;


    creditsContent.scrollTo({

        top: 0,

        behavior: "instant"

    });

}


/* =========================================
   13. EVENT CONNECTION
========================================= */


function bindEvents() {

    if (eventBound) return;


    if (!window.BTS?.events) return;


    eventBound = true;


    /* CREDITS ENTERED */

    window.BTS.events.on(

        "bts:creditsentered",

        () => {

            render();

            resetScroll();

        }

    );


    /* CREDITS CLOSED */

    window.BTS.events.on(

        "bts:creditsclosing",

        () => {

            resetScroll();

        }

    );

}


/* =========================================
   14. INITIALIZATION
========================================= */


function init() {

    if (initialized) return;


    initialized = true;


    bindEvents();


    render();


    console.log(

        "BEYOND THE STARS : CREDITS UI READY"

    );

}


/* =========================================
   15. PUBLIC API
========================================= */


const CreditsUI = {


    init,


    render,


    resetScroll,


    getData() {

        return CREDITS_DATA;

    },


    getStatus() {

        return {

            initialized,

            screenAvailable: Boolean(

                creditsScreen

            ),

            contentAvailable: Boolean(

                creditsContent

            )

        };

    }

};


/* =========================================
   16. GLOBAL CONNECTION
========================================= */


window.BTS = window.BTS || {};


window.BTS.creditsUI = CreditsUI;


/* =========================================
   17. INITIALIZE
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
   END OF CREDITS UI
========================================= */


})();