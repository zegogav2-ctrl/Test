import Phaser from 'phaser';

export const EventBus = new Phaser.Events.EventEmitter();

export const EVENTS = {
  PLAYER_ENERGY_CHANGED: 'player-energy-changed',
  TILE_HOVER_CHANGED: 'tile-hover-changed',
  TILE_UPDATED: 'tile-updated',
  DAY_PASSED: 'day-passed' // For future expansion
};
