package com.example.typingrace.model;

public class LeaderboardEntry {

    private final String playerName;

    private int matchesPlayed;
    private int wins;
    private int bestWpm;
    private int totalWpm;
    private int totalAccuracy;
    private int totalWrongChars;
    private int totalCorrectChars;

    public LeaderboardEntry(String playerName) {
        this.playerName = playerName;
    }

    public LeaderboardEntry(LeaderboardEntry source) {
        this.playerName = source.playerName;
        this.matchesPlayed = source.matchesPlayed;
        this.wins = source.wins;
        this.bestWpm = source.bestWpm;
        this.totalWpm = source.totalWpm;
        this.totalAccuracy = source.totalAccuracy;
        this.totalWrongChars = source.totalWrongChars;
        this.totalCorrectChars = source.totalCorrectChars;
    }

    public void recordResult(
            MatchResult.PlayerResult result,
            boolean winner
    ) {
        matchesPlayed++;

        if (winner) {
            wins++;
        }

        bestWpm = Math.max(
                bestWpm,
                result.getWpm()
        );

        totalWpm += result.getWpm();
        totalAccuracy += result.getAccuracy();
        totalWrongChars += result.getWrongChars();
        totalCorrectChars += result.getCorrectChars();
    }

    public String getPlayerName() {
        return playerName;
    }

    public int getMatchesPlayed() {
        return matchesPlayed;
    }

    public int getWins() {
        return wins;
    }

    public int getBestWpm() {
        return bestWpm;
    }

    public int getAverageWpm() {
        if (matchesPlayed == 0) {
            return 0;
        }

        return (int) Math.round(
                totalWpm * 1.0 / matchesPlayed
        );
    }

    public int getAverageAccuracy() {
        if (matchesPlayed == 0) {
            return 0;
        }

        return (int) Math.round(
                totalAccuracy * 1.0 / matchesPlayed
        );
    }

    public int getTotalWrongChars() {
        return totalWrongChars;
    }

    public int getTotalCorrectChars() {
        return totalCorrectChars;
    }
}
