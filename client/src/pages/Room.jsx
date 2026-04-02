import { useParams, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

export default function Room() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const socketRef = useRef(null);
  const nameRef = useRef(location.state?.name || null);
  const intervalRef = useRef(null);

  const [players, setPlayers] = useState([]);
  const [problem, setProblem] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [started, setStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!nameRef.current) {
      navigate("/join");
      return;
    }

    socketRef.current = io("http://localhost:5000");
    const socket = socketRef.current;

    socket.emit("join-room", {
      roomId: id,
      name: nameRef.current,
    });

    socket.on("players", setPlayers);
    socket.on("problem", setProblem);
    socket.on("leaderboard", setLeaderboard);

    socket.on("match-started", ({ startTime, duration }) => {
      setStarted(true);
      setSubmitted(false);

      intervalRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const remaining = duration - elapsed;
        setTimeLeft(remaining > 0 ? remaining : 0);

        if (remaining <= 0) clearInterval(intervalRef.current);
      }, 1000);
    });

    return () => {
      socket.disconnect();
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [id, navigate]);

  function submitSolution() {
    if (submitted) return;

    socketRef.current.emit("submit", {
      roomId: id,
      name: nameRef.current,
    });

    setSubmitted(true);
  }

  function startMatch() {
    socketRef.current.emit("start-match", { roomId: id });
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-white p-6">
      {/* TOP BAR */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Room: {id}</h1>

        <div className="text-xl font-mono">
          ⏱ {started ? `${timeLeft}s` : "Waiting..."}
        </div>

        <div>
          {!started && (
            <button
              onClick={startMatch}
              className="bg-green-500 px-4 py-2 rounded-xl hover:bg-green-600"
            >
              Start Match
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* PLAYERS */}
        <div className="bg-[#1e293b] p-4 rounded-2xl shadow-lg">
          <h2 className="text-lg mb-3 font-semibold">Players</h2>

          {players.map((p, i) => (
            <div
              key={i}
              className={`p-2 rounded-lg mb-2 ${
                p.name === nameRef.current ? "bg-blue-500" : "bg-[#334155]"
              }`}
            >
              {p.name}
            </div>
          ))}
        </div>

        {/* PROBLEM */}
        <div className="bg-[#1e293b] p-6 rounded-2xl shadow-lg text-center">
          <h2 className="text-xl font-semibold mb-4">Problem</h2>

          {problem && (
            <a
              href={problem.link}
              target="_blank"
              rel="noreferrer"
              className="text-blue-400 underline"
            >
              {problem.title}
            </a>
          )}

          <div className="mt-6">
            {started && timeLeft > 0 && !submitted && (
              <button
                onClick={submitSolution}
                className="bg-purple-500 px-6 py-2 rounded-xl hover:bg-purple-600"
              >
                Submit Solution
              </button>
            )}

            {submitted && <p className="text-green-400 mt-2">✅ Submitted</p>}
          </div>
        </div>

        {/* LEADERBOARD */}
        <div className="bg-[#1e293b] p-4 rounded-2xl shadow-lg">
          <h2 className="text-lg mb-3 font-semibold">Leaderboard</h2>

          {leaderboard.map((p, i) => (
            <div
              key={i}
              className="flex justify-between bg-[#334155] p-2 rounded-lg mb-2"
            >
              <span>
                {i + 1}. {p.name}
              </span>
              <span>{p.score}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
