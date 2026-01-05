// shims/async-storage.ts
// Minimal browser shim for @react-native-async-storage/async-storage
const AsyncStorage = {
  async getItem(key: string) {
    try {
      return Promise.resolve(localStorage.getItem(key));
    } catch {
      return Promise.resolve(null);
    }
  },
  async setItem(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
      return Promise.resolve(null);
    } catch {
      return Promise.resolve(null);
    }
  },
  async removeItem(key: string) {
    try {
      localStorage.removeItem(key);
      return Promise.resolve(null);
    } catch {
      return Promise.resolve(null);
    }
  },
  async clear() {
    try {
      localStorage.clear();
      return Promise.resolve(null);
    } catch {
      return Promise.resolve(null);
    }
  },
  async getAllKeys() {
    try {
      return Promise.resolve(Object.keys(localStorage));
    } catch {
      return Promise.resolve([]);
    }
  },
};

export default AsyncStorage;
module.exports = AsyncStorage; // CommonJS compatibility
