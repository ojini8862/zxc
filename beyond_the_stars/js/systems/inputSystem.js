/* =========================================
   BEYOND THE STARS
   INPUT SYSTEM

   Version : 1.0
   STEP    : 12

   Responsibilities:
   - Keyboard Input
   - Player Movement Input
   - Interaction Input
   - Escape Input
   - Mobile Touch Input
   - Input Event Management
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */


const INPUT_CONFIG = {

    movementKeys: {

        left: ["a", "arrowleft"],

        right: ["d", "arrowright"],

        up: ["w", "arrowup"],

        down: ["s", "arrowdown"]

    },

    interactionKey: "e",

    escapeKey: "escape",

    preventDefault: true

};


/* =========================================
   02. INPUT MANAGER
========================================= */


const InputManager = {


    initialized: false,

    enabled: true,

    pressedKeys: new Set(),

    movement: {

        x: 0,

        y: 0

    },


    touchPointers: new Map(),


/* =========================================
   03. INITIALIZATION
========================================= */


    init() {

        if (this.initialized) return;

        this.initialized = true;


        this.bindKeyboard();

        this.bindTouch();

        this.bindWindowEvents();


        console.log(

            "BEYOND THE STARS : INPUT SYSTEM READY"

        );

    },


/* =========================================
   04. INPUT VALIDATION
========================================= */


    isEditable(element) {

        if (!element) return false;


        return Boolean(

            element.closest(

                'input, textarea, select, ' +

                '[contenteditable="true"]'

            )

        );

    },


    isMovementKey(key) {

        return Object.values(

            INPUT_CONFIG.movementKeys

        ).some(keys => keys.includes(key));

    },


/* =========================================
   05. KEYBOARD INPUT
========================================= */


    bindKeyboard() {


        document.addEventListener(

            "keydown",

            event => {

                if (!this.enabled) return;


                if (this.isEditable(event.target)) {
                    return;
                }


                const key = event.key.toLowerCase();


                if (

                    this.isMovementKey(key) &&

                    INPUT_CONFIG.preventDefault

                ) {

                    event.preventDefault();

                }


                if (event.repeat) return;


                this.pressedKeys.add(key);


                this.emit(

                    "bts:input:keydown",

                    { key }

                );


                this.handleKeyAction(key);

                this.updateMovement();

            }

        );


        document.addEventListener(

            "keyup",

            event => {

                const key = event.key.toLowerCase();


                this.pressedKeys.delete(key);


                this.emit(

                    "bts:input:keyup",

                    { key }

                );


                this.updateMovement();

            }

        );

    },


/* =========================================
   06. KEY ACTION ROUTER
========================================= */


    handleKeyAction(key) {


        /* INTERACTION */

        if (

            key === INPUT_CONFIG.interactionKey

        ) {

            this.emit("bts:interact");

        }


        /* ESCAPE */

        if (

            key === INPUT_CONFIG.escapeKey

        ) {

            this.emit("bts:escape");

        }

    },


/* =========================================
   07. MOVEMENT INPUT
========================================= */


    updateMovement() {


        const keys = this.pressedKeys;


        let x = 0;

        let y = 0;


        /* LEFT */

        if (

            INPUT_CONFIG.movementKeys.left.some(

                key => keys.has(key)

            )

        ) {

            x--;

        }


        /* RIGHT */

        if (

            INPUT_CONFIG.movementKeys.right.some(

                key => keys.has(key)

            )

        ) {

            x++;

        }


        /* UP */

        if (

            INPUT_CONFIG.movementKeys.up.some(

                key => keys.has(key)

            )

        ) {

            y--;

        }


        /* DOWN */

        if (

            INPUT_CONFIG.movementKeys.down.some(

                key => keys.has(key)

            )

        ) {

            y++;

        }


        /* NORMALIZE DIAGONAL MOVEMENT */

        if (x !== 0 && y !== 0) {

            const length = Math.sqrt(

                x * x + y * y

            );


            x /= length;

            y /= length;

        }


        const changed =

            this.movement.x !== x ||

            this.movement.y !== y;


        this.movement = {

            x,

            y

        };


        if (changed) {

            this.emit(

                "bts:input:move",

                this.getMovement()

            );

        }

    },


/* =========================================
   08. MOBILE TOUCH INPUT
========================================= */


    bindTouch() {


        document.addEventListener(

            "pointerdown",

            event => {

                const button = event.target.closest(

                    "[data-input-action]"

                );


                if (!button) return;

                if (!this.enabled) return;


                const action =

                    button.dataset.inputAction;


                if (

                    ["left", "right", "up", "down"].includes(

                        action

                    )

                ) {

                    event.preventDefault();


                    this.touchPointers.set(

                        event.pointerId,

                        action

                    );


                    this.pressedKeys.add(

                        `touch:${action}`

                    );


                    this.updateTouchMovement();

                }


                else if (action === "interact") {

                    this.emit("bts:interact");

                }


                else if (action === "escape") {

                    this.emit("bts:escape");

                }

            }

        );


        document.addEventListener(

            "pointerup",

            event => {

                this.releaseTouch(event.pointerId);

            }

        );


        document.addEventListener(

            "pointercancel",

            event => {

                this.releaseTouch(event.pointerId);

            }

        );


        document.addEventListener(

            "lostpointercapture",

            event => {

                this.releaseTouch(event.pointerId);

            }

        );

    },


    releaseTouch(pointerId) {


        const action = this.touchPointers.get(

            pointerId

        );


        if (!action) return;


        this.pressedKeys.delete(

            `touch:${action}`

        );


        this.touchPointers.delete(pointerId);


        this.updateTouchMovement();

    },


    updateTouchMovement() {


        const actions = Array.from(

            this.touchPointers.values()

        );


        let x = 0;

        let y = 0;


        if (actions.includes("left")) x--;

        if (actions.includes("right")) x++;

        if (actions.includes("up")) y--;

        if (actions.includes("down")) y++;


        this.movement = {

            x,

            y

        };


        if (x !== 0 && y !== 0) {

            const length = Math.sqrt(

                x * x + y * y

            );


            this.movement.x /= length;

            this.movement.y /= length;

        }


        this.emit(

            "bts:input:move",

            this.getMovement()

        );

    },


/* =========================================
   09. WINDOW EVENTS
========================================= */


    bindWindowEvents() {


        window.addEventListener(

            "blur",

            () => {

                this.clearInput();

            }

        );


        document.addEventListener(

            "visibilitychange",

            () => {

                if (document.hidden) {

                    this.clearInput();

                }

            }

        );


    },


/* =========================================
   10. INPUT STATE
========================================= */


    getMovement() {

        return {

            x: this.movement.x,

            y: this.movement.y

        };

    },


    isPressed(key) {

        return this.pressedKeys.has(

            String(key).toLowerCase()

        );

    },


    clearInput() {


        this.pressedKeys.clear();

        this.touchPointers.clear();


        this.movement = {

            x: 0,

            y: 0

        };


        this.emit(

            "bts:input:move",

            this.getMovement()

        );

    },


/* =========================================
   11. INPUT CONTROL
========================================= */


    setEnabled(value) {

        this.enabled = Boolean(value);


        if (!this.enabled) {

            this.clearInput();

        }

    },


    isEnabled() {

        return this.enabled;

    },


/* =========================================
   12. EVENT CONNECTION
========================================= */


    emit(eventName, data = {}) {


        if (

            window.BTS &&

            window.BTS.events

        ) {

            window.BTS.events.emit(

                eventName,

                data

            );

        }

    },


/* =========================================
   13. RESET
========================================= */


    reset() {

        this.clearInput();

        this.enabled = true;

    },


/* =========================================
   14. DESTROY
========================================= */


    destroy() {


        this.clearInput();

        this.initialized = false;

    }

};


/* =========================================
   15. GLOBAL CONNECTION
========================================= */


window.InputManager = InputManager;


if (window.BTS) {

    window.BTS.input = InputManager;

}


/* =========================================
   16. INITIALIZATION
========================================= */


if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => {

            InputManager.init();

        },

        { once: true }

    );

}

else {

    InputManager.init();

}


/* =========================================
   END OF INPUT SYSTEM
========================================= */


})();