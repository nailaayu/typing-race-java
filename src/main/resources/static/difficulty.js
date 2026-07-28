(function () {
    const select =
        document.getElementById(
            "raceDifficultySelect"
        );

    const helper =
        document.getElementById(
            "difficultyHelper"
        );

    const gameDifficultyText =
        document.getElementById(
            "gameDifficultyText"
        );

    if (
        !select ||
        !helper ||
        !gameDifficultyText
    ) {
        return;
    }

    const fallbackDifficulties = [
        "EASY",
        "MEDIUM",
        "HARD"
    ];

    const difficultyLabels = {
        EASY: "Mudah",
        MEDIUM: "Sedang",
        HARD: "Sulit"
    };

    const difficultyDescriptions = {
        EASY:
            "Kata pendek dan umum, cocok untuk pemanasan.",

        MEDIUM:
            "Campuran kata umum dengan panjang sedang.",

        HARD:
            "Kata panjang dan kompleks untuk tantangan lebih tinggi."
    };

    function normalizeDifficulty(
        value
    ) {
        const difficulty =
            String(
                value || "MEDIUM"
            )
                .trim()
                .toUpperCase();

        return fallbackDifficulties.includes(
            difficulty
        )
            ? difficulty
            : "MEDIUM";
    }

    function formatDifficulty(
        value
    ) {
        const difficulty =
            normalizeDifficulty(
                value
            );

        return difficultyLabels[
            difficulty
        ];
    }

    function ensureDifficultyOptions(
        allowedDifficulties
    ) {
        const difficulties =
            Array.isArray(
                allowedDifficulties
            ) &&
            allowedDifficulties.length > 0
                ? allowedDifficulties.map(
                    normalizeDifficulty
                )
                : fallbackDifficulties;

        const currentOptions =
            Array.from(
                select.options
            ).map(
                (option) =>
                    option.value
            );

        const isSame =
            difficulties.length ===
                currentOptions.length &&
            difficulties.every(
                (
                    difficulty,
                    index
                ) =>
                    difficulty ===
                    currentOptions[index]
            );

        if (isSame) {
            return;
        }

        select.innerHTML = "";

        difficulties.forEach(
            (difficulty) => {
                const option =
                    document.createElement(
                        "option"
                    );

                option.value =
                    difficulty;

                option.textContent =
                    formatDifficulty(
                        difficulty
                    );

                select.appendChild(
                    option
                );
            }
        );
    }

    function renderDifficultyState(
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

        const difficulty =
            normalizeDifficulty(
                data.difficulty
            );

        ensureDifficultyOptions(
            data.allowedDifficulties
        );

        select.value =
            difficulty;

        gameDifficultyText.textContent =
            formatDifficulty(
                difficulty
            );

        gameDifficultyText.dataset.difficulty =
            difficulty.toLowerCase();

        const canEdit =
            Boolean(
                me?.host &&
                me?.connected &&
                data.raceStatus ===
                    "LOBBY"
            );

        select.disabled =
            !canEdit;

        if (canEdit) {
            helper.textContent =
                `${difficultyDescriptions[difficulty]} Kamu dapat mengubahnya sebelum race dimulai.`;

            helper.classList.add(
                "host-difficulty-helper"
            );

        } else if (
            data.raceStatus !==
            "LOBBY"
        ) {
            helper.textContent =
                `Tingkat ronde ini: ${formatDifficulty(
                    difficulty
                )}. ${difficultyDescriptions[difficulty]}`;

            helper.classList.remove(
                "host-difficulty-helper"
            );

        } else {
            helper.textContent =
                `Host memilih tingkat ${formatDifficulty(
                    difficulty
                )}. ${difficultyDescriptions[difficulty]}`;

            helper.classList.remove(
                "host-difficulty-helper"
            );
        }
    }

    window.changeRaceDifficulty =
        function (value) {
            const difficulty =
                normalizeDifficulty(
                    value
                );

            if (
                typeof socket ===
                    "undefined" ||
                !socket ||
                socket.readyState !==
                    WebSocket.OPEN
            ) {
                alert(
                    "Koneksi belum tersedia. Tunggu sampai tersambung kembali."
                );

                return;
            }

            socket.send(
                JSON.stringify({
                    type:
                        "setDifficulty",

                    difficulty:
                        difficulty
                })
            );
        };

    window.addEventListener(
        "typingrace:state",
        (event) => {
            renderDifficultyState(
                event.detail || {}
            );
        }
    );

    try {
        if (
            typeof currentState !==
                "undefined" &&
            currentState
        ) {
            renderDifficultyState(
                currentState
            );
        }

    } catch (error) {
        /*
         * State awal belum tersedia.
         */
    }
})();