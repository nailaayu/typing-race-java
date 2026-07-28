package com.example.typingrace.model;

import java.util.List;

public class MatchResult {

    private final int roundNumber;
    private final long finishedAt;
    private final String winnerName;
    private final List<PlayerResult> players;

    public MatchResult(
            int roundNumber,
            long finishedAt,
            String winnerName,
            List<PlayerResult> players
    ) {
        this.roundNumber = roundNumber;
        this.finishedAt = finishedAt;
        this.winnerName = winnerName;
        this.players = List.copyOf(players);
    }

    public int getRoundNumber() {
        return roundNumber;
    }

    public long getFinishedAt() {
        return finishedAt;
    }

    public String getWinnerName() {
        return winnerName;
    }

    public List<PlayerResult> getPlayers() {
        return players;
    }

    public static class PlayerResult {

        private final int rank;
        private final String playerName;
        private final int wpm;
        private final int accuracy;
        private final int wrongChars;
        private final int correctChars;

        public PlayerResult(
                int rank,
                String playerName,
                int wpm,
                int accuracy,
                int wrongChars,
                int correctChars
        ) {
            this.rank = rank;
            this.playerName = playerName;
            this.wpm = wpm;
            this.accuracy = accuracy;
            this.wrongChars = wrongChars;
            this.correctChars = correctChars;
        }

        public int getRank() {
            return rank;
        }

        public String getPlayerName() {
            return playerName;
        }

        public int getWpm() {
            return wpm;
        }

        public int getAccuracy() {
            return accuracy;
        }

        public int getWrongChars() {
            return wrongChars;
        }

        public int getCorrectChars() {
            return correctChars;
        }
    }
}
