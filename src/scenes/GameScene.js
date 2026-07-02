import Phaser from 'phaser';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
    this.tileSize = 40;
    this.gridWidth = 20;
    this.gridHeight = 15;
    this.grid = [];
  }

  preload() {
  }

  create() {
    // Colors
    this.colors = {
      grass: 0x3a9d23,
      tilled: 0x7b5e3d,
      watered: 0x4e3b26,
      plant_seed: 0xffff00,
      plant_growing: 0xadff2f,
      plant_ready: 0xff4500
    };

    // Initialize Grid
    for (let y = 0; y < this.gridHeight; y++) {
      this.grid[y] = [];
      for (let x = 0; x < this.gridWidth; x++) {
        const tile = {
          x,
          y,
          state: 'grass',
          plant: null,
          sprite: this.add.rectangle(
            x * this.tileSize + this.tileSize / 2,
            y * this.tileSize + this.tileSize / 2,
            this.tileSize - 2,
            this.tileSize - 2,
            this.colors.grass
          )
        };
        this.grid[y][x] = tile;
      }
    }

    // Player setup
    this.player = this.add.rectangle(400, 300, 24, 24, 0x00ff00);
    this.physics.add.existing(this.player);
    this.player.body.setCollideWorldBounds(true);

    // Controls
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      p: Phaser.Input.Keyboard.KeyCodes.P,
      e: Phaser.Input.Keyboard.KeyCodes.E,
      h: Phaser.Input.Keyboard.KeyCodes.H
    });

    // UI
    this.uiContainer = this.add.container(10, 10);
    const bg = this.add.rectangle(0, 0, 300, 120, 0x000000, 0.7).setOrigin(0);
    this.instructions = this.add.text(10, 10, 'WASD: Move\nSpace: Till\nP: Plant\nE: Water\nH: Harvest', {
      fontSize: '16px',
      fill: '#fff'
    });
    this.statusText = this.add.text(10, 95, 'Tile: Grass', {
      fontSize: '14px',
      fill: '#0f0'
    });
    this.uiContainer.add([bg, this.instructions, this.statusText]);
    this.uiContainer.setScrollFactor(0); // Keep UI on screen
  }

  getCurrentTile() {
    const x = Math.floor(this.player.x / this.tileSize);
    const y = Math.floor(this.player.y / this.tileSize);
    if (y >= 0 && y < this.gridHeight && x >= 0 && x < this.gridWidth) {
      return this.grid[y][x];
    }
    return null;
  }

  update(time, delta) {
    const speed = 160;
    this.player.body.setVelocity(0);

    if (this.cursors.left.isDown || this.wasd.left.isDown) {
      this.player.body.setVelocityX(-speed);
    } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
      this.player.body.setVelocityX(speed);
    }

    if (this.cursors.up.isDown || this.wasd.up.isDown) {
      this.player.body.setVelocityY(-speed);
    } else if (this.cursors.down.isDown || this.wasd.down.isDown) {
      this.player.body.setVelocityY(speed);
    }

    // Interactions
    const currentTile = this.getCurrentTile();
    if (currentTile) {
      // Update status text
      let status = `Tile: ${currentTile.state}`;
      if (currentTile.plant) {
        const stages = ['Seed', 'Growing', 'Ready'];
        status += ` | Plant: ${stages[currentTile.plant.stage]}`;
      }
      this.statusText.setText(status);

      // Till
      if (Phaser.Input.Keyboard.JustDown(this.wasd.space)) {
        if (currentTile.state === 'grass') {
          currentTile.state = 'tilled';
          currentTile.sprite.setFillStyle(this.colors.tilled);
        }
      }
      // Plant
      if (Phaser.Input.Keyboard.JustDown(this.wasd.p)) {
        if ((currentTile.state === 'tilled' || currentTile.state === 'watered') && !currentTile.plant) {
          currentTile.plant = {
            stage: 0,
            progress: 0,
            sprite: this.add.circle(
              currentTile.x * this.tileSize + this.tileSize / 2,
              currentTile.y * this.tileSize + this.tileSize / 2,
              5,
              this.colors.plant_seed
            )
          };
        }
      }
      // Water
      if (Phaser.Input.Keyboard.JustDown(this.wasd.e)) {
        if (currentTile.state === 'tilled') {
          currentTile.state = 'watered';
          currentTile.sprite.setFillStyle(this.colors.watered);
        }
      }
      // Harvest
      if (Phaser.Input.Keyboard.JustDown(this.wasd.h)) {
        if (currentTile.plant && currentTile.plant.stage === 2) {
          currentTile.plant.sprite.destroy();
          currentTile.plant = null;
          // Optionally revert tile to tilled
          currentTile.state = 'tilled';
          currentTile.sprite.setFillStyle(this.colors.tilled);
        }
      }
    } else {
      this.statusText.setText('Tile: Outside');
    }

    // Growth Cycle
    for (let y = 0; y < this.gridHeight; y++) {
      for (let x = 0; x < this.gridWidth; x++) {
        const tile = this.grid[y][x];
        if (tile.plant && tile.state === 'watered' && tile.plant.stage < 2) {
          tile.plant.progress += delta;
          if (tile.plant.progress > 5000) {
            tile.plant.stage++;
            tile.plant.progress = 0;

            if (tile.plant.stage === 1) {
              tile.plant.sprite.setFillStyle(this.colors.plant_growing);
              tile.plant.sprite.setRadius(8);
            } else if (tile.plant.stage === 2) {
              tile.plant.sprite.setFillStyle(this.colors.plant_ready);
              tile.plant.sprite.setRadius(12);
            }
          }
        }
      }
    }
  }
}
