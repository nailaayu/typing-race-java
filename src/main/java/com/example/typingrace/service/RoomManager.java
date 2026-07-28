package com.example.typingrace.service;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Service;

import com.example.typingrace.model.Player;
import com.example.typingrace.model.Room;

@Service
public class RoomManager {

    private static final String ROOM_CHARACTERS
            = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private static final int ROOM_CODE_LENGTH = 6;

    private final SecureRandom random
            = new SecureRandom();

    private final Map<String, Room> rooms
            = new ConcurrentHashMap<>();

    private final Map<String, String> roomCodeBySession
            = new ConcurrentHashMap<>();

    private final Map<String, String> roomCodeByReconnectToken
            = new ConcurrentHashMap<>();

    public Room createRoom(String initialRaceText) {
        String roomCode;

        do {
            roomCode = generateRoomCode();
        } while (rooms.containsKey(roomCode));

        Room room = new Room(
                roomCode,
                initialRaceText
        );

        rooms.put(
                roomCode,
                room
        );

        return room;
    }

    public Room getRoom(String roomCode) {
        if (roomCode == null) {
            return null;
        }

        return rooms.get(
                normalizeRoomCode(roomCode)
        );
    }

    public Room getRoomBySession(
            String sessionId
    ) {
        String roomCode
                = roomCodeBySession.get(
                        sessionId
                );

        return roomCode == null
                ? null
                : rooms.get(roomCode);
    }

    public Room getRoomByReconnectToken(
            String reconnectToken
    ) {
        if (reconnectToken == null) {
            return null;
        }

        String roomCode
                = roomCodeByReconnectToken.get(
                        reconnectToken
                );

        return roomCode == null
                ? null
                : rooms.get(roomCode);
    }

    public Player getPlayerByReconnectToken(
            String reconnectToken
    ) {
        Room room
                = getRoomByReconnectToken(
                        reconnectToken
                );

        return room == null
                ? null
                : room.getPlayerByReconnectToken(
                        reconnectToken
                );
    }

    public void addPlayer(
            Room room,
            Player player
    ) {
        room.addPlayer(player);

        roomCodeBySession.put(
                player.getId(),
                room.getCode()
        );

        roomCodeByReconnectToken.put(
                player.getReconnectToken(),
                room.getCode()
        );
    }

    public synchronized void reconnectPlayer(
            Room room,
            Player player,
            String newSessionId
    ) {
        String oldSessionId
                = player.getId();

        if (oldSessionId != null) {
            roomCodeBySession.remove(
                    oldSessionId
            );
        }

        room.replacePlayerSession(
                player,
                newSessionId
        );

        roomCodeBySession.put(
                newSessionId,
                room.getCode()
        );

        roomCodeByReconnectToken.put(
                player.getReconnectToken(),
                room.getCode()
        );
    }

    public Player removePlayer(
            String sessionId
    ) {
        String roomCode
                = roomCodeBySession.remove(
                        sessionId
                );

        if (roomCode == null) {
            return null;
        }

        Room room = rooms.get(roomCode);

        if (room == null) {
            return null;
        }

        Player removedPlayer
                = room.removePlayer(
                        sessionId
                );

        if (removedPlayer != null) {
            roomCodeByReconnectToken.remove(
                    removedPlayer.getReconnectToken()
            );
        }

        return removedPlayer;
    }

    public void deleteRoom(String roomCode) {
        if (roomCode == null) {
            return;
        }

        Room removedRoom
                = rooms.remove(
                        normalizeRoomCode(
                                roomCode
                        )
                );

        if (removedRoom == null) {
            return;
        }

        for (Player player
                : removedRoom.getPlayers()) {
            roomCodeBySession.remove(
                    player.getId()
            );

            roomCodeByReconnectToken.remove(
                    player.getReconnectToken()
            );
        }
    }

    public Collection<Room> getRooms() {
        return new ArrayList<>(
                rooms.values()
        );
    }

    public static String normalizeRoomCode(
            String roomCode
    ) {
        return roomCode == null
                ? ""
                : roomCode
                        .trim()
                        .toUpperCase(
                                Locale.ROOT
                        );
    }

    private String generateRoomCode() {
        StringBuilder code
                = new StringBuilder(
                        ROOM_CODE_LENGTH
                );

        for (int i = 0;
                i < ROOM_CODE_LENGTH;
                i++) {
            int index = random.nextInt(
                    ROOM_CHARACTERS.length()
            );

            code.append(
                    ROOM_CHARACTERS.charAt(
                            index
                    )
            );
        }

        return code.toString();
    }
}
