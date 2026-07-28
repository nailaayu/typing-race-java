(function () {
    const joinBox =
        document.getElementById(
            "joinBox"
        );

    const waitingRoom =
        document.getElementById(
            "waitingRoom"
        );

    const gameBox =
        document.getElementById(
            "gameBox"
        );

    const leaderboardSection =
        document.getElementById(
            "leaderboardSection"
        );

    const historySection =
        document.getElementById(
            "historySection"
        );

    const practiceBox =
        document.getElementById(
            "soloPracticeBox"
        );

    const setupPanel =
        document.getElementById(
            "soloSetupPanel"
        );

    const racePanel =
        document.getElementById(
            "soloRacePanel"
        );

    const resultPanel =
        document.getElementById(
            "soloResultPanel"
        );

    const durationSelect =
        document.getElementById(
            "soloDurationSelect"
        );

    const difficultySelect =
        document.getElementById(
            "soloDifficultySelect"
        );

    const difficultyDescription =
        document.getElementById(
            "soloDifficultyDescription"
        );

    const timeLeft =
        document.getElementById(
            "soloTimeLeft"
        );

    const wpmText =
        document.getElementById(
            "soloWpm"
        );

    const accuracyText =
        document.getElementById(
            "soloAccuracy"
        );

    const wrongText =
        document.getElementById(
            "soloWrong"
        );

    const wordsText =
        document.getElementById(
            "soloWords"
        );

    const progressBar =
        document.getElementById(
            "soloProgressBar"
        );

    const textDisplay =
        document.getElementById(
            "soloTextDisplay"
        );

    const typingInput =
        document.getElementById(
            "soloTypingInput"
        );

    const focusHint =
        document.getElementById(
            "soloFocusHint"
        );

    const statusLabel =
        document.getElementById(
            "soloStatusLabel"
        );

    const statusTitle =
        document.getElementById(
            "soloStatusTitle"
        );

    const statusText =
        document.getElementById(
            "soloStatusText"
        );

    const durationChip =
        document.getElementById(
            "soloDurationChip"
        );

    const difficultyChip =
        document.getElementById(
            "soloDifficultyChip"
        );

    const countdownOverlay =
        document.getElementById(
            "soloCountdownOverlay"
        );

    const countdownNumber =
        document.getElementById(
            "soloCountdownNumber"
        );

    const resultWpm =
        document.getElementById(
            "soloResultWpm"
        );

    const resultAccuracy =
        document.getElementById(
            "soloResultAccuracy"
        );

    const resultWrong =
        document.getElementById(
            "soloResultWrong"
        );

    const resultWords =
        document.getElementById(
            "soloResultWords"
        );

    const bestWpmText =
        document.getElementById(
            "soloBestWpm"
        );

    const bestDescription =
        document.getElementById(
            "soloBestDescription"
        );

    if (
        !joinBox ||
        !practiceBox ||
        !setupPanel ||
        !racePanel ||
        !resultPanel ||
        !durationSelect ||
        !difficultySelect ||
        !typingInput ||
        !textDisplay
    ) {
        return;
    }

    const BEST_SCORE_PREFIX =
        "typing-race-solo-best";

    const COUNTDOWN_MILLIS =
        3000;

    const WORD_COUNT =
        1000;

    const DIFFICULTY_LABELS = {
        EASY: "Mudah",
        MEDIUM: "Sedang",
        HARD: "Sulit"
    };

    const DIFFICULTY_DESCRIPTIONS = {
        EASY:
            "Kata pendek dan umum untuk pemanasan serta latihan dasar.",

        MEDIUM:
            "Campuran kata umum dengan panjang sedang.",

        HARD:
            "Kata panjang dan kompleks untuk latihan tingkat lanjut."
    };

    const WORD_BANKS = {
        EASY: [
            "air",
            "api",
            "aku",
            "ada",
            "adik",
            "aman",
            "anak",
            "arah",
            "atas",
            "awan",
            "ayah",
            "baik",
            "baru",
            "batu",
            "baju",
            "bola",
            "buku",
            "bumi",
            "buah",
            "bulan",
            "bunga",
            "burung",
            "cari",
            "cara",
            "cepat",
            "cinta",
            "dalam",
            "darat",
            "data",
            "dekat",
            "desa",
            "dua",
            "duduk",
            "dunia",
            "empat",
            "foto",
            "gigi",
            "guru",
            "hari",
            "hati",
            "hijau",
            "hujan",
            "ibu",
            "ikan",
            "ikut",
            "jalan",
            "jam",
            "jauh",
            "jelas",
            "kabar",
            "kaki",
            "kamu",
            "kata",
            "kawan",
            "kayu",
            "kecil",
            "kita",
            "kota",
            "kuat",
            "laut",
            "lima",
            "luas",
            "main",
            "makan",
            "malam",
            "mata",
            "meja",
            "merah",
            "muda",
            "mudah",
            "nama",
            "nasi",
            "pagi",
            "paham",
            "papan",
            "pasar",
            "pasti",
            "pintu",
            "pohon",
            "putih",
            "rajin",
            "ramah",
            "ruang",
            "rumah",
            "sabar",
            "satu",
            "sehat",
            "siang",
            "suka",
            "suara",
            "tangan",
            "tiga",
            "tidur",
            "tulis",
            "uang",
            "udara",
            "waktu",
            "warna",
            "warga",
            "wilayah"
        ],

        MEDIUM: [
            "abadi",
            "acara",
            "adil",
            "agung",
            "akhir",
            "aktif",
            "antara",
            "bahagia",
            "bahasa",
            "bakat",
            "bangsa",
            "banyak",
            "batas",
            "belajar",
            "benar",
            "bentuk",
            "berani",
            "bersih",
            "besar",
            "bintang",
            "cahaya",
            "cerdas",
            "cerita",
            "cuaca",
            "cukup",
            "daerah",
            "damai",
            "dasar",
            "ekonomi",
            "energi",
            "fakta",
            "gagasan",
            "gambar",
            "gerak",
            "hadir",
            "hasil",
            "hebat",
            "hidup",
            "hubung",
            "indah",
            "jujur",
            "karya",
            "keluarga",
            "kerja",
            "langit",
            "layak",
            "lebih",
            "lembut",
            "maju",
            "manfaat",
            "manusia",
            "masa",
            "media",
            "mimpi",
            "musik",
            "nyata",
            "pangan",
            "panjang",
            "peduli",
            "peluang",
            "penuh",
            "pikir",
            "pintar",
            "proses",
            "pulau",
            "rakyat",
            "sahabat",
            "sejarah",
            "semangat",
            "senang",
            "seni",
            "sistem",
            "sosial",
            "sumber",
            "tanah",
            "teknologi",
            "tenang",
            "tepat",
            "terang",
            "tumbuh",
            "usaha",
            "utama",
            "kegiatan",
            "pendidikan",
            "informasi",
            "kehidupan",
            "lingkungan",
            "masyarakat",
            "perjalanan",
            "perubahan",
            "kemajuan",
            "pelayanan",
            "penelitian",
            "kesehatan",
            "kesempatan",
            "kebijakan",
            "kemampuan",
            "kebutuhan",
            "pengalaman",
            "perhatian"
        ],

        HARD: [
            "administrasi",
            "akuntabilitas",
            "antarmasyarakat",
            "berkesinambungan",
            "desentralisasi",
            "diferensiasi",
            "digitalisasi",
            "efektivitas",
            "elektromagnetik",
            "ekstrapolasi",
            "fundamental",
            "globalisasi",
            "heterogenitas",
            "implementasi",
            "infrastruktur",
            "inklusivitas",
            "institusional",
            "interdisipliner",
            "internasionalisasi",
            "karakteristik",
            "kebhinekaan",
            "keberlanjutan",
            "kecendekiawanan",
            "kesejahteraan",
            "ketenagakerjaan",
            "kolaboratif",
            "komprehensif",
            "komunikatif",
            "konseptualisasi",
            "konstitusional",
            "kontemporer",
            "kredibilitas",
            "multikultural",
            "neuroplastisitas",
            "operasionalisasi",
            "optimalisasi",
            "paradigmatik",
            "partisipatif",
            "pemberdayaan",
            "pembangunan",
            "pengadministrasian",
            "pengembangan",
            "pengorganisasian",
            "penyelenggaraan",
            "perbendaharaan",
            "perencanaan",
            "profesionalisme",
            "proporsionalitas",
            "rekonstruksi",
            "representatif",
            "responsibilitas",
            "restrukturisasi",
            "signifikansi",
            "sinkronisasi",
            "sistematisasi",
            "sosiokultural",
            "standardisasi",
            "substantif",
            "transformasional",
            "transparansi",
            "universalisme",
            "verifikasi",
            "visualisasi",
            "kewirausahaan",
            "ketidakpastian",
            "pertanggungjawaban",
            "ketergantungan",
            "kesalahpahaman",
            "ketidakseimbangan",
            "penanggulangan",
            "penyederhanaan",
            "penyempurnaan",
            "permasalahan",
            "perundang-undangan",
            "ketidakberpihakan",
            "berorientasi",
            "bertransformasi",
            "mengidentifikasi",
            "menginterpretasikan",
            "mengklasifikasikan",
            "mengomunikasikan",
            "mengoptimalkan",
            "mengimplementasikan",
            "mempertimbangkan",
            "memproyeksikan",
            "mengevaluasi",
            "mengoordinasikan",
            "mengintegrasikan",
            "mengembangkan",
            "mendistribusikan",
            "memprioritaskan",
            "menggeneralisasi",
            "mengartikulasikan",
            "mengaktualisasikan",
            "merekonstruksi",
            "konseptual",
            "epistemologi",
            "metodologis",
            "interkoneksi",
            "kompleksitas"
        ]
    };

    let practiceStatus =
        "SETUP";

    let practiceText =
        "";

    let selectedDuration =
        60;

    let selectedDifficulty =
        "MEDIUM";

    let countdownEndsAt =
        0;

    let raceStartsAt =
        0;

    let raceEndsAt =
        0;

    let timerHandle =
        null;

    let lastInput =
        "";

    let totalAttempts =
        0;

    let correctAttempts =
        0;

    let finalStats =
        null;

    let wordLines =
        [];

    let lineLayoutWidth =
        0;

    function normalizeDifficulty(
        value
    ) {
        const normalized =
            String(
                value ||
                "MEDIUM"
            )
                .trim()
                .toUpperCase();

        return Object
            .prototype
            .hasOwnProperty
            .call(
                WORD_BANKS,
                normalized
            )
                ? normalized
                : "MEDIUM";
    }

    function normalizeDuration(
        value
    ) {
        const duration =
            Number(value);

        return [
            30,
            60,
            90,
            120
        ].includes(
            duration
        )
            ? duration
            : 60;
    }

    function formatDuration(
        duration
    ) {
        if (duration === 30) {
            return "30 detik";
        }

        if (duration === 60) {
            return "1 menit";
        }

        if (duration === 90) {
            return "1,5 menit";
        }

        if (duration === 120) {
            return "2 menit";
        }

        return `${duration} detik`;
    }

    function generatePracticeText(
        difficulty
    ) {
        const words =
            WORD_BANKS[
                normalizeDifficulty(
                    difficulty
                )
            ];

        const result =
            [];

        let previousWord =
            null;

        for (
            let index = 0;
            index < WORD_COUNT;
            index++
        ) {
            let word;

            do {
                word =
                    words[
                        Math.floor(
                            Math.random() *
                            words.length
                        )
                    ];

            } while (
                words.length > 1 &&
                word === previousWord
            );

            result.push(
                word
            );

            previousWord =
                word;
        }

        return result.join(
            " "
        );
    }

    function hideMultiplayerSections() {
        joinBox.classList.add(
            "hidden"
        );

        if (waitingRoom) {
            waitingRoom.classList.add(
                "hidden"
            );
        }

        if (gameBox) {
            gameBox.classList.add(
                "hidden"
            );
        }

        if (leaderboardSection) {
            leaderboardSection.classList.add(
                "hidden"
            );
        }

        if (historySection) {
            historySection.classList.add(
                "hidden"
            );
        }
    }

    function resetPracticeState() {
        clearInterval(
            timerHandle
        );

        timerHandle =
            null;

        practiceStatus =
            "SETUP";

        practiceText =
            "";

        countdownEndsAt =
            0;

        raceStartsAt =
            0;

        raceEndsAt =
            0;

        lastInput =
            "";

        totalAttempts =
            0;

        correctAttempts =
            0;

        finalStats =
            null;

        wordLines =
            [];

        lineLayoutWidth =
            0;

        typingInput.value =
            "";

        typingInput.disabled =
            true;

        textDisplay.innerHTML =
            "";

        focusHint.classList.remove(
            "hidden"
        );

        countdownOverlay.classList.add(
            "hidden"
        );

        resultPanel.classList.add(
            "hidden"
        );

        progressBar.style.width =
            "0%";

        timeLeft.textContent =
            String(
                normalizeDuration(
                    durationSelect.value
                )
            );

        wpmText.textContent =
            "0";

        accuracyText.textContent =
            "100%";

        wrongText.textContent =
            "0";

        wordsText.textContent =
            "0";
    }

    function showSetup() {
        clearInterval(
            timerHandle
        );

        timerHandle =
            null;

        practiceStatus =
            "SETUP";

        countdownOverlay.classList.add(
            "hidden"
        );

        racePanel.classList.add(
            "hidden"
        );

        resultPanel.classList.add(
            "hidden"
        );

        setupPanel.classList.remove(
            "hidden"
        );

        typingInput.disabled =
            true;

        updateDifficultyDescription();
        updateBestDisplay();
    }

    function getBestScoreKey() {
        return `${BEST_SCORE_PREFIX}-${selectedDifficulty}-${selectedDuration}`;
    }

    function readBestWpm() {
        const value =
            Number(
                localStorage.getItem(
                    getBestScoreKey()
                )
            );

        return Number.isFinite(
            value
        )
            ? Math.max(
                0,
                value
            )
            : 0;
    }

    function saveBestWpm(
        wpm
    ) {
        const previousBest =
            readBestWpm();

        const nextBest =
            Math.max(
                previousBest,
                wpm
            );

        localStorage.setItem(
            getBestScoreKey(),
            String(
                nextBest
            )
        );

        return {
            previousBest:
                previousBest,

            nextBest:
                nextBest,

            isNewBest:
                wpm >
                previousBest
        };
    }

    function updateBestDisplay() {
        selectedDuration =
            normalizeDuration(
                durationSelect.value
            );

        selectedDifficulty =
            normalizeDifficulty(
                difficultySelect.value
            );

        const best =
            readBestWpm();

        bestWpmText.textContent =
            String(
                best
            );

        bestDescription.textContent =
            `${DIFFICULTY_LABELS[selectedDifficulty]} • ${formatDuration(selectedDuration)}`;
    }

    function updateDifficultyDescription() {
        const difficulty =
            normalizeDifficulty(
                difficultySelect.value
            );

        difficultyDescription.textContent =
            DIFFICULTY_DESCRIPTIONS[
                difficulty
            ];
    }

    function startCountdown() {
        practiceStatus =
            "COUNTDOWN";

        countdownEndsAt =
            Date.now() +
            COUNTDOWN_MILLIS;

        countdownOverlay.classList.remove(
            "hidden"
        );

        countdownNumber.textContent =
            "3";

        typingInput.disabled =
            true;

        statusLabel.textContent =
            "BERSIAP";

        statusTitle.textContent =
            "Latihan segera dimulai";

        statusText.textContent =
            "Fokus pada ketepatan. Kecepatan akan mengikuti.";

        clearInterval(
            timerHandle
        );

        timerHandle =
            setInterval(
                updatePracticeClock,
                100
            );

        updatePracticeClock();
    }

    function beginRace() {
        practiceStatus =
            "RACING";

        raceStartsAt =
            Date.now();

        raceEndsAt =
            raceStartsAt +
            selectedDuration *
            1000;

        countdownOverlay.classList.add(
            "hidden"
        );

        typingInput.disabled =
            false;

        statusLabel.textContent =
            "LATIHAN";

        statusTitle.textContent =
            "Latihan solo berlangsung";

        statusText.textContent =
            "Ketik sampai waktu habis dan jaga akurasi.";

        focusSoloTyping();
    }

    function updatePracticeClock() {
        const now =
            Date.now();

        if (
            practiceStatus ===
            "COUNTDOWN"
        ) {
            const remaining =
                countdownEndsAt -
                now;

            if (remaining <= 0) {
                beginRace();
                return;
            }

            countdownNumber.textContent =
                String(
                    Math.max(
                        1,
                        Math.ceil(
                            remaining /
                            1000
                        )
                    )
                );

            return;
        }

        if (
            practiceStatus !==
            "RACING"
        ) {
            return;
        }

        const remaining =
            raceEndsAt -
            now;

        timeLeft.textContent =
            String(
                Math.max(
                    0,
                    Math.ceil(
                        remaining /
                        1000
                    )
                )
            );

        updateSoloStats();

        if (remaining <= 0) {
            finishPractice();
        }
    }

    function calculateCurrentStats() {
        const input =
            typingInput.value;

        let correctChars =
            0;

        for (
            let index = 0;
            index < input.length;
            index++
        ) {
            if (
                index <
                    practiceText.length &&
                input[index] ===
                    practiceText[index]
            ) {
                correctChars++;
            }
        }

        const elapsedMillis =
            practiceStatus ===
                "FINISHED"
                ? selectedDuration *
                    1000

                : Math.max(
                    1000,
                    Date.now() -
                    raceStartsAt
                );

        const minutes =
            elapsedMillis /
            60000;

        const wpm =
            Math.max(
                0,
                Math.round(
                    (
                        correctChars /
                        5
                    ) /
                    minutes
                )
            );

        const accuracy =
            totalAttempts ===
                0
                ? 100

                : Math.max(
                    0,
                    Math.min(
                        100,
                        Math.round(
                            (
                                correctAttempts *
                                100
                            ) /
                            totalAttempts
                        )
                    )
                );

        const wrong =
            Math.max(
                0,
                totalAttempts -
                correctAttempts
            );

        const words =
            countCompletedWords(
                input
            );

        const progress =
            practiceText.length ===
                0
                ? 0

                : Math.min(
                    100,
                    Math.round(
                        (
                            correctChars *
                            100
                        ) /
                        practiceText.length
                    )
                );

        return {
            correctChars:
                correctChars,

            wpm:
                wpm,

            accuracy:
                accuracy,

            wrong:
                wrong,

            words:
                words,

            progress:
                progress
        };
    }

    function updateSoloStats() {
        const stats =
            calculateCurrentStats();

        wpmText.textContent =
            String(
                stats.wpm
            );

        accuracyText.textContent =
            `${stats.accuracy}%`;

        wrongText.textContent =
            String(
                stats.wrong
            );

        wordsText.textContent =
            String(
                stats.words
            );

        progressBar.style.width =
            `${stats.progress}%`;

        return stats;
    }

    function recordNewAttempts(
        previous,
        current
    ) {
        const sharedLength =
            Math.min(
                previous.length,
                current.length
            );

        for (
            let index = 0;
            index < sharedLength;
            index++
        ) {
            if (
                previous[index] !==
                current[index]
            ) {
                totalAttempts++;

                if (
                    index <
                        practiceText.length &&
                    current[index] ===
                        practiceText[index]
                ) {
                    correctAttempts++;
                }
            }
        }

        for (
            let index =
                previous.length;

            index <
                current.length;

            index++
        ) {
            totalAttempts++;

            if (
                index <
                    practiceText.length &&
                current[index] ===
                    practiceText[index]
            ) {
                correctAttempts++;
            }
        }
    }

    function finishPractice() {
        if (
            practiceStatus ===
            "FINISHED"
        ) {
            return;
        }

        practiceStatus =
            "FINISHED";

        clearInterval(
            timerHandle
        );

        timerHandle =
            null;

        typingInput.disabled =
            true;

        countdownOverlay.classList.add(
            "hidden"
        );

        timeLeft.textContent =
            "0";

        statusLabel.textContent =
            "SELESAI";

        statusTitle.textContent =
            "Latihan selesai";

        statusText.textContent =
            "Lihat hasilmu lalu ulangi untuk meningkatkan skor.";

        finalStats =
            updateSoloStats();

        const bestResult =
            saveBestWpm(
                finalStats.wpm
            );

        resultWpm.textContent =
            String(
                finalStats.wpm
            );

        resultAccuracy.textContent =
            `${finalStats.accuracy}%`;

        resultWrong.textContent =
            String(
                finalStats.wrong
            );

        resultWords.textContent =
            String(
                finalStats.words
            );

        bestWpmText.textContent =
            String(
                bestResult.nextBest
            );

        bestDescription.textContent =
            bestResult.isNewBest
                ? "Rekor baru untuk pengaturan ini!"

                : `${DIFFICULTY_LABELS[selectedDifficulty]} • ${formatDuration(selectedDuration)}`;

        resultPanel.classList.remove(
            "hidden"
        );
    }

    function countCompletedWords(
        input
    ) {
        if (!input.trim()) {
            return 0;
        }

        const words =
            input
                .trim()
                .split(
                    /\s+/
                )
                .length;

        return words -
            (
                input.endsWith(
                    " "
                )
                    ? 0
                    : 1
            );
    }

    function renderPracticeText(
        input = ""
    ) {
        textDisplay.innerHTML =
            "";

        ensureWordLines();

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
                    (
                        wordInfo
                    ) => {
                        const wordElement =
                            document.createElement(
                                "span"
                            );

                        wordElement.className =
                            "word";

                        for (
                            let offset = 0;
                            offset <
                                wordInfo
                                    .text
                                    .length;
                            offset++
                        ) {
                            const characterIndex =
                                wordInfo.start +
                                offset;

                            wordElement.appendChild(
                                createCharacterSpan(
                                    wordInfo
                                        .text[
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

                textDisplay.appendChild(
                    lineElement
                );
            }
        );

        if (
            !textDisplay.querySelector(
                ".current"
            ) &&
            visibleLines.length >
                0
        ) {
            const firstWord =
                textDisplay.querySelector(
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
            `char ${extraClass}`
                .trim();

        if (
            characterIndex <
            input.length
        ) {
            span.classList.add(
                input[
                    characterIndex
                ] ===
                practiceText[
                    characterIndex
                ]
                    ? "correct"
                    : "wrong"
            );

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

    function ensureWordLines() {
        const width =
            Math.floor(
                textDisplay.clientWidth
            );

        if (
            !practiceText ||
            (
                wordLines.length >
                    0 &&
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
                    textDisplay
                ).fontSize
            ) || 22;

        const characterWidth =
            fontSize *
            0.62;

        const maxCharacters =
            Math.max(
                18,
                Math.floor(
                    width /
                    characterWidth
                )
            );

        const words =
            practiceText.split(
                " "
            );

        wordLines =
            [];

        let line = {
            words: [],
            length: 0,
            start: 0,
            end: 0
        };

        let characterIndex =
            0;

        words.forEach(
            (
                word,
                index
            ) => {
                const needed =
                    word.length +
                    (
                        line.words.length
                            ? 1
                            : 0
                    );

                if (
                    line.words.length >
                        0 &&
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
                    text:
                        word,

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

        if (
            line.words.length >
            0
        ) {
            line.end =
                characterIndex;

            wordLines.push(
                line
            );
        }
    }

    function findActiveLine(
        characterIndex
    ) {
        const index =
            wordLines.findIndex(
                (
                    line
                ) =>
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

    window.openSoloPractice =
        function () {
            if (
                typeof clearReconnectSession ===
                    "function" &&
                !joined
            ) {
                clearReconnectSession();
            }

            hideMultiplayerSections();

            practiceBox.classList.remove(
                "hidden"
            );

            resetPracticeState();
            showSetup();

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        };

    window.closeSoloPractice =
        function () {
            clearInterval(
                timerHandle
            );

            timerHandle =
                null;

            practiceBox.classList.add(
                "hidden"
            );

            joinBox.classList.remove(
                "hidden"
            );

            resetPracticeState();

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        };

    window.showSoloPracticeSetup =
        function () {
            resetPracticeState();
            showSetup();
        };

    window.startSoloPractice =
        function () {
            selectedDuration =
                normalizeDuration(
                    durationSelect.value
                );

            selectedDifficulty =
                normalizeDifficulty(
                    difficultySelect.value
                );

            practiceText =
                generatePracticeText(
                    selectedDifficulty
                );

            lastInput =
                "";

            totalAttempts =
                0;

            correctAttempts =
                0;

            finalStats =
                null;

            wordLines =
                [];

            lineLayoutWidth =
                0;

            typingInput.value =
                "";

            typingInput.disabled =
                true;

            focusHint.classList.remove(
                "hidden"
            );

            resultPanel.classList.add(
                "hidden"
            );

            setupPanel.classList.add(
                "hidden"
            );

            racePanel.classList.remove(
                "hidden"
            );

            timeLeft.textContent =
                String(
                    selectedDuration
                );

            wpmText.textContent =
                "0";

            accuracyText.textContent =
                "100%";

            wrongText.textContent =
                "0";

            wordsText.textContent =
                "0";

            progressBar.style.width =
                "0%";

            durationChip.textContent =
                formatDuration(
                    selectedDuration
                );

            difficultyChip.textContent =
                DIFFICULTY_LABELS[
                    selectedDifficulty
                ];

            difficultyChip.dataset.difficulty =
                selectedDifficulty
                    .toLowerCase();

            renderPracticeText(
                ""
            );

            startCountdown();
        };

    window.restartSoloPractice =
        function () {
            window.startSoloPractice();
        };

    window.focusSoloTyping =
        function () {
            if (
                !typingInput.disabled
            ) {
                typingInput.focus({
                    preventScroll:
                        true
                });

                focusHint.classList.add(
                    "hidden"
                );
            }
        };

    window.handleSoloTyping =
        function () {
            if (
                practiceStatus !==
                "RACING"
            ) {
                return;
            }

            const input =
                typingInput.value;

            recordNewAttempts(
                lastInput,
                input
            );

            lastInput =
                input;

            renderPracticeText(
                input
            );

            updateSoloStats();
        };

    durationSelect.addEventListener(
        "change",
        updateBestDisplay
    );

    difficultySelect.addEventListener(
        "change",
        () => {
            updateDifficultyDescription();
            updateBestDisplay();
        }
    );

    window.addEventListener(
        "resize",
        () => {
            if (
                practiceBox
                    .classList
                    .contains(
                        "hidden"
                    )
            ) {
                return;
            }

            wordLines =
                [];

            renderPracticeText(
                typingInput.value
            );
        }
    );

    updateDifficultyDescription();
    updateBestDisplay();
    resetPracticeState();
    showSetup();
})();