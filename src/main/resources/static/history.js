(function () {
    const section =
        document.getElementById(
            "historySection"
        );

    const list =
        document.getElementById(
            "matchHistoryList"
        );

    const empty =
        document.getElementById(
            "historyEmpty"
        );

    const count =
        document.getElementById(
            "historyCount"
        );

    if (
        !section ||
        !list ||
        !empty ||
        !count
    ) {
        return;
    }

    function escapeHistoryHtml(value) {
        return String(value).replace(
            /[&<>"']/g,
            (character) => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            })[character]
        );
    }

    function formatHistoryDate(
        timestamp
    ) {
        const date =
            new Date(
                Number(timestamp)
            );

        if (
            Number.isNaN(
                date.getTime()
            )
        ) {
            return "Waktu tidak tersedia";
        }

        return new Intl.DateTimeFormat(
            "id-ID",
            {
                dateStyle: "medium",
                timeStyle: "short"
            }
        ).format(date);
    }

    function renderMatchHistory(
        history = []
    ) {
        section.classList.remove(
            "hidden"
        );

        count.textContent =
            history.length;

        empty.classList.toggle(
            "hidden",
            history.length > 0
        );

        list.innerHTML = "";

        history.forEach(
            (match) => {
                const card =
                    document.createElement(
                        "article"
                    );

                card.className =
                    "history-card";

                const players =
                    Array.isArray(
                        match.players
                    )
                        ? match.players
                        : [];

                const playerRows =
                    players
                        .map(
                            (result) => `
                                <div class="history-player-row ${
                                    result.rank === 1
                                        ? "history-winner-row"
                                        : ""
                                }">
                                    <span class="history-rank">
                                        ${
                                            Number(
                                                result.rank
                                            ) || 0
                                        }
                                    </span>

                                    <div class="history-player-name">
                                        <strong>
                                            ${escapeHistoryHtml(
                                                result.playerName ||
                                                "Pemain"
                                            )}
                                        </strong>

                                        ${
                                            result.rank === 1
                                                ? '<small class="winner-label">Pemenang</small>'
                                                : ""
                                        }
                                    </div>

                                    <div class="history-stat">
                                        <strong>
                                            ${
                                                Number(
                                                    result.wpm
                                                ) || 0
                                            }
                                        </strong>

                                        <small>
                                            WPM
                                        </small>
                                    </div>

                                    <div class="history-stat">
                                        <strong>
                                            ${
                                                Number(
                                                    result.accuracy
                                                ) || 0
                                            }%
                                        </strong>

                                        <small>
                                            Akurasi
                                        </small>
                                    </div>

                                    <div class="history-stat">
                                        <strong>
                                            ${
                                                Number(
                                                    result.wrongChars
                                                ) || 0
                                            }
                                        </strong>

                                        <small>
                                            Salah
                                        </small>
                                    </div>
                                </div>
                            `
                        )
                        .join("");

                card.innerHTML = `
                    <div class="history-card-heading">
                        <div>
                            <span class="history-round">
                                Ronde ${
                                    Number(
                                        match.roundNumber
                                    ) || 0
                                }
                            </span>

                            <strong>
                                ${escapeHistoryHtml(
                                    match.winnerName ||
                                    "Belum ada pemenang"
                                )}
                            </strong>

                            <small>
                                ${formatHistoryDate(
                                    match.finishedAt
                                )}
                            </small>
                        </div>

                        <span class="history-player-count">
                            ${players.length} pemain
                        </span>
                    </div>

                    <div class="history-results">
                        ${playerRows}
                    </div>
                `;

                list.appendChild(
                    card
                );
            }
        );
    }

    function handleStateEvent(event) {
        const data =
            event.detail || {};

        renderMatchHistory(
            Array.isArray(
                data.history
            )
                ? data.history
                : []
        );
    }

    window.addEventListener(
        "typingrace:state",
        handleStateEvent
    );

    try {
        if (
            typeof currentState !==
                "undefined" &&
            currentState &&
            Array.isArray(
                currentState.history
            )
        ) {
            renderMatchHistory(
                currentState.history
            );
        }

    } catch (error) {
        /*
         * State awal belum tersedia.
         */
    }
})();