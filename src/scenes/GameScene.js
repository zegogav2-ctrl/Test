import Phaser from 'phaser';
import { Player } from '../entities/Player.js';
import { GridSystem } from '../systems/GridSystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { EventBus, EVENTS } from '../systems/EventBus.js';
import { PLAYER } from '../config/constants.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    // Start UI Scene concurrently
    this.scene.launch('UIScene');

    // Initialize Systems
    this.gridSystem = new GridSystem(this);
    this.playerEntity = new Player(this, 400, 300);

    // Camera setup
    this.cameras.main.setBackgroundColor('#000000');
    // Note: If the map was larger than the screen, we would do:
    // this.cameras.main.startFollow(this.playerEntity.sprite);

    // Controls for Actions and Saving
    this.actionKeys = this.input.keyboard.addKeys({
      process: Phaser.Input.Keyboard.KeyCodes.SPACE, // Till
      plant: Phaser.Input.Keyboard.KeyCodes.P,
      energize: Phaser.Input.Keyboard.KeyCodes.E, // Water
      extract: Phaser.Input.Keyboard.KeyCodes.H, // Harvest
      save: Phaser.Input.Keyboard.KeyCodes.O,
      load: Phaser.Input.Keyboard.KeyCodes.I
    });

    // Tracking last hovered tile for UI updates
    this.lastHoveredTile = null;
  }

  update(time, delta) {
    this.playerEntity.update(time, delta);
    this.gridSystem.update(delta);

    // Determine current tile
    const pos = this.playerEntity.getPosition();
    const currentTile = this.gridSystem.getTileAt(pos.x, pos.y);

    if (currentTile !== this.lastHoveredTile) {
      this.lastHoveredTile = currentTile;
      EventBus.emit(EVENTS.TILE_HOVER_CHANGED, currentTile);
    }

    // Handle interactions
    if (currentTile) {
      // We only consume energy if the action actually successfully happened.
      if (Phaser.Input.Keyboard.JustDown(this.actionKeys.process)) {
        if (this.playerEntity.energy >= PLAYER.ENERGY_COST_TOOL) {
          if (this.gridSystem.processTile(currentTile)) {
            this.playerEntity.consumeEnergy(PLAYER.ENERGY_COST_TOOL);
          }
        }
      }

      if (Phaser.Input.Keyboard.JustDown(this.actionKeys.plant)) {
        if (this.playerEntity.energy >= PLAYER.ENERGY_COST_TOOL) {
          if (this.gridSystem.plantSpore(currentTile)) {
            this.playerEntity.consumeEnergy(PLAYER.ENERGY_COST_TOOL);
          }
        }
      }

      if (Phaser.Input.Keyboard.JustDown(this.actionKeys.energize)) {
        if (this.playerEntity.energy >= PLAYER.ENERGY_COST_TOOL) {
          if (this.gridSystem.energizeTile(currentTile)) {
             this.playerEntity.consumeEnergy(PLAYER.ENERGY_COST_TOOL);
          }
        }
      }

      if (Phaser.Input.Keyboard.JustDown(this.actionKeys.extract)) {
        if (this.playerEntity.energy >= PLAYER.ENERGY_COST_TOOL) {
          if (this.gridSystem.extractResource(currentTile)) {
            this.playerEntity.consumeEnergy(PLAYER.ENERGY_COST_TOOL);
          }
        }
      }
    }

    // Save/Load
    if (Phaser.Input.Keyboard.JustDown(this.actionKeys.save)) {
      SaveSystem.save(
        { x: this.playerEntity.sprite.x, y: this.playerEntity.sprite.y, energy: this.playerEntity.energy },
        this.gridSystem.serialize()
      );
    }

    if (Phaser.Input.Keyboard.JustDown(this.actionKeys.load)) {
      const data = SaveSystem.load();
      if (data) {
        this.playerEntity.sprite.setPosition(data.player.x, data.player.y);
        this.playerEntity.energy = data.player.energy;
        EventBus.emit(EVENTS.PLAYER_ENERGY_CHANGED, this.playerEntity.energy, PLAYER.MAX_ENERGY);
        this.gridSystem.deserialize(data.grid);
      }
    }
  }
}
