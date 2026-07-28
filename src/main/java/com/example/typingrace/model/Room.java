package com.example.typingrace.model;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class Room {

    private static final int MAX_MATCH_HISTORY = 10;
    private static final int DEFAULT_RACE_DURATION_SECONDS = 60;
    private static final String DEFAULT_DIFFICULTY = "MEDIUM";

    private final String code;

    private final Map<String, Player> players
            = new ConcurrentHashMap<>();

    private final List<MatchResult> matchHistory
            = new ArrayList<>();

    private final Map<String, LeaderboardEntry> leaderboard
            = new LinkedHashMap<>();

    private String hostId;
    private String raceStatus;
    private String winnerName;

    private long raceStartAt;
    private long raceEndAt;

    private String currentRaceText;
    private int raceDurationSeconds;
    private String difficulty;
    private int nextRoundNumber;

    public Room(
            String code,
            String initialRaceText
    ) {
        this.code = code;
        this.raceStatus = "LOBBY";
        this.winnerName = null;
        this.raceStartAt = 0;
        this.raceEndAt = 0;
        this.currentRaceText = initialRaceText;
        this.raceDurationSeconds
                = DEFAULT_RACE_DURATION_SECONDS;
        this.difficulty
                = DEFAULT_DIFFICULTY;
        this.nextRoundNumber = 1;
    }

    public String getCode() {
        return code;
    }

    public Player getPlayer(
            String sessionId
    ) {
        return players.get(
                sessionId
        );
    }

    public Player getPlayerByReconnectToken(
            String reconnectToken
    ) {
        if (reconnectToken == null
                || reconnectToken.isBlank()) {
            return null;
        }

        return players
                .values()
                .stream()
                .filter(
                        player
                        -> reconnectToken.equals(
                                player.getReconnectToken()
                        )
                )
                .findFirst()
                .orElse(null);
    }

    public void addPlayer(
            Player player
    ) {
        players.put(
                player.getId(),
                player
        );
    }

    public synchronized void replacePlayerSession(
            Player player,
            String newSessionId
    ) {
        String oldSessionId
                = player.getId();

        if (oldSessionId != null) {
            players.remove(
                    oldSessionId
            );
        }

        player.setId(
                newSessionId
        );

        players.put(
                newSessionId,
                player
        );

        if (oldSessionId != null
                && oldSessionId.equals(
                        hostId
                )) {
            hostId
                    = newSessionId;
        }
    }

    public Player removePlayer(
            String sessionId
    ) {
        return players.remove(
                sessionId
        );
    }

    public Collection<Player> getPlayers() {
        return players.values();
    }

    public boolean isEmpty() {
        return players.isEmpty();
    }

    public synchronized int claimNextRoundNumber() {
        return nextRoundNumber++;
    }

    public synchronized void addMatchResult(
            MatchResult result
    ) {
        matchHistory.add(
                0,
                result
        );

        while (matchHistory.size()
                > MAX_MATCH_HISTORY) {
            matchHistory.remove(
                    matchHistory.size() - 1
            );
        }
    }

    public synchronized List<MatchResult> getMatchHistory() {
        return List.copyOf(
                matchHistory
        );
    }

    public int getMaxMatchHistory() {
        return MAX_MATCH_HISTORY;
    }

    public synchronized void updateLeaderboard(
            List<MatchResult.PlayerResult> playerResults
    ) {
        for (MatchResult.PlayerResult result
                : playerResults) {
            String key
                    = result
                            .getPlayerName()
                            .trim()
                            .toLowerCase(
                                    Locale.ROOT
                            );

            LeaderboardEntry entry
                    = leaderboard.computeIfAbsent(
                            key,
                            ignored
                            -> new LeaderboardEntry(
                                    result.getPlayerName()
                            )
                    );

            entry.recordResult(
                    result,
                    result.getRank() == 1
            );
        }
    }

    public synchronized List<LeaderboardEntry> getLeaderboard() {
        return leaderboard
                .values()
                .stream()
                .map(
                        LeaderboardEntry::new
                )
                .sorted(
                        Comparator
                                .comparingInt(
                                        LeaderboardEntry::getWins
                                )
                                .reversed()
                                .thenComparing(
                                        Comparator
                                                .comparingInt(
                                                        LeaderboardEntry::getBestWpm
                                                )
                                                .reversed()
                                )
                                .thenComparing(
                                        Comparator
                                                .comparingInt(
                                                        LeaderboardEntry::getAverageAccuracy
                                                )
                                                .reversed()
                                )
                                .thenComparing(
                                        Comparator
                                                .comparingInt(
                                                        LeaderboardEntry::getTotalCorrectChars
                                                )
                                                .reversed()
                                )
                                .thenComparing(
                                        LeaderboardEntry::getPlayerName,
                                        String.CASE_INSENSITIVE_ORDER
                                )
                )
                .toList();
    }

    public String getHostId() {
        return hostId;
    }

    public void setHostId(
            String hostId
    ) {
        this.hostId
                = hostId;
    }

    public String getRaceStatus() {
        return raceStatus;
    }

    public void setRaceStatus(
            String raceStatus
    ) {
        this.raceStatus
                = raceStatus;
    }

    public String getWinnerName() {
        return winnerName;
    }

    public void setWinnerName(
            String winnerName
    ) {
        this.winnerName
                = winnerName;
    }

    public long getRaceStartAt() {
        return raceStartAt;
    }

    public void setRaceStartAt(
            long raceStartAt
    ) {
        this.raceStartAt
                = raceStartAt;
    }

    public long getRaceEndAt() {
        return raceEndAt;
    }

    public void setRaceEndAt(
            long raceEndAt
    ) {
        this.raceEndAt
                = raceEndAt;
    }

    public String getCurrentRaceText() {
        return currentRaceText;
    }

    public void setCurrentRaceText(
            String currentRaceText
    ) {
        this.currentRaceText
                = currentRaceText;
    }

    public int getRaceDurationSeconds() {
        return raceDurationSeconds;
    }

    public void setRaceDurationSeconds(
            int raceDurationSeconds
    ) {
        this.raceDurationSeconds
                = raceDurationSeconds;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(
            String difficulty
    ) {
        this.difficulty
                = difficulty;
    }
}
