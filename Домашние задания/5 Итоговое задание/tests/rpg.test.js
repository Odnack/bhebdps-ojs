'use strict';

describe('RPG-поединки', () => {
  const {
    Weapon,
    Arm,
    Bow,
    Sword,
    Knife,
    Staff,
    LongBow,
    Axe,
    StormStaff,

    Player,
    Warrior,
    Archer,
    Mage,
    Dwarf,
    Crossbowman,
    Demiurge,
    play
  } = require('../src');

  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test.each`
    WeaponType    | BaseType  | name             | attack | durability  | range
    ${Arm}        | ${Weapon} | ${'Рука'}        | ${1}   | ${Infinity} | ${1}
    ${Bow}        | ${Weapon} | ${'Лук'}         | ${10}  | ${200}      | ${3}
    ${Sword}      | ${Weapon} | ${'Меч'}         | ${25}  | ${500}      | ${1}
    ${Knife}      | ${Weapon} | ${'Нож'}         | ${5}   | ${300}      | ${1}
    ${Staff}      | ${Weapon} | ${'Посох'}       | ${8}   | ${300}      | ${2}
    ${LongBow}    | ${Bow}    | ${'Длинный лук'} | ${15}  | ${200}      | ${4}
    ${Axe}        | ${Sword}  | ${'Секира'}      | ${27}  | ${800}      | ${1}
    ${StormStaff} | ${Staff}  | ${'Посох Бури'}  | ${10}  | ${300}      | ${3}
  `('$name имеет нужные свойства и наследование', (equipment) => {
    const {
      WeaponType,
      BaseType,
      ...stats
    } = equipment;
    const weapon = new WeaponType();
    expect(weapon).toBeInstanceOf(BaseType);
    expect(weapon).toMatchObject(stats);
    expect(weapon.initDurability).toBe(stats.durability);
  });

  test.each`
    PlayerType     | BaseType   | description      | WeaponType    | life   | magic  | speed | attack | agility | luck
    ${Player}      | ${Player}  | ${'Игрок'}       | ${Arm}        | ${100} | ${20}  | ${1}  | ${10}  | ${5}    | ${10}
    ${Warrior}     | ${Player}  | ${'Воин'}        | ${Sword}      | ${120} | ${20}  | ${2}  | ${10}  | ${5}    | ${10}
    ${Archer}      | ${Player}  | ${'Лучник'}      | ${Bow}        | ${80}  | ${35}  | ${1}  | ${5}   | ${10}   | ${10}
    ${Mage}        | ${Player}  | ${'Маг'}         | ${Staff}      | ${70}  | ${100} | ${1}  | ${5}   | ${8}    | ${10}
    ${Dwarf}       | ${Warrior} | ${'Гном'}        | ${Axe}        | ${130} | ${20}  | ${2}  | ${15}  | ${5}    | ${20}
    ${Crossbowman} | ${Archer}  | ${'Арбалетчик'}  | ${LongBow}    | ${85}  | ${35}  | ${1}  | ${8}   | ${20}   | ${15}
    ${Demiurge}    | ${Mage}    | ${'Демиург'}     | ${StormStaff} | ${80}  | ${120} | ${1}  | ${6}   | ${8}    | ${12}
  `('$description получает собственное оружие и характеристики', (profile) => {
    const {
      PlayerType,
      BaseType,
      WeaponType,
      ...stats
    } = profile;

    const player = new PlayerType(3, 'Герой');
    expect(player).toBeInstanceOf(BaseType);
    expect(player.weapon).toBeInstanceOf(WeaponType);
    expect(player.weapon).not.toBe(new PlayerType(3, 'Другой герой').weapon);

    expect(player).toMatchObject({
      position: 3,
      name: 'Герой',
      ...stats
    });
  });

  test('оружие слабеет ниже 30%, ломается на нуле, рука сохраняет прочность', () => {
    const weapon = new Weapon('Тестовый лук', 10, 200, 3);
    const arm = new Arm();

    weapon.takeDamage(140);
    expect(weapon.getDamage()).toBe(10);
    expect(weapon.isBroken()).toBe(false);

    weapon.takeDamage(1);
    expect(weapon.getDamage()).toBe(5);
    weapon.takeDamage(1000);
    expect(weapon.durability).toBe(0);
    expect(weapon.getDamage()).toBe(0);
    expect(weapon.isBroken()).toBe(true);

    weapon.durability = -1;
    expect(weapon.getDamage()).toBe(0);

    arm.takeDamage(1000);
    expect(arm.durability).toBe(Infinity);
    expect(arm.getDamage()).toBe(1);
  });

  test('базовый урон, коэффициент удачи и предел здоровья', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.4);
    const player = new Player(0, 'Игрок');

    expect(player.getLuck()).toBe(0.5);
    expect(player.getDamage(1)).toBe(5.5);
    expect(player.getDamage(2)).toBe(0);
    player.takeDamage(200);
    expect(player.life).toBe(0);
    expect(player.isDead()).toBe(true);
  });

  test('лучник и арбалетчик усиливают выстрел с расстоянием', () => {
    const archer = new Archer(0, 'Лучник');
    const crossbowman = new Crossbowman(0, 'Арбалетчик');

    jest.spyOn(archer, 'getLuck').mockReturnValue(0.6);
    jest.spyOn(crossbowman, 'getLuck').mockReturnValue(0.5);
    expect(archer.getDamage(1)).toBe(3);
    expect(archer.getDamage(3)).toBe(9);
    expect(archer.getDamage(4)).toBe(0);
    expect(crossbowman.getDamage(4)).toBe(11.5);
  });

  test('воин тратит ману при здоровье ниже половины и удаче выше 0.8', () => {
    const warrior = new Warrior(0, 'Воин');
    const luck = jest.spyOn(warrior, 'getLuck').mockReturnValue(0.9);

    warrior.takeDamage(60);
    warrior.takeDamage(1);
    expect(warrior.life).toBe(59);
    expect(warrior.magic).toBe(20);

    luck.mockReturnValueOnce(0.8);
    warrior.takeDamage(2);
    expect(warrior.life).toBe(57);

    warrior.takeDamage(25);
    expect(warrior.magic).toBe(0);
    expect(warrior.life).toBe(57);
    warrior.takeDamage(1);
    expect(warrior.life).toBe(56);
  });

  test('маг и демиург защищаются при мане выше половины своего максимума', () => {
    const mage = new Mage(0, 'Маг');
    const demiurge = new Demiurge(0, 'Демиург');

    mage.takeDamage(20);
    expect(mage.life).toBe(60);
    expect(mage.magic).toBe(88);

    mage.magic = 50;
    mage.takeDamage(20);
    expect(mage.life).toBe(40);
    expect(mage.magic).toBe(50);

    demiurge.magic = 61;
    demiurge.takeDamage(20);
    expect(demiurge.life).toBe(70);
    expect(demiurge.magic).toBe(49);
    demiurge.takeDamage(20);
    expect(demiurge.life).toBe(50);
  });

  test('гном уменьшает каждый шестой полученный удар при достаточной удаче', () => {
    const dwarf = new Dwarf(0, 'Гном');
    const luck = jest.spyOn(dwarf, 'getLuck').mockReturnValue(0.51);

    for (let i = 0; i < 5; i += 1) {
      dwarf.takeDamage(4);
    }

    expect(dwarf.life).toBe(110);
    expect(luck).not.toHaveBeenCalled();
    dwarf.takeDamage(4);
    expect(dwarf.life).toBe(108);

    luck.mockReturnValue(0.5);

    for (let i = 0; i < 6; i += 1) {
      dwarf.takeDamage(4);
    }

    expect(dwarf.life).toBe(84);
  });

  test('демиург усиливает удар отдельной проверкой удачи при положительной мане', () => {
    const demiurge = new Demiurge(0, 'Демиург');
    const luck = jest.spyOn(demiurge, 'getLuck').mockReturnValue(0.8);

    expect(demiurge.getDamage(2)).toBeCloseTo(9.6);
    luck.mockReturnValueOnce(0.8).mockReturnValueOnce(0.6);
    expect(demiurge.getDamage(2)).toBeCloseTo(6.4);
    expect(demiurge.getDamage(4)).toBe(0);

    demiurge.magic = 0;
    expect(demiurge.getDamage(2)).toBeCloseTo(6.4);
  });

  test('движение в обоих направлениях ограничено скоростью', () => {
    const warrior = new Warrior(6, 'Воин');

    warrior.moveLeft(5);
    expect(warrior.position).toBe(4);
    warrior.move(4);
    expect(warrior.position).toBe(6);
    warrior.move(-3);
    expect(warrior.position).toBe(4);
    warrior.moveRight(1);
    warrior.move(0);
    expect(warrior.position).toBe(5);
  });

  test('блок и уклонение используют строгие пороги', () => {
    const player = new Player(0, 'Игрок');
    const luck = jest.spyOn(player, 'getLuck');

    luck.mockReturnValueOnce(0.9).mockReturnValueOnce(0.91);
    expect(player.isAttackBlocked()).toBe(false);
    expect(player.isAttackBlocked()).toBe(true);

    luck.mockReturnValueOnce(0.92).mockReturnValueOnce(0.93);
    expect(player.dodged()).toBe(false);
    expect(player.dodged()).toBe(true);
  });

  test('блок предшествует уклонению, при поломке меч сменяется ножом и рукой', () => {
    const warrior = new Warrior(0, 'Воин');
    const block = jest.spyOn(warrior, 'isAttackBlocked').mockReturnValue(true);
    const dodge = jest.spyOn(warrior, 'dodged').mockReturnValue(true);

    warrior.takeAttack(10);
    expect(warrior.weapon.durability).toBe(490);
    expect(dodge).not.toHaveBeenCalled();

    warrior.takeAttack(500);
    expect(warrior.weapon).toBeInstanceOf(Knife);
    warrior.takeAttack(300);
    expect(warrior.weapon).toBeInstanceOf(Arm);

    block.mockReturnValue(false);
    warrior.takeAttack(20);
    expect(warrior.life).toBe(120);
    dodge.mockReturnValue(false);
    warrior.takeAttack(20);
    expect(warrior.life).toBe(100);
  });

  test('атака вне радиуса не изнашивает оружие, на одной клетке урон удваивается', () => {
    const warrior = new Warrior(0, 'Воин');
    const enemy = new Archer(2, 'Лучник');
    const receiveAttack = jest.spyOn(enemy, 'takeAttack').mockImplementation(() => {});

    jest.spyOn(warrior, 'getLuck').mockReturnValue(0.5);
    warrior.tryAttack(enemy);
    expect(receiveAttack).not.toHaveBeenCalled();
    expect(warrior.weapon.durability).toBe(500);

    warrior.moveRight(1);
    warrior.tryAttack(enemy);
    expect(warrior.weapon.durability).toBe(495);
    expect(receiveAttack).toHaveBeenLastCalledWith(17.5);

    warrior.moveRight(1);
    warrior.tryAttack(enemy);
    expect(receiveAttack).toHaveBeenCalledTimes(2);
    expect(receiveAttack).toHaveBeenLastCalledWith(35);
    expect(enemy.position).toBe(3);
  });

  test('износ применяется перед вычислением урона и сломанное оружие заменяется', () => {
    const warrior = new Warrior(0, 'Воин');
    const enemy = new Player(1, 'Игрок');
    const receiveAttack = jest.spyOn(enemy, 'takeAttack').mockImplementation(() => {});

    jest.spyOn(warrior, 'getLuck').mockReturnValue(0.5);
    warrior.weapon.takeDamage(348);
    warrior.tryAttack(enemy);
    expect(receiveAttack).toHaveBeenLastCalledWith(11.25);

    warrior.weapon.takeDamage(145);
    warrior.tryAttack(enemy);
    expect(receiveAttack).toHaveBeenLastCalledWith(5);
    expect(warrior.weapon).toBeInstanceOf(Knife);
  });

  test('боец выбирает слабейшего живого противника, затем подходит и атакует', () => {
    const warrior = new Warrior(0, 'Воин');
    const archer = new Archer(3, 'Лучник');
    const mage = new Mage(3, 'Маг');
    const fallen = new Player(1, 'Выбывший');
    fallen.takeDamage(100);

    const attack = jest.spyOn(warrior, 'tryAttack').mockImplementation((enemy) => {
      expect(warrior.position).toBe(2);
      expect(enemy).toBe(mage);
    });

    expect(warrior.chooseEnemy([warrior, fallen])).toBeNull();
    warrior.turn([warrior, fallen]);
    expect(attack).not.toHaveBeenCalled();

    warrior.turn([
      warrior,
      archer,
      mage,
      fallen
    ]);
    expect(attack).toHaveBeenCalledTimes(1);
  });

  test('битва возвращает победителя и пропускает выбывших до их хода', () => {
    const warrior = new Warrior(0, 'Воин');
    const enemy = new Player(1, 'Игрок');
    const mage = new Mage(3, 'Маг');

    enemy.life = 1;
    mage.life = 2;
    jest.spyOn(Math, 'random').mockReturnValue(0.3);
    const enemyTurn = jest.spyOn(enemy, 'turn');
    const players = [
      warrior,
      enemy,
      mage
    ];

    expect(play(players)).toBe(warrior);
    expect(enemyTurn).not.toHaveBeenCalled();
    expect(enemy.isDead()).toBe(true);
    expect(mage.isDead()).toBe(true);
    expect(console.log).toHaveBeenLastCalledWith('Победитель: Воин.');
    expect(players).toHaveLength(3);
  });

  test('пустое поле и лимит ходов дают результат без победителя', () => {
    const first = new Player(0, 'Первый');
    const second = new Player(1, 'Второй');
    const firstTurn = jest.spyOn(first, 'turn').mockImplementation(() => {});
    const secondTurn = jest.spyOn(second, 'turn').mockImplementation(() => {});

    expect(play([])).toBeNull();
    expect(play([first])).toBe(first);
    expect(play([first, second], 3)).toBeNull();
    expect(firstTurn).toHaveBeenCalledTimes(2);
    expect(secondTurn).toHaveBeenCalledTimes(1);
  });
});
