/* =========================================
   BEYOND THE STARS
   ENCYCLOPEDIA UI SYSTEM

   Version : 1.0
   STEP    : 12

   Responsibilities:
   - Celestial Encyclopedia
   - Discovery Progress
   - Category Filtering
   - Search System
   - Celestial Details
   - Real-time State Connection
   - Responsive Interface
========================================= */


(() => {

    "use strict";


    /* =====================================
       01. ENCYCLOPEDIA CONFIGURATION
    ===================================== */

    const EncyclopediaUI = {

        initialized: false,

        modal: null,

        currentFilter: "all",

        searchQuery: "",

        selectedTarget: null,

        wasPausedBeforeOpen: false,


        descriptions: {

            moon:
                "지구의 유일한 자연 위성. 표면에는 수많은 충돌구와 고대의 흔적이 남아 있다.",

            mars:
                "붉은 사막과 거대한 협곡을 가진 행성. 과거 생명체의 흔적이 존재할 가능성이 있다.",

            jupiter:
                "태양계에서 가장 거대한 행성. 거대한 폭풍과 수많은 위성을 거느리고 있다.",

            saturn:
                "아름다운 고리를 가진 가스 행성. 얼음과 암석으로 이루어진 고리 구조가 특징이다.",

            neptune:
                "태양계 가장 바깥쪽에 위치한 행성 중 하나. 강력한 바람과 푸른 대기가 특징이다.",

            europa:
                "목성의 위성. 얼음으로 뒤덮인 표면 아래 거대한 바다가 존재할 것으로 추정된다.",

            nebula:
                "가스와 먼지가 모여 형성된 거대한 우주 구조물. 새로운 별이 탄생하는 장소이기도 하다.",

            pulsar:
                "빠르게 회전하며 규칙적인 전자기파를 방출하는 중성자별.",

            exoplanet:
                "태양 이외의 다른 별을 공전하는 행성. 아직 밝혀지지 않은 수많은 비밀을 간직하고 있다.",

            blackhole:
                "강력한 중력으로 빛조차 빠져나올 수 없는 천체. 시공간의 극단적인 현상이 발생한다."

        },


        /* =================================
           02. INITIALIZATION
        ================================= */

        init() {

            if (this.initialized) return;

            if (!window.BTS || !window.GameState) {

                console.warn(
                    "Encyclopedia dependencies not found."
                );

                return;

            }


            this.initialized = true;


            this.createModal();

            this.bindEvents();

            this.render();


            console.log(
                "ENCYCLOPEDIA UI INITIALIZED"
            );

        },


        /* =================================
           03. CREATE MODAL
        ================================= */

        createModal() {

            if (
                document.querySelector(
                    "#encyclopediaModal"
                )
            ) {

                this.modal = document.querySelector(
                    "#encyclopediaModal"
                );

                return;

            }


            const modal = document.createElement(
                "div"
            );


            modal.id = "encyclopediaModal";

            modal.className = "encyclopedia-modal";


            modal.innerHTML = `

                <div
                    class="encyclopedia-backdrop"
                    data-encyclopedia-close
                ></div>


                <div class="encyclopedia-panel">


                    <!-- HEADER -->

                    <header class="encyclopedia-header">

                        <div class="encyclopedia-heading">

                            <span class="encyclopedia-eyebrow">

                                DEEP SPACE DATABASE

                            </span>


                            <h2>

                                천체 도감

                            </h2>


                            <p>

                                우주에서 발견한 천체들의 기록

                            </p>

                        </div>


                        <button

                            class="encyclopedia-close"

                            data-encyclopedia-close

                            aria-label="도감 닫기"

                        >

                            ×

                        </button>

                    </header>



                    <!-- PROGRESS -->

                    <section class="encyclopedia-progress">


                        <div class="encyclopedia-progress-info">

                            <div>

                                <span class="progress-label">

                                    COLLECTION PROGRESS

                                </span>


                                <div class="progress-count">

                                    <strong id="encyclopediaCount">

                                        0 / 10

                                    </strong>


                                    <span id="encyclopediaPercentage">

                                        0%

                                    </span>

                                </div>

                            </div>


                            <div class="progress-symbol">

                                ✦

                            </div>

                        </div>



                        <div class="encyclopedia-progress-track">

                            <div

                                class="encyclopedia-progress-fill"

                                id="encyclopediaProgressFill"

                            ></div>

                        </div>



                        <p

                            id="encyclopediaProgressMessage"

                            class="encyclopedia-progress-message"

                        >

                            아직 발견하지 못한 천체가 남아 있습니다.

                        </p>


                    </section>



                    <!-- SEARCH -->

                    <div class="encyclopedia-search">

                        <span>⌕</span>


                        <input

                            type="search"

                            id="encyclopediaSearch"

                            placeholder="천체 이름 검색..."

                            autocomplete="off"

                        >


                    </div>



                    <!-- FILTER -->

                    <nav class="encyclopedia-filters">


                        <button

                            class="active"

                            data-encyclopedia-filter="all"

                        >

                            전체

                        </button>


                        <button

                            data-encyclopedia-filter="discovered"

                        >

                            발견

                        </button>


                        <button

                            data-encyclopedia-filter="undiscovered"

                        >

                            미발견

                        </button>


                        <button

                            data-encyclopedia-filter="행성"

                        >

                            행성

                        </button>


                        <button

                            data-encyclopedia-filter="위성"

                        >

                            위성

                        </button>


                        <button

                            data-encyclopedia-filter="성운"

                        >

                            성운

                        </button>


                    </nav>



                    <!-- COLLECTION GRID -->

                    <section

                        class="encyclopedia-grid"

                        id="encyclopediaGrid"

                    >

                    </section>



                    <!-- EMPTY RESULT -->

                    <div

                        class="encyclopedia-empty"

                        id="encyclopediaEmpty"

                        hidden

                    >

                        <span>✧</span>

                        <p>

                            검색 결과가 없습니다.

                        </p>

                    </div>



                    <!-- DETAILS -->

                    <section

                        class="encyclopedia-detail"

                        id="encyclopediaDetail"

                    >

                        <div class="detail-placeholder">

                            <span>✦</span>

                            <p>

                                발견한 천체를 선택하면<br>

                                상세 기록을 확인할 수 있습니다.

                            </p>

                        </div>

                    </section>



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


            document.body.appendChild(modal);


            this.modal = modal;

        },


        /* =================================
           04. EVENT BINDING
        ================================= */

        bindEvents() {


            const modal = this.modal;


            if (!modal) return;



            /* OPEN ENCYCLOPEDIA */

            BTS.events.on(

                "bts:encyclopedia",

                () => {

                    this.open();

                }

            );



            /* CLOSE WITH ESCAPE */

            BTS.events.on(

                "bts:escape",

                () => {

                    if (this.isOpen()) {

                        this.close();

                    }

                }

            );



            /* DISCOVERY UPDATE */

            BTS.events.on(

                "bts:celestialdiscovered",

                () => {

                    this.render();

                }

            );



            /* COMPLETE */

            BTS.events.on(

                "bts:encyclopediacomplete",

                () => {

                    this.render();

                }

            );



            /* RESTORE */

            BTS.events.on(

                "bts:staterestored",

                () => {

                    this.render();

                }

            );



            /* RESET */

            BTS.events.on(

                "bts:statereset",

                () => {

                    this.currentFilter = "all";

                    this.searchQuery = "";

                    this.selectedTarget = null;

                    this.render();

                }

            );



            /* STATE UPDATE */

            BTS.events.on(

                "bts:statechange",

                data => {

                    if (data.section === "encyclopedia") {

                        this.render();

                    }

                }

            );



            /* CLICK EVENTS */

            modal.addEventListener(

                "click",

                event => {


                    /* CLOSE */

                    if (

                        event.target.closest(
                            "[data-encyclopedia-close]"
                        )

                    ) {

                        this.close();

                        return;

                    }



                    /* FILTER */

                    const filterButton =

                        event.target.closest(
                            "[data-encyclopedia-filter]"
                        );


                    if (filterButton) {

                        this.setFilter(

                            filterButton.dataset.encyclopediaFilter

                        );

                        return;

                    }



                    /* CELESTIAL CARD */

                    const card = event.target.closest(

                        "[data-celestial-id]"

                    );


                    if (card) {

                        this.selectTarget(

                            card.dataset.celestialId

                        );

                    }

                }

            );



            /* SEARCH */

            const search = modal.querySelector(

                "#encyclopediaSearch"

            );


            search.addEventListener(

                "input",

                event => {

                    this.searchQuery =

                        event.target.value.trim().toLowerCase();


                    this.renderGrid();

                }

            );

        },


        /* =================================
           05. OPEN
        ================================= */

        open() {

            if (!this.modal) return;


            this.render();


            this.wasPausedBeforeOpen = BTS.app.paused;


            if (!this.wasPausedBeforeOpen) {

                BTS.game.pause();

            }


            this.modal.classList.add("active");


            document.body.classList.add(
                "encyclopedia-open"
            );


            BTS.effect.vibrate(15);

        },


        /* =================================
           06. CLOSE
        ================================= */

        close() {

            if (!this.modal) return;


            this.modal.classList.remove(
                "active"
            );


            document.body.classList.remove(
                "encyclopedia-open"
            );


            if (!this.wasPausedBeforeOpen) {

                BTS.game.resume();

            }


        },


        /* =================================
           07. OPEN STATE
        ================================= */

        isOpen() {

            return (

                this.modal &&

                this.modal.classList.contains(
                    "active"
                )

            );

        },


        /* =================================
           08. GET DATABASE
        ================================= */

        getCatalog() {

            return BTS.state.getCelestialCatalog();

        },


        getDiscovered() {

            return new Set(

                BTS.state.getDiscoveredCelestialBodies()

            );

        },


        getProgress() {

            return BTS.state.getEncyclopediaProgress();

        },


        /* =================================
           09. RENDER
        ================================= */

        render() {

            if (!this.modal) return;


            this.renderProgress();

            this.renderFilters();

            this.renderGrid();


            if (this.selectedTarget) {

                const discovered = this.getDiscovered();


                if (discovered.has(this.selectedTarget)) {

                    this.renderDetails(
                        this.selectedTarget
                    );

                } else {

                    this.clearDetails();

                }

            }

        },


        /* =================================
           10. RENDER PROGRESS
        ================================= */

        renderProgress() {


            const progress = this.getProgress();


            const count = this.modal.querySelector(

                "#encyclopediaCount"

            );


            const percentage = this.modal.querySelector(

                "#encyclopediaPercentage"

            );


            const fill = this.modal.querySelector(

                "#encyclopediaProgressFill"

            );


            const message = this.modal.querySelector(

                "#encyclopediaProgressMessage"

            );


            count.textContent =

                `${progress.discovered} / ${progress.total}`;


            percentage.textContent =

                `${progress.percentage}%`;


            fill.style.width =

                `${progress.percentage}%`;


            if (progress.percentage >= 100) {

                message.textContent =

                    "모든 천체의 기록이 완성되었습니다. 지구의 좌표가 해금되었습니다.";

                message.classList.add("complete");

            } else {

                message.textContent =

                    "아직 발견하지 못한 천체가 남아 있습니다.";

                message.classList.remove("complete");

            }

        },


        /* =================================
           11. FILTER SYSTEM
        ================================= */

        setFilter(filter) {

            this.currentFilter = filter;


            this.modal.querySelectorAll(

                "[data-encyclopedia-filter]"

            ).forEach(button => {

                button.classList.toggle(

                    "active",

                    button.dataset.encyclopediaFilter === filter

                );

            });


            this.renderGrid();

        },


        renderFilters() {

            this.modal.querySelectorAll(

                "[data-encyclopedia-filter]"

            ).forEach(button => {

                button.classList.toggle(

                    "active",

                    button.dataset.encyclopediaFilter ===

                    this.currentFilter

                );

            });

        },


        /* =================================
           12. RENDER GRID
        ================================= */

        renderGrid() {


            const grid = this.modal.querySelector(

                "#encyclopediaGrid"

            );


            const empty = this.modal.querySelector(

                "#encyclopediaEmpty"

            );


            const catalog = this.getCatalog();

            const discovered = this.getDiscovered();


            let filtered = catalog.filter(target => {


                const isDiscovered =

                    discovered.has(target.id);


                /* SEARCH */

                const matchesSearch =

                    target.name.toLowerCase().includes(

                        this.searchQuery

                    ) ||

                    target.type.toLowerCase().includes(

                        this.searchQuery

                    );


                if (!matchesSearch) return false;



                /* FILTER */

                if (this.currentFilter === "discovered") {

                    return isDiscovered;

                }


                if (this.currentFilter === "undiscovered") {

                    return !isDiscovered;

                }


                if (

                    !["all", "discovered", "undiscovered"].includes(

                        this.currentFilter

                    )

                ) {

                    return (

                        target.type === this.currentFilter

                    );

                }


                return true;

            });



            grid.innerHTML = filtered.map(target => {


                const isDiscovered =

                    discovered.has(target.id);


                const selected =

                    this.selectedTarget === target.id;


                const stars =

                    isDiscovered

                        ? "★".repeat(target.difficulty)

                        : "✦".repeat(target.difficulty);


                return `

                    <article

                        class="encyclopedia-card

                        ${isDiscovered ? "discovered" : "undiscovered"}

                        ${selected ? "selected" : ""}"

                        data-celestial-id="${this.escapeHTML(target.id)}"

                    >


                        <div class="celestial-card-visual">

                            <div class="celestial-orbit">

                                <div class="celestial-object">

                                    ${isDiscovered ? "✦" : "?"}

                                </div>

                            </div>


                            <span class="celestial-status">

                                ${isDiscovered ? "DISCOVERED" : "UNKNOWN"}

                            </span>

                        </div>



                        <div class="celestial-card-info">


                            <span class="celestial-type">

                                ${isDiscovered ? this.escapeHTML(target.type) : "미확인 천체"}

                            </span>


                            <h3>

                                ${isDiscovered ? this.escapeHTML(target.name) : "UNKNOWN"}

                            </h3>


                            <div class="celestial-difficulty">

                                ${stars}

                            </div>


                        </div>


                    </article>

                `;

            }).join("");


            empty.hidden = filtered.length > 0;

        },


        /* =================================
           13. SELECT TARGET
        ================================= */

        selectTarget(targetId) {


            const discovered = this.getDiscovered();


            if (!discovered.has(targetId)) {

                BTS.ui.notify(

                    "아직 관측하지 못한 천체입니다.",

                    "warning"

                );

                return;

            }


            this.selectedTarget = targetId;


            this.renderGrid();

            this.renderDetails(targetId);


        },


        /* =================================
           14. RENDER DETAILS
        ================================= */

        renderDetails(targetId) {


            const target = this.getCatalog().find(

                item => item.id === targetId

            );


            if (!target) return;


            const detail = this.modal.querySelector(

                "#encyclopediaDetail"

            );


            detail.innerHTML = `

                <div class="encyclopedia-detail-content">


                    <div class="detail-icon">

                        ✦

                    </div>



                    <div class="detail-information">


                        <span class="detail-eyebrow">

                            CELESTIAL RECORD

                        </span>


                        <h3>

                            ${this.escapeHTML(target.name)}

                        </h3>


                        <span class="detail-type">

                            ${this.escapeHTML(target.type)}

                        </span>


                        <p>

                            ${this.escapeHTML(

                                this.descriptions[target.id] ||

                                "기록된 상세 정보가 없습니다."

                            )}

                        </p>


                        <div class="detail-difficulty">

                            관측 난이도 :

                            ${"★".repeat(target.difficulty)}

                        </div>


                        <span class="detail-confirmed">

                            ✓ 관측 기록 확인 완료

                        </span>


                    </div>


                </div>

            `;


        },


        /* =================================
           15. CLEAR DETAILS
        ================================= */

        clearDetails() {


            const detail = this.modal.querySelector(

                "#encyclopediaDetail"

            );


            detail.innerHTML = `

                <div class="detail-placeholder">

                    <span>✦</span>

                    <p>

                        발견한 천체를 선택하면<br>

                        상세 기록을 확인할 수 있습니다.

                    </p>

                </div>

            `;


        },


        /* =================================
           16. HTML ESCAPE
        ================================= */

        escapeHTML(value) {

            return String(value).replace(

                /[&<>"']/g,

                character => ({

                    "&": "&amp;",

                    "<": "&lt;",

                    ">": "&gt;",

                    '"': "&quot;",

                    "'": "&#039;"

                })[character]

            );

        }

    };


    /* =====================================
       17. GLOBAL CONNECTION
    ===================================== */

    window.EncyclopediaUI = EncyclopediaUI;


    /* =====================================
       18. INITIALIZATION
    ===================================== */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            () => EncyclopediaUI.init()

        );

    } else {

        EncyclopediaUI.init();

    }


})();