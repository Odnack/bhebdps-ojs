'use strict';

function play(players, turnLimit = 10000) {
  let survivors = players.filter((player) => !player.isDead());
  let turnCount = 0;

  while (survivors.length > 1 && turnCount < turnLimit) {
    for (const player of survivors) {
      if (player.isDead()) {
        continue;
      }

      if (turnCount >= turnLimit || survivors.length < 2) {
        break;
      }

      player.turn(survivors);
      turnCount += 1;
      survivors = survivors.filter((fighter) => !fighter.isDead());
    }
  }

  if (survivors.length === 1) {
    console.log('Победитель: ' + survivors[0].name + '.');
    return survivors[0];
  }

  console.log(survivors.length === 0 ? 'На поле нет живых бойцов.' : 'Ничья: исчерпан лимит ходов.');
  return null;
}

module.exports = {
  play
};
