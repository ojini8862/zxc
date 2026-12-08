/* =========================================
   BEYOND THE STARS
   AUDIO ENGINE

   Version : 1.0
   STEP    : 10

   Responsibilities:
   - Background Music
   - Sound Effects
   - Chapter Music
   - Audio Volume
   - Audio Transitions
   - Web Audio API
========================================= */


(() => {


/* =========================================
   01. AUDIO CONFIGURATION
========================================= */


const AUDIO_CONFIG = {

    musicVolume: 0.35,

    soundVolume: 0.45,

    fadeDuration: 1500,

    enabled: true,

    musicEnabled: true,

    soundEnabled: true

};


/* =========================================
   02. BACKGROUND MUSIC DATABASE
========================================= */


const BGM_DATABASE = {


    title: {

        src: "./assets/audio/bgm/title.mp3",

        loop: true

    },


    prologue: {

        src: "./assets/audio/bgm/prologue.mp3",

        loop: true

    },


    departure: {

        src: "./assets/audio/bgm/departure.mp3",

        loop: true

    },


    survival: {

        src: "./assets/audio/bgm/survival.mp3",

        loop: true

    },


    exploration: {

        src: "./assets/audio/bgm/exploration.mp3",

        loop: true

    },


    earth_discovery: {

        src: "./assets/audio/bgm/earth.mp3",

        loop: true

    },


    revelation: {

        src: "./assets/audio/bgm/revelation.mp3",

        loop: true

    },


    new_humanity: {

        src: "./assets/audio/bgm/ending.mp3",

        loop: true

    }

};


/* =========================================
   03. SOUND EFFECT DATABASE
========================================= */


const SFX_DATABASE = {


    ui: {

        notes: [640],

        duration: 0.06,

        type: "sine"

    },


    dialogue: {

        notes: [520],

        duration: 0.04,

        type: "sine"

    },


    discovery: {

        notes: [523, 659, 784, 1046],

        duration: 0.18,

        type: "sine"

    },


    food: {

        notes: [392, 523],

        duration: 0.12,

        type: "triangle"

    },


    sleep: {

        notes: [440, 349, 261],

        duration: 0.35,

        type: "sine"

    },


    damage: {

        notes: [180, 130],

        duration: 0.12,

        type: "sawtooth"

    },


    scan: {

        notes: [440, 660, 880],

        duration: 0.15,

        type: "triangle"

    },


    chapter: {

        notes: [392, 523, 659],

        duration: 0.25,

        type: "sine"

    },


    earth: {

        notes: [261, 392, 523, 784, 1046],

        duration: 0.4,

        type: "sine"

    },


    reveal: {

        notes: [220, 330, 440, 660],

        duration: 0.35,

        type: "sine"

    },


    ending: {

        notes: [392, 494, 587, 784, 988],

        duration: 0.45,

        type: "sine"

    },


    gameover: {

        notes: [330, 220, 165],

        duration: 0.4,

        type: "triangle"

    },


    error: {

        notes: [220, 180],

        duration: 0.1,

        type: "square"

    }

};


/* =========================================
   04. AUDIO MANAGER
========================================= */


const AudioManager = {


    initialized: false,

    unlocked: false,

    audioContext: null,

    currentBGM: null,

    currentTrack: null,

    desiredTrack: null,

    paused: false,


    /* ---------- INITIALIZATION ---------- */


    init() {

        if (this.initialized) return;

        this.initialized = true;


        this.bindEvents();


        this.musicVolume =

            window.BTS.app.settings.musicVolume;


        this.soundVolume =

            window.BTS.app.settings.soundVolume;


        this.desiredTrack =

            window.BTS.app.currentScene === "title"

                ? "title"

                : "prologue";


        console.log(

            "BEYOND THE STARS : AUDIO ENGINE INITIALIZED"

        );

    },


    /* =====================================
       05. AUDIO CONTEXT
    ===================================== */


    unlock() {

        if (!this.audioContext) {

            const AudioContextClass =

                window.AudioContext ||

                window.webkitAudioContext;


            if (!AudioContextClass) {

                return false;

            }


            this.audioContext =

                new AudioContextClass();

        }


        if (this.audioContext.state === "suspended") {

            this.audioContext.resume();

        }


        this.unlocked = true;


        if (this.desiredTrack) {

            this.playBGM(this.desiredTrack);

        }


        return true;

    },


    /* =====================================
       06. BACKGROUND MUSIC
    ===================================== */


    playBGM(trackId, options = {}) {

        const track = BGM_DATABASE[trackId];


        if (!track) {

            console.warn(

                "BGM NOT FOUND:",

                trackId

            );

            return false;

        }


        this.desiredTrack = trackId;


        if (!this.unlocked) {

            return true;

        }


        if (

            this.currentTrack === trackId &&

            this.currentBGM

        ) {

            if (this.currentBGM.paused && !this.paused) {

                this.currentBGM.play();

            }

            return true;

        }


        const oldBGM = this.currentBGM;


        /* STOP PREVIOUS MUSIC */


        if (oldBGM) {

            this.fadeAudio(

                oldBGM,

                oldBGM.volume,

                0,

                options.fadeDuration ||

                AUDIO_CONFIG.fadeDuration,

                () => {

                    oldBGM.pause();

                    oldBGM.currentTime = 0;

                }

            );

        }


        /* CREATE NEW AUDIO */


        const audio = new Audio(track.src);


        audio.loop = track.loop;

        audio.volume = 0;

        audio.preload = "auto";


        audio.addEventListener(

            "error",

            () => {

                console.warn(

                    "BGM FILE NOT FOUND:",

                    track.src

                );

            },

            { once: true }

        );


        this.currentBGM = audio;

        this.currentTrack = trackId;


        audio.play().then(() => {


            if (this.paused) {

                audio.pause();

                return;

            }


            this.fadeAudio(

                audio,

                0,

                this.musicVolume,

                options.fadeDuration ||

                AUDIO_CONFIG.fadeDuration

            );


        }).catch(error => {

            console.warn(

                "BGM PLAY ERROR:",

                error.message

            );

        });


        return true;

    },


    /* ---------- MUSIC FADE ---------- */


    fadeAudio(

        audio,

        from,

        to,

        duration,

        callback

    ) {

        if (!audio) return;


        const startTime = performance.now();


        const update = now => {


            const progress = Math.min(

                (now - startTime) / duration,

                1

            );


            audio.volume = Math.max(

                0,

                Math.min(

                    1,

                    from + (to - from) * progress

                )

            );


            if (progress < 1) {

                requestAnimationFrame(update);

            } else {

                if (callback) callback();

            }

        };


        requestAnimationFrame(update);

    },


    /* ---------- STOP MUSIC ---------- */


    stopBGM() {

        if (!this.currentBGM) return;


        const audio = this.currentBGM;


        this.fadeAudio(

            audio,

            audio.volume,

            0,

            1000,

            () => {

                audio.pause();

                audio.currentTime = 0;

            }

        );


        this.currentBGM = null;

        this.currentTrack = null;

        this.desiredTrack = null;

    },


    /* ---------- PAUSE MUSIC ---------- */


    pauseBGM() {

        if (!this.currentBGM) return;


        this.paused = true;

        this.currentBGM.pause();

    },


    /* ---------- RESUME MUSIC ---------- */


    resumeBGM() {

        this.paused = false;


        if (!this.currentBGM) {

            if (this.desiredTrack) {

                this.playBGM(this.desiredTrack);

            }

            return;

        }


        this.currentBGM.play().catch(() => {});

    },


    /* =====================================
       07. SOUND EFFECT ENGINE
    ===================================== */


    playSFX(soundId) {


        if (!AUDIO_CONFIG.enabled) return;

        if (!AUDIO_CONFIG.soundEnabled) return;

        if (!this.unlocked) return;


        const sound = SFX_DATABASE[soundId];


        if (!sound) {

            console.warn(

                "SOUND NOT FOUND:",

                soundId

            );

            return;

        }


        if (!this.audioContext) return;


        const context = this.audioContext;

        const now = context.currentTime;


        sound.notes.forEach((frequency, index) => {


            const oscillator =

                context.createOscillator();


            const gain =

                context.createGain();


            const startTime =

                now + index * sound.duration;


            const endTime =

                startTime + sound.duration;


            oscillator.type = sound.type;


            oscillator.frequency.setValueAtTime(

                frequency,

                startTime

            );


            gain.gain.setValueAtTime(

                0.0001,

                startTime

            );


            gain.gain.linearRampToValueAtTime(

                this.soundVolume * 0.25,

                startTime + 0.015

            );


            gain.gain.exponentialRampToValueAtTime(

                0.0001,

                endTime

            );


            oscillator.connect(gain);

            gain.connect(context.destination);


            oscillator.start(startTime);

            oscillator.stop(endTime);


        });

    },


    /* =====================================
       08. VOLUME CONTROL
    ===================================== */


    setMusicVolume(value) {

        this.musicVolume = Math.max(

            0,

            Math.min(1, Number(value))

        );


        if (this.currentBGM && !this.paused) {

            this.currentBGM.volume =

                this.musicVolume;

        }


        return this.musicVolume;

    },


    setSoundVolume(value) {

        this.soundVolume = Math.max(

            0,

            Math.min(1, Number(value))

        );


        return this.soundVolume;

    },


    muteMusic() {

        AUDIO_CONFIG.musicEnabled = false;


        if (this.currentBGM) {

            this.currentBGM.volume = 0;

        }

    },


    unmuteMusic() {

        AUDIO_CONFIG.musicEnabled = true;


        if (this.currentBGM) {

            this.currentBGM.volume =

                this.musicVolume;

        }

    },


    muteSound() {

        AUDIO_CONFIG.soundEnabled = false;

    },


    unmuteSound() {

        AUDIO_CONFIG.soundEnabled = true;

    },


    /* =====================================
       09. CHAPTER MUSIC
    ===================================== */


    playChapterMusic(chapterId) {

        if (!BGM_DATABASE[chapterId]) {

            return false;

        }


        this.playSFX("chapter");


        return this.playBGM(chapterId);

    },


    /* =====================================
       10. GAME EVENT CONNECTION
    ===================================== */


    bindEvents() {


        /* USER INTERACTION */


        BTS.events.on(

            "bts:usergesture",

            () => {

                this.unlock();

            }

        );


        /* GAME START */


        BTS.events.on(

            "bts:start",

            () => {

                this.desiredTrack = "prologue";

            }

        );


        /* NEW GAME */


        BTS.events.on(

            "bts:newgame",

            () => {

                this.playBGM("prologue");

            }

        );


        /* CHAPTER CHANGE */


        BTS.events.on(

            "bts:chapterchange",

            data => {

                this.playChapterMusic(

                    data.currentChapter.id

                );

            }

        );


        /* SCREEN CHANGE */


        BTS.events.on(

            "bts:screenchange",

            data => {

                if (data.scene === "title") {

                    this.playBGM("title");

                }

            }

        );


        /* DIALOGUE */


        BTS.events.on(

            "bts:advance",

            () => {

                this.playSFX("dialogue");

            }

        );


        /* INTERACTION */


        BTS.events.on(

            "bts:interact",

            () => {

                this.playSFX("ui");

            }

        );


        /* FOOD */


        BTS.events.on(

            "bts:foodconsumed",

            () => {

                this.playSFX("food");

            }

        );


        /* SLEEP */


        BTS.events.on(

            "bts:sleep",

            () => {

                this.playSFX("sleep");

            }

        );


        /* PLAYER DAMAGE */


        BTS.events.on(

            "bts:playerdamage",

            () => {

                this.playSFX("damage");

            }

        );


        /* TELESCOPE */


        BTS.events.on(

            "bts:observationstart",

            () => {

                this.playSFX("scan");

            }

        );


        /* CELESTIAL DISCOVERY */


        BTS.events.on(

            "bts:celestialdiscovered",

            () => {

                this.playSFX("discovery");

            }

        );


        /* ENCYCLOPEDIA COMPLETE */


        BTS.events.on(

            "bts:encyclopediacomplete",

            () => {

                this.playSFX("earth");

            }

        );


        /* EARTH DISCOVERY */


        BTS.events.on(

            "bts:earthdiscovered",

            () => {

                this.playSFX("earth");

                this.playBGM("earth_discovery");

            }

        );


        /* IDENTITY REVEAL */


        BTS.events.on(

            "bts:identityrevealed",

            () => {

                this.playSFX("reveal");

            }

        );


        /* STORY COMPLETE */


        BTS.events.on(

            "bts:storycomplete",

            () => {

                this.playSFX("ending");

                this.playBGM("new_humanity");

            }

        );


        /* GAME OVER */


        BTS.events.on(

            "bts:gameover",

            () => {

                this.playSFX("gameover");

                this.stopBGM();

            }

        );


        /* PAUSE */


        BTS.events.on(

            "bts:pause",

            () => {

                this.pauseBGM();

            }

        );


        /* RESUME */


        BTS.events.on(

            "bts:resume",

            () => {

                this.resumeBGM();

            }

        );


        /* WINDOW HIDDEN */


        BTS.events.on(

            "bts:windowhidden",

            () => {

                this.pauseBGM();

            }

        );


        /* WINDOW VISIBLE */


        BTS.events.on(

            "bts:windowvisible",

            () => {

                if (!BTS.app.paused) {

                    this.resumeBGM();

                }

            }

        );


        /* SETTINGS CHANGE */


        BTS.events.on(

            "bts:settingchange",

            data => {

                if (data.setting === "musicVolume") {

                    this.setMusicVolume(data.value);

                }


                if (data.setting === "soundVolume") {

                    this.setSoundVolume(data.value);

                }

            }

        );

    }

};


/* =========================================
   11. GLOBAL AUDIO API
========================================= */


window.BTSAudio = AudioManager;


window.BTS.audio = {


    play: soundId =>

        AudioManager.playSFX(soundId),


    playBGM: (trackId, options) =>

        AudioManager.playBGM(trackId, options),


    stopBGM: () =>

        AudioManager.stopBGM(),


    pause: () =>

        AudioManager.pauseBGM(),


    resume: () =>

        AudioManager.resumeBGM(),


    musicVolume: value =>

        AudioManager.setMusicVolume(value),


    soundVolume: value =>

        AudioManager.setSoundVolume(value),


    muteMusic: () =>

        AudioManager.muteMusic(),


    unmuteMusic: () =>

        AudioManager.unmuteMusic(),


    muteSound: () =>

        AudioManager.muteSound(),


    unmuteSound: () =>

        AudioManager.unmuteSound()

};


/* =========================================
   12. INITIALIZATION
========================================= */


if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => {

            AudioManager.init();

        }

    );

} else {

    AudioManager.init();

}


/* =========================================
   END OF AUDIO.JS
========================================= */


})();