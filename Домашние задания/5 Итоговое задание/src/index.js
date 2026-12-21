'use strict';

const weapons = require('./weapons');
const players = require('./players');
const { play } = require('./battle');

module.exports = {
  ...weapons,
  ...players,
  play
};

if (require.main === module) {
  play([
    new players.Warrior(0, 'Вадим'),
    new players.Archer(3, 'Артём'),
    new players.Mage(6, 'Сергей'),
    new players.Dwarf(9, 'Василий'),
    new players.Crossbowman(12, 'Фёдор'),
    new players.Demiurge(15, 'Олег')
  ]);
}
