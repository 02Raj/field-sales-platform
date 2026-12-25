import * as SecureStore from "expo-secure-store";

const CHUNK = 1800;

async function readChunked(key: string): Promise<string | null> {
  const first = await SecureStore.getItemAsync(key);
  if (first == null) return null;
  if (!first.startsWith("chunks:")) return first;
  const count = Number(first.slice(7));
  let value = "";
  for (let i = 0; i < count; i += 1) {
    const part = await SecureStore.getItemAsync(`${key}_${i}`);
    if (part == null) return null;
    value += part;
  }
  return value;
}

async function writeChunked(key: string, value: string): Promise<void> {
  await clearChunks(key);
  if (value.length <= CHUNK) {
    await SecureStore.setItemAsync(key, value);
    return;
  }
  const count = Math.ceil(value.length / CHUNK);
  await SecureStore.setItemAsync(key, `chunks:${count}`);
  for (let i = 0; i < count; i += 1) {
    await SecureStore.setItemAsync(`${key}_${i}`, value.slice(i * CHUNK, (i + 1) * CHUNK));
  }
}

async function clearChunks(key: string): Promise<void> {
  const first = await SecureStore.getItemAsync(key);
  if (first?.startsWith("chunks:")) {
    const count = Number(first.slice(7));
    for (let i = 0; i < count; i += 1) {
      await SecureStore.deleteItemAsync(`${key}_${i}`);
    }
  }
  await SecureStore.deleteItemAsync(key);
}

export const secureStorage = {
  getItem: (key: string) => readChunked(key),
  setItem: (key: string, value: string) => writeChunked(key, value),
  removeItem: (key: string) => clearChunks(key),
};
