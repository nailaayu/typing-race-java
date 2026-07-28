package com.example.typingrace.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

public class Player {

    private String id;
    private String name;
    private int progress;
    private int correctChars;
    private int wrongChars;
    private int typedChars;
    private int wpm;
    private int accuracy;
    private boolean finished;
    private boolean ready;
    private boolean host;
    private boolean connected;
    private long startTime;
    private int totalAttempts;
    private int correctAttempts;
    private String lastInput;

    @JsonIgnore
    private String wordText;

    @JsonIgnore
    private String reconnectToken;

    public Player() {
    }

    public Player(
            String id,
            String name,
            String reconnectToken
    ) {
        this.id = id;
        this.name = name;
        this.reconnectToken = reconnectToken;
        this.progress = 0;
        this.correctChars = 0;
        this.wrongChars = 0;
        this.typedChars = 0;
        this.wpm = 0;
        this.accuracy = 100;
        this.finished = false;
        this.ready = false;
        this.host = false;
        this.connected = true;
        this.startTime = 0;
        this.totalAttempts = 0;
        this.correctAttempts = 0;
        this.lastInput = "";
        this.wordText = "";
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getProgress() {
        return progress;
    }

    public void setProgress(int progress) {
        this.progress = progress;
    }

    public int getCorrectChars() {
        return correctChars;
    }

    public void setCorrectChars(int correctChars) {
        this.correctChars = correctChars;
    }

    public int getWrongChars() {
        return wrongChars;
    }

    public void setWrongChars(int wrongChars) {
        this.wrongChars = wrongChars;
    }

    public int getTypedChars() {
        return typedChars;
    }

    public void setTypedChars(int typedChars) {
        this.typedChars = typedChars;
    }

    public int getWpm() {
        return wpm;
    }

    public void setWpm(int wpm) {
        this.wpm = wpm;
    }

    public int getAccuracy() {
        return accuracy;
    }

    public void setAccuracy(int accuracy) {
        this.accuracy = accuracy;
    }

    public boolean isFinished() {
        return finished;
    }

    public void setFinished(boolean finished) {
        this.finished = finished;
    }

    public boolean isReady() {
        return ready;
    }

    public void setReady(boolean ready) {
        this.ready = ready;
    }

    public boolean isHost() {
        return host;
    }

    public void setHost(boolean host) {
        this.host = host;
    }

    public boolean isConnected() {
        return connected;
    }

    public void setConnected(boolean connected) {
        this.connected = connected;
    }

    public long getStartTime() {
        return startTime;
    }

    public void setStartTime(long startTime) {
        this.startTime = startTime;
    }

    public int getTotalAttempts() {
        return totalAttempts;
    }

    public void setTotalAttempts(int totalAttempts) {
        this.totalAttempts = totalAttempts;
    }

    public int getCorrectAttempts() {
        return correctAttempts;
    }

    public void setCorrectAttempts(int correctAttempts) {
        this.correctAttempts = correctAttempts;
    }

    public String getLastInput() {
        return lastInput;
    }

    public void setLastInput(String lastInput) {
        this.lastInput = lastInput;
    }

    public String getWordText() {
        return wordText;
    }

    public void setWordText(String wordText) {
        this.wordText = wordText;
    }

    public String getReconnectToken() {
        return reconnectToken;
    }

    public void setReconnectToken(String reconnectToken) {
        this.reconnectToken = reconnectToken;
    }

    public void resetForRace(
            long raceStartTime,
            String newWordText
    ) {
        progress = 0;
        correctChars = 0;
        wrongChars = 0;
        typedChars = 0;
        wpm = 0;
        accuracy = 100;
        finished = false;
        ready = false;
        startTime = raceStartTime;
        totalAttempts = 0;
        correctAttempts = 0;
        lastInput = "";
        wordText = newWordText;
    }
}
