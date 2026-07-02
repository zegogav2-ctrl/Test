import Phaser from 'phaser';
import { EventBus, EVENTS } from '../systems/EventBus.js';
import { COLORS } from '../config/constants.js';

export class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UIScene', active: true }); // Automatically starts with the game
  }

  create() {
    this.uiContainer = this.add.container(10, 10);
    const bg = this.add.rectangle(0, 0, 320, 180, COLORS.ui_bg, 0.8).setOrigin(0);

    this.instructions = this.add.text(10, 10, 'WASD: Move | SHIFT: Dash\nSpace: Process Soil\nP: Plant Spore\nE: Energize Soil\nH: Extract Crystal\nO: Save | I: Load', {
      fontSize: '14px',
      fill: '#ffffff', // Hex string for Phaser text
      fontFamily: 'monospace'
    });

    this.statusText = this.add.text(10, 120, 'Scanner: Idle', {
      fontSize: '14px',
      fill: '#00ffff',
      fontFamily: 'monospace'
    });

    this.energyText = this.add.text(10, 145, 'Suit Energy: 100%', {
      fontSize: '14px',
      fill: '#00ff00',
      fontFamily: 'monospace'
    });

    this.uiContainer.add([bg, this.instructions, this.statusText, this.energyText]);

    // Listen to events
    EventBus.on(EVENTS.TILE_HOVER_CHANGED, this.updateTileStatus, this);
    EventBus.on(EVENTS.PLAYER_ENERGY_CHANGED, this.updateEnergy, this);

    // Cleanup on scene shutdown
    this.events.on(Phaser.Scenes.Events.SHUTDOWN, () => {
      EventBus.off(EVENTS.TILE_HOVER_CHANGED, this.updateTileStatus, this);
      EventBus.off(EVENTS.PLAYER_ENERGY_CHANGED, this.updateEnergy, this);
    });
  }

  updateTileStatus(tile) {
    if (!tile) {
      this.statusText.setText('Scanner: Outside grid');
      return;
    }

    let status = `Target: ${tile.state.toUpperCase()}`;
    if (tile.plant) {
      const stages = ['Spore', 'Growing', 'Crystal'];
      status += ` | Bio-Mass: ${stages[tile.plant.stage]}`;
    }
    this.statusText.setText(status);
  }

  updateEnergy(current, max) {
    const percentage = Math.round((current / max) * 100);
    this.energyText.setText(`Suit Energy: ${percentage}%`);

    // Color coding based on energy
    if (percentage > 50) {
      this.energyText.setColor('#00ff00');
    } else if (percentage > 20) {
      this.energyText.setColor('#ffff00');
    } else {
      this.energyText.setColor('#ff0000');
    }
  }
}
