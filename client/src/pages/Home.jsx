import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h1>Code Arena</h1>
      <p>Competitive Coding Rooms</p>

      <button onClick={() => navigate("/create")}>Create Room</button>
      <button style={{ marginLeft: "20px" }} onClick={() => navigate("/join")}>
        Join Room
      </button>
    </div>
  );
}
