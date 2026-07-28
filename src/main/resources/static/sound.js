(function () {
    const toggleButton =
        document.getElementById(
            "soundToggleButton"
        );

    const volumeRange =
        document.getElementById(
            "soundVolumeRange"
        );

    const statusText =
        document.getElementById(
            "soundStatusText"
        );

    const typingInput =
        document.getElementById(
            "typingInput"
        );

    if (
        !toggleButton ||
        !volumeRange ||
        !statusText ||
        !typingInput
    ) {
        return;
    }

    const SOUND_ENABLED_KEY =
        "typing-race-sound-enabled";

    const SOUND_VOLUME_KEY =
        "typing-race-sound-volume";

    let audioContext = null;
    let masterGain = null;

    let soundEnabled =
        readBooleanSetting(
            SOUND_ENABLED_KEY,
            true
        );

    let soundVolume =
        readNumberSetting(
            SOUND_VOLUME_KEY,
            0.45
        );

    let previousRaceStatus = null;
    let previousCountdownNumber = null;
    let previousReady = null;
    let previousPlayerCount = 0;
    let previousWinner = null;

    let lastWrongSoundAt = 0;
    let lastInputValue = "";

    function readBooleanSetting(
        key,
        fallback
    ) {
        const value =
            localStorage.getItem(
                key
            );

        if (value === null) {
            return fallback;
        }

        return value === "true";
    }

    function readNumberSetting(
        key,
        fallback
    ) {
        const value =
            Number(
                localStorage.getItem(
                    key
                )
            );

        if (
            !Number.isFinite(
                value
            )
        ) {
            return fallback;
        }

        return Math.min(
            1,
            Math.max(
                0,
                value
            )
        );
    }

    function ensureAudioContext() {
        if (!audioContext) {
            const AudioContextClass =
                window.AudioContext ||
                window.webkitAudioContext;

            if (!AudioContextClass) {
                return false;
            }

            audioContext =
                new AudioContextClass();

            masterGain =
                audioContext.createGain();

            masterGain.gain.value =
                soundVolume;

            masterGain.connect(
                audioContext.destination
            );
        }

        if (
            audioContext.state ===
            "suspended"
        ) {
            audioContext
                .resume()
                .catch(() => {
                    /*
                     * Browser akan mengaktifkan
                     * audio setelah interaksi
                     * pengguna berikutnya.
                     */
                });
        }

        return true;
    }

    function canPlaySound() {
        return (
            soundEnabled &&
            ensureAudioContext() &&
            audioContext.state ===
                "running"
        );
    }

    function createTone({
        frequency,
        duration = 0.12,
        type = "sine",
        gain = 0.18,
        delay = 0
    }) {
        if (!canPlaySound()) {
            return;
        }

        const startAt =
            audioContext.currentTime +
            delay;

        const stopAt =
            startAt +
            duration;

        const oscillator =
            audioContext.createOscillator();

        const toneGain =
            audioContext.createGain();

        oscillator.type =
            type;

        oscillator.frequency
            .setValueAtTime(
                frequency,
                startAt
            );

        toneGain.gain
            .setValueAtTime(
                0.0001,
                startAt
            );

        toneGain.gain
            .exponentialRampToValueAtTime(
                gain,
                startAt + 0.015
            );

        toneGain.gain
            .exponentialRampToValueAtTime(
                0.0001,
                stopAt
            );

        oscillator.connect(
            toneGain
        );

        toneGain.connect(
            masterGain
        );

        oscillator.start(
            startAt
        );

        oscillator.stop(
            stopAt + 0.02
        );
    }

    function playCountdown(
        number
    ) {
        const frequencyMap = {
            3: 520,
            2: 620,
            1: 760
        };

        createTone({
            frequency:
                frequencyMap[number] ||
                620,

            duration: 0.14,
            type: "square",
            gain: 0.11
        });
    }

    function playRaceStart() {
        createTone({
            frequency: 660,
            duration: 0.12,
            type: "triangle",
            gain: 0.16
        });

        createTone({
            frequency: 880,
            duration: 0.16,
            type: "triangle",
            gain: 0.17,
            delay: 0.11
        });

        createTone({
            frequency: 1100,
            duration: 0.20,
            type: "triangle",
            gain: 0.18,
            delay: 0.24
        });
    }

    function playRaceFinished() {
        createTone({
            frequency: 784,
            duration: 0.22,
            type: "sine",
            gain: 0.17
        });

        createTone({
            frequency: 988,
            duration: 0.24,
            type: "sine",
            gain: 0.15,
            delay: 0.08
        });

        createTone({
            frequency: 1175,
            duration: 0.32,
            type: "sine",
            gain: 0.14,
            delay: 0.16
        });
    }

    function playReady() {
        createTone({
            frequency: 700,
            duration: 0.09,
            type: "triangle",
            gain: 0.12
        });

        createTone({
            frequency: 920,
            duration: 0.12,
            type: "triangle",
            gain: 0.11,
            delay: 0.08
        });
    }

    function playUnready() {
        createTone({
            frequency: 540,
            duration: 0.10,
            type: "triangle",
            gain: 0.10
        });

        createTone({
            frequency: 410,
            duration: 0.12,
            type: "triangle",
            gain: 0.09,
            delay: 0.07
        });
    }

    function playPlayerJoined() {
        createTone({
            frequency: 600,
            duration: 0.08,
            type: "sine",
            gain: 0.09
        });

        createTone({
            frequency: 760,
            duration: 0.10,
            type: "sine",
            gain: 0.09,
            delay: 0.06
        });
    }

    function playWrongCharacter() {
        const now =
            Date.now();

        if (
            now -
            lastWrongSoundAt <
            90
        ) {
            return;
        }

        lastWrongSoundAt =
            now;

        createTone({
            frequency: 180,
            duration: 0.07,
            type: "sawtooth",
            gain: 0.055
        });
    }

    function playCorrectCharacter() {
        createTone({
            frequency: 880,
            duration: 0.025,
            type: "sine",
            gain: 0.018
        });
    }

    function getCurrentCountdownNumber(
        data
    ) {
        if (
            data.raceStatus !==
            "COUNTDOWN"
        ) {
            return null;
        }

        const serverNow =
            Number(
                data.serverNow
            ) ||
            Date.now();

        const raceStartAt =
            Number(
                data.raceStartAt
            ) ||
            serverNow;

        const remaining =
            raceStartAt -
            serverNow;

        return Math.max(
            1,
            Math.ceil(
                remaining /
                1000
            )
        );
    }

    function handleState(
        data
    ) {
        const players =
            Array.isArray(
                data.players
            )
                ? data.players
                : [];

        const me =
            players.find(
                (player) =>
                    player.id ===
                    data.playerId
            );

        const status =
            data.raceStatus ||
            "LOBBY";

        const countdownNumber =
            getCurrentCountdownNumber(
                data
            );

        if (
            status ===
                "COUNTDOWN" &&
            countdownNumber !==
                null &&
            countdownNumber !==
                previousCountdownNumber
        ) {
            playCountdown(
                countdownNumber
            );
        }

        if (
            previousRaceStatus !==
                null &&
            status !==
                previousRaceStatus
        ) {
            if (
                status ===
                "RACING"
            ) {
                playRaceStart();
            }

            if (
                status ===
                "FINISHED"
            ) {
                playRaceFinished();
            }
        }

        if (
            me &&
            previousReady !==
                null &&
            me.ready !==
                previousReady &&
            status ===
                "LOBBY"
        ) {
            if (me.ready) {
                playReady();
            } else {
                playUnready();
            }
        }

        if (
            previousPlayerCount >
                0 &&
            players.length >
                previousPlayerCount &&
            status ===
                "LOBBY"
        ) {
            playPlayerJoined();
        }

        if (
            previousWinner !==
                null &&
            data.winner &&
            data.winner !==
                previousWinner
        ) {
            playRaceFinished();
        }

        previousRaceStatus =
            status;

        previousCountdownNumber =
            countdownNumber;

        previousReady =
            me
                ? Boolean(
                    me.ready
                )
                : null;

        previousPlayerCount =
            players.length;

        previousWinner =
            data.winner ||
            null;

        if (
            status !==
            "RACING"
        ) {
            lastInputValue =
                "";
        }
    }

    function handleTypingSound() {
        if (
            !soundEnabled ||
            typeof currentState ===
                "undefined" ||
            !currentState ||
            currentState.raceStatus !==
                "RACING"
        ) {
            lastInputValue =
                typingInput.value;

            return;
        }

        const input =
            typingInput.value;

        if (
            input.length <=
            lastInputValue.length
        ) {
            lastInputValue =
                input;

            return;
        }

        const newestIndex =
            input.length - 1;

        const typedCharacter =
            input[newestIndex];

        const expectedCharacter =
            typeof raceText ===
                "string"
                ? raceText[
                    newestIndex
                ]
                : undefined;

        if (
            typedCharacter ===
            expectedCharacter
        ) {
            playCorrectCharacter();
        } else {
            playWrongCharacter();
        }

        lastInputValue =
            input;
    }

    function updateControls() {
        toggleButton.setAttribute(
            "aria-pressed",
            String(
                soundEnabled
            )
        );

        toggleButton.classList.toggle(
            "sound-off",
            !soundEnabled
        );

        toggleButton.textContent =
            soundEnabled
                ? "Suara Aktif"
                : "Suara Mati";

        statusText.textContent =
            soundEnabled
                ? `Volume ${Math.round(
                    soundVolume *
                    100
                )}%`
                : "Efek suara dinonaktifkan";

        volumeRange.value =
            String(
                Math.round(
                    soundVolume *
                    100
                )
            );

        volumeRange.disabled =
            !soundEnabled;

        if (masterGain) {
            masterGain.gain
                .setTargetAtTime(
                    soundEnabled
                        ? soundVolume
                        : 0,

                    audioContext.currentTime,
                    0.015
                );
        }
    }

    window.toggleRaceSound =
        function () {
            soundEnabled =
                !soundEnabled;

            localStorage.setItem(
                SOUND_ENABLED_KEY,
                String(
                    soundEnabled
                )
            );

            if (soundEnabled) {
                ensureAudioContext();
                playReady();
            }

            updateControls();
        };

    window.changeRaceSoundVolume =
        function (value) {
            soundVolume =
                Math.min(
                    1,
                    Math.max(
                        0,
                        Number(value) /
                        100
                    )
                );

            localStorage.setItem(
                SOUND_VOLUME_KEY,
                String(
                    soundVolume
                )
            );

            if (
                masterGain &&
                audioContext
            ) {
                masterGain.gain
                    .setTargetAtTime(
                        soundEnabled
                            ? soundVolume
                            : 0,

                        audioContext.currentTime,
                        0.015
                    );
            }

            updateControls();
        };

    function unlockAudio() {
        ensureAudioContext();
    }

    window.addEventListener(
        "pointerdown",
        unlockAudio,
        {
            once: true
        }
    );

    window.addEventListener(
        "keydown",
        unlockAudio,
        {
            once: true
        }
    );

    window.addEventListener(
        "typingrace:state",
        (event) => {
            handleState(
                event.detail ||
                {}
            );
        }
    );

    typingInput.addEventListener(
        "input",
        handleTypingSound
    );

    try {
        if (
            typeof currentState !==
                "undefined" &&
            currentState
        ) {
            handleState(
                currentState
            );
        }

    } catch (error) {
        /*
         * State awal belum tersedia.
         */
    }

    updateControls();
})();