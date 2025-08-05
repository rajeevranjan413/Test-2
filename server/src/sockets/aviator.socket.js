// sockets/aviator.socket.js
let currentMultiplier = 1.0;
let crashPoint = 0;
let isGameRunning = false;
let gameInterval;

const generateCrashPoint = () => parseFloat((Math.random() * 5 + 1.1).toFixed(2));

const aviatorSocketHandler = (io, socket) => {
  console.log("🎮 Aviator Socket Handler Initialized");

  // Start new round if not running
  if (!isGameRunning) startNewRound(io);

  // Handle player bet
  socket.on("placeBet", ({ userId, betAmount }) => {
    if (!isGameRunning) {
      socket.emit("betRejected", { message: "Wait for next round" });
      return;
    }

    console.log(`💰 Bet placed: User ${userId} bet ${betAmount}`);
    io.emit("newBet", { userId, betAmount });
  });

  // Handle cash-out
  socket.on("cashOut", ({ userId }) => {
    if (isGameRunning && currentMultiplier < crashPoint) {
      const winnings = betAmount * currentMultiplier;
      console.log(`✅ User ${userId} cashed out at ${currentMultiplier}x`);
      socket.emit("cashedOut", { winnings, multiplier: currentMultiplier });
    } else {
      socket.emit("cashOutFailed", { message: "Plane crashed" });
    }
  });
};

// Start new Aviator game round
const startNewRound = (io) => {
  isGameRunning = true;
  currentMultiplier = 1.0;
  crashPoint = generateCrashPoint();
  console.log(`🚀 New Round Started! Crash at: ${crashPoint}x`);

  io.emit("roundStart", { crashPoint });

  gameInterval = setInterval(() => {
    if (currentMultiplier >= crashPoint) {
      io.emit("roundCrash", { multiplier: crashPoint });
      clearInterval(gameInterval);
      isGameRunning = false;

      setTimeout(() => startNewRound(io), 5000); // Start next round after 5s
    } else {
      currentMultiplier += 0.05;
      io.emit("multiplierUpdate", { multiplier: currentMultiplier });
    }
  }, 200);
};

export default aviatorSocketHandler;
