class HistoryStore {
  constructor() {
    this.history = [];
    this.maxSize = 50;
  }

  add(city, weather, recommendations) {
    const record = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      city,
      weather,
      recommendations
    };
    
    this.history.unshift(record);
    
    if (this.history.length > this.maxSize) {
      this.history = this.history.slice(0, this.maxSize);
    }
    
    return record;
  }

  getAll() {
    return this.history;
  }

  getById(id) {
    return this.history.find(h => h.id === id);
  }

  getByCity(city) {
    return this.history.filter(h => 
      h.city.toLowerCase() === city.toLowerCase()
    );
  }

  clear() {
    this.history = [];
    return { message: '历史记录已清空' };
  }
}

export const historyStore = new HistoryStore();
