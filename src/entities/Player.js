import Phaser from 'phaser';
import { PLAYER, COLORS } from '../config/constants.js';
import { EventBus, EVENTS } from '../systems/EventBus.js';

export class Player {
  constructor(scene, x, y) {
    this.scene = scene;
    this.sprite = scene.add.rectangle(x, y, 24, 24, COLORS.player);
    scene.physics.add.existing(this.sprite);
    this.sprite.body.setCollideWorldBounds(true);

    this.energy = PLAYER.MAX_ENERGY;

    this.cursors = scene.input.keyboard.createCursorKeys();
    this.wasd = scene.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      shift: Phaser.Input.Keyboard.KeyCodes.SHIFT
    });
  }

  update(time, delta) {
    let speed = PLAYER.SPEED;

    // Dash / Sprint mechanic
    if (this.wasd.shift.isDown && this.energy > 0) {
      speed *= PLAYER.DASH_MULTIPLIER;
      this.consumeEnergy(PLAYER.ENERGY_COST_DASH * (delta / 1000));
    } else {
      // Passive regen if not dashing
      this.addEnergy(PLAYER.ENERGY_RECOVERY_RATE * (delta / 1000));
    }

    this.sprite.body.setVelocity(0);

    if (this.cursors.left.isDown || this.wasd.left.isDown) {
      this.sprite.body.setVelocityX(-speed);
    } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
      this.sprite.body.setVelocityX(speed);
    }

    if (this.cursors.up.isDown || this.wasd.up.isDown) {
      this.sprite.body.setVelocityY(-speed);
    } else if (this.cursors.down.isDown || this.wasd.down.isDown) {
      this.sprite.body.setVelocityY(speed);
    }
  }

  consumeEnergy(amount) {
    if (this.energy > 0) {
      this.energy = Math.max(0, this.energy - amount);
      EventBus.emit(EVENTS.PLAYER_ENERGY_CHANGED, this.energy, PLAYER.MAX_ENERGY);
      return true;
    }
    return false;
  }

  addEnergy(amount) {
    if (this.energy < PLAYER.MAX_ENERGY) {
      this.energy = Math.min(PLAYER.MAX_ENERGY, this.energy + amount);
      EventBus.emit(EVENTS.PLAYER_ENERGY_CHANGED, this.energy, PLAYER.MAX_ENERGY);
    }
  }

  getPosition() {
    return { x: this.sprite.x, y: this.sprite.y };
  }
}
