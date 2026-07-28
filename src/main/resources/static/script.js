let socket;
let raceText = "";
let playerId = null;
let roomCode = "";
let joined = false;
let currentState = null;
let serverOffset = 0;
let timerHandle = null;
let copyFeedbackTimer = null;
let reconnectTimer = null;
let reconnectAttempts = 0;
let restoringSession = false;
let leavingRoom = false;
let wordLines = [];
let lineLayoutWidth = 0;

const RECONNECT_SESSION_KEY = "typing-race-reconnect-session";
const MAX_RECONNECT_DELAY = 8000;

const byId = (id) => document.getElementById(id);

function connectSocket() {
    if (
        socket &&
        [WebSocket.OPEN, WebSocket.CONNECTING].includes(socket.readyState)
    ) {
        return;
    }

    clearTimeout(reconnectTimer);

    const protocol =
        window.location.protocol === "https:"
            ? "wss"
            : "ws";

    socket = new WebSocket(
        `${protocol}://${window.location.host}/race`
    );

    socket.onopen = () => {
        reconnectAttempts = 0;

        const connectionStatus =
            byId("connectionStatus");

        if (connectionStatus) {
            connectionStatus.classList.add(
                "online"
            );
        }

        const savedSession =
            getSavedReconnectSession();

        if (savedSession) {
            restoringSession = true;

            setConnectionMessage(
                "Terhubung. Memulihkan sesi pemain..."
            );

            setRoomButtonsDisabled(true);

            socket.send(
                JSON.stringify({
                    type: "reconnect",
                    reconnectToken:
                        savedSession.reconnectToken,
                    roomCode:
                        savedSession.roomCode
                })
            );
        } else {
            restoringSession = false;

            setConnectionMessage(
                "Terhubung. Kamu dapat membuat atau masuk ke room."
            );

            setRoomButtonsDisabled(false);
        }
    };

    socket.onmessage = (event) => {
        const data =
            JSON.parse(event.data);

        if (data.serverNow) {
            serverOffset =
                data.serverNow -
                Date.now();
        }

        if (data.type === "error") {
            leavingRoom = false;

            setRoomButtonsDisabled(false);
            setLeaveButtonsDisabled(false);

            if (
                data.code ===
                "RECONNECT_NOT_FOUND"
            ) {
                clearReconnectSession();

                restoringSession = false;

                resetToJoinScreen();

                setConnectionMessage(
                    "Sesi lama berakhir. Silakan masuk kembali ke room."
                );

                return;
            }

            alert(data.message);
            return;
        }

        if (data.type === "leftRoom") {
            leavingRoom = false;

            clearReconnectSession();
            resetToJoinScreen();

            setRoomButtonsDisabled(false);
            setLeaveButtonsDisabled(false);

            setConnectionMessage(
                data.message ||
                "Kamu telah keluar dari room."
            );

            window.dispatchEvent(
                new CustomEvent(
                    "typingrace:left-room"
                )
            );

            return;
        }

        if (data.type === "connected") {
            return;
        }

        if (
            ["init", "reconnected"].includes(
                data.type
            )
        ) {
            playerId =
                data.playerId;

            roomCode =
                data.roomCode || "";

            joined = true;
            leavingRoom = false;

            restoringSession =
                data.type === "reconnected";

            saveReconnectSession({
                reconnectToken:
                    data.reconnectToken,
                roomCode:
                    roomCode,
                playerName:
                    data.playerName || ""
            });

            setRoomButtonsDisabled(false);

            updateRoomUrl(roomCode);

            byId("joinBox")
                .classList
                .add("hidden");

            setConnectionMessage(
                data.type === "reconnected"
                    ? "Koneksi berhasil dipulihkan."
                    : "Terhubung ke room."
            );
        }

        if (
            [
                "init",
                "reconnected",
                "state"
            ].includes(data.type)
        ) {
            const newRaceText =
                data.text || "";

            if (
                newRaceText !== raceText
            ) {
                raceText = newRaceText;
                wordLines = [];
            }

            currentState = data;

            roomCode =
                data.roomCode ||
                roomCode;

            renderState();

            window.dispatchEvent(
                new CustomEvent(
                    "typingrace:state",
                    {
                        detail: data
                    }
                )
            );

            restoringSession = false;
        }
    };

    socket.onclose = () => {
        socket = null;

        setRoomButtonsDisabled(true);

        setConnectionMessage(
            "Koneksi terputus. Mencoba menyambungkan ulang..."
        );

        scheduleReconnect();
    };

    socket.onerror = () => {
        setConnectionMessage(
            "Koneksi bermasalah. Mencoba menyambungkan ulang..."
        );
    };
}

function scheduleReconnect() {
    clearTimeout(reconnectTimer);

    const delay =
        Math.min(
            1000 *
                (2 ** reconnectAttempts),
            MAX_RECONNECT_DELAY
        );

    reconnectAttempts++;

    reconnectTimer =
        setTimeout(
            () => {
                connectSocket();
            },
            delay
        );
}

function setConnectionMessage(
    message
) {
    const connectionStatus =
        byId("connectionStatus");

    if (connectionStatus) {
        connectionStatus.textContent =
            message;
    }

    if (
        joined &&
        currentState?.raceStatus ===
            "LOBBY"
    ) {
        const waitingMessage =
            byId("waitingMessage");

        if (
            waitingMessage &&
            (
                !socket ||
                socket.readyState !==
                    WebSocket.OPEN
            )
        ) {
            waitingMessage.textContent =
                message;
        }
    }

    if (
        joined &&
        currentState?.raceStatus !==
            "LOBBY"
    ) {
        const statusText =
            byId("statusText");

        if (
            statusText &&
            (
                !socket ||
                socket.readyState !==
                    WebSocket.OPEN
            )
        ) {
            statusText.textContent =
                message;
        }
    }
}

function getSavedReconnectSession() {
    try {
        const raw =
            sessionStorage.getItem(
                RECONNECT_SESSION_KEY
            );

        if (!raw) {
            return null;
        }

        const saved =
            JSON.parse(raw);

        if (
            !saved.reconnectToken ||
            !saved.roomCode
        ) {
            return null;
        }

        const urlRoomCode =
            normalizeRoomCode(
                new URL(
                    window.location.href
                ).searchParams.get(
                    "room"
                ) || ""
            );

        if (
            urlRoomCode &&
            urlRoomCode !==
                normalizeRoomCode(
                    saved.roomCode
                )
        ) {
            return null;
        }

        return saved;

    } catch (error) {
        clearReconnectSession();
        return null;
    }
}

function saveReconnectSession(
    session
) {
    if (
        !session.reconnectToken ||
        !session.roomCode
    ) {
        return;
    }

    sessionStorage.setItem(
        RECONNECT_SESSION_KEY,
        JSON.stringify(session)
    );
}

function clearReconnectSession() {
    sessionStorage.removeItem(
        RECONNECT_SESSION_KEY
    );
}

function resetToJoinScreen() {
    joined = false;
    leavingRoom = false;
    playerId = null;
    currentState = null;
    raceText = "";
    roomCode = "";
    wordLines = [];
    lineLayoutWidth = 0;

    clearInterval(timerHandle);
    timerHandle = null;

    clearRoomFromUrl();

    const joinBox =
        byId("joinBox");

    const waitingRoom =
        byId("waitingRoom");

    const gameBox =
        byId("gameBox");

    const leaderboardSection =
        byId("leaderboardSection");

    const historySection =
        byId("historySection");

    const soloPracticeBox =
        byId("soloPracticeBox");

    joinBox?.classList.remove(
        "hidden"
    );

    waitingRoom?.classList.add(
        "hidden"
    );

    gameBox?.classList.add(
        "hidden"
    );

    leaderboardSection?.classList.add(
        "hidden"
    );

    historySection?.classList.add(
        "hidden"
    );

    soloPracticeBox?.classList.add(
        "hidden"
    );

    const input =
        byId("typingInput");

    if (input) {
        input.value = "";
        input.disabled = true;
    }

    const roomCodeInput =
        byId("roomCodeInput");

    if (roomCodeInput) {
        roomCodeInput.value = "";
    }

    byId("roomHint")
        ?.classList
        .add("hidden");

    byId("countdownOverlay")
        ?.classList
        .add("hidden");

    byId("winnerCard")
        ?.classList
        .add("hidden");

    const playersList =
        byId("playersList");

    if (playersList) {
        playersList.innerHTML = "";
    }

    const waitingPlayers =
        byId("waitingPlayers");

    if (waitingPlayers) {
        waitingPlayers.innerHTML = "";
    }
}

function createRoom() {
    leavingRoom = false;

    const name =
        getValidPlayerName();

    if (
        !name ||
        !ensureSocketOpen()
    ) {
        return;
    }

    clearReconnectSession();

    setRoomButtonsDisabled(true);

    socket.send(
        JSON.stringify({
            type: "createRoom",
            name: name
        })
    );
}

function joinRoom() {
    leavingRoom = false;

    const name =
        getValidPlayerName();

    if (
        !name ||
        !ensureSocketOpen()
    ) {
        return;
    }

    const code =
        normalizeRoomCode(
            byId("roomCodeInput").value
        );

    if (code.length !== 6) {
        alert(
            "Kode room harus terdiri dari 6 karakter."
        );

        byId("roomCodeInput").focus();

        return;
    }

    clearReconnectSession();

    setRoomButtonsDisabled(true);

    socket.send(
        JSON.stringify({
            type: "joinRoom",
            name: name,
            roomCode: code
        })
    );
}

function getValidPlayerName() {
    const name =
        byId("nameInput")
            .value
            .trim();

    if (!name) {
        alert(
            "Nama pemain harus diisi."
        );

        byId("nameInput").focus();

        return null;
    }

    if (name.length > 20) {
        alert(
            "Nama pemain maksimal 20 karakter."
        );

        byId("nameInput").focus();

        return null;
    }

    return name;
}

function ensureSocketOpen() {
    if (
        !socket ||
        socket.readyState !==
            WebSocket.OPEN
    ) {
        alert(
            "WebSocket belum terhubung. Tunggu sebentar lalu coba lagi."
        );

        return false;
    }

    return true;
}

function setRoomButtonsDisabled(
    disabled
) {
    const createButton =
        byId("createRoomButton");

    const joinButton =
        byId("joinRoomButton");

    if (createButton) {
        createButton.disabled =
            disabled;
    }

    if (joinButton) {
        joinButton.disabled =
            disabled;
    }
}

function setLeaveButtonsDisabled(
    disabled
) {
    [
        "leaveRoomWaitingButton",
        "leaveRoomGameButton"
    ].forEach(
        (buttonId) => {
            const button =
                byId(buttonId);

            if (button) {
                button.disabled =
                    disabled;
            }
        }
    );
}

function normalizeRoomCode(value) {
    return value
        .toUpperCase()
        .replace(
            /[^A-Z0-9]/g,
            ""
        )
        .slice(0, 6);
}

function formatRoomCodeInput() {
    byId("roomCodeInput").value =
        normalizeRoomCode(
            byId("roomCodeInput").value
        );
}

function updateRoomUrl(code) {
    if (!code) {
        return;
    }

    const url =
        new URL(
            window.location.href
        );

    url.searchParams.set(
        "room",
        code
    );

    window.history.replaceState(
        {},
        "",
        url
    );
}

function clearRoomFromUrl() {
    const url =
        new URL(
            window.location.href
        );

    url.searchParams.delete(
        "room"
    );

    window.history.replaceState(
        {},
        "",
        url
    );
}

function createRoomShareLink() {
    const activeRoomCode =
        normalizeRoomCode(
            roomCode ||
            currentState?.roomCode ||
            ""
        );

    if (!activeRoomCode) {
        return null;
    }

    const url =
        new URL(
            window.location.href
        );

    url.search = "";

    url.searchParams.set(
        "room",
        activeRoomCode
    );

    return url.toString();
}

async function copyRoomLink() {
    const roomLink =
        createRoomShareLink();

    if (!roomLink) {
        alert(
            "Kode room belum tersedia."
        );

        return;
    }

    let copied = false;

    try {
        if (
            navigator.clipboard &&
            window.isSecureContext
        ) {
            await navigator
                .clipboard
                .writeText(roomLink);

            copied = true;
        } else {
            copied =
                fallbackCopyText(
                    roomLink
                );
        }

    } catch (error) {
        copied =
            fallbackCopyText(
                roomLink
            );
    }

    if (copied) {
        showCopyRoomFeedback();
    } else {
        window.prompt(
            "Salin link room berikut:",
            roomLink
        );
    }
}

function fallbackCopyText(text) {
    const textarea =
        document.createElement(
            "textarea"
        );

    textarea.value = text;

    textarea.setAttribute(
        "readonly",
        ""
    );

    textarea.style.position =
        "fixed";

    textarea.style.left =
        "-9999px";

    textarea.style.top =
        "0";

    document.body.appendChild(
        textarea
    );

    textarea.focus();
    textarea.select();

    let copied = false;

    try {
        copied =
            document.execCommand(
                "copy"
            );

    } catch (error) {
        copied = false;
    }

    document.body.removeChild(
        textarea
    );

    return copied;
}

function showCopyRoomFeedback() {
    const copyButton =
        byId("copyRoomLinkButton");

    const feedback =
        byId("copyRoomFeedback");

    clearTimeout(
        copyFeedbackTimer
    );

    if (copyButton) {
        copyButton.textContent =
            "Link Berhasil Disalin";

        copyButton.classList.add(
            "copied"
        );
    }

    if (feedback) {
        feedback.classList.remove(
            "hidden"
        );
    }

    copyFeedbackTimer =
        setTimeout(
            () => {
                if (copyButton) {
                    copyButton.textContent =
                        "Salin Link Room";

                    copyButton.classList.remove(
                        "copied"
                    );
                }

                if (feedback) {
                    feedback.classList.add(
                        "hidden"
                    );
                }
            },
            2500
        );
}

function toggleReady() {
    const me = getMe();

    if (
        !me ||
        currentState?.raceStatus !==
            "LOBBY"
    ) {
        return;
    }

    if (!ensureSocketOpen()) {
        return;
    }

    socket.send(
        JSON.stringify({
            type: "ready",
            ready: !me.ready
        })
    );
}

function startRace() {
    const players =
        currentState?.players || [];

    const allPlayersReady =
        players.length > 0 &&
        players.every(
            (player) =>
                player.connected &&
                player.ready
        );

    if (!allPlayersReady) {
        alert(
            "Semua pemain harus terhubung dan siap sebelum race dimulai."
        );

        return;
    }

    if (!ensureSocketOpen()) {
        return;
    }

    socket.send(
        JSON.stringify({
            type: "start"
        })
    );
}

function resetRace() {
    if (!ensureSocketOpen()) {
        return;
    }

    socket.send(
        JSON.stringify({
            type: "reset"
        })
    );
}

function leaveRoom() {
    if (
        !joined ||
        leavingRoom
    ) {
        return;
    }

    if (!ensureSocketOpen()) {
        return;
    }

    const me =
        getMe();

    const confirmationMessage =
        me?.host
            ? "Kamu adalah host. Jika keluar, status host akan dipindahkan ke pemain lain. Tetap keluar?"
            : "Keluar dari room ini?";

    if (
        !window.confirm(
            confirmationMessage
        )
    ) {
        return;
    }

    leavingRoom = true;

    setLeaveButtonsDisabled(true);

    setConnectionMessage(
        "Sedang keluar dari room..."
    );

    socket.send(
        JSON.stringify({
            type: "leaveRoom"
        })
    );
}

function sendTyping() {
    if (
        !joined ||
        currentState?.raceStatus !==
            "RACING" ||
        !socket ||
        socket.readyState !==
            WebSocket.OPEN
    ) {
        return;
    }

    const input =
        byId("typingInput").value;

    socket.send(
        JSON.stringify({
            type: "typing",
            input: input
        })
    );

    renderText(input);
}

function renderState() {
    if (
        !currentState ||
        !joined
    ) {
        return;
    }

    const status =
        currentState.raceStatus;

    const players = [
        ...(
            currentState.players ||
            []
        )
    ];

    const me =
        getMe(players);

    const input =
        byId("typingInput");

    if (
        restoringSession &&
        me &&
        typeof me.lastInput ===
            "string"
    ) {
        input.value =
            me.lastInput;
    }

    byId("waitingRoomCode")
        .textContent =
            roomCode || "------";

    byId("gameRoomCode")
        .textContent =
            roomCode || "------";

    renderPlayers(players);

    renderWaitingRoom(
        players,
        me
    );

    renderWinner(
        currentState.winner
    );

    updateMyStats(me);

    renderText(
        byId("typingInput")
            ?.value || ""
    );

    byId("playerCount").textContent =
        players.length;

    byId("resetButton")
        .classList
        .toggle(
            "hidden",
            status !== "FINISHED" ||
            !me?.host
        );

    setLeaveButtonsDisabled(
        leavingRoom ||
        !me ||
        !me.connected
    );

    input.disabled =
        status !== "RACING" ||
        Boolean(me?.finished) ||
        !me?.connected;

    showScreen(status);

    setPhase(status);

    startLocalTimer();

    if (
        status === "RACING" &&
        !input.disabled &&
        document.activeElement !==
            input
    ) {
        focusTyping();
    }
}

function showScreen(status) {
    const inLobby =
        status === "LOBBY";

    byId("waitingRoom")
        .classList
        .toggle(
            "hidden",
            !inLobby ||
            !joined
        );

    byId("gameBox")
        .classList
        .toggle(
            "hidden",
            inLobby ||
            !joined
        );
}

function setPhase(status) {
    const overlay =
        byId("countdownOverlay");

    overlay.classList.toggle(
        "hidden",
        status !== "COUNTDOWN"
    );

    if (status === "LOBBY") {
        return;
    }

    if (status === "COUNTDOWN") {
        byId("phaseLabel")
            .textContent =
                "BERSIAP";

        byId("phaseTitle")
            .textContent =
                "Race segera dimulai";

        byId("statusText")
            .textContent =
                "Semua pemain di room ini akan mulai pada waktu yang sama.";

        byId("typingInput").value =
            "";

        wordLines = [];

        renderText("");

        return;
    }

    if (status === "RACING") {
        byId("phaseLabel")
            .textContent =
                "LIVE";

        byId("phaseTitle")
            .textContent =
                "Race sedang berlangsung";

        byId("statusText")
            .textContent =
                "Kesalahan tetap tercatat walaupun sudah dibetulkan.";

        return;
    }

    byId("phaseLabel")
        .textContent =
            "SELESAI";

    byId("phaseTitle")
        .textContent =
            "Waktu habis";

    byId("statusText")
        .textContent =
            "Host dapat menyiapkan ronde baru untuk room ini.";
}

function startLocalTimer() {
    clearInterval(timerHandle);

    updateClock();

    if (
        [
            "COUNTDOWN",
            "RACING"
        ].includes(
            currentState?.raceStatus
        )
    ) {
        timerHandle =
            setInterval(
                updateClock,
                100
            );
    }
}

function updateClock() {
    if (!currentState) {
        return;
    }

    const now =
        Date.now() +
        serverOffset;

    if (
        currentState.raceStatus ===
        "COUNTDOWN"
    ) {
        const remaining =
            currentState.raceStartAt -
            now;

        const count =
            Math.max(
                1,
                Math.ceil(
                    remaining /
                    1000
                )
            );

        byId("countdownNumber")
            .textContent =
                count;

        byId("timeLeft")
            .textContent =
                currentState
                    .durationSeconds ||
                60;

        return;
    }

    if (
        currentState.raceStatus ===
        "RACING"
    ) {
        const remaining =
            currentState.raceEndAt -
            now;

        byId("timeLeft")
            .textContent =
                Math.max(
                    0,
                    Math.ceil(
                        remaining /
                        1000
                    )
                );

        return;
    }

    if (
        currentState.raceStatus ===
        "FINISHED"
    ) {
        byId("timeLeft")
            .textContent =
                "0";

        return;
    }

    byId("timeLeft")
        .textContent =
            currentState
                .durationSeconds ||
            60;
}

function renderText(input = "") {
    const display =
        byId("textDisplay");

    if (!display) {
        return;
    }

    display.innerHTML = "";

    ensureWordLines(display);

    const activeLineIndex =
        findActiveLine(
            input.length
        );

    const visibleLines =
        wordLines.slice(
            activeLineIndex,
            activeLineIndex + 2
        );

    visibleLines.forEach(
        (
            line,
            visibleIndex
        ) => {
            const lineElement =
                document.createElement(
                    "div"
                );

            lineElement.className =
                `word-line ${
                    visibleIndex === 0
                        ? "active-line"
                        : "next-line"
                }`;

            line.words.forEach(
                (wordInfo) => {
                    const wordElement =
                        document.createElement(
                            "span"
                        );

                    wordElement.className =
                        "word";

                    for (
                        let offset = 0;
                        offset <
                            wordInfo.text.length;
                        offset++
                    ) {
                        const characterIndex =
                            wordInfo.start +
                            offset;

                        wordElement.appendChild(
                            createCharacterSpan(
                                wordInfo.text[
                                    offset
                                ],
                                characterIndex,
                                input
                            )
                        );
                    }

                    if (
                        wordInfo.hasSpace
                    ) {
                        wordElement.appendChild(
                            createCharacterSpan(
                                " ",
                                wordInfo.end,
                                input,
                                "word-space"
                            )
                        );
                    }

                    lineElement.appendChild(
                        wordElement
                    );
                }
            );

            display.appendChild(
                lineElement
            );
        }
    );

    if (
        !display.querySelector(
            ".current"
        ) &&
        visibleLines.length > 0
    ) {
        const firstWord =
            display.querySelector(
                ".active-line .word"
            );

        if (firstWord) {
            firstWord.classList.add(
                "line-start-caret"
            );
        }
    }
}

function createCharacterSpan(
    character,
    characterIndex,
    input,
    extraClass = ""
) {
    const span =
        document.createElement(
            "span"
        );

    span.textContent =
        character;

    span.className =
        `char ${extraClass}`.trim();

    if (
        characterIndex <
        input.length
    ) {
        if (
            input[characterIndex] ===
            raceText[characterIndex]
        ) {
            span.classList.add(
                "correct"
            );
        } else {
            span.classList.add(
                "wrong"
            );
        }

    } else if (
        characterIndex ===
        input.length
    ) {
        span.classList.add(
            "current"
        );
    }

    return span;
}

function ensureWordLines(display) {
    const width =
        Math.floor(
            display.clientWidth
        );

    if (
        !raceText ||
        (
            wordLines.length &&
            Math.abs(
                width -
                lineLayoutWidth
            ) < 20
        )
    ) {
        return;
    }

    lineLayoutWidth =
        width;

    const fontSize =
        Number.parseFloat(
            getComputedStyle(
                display
            ).fontSize
        ) || 22;

    const characterWidth =
        fontSize * 0.62;

    const maxCharacters =
        Math.max(
            18,
            Math.floor(
                width /
                characterWidth
            )
        );

    const words =
        raceText.split(" ");

    wordLines = [];

    let line = {
        words: [],
        length: 0,
        start: 0,
        end: 0
    };

    let characterIndex = 0;

    words.forEach(
        (word, index) => {
            const needed =
                word.length +
                (
                    line.words.length
                        ? 1
                        : 0
                );

            if (
                line.words.length &&
                line.length +
                    needed >
                    maxCharacters
            ) {
                line.end =
                    characterIndex;

                wordLines.push(
                    line
                );

                line = {
                    words: [],
                    length: 0,
                    start:
                        characterIndex,
                    end:
                        characterIndex
                };
            }

            const hasSpace =
                index <
                words.length - 1;

            line.words.push({
                text: word,
                start:
                    characterIndex,
                end:
                    characterIndex +
                    word.length,
                hasSpace:
                    hasSpace
            });

            line.length +=
                word.length +
                (
                    hasSpace
                        ? 1
                        : 0
                );

            characterIndex +=
                word.length +
                (
                    hasSpace
                        ? 1
                        : 0
                );
        }
    );

    if (line.words.length) {
        line.end =
            characterIndex;

        wordLines.push(line);
    }
}

function findActiveLine(
    characterIndex
) {
    const index =
        wordLines.findIndex(
            (line) =>
                characterIndex <
                line.end
        );

    return index === -1
        ? Math.max(
            0,
            wordLines.length - 1
        )
        : index;
}

function focusTyping() {
    const input =
        byId("typingInput");

    if (!input.disabled) {
        input.focus({
            preventScroll: true
        });

        byId("focusHint")
            .classList
            .add("hidden");
    }
}

function renderWaitingRoom(
    players,
    me
) {
    const container =
        byId("waitingPlayers");

    container.innerHTML = "";

    byId("waitingPlayerCount")
        .textContent =
            players.length;

    const readyCount =
        players.filter(
            (player) =>
                player.connected &&
                player.ready
        ).length;

    const allPlayersReady =
        players.length > 0 &&
        players.every(
            (player) =>
                player.connected &&
                player.ready
        );

    players.forEach(
        (player) => {
            const item =
                document.createElement(
                    "div"
                );

            item.className =
                `waiting-player ${
                    player.id ===
                    playerId
                        ? "is-me"
                        : ""
                }`;

            const connectionLabel =
                player.connected
                    ? (
                        player.host
                            ? "Host"
                            : "Pemain"
                    )
                    : `${
                        player.host
                            ? "Host"
                            : "Pemain"
                    } • Menyambung ulang`;

            const readyLabel =
                !player.connected
                    ? "Terputus"
                    : (
                        player.ready
                            ? "Siap"
                            : "Belum siap"
                    );

            item.innerHTML = `
                <span class="avatar">
                    ${escapeHtml(
                        player.name
                            .charAt(0)
                            .toUpperCase()
                    )}
                </span>

                <div>
                    <strong>
                        ${escapeHtml(
                            player.name
                        )}
                    </strong>

                    <small>
                        ${connectionLabel}
                    </small>
                </div>

                <span class="joined-check ${
                    player.connected &&
                    player.ready
                        ? "is-ready"
                        : ""
                }">
                    ${readyLabel}
                </span>
            `;

            container.appendChild(
                item
            );
        }
    );

    const readyButton =
        byId("readyButton");

    readyButton.textContent =
        me?.ready
            ? "Batalkan Siap"
            : "Saya Siap";

    readyButton.classList.toggle(
        "ready",
        Boolean(me?.ready)
    );

    readyButton.disabled =
        !me ||
        !me.connected;

    const startButton =
        byId("waitingStartButton");

    startButton.classList.toggle(
        "hidden",
        !me?.host
    );

    startButton.disabled =
        !allPlayersReady;

    startButton.textContent =
        allPlayersReady
            ? "Mulai Bersama"
            : "Menunggu Semua Siap";

    byId("readySummary")
        .textContent =
            `${readyCount} dari ${players.length} pemain siap`;

    byId("guestWaitingText")
        .classList
        .toggle(
            "hidden",
            Boolean(me?.host)
        );

    if (me?.host) {
        byId("waitingMessage")
            .textContent =
                allPlayersReady
                    ? `Semua pemain di room ${roomCode} sudah siap. Kamu dapat memulai race.`
                    : `Bagikan kode ${roomCode}, lalu minta semua pemain menekan tombol siap.`;

    } else {
        byId("waitingMessage")
            .textContent =
                me?.ready
                    ? `Kamu sudah siap di room ${roomCode}. Tunggu host memulai race.`
                    : `Kamu berada di room ${roomCode}. Tekan tombol siap jika sudah siap.`;
    }
}

function renderPlayers(players) {
    const container =
        byId("playersList");

    container.innerHTML = "";

    players.sort(
        (a, b) =>
            b.correctChars -
                a.correctChars ||
            b.wpm -
                a.wpm
    );

    players.forEach(
        (player, index) => {
            const card =
                document.createElement(
                    "article"
                );

            card.className =
                `player ${
                    player.id ===
                    playerId
                        ? "is-me"
                        : ""
                }`;

            card.innerHTML = `
                <div class="player-top">
                    <div class="player-name">
                        <span class="rank">
                            ${index + 1}
                        </span>

                        <strong>
                            ${escapeHtml(
                                player.name
                            )}
                        </strong>

                        ${
                            player.host
                                ? '<span class="tag">HOST</span>'
                                : ""
                        }
                    </div>

                    <span class="ready-dot ${
                        player.connected &&
                        player.ready
                            ? "is-ready"
                            : ""
                    }">
                        ${
                            !player.connected
                                ? "Menyambung ulang"
                                : (
                                    player.finished
                                        ? "Selesai"
                                        : `${player.wpm} WPM`
                                )
                        }
                    </span>
                </div>

                <div class="progress-wrapper">
                    <div
                        class="progress-bar"
                        style="width:${player.progress}%"
                    ></div>
                </div>

                <div class="player-detail">
                    <span>
                        ${player.correctChars} benar
                    </span>

                    <span>
                        ${player.wrongChars} salah
                    </span>

                    <span>
                        ${player.accuracy}% akurat
                    </span>
                </div>
            `;

            container.appendChild(
                card
            );
        }
    );
}

function updateMyStats(me) {
    if (!me) {
        return;
    }

    byId("myWords").textContent =
        countCompletedWords(
            byId("typingInput").value
        );

    byId("myWpm").textContent =
        me.wpm;

    byId("myAccuracy").textContent =
        `${me.accuracy}%`;

    byId("myWrong").textContent =
        me.wrongChars;
}

function countCompletedWords(input) {
    if (!input.trim()) {
        return 0;
    }

    const words =
        input
            .trim()
            .split(/\s+/)
            .length;

    return words -
        (
            input.endsWith(" ")
                ? 0
                : 1
        );
}

function renderWinner(winner) {
    byId("winnerCard")
        .classList
        .toggle(
            "hidden",
            !winner
        );

    byId("winnerText")
        .textContent =
            winner || "";
}

function getMe(
    players =
        currentState?.players ||
        []
) {
    return players.find(
        (player) =>
            player.id ===
            playerId
    );
}

function changeTheme(theme) {
    document.documentElement.dataset.theme =
        theme;

    localStorage.setItem(
        "typing-race-theme",
        theme
    );
}

function escapeHtml(text) {
    return text.replace(
        /[&<>"']/g,
        (match) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[match]
    );
}

function loadRoomCodeFromUrl() {
    const url =
        new URL(
            window.location.href
        );

    const code =
        normalizeRoomCode(
            url.searchParams.get(
                "room"
            ) || ""
        );

    if (code) {
        byId("roomCodeInput").value =
            code;

        byId("roomHint")
            .classList
            .remove("hidden");
    }
}

byId("nameInput")
    .addEventListener(
        "keydown",
        (event) => {
            if (
                event.key === "Enter"
            ) {
                if (
                    byId("roomCodeInput")
                        .value
                        .trim()
                ) {
                    joinRoom();
                } else {
                    createRoom();
                }
            }
        }
    );

byId("roomCodeInput")
    .addEventListener(
        "keydown",
        (event) => {
            if (
                event.key === "Enter"
            ) {
                joinRoom();
            }
        }
    );

const savedTheme =
    localStorage.getItem(
        "typing-race-theme"
    ) || "aurora";

byId("themeSelect").value =
    savedTheme;

changeTheme(savedTheme);

loadRoomCodeFromUrl();

setRoomButtonsDisabled(true);

setLeaveButtonsDisabled(true);

window.addEventListener(
    "resize",
    () => {
        wordLines = [];

        renderText(
            byId("typingInput").value
        );
    }
);

connectSocket();