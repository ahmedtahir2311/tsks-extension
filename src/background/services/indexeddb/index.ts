/**
 * Centralized IndexedDB Service for Video Recording
 *
 * This service provides a unified interface for IndexedDB operations across
 * different browser contexts (offscreen, background, content scripts).
 *
 * Features:
 * - Proper connection lifecycle management
 * - Automatic connection cleanup to prevent memory leaks
 * - Support for both persistent and transient connections
 * - Consistent error handling
 * - Thread-safe operations
 */

// IndexedDB configuration
const DB_NAME = 'VideoRecordingDB';
const DB_VERSION = 1;
const STORE_NAME = 'videoChunks';

interface VideoChunk {
  id: number;
  data: Blob;
  timestamp: number;
}

class IndexedDBService {
  private persistentDB: IDBDatabase | null = null;
  private initPromise: Promise<IDBDatabase> | null = null;

  /**
   * Open a fresh database connection
   * Service workers may terminate, so we always create fresh connections
   */
  private async openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
    });
  }

  /**
   * Execute a transaction with automatic connection management
   * Opens connection, executes transaction, and closes connection when done
   */
  private async executeTransaction<T>(
    mode: IDBTransactionMode,
    callback: (store: IDBObjectStore) => IDBRequest
  ): Promise<T> {
    const db = await this.openDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], mode);
      const store = transaction.objectStore(STORE_NAME);
      const request = callback(store);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);

      // Always close connection when transaction completes
      transaction.oncomplete = () => db.close();
      transaction.onerror = () => {
        db.close();
        reject(transaction.error);
      };
      transaction.onabort = () => {
        db.close();
        reject(new Error('Transaction aborted'));
      };
    });
  }

  /**
   * Initialize persistent connection (for offscreen recording context)
   * This maintains a connection for high-frequency write operations
   */
  async initializePersistent(): Promise<void> {
    if (!this.initPromise) {
      this.initPromise = this.openDB()
        .then((db) => {
          this.persistentDB = db;
          console.log('[IndexedDB] Persistent connection initialized');
          return db;
        })
        .catch((error) => {
          console.error('[IndexedDB] Failed to initialize persistent connection:', error);
          this.initPromise = null;
          throw error;
        });
    }
    await this.initPromise;
  }

  /**
   * Close persistent connection (cleanup)
   */
  closePersistent(): void {
    if (this.persistentDB) {
      this.persistentDB.close();
      this.persistentDB = null;
      this.initPromise = null;
      console.log('[IndexedDB] Persistent connection closed');
    }
  }

  /**
   * Get next available chunk ID
   */
  async getNextChunkId(): Promise<number> {
    if (this.persistentDB) {
      // Use persistent connection if available
      return new Promise((resolve, reject) => {
        const transaction = this.persistentDB!.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAllKeys();

        request.onsuccess = () => {
          const keys = request.result;
          const nextId = keys.length > 0 ? Math.max(...(keys as number[])) + 1 : 0;
          resolve(nextId);
        };
        request.onerror = () => reject(request.error);
      });
    }

    // Use transient connection
    const keys = await this.executeTransaction<IDBValidKey[]>('readonly', (store) => {
      return store.getAllKeys();
    });

    return keys.length > 0 ? Math.max(...(keys as number[])) + 1 : 0;
  }

  /**
   * Store a video chunk
   * @param chunk - The video blob chunk to store
   */
  async storeChunk(chunk: Blob): Promise<void> {
    const nextId = await this.getNextChunkId();

    if (this.persistentDB) {
      // Use persistent connection for better performance during recording
      return new Promise((resolve, reject) => {
        const transaction = this.persistentDB!.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.add({
          id: nextId,
          data: chunk,
          timestamp: Date.now(),
        });

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    }

    // Use transient connection
    await this.executeTransaction<void>('readwrite', (store) => {
      return store.add({
        id: nextId,
        data: chunk,
        timestamp: Date.now(),
      });
    });
  }

  /**
   * Get all video chunks
   * @returns Array of video blob chunks in order
   */
  async getAllChunks(): Promise<Blob[]> {
    const items = await this.executeTransaction<VideoChunk[]>('readonly', (store) => {
      return store.getAll();
    });

    return items
      .sort((a, b) => a.id - b.id)
      .map((item) => item.data);
  }

  /**
   * Clear all video chunks
   */
  async clearChunks(): Promise<void> {
    if (this.persistentDB) {
      // Use persistent connection if available
      return new Promise((resolve, reject) => {
        const transaction = this.persistentDB!.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.clear();

        request.onsuccess = () => {
          console.log('[IndexedDB] Video chunks cleared');
          resolve();
        };
        request.onerror = () => reject(request.error);
      });
    }

    // Use transient connection
    await this.executeTransaction<undefined>('readwrite', (store) => {
      return store.clear();
    });
    console.log('[IndexedDB] Video chunks cleared');
  }

  /**
   * Get video as data URI for upload
   * @returns Base64 encoded video data URI
   */
  async getVideoAsDataUri(): Promise<string> {
    const chunks = await this.getAllChunks();

    if (!chunks || chunks.length === 0) {
      throw new Error('No video chunks found in IndexedDB');
    }

    const blob = new Blob(chunks, { type: 'video/webm' });

    if (blob.size === 0) {
      throw new Error('Video blob is empty');
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (!reader.result) {
          reject(new Error('Failed to convert blob to data URI'));
          return;
        }
        resolve(reader.result as string);
      };
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(blob);
    });
  }

  /**
   * Simple initialization check (for backward compatibility)
   */
  async initialize(): Promise<void> {
    const db = await this.openDB();
    db.close();
  }
}

// Export singleton instance
export const indexedDBService = new IndexedDBService();

// Export constants for backward compatibility
export { DB_NAME, DB_VERSION, STORE_NAME };
