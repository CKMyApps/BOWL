function frameComplete(balls, frameIndex) {
  if (frameIndex < 9) return balls[0] === 10 || balls.length === 2;
  if (balls.length < 2) return false;
  return balls.length === 3 || (balls[0] !== 10 && balls[0] + balls[1] < 10);
}

function cumulativeScores(frames) {
  let total = 0;
  return frames.map((balls, index) => {
    if (!frameComplete(balls, index)) return '';
    const pins = balls.reduce((sum, value) => sum + value, 0);
    const bonusCount = index === 9 ? 0 : balls[0] === 10 ? 2 : pins === 10 ? 1 : 0;
    const following = frames.slice(index + 1).flat();
    if (following.length < bonusCount) return '';
    total += pins + following.slice(0, bonusCount).reduce((sum, value) => sum + value, 0);
    return total;
  });
}


function bowl(game) {
  const {players, player, frame, standing} = game;
  const balls = players[player][frame];
  if (!balls.length || (frame === 9 && (balls.at(-1) === 10 ||
      (balls.length === 2 && balls[0] !== 10 && balls[0] + balls[1] === 10)))) {
    standing.fill(true);
  }
  const available = standing.filter(Boolean).length;
  for (let i = 0; i < 20; i++) {
    const pin = 14 - Math.floor(Math.random() * 100) % 15;
    if (pin < 10) standing[pin] = false;
  }
  const knocked = available - standing.filter(Boolean).length;
  balls.push(knocked);
  let result = knocked === 10 ? 'STRIKE!' : knocked === 0 ? 'GUTTER!' : knocked + ' down.';
  if (available < 10 && knocked > 0 && knocked === available) result = 'SPARE!';
  game.result = 'P' + (player + 1) + ', frame ' + (frame + 1) + ' · ' + result;
  if (frameComplete(balls, frame)) {
    game.player = (player + 1) % players.length;
    if (game.player === 0) game.frame++;
  }
}
