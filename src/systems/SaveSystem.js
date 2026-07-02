export class SaveSystem {
  static SAVE_KEY = 'scifi-colony-save';

  static save(playerData, gridData) {
    try {
      const data = {
        player: playerData,
        grid: gridData,
        timestamp: Date.now()
      };
      localStorage.setItem(this.SAVE_KEY, JSON.stringify(data));
      console.log('Game saved successfully.');
      return true;
    } catch (e) {
      console.error('Failed to save game:', e);
      return false;
    }
  }

  static load() {
    try {
      const dataStr = localStorage.getItem(this.SAVE_KEY);
      if (dataStr) {
        const data = JSON.parse(dataStr);
        console.log('Game loaded successfully.');
        return data;
      }
    } catch (e) {
      console.error('Failed to load game:', e);
    }
    return null;
  }

  static clear() {
    localStorage.removeItem(this.SAVE_KEY);
  }
}
