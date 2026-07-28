(function () {
    const select =
        document.getElementById(
            "raceDurationSelect"
        );

    const helper =
        document.getElementById(
            "durationHelper"
        );

    const gameDurationText =
        document.getElementById(
            "gameDurationText"
        );

    if (
        !select ||
        !helper ||
        !gameDurationText
    ) {
        return;
    }

    const fallbackDurations = [
        30,
        60,
        90,
        120
    ];

    function normalizeDuration(
        value
    ) {
        const duration =
            Number(value);

        return Number.isInteger(
            duration
        )
            ? duration
            : 60;
    }

    function formatDuration(
        durationSeconds
    ) {
        if (
            durationSeconds <
            60
        ) {
            return `${durationSeconds} detik`;
        }

        if (
            durationSeconds ===
            60
        ) {
            return "1 menit";
        }

        if (
            durationSeconds ===
            90
        ) {
            return "1,5 menit";
        }

        if (
            durationSeconds ===
            120
        ) {
            return "2 menit";
        }

        const minutes =
            durationSeconds / 60;

        return `${minutes} menit`;
    }

    function ensureDurationOptions(
        allowedDurations
    ) {
        const durations =
            Array.isArray(
                allowedDurations
            ) &&
            allowedDurations.length >
                0
                ? allowedDurations
                : fallbackDurations;

        const currentOptions =
            Array.from(
                select.options
            ).map(
                option =>
                    Number(
                        option.value
                    )
            );

        const isSame =
            durations.length ===
                currentOptions.length &&
            durations.every(
                (
                    duration,
                    index
                ) =>
                    Number(duration) ===
                    currentOptions[index]
            );

        if (isSame) {
            return;
        }

        select.innerHTML =
            "";

        durations.forEach(
            durationValue => {
                const duration =
                    normalizeDuration(
                        durationValue
                    );

                const option =
                    document.createElement(
                        "option"
                    );

                option.value =
                    String(duration);

                option.textContent =
                    formatDuration(
                        duration
                    );

                select.appendChild(
                    option
                );
            }
        );
    }

    function renderDurationState(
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
                player =>
                    player.id ===
                    data.playerId
            );

        const durationSeconds =
            normalizeDuration(
                data.durationSeconds
            );

        ensureDurationOptions(
            data.allowedDurations
        );

        select.value =
            String(
                durationSeconds
            );

        gameDurationText.textContent =
            formatDuration(
                durationSeconds
            );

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
                "Kamu adalah host. Pilih durasi sebelum memulai race.";

            helper.classList.add(
                "host-duration-helper"
            );

        } else if (
            data.raceStatus !==
            "LOBBY"
        ) {
            helper.textContent =
                `Durasi ronde ini: ${formatDuration(
                    durationSeconds
                )}.`;

            helper.classList.remove(
                "host-duration-helper"
            );

        } else {
            helper.textContent =
                `Host memilih durasi ${formatDuration(
                    durationSeconds
                )}.`;

            helper.classList.remove(
                "host-duration-helper"
            );
        }
    }

    window.changeRaceDuration =
        function (value) {
            const durationSeconds =
                normalizeDuration(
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
                        "setDuration",

                    durationSeconds:
                        durationSeconds
                })
            );
        };

    window.addEventListener(
        "typingrace:state",
        event => {
            renderDurationState(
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
            renderDurationState(
                currentState
            );
        }

    } catch (error) {
        /*
         * State awal belum tersedia.
         */
    }
})();