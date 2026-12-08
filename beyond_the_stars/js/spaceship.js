/* =========================================
   BEYOND THE STARS
   SPACESHIP INTERIOR SYSTEM

   Version : 1.0
   STEP    : 14

   Features:
   - Spaceship Interior
   - Room Navigation
   - Cockpit
   - Bedroom
   - Food Storage
   - Observatory
   - Survival Integration
   - Telescope Integration
   - Room Interaction
   - Save / Load
   - Responsive UI
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */


const SHIP_CONFIG = {

    name: "ORION",

    model: "DEV-01",

    initialRoom: "bridge",

    saveKey: "spaceship",

    defaultUnlocked: false,

    animationDuration: 350

};


/* =========================================
   02. ROOM DATABASE
========================================= */


const SHIP_ROOMS = {


    bridge: {

        id: "bridge",

        name: "조종실",

        english: "COMMAND BRIDGE",

        description:

            "우주선의 모든 시스템을 관리하는 중심 공간입니다.",

        status: "SYSTEMS ONLINE",

        icon: "⌁",

        atmosphere: "조종실",

        actions: [

            {

                id: "ship-status",

                label: "우주선 상태 확인",

                icon: "◈"

            }

        ]

    },


    bedroom: {

        id: "bedroom",

        name: "침실",

        english: "CREW QUARTERS",

        description:

            "긴 우주여행에서 휴식을 취할 수 있는 개인 공간입니다.",

        status: "REST AREA",

        icon: "☾",

        atmosphere: "침실",

        actions: [

            {

                id: "sleep",

                label: "수면 시작",

                icon: "☾"

            }

        ]

    },


    storage: {

        id: "storage",

        name: "식품 저장고",

        english: "FOOD STORAGE",

        description:

            "우주여행에 필요한 식량과 영양 보급품을 보관합니다.",

        status: "STORAGE ONLINE",

        icon: "▤",

        atmosphere: "저장고",

        actions: [

            {

                id: "open-storage",

                label: "식품 저장고 열기",

                icon: "▤"

            }

        ]

    },


    observatory: {

        id: "observatory",

        name: "관측실",

        english: "OBSERVATION DECK",

        description:

            "망원경을 이용해 미지의 천체와 우주를 관측합니다.",

        status: "OBSERVATION READY",

        icon: "✦",

        atmosphere: "관측실",

        actions: [

            {

                id: "telescope",

                label: "망원경 사용",

                icon: "⌕"

            }

        ]

    }

};


/* =========================================
   03. SPACESHIP STATE
========================================= */


const ShipState = {

    unlocked: SHIP_CONFIG.defaultUnlocked,

    currentRoom: SHIP_CONFIG.initialRoom,

    previousRoom: null,

    returnScene: null,

    visits: {

        bridge: 0,

        bedroom: 0,

        storage: 0,

        observatory: 0

    },

    totalVisits: 0,

    active: false

};


/* =========================================
   04. SPACESHIP MANAGER
========================================= */


const SpaceshipManager = {


    initialized: false,

    screen: null,

    app: null,

    roomVisual: null,

    roomTitle: null,

    roomDescription: null,

    roomStatus: null,

    roomNavigation: null,

    roomActions: null,


    /* =====================================
       INITIALIZE
    ===================================== */


    init() {


        if (this.initialized) return;


        if (!window.BTS) {

            console.error(

                "SPACESHIP: BTS SYSTEM NOT FOUND"

            );

            return;

        }


        this.initialized = true;


        this.injectStyles();


        this.createScreen();


        this.cacheElements();


        this.bindEvents();


        this.render();


        console.log(

            "BEYOND THE STARS : SPACESHIP SYSTEM READY"

        );

    },


    /* =====================================
       05. STYLE SYSTEM
    ===================================== */


    injectStyles() {


        if (document.querySelector("#spaceshipStyles")) {

            return;

        }


        const style = document.createElement("style");


        style.id = "spaceshipStyles";


        style.textContent = `


        /* =================================
           SPACESHIP SCREEN
        ================================= */


        .spaceship-screen {

            position: fixed;

            inset: 0;

            z-index: 100;

            display: none;

            overflow: hidden;

            color: #e8f5ff;

            background:

                radial-gradient(

                    ellipse at 70% 20%,

                    rgba(35,85,130,.25),

                    transparent 50%

                ),

                linear-gradient(

                    145deg,

                    #071321,

                    #0a1c30 55%,

                    #030a14

                );

            font-family:

                "Segoe UI",

                Arial,

                sans-serif;

        }


        .spaceship-screen.active,

        .spaceship-screen.is-active {

            display: flex;

        }


        .spaceship-app {

            width: 100%;

            height: 100%;

            display: flex;

            flex-direction: column;

            min-height: 0;

        }


        /* =================================
           TOP HEADER
        ================================= */


        .ship-topbar {

            height: 68px;

            flex-shrink: 0;

            display: flex;

            align-items: center;

            justify-content: space-between;

            padding: 0 35px;

            background: rgba(3,12,23,.8);

            border-bottom:

                1px solid rgba(115,190,255,.16);

        }


        .ship-brand {

            display: flex;

            align-items: center;

            gap: 14px;

        }


        .ship-brand-symbol {

            width: 34px;

            height: 34px;

            display: grid;

            place-items: center;

            border: 1px solid #6dcfff;

            border-radius: 50%;

            color: #8ee6ff;

            font-size: 18px;

            box-shadow:

                0 0 18px rgba(80,190,255,.2);

        }


        .ship-brand-name {

            font-size: 13px;

            letter-spacing: 3px;

            font-weight: 600;

        }


        .ship-brand-model {

            margin-top: 4px;

            color: #6e94b3;

            font-size: 9px;

            letter-spacing: 2px;

        }


        .ship-top-status {

            display: flex;

            align-items: center;

            gap: 8px;

            color: #82e6ba;

            font-size: 10px;

            letter-spacing: 2px;

        }


        .ship-status-dot {

            width: 6px;

            height: 6px;

            border-radius: 50%;

            background: #72edb4;

            box-shadow:

                0 0 10px #72edb4;

        }


        .ship-close-button {

            color: #9cb9d1;

            background: transparent;

            border: 1px solid rgba(120,180,230,.2);

            padding: 9px 15px;

            cursor: pointer;

            font-size: 11px;

            letter-spacing: 1px;

            transition: .2s;

        }


        .ship-close-button:hover {

            color: white;

            background: rgba(80,150,210,.15);

            border-color: #79cfff;

        }


        /* =================================
           MAIN LAYOUT
        ================================= */


        .ship-layout {

            flex: 1;

            min-height: 0;

            display: grid;

            grid-template-columns: 225px 1fr;

        }


        /* =================================
           LEFT NAVIGATION
        ================================= */


        .ship-sidebar {

            padding: 28px 18px;

            background: rgba(3,12,23,.45);

            border-right:

                1px solid rgba(120,190,255,.12);

        }


        .ship-sidebar-label {

            margin: 0 0 20px 10px;

            color: #668ca9;

            font-size: 9px;

            letter-spacing: 3px;

        }


        .ship-room-button {

            width: 100%;

            display: flex;

            align-items: center;

            gap: 13px;

            padding: 15px 12px;

            margin-bottom: 8px;

            text-align: left;

            color: #8faec8;

            background: transparent;

            border: 1px solid transparent;

            cursor: pointer;

            transition: .25s;

        }


        .ship-room-button:hover {

            color: #d9f3ff;

            background: rgba(80,160,220,.08);

        }


        .ship-room-button.is-current {

            color: #a8e8ff;

            background:

                linear-gradient(

                    90deg,

                    rgba(52,145,205,.2),

                    rgba(52,145,205,.04)

                );

            border-color:

                rgba(100,195,255,.25);

        }


        .ship-room-icon {

            width: 30px;

            font-size: 19px;

            text-align: center;

        }


        .ship-room-label {

            display: block;

            font-size: 12px;

            font-weight: 600;

        }


        .ship-room-subtitle {

            display: block;

            margin-top: 4px;

            color: #64849d;

            font-size: 8px;

            letter-spacing: 1px;

        }


        .ship-sidebar-info {

            margin-top: 35px;

            padding: 15px 12px;

            border-top:

                1px solid rgba(120,190,255,.13);

        }


        .ship-sidebar-info-label {

            color: #688ca9;

            font-size: 9px;

            letter-spacing: 2px;

        }


        .ship-sidebar-info-value {

            margin-top: 9px;

            color: #a5e7ff;

            font-size: 12px;

        }


        /* =================================
           CONTENT
        ================================= */


        .ship-content {

            min-width: 0;

            overflow-y: auto;

            padding: 35px 45px;

        }


        .ship-location-heading {

            margin-bottom: 25px;

        }


        .ship-location-english {

            color: #75cfff;

            font-size: 10px;

            letter-spacing: 4px;

        }


        .ship-location-title {

            margin-top: 9px;

            font-size: clamp(24px, 3vw, 34px);

            font-weight: 400;

            letter-spacing: 3px;

        }


        .ship-location-description {

            max-width: 600px;

            margin-top: 12px;

            color: #91abc1;

            font-size: 12px;

            line-height: 1.9;

        }


        /* =================================
           ROOM VISUAL
        ================================= */


        .ship-room-visual {

            position: relative;

            width: 100%;

            height: clamp(210px, 36vh, 360px);

            min-height: 210px;

            overflow: hidden;

            background:

                linear-gradient(

                    145deg,

                    #1a3650,

                    #081625 65%

                );

            border: 1px solid rgba(130,200,255,.2);

            box-shadow:

                0 20px 55px rgba(0,0,0,.25),

                inset 0 0 50px rgba(80,170,255,.06);

            transition: background .3s;

        }


        .ship-room-visual::before {

            content: "";

            position: absolute;

            inset: 0;

            background:

                repeating-linear-gradient(

                    0deg,

                    transparent,

                    transparent 39px,

                    rgba(150,210,255,.025) 40px

                );

            pointer-events: none;

        }


        .ship-room-light {

            position: absolute;

            top: -130px;

            left: 50%;

            width: 450px;

            height: 280px;

            transform: translateX(-50%);

            background:

                radial-gradient(

                    ellipse,

                    rgba(80,180,255,.14),

                    transparent 70%

                );

        }


        .ship-window {

            position: absolute;

            top: 30px;

            right: 10%;

            width: 42%;

            height: 55%;

            overflow: hidden;

            border: 8px solid #263e54;

            border-radius: 48%;

            background:

                radial-gradient(

                    circle at 40% 40%,

                    #173d64,

                    #071321 75%

                );

            box-shadow:

                0 0 30px rgba(70,165,255,.16),

                inset 0 0 20px #000;

        }


        .ship-stars {

            position: absolute;

            inset: 0;

            background-image:

                radial-gradient(

                    1px 1px at 20% 30%,

                    white,

                    transparent

                ),

                radial-gradient(

                    2px 2px at 70% 60%,

                    #8fdfff,

                    transparent

                ),

                radial-gradient(

                    1px 1px at 45% 80%,

                    white,

                    transparent

                ),

                radial-gradient(

                    1px 1px at 85% 20%,

                    white,

                    transparent

                );

            background-size: 120px 100px;

            opacity: .8;

        }


        .ship-planet {

            position: absolute;

            width: 115px;

            height: 115px;

            top: 30%;

            left: 35%;

            border-radius: 50%;

            background:

                radial-gradient(

                    circle at 35% 30%,

                    #c3e9ff,

                    #4d88b5 40%,

                    #142c4c 75%

                );

            box-shadow:

                0 0 35px rgba(100,185,255,.3);

            animation: shipPlanetFloat 8s ease-in-out infinite;

        }


        @keyframes shipPlanetFloat {

            0%,100% {

                transform: translateY(0);

            }

            50% {

                transform: translateY(-7px);

            }

        }


        .ship-floor {

            position: absolute;

            bottom: 0;

            left: 0;

            right: 0;

            height: 25%;

            background:

                linear-gradient(

                    180deg,

                    #203b53,

                    #101e2d

                );

            border-top:

                2px solid rgba(130,205,255,.25);

        }


        .ship-floor::after {

            content: "";

            position: absolute;

            inset: 0;

            background:

                repeating-linear-gradient(

                    90deg,

                    transparent,

                    transparent 95px,

                    rgba(120,190,255,.1) 96px

                );

        }


        /* ROOM OBJECTS */


        .ship-object {

            position: absolute;

            z-index: 3;

            display: none;

        }


        .ship-console {

            bottom: 24%;

            left: 13%;

            width: 28%;

            height: 24%;

            background:

                linear-gradient(

                    160deg,

                    #34546c,

                    #14283c

                );

            border: 2px solid #5c91b3;

            border-radius: 10px 10px 2px 2px;

            box-shadow:

                0 0 25px rgba(65,170,255,.15);

        }


        .ship-console::after {

            content: "SYSTEM ONLINE";

            position: absolute;

            top: 25%;

            left: 10%;

            color: #79e5ff;

            font-size: 8px;

            letter-spacing: 2px;

        }


        .ship-bed {

            bottom: 24%;

            left: 12%;

            width: 42%;

            height: 25%;

            background:

                linear-gradient(

                    160deg,

                    #7599ad,

                    #304b65

                );

            border: 2px solid #a3c7da;

            border-radius: 12px 12px 3px 3px;

        }


        .ship-bed::before {

            content: "";

            position: absolute;

            top: -18px;

            left: 8%;

            width: 40%;

            height: 25px;

            background: #b5d4e3;

            border-radius: 8px;

        }


        .ship-storage-rack {

            bottom: 24%;

            left: 12%;

            width: 65%;

            height: 42%;

            display: none;

            background:

                linear-gradient(

                    90deg,

                    #304b60,

                    #162a3c

                );

            border: 2px solid #63849b;

        }


        .ship-storage-rack::before {

            content: "SUPPLY STORAGE";

            position: absolute;

            top: 15%;

            left: 10%;

            color: #a6e5ff;

            font-size: 10px;

            letter-spacing: 2px;

        }


        .ship-storage-rack::after {

            content: "▣     ▣     ▣";

            position: absolute;

            bottom: 15%;

            left: 10%;

            color: #8fdcff;

            font-size: 23px;

        }


        .ship-telescope {

            bottom: 24%;

            left: 20%;

            width: 12px;

            height: 120px;

            background: #9bbdd0;

            transform: rotate(30deg);

            transform-origin: bottom;

            border-radius: 8px;

            box-shadow: 0 0 15px rgba(100,200,255,.2);

        }


        .ship-telescope::before {

            content: "";

            position: absolute;

            top: -15px;

            left: -15px;

            width: 42px;

            height: 22px;

            border-radius: 5px;

            background: #6a9db8;

        }


        /* ROOM VARIANTS */


        .ship-room-visual[data-room="bridge"] {

            background:

                linear-gradient(

                    140deg,

                    #163653,

                    #071321

                );

        }


        .ship-room-visual[data-room="bridge"] .ship-console {

            display: block;

        }


        .ship-room-visual[data-room="bedroom"] {

            background:

                linear-gradient(

                    140deg,

                    #182e4a,

                    #091321

                );

        }


        .ship-room-visual[data-room="bedroom"] .ship-bed {

            display: block;

        }


        .ship-room-visual[data-room="storage"] {

            background:

                linear-gradient(

                    140deg,

                    #20364b,

                    #0c1827

                );

        }


        .ship-room-visual[data-room="storage"] .ship-storage-rack {

            display: block;

        }


        .ship-room-visual[data-room="observatory"] {

            background:

                linear-gradient(

                    140deg,

                    #111d37,

                    #030817

                );

        }


        .ship-room-visual[data-room="observatory"] .ship-telescope {

            display: block;

        }


        /* =================================
           ROOM CONTROL PANEL
        ================================= */


        .ship-control-panel {

            display: flex;

            align-items: center;

            justify-content: space-between;

            gap: 20px;

            margin-top: 25px;

            padding: 20px 22px;

            background: rgba(30,70,105,.15);

            border: 1px solid rgba(120,190,255,.15);

        }


        .ship-room-state {

            color: #7ca6c5;

            font-size: 9px;

            letter-spacing: 2px;

        }


        .ship-room-state-value {

            margin-top: 8px;

            color: #a5eaff;

            font-size: 13px;

        }


        .ship-action-button {

            min-width: 180px;

            padding: 14px 18px;

            color: #d8f6ff;

            background:

                linear-gradient(

                    135deg,

                    rgba(50,145,205,.3),

                    rgba(40,100,160,.15)

                );

            border: 1px solid rgba(120,210,255,.4);

            cursor: pointer;

            font-size: 11px;

            letter-spacing: 1px;

            transition: .25s;

        }


        .ship-action-button:hover {

            background: rgba(70,175,235,.35);

            box-shadow:

                0 0 20px rgba(80,180,255,.15);

        }


        /* =================================
           FOOTER
        ================================= */


        .ship-footer {

            height: 38px;

            flex-shrink: 0;

            display: flex;

            align-items: center;

            justify-content: space-between;

            padding: 0 25px;

            color: #5e7d98;

            background: rgba(2,9,17,.85);

            border-top:

                1px solid rgba(120,190,255,.12);

            font-size: 9px;

            letter-spacing: 1px;

        }


        /* =================================
           RESPONSIVE
        ================================= */


        @media(max-width:800px) {


            .ship-topbar {

                height: 58px;

                padding: 0 15px;

            }


            .ship-layout {

                grid-template-columns: 1fr;

                grid-template-rows: auto 1fr;

            }


            .ship-sidebar {

                display: flex;

                align-items: center;

                gap: 5px;

                padding: 8px;

                border-right: none;

                border-bottom:

                    1px solid rgba(120,190,255,.12);

                overflow-x: auto;

            }


            .ship-sidebar-label,

            .ship-sidebar-info {

                display: none;

            }


            .ship-room-button {

                min-width: 95px;

                justify-content: center;

                margin: 0;

                padding: 10px 7px;

            }


            .ship-room-icon {

                width: auto;

            }


            .ship-room-subtitle {

                display: none;

            }


            .ship-content {

                padding: 22px 16px;

            }


            .ship-location-title {

                font-size: 25px;

            }


            .ship-room-visual {

                height: 250px;

            }


            .ship-control-panel {

                align-items: stretch;

                flex-direction: column;

            }


            .ship-action-button {

                width: 100%;

            }


            .ship-footer {

                padding: 0 12px;

                font-size: 8px;

            }

        }


        @media(max-width:420px) {


            .ship-brand-name {

                font-size: 10px;

            }


            .ship-brand-model {

                font-size: 7px;

            }


            .ship-top-status {

                font-size: 8px;

            }


            .ship-close-button {

                padding: 7px;

                font-size: 9px;

            }


            .ship-room-visual {

                height: 210px;

            }

        }


        `;


        document.head.appendChild(style);

    },


    /* =====================================
       06. CREATE SCREEN
    ===================================== */


    createScreen() {


        let screen = document.querySelector(

            '[data-screen="spaceship"]'

        );


        if (!screen) {


            screen = document.createElement("section");


            screen.dataset.screen = "spaceship";


            screen.className = "spaceship-screen";


            const root = document.querySelector(

                "#gameRoot"

            ) || document.body;


            root.appendChild(screen);

        }


        screen.classList.add("spaceship-screen");


        this.screen = screen;


        const app = document.createElement("div");


        app.className = "spaceship-app";


        app.innerHTML = `


            <!-- TOP BAR -->


            <header class="ship-topbar">


                <div class="ship-brand">


                    <div class="ship-brand-symbol">

                        ✦

                    </div>


                    <div>

                        <div class="ship-brand-name">

                            ORION

                        </div>


                        <div class="ship-brand-model">

                            DEEP SPACE VESSEL / DEV-01

                        </div>

                    </div>


                </div>


                <div class="ship-top-status">

                    <span class="ship-status-dot"></span>

                    ALL SYSTEMS NOMINAL

                </div>


                <button

                    class="ship-close-button"

                    data-ship-action="close"

                >

                    EXIT ✕

                </button>


            </header>


            <!-- MAIN LAYOUT -->


            <main class="ship-layout">


                <!-- SIDEBAR -->


                <aside class="ship-sidebar">


                    <div class="ship-sidebar-label">

                        SHIP LOCATIONS

                    </div>


                    <nav

                        class="ship-room-navigation"

                        id="shipRoomNavigation"

                    ></nav>


                    <div class="ship-sidebar-info">


                        <div class="ship-sidebar-info-label">

                            CURRENT LOCATION

                        </div>


                        <div

                            class="ship-sidebar-info-value"

                            id="shipCurrentLocation"

                        >

                            COMMAND BRIDGE

                        </div>


                    </div>


                </aside>


                <!-- CONTENT -->


                <section class="ship-content">


                    <div class="ship-location-heading">


                        <div

                            class="ship-location-english"

                            id="shipRoomEnglish"

                        ></div>


                        <div

                            class="ship-location-title"

                            id="shipRoomTitle"

                        ></div>


                        <div

                            class="ship-location-description"

                            id="shipRoomDescription"

                        ></div>


                    </div>


                    <!-- ROOM VISUAL -->


                    <div

                        class="ship-room-visual"

                        id="shipRoomVisual"

                    >


                        <div class="ship-room-light"></div>


                        <div class="ship-window">


                            <div class="ship-stars"></div>


                            <div class="ship-planet"></div>


                        </div>


                        <div class="ship-console"></div>


                        <div class="ship-bed"></div>


                        <div class="ship-storage-rack"></div>


                        <div class="ship-telescope"></div>


                        <div class="ship-floor"></div>


                    </div>


                    <!-- CONTROL PANEL -->


                    <div class="ship-control-panel">


                        <div>


                            <div class="ship-room-state">

                                ROOM STATUS

                            </div>


                            <div

                                class="ship-room-state-value"

                                id="shipRoomStatus"

                            ></div>


                        </div>


                        <div

                            id="shipRoomActions"

                        ></div>


                    </div>


                </section>


            </main>


            <!-- FOOTER -->


            <footer class="ship-footer">


                <span>

                    ORION SPACECRAFT SYSTEM

                </span>


                <span id="shipVisitCount">

                    TOTAL VISITS : 0

                </span>


                <span>

                    DEEP SPACE EXPLORATION

                </span>


            </footer>


        </div>


        `;


        screen.appendChild(app);


        this.app = app;

    },


    /* =====================================
       07. CACHE ELEMENTS
    ===================================== */


    cacheElements() {


        this.roomVisual = this.app.querySelector(

            "#shipRoomVisual"

        );


        this.roomTitle = this.app.querySelector(

            "#shipRoomTitle"

        );


        this.roomDescription = this.app.querySelector(

            "#shipRoomDescription"

        );


        this.roomStatus = this.app.querySelector(

            "#shipRoomStatus"

        );


        this.roomNavigation = this.app.querySelector(

            "#shipRoomNavigation"

        );


        this.roomActions = this.app.querySelector(

            "#shipRoomActions"

        );

    },


    /* =====================================
       08. EVENT SYSTEM
    ===================================== */


    bindEvents() {


        BTS.events.on(

            "bts:spaceshipunlock",

            () => this.unlock()

        );


        BTS.events.on(

            "bts:spaceshipopen",

            () => this.open()

        );


        BTS.events.on(

            "bts:spaceshipclose",

            () => this.close()

        );


        BTS.events.on(

            "bts:reset",

            () => this.reset()

        );


        BTS.events.on(

            "bts:save",

            () => this.save()

        );


        BTS.events.on(

            "bts:loaded",

            data => {


                if (data.gameData?.spaceship) {


                    this.restore(

                        data.gameData.spaceship

                    );

                }

            }

        );


        BTS.events.on(

            "bts:continue",

            () => {


                const saved = BTS.save.read();


                if (saved?.gameData?.spaceship) {


                    this.restore(

                        saved.gameData.spaceship

                    );

                }

            }

        );


        this.app.addEventListener(

            "click",

            event => {


                const roomButton = event.target.closest(

                    "[data-ship-room]"

                );


                if (roomButton) {


                    this.moveTo(

                        roomButton.dataset.shipRoom

                    );


                    return;

                }


                const actionButton = event.target.closest(

                    "[data-ship-action]"

                );


                if (!actionButton) return;


                this.handleAction(

                    actionButton.dataset.shipAction

                );

            }

        );

    },


    /* =====================================
       09. UNLOCK SHIP
    ===================================== */


    unlock() {


        ShipState.unlocked = true;


        this.save();


        BTS.ui.notify(

            "우주선 ORION의 모든 시설이 활성화되었습니다.",

            "success"

        );


        BTS.events.emit(

            "bts:spaceshipunlocked"

        );

    },


    /* =====================================
       10. OPEN SPACESHIP
    ===================================== */


    open(options = {}) {


        if (

            !ShipState.unlocked &&

            !options.force

        ) {


            BTS.ui.notify(

                "아직 우주선에 접근할 수 없습니다.",

                "warning"

            );


            return false;

        }


        ShipState.returnScene =

            BTS.app.currentScene;


        ShipState.active = true;


        this.render();


        BTS.screen.show("spaceship");


        BTS.events.emit(

            "bts:spaceshipentered",

            {

                room: ShipState.currentRoom

            }

        );


        return true;

    },


    /* =====================================
       11. CLOSE SPACESHIP
    ===================================== */


    close() {


        if (!ShipState.active) return;


        ShipState.active = false;


        const returnScene =

            ShipState.returnScene;


        ShipState.returnScene = null;


        if (

            returnScene &&

            document.querySelector(

                `[data-screen="${returnScene}"]`

            )

        ) {


            BTS.screen.show(returnScene);

        }


        BTS.events.emit(

            "bts:spaceshipexited"

        );

    },


    /* =====================================
       12. ROOM NAVIGATION
    ===================================== */


    moveTo(roomId) {


        const room = SHIP_ROOMS[roomId];


        if (!room) return false;


        if (!ShipState.active) return false;


        if (ShipState.currentRoom === roomId) {

            return false;

        }


        ShipState.previousRoom =

            ShipState.currentRoom;


        ShipState.currentRoom = roomId;


        ShipState.visits[roomId]++;


        ShipState.totalVisits++;


        this.render();


        BTS.events.emit(

            "bts:roomchange",

            {

                previousRoom: ShipState.previousRoom,

                currentRoom: roomId,

                room

            }

        );


        BTS.effect.vibrate(15);


        return true;

    },


    /* =====================================
       13. ROOM RENDER
    ===================================== */


    render() {


        const room =

            SHIP_ROOMS[ShipState.currentRoom];


        if (!room) return;


        this.roomVisual.dataset.room = room.id;


        this.roomTitle.textContent = room.name;


        this.roomDescription.textContent =

            room.description;


        this.roomStatus.textContent =

            room.status;


        this.app.querySelector(

            "#shipRoomEnglish"

        ).textContent = room.english;


        this.app.querySelector(

            "#shipCurrentLocation"

        ).textContent = room.english;


        this.app.querySelector(

            "#shipVisitCount"

        ).textContent =

            `TOTAL VISITS : ${ShipState.totalVisits}`;


        this.renderNavigation();


        this.renderActions();

    },


    /* =====================================
       14. NAVIGATION RENDER
    ===================================== */


    renderNavigation() {


        this.roomNavigation.innerHTML = "";


        Object.values(SHIP_ROOMS).forEach(room => {


            const button = document.createElement("button");


            button.className =

                "ship-room-button";


            if (

                room.id === ShipState.currentRoom

            ) {

                button.classList.add("is-current");

            }


            button.dataset.shipRoom = room.id;


            button.innerHTML = `


                <span class="ship-room-icon">

                    ${room.icon}

                </span>


                <span>


                    <span class="ship-room-label">

                        ${room.name}

                    </span>


                    <span class="ship-room-subtitle">

                        ${room.english}

                    </span>


                </span>


            `;


            this.roomNavigation.appendChild(button);

        });

    },


    /* =====================================
       15. ACTION RENDER
    ===================================== */


    renderActions() {


        const room =

            SHIP_ROOMS[ShipState.currentRoom];


        this.roomActions.innerHTML = "";


        room.actions.forEach(action => {


            const button = document.createElement("button");


            button.className =

                "ship-action-button";


            button.dataset.shipAction = action.id;


            button.textContent =

                `${action.icon}  ${action.label}`;


            this.roomActions.appendChild(button);

        });

    },


    /* =====================================
       16. ACTION HANDLER
    ===================================== */


    handleAction(action) {


        switch (action) {


            case "close":

                this.close();

                break;


            case "sleep":

                this.startSleep();

                break;


            case "open-storage":

                this.openFoodStorage();

                break;


            case "telescope":

                this.openTelescope();

                break;


            case "ship-status":

                this.showShipStatus();

                break;

        }

    },


    /* =====================================
       17. BEDROOM INTERACTION
    ===================================== */


    startSleep() {


        if (!BTS.survival) {


            BTS.ui.notify(

                "생존 시스템이 연결되지 않았습니다.",

                "error"

            );


            return;

        }


        const result = BTS.survival.sleep();


        if (result) {


            BTS.events.emit(

                "bts:spaceshipsleep",

                {

                    room: "bedroom"

                }

            );

        }

    },


    /* =====================================
       18. FOOD STORAGE INTERACTION
    ===================================== */


    openFoodStorage() {


        if (!BTS.survival) {


            BTS.ui.notify(

                "식품 저장 시스템을 찾을 수 없습니다.",

                "error"

            );


            return;

        }


        BTS.survival.openStorage();


        BTS.events.emit(

            "bts:spaceshipstorage",

            {

                room: "storage"

            }

        );

    },


    /* =====================================
       19. TELESCOPE INTERACTION
    ===================================== */


    openTelescope() {


        BTS.events.emit(

            "bts:opentelescope",

            {

                source: "spaceship",

                room: "observatory"

            }

        );


        if (

            BTS.telescope &&

            typeof BTS.telescope.open === "function"

        ) {


            BTS.telescope.open();


        }

        else {


            BTS.ui.notify(

                "망원경 관측 시스템을 준비하고 있습니다.",

                "info"

            );

        }

    },


    /* =====================================
       20. SHIP STATUS
    ===================================== */


    showShipStatus() {


        const survival = BTS.survival

            ? BTS.survival.getState()

            : null;


        if (!survival) {


            BTS.ui.notify(

                "우주선 상태를 확인할 수 없습니다.",

                "error"

            );


            return;

        }


        BTS.ui.notify(

            `DEV 상태 - 체력 ${Math.round(survival.health)} / 배고픔 ${Math.round(survival.hunger)} / 피로도 ${Math.round(survival.fatigue)}`,

            "info",

            4500

        );


    },


    /* =====================================
       21. RESET
    ===================================== */


    reset() {


        ShipState.unlocked = false;


        ShipState.currentRoom =

            SHIP_CONFIG.initialRoom;


        ShipState.previousRoom = null;


        ShipState.returnScene = null;


        ShipState.visits = {

            bridge: 0,

            bedroom: 0,

            storage: 0,

            observatory: 0

        };


        ShipState.totalVisits = 0;


        ShipState.active = false;


        this.render();

    },


    /* =====================================
       22. SERIALIZE
    ===================================== */


    serialize() {


        return {

            unlocked: ShipState.unlocked,

            currentRoom: ShipState.currentRoom,

            visits: {

                ...ShipState.visits

            },

            totalVisits: ShipState.totalVisits

        };

    },


    /* =====================================
       23. SAVE
    ===================================== */


    save() {


        try {


            let existingGameData = {};


            const raw = localStorage.getItem(

                BTS.config.saveKey

            );


            if (raw) {


                const parsed = JSON.parse(raw);


                existingGameData =

                    parsed.gameData || {};

            }


            return BTS.save.write({

                ...existingGameData,

                [SHIP_CONFIG.saveKey]: this.serialize()

            });

        }


        catch (error) {


            console.error(

                "SPACESHIP SAVE ERROR",

                error

            );


            return false;

        }

    },


    /* =====================================
       24. RESTORE
    ===================================== */


    restore(data) {


        if (!data) return false;


        ShipState.unlocked =

            Boolean(data.unlocked);


        ShipState.currentRoom =

            SHIP_ROOMS[data.currentRoom]

                ? data.currentRoom

                : SHIP_CONFIG.initialRoom;


        ShipState.visits = {

            ...ShipState.visits,

            ...(data.visits || {})

        };


        Object.keys(ShipState.visits).forEach(id => {


            const value = Number(

                ShipState.visits[id]

            );


            ShipState.visits[id] =

                Number.isInteger(value)

                    ? Math.max(0, value)

                    : 0;

        });


        ShipState.totalVisits =

            Object.values(

                ShipState.visits

            ).reduce(

                (total, value) => total + value,

                0

            );


        this.render();


        return true;

    },


    /* =====================================
       25. GET STATE
    ===================================== */


    getState() {


        return {

            name: SHIP_CONFIG.name,

            model: SHIP_CONFIG.model,

            unlocked: ShipState.unlocked,

            currentRoom: ShipState.currentRoom,

            previousRoom: ShipState.previousRoom,

            totalVisits: ShipState.totalVisits,

            visits: {

                ...ShipState.visits

            },

            active: ShipState.active

        };

    }

};


/* =========================================
   26. GLOBAL API
========================================= */


window.SpaceshipManager = SpaceshipManager;


BTS.spaceship = {


    open: options =>

        SpaceshipManager.open(options),


    close: () =>

        SpaceshipManager.close(),


    unlock: () =>

        SpaceshipManager.unlock(),


    moveTo: room =>

        SpaceshipManager.moveTo(room),


    getState: () =>

        SpaceshipManager.getState(),


    save: () =>

        SpaceshipManager.save(),


    restore: data =>

        SpaceshipManager.restore(data)

};


/* =========================================
   27. INITIALIZE
========================================= */


if (document.readyState === "loading") {


    document.addEventListener(

        "DOMContentLoaded",

        () => SpaceshipManager.init()

    );

}

else {


    SpaceshipManager.init();

}


/* =========================================
   END OF SPACESHIP.JS
========================================= */


})();