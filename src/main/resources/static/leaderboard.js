(function () {
    const section =
        document.getElementById(
            "leaderboardSection"
        );

    const list =
        document.getElementById(
            "leaderboardList"
        );

    const empty =
        document.getElementById(
            "leaderboardEmpty"
        );

    const count =
        document.getElementById(
            "leaderboardCount"
        );

    if (
        !section ||
        !list ||
        !empty ||
        !count
    ) {
        return;
    }

    function escapeLeaderboardHtml(
        value
    ) {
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

    function getRankLabel(rank) {
        if (rank === 1) {
            return "Juara I";
        }

        if (rank === 2) {
            return "Juara II";
        }

        if (rank === 3) {
            return "Juara III";
        }

        return `Peringkat ${rank}`;
    }

    function renderLeaderboard(
        leaderboard = []
    ) {
        section.classList.remove(
            "hidden"
        );

        const entries =
            Array.isArray(
                leaderboard
            )
                ? leaderboard.slice(
                    0,
                    10
                )
                : [];

        count.textContent =
            entries.length;

        empty.classList.toggle(
            "hidden",
            entries.length > 0
        );

        list.innerHTML = "";

        entries.forEach(
            (entry, index) => {
                const rank =
                    index + 1;

                const row =
                    document.createElement(
                        "article"
                    );

                row.className =
                    `leaderboard-row leaderboard-rank-${rank}`;

                row.innerHTML = `
                    <div class="leaderboard-position">
                        <strong>
                            ${rank}
                        </strong>

                        <small>
                            ${getRankLabel(rank)}
                        </small>
                    </div>

                    <div class="leaderboard-player">
                        <span class="leaderboard-avatar">
                            ${escapeLeaderboardHtml(
                                (
                                    entry.playerName ||
                                    "P"
                                )
                                    .charAt(0)
                                    .toUpperCase()
                            )}
                        </span>

                        <div>
                            <strong>
                                ${escapeLeaderboardHtml(
                                    entry.playerName ||
                                    "Pemain"
                                )}
                            </strong>

                            <small>
                                ${
                                    Number(
                                        entry.matchesPlayed
                                    ) || 0
                                }
                                pertandingan
                            </small>
                        </div>
                    </div>

                    <div class="leaderboard-stat wins-stat">
                        <strong>
                            ${
                                Number(
                                    entry.wins
                                ) || 0
                            }
                        </strong>

                        <small>
                            Menang
                        </small>
                    </div>

                    <div class="leaderboard-stat">
                        <strong>
                            ${
                                Number(
                                    entry.bestWpm
                                ) || 0
                            }
                        </strong>

                        <small>
                            WPM Terbaik
                        </small>
                    </div>

                    <div class="leaderboard-stat">
                        <strong>
                            ${
                                Number(
                                    entry.averageWpm
                                ) || 0
                            }
                        </strong>

                        <small>
                            Rata-rata WPM
                        </small>
                    </div>

                    <div class="leaderboard-stat">
                        <strong>
                            ${
                                Number(
                                    entry.averageAccuracy
                                ) || 0
                            }%
                        </strong>

                        <small>
                            Akurasi
                        </small>
                    </div>

                    <div class="leaderboard-stat">
                        <strong>
                            ${
                                Number(
                                    entry.totalCorrectChars
                                ) || 0
                            }
                        </strong>

                        <small>
                            Karakter Benar
                        </small>
                    </div>
                `;

                list.appendChild(
                    row
                );
            }
        );
    }

    function handleStateEvent(event) {
        const data =
            event.detail || {};

        renderLeaderboard(
            Array.isArray(
                data.leaderboard
            )
                ? data.leaderboard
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
                currentState.leaderboard
            )
        ) {
            renderLeaderboard(
                currentState.leaderboard
            );
        }

    } catch (error) {
        /*
         * State awal belum tersedia.
         */
    }
})();