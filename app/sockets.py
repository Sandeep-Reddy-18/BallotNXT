# app/sockets.py
from . import socketio
from flask_socketio import join_room

@socketio.on('join')
def handle_join(data):
    """
    Handles a client's request to join a room.
    """
    room = data.get('room')
    if room:
        join_room(room)
        print(f"Client has joined room: {room}")