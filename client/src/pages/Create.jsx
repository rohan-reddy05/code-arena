import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Create() {
  const [name, setName] = useState("");
  const navigate = useNavigate();

  async function createRoom() {
    if (!name) {
      alert("Enter your name");
      return;
    }

    const res = await fetch("http://localhost:5000/create-room", {
      method: "POST",
    });

    const data = await res.json();

    navigate(`/room/${data.roomId}`, {
      state: { name },
    });
  }

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h2>Create Room</h2>

      <input
        placeholder="Your Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={{ padding: "8px", margin: "10px" }}
      />

      <br />

      <button onClick={createRoom}>Create Room</button>
    </div>
  );
}
