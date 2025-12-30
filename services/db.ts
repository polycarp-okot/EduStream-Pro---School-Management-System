
import { 
  MOCK_STUDENTS, MOCK_TEACHERS, MOCK_VEHICLES, 
  MOCK_ROUTES, MOCK_TICKETS, MOCK_INVENTORY, MOCK_DORMS, MOCK_VISITS,
  MOCK_TRANSACTIONS, MOCK_FEES, MOCK_STREAMS
} from '../constants';

const DB_NAME = 'SchoolManagementSystem';
const DB_VERSION = 6; // Incremented for Leave & Absence module

export class EduDatabase {
  private db: IDBDatabase | null = null;

  async init(): Promise<IDBDatabase> {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        const stores = [
          'students', 'teachers', 'vehicles', 'routes', 'tickets', 
          'inventory', 'dormitories', 'visits', 'transactions', 
          'fee_categories', 'transport_attendance', 'staff', 
          'books', 'borrow_records', 'reservations', 'digital_resources', 'library_settings',
          'timetable', 'streams', 'leave_requests', 'gate_passes', 'staff_balances'
        ];

        stores.forEach(storeName => {
          if (!db.objectStoreNames.contains(storeName)) {
            db.createObjectStore(storeName, { keyPath: 'id' });
          }
        });
        
        if (db.objectStoreNames.contains('transport_attendance')) {
          db.deleteObjectStore('transport_attendance');
        }
        db.createObjectStore('transport_attendance', { keyPath: 'id', autoIncrement: true });
      };

      request.onsuccess = async (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        await this.seedIfEmpty();
        resolve(this.db);
      };

      request.onerror = () => reject(request.error);
    });
  }

  private async asyncTransaction(storeName: string, mode: IDBTransactionMode, callback: (store: IDBObjectStore) => IDBRequest): Promise<any> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      try {
        const transaction = db.transaction(storeName, mode);
        const store = transaction.objectStore(storeName);
        const request = callback(store);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      } catch (e) {
        reject(e);
      }
    });
  }

  private async seedIfEmpty() {
    const students = await this.getAll('students');
    if (students.length === 0) {
      console.log('Seeding SchoolManagementSystem database...');
      
      await Promise.all([
        ...MOCK_STUDENTS.map(s => this.put('students', s)),
        ...MOCK_TEACHERS.map(t => this.put('teachers', t)),
        ...MOCK_VEHICLES.map(v => this.put('vehicles', v)),
        ...MOCK_ROUTES.map(r => this.put('routes', r)),
        ...MOCK_TICKETS.map(t => this.put('tickets', t)),
        ...MOCK_INVENTORY.map(i => this.put('inventory', i)),
        ...MOCK_DORMS.map(d => this.put('dormitories', d)),
        ...MOCK_VISITS.map(v => this.put('visits', v)),
        ...MOCK_TRANSACTIONS.map(tx => this.put('transactions', tx)),
        ...MOCK_FEES.map(fee => this.put('fee_categories', fee)),
        ...MOCK_STREAMS.map(str => this.put('streams', str)),
      ]);

      // Seed default leave balances for teachers
      await Promise.all(MOCK_TEACHERS.map(t => this.put('staff_balances', {
        id: t.id,
        casual: 12,
        sick: 10,
        earned: 5,
        totalEntitlement: 27
      })));
    }
  }

  async getAll<T>(storeName: string): Promise<T[]> {
    return this.asyncTransaction(storeName, 'readonly', (store) => store.getAll());
  }

  async put<T>(storeName: string, data: T): Promise<void> {
    return this.asyncTransaction(storeName, 'readwrite', (store) => store.put(data));
  }

  async delete(storeName: string, id: string): Promise<void> {
    return this.asyncTransaction(storeName, 'readwrite', (store) => store.delete(id));
  }

  async getById<T>(storeName: string, id: string): Promise<T | undefined> {
    return this.asyncTransaction(storeName, 'readonly', (store) => store.get(id));
  }
}

export const db = new EduDatabase();
