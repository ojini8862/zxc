/* =========================================
   BEYOND THE STARS
   ENCYCLOPEDIA SYSTEM

   Version : 1.0
   STEP    : 10

   Responsibilities:
   - Celestial Encyclopedia UI
   - Discovery Tracking
   - Collection Progress
   - Search System
   - Filter System
   - Celestial Details
   - Telescope Integration
   - GameState Integration
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */


const ENCYCLOPEDIA_CONFIG = {

    screenName: "encyclopedia",

    telescopeScreen: "telescope",

    title: "COSMIC ENCYCLOPEDIA",

    subtitle: "UNIVERSAL CELESTIAL DATABASE",

    filters: [

        {
            id: "all",
            label: "전체"
        },

        {
            id: "discovered",
            label: "발견"
        },

        {
            id: "undiscovered",
            label: "미발견"
        }

    ]

};


const TYPE_SYMBOLS = {

    "행성": "◉",

    "위성": "◐",

    "성운": "✧",

    "중성자별": "✦",

    "외계 행성": "◎",

    "블랙홀": "◌"

};


/* =========================================
   02. INTERNAL STATE
========================================= */


let initialized = false;

let returnScene = "ship";

let currentFilter = "all";

let searchKeyword = "";

let selectedTarget = null;

let screen = null;

let root = null;


/* =========================================
   03. GAME DATA CONNECTION
========================================= */


function getGameState() {

    return window.GameState || null;

}


function getCatalog() {

    const game = getGameState();

    if (!game) return [];

    return game.getCelestialCatalog();

}


function getDiscovered() {

    const game = getGameState();

    if (!game) return [];

    return game.getDiscoveredCelestialBodies();

}


function getProgress() {

    const game = getGameState();

    if (!game) {

        return {

            discovered: 0,

            total: 0,

            percentage: 0

        };

    }

    return game.getEncyclopediaProgress();

}


/* =========================================
   04. SCREEN INITIALIZATION
========================================= */


function createScreen() {

    screen = document.querySelector(

        `[data-screen="${ENCYCLOPEDIA_CONFIG.screenName}"]`

    );


    if (!screen) {

        screen = document.createElement("section");

        screen.dataset.screen =

            ENCYCLOPEDIA_CONFIG.screenName;

        screen.className = "screen encyclopedia-screen";


        const gameRoot = document.querySelector("#gameRoot");

        (gameRoot || document.body).appendChild(screen);

    }


    screen.classList.add("encyclopedia-screen");


    root = screen.querySelector(

        "[data-encyclopedia-root]"

    );


    if (!root) {

        root = document.createElement("div");

        root.dataset.encyclopediaRoot = "";

        screen.appendChild(root);

    }


    createInterface();

}


/* =========================================
   05. INTERFACE CREATION
========================================= */


function createInterface() {

    root.innerHTML = `

        <div class="encyclopedia-wrapper">


            <!-- HEADER -->

            <header class="encyclopedia-header">


                <div class="encyclopedia-heading">

                    <div class="encyclopedia-eyebrow">

                        ASTRONOMICAL DATABASE

                    </div>


                    <h1>

                        COSMIC

                        <span>ENCYCLOPEDIA</span>

                    </h1>


                    <p>

                        우주에서 발견한 천체들의 기록

                    </p>

                </div>


                <button

                    class="encyclopedia-close"

                    data-encyclopedia-action="close"

                    aria-label="도감 닫기"

                >

                    ✕

                </button>


            </header>



            <!-- PROGRESS -->

            <section class="encyclopedia-progress">


                <div class="progress-information">


                    <div>

                        <span class="progress-label">

                            EXPLORATION PROGRESS

                        </span>


                        <div class="progress-number">

                            <strong data-progress-count>

                                0

                            </strong>

                            <span>

                                / 10 DISCOVERED

                            </span>

                        </div>

                    </div>


                    <div class="progress-percentage"

                         data-progress-percentage>

                        0%

                    </div>


                </div>



                <div class="progress-track">

                    <div

                        class="progress-fill"

                        data-progress-fill

                    ></div>

                </div>


                <div class="progress-description"

                     data-progress-description>

                    아직 발견하지 못한 천체가 있습니다.

                </div>


            </section>



            <!-- TOOLBAR -->

            <section class="encyclopedia-toolbar">


                <div class="encyclopedia-filters"

                     data-filter-container>

                    ${ENCYCLOPEDIA_CONFIG.filters.map(filter => `

                        <button

                            class="encyclopedia-filter ${

                                filter.id === "all" ? "active" : ""

                            }"

                            data-filter="${filter.id}"

                        >

                            ${filter.label}

                        </button>

                    `).join("")}

                </div>



                <div class="encyclopedia-search">

                    <span>⌕</span>

                    <input

                        type="search"

                        placeholder="천체 검색..."

                        data-search-input

                        autocomplete="off"

                    >

                </div>


            </section>



            <!-- CATALOG -->

            <section class="encyclopedia-catalog"

                     data-catalog>


            </section>



            <!-- EMPTY MESSAGE -->

            <div

                class="encyclopedia-empty"

                data-empty

                hidden

            >

                <div class="empty-symbol">

                    ◌

                </div>


                <h3>

                    검색 결과가 없습니다.

                </h3>


                <p>

                    다른 천체를 검색해 보세요.

                </p>

            </div>



            <!-- DETAIL PANEL -->

            <aside

                class="encyclopedia-detail"

                data-detail

                hidden

            >


                <div class="detail-content">


                    <button

                        class="detail-close"

                        data-encyclopedia-action="close-detail"

                    >

                        ✕

                    </button>


                    <div class="detail-symbol"

                         data-detail-symbol>

                        ◉

                    </div>


                    <div class="detail-eyebrow">

                        CELESTIAL INFORMATION

                    </div>


                    <h2 data-detail-name>

                        UNKNOWN

                    </h2>


                    <div class="detail-type"

                         data-detail-type>

                    </div>


                    <div class="detail-divider"></div>


                    <div class="detail-row">

                        <span>관측 난이도</span>

                        <strong data-detail-difficulty>

                        </strong>

                    </div>


                    <div class="detail-row">

                        <span>발견 상태</span>

                        <strong data-detail-status>

                        </strong>

                    </div>


                    <button

                        class="detail-observe"

                        data-encyclopedia-action="observe"

                    >

                        망원경으로 관측하기

                    </button>


                </div>


            </aside>



            <!-- FOOTER -->

            <footer class="encyclopedia-footer">


                <span>

                    DEV'S EXPLORATION DATABASE

                </span>


                <span>

                    BEYOND THE STARS

                </span>


            </footer>


        </div>

    `;


    injectStyles();

}


/* =========================================
   06. STYLE INJECTION
========================================= */


function injectStyles() {

    if (document.querySelector("#encyclopediaStyles")) {

        return;

    }


    const style = document.createElement("style");

    style.id = "encyclopediaStyles";


    style.textContent = `


    .encyclopedia-screen {

        position: relative;

        width: 100%;

        min-height: 100%;

        overflow-y: auto;

        color: #e8f5ff;

        background:

            radial-gradient(

                ellipse at 50% 0%,

                rgba(31, 92, 143, .22),

                transparent 60%

            ),

            linear-gradient(

                135deg,

                #06101e,

                #091b2d 55%,

                #050b16

            );

    }


    .encyclopedia-screen.active,

    .encyclopedia-screen.is-active {

        display: block;

    }


    .encyclopedia-wrapper {

        position: relative;

        width: min(1150px, 94%);

        margin: auto;

        padding: 45px 0 25px;

        box-sizing: border-box;

    }


    .encyclopedia-header {

        display: flex;

        justify-content: space-between;

        align-items: flex-start;

        margin-bottom: 35px;

    }


    .encyclopedia-eyebrow,

    .progress-label,

    .detail-eyebrow {

        color: #72c9ef;

        font-size: 11px;

        letter-spacing: 3px;

    }


    .encyclopedia-heading h1 {

        margin: 12px 0;

        font-size: clamp(27px, 5vw, 46px);

        font-weight: 800;

        letter-spacing: 3px;

    }


    .encyclopedia-heading h1 span {

        color: #7bd9ff;

    }


    .encyclopedia-heading p {

        color: #829eb7;

        font-size: 14px;

    }


    .encyclopedia-close,

    .detail-close {

        width: 42px;

        height: 42px;

        border: 1px solid rgba(145, 203, 240, .25);

        border-radius: 50%;

        background: rgba(16, 43, 67, .8);

        color: #c8eaff;

        font-size: 18px;

        cursor: pointer;

        transition: .25s;

    }


    .encyclopedia-close:hover,

    .detail-close:hover {

        background: #1e5a7c;

        transform: rotate(90deg);

    }


    .encyclopedia-progress {

        padding: 24px;

        border: 1px solid rgba(117, 191, 238, .2);

        border-radius: 12px;

        background: rgba(15, 37, 58, .65);

        margin-bottom: 30px;

    }


    .progress-information {

        display: flex;

        justify-content: space-between;

        align-items: center;

        margin-bottom: 17px;

    }


    .progress-number {

        margin-top: 10px;

    }


    .progress-number strong {

        color: #8de2ff;

        font-size: 29px;

    }


    .progress-number span {

        color: #829db5;

        font-size: 12px;

    }


    .progress-percentage {

        color: #8de2ff;

        font-size: 32px;

        font-weight: bold;

    }


    .progress-track {

        height: 7px;

        overflow: hidden;

        border-radius: 20px;

        background: #142c40;

    }


    .progress-fill {

        width: 0%;

        height: 100%;

        border-radius: inherit;

        background: linear-gradient(

            90deg,

            #368dca,

            #8cecff

        );

        box-shadow: 0 0 15px #53c9ff;

        transition: width .5s ease;

    }


    .progress-description {

        margin-top: 12px;

        color: #7795ad;

        font-size: 12px;

    }


    .encyclopedia-toolbar {

        display: flex;

        justify-content: space-between;

        align-items: center;

        gap: 15px;

        margin-bottom: 25px;

        flex-wrap: wrap;

    }


    .encyclopedia-filters {

        display: flex;

        gap: 8px;

    }


    .encyclopedia-filter {

        padding: 9px 17px;

        border: 1px solid rgba(116, 178, 220, .2);

        border-radius: 6px;

        background: rgba(14, 34, 53, .8);

        color: #91aabd;

        cursor: pointer;

        transition: .2s;

    }


    .encyclopedia-filter.active,

    .encyclopedia-filter:hover {

        border-color: #65cfff;

        background: rgba(44, 120, 162, .25);

        color: #b9edff;

    }


    .encyclopedia-search {

        display: flex;

        align-items: center;

        gap: 10px;

        min-width: 200px;

        padding: 10px 14px;

        border: 1px solid rgba(116, 178, 220, .2);

        border-radius: 7px;

        background: rgba(9, 25, 42, .9);

        color: #8bdcff;

    }


    .encyclopedia-search input {

        width: 100%;

        border: none;

        outline: none;

        background: transparent;

        color: white;

        font-size: 13px;

    }


    .encyclopedia-search input::placeholder {

        color: #66839c;

    }


    .encyclopedia-catalog {

        display: grid;

        grid-template-columns: repeat(3, minmax(0, 1fr));

        gap: 16px;

    }


    .encyclopedia-card {

        position: relative;

        min-width: 0;

        overflow: hidden;

        border: 1px solid rgba(106, 174, 220, .18);

        border-radius: 10px;

        background: linear-gradient(

            145deg,

            rgba(22, 51, 76, .85),

            rgba(9, 23, 39, .95)

        );

        transition: .3s;

    }


    .encyclopedia-card:hover {

        transform: translateY(-5px);

        border-color: rgba(105, 211, 255, .65);

        box-shadow: 0 10px 30px rgba(0, 0, 0, .3);

    }


    .encyclopedia-card.discovered {

        border-color: rgba(91, 195, 239, .35);

    }


    .card-visual {

        position: relative;

        display: flex;

        justify-content: center;

        align-items: center;

        height: 135px;

        background: radial-gradient(

            circle,

            rgba(54, 131, 180, .2),

            transparent 70%

        );

    }


    .card-symbol {

        color: #91dfff;

        font-size: 66px;

        text-shadow: 0 0 25px rgba(97, 204, 255, .5);

        transition: .4s;

    }


    .encyclopedia-card:hover .card-symbol {

        transform: scale(1.15);

    }


    .undiscovered .card-symbol {

        color: #536c81;

        filter: grayscale(1);

        text-shadow: none;

    }


    .card-status {

        position: absolute;

        top: 12px;

        right: 12px;

        padding: 5px 9px;

        border-radius: 4px;

        background: rgba(8, 20, 33, .8);

        color: #70d5ff;

        font-size: 10px;

        letter-spacing: 1px;

    }


    .undiscovered .card-status {

        color: #71869a;

    }


    .card-information {

        padding: 16px;

        border-top: 1px solid rgba(113, 185, 230, .12);

    }


    .card-information h3 {

        margin: 0 0 7px;

        color: #d9f3ff;

        font-size: 17px;

    }


    .undiscovered .card-information h3 {

        color: #8398a9;

    }


    .card-type {

        color: #7999b2;

        font-size: 12px;

    }


    .card-bottom {

        display: flex;

        justify-content: space-between;

        align-items: center;

        margin-top: 16px;

    }


    .card-difficulty {

        color: #6ecfff;

        font-size: 12px;

        letter-spacing: 2px;

    }


    .card-details {

        padding: 7px 11px;

        border: 1px solid rgba(104, 189, 234, .3);

        border-radius: 5px;

        background: transparent;

        color: #a9dcf5;

        font-size: 11px;

        cursor: pointer;

    }


    .card-details:hover {

        background: rgba(67, 155, 203, .2);

    }


    .encyclopedia-empty {

        padding: 60px 20px;

        text-align: center;

        color: #7892a7;

    }


    .empty-symbol {

        font-size: 50px;

        color: #5286a8;

    }


    .encyclopedia-detail {

        position: fixed;

        inset: 0;

        z-index: 1000;

        display: flex;

        justify-content: center;

        align-items: center;

        padding: 20px;

        background: rgba(2, 8, 17, .85);

        backdrop-filter: blur(10px);

    }


    .encyclopedia-detail[hidden],

    .encyclopedia-empty[hidden] {

        display: none;

    }


    .detail-content {

        position: relative;

        width: min(420px, 100%);

        padding: 35px;

        border: 1px solid rgba(104, 199, 246, .4);

        border-radius: 14px;

        background: linear-gradient(

            145deg,

            #102b43,

            #071422

        );

        text-align: center;

        box-shadow: 0 0 50px rgba(35, 137, 192, .15);

    }


    .detail-close {

        position: absolute;

        top: 15px;

        right: 15px;

    }


    .detail-symbol {

        margin: 20px 0;

        color: #91e4ff;

        font-size: 85px;

        text-shadow: 0 0 30px rgba(91, 207, 255, .6);

    }


    .detail-content h2 {

        margin: 12px 0;

        font-size: 30px;

    }


    .detail-type {

        color: #81b3d1;

    }


    .detail-divider {

        height: 1px;

        margin: 25px 0;

        background: rgba(119, 187, 228, .2);

    }


    .detail-row {

        display: flex;

        justify-content: space-between;

        margin: 15px 0;

        color: #8faec3;

        font-size: 13px;

    }


    .detail-row strong {

        color: #bceaff;

    }


    .detail-observe {

        width: 100%;

        margin-top: 25px;

        padding: 14px;

        border: 1px solid #56bce9;

        border-radius: 6px;

        background: linear-gradient(

            90deg,

            #15517a,

            #237ca7

        );

        color: white;

        font-weight: bold;

        cursor: pointer;

        transition: .2s;

    }


    .detail-observe:hover {

        box-shadow: 0 0 20px rgba(83, 197, 255, .3);

    }


    .detail-observe:disabled {

        opacity: .45;

        cursor: not-allowed;

    }


    .encyclopedia-footer {

        display: flex;

        justify-content: space-between;

        gap: 10px;

        margin-top: 35px;

        padding-top: 20px;

        border-top: 1px solid rgba(111, 168, 203, .15);

        color: #58758c;

        font-size: 10px;

        letter-spacing: 2px;

    }


    @media(max-width: 800px) {


        .encyclopedia-catalog {

            grid-template-columns: repeat(2, minmax(0, 1fr));

        }


    }


    @media(max-width: 520px) {


        .encyclopedia-wrapper {

            padding-top: 25px;

        }


        .encyclopedia-catalog {

            grid-template-columns: 1fr;

        }


        .encyclopedia-toolbar {

            align-items: stretch;

        }


        .encyclopedia-search {

            width: 100%;

            box-sizing: border-box;

        }


        .encyclopedia-filters {

            width: 100%;

        }


        .encyclopedia-filter {

            flex: 1;

        }


        .encyclopedia-progress {

            padding: 17px;

        }


        .encyclopedia-footer {

            font-size: 8px;

            letter-spacing: 1px;

        }


    }


    `;


    document.head.appendChild(style);

}


/* =========================================
   07. CATALOG RENDERING
========================================= */


function renderCatalog() {

    if (!root) return;


    const catalog = getCatalog();

    const discovered = getDiscovered();


    const container = root.querySelector(

        "[data-catalog]"

    );


    const empty = root.querySelector(

        "[data-empty]"

    );


    if (!container) return;


    let filtered = catalog.filter(target => {


        const isDiscovered = discovered.includes(target.id);


        const matchesFilter =

            currentFilter === "all" ||

            (currentFilter === "discovered" && isDiscovered) ||

            (currentFilter === "undiscovered" && !isDiscovered);


        const matchesSearch =

            target.name.toLowerCase().includes(

                searchKeyword.toLowerCase()

            );


        return matchesFilter && matchesSearch;

    });


    container.innerHTML = "";


    empty.hidden = filtered.length > 0;


    filtered.forEach(target => {


        const isDiscovered = discovered.includes(target.id);


        const card = document.createElement("article");


        card.className =

            `encyclopedia-card ${

                isDiscovered

                    ? "discovered"

                    : "undiscovered"

            }`;


        const symbol =

            TYPE_SYMBOLS[target.type] || "✧";


        const stars =

            "★".repeat(target.difficulty);


        card.innerHTML = `


            <div class="card-visual">


                <div class="card-symbol">

                    ${symbol}

                </div>


                <div class="card-status">

                    ${

                        isDiscovered

                            ? "DISCOVERED"

                            : "UNKNOWN"

                    }

                </div>


            </div>



            <div class="card-information">


                <h3>

                    ${target.name}

                </h3>


                <div class="card-type">

                    ${target.type}

                </div>



                <div class="card-bottom">


                    <div class="card-difficulty">

                        ${stars}

                    </div>


                    <button

                        class="card-details"

                        data-encyclopedia-action="details"

                        data-body-id="${target.id}"

                    >

                        상세정보

                    </button>


                </div>


            </div>


        `;


        container.appendChild(card);

    });


}


/* =========================================
   08. PROGRESS RENDERING
========================================= */


function renderProgress() {

    if (!root) return;


    const progress = getProgress();


    const count = root.querySelector(

        "[data-progress-count]"

    );


    const percentage = root.querySelector(

        "[data-progress-percentage]"

    );


    const fill = root.querySelector(

        "[data-progress-fill]"

    );


    const description = root.querySelector(

        "[data-progress-description]"

    );


    if (count) {

        count.textContent = progress.discovered;

    }


    if (percentage) {

        percentage.textContent =

            `${progress.percentage}%`;

    }


    if (fill) {

        fill.style.width =

            `${progress.percentage}%`;

    }


    if (description) {

        description.textContent =

            progress.percentage >= 100

                ? "모든 천체의 기록이 완성되었습니다. 지구 좌표가 해금되었습니다."

                : `아직 ${progress.total - progress.discovered}개의 천체가 남아 있습니다.`;

    }

}


/* =========================================
   09. DETAIL INFORMATION
========================================= */


function showDetails(targetId) {


    const target = getCatalog().find(

        item => item.id === targetId

    );


    if (!target) return;


    selectedTarget = target;


    const discovered = getDiscovered();

    const isDiscovered = discovered.includes(targetId);


    const detail = root.querySelector(

        "[data-detail]"

    );


    detail.hidden = false;


    root.querySelector(

        "[data-detail-symbol]"

    ).textContent =

        TYPE_SYMBOLS[target.type] || "✧";


    root.querySelector(

        "[data-detail-name]"

    ).textContent = target.name;


    root.querySelector(

        "[data-detail-type]"

    ).textContent = target.type;


    root.querySelector(

        "[data-detail-difficulty]"

    ).textContent =

        `LEVEL ${target.difficulty}`;


    root.querySelector(

        "[data-detail-status]"

    ).textContent =

        isDiscovered ? "발견 완료" : "미발견";


    const observeButton = root.querySelector(

        "[data-encyclopedia-action='observe']"

    );


    observeButton.disabled = isDiscovered;


    observeButton.textContent =

        isDiscovered

            ? "이미 발견한 천체입니다."

            : "망원경으로 관측하기";


}


/* =========================================
   10. CLOSE DETAIL
========================================= */


function closeDetails() {


    const detail = root.querySelector(

        "[data-detail]"

    );


    if (detail) {

        detail.hidden = true;

    }


    selectedTarget = null;

}


/* =========================================
   11. FILTER SYSTEM
========================================= */


function setFilter(filter) {


    const valid = [

        "all",

        "discovered",

        "undiscovered"

    ];


    if (!valid.includes(filter)) return;


    currentFilter = filter;


    root.querySelectorAll(

        "[data-filter]"

    ).forEach(button => {


        button.classList.toggle(

            "active",

            button.dataset.filter === filter

        );


    });


    renderCatalog();

}


/* =========================================
   12. SEARCH SYSTEM
========================================= */


function search(keyword) {


    searchKeyword = String(keyword || "").trim();


    renderCatalog();

}


/* =========================================
   13. OBSERVATION CONNECTION
========================================= */


function observeSelectedTarget() {


    if (!selectedTarget) return;


    const game = getGameState();


    if (!game) return;


    const targetId = selectedTarget.id;


    /* CLOSE DETAIL */

    closeDetails();


    /* OPEN TELESCOPE */

    const opened = game.openTelescope();


    if (!opened) return;


    /* BEGIN OBSERVATION */

    const started = game.beginObservation(

        targetId

    );


    if (!started) return;


    /* MOVE TO TELESCOPE SCREEN */

    const telescopeScreen = document.querySelector(

        `[data-screen="${ENCYCLOPEDIA_CONFIG.telescopeScreen}"]`

    );


    if (telescopeScreen && window.BTS) {

        window.BTS.screen.show("telescope");

    }


}


/* =========================================
   14. SCREEN OPEN / CLOSE
========================================= */


function open() {


    if (!screen) return;


    if (

        window.BTS &&

        window.BTS.app.currentScene !==

        ENCYCLOPEDIA_CONFIG.screenName

    ) {

        returnScene =

            window.BTS.app.currentScene;

    }


    closeDetails();


    render();


    if (window.BTS) {

        window.BTS.screen.show(

            ENCYCLOPEDIA_CONFIG.screenName

        );

    }

}


function close() {


    closeDetails();


    if (!window.BTS) return;


    const target = document.querySelector(

        `[data-screen="${returnScene}"]`

    );


    if (target) {

        window.BTS.screen.show(returnScene);

    } else {

        window.BTS.screen.show("title");

    }

}


/* =========================================
   15. MAIN RENDER
========================================= */


function render() {


    renderProgress();


    renderCatalog();

}


/* =========================================
   16. EVENT BINDING
========================================= */


function bindEvents() {


    /* BUTTON EVENTS */

    screen.addEventListener(

        "click",

        event => {


            const filterButton = event.target.closest(

                "[data-filter]"

            );


            if (filterButton) {

                setFilter(filterButton.dataset.filter);

                return;

            }


            const actionButton = event.target.closest(

                "[data-encyclopedia-action]"

            );


            if (!actionButton) return;


            const action =

                actionButton.dataset.encyclopediaAction;


            switch (action) {


                case "close":

                    close();

                    break;


                case "close-detail":

                    closeDetails();

                    break;


                case "details":

                    showDetails(

                        actionButton.dataset.bodyId

                    );

                    break;


                case "observe":

                    observeSelectedTarget();

                    break;


            }


        }

    );


    /* SEARCH */

    const searchInput = root.querySelector(

        "[data-search-input]"

    );


    searchInput.addEventListener(

        "input",

        event => {

            search(event.target.value);

        }

    );


    /* CLOSE DETAIL BY BACKDROP */

    root.querySelector(

        "[data-detail]"

    ).addEventListener(

        "click",

        event => {

            if (

                event.target.matches(

                    "[data-detail]"

                )

            ) {

                closeDetails();

            }

        }

    );


    /* KEYBOARD ESCAPE */

    window.BTS.events.on(

        "bts:escape",

        () => {


            if (

                window.BTS.app.currentScene ===

                ENCYCLOPEDIA_CONFIG.screenName

            ) {

                if (selectedTarget) {

                    closeDetails();

                } else {

                    close();

                }

            }

        }

    );


    /* OPEN ENCYCLOPEDIA */

    window.BTS.events.on(

        "bts:encyclopedia",

        () => {

            open();

        }

    );


    /* DISCOVERY EVENT */

    window.BTS.events.on(

        "bts:celestialdiscovered",

        () => {

            render();

        }

    );


    /* COMPLETION EVENT */

    window.BTS.events.on(

        "bts:encyclopediacomplete",

        () => {

            render();

        }

    );


    /* STATE RESTORED */

    window.BTS.events.on(

        "bts:staterestored",

        () => {

            render();

        }

    );


    /* STATE RESET */

    window.BTS.events.on(

        "bts:statereset",

        () => {

            render();

        }

    );


    /* GENERAL STATE CHANGE */

    window.BTS.events.on(

        "bts:statechange",

        () => {


            if (

                window.BTS.app.currentScene ===

                ENCYCLOPEDIA_CONFIG.screenName

            ) {

                render();

            }

        }

    );


}


/* =========================================
   17. INITIALIZATION
========================================= */


function init() {


    if (initialized) return;


    if (!window.BTS || !window.GameState) {

        console.error(

            "ENCYCLOPEDIA ERROR: Required systems are missing."

        );

        return;

    }


    initialized = true;


    createScreen();


    bindEvents();


    render();


    console.log(

        "BEYOND THE STARS : ENCYCLOPEDIA INITIALIZED"

    );


}


/* =========================================
   18. GLOBAL API
========================================= */


window.BTSEncyclopedia = {


    open,

    close,

    render,


    getProgress,

    getCatalog,

    getDiscovered,


    search,

    setFilter,


    showDetails

};


/* =========================================
   19. DOM INITIALIZATION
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
   END OF ENCYCLOPEDIA.JS
========================================= */


})();