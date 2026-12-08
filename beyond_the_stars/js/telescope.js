/* =========================================
   BEYOND THE STARS
   DEEP SPACE OBSERVATION SYSTEM

   Version : 1.0
   STEP    : 15

   Features:
   - Telescope Interface
   - Deep Space Exploration
   - Mouse / Touch Control
   - Celestial Target Detection
   - Focus Lock System
   - Scanning System
   - Celestial Collection
   - Discovery Progress
   - Earth Signal Detection
   - Save / Load Integration
========================================= */


(() => {

"use strict";


/* =========================================
   01. CONFIGURATION
========================================= */


const TELESCOPE_CONFIG = {

    name: "DEEP SPACE OBSERVATORY",

    totalTargets: 8,

    scanDuration: 2.5,

    saveKey: "telescope",

    targetLockDistance: 35,

    mobileControl: true,

    animationSpeed: 1

};


/* =========================================
   02. CELESTIAL DATABASE
========================================= */


const CELESTIAL_DATABASE = [

    {

        id: "lumen",

        name: "루멘",

        english: "LUMEN",

        type: "항성",

        description:

            "푸른빛을 발산하는 젊은 항성입니다. " +
            "강력한 에너지를 지속적으로 방출하고 있습니다.",

        distance: "4.2 LY",

        difficulty: 1,

        x: 0.22,

        y: 0.30,

        color: "#9ceaff"

    },

    {

        id: "velora",

        name: "벨로라",

        english: "VELORA",

        type: "행성",

        description:

            "두꺼운 대기를 가진 암석형 행성입니다. " +
            "표면에는 거대한 협곡이 존재합니다.",

        distance: "12.8 LY",

        difficulty: 2,

        x: 0.76,

        y: 0.25,

        color: "#d69cff"

    },

    {

        id: "aurelia",

        name: "아우렐리아",

        english: "AURELIA",

        type: "가스 행성",

        description:

            "거대한 고리 구조를 가진 가스 행성입니다. " +
            "대기에서는 강력한 폭풍이 관측됩니다.",

        distance: "18.6 LY",

        difficulty: 3,

        x: 0.66,

        y: 0.70,

        color: "#e8bd8b"

    },

    {

        id: "nyx",

        name: "닉스",

        english: "NYX",

        type: "암석 행성",

        description:

            "빛이 거의 도달하지 않는 어두운 행성입니다. " +
            "표면 온도가 매우 낮습니다.",

        distance: "25.1 LY",

        difficulty: 3,

        x: 0.18,

        y: 0.76,

        color: "#91a9ff"

    },

    {

        id: "orion",

        name: "오리온 성운",

        english: "ORION NEBULA",

        type: "성운",

        description:

            "다양한 가스와 먼지로 이루어진 거대한 성운입니다. " +
            "새로운 별들이 탄생하는 영역입니다.",

        distance: "31.4 LY",

        difficulty: 4,

        x: 0.48,

        y: 0.18,

        color: "#ff9fd4"

    },

    {

        id: "seraph",

        name: "세라프",

        english: "SERAPH",

        type: "쌍성계",

        description:

            "서로의 중력에 영향을 주며 공전하는 두 개의 항성입니다. " +
            "독특한 빛의 변화를 보입니다.",

        distance: "46.7 LY",

        difficulty: 4,

        x: 0.84,

        y: 0.52,

        color: "#ffe5a1"

    },

    {

        id: "elysium",

        name: "엘리시움",

        english: "ELYSIUM",

        type: "은하",

        description:

            "수많은 별들이 모여 형성된 거대한 나선 은하입니다. " +
            "중심부에서 강력한 빛이 관측됩니다.",

        distance: "82.3 LY",

        difficulty: 5,

        x: 0.37,

        y: 0.85,

        color: "#bcaaff"

    },

    {

        id: "abyss",

        name: "어비스",

        english: "ABYSS",

        type: "미확인 천체",

        description:

            "기존의 천체 분류로 설명하기 어려운 미확인 천체입니다. " +
            "내부에서 특이한 에너지 신호가 감지됩니다.",

        distance: "UNKNOWN",

        difficulty: 5,

        x: 0.89,

        y: 0.87,

        color: "#8eeaff"

    }

];


/* =========================================
   03. TELESCOPE STATE
========================================= */


const TelescopeState = {

    active: false,

    returnScene: null,

    discovered: [],

    currentTarget: null,

    locked: false,

    scanning: false,

    scanProgress: 0,

    collectionComplete: false,

    earthSignalTriggered: false,

    earthSignalConfirmed: false,

    totalScans: 0

};


/* =========================================
   04. TELESCOPE MANAGER
========================================= */


const TelescopeManager = {


    initialized: false,

    screen: null,

    app: null,

    canvas: null,

    ctx: null,

    viewWidth: 0,

    viewHeight: 0,

    rafId: null,

    lastFrame: 0,

    aim: {

        x: 0,

        y: 0,

        active: false

    },

    locked: false,

    scanning: false,

    scanProgress: 0,

    lastHUD: "",


    /* =====================================
       INITIALIZE
    ===================================== */


    init() {


        if (this.initialized) return;


        if (!window.BTS) {

            console.error(

                "TELESCOPE: BTS SYSTEM NOT FOUND"

            );

            return;

        }


        this.initialized = true;


        this.injectStyles();


        this.createScreen();


        this.cacheElements();


        this.bindEvents();


        this.loadSaved();


        this.resizeCanvas();


        this.render();


        console.log(

            "BEYOND THE STARS : TELESCOPE SYSTEM READY"

        );

    },


    /* =====================================
       05. STYLE SYSTEM
    ===================================== */


    injectStyles() {


        if (

            document.querySelector("#telescopeStyles")

        ) return;


        const style = document.createElement("style");


        style.id = "telescopeStyles";


        style.textContent = `


        /* =================================
           MAIN SCREEN
        ================================= */


        .telescope-screen {

            position: fixed;

            inset: 0;

            z-index: 150;

            display: none;

            overflow: hidden;

            color: #e5f5ff;

            background: #030914;

            font-family:

                "Segoe UI",

                Arial,

                sans-serif;

        }


        .telescope-screen.active,

        .telescope-screen.is-active {

            display: flex;

        }


        .telescope-app {

            width: 100%;

            height: 100%;

            display: flex;

            flex-direction: column;

        }


        /* =================================
           HEADER
        ================================= */


        .tel-header {

            height: 65px;

            flex-shrink: 0;

            display: flex;

            align-items: center;

            justify-content: space-between;

            padding: 0 28px;

            background: rgba(5,14,27,.95);

            border-bottom:

                1px solid rgba(110,190,255,.2);

        }


        .tel-brand {

            display: flex;

            align-items: center;

            gap: 13px;

        }


        .tel-logo {

            width: 36px;

            height: 36px;

            display: grid;

            place-items: center;

            border: 1px solid #7adfff;

            border-radius: 50%;

            color: #9ceaff;

            font-size: 19px;

            box-shadow:

                0 0 20px rgba(90,190,255,.2);

        }


        .tel-brand-title {

            font-size: 12px;

            letter-spacing: 3px;

        }


        .tel-brand-subtitle {

            margin-top: 4px;

            color: #6e92ae;

            font-size: 8px;

            letter-spacing: 2px;

        }


        .tel-header-status {

            color: #83e7bd;

            font-size: 10px;

            letter-spacing: 2px;

        }


        .tel-exit {

            padding: 9px 15px;

            color: #a9c4d9;

            background: transparent;

            border: 1px solid rgba(120,190,255,.25);

            cursor: pointer;

        }


        .tel-exit:hover {

            color: white;

            border-color: #8eeaff;

        }


        /* =================================
           MAIN LAYOUT
        ================================= */


        .tel-main {

            flex: 1;

            min-height: 0;

            display: grid;

            grid-template-columns: 270px 1fr;

        }


        /* =================================
           LEFT PANEL
        ================================= */


        .tel-sidebar {

            padding: 30px 22px;

            overflow-y: auto;

            background: rgba(5,15,28,.75);

            border-right:

                1px solid rgba(110,190,255,.15);

        }


        .tel-section-label {

            margin-bottom: 17px;

            color: #6d99b8;

            font-size: 9px;

            letter-spacing: 3px;

        }


        .tel-signal-card {

            padding: 18px 15px;

            margin-bottom: 22px;

            background: rgba(40,100,145,.12);

            border: 1px solid rgba(100,180,230,.18);

        }


        .tel-signal-status {

            color: #80dfff;

            font-size: 11px;

            letter-spacing: 2px;

        }


        .tel-signal-name {

            margin-top: 12px;

            font-size: 19px;

            font-weight: 300;

        }


        .tel-signal-description {

            margin-top: 12px;

            color: #8ca9c0;

            font-size: 11px;

            line-height: 1.8;

        }


        .tel-signal-vector {

            margin-top: 18px;

            padding-top: 13px;

            color: #8de2ff;

            border-top:

                1px solid rgba(110,190,255,.15);

            font-size: 10px;

            letter-spacing: 1px;

        }


        /* =================================
           COLLECTION
        ================================= */


        .tel-collection-header {

            display: flex;

            justify-content: space-between;

            align-items: center;

            margin-bottom: 12px;

        }


        .tel-collection-count {

            color: #9be7ff;

            font-size: 12px;

        }


        .tel-progress-track {

            width: 100%;

            height: 5px;

            overflow: hidden;

            background: #182c40;

            border-radius: 5px;

        }


        .tel-progress-fill {

            width: 0%;

            height: 100%;

            background:

                linear-gradient(

                    90deg,

                    #399bcf,

                    #9beaff

                );

            box-shadow:

                0 0 12px rgba(100,210,255,.5);

            transition: width .3s;

        }


        .tel-progress-text {

            margin-top: 9px;

            color: #7294ae;

            font-size: 9px;

            text-align: right;

        }


        .tel-discovery-list {

            display: flex;

            flex-direction: column;

            gap: 7px;

            margin-top: 22px;

        }


        .tel-discovery-item {

            display: flex;

            align-items: center;

            justify-content: space-between;

            padding: 10px 11px;

            color: #5d7990;

            background: rgba(30,65,95,.12);

            border: 1px solid rgba(100,150,190,.08);

            font-size: 10px;

        }


        .tel-discovery-item.found {

            color: #b5eaff;

            border-color: rgba(90,190,240,.2);

            background: rgba(50,120,170,.13);

        }


        .tel-discovery-check {

            color: #83e7bd;

        }


        /* =================================
           OBSERVATION AREA
        ================================= */


        .tel-observation {

            min-width: 0;

            display: flex;

            flex-direction: column;

            padding: 25px 30px;

        }


        .tel-observation-heading {

            display: flex;

            align-items: center;

            justify-content: space-between;

            margin-bottom: 17px;

        }


        .tel-observation-title {

            font-size: 16px;

            font-weight: 400;

            letter-spacing: 3px;

        }


        .tel-observation-subtitle {

            margin-top: 5px;

            color: #678ca8;

            font-size: 9px;

            letter-spacing: 2px;

        }


        .tel-coordinates {

            color: #79bde1;

            font-size: 10px;

            letter-spacing: 1px;

        }


        /* =================================
           CANVAS
        ================================= */


        .tel-view-container {

            position: relative;

            flex: 1;

            min-height: 220px;

            overflow: hidden;

            background: #030817;

            border: 1px solid rgba(110,190,255,.25);

            box-shadow:

                0 0 40px rgba(20,100,170,.1),

                inset 0 0 40px rgba(30,100,180,.1);

        }


        .tel-canvas {

            width: 100%;

            height: 100%;

            display: block;

            cursor: crosshair;

            touch-action: none;

        }


        .tel-view-overlay {

            position: absolute;

            inset: 0;

            pointer-events: none;

            background:

                repeating-linear-gradient(

                    0deg,

                    transparent,

                    transparent 3px,

                    rgba(100,180,255,.015) 4px

                );

        }


        .tel-view-corner {

            position: absolute;

            width: 22px;

            height: 22px;

            border-color: rgba(125,220,255,.6);

            border-style: solid;

            pointer-events: none;

        }


        .tel-view-corner.tl {

            top: 10px;

            left: 10px;

            border-width: 1px 0 0 1px;

        }


        .tel-view-corner.tr {

            top: 10px;

            right: 10px;

            border-width: 1px 1px 0 0;

        }


        .tel-view-corner.bl {

            bottom: 10px;

            left: 10px;

            border-width: 0 0 1px 1px;

        }


        .tel-view-corner.br {

            bottom: 10px;

            right: 10px;

            border-width: 0 1px 1px 0;

        }


        .tel-view-label {

            position: absolute;

            top: 20px;

            left: 25px;

            color: rgba(150,220,255,.65);

            font-size: 9px;

            letter-spacing: 2px;

            pointer-events: none;

        }


        .tel-view-footer {

            position: absolute;

            bottom: 20px;

            left: 25px;

            color: rgba(150,220,255,.55);

            font-size: 9px;

            letter-spacing: 1px;

            pointer-events: none;

        }


        /* =================================
           CONTROL PANEL
        ================================= */


        .tel-control-panel {

            display: flex;

            align-items: center;

            justify-content: space-between;

            gap: 20px;

            padding: 20px 0 5px;

        }


        .tel-control-info {

            color: #7595ad;

            font-size: 10px;

            line-height: 1.8;

        }


        .tel-control-info strong {

            color: #9ceaff;

            font-weight: 400;

        }


        .tel-scan-button {

            min-width: 190px;

            padding: 15px 20px;

            color: #e1f8ff;

            background:

                linear-gradient(

                    135deg,

                    rgba(50,145,205,.35),

                    rgba(25,85,140,.2)

                );

            border: 1px solid rgba(110,210,255,.5);

            cursor: pointer;

            font-size: 11px;

            letter-spacing: 2px;

            transition: .2s;

        }


        .tel-scan-button:hover:not(:disabled) {

            background: rgba(65,165,220,.35);

            box-shadow:

                0 0 22px rgba(70,180,255,.2);

        }


        .tel-scan-button:disabled {

            color: #607a91;

            background: rgba(30,50,70,.3);

            border-color: rgba(100,140,170,.15);

            cursor: not-allowed;

        }


        .tel-scan-progress {

            height: 3px;

            margin-top: 12px;

            overflow: hidden;

            background: #172c40;

        }


        .tel-scan-progress-fill {

            width: 0%;

            height: 100%;

            background: #8eeaff;

            transition: width .08s linear;

        }


        /* =================================
           EARTH SIGNAL
        ================================= */


        .tel-earth-signal {

            position: absolute;

            inset: 0;

            z-index: 10;

            display: none;

            align-items: center;

            justify-content: center;

            padding: 20px;

            background: rgba(1,7,16,.88);

            backdrop-filter: blur(10px);

        }


        .tel-earth-signal.is-visible {

            display: flex;

        }


        .tel-earth-card {

            width: min(430px, 100%);

            padding: 35px 25px;

            text-align: center;

            background:

                linear-gradient(

                    145deg,

                    #112b43,

                    #071321

                );

            border: 1px solid rgba(120,220,255,.4);

            box-shadow:

                0 0 60px rgba(70,170,255,.15);

        }


        .tel-earth-symbol {

            color: #9ceaff;

            font-size: 48px;

            animation: telEarthPulse 3s infinite;

        }


        @keyframes telEarthPulse {

            0%,100% {

                opacity: .7;

                transform: scale(1);

            }

            50% {

                opacity: 1;

                transform: scale(1.1);

            }

        }


        .tel-earth-title {

            margin-top: 20px;

            color: #a9eaff;

            font-size: 19px;

            letter-spacing: 3px;

        }


        .tel-earth-description {

            margin: 18px 0 25px;

            color: #9bb6ca;

            font-size: 12px;

            line-height: 2;

        }


        .tel-earth-button {

            padding: 13px 25px;

            color: #e4f9ff;

            background: rgba(60,155,205,.25);

            border: 1px solid #82dfff;

            cursor: pointer;

            letter-spacing: 2px;

        }


        /* =================================
           FOOTER
        ================================= */


        .tel-footer {

            height: 35px;

            flex-shrink: 0;

            display: flex;

            align-items: center;

            justify-content: space-between;

            padding: 0 25px;

            color: #58758e;

            background: #030a13;

            border-top:

                1px solid rgba(100,180,255,.12);

            font-size: 9px;

            letter-spacing: 1px;

        }


        /* =================================
           MOBILE
        ================================= */


        @media(max-width:850px) {


            .tel-main {

                grid-template-columns: 1fr;

                grid-template-rows: auto 1fr;

            }


            .tel-sidebar {

                display: grid;

                grid-template-columns: 1fr 1fr;

                gap: 12px;

                padding: 12px;

                border-right: none;

                border-bottom:

                    1px solid rgba(110,190,255,.15);

            }


            .tel-section-label {

                margin-bottom: 8px;

            }


            .tel-signal-card {

                margin: 0;

                padding: 10px;

            }


            .tel-signal-name {

                margin-top: 6px;

                font-size: 15px;

            }


            .tel-signal-description {

                display: none;

            }


            .tel-signal-vector {

                margin-top: 8px;

                padding-top: 7px;

            }


            .tel-discovery-list {

                display: grid;

                grid-template-columns: 1fr 1fr;

                gap: 4px;

                margin-top: 8px;

            }


            .tel-discovery-item {

                padding: 6px;

                font-size: 9px;

            }


            .tel-observation {

                padding: 15px;

            }


            .tel-view-container {

                min-height: 200px;

            }


        }


        @media(max-width:500px) {


            .tel-header {

                height: 52px;

                padding: 0 10px;

            }


            .tel-brand-title {

                font-size: 10px;

            }


            .tel-brand-subtitle {

                font-size: 7px;

            }


            .tel-header-status {

                display: none;

            }


            .tel-exit {

                padding: 7px;

                font-size: 10px;

            }


            .tel-sidebar {

                padding: 8px;

                gap: 8px;

            }


            .tel-signal-card {

                padding: 8px;

            }


            .tel-signal-status {

                font-size: 9px;

            }


            .tel-signal-name {

                font-size: 13px;

            }


            .tel-observation {

                padding: 10px;

            }


            .tel-observation-title {

                font-size: 12px;

            }


            .tel-observation-subtitle {

                font-size: 7px;

            }


            .tel-coordinates {

                font-size: 8px;

            }


            .tel-control-panel {

                flex-direction: column;

                align-items: stretch;

                gap: 10px;

            }


            .tel-scan-button {

                width: 100%;

            }


            .tel-footer {

                padding: 0 8px;

                font-size: 7px;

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

            '[data-screen="telescope"]'

        );


        if (!screen) {


            screen = document.createElement("section");


            screen.dataset.screen = "telescope";


            const root = document.querySelector(

                "#gameRoot"

            ) || document.body;


            root.appendChild(screen);

        }


        screen.className = "telescope-screen";


        screen.innerHTML = "";


        this.screen = screen;


        this.app = document.createElement("div");


        this.app.className = "telescope-app";


        this.app.innerHTML = `


            <!-- HEADER -->


            <header class="tel-header">


                <div class="tel-brand">


                    <div class="tel-logo">

                        ✦

                    </div>


                    <div>


                        <div class="tel-brand-title">

                            DEEP SPACE OBSERVATORY

                        </div>


                        <div class="tel-brand-subtitle">

                            ORION / OPTICAL SYSTEM

                        </div>


                    </div>


                </div>


                <div class="tel-header-status">

                    ● OBSERVATION ONLINE

                </div>


                <button

                    class="tel-exit"

                    data-telescope-action="close"

                >

                    EXIT ✕

                </button>


            </header>


            <!-- MAIN -->


            <main class="tel-main">


                <!-- SIDEBAR -->


                <aside class="tel-sidebar">


                    <div>


                        <div class="tel-section-label">

                            TARGET SIGNAL

                        </div>


                        <div class="tel-signal-card">


                            <div

                                class="tel-signal-status"

                                id="telSignalStatus"

                            >

                                SEARCHING...

                            </div>


                            <div

                                class="tel-signal-name"

                                id="telSignalName"

                            >

                                UNKNOWN SIGNAL

                            </div>


                            <div

                                class="tel-signal-description"

                                id="telSignalDescription"

                            >

                                미확인 천체의 신호를 탐색하고 있습니다.

                            </div>


                            <div

                                class="tel-signal-vector"

                                id="telSignalVector"

                            >

                                SIGNAL VECTOR : SCANNING

                            </div>


                        </div>


                    </div>


                    <div>


                        <div class="tel-collection-header">


                            <div class="tel-section-label">

                                CELESTIAL DATABASE

                            </div>


                            <div

                                class="tel-collection-count"

                                id="telCollectionCount"

                            >

                                0 / 8

                            </div>


                        </div>


                        <div class="tel-progress-track">


                            <div

                                class="tel-progress-fill"

                                id="telProgressFill"

                            ></div>


                        </div>


                        <div

                            class="tel-progress-text"

                            id="telProgressText"

                        >

                            COLLECTION 0%

                        </div>


                        <div

                            class="tel-discovery-list"

                            id="telDiscoveryList"

                        ></div>


                    </div>


                </aside>


                <!-- OBSERVATION -->


                <section class="tel-observation">


                    <div class="tel-observation-heading">


                        <div>


                            <div class="tel-observation-title">

                                DEEP SPACE SCANNER

                            </div>


                            <div class="tel-observation-subtitle">

                                MANUAL CELESTIAL SEARCH SYSTEM

                            </div>


                        </div>


                        <div

                            class="tel-coordinates"

                            id="telCoordinates"

                        >

                            X : 000 / Y : 000

                        </div>


                    </div>


                    <!-- CANVAS -->


                    <div class="tel-view-container">


                        <canvas

                            class="tel-canvas"

                            id="telescopeCanvas"

                        ></canvas>


                        <div class="tel-view-overlay"></div>


                        <div class="tel-view-corner tl"></div>

                        <div class="tel-view-corner tr"></div>

                        <div class="tel-view-corner bl"></div>

                        <div class="tel-view-corner br"></div>


                        <div class="tel-view-label">

                            OPTICAL VIEW / 01

                        </div>


                        <div class="tel-view-footer">

                            MOVE THE RETICLE TO FIND CELESTIAL SIGNALS

                        </div>


                    </div>


                    <!-- CONTROL PANEL -->


                    <div class="tel-control-panel">


                        <div class="tel-control-info">


                            <div>

                                SYSTEM STATUS :

                                <strong id="telLockStatus">

                                    SEARCHING

                                </strong>

                            </div>


                            <div>

                                SCAN PROGRESS :

                                <strong id="telScanPercent">

                                    0%

                                </strong>

                            </div>


                        </div>


                        <button

                            class="tel-scan-button"

                            id="telScanButton"

                            data-telescope-action="scan"

                            disabled

                        >

                            SIGNAL SEARCH

                        </button>


                    </div>


                    <div class="tel-scan-progress">


                        <div

                            class="tel-scan-progress-fill"

                            id="telScanProgressFill"

                        ></div>


                    </div>


                </section>


            </main>


            <!-- EARTH SIGNAL -->


            <div

                class="tel-earth-signal"

                id="telEarthSignal"

            >


                <div class="tel-earth-card">


                    <div class="tel-earth-symbol">

                        ◉

                    </div>


                    <div class="tel-earth-title">

                        UNKNOWN PLANET DETECTED

                    </div>


                    <div

                        class="tel-earth-description"

                        id="telEarthDescription"

                    >

                        모든 천체의 관측이 완료되었습니다.

                        새로운 행성에서 미약한 신호가 감지됩니다.

                    </div>


                    <button

                        class="tel-earth-button"

                        data-telescope-action="earth-confirm"

                    >

                        신호 확인하기

                    </button>


                </div>


            </div>


            <!-- FOOTER -->


            <footer class="tel-footer">


                <span>

                    ORION OPTICAL SYSTEM

                </span>


                <span>

                    DEEP SPACE EXPLORATION

                </span>


                <span>

                    DEV-01

                </span>


            </footer>


        `;


        screen.appendChild(this.app);

    },


    /* =====================================
       07. CACHE ELEMENTS
    ===================================== */


    cacheElements() {


        const find = selector =>

            this.app.querySelector(selector);


        this.canvas = find("#telescopeCanvas");


        this.ctx = this.canvas.getContext("2d");


        this.signalStatus = find("#telSignalStatus");

        this.signalName = find("#telSignalName");

        this.signalDescription = find("#telSignalDescription");

        this.signalVector = find("#telSignalVector");


        this.collectionCount = find("#telCollectionCount");

        this.progressFill = find("#telProgressFill");

        this.progressText = find("#telProgressText");

        this.discoveryList = find("#telDiscoveryList");


        this.lockStatus = find("#telLockStatus");

        this.scanPercent = find("#telScanPercent");

        this.scanButton = find("#telScanButton");

        this.scanProgressFill = find("#telScanProgressFill");


        this.coordinates = find("#telCoordinates");


        this.earthSignal = find("#telEarthSignal");

        this.earthDescription = find("#telEarthDescription");

    },


    /* =====================================
       08. EVENT SYSTEM
    ===================================== */


    bindEvents() {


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


                if (data.gameData?.telescope) {


                    this.restore(

                        data.gameData.telescope

                    );

                }

            }

        );


        BTS.events.on(

            "bts:continue",

            () => this.loadSaved()

        );


        BTS.events.on(

            "bts:pause",

            () => {

                this.scanning = false;

            }

        );


        BTS.events.on(

            "bts:windowhidden",

            () => {

                this.scanning = false;

            }

        );


        /* BUTTON EVENTS */


        this.app.addEventListener(

            "click",

            event => {


                const button = event.target.closest(

                    "[data-telescope-action]"

                );


                if (!button) return;


                const action =

                    button.dataset.telescopeAction;


                switch (action) {


                    case "close":

                        this.close();

                        break;


                    case "scan":

                        this.toggleScan();

                        break;


                    case "earth-confirm":

                        this.confirmEarth();

                        break;

                }

            }

        );


        /* MOUSE / TOUCH */


        this.canvas.addEventListener(

            "pointermove",

            event => this.updateAim(event)

        );


        this.canvas.addEventListener(

            "pointerdown",

            event => {


                this.updateAim(event);


                if (

                    this.canvas.setPointerCapture

                ) {

                    this.canvas.setPointerCapture(

                        event.pointerId

                    );

                }

            }

        );


        this.canvas.addEventListener(

            "pointerleave",

            event => {


                if (event.pointerType === "mouse") {

                    this.aim.active = false;

                }

            }

        );


        /* WINDOW RESIZE */


        window.addEventListener(

            "resize",

            () => this.resizeCanvas()

        );


        /* KEYBOARD */


        document.addEventListener(

            "keydown",

            event => this.handleKeyboard(event)

        );

    },


    /* =====================================
       09. OPEN
    ===================================== */


    open() {


        if (TelescopeState.active) return true;


        TelescopeState.returnScene =

            BTS.app.currentScene;


        TelescopeState.active = true;


        this.render();


        BTS.screen.show("telescope");


        this.resizeCanvas();


        this.startLoop();


        BTS.events.emit(

            "bts:telescopeopened"

        );


        return true;

    },


    /* =====================================
       10. CLOSE
    ===================================== */


    close() {


        if (!TelescopeState.active) return;


        TelescopeState.active = false;


        this.stopLoop();


        this.scanning = false;


        const returnScene =

            TelescopeState.returnScene;


        TelescopeState.returnScene = null;


        if (

            returnScene &&

            document.querySelector(

                `[data-screen="${returnScene}"]`

            )

        ) {


            BTS.screen.show(returnScene);

        }


        BTS.events.emit(

            "bts:telescopeclosed"

        );

    },


    /* =====================================
       11. CANVAS SIZE
    ===================================== */


    resizeCanvas() {


        if (!this.canvas) return;


        const rect =

            this.canvas.getBoundingClientRect();


        if (!rect.width || !rect.height) return;


        const ratio = Math.min(

            window.devicePixelRatio || 1,

            2

        );


        this.canvas.width =

            Math.round(rect.width * ratio);


        this.canvas.height =

            Math.round(rect.height * ratio);


        this.ctx.setTransform(

            ratio,

            0,

            0,

            ratio,

            0,

            0

        );


        this.viewWidth = rect.width;

        this.viewHeight = rect.height;


    },


    /* =====================================
       12. AIM CONTROL
    ===================================== */


    updateAim(event) {


        const rect =

            this.canvas.getBoundingClientRect();


        this.aim.x =

            event.clientX - rect.left;


        this.aim.y =

            event.clientY - rect.top;


        this.aim.active = true;


        this.coordinates.textContent =

            `X : ${Math.round(this.aim.x)} / ` +

            `Y : ${Math.round(this.aim.y)}`;


    },


    /* =====================================
       13. KEYBOARD CONTROL
    ===================================== */


    handleKeyboard(event) {


        if (!TelescopeState.active) return;


        const speed = 15;


        let handled = true;


        switch (event.key) {


            case "ArrowUp":

            case "w":

            case "W":

                this.aim.y -= speed;

                break;


            case "ArrowDown":

            case "s":

            case "S":

                this.aim.y += speed;

                break;


            case "ArrowLeft":

            case "a":

            case "A":

                this.aim.x -= speed;

                break;


            case "ArrowRight":

            case "d":

            case "D":

                this.aim.x += speed;

                break;


            case "Enter":

            case " ":

                this.toggleScan();

                break;


            case "Escape":

                this.close();

                break;


            default:

                handled = false;

        }


        if (handled) {


            event.preventDefault();

            event.stopPropagation();


            this.aim.active = true;


            this.aim.x = Math.max(

                0,

                Math.min(

                    this.viewWidth,

                    this.aim.x

                )

            );


            this.aim.y = Math.max(

                0,

                Math.min(

                    this.viewHeight,

                    this.aim.y

                )

            );


            this.coordinates.textContent =

                `X : ${Math.round(this.aim.x)} / ` +

                `Y : ${Math.round(this.aim.y)}`;

        }

    },


    /* =====================================
       14. TARGET MANAGEMENT
    ===================================== */


    getCurrentTarget() {


        return CELESTIAL_DATABASE.find(

            target =>

                !TelescopeState.discovered.includes(

                    target.id

                )

        ) || null;

    },


    getTargetPosition(target) {


        return {

            x: target.x * this.viewWidth,

            y: target.y * this.viewHeight

        };

    },


    getLockDistance(target) {


        return Math.max(

            19,

            TELESCOPE_CONFIG.targetLockDistance -

            target.difficulty * 3

        );

    },


    /* =====================================
       15. TARGET LOCK
    ===================================== */


    updateLock() {


        const target = this.getCurrentTarget();


        if (!target) {


            this.locked = false;

            return;

        }


        const position =

            this.getTargetPosition(target);


        const aimX = this.aim.active

            ? this.aim.x

            : this.viewWidth / 2;


        const aimY = this.aim.active

            ? this.aim.y

            : this.viewHeight / 2;


        const dx = aimX - position.x;

        const dy = aimY - position.y;


        const distance = Math.sqrt(

            dx * dx + dy * dy

        );


        const locked =

            distance <= this.getLockDistance(target);


        if (

            locked &&

            !this.locked

        ) {


            BTS.events.emit(

                "bts:targetlocked",

                {

                    targetId: target.id

                }

            );


            BTS.effect.vibrate(20);

        }


        this.locked = locked;

        TelescopeState.locked = locked;

    },


    /* =====================================
       16. SCAN CONTROL
    ===================================== */


    toggleScan() {


        if (TelescopeState.collectionComplete) {


            this.confirmEarth();

            return;

        }


        if (this.scanning) {


            this.scanning = false;


            TelescopeState.scanning = false;


            return;

        }


        if (!this.locked) {


            BTS.ui.notify(

                "천체 신호를 먼저 조준해야 합니다.",

                "warning"

            );


            return;

        }


        this.scanning = true;


        TelescopeState.scanning = true;


        BTS.events.emit(

            "bts:scanstart"

        );


    },


    /* =====================================
       17. SCAN PROGRESS
    ===================================== */


    updateScan(deltaTime) {


        if (!this.scanning) return;


        if (!this.locked) return;


        this.scanProgress +=

            deltaTime /

            TELESCOPE_CONFIG.scanDuration;


        TelescopeState.scanProgress =

            this.scanProgress;


        if (this.scanProgress >= 1) {


            this.scanProgress = 1;


            this.completeScan();

        }

    },


    /* =====================================
       18. COMPLETE SCAN
    ===================================== */


    completeScan() {


        const target = this.getCurrentTarget();


        if (!target) return;


        this.scanning = false;


        TelescopeState.scanning = false;


        this.scanProgress = 0;


        TelescopeState.scanProgress = 0;


        TelescopeState.discovered.push(

            target.id

        );


        TelescopeState.totalScans++;


        this.locked = false;


        TelescopeState.locked = false;


        this.aim.active = false;


        BTS.effect.flash(

            "rgba(120,220,255,.25)"

        );


        BTS.effect.vibrate([40, 30, 40]);


        BTS.events.emit(

            "bts:celestialdiscovered",

            {

                target,

                discovered:

                    TelescopeState.discovered.length,

                total:

                    CELESTIAL_DATABASE.length

            }

        );


        BTS.events.emit(

            "bts:encyclopediaupdate",

            this.getProgress()

        );


        BTS.ui.notify(

            `${target.name} 관측 성공!`,

            "success",

            3000

        );


        this.render();


        this.save();


        if (

            TelescopeState.discovered.length ===

            CELESTIAL_DATABASE.length

        ) {


            this.completeCollection();

        }

    },


    /* =====================================
       19. COLLECTION COMPLETE
    ===================================== */


    completeCollection() {


        TelescopeState.collectionComplete = true;


        if (

            !TelescopeState.earthSignalTriggered

        ) {


            TelescopeState.earthSignalTriggered = true;


            this.showEarthSignal();


            BTS.events.emit(

                "bts:encyclopediacomplete",

                {

                    percentage: 100,

                    total: CELESTIAL_DATABASE.length

                }

            );


            BTS.events.emit(

                "bts:earthsignal",

                {

                    source: "telescope",

                    discovered: true

                }

            );


            BTS.ui.notify(

                "천체 도감 100% 달성!",

                "success",

                4000

            );


            this.save();

        }

    },


    /* =====================================
       20. EARTH SIGNAL
    ===================================== */


    showEarthSignal() {


        this.earthSignal.classList.add(

            "is-visible"

        );


        this.earthDescription.textContent =

            "모든 천체의 관측이 완료되었습니다. " +

            "그런데... 새로운 행성에서 미약한 신호가 감지됩니다. " +

            "지금까지 관측한 천체와는 전혀 다른 신호입니다.";

    },


    confirmEarth() {


        if (!TelescopeState.collectionComplete) {

            return;

        }


        if (

            TelescopeState.earthSignalConfirmed

        ) return;


        TelescopeState.earthSignalConfirmed = true;


        this.earthDescription.textContent =

            "미확인 행성의 신호를 분석했습니다. " +

            "푸른 바다와 대기를 가진 행성... " +

            "그곳은 DEV가 오랫동안 찾아 헤매던 지구였습니다.";


        const button =

            this.app.querySelector(

                '[data-telescope-action="earth-confirm"]'

            );


        button.textContent = "신호 분석 완료";


        button.disabled = true;


        BTS.events.emit(

            "bts:earthdiscovered",

            {

                planet: "EARTH",

                source: "telescope"

            }

        );


        BTS.effect.vibrate([80, 50, 80]);


        BTS.effect.flash(

            "rgba(120,200,255,.4)"

        );


        this.save();


    },


    /* =====================================
       21. RENDER LOOP
    ===================================== */


    startLoop() {


        if (this.rafId !== null) return;


        this.lastFrame = 0;


        const loop = timestamp => {


            if (!TelescopeState.active) {


                this.stopLoop();

                return;

            }


            const deltaTime = this.lastFrame

                ? Math.min(

                    (timestamp - this.lastFrame) / 1000,

                    0.05

                )

                : 0;


            this.lastFrame = timestamp;


            this.updateLock();


            this.updateScan(deltaTime);


            this.draw(timestamp);


            this.updateHUD();


            this.rafId =

                requestAnimationFrame(loop);

        };


        this.rafId =

            requestAnimationFrame(loop);

    },


    stopLoop() {


        if (this.rafId !== null) {


            cancelAnimationFrame(

                this.rafId

            );


            this.rafId = null;

        }

    },


    /* =====================================
       22. DRAW BACKGROUND
    ===================================== */


    drawBackground(timestamp) {


        const ctx = this.ctx;

        const w = this.viewWidth;

        const h = this.viewHeight;


        const gradient =

            ctx.createLinearGradient(

                0,

                0,

                w,

                h

            );


        gradient.addColorStop(

            0,

            "#071426"

        );


        gradient.addColorStop(

            0.5,

            "#030b19"

        );


        gradient.addColorStop(

            1,

            "#10102c"

        );


        ctx.fillStyle = gradient;


        ctx.fillRect(

            0,

            0,

            w,

            h

        );


        /* NEBULA */


        const nebula =

            ctx.createRadialGradient(

                w * 0.55,

                h * 0.45,

                5,

                w * 0.55,

                h * 0.45,

                w * 0.65

            );


        nebula.addColorStop(

            0,

            "rgba(55,85,160,.16)"

        );


        nebula.addColorStop(

            0.5,

            "rgba(65,45,130,.07)"

        );


        nebula.addColorStop(

            1,

            "rgba(0,0,0,0)"

        );


        ctx.fillStyle = nebula;


        ctx.fillRect(

            0,

            0,

            w,

            h

        );


        /* STARS */


        for (let i = 0; i < 190; i++) {


            const x =

                ((i * 137.5) % 997) / 997 * w;


            const y =

                ((i * 239.7) % 991) / 991 * h;


            const twinkle =

                Math.sin(

                    timestamp * 0.001 + i

                );


            const alpha =

                0.25 + (twinkle + 1) * 0.25;


            const size =

                i % 13 === 0 ? 1.8 : 0.8;


            ctx.fillStyle =

                `rgba(200,230,255,${alpha})`;


            ctx.beginPath();


            ctx.arc(

                x,

                y,

                size,

                0,

                Math.PI * 2

            );


            ctx.fill();

        }

    },


    /* =====================================
       23. DRAW TARGET
    ===================================== */


    drawTarget(timestamp) {


        const target = this.getCurrentTarget();


        if (!target) {


            if (

                TelescopeState.collectionComplete

            ) {

                this.drawEarth();

            }


            return;

        }


        const ctx = this.ctx;


        const position =

            this.getTargetPosition(target);


        const x = position.x;

        const y = position.y;


        const pulse =

            Math.sin(timestamp * 0.002) * 0.5 + 0.5;


        const opacity =

            this.locked ? 0.95 : 0.42;


        ctx.save();


        ctx.globalAlpha = opacity;


        /* OUTER GLOW */


        const glow =

            ctx.createRadialGradient(

                x,

                y,

                1,

                x,

                y,

                40 + pulse * 10

            );


        glow.addColorStop(

            0,

            target.color + "88"

        );


        glow.addColorStop(

            1,

            target.color + "00"

        );


        ctx.fillStyle = glow;


        ctx.beginPath();


        ctx.arc(

            x,

            y,

            50,

            0,

            Math.PI * 2

        );


        ctx.fill();


        /* CELESTIAL OBJECT */


        if (

            target.type === "항성" ||

            target.type === "쌍성계"

        ) {


            this.drawStar(

                x,

                y,

                target.color

            );

        }


        else if (

            target.type === "성운"

        ) {


            this.drawNebula(

                x,

                y,

                target.color,

                pulse

            );

        }


        else if (

            target.type === "은하"

        ) {


            this.drawGalaxy(

                x,

                y,

                target.color

            );

        }


        else {


            this.drawPlanet(

                x,

                y,

                target.color,

                target.type

            );

        }


        ctx.restore();

    },


    /* =====================================
       24. DRAW STAR
    ===================================== */


    drawStar(x, y, color) {


        const ctx = this.ctx;


        const glow =

            ctx.createRadialGradient(

                x,

                y,

                1,

                x,

                y,

                22

            );


        glow.addColorStop(

            0,

            "#ffffff"

        );


        glow.addColorStop(

            0.25,

            color

        );


        glow.addColorStop(

            1,

            "rgba(0,0,0,0)"

        );


        ctx.fillStyle = glow;


        ctx.beginPath();


        ctx.arc(

            x,

            y,

            22,

            0,

            Math.PI * 2

        );


        ctx.fill();


        ctx.fillStyle = "#ffffff";


        ctx.beginPath();


        ctx.arc(

            x,

            y,

            3,

            0,

            Math.PI * 2

        );


        ctx.fill();

    },


    /* =====================================
       25. DRAW PLANET
    ===================================== */


    drawPlanet(x, y, color, type) {


        const ctx = this.ctx;


        const size =

            type === "가스 행성" ? 17 : 11;


        const gradient =

            ctx.createRadialGradient(

                x - 5,

                y - 5,

                1,

                x,

                y,

                size

            );


        gradient.addColorStop(

            0,

            "#ffffff"

        );


        gradient.addColorStop(

            0.25,

            color

        );


        gradient.addColorStop(

            1,

            "#101a38"

        );


        /* RING */


        if (type === "가스 행성") {


            ctx.save();


            ctx.translate(x, y);


            ctx.rotate(-0.25);


            ctx.strokeStyle =

                color + "aa";


            ctx.lineWidth = 3;


            ctx.beginPath();


            ctx.ellipse(

                0,

                0,

                29,

                9,

                0,

                0,

                Math.PI * 2

            );


            ctx.stroke();


            ctx.restore();

        }


        ctx.fillStyle = gradient;


        ctx.beginPath();


        ctx.arc(

            x,

            y,

            size,

            0,

            Math.PI * 2

        );


        ctx.fill();

    },


    /* =====================================
       26. DRAW NEBULA
    ===================================== */


    drawNebula(x, y, color, pulse) {


        const ctx = this.ctx;


        for (let i = 0; i < 5; i++) {


            ctx.fillStyle =

                color + "22";


            ctx.beginPath();


            ctx.ellipse(

                x + Math.sin(i) * 10,

                y + Math.cos(i) * 8,

                17 + i * 4 + pulse * 3,

                9 + i * 3,

                i * 0.4,

                0,

                Math.PI * 2

            );


            ctx.fill();

        }

    },


    /* =====================================
       27. DRAW GALAXY
    ===================================== */


    drawGalaxy(x, y, color) {


        const ctx = this.ctx;


        ctx.save();


        ctx.translate(x, y);


        ctx.rotate(-0.4);


        for (let i = 0; i < 4; i++) {


            ctx.strokeStyle =

                color + "66";


            ctx.lineWidth = 3;


            ctx.beginPath();


            ctx.ellipse(

                0,

                0,

                28 + i * 4,

                9 + i * 2,

                i * 0.5,

                0,

                Math.PI * 2

            );


            ctx.stroke();

        }


        ctx.fillStyle = "#ffffff";


        ctx.beginPath();


        ctx.arc(

            0,

            0,

            3,

            0,

            Math.PI * 2

        );


        ctx.fill();


        ctx.restore();

    },


    /* =====================================
       28. DRAW EARTH
    ===================================== */


    drawEarth() {


        const ctx = this.ctx;


        const x = this.viewWidth / 2;

        const y = this.viewHeight / 2;


        const gradient =

            ctx.createRadialGradient(

                x - 20,

                y - 20,

                5,

                x,

                y,

                70

            );


        gradient.addColorStop(

            0,

            "#a9f1ff"

        );


        gradient.addColorStop(

            0.35,

            "#348ed5"

        );


        gradient.addColorStop(

            0.75,

            "#174c91"

        );


        gradient.addColorStop(

            1,

            "#071a39"

        );


        ctx.save();


        ctx.shadowColor = "#66caff";

        ctx.shadowBlur = 35;


        ctx.fillStyle = gradient;


        ctx.beginPath();


        ctx.arc(

            x,

            y,

            48,

            0,

            Math.PI * 2

        );


        ctx.fill();


        ctx.shadowBlur = 0;


        ctx.restore();

    },


    /* =====================================
       29. DRAW RETICLE
    ===================================== */


    drawReticle() {


        const ctx = this.ctx;


        const x = this.aim.active

            ? this.aim.x

            : this.viewWidth / 2;


        const y = this.aim.active

            ? this.aim.y

            : this.viewHeight / 2;


        ctx.save();


        ctx.strokeStyle = this.locked

            ? "#8bffcc"

            : "rgba(135,225,255,.8)";


        ctx.lineWidth = 1;


        ctx.beginPath();


        ctx.arc(

            x,

            y,

            16,

            0,

            Math.PI * 2

        );


        ctx.stroke();


        ctx.beginPath();


        ctx.moveTo(x - 24, y);

        ctx.lineTo(x - 7, y);


        ctx.moveTo(x + 7, y);

        ctx.lineTo(x + 24, y);


        ctx.moveTo(x, y - 24);

        ctx.lineTo(x, y - 7);


        ctx.moveTo(x, y + 7);

        ctx.lineTo(x, y + 24);


        ctx.stroke();


        if (this.locked) {


            ctx.fillStyle = "#8bffcc";


            ctx.font = "10px Arial";


            ctx.fillText(

                "LOCKED",

                x + 20,

                y - 18

            );

        }


        ctx.restore();

    },


    /* =====================================
       30. DRAW FRAME
    ===================================== */


    draw(timestamp) {


        if (!this.ctx) return;


        this.ctx.clearRect(

            0,

            0,

            this.viewWidth,

            this.viewHeight

        );


        this.drawBackground(timestamp);


        this.drawTarget(timestamp);


        this.drawReticle();

    },


    /* =====================================
       31. SIGNAL DIRECTION
    ===================================== */


    getDirection(target) {


        let horizontal = "";

        let vertical = "";


        if (target.x < 0.4) {

            horizontal = "WEST";

        }

        else if (target.x > 0.6) {

            horizontal = "EAST";

        }


        if (target.y < 0.4) {

            vertical = "NORTH";

        }

        else if (target.y > 0.6) {

            vertical = "SOUTH";

        }


        return [

            vertical,

            horizontal

        ].filter(Boolean).join("-") || "CENTER";

    },


    /* =====================================
       32. UPDATE HUD
    ===================================== */


    updateHUD() {


        const target = this.getCurrentTarget();


        const discovered =

            TelescopeState.discovered.length;


        const total =

            CELESTIAL_DATABASE.length;


        const percentage = Math.round(

            discovered / total * 100

        );


        this.collectionCount.textContent =

            `${discovered} / ${total}`;


        this.progressFill.style.width =

            `${percentage}%`;


        this.progressText.textContent =

            `COLLECTION ${percentage}%`;


        if (!target) {


            this.signalStatus.textContent =

                "COLLECTION COMPLETE";


            this.signalName.textContent =

                "ALL SIGNALS DISCOVERED";


            this.signalDescription.textContent =

                "모든 천체의 관측이 완료되었습니다.";


            this.signalVector.textContent =

                "EARTH SIGNAL : DETECTED";


            this.lockStatus.textContent =

                "COMPLETE";


            this.scanButton.textContent =

                "지구 신호 확인";


            this.scanButton.disabled = false;


        }


        else {


            this.signalStatus.textContent =

                this.locked

                    ? "SIGNAL LOCKED"

                    : "SEARCHING SIGNAL";


            this.signalName.textContent =

                `UNKNOWN SIGNAL ${

                    String(discovered + 1).padStart(2, "0")

                }`;


            this.signalDescription.textContent =

                `미확인 천체 신호를 탐색 중입니다. ` +

                `탐색 난이도 : ${"★".repeat(target.difficulty)}`;


            this.signalVector.textContent =

                `SIGNAL VECTOR : ${

                    this.getDirection(target)

                }`;


            this.lockStatus.textContent =

                this.locked

                    ? "LOCKED"

                    : "SEARCHING";


            this.scanButton.disabled =

                !this.locked && !this.scanning;


            this.scanButton.textContent =

                this.scanning

                    ? "ANALYZING..."

                    : this.locked

                        ? "START ANALYSIS"

                        : "SIGNAL SEARCH";

        }


        const scanPercentage = Math.floor(

            this.scanProgress * 100

        );


        this.scanPercent.textContent =

            `${scanPercentage}%`;


        this.scanProgressFill.style.width =

            `${scanPercentage}%`;


        this.renderDiscoveryList();

    },


    /* =====================================
       33. DISCOVERY LIST
    ===================================== */


    renderDiscoveryList() {


        this.discoveryList.innerHTML = "";


        CELESTIAL_DATABASE.forEach(

            (target, index) => {


                const found =

                    TelescopeState.discovered.includes(

                        target.id

                    );


                const item =

                    document.createElement("div");


                item.className =

                    "tel-discovery-item";


                if (found) {

                    item.classList.add("found");

                }


                item.innerHTML = `


                    <span>

                        ${found

                            ? target.name

                            : `UNKNOWN ${String(index + 1).padStart(2, "0")}`

                        }

                    </span>


                    <span class="tel-discovery-check">

                        ${found ? "✓" : "—"}

                    </span>


                `;


                this.discoveryList.appendChild(item);

            }

        );

    },


    /* =====================================
       34. RENDER
    ===================================== */


    render() {


        this.renderDiscoveryList();


        this.updateHUD();


        if (

            TelescopeState.collectionComplete

        ) {


            this.showEarthSignal();


            if (

                TelescopeState.earthSignalConfirmed

            ) {


                const button =

                    this.app.querySelector(

                        '[data-telescope-action="earth-confirm"]'

                    );


                button.textContent =

                    "신호 분석 완료";


                button.disabled = true;

            }

        }

    },


    /* =====================================
       35. RESET
    ===================================== */


    reset() {


        TelescopeState.discovered = [];


        TelescopeState.currentTarget = null;


        TelescopeState.locked = false;


        TelescopeState.scanning = false;


        TelescopeState.scanProgress = 0;


        TelescopeState.collectionComplete = false;


        TelescopeState.earthSignalTriggered = false;


        TelescopeState.earthSignalConfirmed = false;


        TelescopeState.totalScans = 0;


        this.locked = false;


        this.scanning = false;


        this.scanProgress = 0;


        this.aim.active = false;


        this.earthSignal.classList.remove(

            "is-visible"

        );


        this.render();

    },


    /* =====================================
       36. SERIALIZE
    ===================================== */


    serialize() {


        return {


            discovered: [

                ...TelescopeState.discovered

            ],


            collectionComplete:

                TelescopeState.collectionComplete,


            earthSignalTriggered:

                TelescopeState.earthSignalTriggered,


            earthSignalConfirmed:

                TelescopeState.earthSignalConfirmed,


            totalScans:

                TelescopeState.totalScans

        };

    },


    /* =====================================
       37. SAVE
    ===================================== */


    save() {


        try {


            const storageKey =

                BTS.config.saveKey;


            const raw =

                localStorage.getItem(storageKey);


            let existing = {};


            if (raw) {

                existing = JSON.parse(raw);

            }


            const gameData = {


                ...(existing.gameData || {}),


                [TELESCOPE_CONFIG.saveKey]:

                    this.serialize()

            };


            const saveData = {


                ...existing,


                version: BTS.config.version,


                savedAt: Date.now(),


                scene:

                    TelescopeState.returnScene ||

                    BTS.app.currentScene,


                elapsedTime: BTS.game.elapsed(),


                settings: BTS.app.settings,


                gameData

            };


            localStorage.setItem(

                storageKey,

                JSON.stringify(saveData)

            );


            BTS.events.emit(

                "bts:telescopeSaved"

            );


            return true;

        }


        catch (error) {


            console.error(

                "TELESCOPE SAVE ERROR",

                error

            );


            return false;

        }

    },


    /* =====================================
       38. LOAD SAVED DATA
    ===================================== */


    loadSaved() {


        try {


            const raw = localStorage.getItem(

                BTS.config.saveKey

            );


            if (!raw) return false;


            const saved = JSON.parse(raw);


            if (

                !saved.gameData ||

                !saved.gameData.telescope

            ) {

                return false;

            }


            return this.restore(

                saved.gameData.telescope

            );

        }


        catch (error) {


            console.error(

                "TELESCOPE LOAD ERROR",

                error

            );


            return false;

        }

    },


    /* =====================================
       39. RESTORE
    ===================================== */


    restore(data) {


        if (!data) return false;


        const validIds =

            CELESTIAL_DATABASE.map(

                target => target.id

            );


        TelescopeState.discovered =

            Array.isArray(data.discovered)

                ? [...new Set(

                    data.discovered.filter(

                        id => validIds.includes(id)

                    )

                )]

                : [];


        TelescopeState.collectionComplete =

            Boolean(data.collectionComplete) ||

            TelescopeState.discovered.length ===

            CELESTIAL_DATABASE.length;


        TelescopeState.earthSignalTriggered =

            Boolean(data.earthSignalTriggered) ||

            TelescopeState.collectionComplete;


        TelescopeState.earthSignalConfirmed =

            Boolean(data.earthSignalConfirmed);


        TelescopeState.totalScans =

            Math.max(

                TelescopeState.discovered.length,

                Number(data.totalScans) || 0

            );


        this.locked = false;

        this.scanning = false;

        this.scanProgress = 0;


        TelescopeState.locked = false;

        TelescopeState.scanning = false;

        TelescopeState.scanProgress = 0;


        this.render();


        return true;

    },


    /* =====================================
       40. PROGRESS
    ===================================== */


    getProgress() {


        const found =

            TelescopeState.discovered.length;


        const total =

            CELESTIAL_DATABASE.length;


        return {


            found,

            total,


            percentage: Math.round(

                found / total * 100

            ),


            complete:

                TelescopeState.collectionComplete

        };

    },


    /* =====================================
       41. DISCOVERED DATABASE
    ===================================== */


    getDiscoveries() {


        return CELESTIAL_DATABASE.filter(

            target =>

                TelescopeState.discovered.includes(

                    target.id

                )

        );

    },


    /* =====================================
       42. GET STATE
    ===================================== */


    getState() {


        return {


            active: TelescopeState.active,


            discovered:

                [...TelescopeState.discovered],


            locked: this.locked,


            scanning: this.scanning,


            progress: this.getProgress(),


            earthSignalConfirmed:

                TelescopeState.earthSignalConfirmed,


            totalScans:

                TelescopeState.totalScans

        };

    }

};


/* =========================================
   43. GLOBAL API
========================================= */


window.TelescopeManager = TelescopeManager;


BTS.telescope = {


    open: () =>

        TelescopeManager.open(),


    close: () =>

        TelescopeManager.close(),


    scan: () =>

        TelescopeManager.toggleScan(),


    getProgress: () =>

        TelescopeManager.getProgress(),


    getDiscoveries: () =>

        TelescopeManager.getDiscoveries(),


    getState: () =>

        TelescopeManager.getState(),


    save: () =>

        TelescopeManager.save(),


    restore: data =>

        TelescopeManager.restore(data)

};


/* =========================================
   44. INITIALIZE
========================================= */


if (

    document.readyState === "loading"

) {


    document.addEventListener(

        "DOMContentLoaded",

        () => TelescopeManager.init()

    );

}

else {


    TelescopeManager.init();

}


/* =========================================
   END OF TELESCOPE.JS
========================================= */


})();