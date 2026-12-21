'use strict';

const {
  Arm,
  Bow,
  Sword,
  Knife,
  Staff,
  LongBow,
  Axe,
  StormStaff
} = require('./weapons');

class Player {
  constructor(position, name) {
    this.position = position;
    this.name = name;
    this.description = 'Игрок';
    this.weapon = new Arm();

    this.life = 100;
    this.magic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
  }

  getLuck() {
    return (Math.random() * 100 + this.luck) / 100;
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * this.getLuck() / distance;
  }

  takeDamage(damage) {
    this.life = Math.max(0, this.life - damage);
  }

  isDead() {
    return this.life === 0;
  }

  moveLeft(distance) {
    this.position -= Math.min(Math.abs(distance), this.speed);
  }

  moveRight(distance) {
    this.position += Math.min(Math.abs(distance), this.speed);
  }

  move(distance) {
    if (distance < 0) {
      this.moveLeft(distance);
    } else {
      this.moveRight(distance);
    }
  }

  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  takeAttack(damage) {
    if (this.isAttackBlocked()) {
      this.weapon.takeDamage(damage);
      console.log(this.name + ' блокирует удар.');
      this.checkWeapon();
    } else if (this.dodged()) {
      console.log(this.name + ' уклоняется от удара.');
    } else {
      this.takeDamage(damage);
      console.log(this.name + ': здоровье ' + this.life.toFixed(2) + '.');
    }
  }

  checkWeapon() {
    if (!this.weapon.isBroken()) {
      return;
    }

    this.weapon = this.weapon instanceof Knife ? new Arm() : new Knife();
    console.log(this.name + ' меняет оружие на «' + this.weapon.name + '».');
  }

  tryAttack(enemy) {
    const samePosition = this.position === enemy.position;
    const distance = samePosition ? 1 : Math.abs(this.position - enemy.position);

    if (distance > this.weapon.range) {
      console.log(this.name + ' не достаёт до ' + enemy.name + '.');
      return;
    }

    this.weapon.takeDamage(10 * this.getLuck());
    let damage = this.getDamage(distance);

    if (samePosition) {
      enemy.moveRight(1);
      damage *= 2;
    }

    console.log(this.name + ' атакует ' + enemy.name + '.');
    enemy.takeAttack(damage);
    this.checkWeapon();
  }

  chooseEnemy(players) {
    let weakestEnemy = null;

    for (const player of players) {
      if (player === this || player.isDead()) {
        continue;
      }

      if (weakestEnemy === null || player.life < weakestEnemy.life) {
        weakestEnemy = player;
      }
    }

    return weakestEnemy;
  }

  moveToEnemy(enemy) {
    this.move(enemy.position - this.position);
    console.log(this.name + ' занимает позицию ' + this.position + '.');
  }

  turn(players) {
    const enemy = this.chooseEnemy(players);

    if (enemy === null) {
      return;
    }

    this.moveToEnemy(enemy);
    this.tryAttack(enemy);
  }
}

class Warrior extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 120;
    this.initLife = this.life;
    this.speed = 2;
    this.description = 'Воин';
    this.weapon = new Sword();
  }

  takeDamage(damage) {
    if (this.life < this.initLife / 2 && this.magic > 0 && this.getLuck() > 0.8) {
      this.magic = Math.max(0, this.magic - damage);
      return;
    }

    super.takeDamage(damage);
  }
}

class Archer extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 35;
    this.attack = 5;
    this.agility = 10;
    this.description = 'Лучник';
    this.weapon = new Bow();
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * this.getLuck() * distance / this.weapon.range;
  }
}

class Mage extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 70;
    this.magic = 100;
    this.initMagic = this.magic;
    this.attack = 5;
    this.agility = 8;
    this.description = 'Маг';
    this.weapon = new Staff();
  }

  takeDamage(damage) {
    if (this.magic > this.initMagic / 2) {
      this.magic -= 12;
      super.takeDamage(damage / 2);
      return;
    }

    super.takeDamage(damage);
  }
}

class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name);
    this.life = 130;
    this.initLife = this.life;
    this.attack = 15;
    this.luck = 20;
    this.description = 'Гном';
    this.weapon = new Axe();
    this.hitCount = 0;
  }

  takeDamage(damage) {
    this.hitCount += 1;

    if (this.hitCount % 6 === 0 && this.getLuck() > 0.5) {
      super.takeDamage(damage / 2);
      return;
    }

    super.takeDamage(damage);
  }
}

class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);
    this.life = 85;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';
    this.weapon = new LongBow();
  }
}

class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 120;
    this.initMagic = this.magic;
    this.attack = 6;
    this.luck = 12;
    this.description = 'Демиург';
    this.weapon = new StormStaff();
  }

  getDamage(distance) {
    const damage = super.getDamage(distance);

    if (damage > 0 && this.magic > 0 && this.getLuck() > 0.6) {
      return damage * 1.5;
    }

    return damage;
  }
}

module.exports = {
  Player,
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge
};
