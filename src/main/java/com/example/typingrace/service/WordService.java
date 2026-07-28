package com.example.typingrace.service;

import java.security.SecureRandom;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.springframework.stereotype.Service;

@Service
public class WordService {

    public static final String EASY
            = "EASY";

    public static final String MEDIUM
            = "MEDIUM";

    public static final String HARD
            = "HARD";

    private static final List<String> ALLOWED_DIFFICULTIES
            = List.of(
                    EASY,
                    MEDIUM,
                    HARD
            );

    private static final Set<String> ALLOWED_DIFFICULTY_SET
            = Set.copyOf(
                    ALLOWED_DIFFICULTIES
            );

    private static final List<String> EASY_WORDS
            = List.of(
                    "air", "api", "aku", "ada", "adik",
                    "aman", "anak", "arah", "atas", "awan",
                    "ayah", "baik", "baru", "batu", "baju",
                    "bola", "buku", "bumi", "buah", "bulan",
                    "bunga", "burung", "cari", "cara", "cepat",
                    "cinta", "dalam", "darat", "data", "dekat",
                    "desa", "dua", "duduk", "dunia", "empat",
                    "foto", "gigi", "guru", "hari", "hati",
                    "hijau", "hujan", "ibu", "ikan", "ikut",
                    "jalan", "jam", "jauh", "jelas", "kabar",
                    "kaki", "kamu", "kata", "kawan", "kayu",
                    "kecil", "kita", "kota", "kuat", "laut",
                    "lima", "luas", "main", "makan", "malam",
                    "mata", "meja", "merah", "muda", "mudah",
                    "nama", "nasi", "pagi", "paham", "papan",
                    "pasar", "pasti", "pintu", "pohon", "putih",
                    "rajin", "ramah", "ruang", "rumah", "sabar",
                    "satu", "sehat", "siang", "suka", "suara",
                    "tangan", "tiga", "tidur", "tulis", "uang",
                    "udara", "waktu", "warna", "warga", "wilayah"
            );

    private static final List<String> MEDIUM_WORDS
            = List.of(
                    "abadi", "acara", "adil", "agung", "akhir",
                    "aktif", "antara", "bahagia", "bahasa", "bakat",
                    "bangsa", "banyak", "batas", "belajar", "benar",
                    "bentuk", "berani", "bersih", "besar", "bintang",
                    "cahaya", "cerdas", "cerita", "cuaca", "cukup",
                    "daerah", "damai", "dasar", "ekonomi", "energi",
                    "fakta", "gagasan", "gambar", "gerak", "hadir",
                    "hasil", "hebat", "hidup", "hubung", "indah",
                    "jujur", "karya", "keluarga", "kerja", "langit",
                    "layak", "lebih", "lembut", "maju", "manfaat",
                    "manusia", "masa", "media", "mimpi", "musik",
                    "nyata", "pangan", "panjang", "peduli", "peluang",
                    "penuh", "pikir", "pintar", "proses", "pulau",
                    "rakyat", "sahabat", "sejarah", "semangat", "senang",
                    "seni", "sistem", "sosial", "sumber", "tanah",
                    "teknologi", "tenang", "tepat", "terang", "tumbuh",
                    "usaha", "utama", "kegiatan", "pendidikan", "informasi",
                    "kehidupan", "lingkungan", "masyarakat", "perjalanan",
                    "perubahan", "kemajuan", "pelayanan", "penelitian",
                    "kesehatan", "kesempatan", "kebijakan", "kemampuan",
                    "kebutuhan", "pengalaman", "perhatian"
            );

    private static final List<String> HARD_WORDS
            = List.of(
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
            );

    private final SecureRandom random
            = new SecureRandom();

    public String generateText(
            String difficulty,
            int wordCount
    ) {
        List<String> words
                = getWordsForDifficulty(
                        difficulty
                );

        int safeWordCount
                = Math.max(
                        1,
                        wordCount
                );

        StringBuilder text
                = new StringBuilder();

        String previousWord
                = null;

        for (int i = 0;
                i < safeWordCount;
                i++) {
            if (i > 0) {
                text.append(' ');
            }

            String word;

            do {
                word = words.get(
                        random.nextInt(
                                words.size()
                        )
                );

            } while (words.size() > 1
                    && word.equals(
                            previousWord
                    ));

            text.append(word);

            previousWord
                    = word;
        }

        return text.toString();
    }

    public boolean isAllowedDifficulty(
            String difficulty
    ) {
        return ALLOWED_DIFFICULTY_SET.contains(
                normalizeDifficulty(
                        difficulty
                )
        );
    }

    public String normalizeDifficulty(
            String difficulty
    ) {
        if (difficulty == null) {
            return MEDIUM;
        }

        String normalized
                = difficulty
                        .trim()
                        .toUpperCase(
                                Locale.ROOT
                        );

        return ALLOWED_DIFFICULTY_SET.contains(
                normalized
        )
                ? normalized
                : MEDIUM;
    }

    public List<String> getAllowedDifficulties() {
        return ALLOWED_DIFFICULTIES;
    }

    private List<String> getWordsForDifficulty(
            String difficulty
    ) {
        return switch (normalizeDifficulty(
                difficulty
        )) {
            case EASY ->
                EASY_WORDS;

            case HARD ->
                HARD_WORDS;

            default ->
                MEDIUM_WORDS;
        };
    }
}
