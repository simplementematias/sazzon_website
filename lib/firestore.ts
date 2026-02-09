import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc,
  setDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  QueryConstraint
} from 'firebase/firestore';
import { db } from './firebase';

// Types
export interface EmailSubmission {
  id?: string;
  email: string;
  createdAt: Timestamp;
  notified: boolean;
}

export interface Product {
  id?: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  sizes: string[];
  deliveryPrice: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface StoreConfig {
  id: string;
  isBlocked: boolean;
  sharedPassword: string; // Hashed
  openDate: Timestamp | null;
  updatedAt: Timestamp;
}

// Email submissions
export async function addEmailSubmission(email: string): Promise<string> {
  const emailData = {
    email,
    createdAt: Timestamp.now(),
    notified: false,
  };
  const docRef = await addDoc(collection(db, 'emails'), emailData);
  return docRef.id;
}

export async function getEmailSubmissions(): Promise<EmailSubmission[]> {
  const q = query(collection(db, 'emails'), orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as EmailSubmission[];
}

export async function markEmailAsNotified(emailId: string): Promise<void> {
  const emailRef = doc(db, 'emails', emailId);
  await updateDoc(emailRef, { notified: true });
}

// Products
export async function getProducts(): Promise<Product[]> {
  const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
}

export async function getProduct(productId: string): Promise<Product | null> {
  const productRef = doc(db, 'products', productId);
  const productSnap = await getDoc(productRef);
  
  if (productSnap.exists()) {
    return {
      id: productSnap.id,
      ...productSnap.data(),
    } as Product;
  }
  return null;
}

export async function addProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const productData = {
    ...product,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };
  const docRef = await addDoc(collection(db, 'products'), productData);
  return docRef.id;
}

export async function updateProduct(productId: string, updates: Partial<Omit<Product, 'id' | 'createdAt'>>): Promise<void> {
  const productRef = doc(db, 'products', productId);
  await updateDoc(productRef, {
    ...updates,
    updatedAt: Timestamp.now(),
  });
}

export async function deleteProduct(productId: string): Promise<void> {
  const productRef = doc(db, 'products', productId);
  await deleteDoc(productRef);
}

// Store configuration
export async function getStoreConfig(): Promise<StoreConfig | null> {
  const configRef = doc(db, 'storeConfig', 'config');
  const configSnap = await getDoc(configRef);
  
  if (configSnap.exists()) {
    return {
      id: configSnap.id,
      ...configSnap.data(),
    } as StoreConfig;
  }
  return null;
}

export async function updateStoreConfig(updates: Partial<Omit<StoreConfig, 'id'>>): Promise<void> {
  const configRef = doc(db, 'storeConfig', 'config');
  const configSnap = await getDoc(configRef);
  
  if (configSnap.exists()) {
    await updateDoc(configRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } else {
    // Create initial config if it doesn't exist
    await setDoc(configRef, {
      id: 'config',
      isBlocked: true,
      sharedPassword: '',
      openDate: null,
      updatedAt: Timestamp.now(),
      ...updates,
    });
  }
}
