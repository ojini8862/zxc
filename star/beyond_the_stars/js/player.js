/* =========================================
   BEYOND THE STARS
   PLAYER MOVEMENT SYSTEM

   Version : 1.0
   STEP    : 12

   Features:
   - Player Movement
   - Running System
   - Jump Physics
   - Collision Detection
   - Character Animation States
   - Keyboard Control
   - Mobile Touch Control
   - Object Interaction
========================================= */


(() => {


/* =========================================
   01. PLAYER CONFIGURATION
========================================= */


const PLAYER_CONFIG = {

    width: 64,

    height: 104,

    moveSpeed: 220,

    runMultiplier: 1.55,

    jumpVelocity: 560,

    gravity: 1500,

    maxFallSpeed: 900,

    floorOffset: 0,

    interactionRange: 110,

    worldSelector:

        "[data-player-world], #gameWorld, .game-world",

    playerSelector:

        "[data-player], #player, .player-character"

};


/* =========================================
   02. PLAYER STATE
========================================= */


const PlayerState = {

    x: 80,

    y: 0,

    velocityX: 0,

    velocityY: 0,

    facing: 1,

    grounded: false,

    moving: false,

    running: false,

    jumping: false,

    enabled: true

};


/* =========================================
   03. INPUT STATE
========================================= */


const PlayerInput = {

    left: false,

    right: false,

    run: false,

    jump: false

};


/* =========================================
   04. PLAYER CONTROLLER
========================================= */


const PlayerController = {


    initialized: false,

    world: null,

    element: null,

    animationFrame: null,

    lastFrame: 0,

    currentInteractable: null,

    controls: null,

    layoutReady: false,


    /* =====================================
       INITIALIZATION
    ===================================== */


    init() {


        if (this.initialized) return;


        this.world = document.querySelector(

            PLAYER_CONFIG.worldSelector

        );


        this.element = document.querySelector(

            PLAYER_CONFIG.playerSelector

        );


        if (!this.world || !this.element) {

            console.warn(

                "PLAYER SYSTEM: Game world or player element missing."

            );

            return false;

        }


        this.initialized = true;


        this.preparePlayer();


        this.bindKeyboard();


        this.bindTouchControls();


        this.bindGameEvents();


        this.setInitialPosition();


        this.lastFrame = performance.now();


        this.loop();


        this.emit("bts:playerready");


        console.log(

            "BEYOND THE STARS : PLAYER SYSTEM READY"

        );


        return true;

    },


    /* =====================================
       PREPARE PLAYER
    ===================================== */


    preparePlayer() {


        const style = getComputedStyle(this.world);


        if (style.position === "static") {

            this.world.style.position = "relative";

        }


        this.element.style.position = "absolute";

        this.element.style.left = "0";

        this.element.style.top = "0";

        this.element.style.width =

            `${PLAYER_CONFIG.width}px`;

        this.element.style.height =

            `${PLAYER_CONFIG.height}px`;

        this.element.style.transformOrigin =

            "bottom center";

        this.element.style.willChange =

            "transform";


        this.element.setAttribute(

            "aria-label",

            "DEV"

        );


        this.updateVisual();

    },


    /* =====================================
       INITIAL POSITION
    ===================================== */


    setInitialPosition() {


        const startX = Number(

            this.element.dataset.startX

        );


        const startY = Number(

            this.element.dataset.startY

        );


        PlayerState.x = Number.isFinite(startX)

            ? startX

            : 80;


        const ground = this.getGroundY();


        PlayerState.y = Number.isFinite(startY)

            ? startY

            : ground;


        PlayerState.velocityX = 0;

        PlayerState.velocityY = 0;


        PlayerState.grounded = true;


        this.layoutReady = true;


        this.render();

    },


    /* =====================================
       GET WORLD SIZE
    ===================================== */


    getWorldSize() {


        return {

            width: this.world.clientWidth,

            height: this.world.clientHeight

        };

    },


    /* =====================================
       GET PLAYER SIZE
    ===================================== */


    getPlayerSize() {


        return {

            width: this.element.offsetWidth ||

                PLAYER_CONFIG.width,

            height: this.element.offsetHeight ||

                PLAYER_CONFIG.height

        };

    },


    /* =====================================
       GROUND POSITION
    ===================================== */


    getGroundY() {


        const world = this.getWorldSize();

        const player = this.getPlayerSize();


        return Math.max(

            0,

            world.height -

            player.height -

            PLAYER_CONFIG.floorOffset

        );

    },


    /* =====================================
       KEYBOARD INPUT
    ===================================== */


    bindKeyboard() {


        document.addEventListener(

            "keydown",

            event => {


                if (this.isTyping(event.target)) {

                    return;

                }


                if (!this.canMove()) return;


                switch (event.code) {


                    case "ArrowLeft":

                    case "KeyA":

                        PlayerInput.left = true;

                        event.preventDefault();

                        break;


                    case "ArrowRight":

                    case "KeyD":

                        PlayerInput.right = true;

                        event.preventDefault();

                        break;


                    case "ShiftLeft":

                    case "ShiftRight":

                        PlayerInput.run = true;

                        break;


                    case "ArrowUp":

                    case "KeyW":

                        PlayerInput.jump = true;

                        event.preventDefault();

                        break;


                    case "Space":

                        if (

                            !window.BTS.app.dialogueActive

                        ) {

                            PlayerInput.jump = true;

                            event.preventDefault();

                        }

                        break;

                }

            }

        );


        document.addEventListener(

            "keyup",

            event => {


                switch (event.code) {


                    case "ArrowLeft":

                    case "KeyA":

                        PlayerInput.left = false;

                        break;


                    case "ArrowRight":

                    case "KeyD":

                        PlayerInput.right = false;

                        break;


                    case "ShiftLeft":

                    case "ShiftRight":

                        PlayerInput.run = false;

                        break;


                    case "ArrowUp":

                    case "KeyW":

                    case "Space":

                        PlayerInput.jump = false;

                        break;

                }

            }

        );


        window.addEventListener(

            "blur",

            () => this.clearInput()

        );

    },


    /* =====================================
       TYPING DETECTION
    ===================================== */


    isTyping(target) {


        if (!target) return false;


        return (

            target.tagName === "INPUT" ||

            target.tagName === "TEXTAREA" ||

            target.isContentEditable

        );

    },


    /* =====================================
       MOBILE TOUCH CONTROLS
    ===================================== */


    bindTouchControls() {


        this.createTouchControls();


        const buttons = document.querySelectorAll(

            "[data-player-control]"

        );


        buttons.forEach(button => {


            const action =

                button.dataset.playerControl;


            button.addEventListener(

                "pointerdown",

                event => {


                    event.preventDefault();


                    if (!this.canMove()) return;


                    button.setPointerCapture(

                        event.pointerId

                    );


                    this.setInput(action, true);

                }

            );


            const release = () => {

                this.setInput(action, false);

            };


            button.addEventListener(

                "pointerup",

                release

            );


            button.addEventListener(

                "pointercancel",

                release

            );


            button.addEventListener(

                "lostpointercapture",

                release

            );

        });

    },


    /* =====================================
       CREATE MOBILE CONTROLS
    ===================================== */


    createTouchControls() {


        const isMobile = window.matchMedia(

            "(pointer: coarse), (max-width: 900px)"

        ).matches;


        if (!isMobile) return;


        if (

            document.querySelector(

                "[data-player-controls]"

            )

        ) {

            return;

        }


        const container = document.createElement(

            "div"

        );


        container.className = "player-touch-controls";

        container.dataset.playerControls = "";


        const buttons = [

            {

                action: "left",

                label: "◀",

                title: "왼쪽 이동"

            },

            {

                action: "right",

                label: "▶",

                title: "오른쪽 이동"

            },

            {

                action: "run",

                label: "RUN",

                title: "달리기"

            },

            {

                action: "jump",

                label: "↑",

                title: "점프"

            }

        ];


        buttons.forEach(item => {


            const button = document.createElement(

                "button"

            );


            button.type = "button";

            button.className = "player-control-button";

            button.dataset.playerControl =

                item.action;


            button.textContent = item.label;

            button.setAttribute(

                "aria-label",

                item.title

            );


            container.appendChild(button);

        });


        document.body.appendChild(container);


        this.controls = container;


        this.injectControlStyles();

    },


    /* =====================================
       MOBILE CONTROL STYLES
    ===================================== */


    injectControlStyles() {


        if (

            document.querySelector(

                "#playerControlStyles"

            )

        ) {

            return;

        }


        const style = document.createElement(

            "style"

        );


        style.id = "playerControlStyles";


        style.textContent = `

            .player-touch-controls {

                position: fixed;

                left: 0;

                right: 0;

                bottom: max(22px, env(safe-area-inset-bottom));

                z-index: 999;

                display: flex;

                justify-content: space-between;

                align-items: center;

                padding: 0 24px;

                pointer-events: none;

                user-select: none;

            }


            .player-control-button {

                width: 62px;

                height: 62px;

                border-radius: 50%;

                border: 1px solid rgba(150,220,255,.4);

                background: rgba(8,25,45,.72);

                color: #bceeff;

                font-size: 23px;

                font-weight: bold;

                backdrop-filter: blur(12px);

                pointer-events: auto;

                touch-action: none;

                box-shadow: 0 0 20px rgba(40,160,255,.15);

            }


            .player-control-button:active {

                background: rgba(40,130,200,.8);

                transform: scale(.92);

            }


            @media (min-width: 901px) and (pointer: fine) {

                .player-touch-controls {

                    display: none;

                }

            }

        `;


        document.head.appendChild(style);

    },


    /* =====================================
       SET INPUT
    ===================================== */


    setInput(action, value) {


        if (!(action in PlayerInput)) return;


        PlayerInput[action] = value;

    },


    /* =====================================
       CLEAR INPUT
    ===================================== */


    clearInput() {


        Object.keys(PlayerInput).forEach(key => {

            PlayerInput[key] = false;

        });

    },


    /* =====================================
       GAME EVENTS
    ===================================== */


    bindGameEvents() {


        BTS.events.on(

            "bts:pause",

            () => this.clearInput()

        );


        BTS.events.on(

            "bts:windowhidden",

            () => this.clearInput()

        );


        BTS.events.on(

            "bts:newgame",

            () => {

                this.clearInput();

                this.setInitialPosition();

            }

        );


        BTS.events.on(

            "bts:reset",

            () => {

                this.clearInput();

                this.setInitialPosition();

            }

        );


        BTS.events.on(

            "bts:interact",

            () => this.interact()

        );


        BTS.events.on(

            "bts:playerteleport",

            data => {

                this.setPosition(

                    data.x,

                    data.y

                );

            }

        );

    },


    /* =====================================
       MOVEMENT PERMISSION
    ===================================== */


    canMove() {


        if (!PlayerState.enabled) return false;


        if (!window.BTS) return false;


        if (!BTS.app.started) return false;


        if (BTS.app.paused) return false;


        if (BTS.app.dialogueActive) return false;


        return true;

    },


    /* =====================================
       MAIN GAME LOOP
    ===================================== */


    loop() {


        const now = performance.now();


        let delta = (

            now - this.lastFrame

        ) / 1000;


        this.lastFrame = now;


        delta = Math.min(

            delta,

            0.033

        );


        if (this.canMove()) {

            this.update(delta);

        }


        this.animationFrame = requestAnimationFrame(

            () => this.loop()

        );

    },


    /* =====================================
       UPDATE PLAYER
    ===================================== */


    update(delta) {


        const world = this.getWorldSize();


        if (!world.width || !world.height) {

            return;

        }


        const oldX = PlayerState.x;

        const oldY = PlayerState.y;


        this.updateHorizontal(delta);


        this.updateVertical(delta);


        this.updateNearbyObjects();


        this.updateVisual();


        this.render();


        if (

            oldX !== PlayerState.x ||

            oldY !== PlayerState.y

        ) {

            this.emit(

                "bts:playermove",

                this.getState()

            );

        }

    },


    /* =====================================
       HORIZONTAL MOVEMENT
    ===================================== */


    updateHorizontal(delta) {


        let direction = 0;


        if (PlayerInput.left) {

            direction -= 1;

        }


        if (PlayerInput.right) {

            direction += 1;

        }


        PlayerState.moving = direction !== 0;


        PlayerState.running = (

            PlayerState.moving &&

            PlayerInput.run

        );


        if (direction !== 0) {

            PlayerState.facing = direction;

        }


        const speed =

            PLAYER_CONFIG.moveSpeed *

            (

                PlayerState.running

                    ? PLAYER_CONFIG.runMultiplier

                    : 1

            );


        PlayerState.velocityX = direction * speed;


        const candidateX =

            PlayerState.x +

            PlayerState.velocityX * delta;


        const player = this.getPlayerSize();

        const world = this.getWorldSize();


        let nextX = candidateX;


        const obstacles = this.getObstacles();


        for (const obstacle of obstacles) {


            if (!obstacle.solid) continue;


            if (

                this.intersects(

                    nextX,

                    PlayerState.y,

                    player.width,

                    player.height,

                    obstacle

                )

            ) {


                if (direction > 0) {

                    nextX = obstacle.x - player.width;

                }


                if (direction < 0) {

                    nextX = obstacle.x + obstacle.width;

                }

            }

        }


        PlayerState.x = Math.max(

            0,

            Math.min(

                nextX,

                world.width - player.width

            )

        );

    },


    /* =====================================
       VERTICAL MOVEMENT
    ===================================== */


    updateVertical(delta) {


        const player = this.getPlayerSize();


        if (

            PlayerInput.jump &&

            PlayerState.grounded

        ) {


            PlayerState.velocityY =

                -PLAYER_CONFIG.jumpVelocity;


            PlayerState.grounded = false;


            PlayerState.jumping = true;


            this.emit(

                "bts:playerjump",

                this.getState()

            );


            if (BTS.effect) {

                BTS.effect.vibrate(20);

            }

        }


        PlayerInput.jump = false;


        PlayerState.velocityY +=

            PLAYER_CONFIG.gravity * delta;


        PlayerState.velocityY = Math.min(

            PlayerState.velocityY,

            PLAYER_CONFIG.maxFallSpeed

        );


        const oldY = PlayerState.y;


        let nextY =

            PlayerState.y +

            PlayerState.velocityY * delta;


        const world = this.getWorldSize();


        const obstacles = this.getObstacles();


        PlayerState.grounded = false;


        /* GROUND COLLISION */


        const groundY = this.getGroundY();


        if (nextY >= groundY) {

            nextY = groundY;

            PlayerState.velocityY = 0;

            PlayerState.grounded = true;

        }


        /* PLATFORM COLLISION */


        for (const obstacle of obstacles) {


            const horizontalOverlap =

                PlayerState.x + player.width >

                    obstacle.x &&

                PlayerState.x <

                    obstacle.x + obstacle.width;


            if (!horizontalOverlap) continue;


            const oldBottom =

                oldY + player.height;


            const nextBottom =

                nextY + player.height;


            if (

                PlayerState.velocityY >= 0 &&

                oldBottom <= obstacle.y + 8 &&

                nextBottom >= obstacle.y &&

                (obstacle.platform || obstacle.solid)

            ) {


                nextY =

                    obstacle.y - player.height;


                PlayerState.velocityY = 0;

                PlayerState.grounded = true;

            }


            /* CEILING COLLISION */


            if (

                PlayerState.velocityY < 0 &&

                nextY < obstacle.y + obstacle.height &&

                oldY >= obstacle.y + obstacle.height - 8

            ) {


                nextY =

                    obstacle.y + obstacle.height;


                PlayerState.velocityY = 0;

            }

        }


        PlayerState.y = Math.max(

            0,

            nextY

        );


        PlayerState.jumping =

            !PlayerState.grounded;

    },


    /* =====================================
       COLLISION OBJECTS
    ===================================== */


    getObstacles() {


        const worldRect =

            this.world.getBoundingClientRect();


        return Array.from(

            this.world.querySelectorAll(

                "[data-solid], [data-platform]"

            )

        )

        .filter(element =>

            element !== this.element &&

            !this.element.contains(element)

        )

        .map(element => {


            const rect =

                element.getBoundingClientRect();


            return {

                x: rect.left - worldRect.left,

                y: rect.top - worldRect.top,

                width: rect.width,

                height: rect.height,

                solid: element.hasAttribute(

                    "data-solid"

                ),

                platform: element.hasAttribute(

                    "data-platform"

                )

            };

        });

    },


    /* =====================================
       COLLISION CHECK
    ===================================== */


    intersects(x, y, width, height, rect) {


        return (

            x < rect.x + rect.width &&

            x + width > rect.x &&

            y < rect.y + rect.height &&

            y + height > rect.y

        );

    },


    /* =====================================
       OBJECT DETECTION
    ===================================== */


    updateNearbyObjects() {


        const objects = Array.from(

            this.world.querySelectorAll(

                "[data-interactable]"

            )

        );


        const playerRect =

            this.element.getBoundingClientRect();


        let nearest = null;

        let nearestDistance =

            PLAYER_CONFIG.interactionRange;


        objects.forEach(object => {


            const rect =

                object.getBoundingClientRect();


            const dx =

                playerRect.left +

                playerRect.width / 2 -

                (

                    rect.left +

                    rect.width / 2

                );


            const dy =

                playerRect.top +

                playerRect.height / 2 -

                (

                    rect.top +

                    rect.height / 2

                );


            const distance = Math.sqrt(

                dx * dx + dy * dy

            );


            if (distance < nearestDistance) {

                nearestDistance = distance;

                nearest = object;

            }

        });


        if (nearest !== this.currentInteractable) {


            this.currentInteractable = nearest;


            this.emit(

                "bts:playernearby",

                {

                    target: nearest

                }

            );

        }

    },


    /* =====================================
       INTERACTION
    ===================================== */


    interact() {


        if (!this.canMove()) return;


        if (!this.currentInteractable) {


            this.emit(

                "bts:interactempty"

            );


            return;

        }


        this.emit(

            "bts:playerinteract",

            {

                target: this.currentInteractable,

                type:

                    this.currentInteractable.dataset.interactable

            }

        );

    },


    /* =====================================
       VISUAL STATE
    ===================================== */


    updateVisual() {


        if (!this.element) return;


        const classes = [

            "is-idle",

            "is-walking",

            "is-running",

            "is-jumping",

            "facing-left",

            "facing-right"

        ];


        this.element.classList.remove(

            ...classes

        );


        if (PlayerState.jumping) {

            this.element.classList.add(

                "is-jumping"

            );

        }

        else if (PlayerState.running) {

            this.element.classList.add(

                "is-running"

            );

        }

        else if (PlayerState.moving) {

            this.element.classList.add(

                "is-walking"

            );

        }

        else {

            this.element.classList.add(

                "is-idle"

            );

        }


        this.element.classList.add(

            PlayerState.facing === -1

                ? "facing-left"

                : "facing-right"

        );

    },


    /* =====================================
       RENDER
    ===================================== */


    render() {


        this.element.style.transform =

            `translate3d(

                ${PlayerState.x}px,

                ${PlayerState.y}px,

                0

            ) scaleX(${PlayerState.facing})`;

    },


    /* =====================================
       TELEPORT
    ===================================== */


    setPosition(x, y) {


        PlayerState.x = Number(x);

        PlayerState.y = Number(y);


        PlayerState.velocityX = 0;

        PlayerState.velocityY = 0;


        this.render();

    },


    /* =====================================
       ENABLE / DISABLE
    ===================================== */


    enable() {

        PlayerState.enabled = true;

    },


    disable() {

        PlayerState.enabled = false;

        this.clearInput();

    },


    /* =====================================
       GET PLAYER STATE
    ===================================== */


    getState() {


        return {

            x: PlayerState.x,

            y: PlayerState.y,

            facing: PlayerState.facing,

            grounded: PlayerState.grounded,

            moving: PlayerState.moving,

            running: PlayerState.running,

            jumping: PlayerState.jumping,

            enabled: PlayerState.enabled

        };

    },


    /* =====================================
       EVENT EMITTER
    ===================================== */


    emit(eventName, data = {}) {


        if (!window.BTS) return;


        BTS.events.emit(

            eventName,

            data

        );

    }

};


/* =========================================
   05. GLOBAL PLAYER API
========================================= */


window.PlayerManager = PlayerController;


if (window.BTS) {


    BTS.player = {


        getState: () =>

            PlayerController.getState(),


        setPosition: (x, y) =>

            PlayerController.setPosition(x, y),


        enable: () =>

            PlayerController.enable(),


        disable: () =>

            PlayerController.disable(),


        interact: () =>

            PlayerController.interact()

    };

}


/* =========================================
   06. INITIALIZATION
========================================= */


if (document.readyState === "loading") {


    document.addEventListener(

        "DOMContentLoaded",

        () => {

            PlayerController.init();

        }

    );


} else {


    PlayerController.init();

}


/* =========================================
   END OF PLAYER.JS
========================================= */


})();