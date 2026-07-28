package com.example.typingrace.handler;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;

import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import com.example.typingrace.model.MatchResult;
import com.example.typingrace.model.Player;
import com.example.typingrace.model.Room;
import com.example.typingrace.service.RoomManager;
import com.example.typingrace.service.WordService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Component
public class RaceWebSocketHandler
        extends TextWebSocketHandler {

    private static final int DEFAULT_RACE_DURATION_SECONDS
            = 60;

    private static final Set<Integer> ALLOWED_RACE_DURATIONS
            = Set.of(
                    30,
                    60,
                    90,
                    120
            );

    private static final long COUNTDOWN_MILLIS
            = 3_000;

    private static final long RECONNECT_GRACE_SECONDS
            = 30;

    private static final int WORD_COUNT
            = 1000;

    private static final int MAX_NAME_LENGTH
            = 20;

    private final ObjectMapper mapper
            = new ObjectMapper();

    private final Map<String, WebSocketSession> sessions
            = new ConcurrentHashMap<>();

    private final Map<String, ScheduledFuture<?>> pendingRemovalByToken
            = new ConcurrentHashMap<>();

    private final ScheduledExecutorService scheduler
            = Executors.newSingleThreadScheduledExecutor();

    private final RoomManager roomManager;
    private final WordService wordService;

    public RaceWebSocketHandler(
            RoomManager roomManager,
            WordService wordService
    ) {
        this.roomManager
                = roomManager;

        this.wordService
                = wordService;

        scheduler.scheduleAtFixedRate(
                this::updateRaceClock,
                250,
                250,
                TimeUnit.MILLISECONDS
        );
    }

    @Override
    public synchronized void afterConnectionEstablished(
            WebSocketSession session
    ) throws Exception {

        sessions.put(
                session.getId(),
                session
        );

        sendConnected(
                session
        );
    }

    @Override
    protected synchronized void handleTextMessage(
            WebSocketSession session,
            TextMessage message
    ) throws Exception {

        JsonNode data
                = mapper.readTree(
                        message.getPayload()
                );

        String type
                = data
                        .path("type")
                        .asText("");

        if ("reconnect".equals(type)) {
            reconnectPlayer(
                    session,
                    data
            );

            return;
        }

        if ("createRoom".equals(type)) {
            createRoom(
                    session,
                    data
            );

            return;
        }

        if ("joinRoom".equals(type)) {
            joinRoom(
                    session,
                    data
            );

            return;
        }

        Room room
                = roomManager.getRoomBySession(
                        session.getId()
                );

        if (room == null) {
            sendError(
                    session,
                    "NOT_IN_ROOM",
                    "Kamu belum masuk ke room."
            );

            return;
        }

        Player player
                = room.getPlayer(
                        session.getId()
                );

        if (player == null) {
            sendError(
                    session,
                    "PLAYER_NOT_FOUND",
                    "Data pemain tidak ditemukan."
            );

            return;
        }

        if ("leaveRoom".equals(type)) {
            leaveRoom(
                    session,
                    room,
                    player
            );

            return;
        }

        if ("setDuration".equals(type)) {
            updateRaceDuration(
                    session,
                    room,
                    player,
                    data
            );

            return;
        }

        if ("setDifficulty".equals(type)) {
            updateDifficulty(
                    session,
                    room,
                    player,
                    data
            );

            return;
        }

        if ("ready".equals(type)
                && "LOBBY".equals(
                        room.getRaceStatus()
                )) {
            player.setReady(
                    data
                            .path("ready")
                            .asBoolean(
                                    !player.isReady()
                            )
            );

            broadcastRoom(
                    room
            );

            return;
        }

        if ("start".equals(type)) {
            if (!player.isHost()
                    || !"LOBBY".equals(
                            room.getRaceStatus()
                    )) {
                return;
            }

            boolean allPlayersReady
                    = !room.isEmpty()
                    && room
                            .getPlayers()
                            .stream()
                            .allMatch(
                                    roomPlayer
                                    -> roomPlayer.isConnected()
                                    && roomPlayer.isReady()
                            );

            if (!allPlayersReady) {
                sendError(
                        session,
                        "PLAYERS_NOT_READY",
                        "Semua pemain harus terhubung dan menekan tombol siap sebelum race dimulai."
                );

                return;
            }

            startCountdown(
                    room
            );

            return;
        }

        if ("typing".equals(type)) {
            if (!"RACING".equals(
                    room.getRaceStatus()
            )
                    || player.isFinished()) {
                return;
            }

            String input
                    = data
                            .path("input")
                            .asText("");

            updatePlayerProgress(
                    room,
                    player,
                    input
            );

            broadcastRoom(
                    room
            );

            return;
        }

        if ("reset".equals(type)
                && player.isHost()) {
            returnToLobby(
                    room
            );
        }
    }

    private void createRoom(
            WebSocketSession session,
            JsonNode data
    ) throws Exception {

        if (roomManager.getRoomBySession(
                session.getId()
        ) != null) {
            sendError(
                    session,
                    "ALREADY_IN_ROOM",
                    "Kamu sudah berada di dalam room."
            );

            return;
        }

        String name
                = readPlayerName(
                        data
                );

        if (name == null) {
            sendError(
                    session,
                    "INVALID_NAME",
                    "Nama pemain harus diisi dan maksimal 20 karakter."
            );

            return;
        }

        Room room
                = roomManager.createRoom(
                        generateWordText(
                                WordService.MEDIUM
                        )
                );

        Player player
                = new Player(
                        session.getId(),
                        name,
                        generateReconnectToken()
                );

        player.setHost(
                true
        );

        player.setConnected(
                true
        );

        player.setWordText(
                room.getCurrentRaceText()
        );

        room.setHostId(
                player.getId()
        );

        roomManager.addPlayer(
                room,
                player
        );

        sendState(
                session,
                "init",
                room,
                player
        );

        broadcastRoom(
                room
        );
    }

    private void joinRoom(
            WebSocketSession session,
            JsonNode data
    ) throws Exception {

        if (roomManager.getRoomBySession(
                session.getId()
        ) != null) {
            sendError(
                    session,
                    "ALREADY_IN_ROOM",
                    "Kamu sudah berada di dalam room."
            );

            return;
        }

        String name
                = readPlayerName(
                        data
                );

        if (name == null) {
            sendError(
                    session,
                    "INVALID_NAME",
                    "Nama pemain harus diisi dan maksimal 20 karakter."
            );

            return;
        }

        String roomCode
                = RoomManager.normalizeRoomCode(
                        data
                                .path("roomCode")
                                .asText("")
                );

        if (roomCode.isEmpty()) {
            sendError(
                    session,
                    "INVALID_ROOM_CODE",
                    "Kode room harus diisi."
            );

            return;
        }

        Room room
                = roomManager.getRoom(
                        roomCode
                );

        if (room == null) {
            sendError(
                    session,
                    "ROOM_NOT_FOUND",
                    "Room dengan kode "
                    + roomCode
                    + " tidak ditemukan."
            );

            return;
        }

        if (!"LOBBY".equals(
                room.getRaceStatus()
        )) {
            sendError(
                    session,
                    "RACE_IN_PROGRESS",
                    "Race di room ini sedang berlangsung. Tunggu ronde berikutnya."
            );

            return;
        }

        if (isPlayerNameTaken(
                room,
                name
        )) {
            sendError(
                    session,
                    "DUPLICATE_NAME",
                    "Nama \""
                    + name
                    + "\" sudah digunakan di room ini. Gunakan nama lain."
            );

            return;
        }

        Player player
                = new Player(
                        session.getId(),
                        name,
                        generateReconnectToken()
                );

        player.setConnected(
                true
        );

        player.setWordText(
                room.getCurrentRaceText()
        );

        roomManager.addPlayer(
                room,
                player
        );

        sendState(
                session,
                "init",
                room,
                player
        );

        broadcastRoom(
                room
        );
    }

    private void reconnectPlayer(
            WebSocketSession session,
            JsonNode data
    ) throws Exception {

        String reconnectToken
                = data
                        .path("reconnectToken")
                        .asText("")
                        .trim();

        String requestedRoomCode
                = RoomManager.normalizeRoomCode(
                        data
                                .path("roomCode")
                                .asText("")
                );

        if (reconnectToken.isEmpty()) {
            sendError(
                    session,
                    "RECONNECT_NOT_FOUND",
                    "Sesi lama tidak ditemukan. Silakan masuk kembali ke room."
            );

            return;
        }

        Room room
                = roomManager.getRoomByReconnectToken(
                        reconnectToken
                );

        Player player
                = roomManager.getPlayerByReconnectToken(
                        reconnectToken
                );

        if (room == null
                || player == null
                || (!requestedRoomCode.isEmpty()
                && !room
                        .getCode()
                        .equals(
                                requestedRoomCode
                        ))) {
            sendError(
                    session,
                    "RECONNECT_NOT_FOUND",
                    "Room atau sesi lama sudah tidak tersedia. Silakan masuk kembali."
            );

            return;
        }

        cancelPendingRemoval(
                reconnectToken
        );

        String oldSessionId
                = player.getId();

        WebSocketSession oldSession
                = sessions.get(
                        oldSessionId
                );

        roomManager.reconnectPlayer(
                room,
                player,
                session.getId()
        );

        player.setConnected(
                true
        );

        if (oldSession != null
                && oldSession.isOpen()
                && !oldSession
                        .getId()
                        .equals(
                                session.getId()
                        )) {
            oldSession.close(
                    CloseStatus.NORMAL
            );
        }

        sendState(
                session,
                "reconnected",
                room,
                player
        );

        broadcastRoom(
                room
        );
    }

    private void leaveRoom(
            WebSocketSession session,
            Room room,
            Player player
    ) throws Exception {

        cancelPendingRemoval(
                player.getReconnectToken()
        );

        Player removedPlayer
                = roomManager.removePlayer(
                        session.getId()
                );

        if (removedPlayer == null) {
            sendError(
                    session,
                    "LEAVE_FAILED",
                    "Pemain gagal dikeluarkan dari room."
            );

            return;
        }

        if (room.isEmpty()) {
            roomManager.deleteRoom(
                    room.getCode()
            );

            sendLeftRoom(
                    session
            );

            return;
        }

        if (removedPlayer.isHost()) {
            assignNewHost(
                    room
            );
        }

        try {
            broadcastRoom(
                    room
            );
        } catch (Exception ignored) {
            /*
             * Pemain yang keluar tetap mendapat
             * konfirmasi walaupun broadcast gagal.
             */
        }

        sendLeftRoom(
                session
        );
    }

    private String readPlayerName(
            JsonNode data
    ) {
        String name
                = normalizePlayerName(
                        data
                                .path("name")
                                .asText("")
                );

        if (name.isEmpty()
                || name.length()
                > MAX_NAME_LENGTH) {
            return null;
        }

        return name;
    }

    private String normalizePlayerName(
            String name
    ) {
        if (name == null) {
            return "";
        }

        return name
                .trim()
                .replaceAll(
                        "\\s+",
                        " "
                );
    }

    private String normalizePlayerNameKey(
            String name
    ) {
        return normalizePlayerName(
                name
        ).toLowerCase(
                Locale.ROOT
        );
    }

    private boolean isPlayerNameTaken(
            Room room,
            String requestedName
    ) {
        String requestedKey
                = normalizePlayerNameKey(
                        requestedName
                );

        return room
                .getPlayers()
                .stream()
                .map(
                        Player::getName
                )
                .map(
                        this::normalizePlayerNameKey
                )
                .anyMatch(
                        requestedKey::equals
                );
    }

    private String generateReconnectToken() {
        return UUID
                .randomUUID()
                .toString();
    }

    private void updateRaceDuration(
            WebSocketSession session,
            Room room,
            Player player,
            JsonNode data
    ) throws Exception {

        if (!player.isHost()) {
            sendError(
                    session,
                    "HOST_ONLY",
                    "Hanya host yang dapat mengubah durasi race."
            );

            return;
        }

        if (!"LOBBY".equals(
                room.getRaceStatus()
        )) {
            sendError(
                    session,
                    "DURATION_LOCKED",
                    "Durasi hanya dapat diubah ketika room berada di lobby."
            );

            return;
        }

        int durationSeconds
                = data
                        .path("durationSeconds")
                        .asInt(
                                DEFAULT_RACE_DURATION_SECONDS
                        );

        if (!ALLOWED_RACE_DURATIONS.contains(
                durationSeconds
        )) {
            sendError(
                    session,
                    "INVALID_DURATION",
                    "Durasi race harus 30, 60, 90, atau 120 detik."
            );

            return;
        }

        room.setRaceDurationSeconds(
                durationSeconds
        );

        broadcastRoom(
                room
        );
    }

    private void updateDifficulty(
            WebSocketSession session,
            Room room,
            Player player,
            JsonNode data
    ) throws Exception {

        if (!player.isHost()) {
            sendError(
                    session,
                    "HOST_ONLY",
                    "Hanya host yang dapat mengubah tingkat kesulitan."
            );

            return;
        }

        if (!"LOBBY".equals(
                room.getRaceStatus()
        )) {
            sendError(
                    session,
                    "DIFFICULTY_LOCKED",
                    "Tingkat kesulitan hanya dapat diubah ketika room berada di lobby."
            );

            return;
        }

        String requestedDifficulty
                = data
                        .path("difficulty")
                        .asText(
                                WordService.MEDIUM
                        )
                        .trim()
                        .toUpperCase(
                                Locale.ROOT
                        );

        if (!wordService.isAllowedDifficulty(
                requestedDifficulty
        )) {
            sendError(
                    session,
                    "INVALID_DIFFICULTY",
                    "Tingkat kesulitan harus EASY, MEDIUM, atau HARD."
            );

            return;
        }

        String difficulty
                = wordService.normalizeDifficulty(
                        requestedDifficulty
                );

        room.setDifficulty(
                difficulty
        );

        String newText
                = generateWordText(
                        difficulty
                );

        room.setCurrentRaceText(
                newText
        );

        for (Player roomPlayer
                : room.getPlayers()) {
            roomPlayer.setWordText(
                    newText
            );
        }

        broadcastRoom(
                room
        );
    }

    private void updatePlayerProgress(
            Room room,
            Player player,
            String input
    ) {
        String wordText
                = player.getWordText();

        int correct
                = 0;

        for (int i = 0;
                i < input.length();
                i++) {
            if (i < wordText.length()
                    && input.charAt(i)
                    == wordText.charAt(i)) {
                correct++;
            }
        }

        String previous
                = player.getLastInput();

        int attempts
                = player.getTotalAttempts();

        int correctAttempts
                = player.getCorrectAttempts();

        int sharedLength
                = Math.min(
                        previous.length(),
                        input.length()
                );

        for (int i = 0;
                i < sharedLength;
                i++) {
            if (previous.charAt(i)
                    != input.charAt(i)) {
                attempts++;

                if (i < wordText.length()
                        && input.charAt(i)
                        == wordText.charAt(i)) {
                    correctAttempts++;
                }
            }
        }

        for (int i = previous.length();
                i < input.length();
                i++) {
            attempts++;

            if (i < wordText.length()
                    && input.charAt(i)
                    == wordText.charAt(i)) {
                correctAttempts++;
            }
        }

        int typed
                = input.length();

        int progress
                = wordText.isEmpty()
                ? 0
                : Math.min(
                        100,
                        (int) Math.round(
                                (correct
                                * 100.0)
                                / wordText.length()
                        )
                );

        int accuracy
                = attempts == 0
                        ? 100
                        : (int) Math.round(
                                (correctAttempts
                                * 100.0)
                                / attempts
                        );

        int wrongAttempts
                = attempts
                - correctAttempts;

        long elapsedMillis
                = Math.max(
                        1000,
                        Math.min(
                                System.currentTimeMillis(),
                                room.getRaceEndAt()
                        )
                        - player.getStartTime()
                );

        double minutes
                = elapsedMillis
                / 60000.0;

        int wpm
                = (int) Math.round(
                        (correct
                        / 5.0)
                        / minutes
                );

        player.setCorrectChars(
                correct
        );

        player.setWrongChars(
                wrongAttempts
        );

        player.setTypedChars(
                typed
        );

        player.setProgress(
                progress
        );

        player.setAccuracy(
                Math.max(
                        0,
                        Math.min(
                                100,
                                accuracy
                        )
                )
        );

        player.setWpm(
                Math.max(
                        0,
                        wpm
                )
        );

        player.setTotalAttempts(
                attempts
        );

        player.setCorrectAttempts(
                correctAttempts
        );

        player.setLastInput(
                input
        );
    }

    private void startCountdown(
            Room room
    ) throws Exception {

        long raceStartAt
                = System.currentTimeMillis()
                + COUNTDOWN_MILLIS;

        room.setWinnerName(
                null
        );

        room.setRaceStatus(
                "COUNTDOWN"
        );

        room.setRaceStartAt(
                raceStartAt
        );

        room.setRaceEndAt(
                raceStartAt
                + (room.getRaceDurationSeconds()
                * 1000L)
        );

        String sharedText
                = generateWordText(
                        room.getDifficulty()
                );

        room.setCurrentRaceText(
                sharedText
        );

        for (Player player
                : room.getPlayers()) {
            player.resetForRace(
                    raceStartAt,
                    sharedText
            );
        }

        broadcastRoom(
                room
        );
    }

    private synchronized void updateRaceClock() {
        long now
                = System.currentTimeMillis();

        for (Room room
                : roomManager.getRooms()) {
            try {
                if ("COUNTDOWN".equals(
                        room.getRaceStatus()
                )
                        && now
                        >= room.getRaceStartAt()) {
                    room.setRaceStatus(
                            "RACING"
                    );

                    broadcastRoom(
                            room
                    );

                } else if ("RACING".equals(
                        room.getRaceStatus()
                )
                        && now
                        >= room.getRaceEndAt()) {
                    finishRace(
                            room
                    );

                } else if ("COUNTDOWN".equals(
                        room.getRaceStatus()
                )
                        || "RACING".equals(
                                room.getRaceStatus()
                        )) {
                    broadcastRoom(
                            room
                    );
                }

            } catch (Exception ignored) {
                /*
                 * Satu client yang terputus
                 * tidak boleh menghentikan
                 * timer room lainnya.
                 */
            }
        }
    }

    private void finishRace(
            Room room
    ) throws Exception {

        room.setRaceStatus(
                "FINISHED"
        );

        room
                .getPlayers()
                .forEach(
                        player
                        -> player.setFinished(
                                true
                        )
                );

        List<Player> rankedPlayers
                = room
                        .getPlayers()
                        .stream()
                        .sorted(
                                playerRankingComparator()
                        )
                        .toList();

        String winnerName
                = rankedPlayers.isEmpty()
                ? null
                : rankedPlayers
                        .get(0)
                        .getName();

        room.setWinnerName(
                winnerName
        );

        List<MatchResult.PlayerResult> playerResults
                = new ArrayList<>();

        for (int index = 0;
                index < rankedPlayers.size();
                index++) {
            Player player
                    = rankedPlayers.get(
                            index
                    );

            playerResults.add(
                    new MatchResult.PlayerResult(
                            index + 1,
                            player.getName(),
                            player.getWpm(),
                            player.getAccuracy(),
                            player.getWrongChars(),
                            player.getCorrectChars()
                    )
            );
        }

        MatchResult matchResult
                = new MatchResult(
                        room.claimNextRoundNumber(),
                        System.currentTimeMillis(),
                        winnerName,
                        playerResults
                );

        room.addMatchResult(
                matchResult
        );

        room.updateLeaderboard(
                playerResults
        );

        broadcastRoom(
                room
        );
    }

    private Comparator<Player> playerRankingComparator() {
        return Comparator
                .comparingInt(
                        Player::getCorrectChars
                )
                .reversed()
                .thenComparing(
                        Comparator
                                .comparingInt(
                                        Player::getAccuracy
                                )
                                .reversed()
                )
                .thenComparing(
                        Comparator
                                .comparingInt(
                                        Player::getWpm
                                )
                                .reversed()
                )
                .thenComparing(
                        Player::getName,
                        String.CASE_INSENSITIVE_ORDER
                );
    }

    private void returnToLobby(
            Room room
    ) throws Exception {

        room.setRaceStatus(
                "LOBBY"
        );

        room.setWinnerName(
                null
        );

        room.setRaceStartAt(
                0
        );

        room.setRaceEndAt(
                0
        );

        String newText
                = generateWordText(
                        room.getDifficulty()
                );

        room.setCurrentRaceText(
                newText
        );

        for (Player player
                : room.getPlayers()) {
            player.resetForRace(
                    0,
                    newText
            );
        }

        broadcastRoom(
                room
        );
    }

    private String generateWordText(
            String difficulty
    ) {
        return wordService.generateText(
                difficulty,
                WORD_COUNT
        );
    }

    private void sendConnected(
            WebSocketSession session
    ) throws Exception {

        Map<String, Object> response
                = new HashMap<>();

        response.put(
                "type",
                "connected"
        );

        response.put(
                "serverNow",
                System.currentTimeMillis()
        );

        response.put(
                "reconnectGraceSeconds",
                RECONNECT_GRACE_SECONDS
        );

        session.sendMessage(
                new TextMessage(
                        mapper.writeValueAsString(
                                response
                        )
                )
        );
    }

    private void sendState(
            WebSocketSession session,
            String type,
            Room room,
            Player player
    ) throws Exception {

        Map<String, Object> response
                = new HashMap<>();

        populateState(
                response,
                type,
                room,
                player
        );

        session.sendMessage(
                new TextMessage(
                        mapper.writeValueAsString(
                                response
                        )
                )
        );
    }

    private void broadcastRoom(
            Room room
    ) throws Exception {

        for (Player roomPlayer
                : room.getPlayers()) {
            WebSocketSession session
                    = sessions.get(
                            roomPlayer.getId()
                    );

            if (session != null
                    && session.isOpen()) {
                Map<String, Object> response
                        = new HashMap<>();

                populateState(
                        response,
                        "state",
                        room,
                        roomPlayer
                );

                session.sendMessage(
                        new TextMessage(
                                mapper.writeValueAsString(
                                        response
                                )
                        )
                );
            }
        }
    }

    private void populateState(
            Map<String, Object> response,
            String type,
            Room room,
            Player player
    ) {
        response.put(
                "type",
                type
        );

        response.put(
                "playerId",
                player.getId()
        );

        response.put(
                "playerName",
                player.getName()
        );

        response.put(
                "reconnectToken",
                player.getReconnectToken()
        );

        response.put(
                "reconnectGraceSeconds",
                RECONNECT_GRACE_SECONDS
        );

        response.put(
                "roomCode",
                room.getCode()
        );

        response.put(
                "text",
                player.getWordText()
        );

        response.put(
                "players",
                room.getPlayers()
        );

        response.put(
                "winner",
                room.getWinnerName()
        );

        response.put(
                "raceStatus",
                room.getRaceStatus()
        );

        response.put(
                "raceStartAt",
                room.getRaceStartAt()
        );

        response.put(
                "raceEndAt",
                room.getRaceEndAt()
        );

        response.put(
                "serverNow",
                System.currentTimeMillis()
        );

        response.put(
                "durationSeconds",
                room.getRaceDurationSeconds()
        );

        response.put(
                "allowedDurations",
                ALLOWED_RACE_DURATIONS
                        .stream()
                        .sorted()
                        .toList()
        );

        response.put(
                "difficulty",
                room.getDifficulty()
        );

        response.put(
                "allowedDifficulties",
                wordService.getAllowedDifficulties()
        );

        response.put(
                "history",
                room.getMatchHistory()
        );

        response.put(
                "historyLimit",
                room.getMaxMatchHistory()
        );

        response.put(
                "leaderboard",
                room.getLeaderboard()
        );
    }

    private void sendLeftRoom(
            WebSocketSession session
    ) throws Exception {

        Map<String, Object> response
                = new HashMap<>();

        response.put(
                "type",
                "leftRoom"
        );

        response.put(
                "message",
                "Kamu telah keluar dari room."
        );

        response.put(
                "serverNow",
                System.currentTimeMillis()
        );

        session.sendMessage(
                new TextMessage(
                        mapper.writeValueAsString(
                                response
                        )
                )
        );
    }

    private void sendError(
            WebSocketSession session,
            String code,
            String message
    ) throws Exception {

        Map<String, Object> response
                = new HashMap<>();

        response.put(
                "type",
                "error"
        );

        response.put(
                "code",
                code
        );

        response.put(
                "message",
                message
        );

        session.sendMessage(
                new TextMessage(
                        mapper.writeValueAsString(
                                response
                        )
                )
        );
    }

    @Override
    public synchronized void afterConnectionClosed(
            WebSocketSession session,
            CloseStatus status
    ) throws Exception {

        sessions.remove(
                session.getId()
        );

        Room room
                = roomManager.getRoomBySession(
                        session.getId()
                );

        if (room == null) {
            return;
        }

        Player player
                = room.getPlayer(
                        session.getId()
                );

        if (player == null) {
            return;
        }

        player.setConnected(
                false
        );

        broadcastRoom(
                room
        );

        schedulePlayerRemoval(
                room,
                player
        );
    }

    private void schedulePlayerRemoval(
            Room room,
            Player player
    ) {
        String reconnectToken
                = player.getReconnectToken();

        cancelPendingRemoval(
                reconnectToken
        );

        ScheduledFuture<?> future
                = scheduler.schedule(
                        ()
                        -> finalizeDisconnectedPlayer(
                                room.getCode(),
                                reconnectToken
                        ),
                        RECONNECT_GRACE_SECONDS,
                        TimeUnit.SECONDS
                );

        pendingRemovalByToken.put(
                reconnectToken,
                future
        );
    }

    private synchronized void finalizeDisconnectedPlayer(
            String roomCode,
            String reconnectToken
    ) {
        pendingRemovalByToken.remove(
                reconnectToken
        );

        Room room
                = roomManager.getRoom(
                        roomCode
                );

        Player player
                = roomManager.getPlayerByReconnectToken(
                        reconnectToken
                );

        if (room == null
                || player == null
                || player.isConnected()) {
            return;
        }

        Player removedPlayer
                = roomManager.removePlayer(
                        player.getId()
                );

        if (room.isEmpty()) {
            roomManager.deleteRoom(
                    room.getCode()
            );

            return;
        }

        if (removedPlayer != null
                && removedPlayer.isHost()) {
            assignNewHost(
                    room
            );
        }

        try {
            broadcastRoom(
                    room
            );

        } catch (Exception ignored) {
            /*
             * Room tetap valid walaupun
             * proses broadcast gagal.
             */
        }
    }

    private void cancelPendingRemoval(
            String reconnectToken
    ) {
        ScheduledFuture<?> pending
                = pendingRemovalByToken.remove(
                        reconnectToken
                );

        if (pending != null) {
            pending.cancel(
                    false
            );
        }
    }

    private void assignNewHost(
            Room room
    ) {
        Player newHost
                = room
                        .getPlayers()
                        .stream()
                        .filter(
                                Player::isConnected
                        )
                        .findFirst()
                        .orElseGet(
                                ()
                                -> room
                                        .getPlayers()
                                        .stream()
                                        .findFirst()
                                        .orElse(null)
                        );

        room.setHostId(
                newHost == null
                        ? null
                        : newHost.getId()
        );

        for (Player roomPlayer
                : room.getPlayers()) {
            roomPlayer.setHost(
                    newHost != null
                    && roomPlayer
                            .getId()
                            .equals(
                                    newHost.getId()
                            )
            );
        }
    }
}