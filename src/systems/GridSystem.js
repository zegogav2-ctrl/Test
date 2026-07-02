import Phaser from 'phaser';
import { GRID, COLORS, GAME } from '../config/constants.js';
import { EventBus, EVENTS } from './EventBus.js';

export class GridSystem {
  constructor(scene) {
    this.scene = scene;
    this.grid = [];
    this.initGrid();
  }

  initGrid() {
    for (let y = 0; y < GRID.HEIGHT; y++) {
      this.grid[y] = [];
      for (let x = 0; x < GRID.WIDTH; x++) {
        const tile = {
          x,
          y,
          state: 'regolith', // Default state (was grass)
          plant: null,
          sprite: this.scene.add.rectangle(
            x * GRID.TILE_SIZE + GRID.TILE_SIZE / 2,
            y * GRID.TILE_SIZE + GRID.TILE_SIZE / 2,
            GRID.TILE_SIZE - 2,
            GRID.TILE_SIZE - 2,
            COLORS.regolith
          )
        };
        this.grid[y][x] = tile;
      }
    }
  }

  getTileAt(worldX, worldY) {
    const x = Math.floor(worldX / GRID.TILE_SIZE);
    const y = Math.floor(worldY / GRID.TILE_SIZE);
    if (y >= 0 && y < GRID.HEIGHT && x >= 0 && x < GRID.WIDTH) {
      return this.grid[y][x];
    }
    return null;
  }

  processTile(tile) {
    if (tile && tile.state === 'regolith') {
      tile.state = 'processed';
      tile.sprite.setFillStyle(COLORS.processed);
      EventBus.emit(EVENTS.TILE_UPDATED, tile);
      return true;
    }
    return false;
  }

  plantSpore(tile) {
    if (tile && (tile.state === 'processed' || tile.state === 'energized') && !tile.plant) {
      tile.plant = {
        stage: 0,
        progress: 0,
        sprite: this.scene.add.circle(
          tile.x * GRID.TILE_SIZE + GRID.TILE_SIZE / 2,
          tile.y * GRID.TILE_SIZE + GRID.TILE_SIZE / 2,
          5,
          COLORS.synthetic_spore
        )
      };
      EventBus.emit(EVENTS.TILE_UPDATED, tile);
      return true;
    }
    return false;
  }

  energizeTile(tile) {
    if (tile && tile.state === 'processed') {
      tile.state = 'energized';
      tile.sprite.setFillStyle(COLORS.energized);
      EventBus.emit(EVENTS.TILE_UPDATED, tile);
      return true;
    }
    return false;
  }

  extractResource(tile) {
    if (tile && tile.plant && tile.plant.stage === 2) {
      tile.plant.sprite.destroy();
      tile.plant = null;
      tile.state = 'processed'; // Revert back to processed soil
      tile.sprite.setFillStyle(COLORS.processed);
      EventBus.emit(EVENTS.TILE_UPDATED, tile);
      return true;
    }
    return false;
  }

  update(delta) {
    for (let y = 0; y < GRID.HEIGHT; y++) {
      for (let x = 0; x < GRID.WIDTH; x++) {
        const tile = this.grid[y][x];
        // Growth only happens if energized (watered)
        if (tile.plant && tile.state === 'energized' && tile.plant.stage < 2) {
          tile.plant.progress += delta;
          if (tile.plant.progress > GAME.GROWTH_TIME) {
            tile.plant.stage++;
            tile.plant.progress = 0;

            if (tile.plant.stage === 1) {
              tile.plant.sprite.setFillStyle(COLORS.bio_crystal_sprout);
              tile.plant.sprite.setRadius(8);
            } else if (tile.plant.stage === 2) {
              tile.plant.sprite.setFillStyle(COLORS.energy_crystal);
              tile.plant.sprite.setRadius(12);
            }
            EventBus.emit(EVENTS.TILE_UPDATED, tile);
          }
        }
      }
    }
  }

  serialize() {
    const data = [];
    for (let y = 0; y < GRID.HEIGHT; y++) {
      for (let x = 0; x < GRID.WIDTH; x++) {
        const t = this.grid[y][x];
        data.push({
          x: t.x,
          y: t.y,
          state: t.state,
          plant: t.plant ? { stage: t.plant.stage, progress: t.plant.progress } : null
        });
      }
    }
    return data;
  }

  deserialize(data) {
    if (!data || data.length === 0) return;
    for (const tData of data) {
      const tile = this.grid[tData.y][tData.x];
      tile.state = tData.state;
      tile.sprite.setFillStyle(COLORS[tData.state]);

      // Cleanup existing plant sprite if it exists
      if (tile.plant && tile.plant.sprite) {
        tile.plant.sprite.destroy();
        tile.plant = null;
      }

      if (tData.plant) {
        let color = COLORS.synthetic_spore;
        let radius = 5;
        if (tData.plant.stage === 1) {
          color = COLORS.bio_crystal_sprout;
          radius = 8;
        } else if (tData.plant.stage === 2) {
          color = COLORS.energy_crystal;
          radius = 12;
        }
        tile.plant = {
          stage: tData.plant.stage,
          progress: tData.plant.progress,
          sprite: this.scene.add.circle(
            tile.x * GRID.TILE_SIZE + GRID.TILE_SIZE / 2,
            tile.y * GRID.TILE_SIZE + GRID.TILE_SIZE / 2,
            radius,
            color
          )
        };
      }
    }
  }
}
