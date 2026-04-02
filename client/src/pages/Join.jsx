import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Join() {
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const navigate = useNavigate();

  function joinRoom() {
    if (!name || !roomCode) {
      alert("Enter name and room code");
      return;
    }

    navigate(`/room/${roomCode}`, {
      state: { name },
    });
  }

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h2>Join Room</h2>

      <input
        placeholder="Your Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={{ padding: "8px", margin: "10px" }}
      />

      <br />

      <input
        placeholder="Room Code"
        value={roomCode}
        onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
        style={{ padding: "8px", margin: "10px" }}
      />

      <br />

      <button onClick={joinRoom}>Join Room</button>
    </div>
  );
}
