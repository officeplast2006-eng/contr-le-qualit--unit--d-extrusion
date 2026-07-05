import { useEffect, useState } from "react";
import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  deleteDoc,
  query
} from "firebase/firestore";
import { ProductType, ControlRecord } from "./types";
import { DEFAULT_PRODUCTS, DEFAULT_RECORDS } from "./data";

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const firebaseConfig = {
  projectId: "gen-lang-client-0535114199",
  appId: "1:345241558000:web:64258e79dee359bb1fdb35",
  apiKey: "AIzaSyASrsJkAYm_kxERiVCdS6znTV7acJnAoeE",
  authDomain: "gen-lang-client-0535114199.firebaseapp.com",
  storageBucket: "gen-lang-client-0535114199.firebasestorage.app",
  messagingSenderId: "345241558000"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, "ai-studio-contrlequalituni-3ae16ac1-a2f2-460c-bebd-a4607d9fa329");

// collections
const productsCol = collection(db, "products");
const recordsCol = collection(db, "records");

// Helper to recursively remove undefined values from an object for Firestore safety
export const removeUndefined = (obj: any): any => {
  if (obj === null || typeof obj !== "object") {
    return obj;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(removeUndefined);
  }

  const cleanObj: any = {};
  for (const key of Object.keys(obj)) {
    if (obj[key] !== undefined) {
      cleanObj[key] = removeUndefined(obj[key]);
    }
  }
  return cleanObj;
};

// Helper to transform ControlRecord for Firestore (removing nested arrays)
export const toFirestoreRecord = (record: ControlRecord) => {
  const { thicknessMatrix, ...rest } = record;
  const serialized = {
    ...rest,
    ...(thicknessMatrix ? { thicknessMatrixSerialized: JSON.stringify(thicknessMatrix) } : {})
  };
  return removeUndefined(serialized);
};

// Helper to reconstruct ControlRecord from Firestore data
export const fromFirestoreRecord = (data: any): ControlRecord => {
  const { thicknessMatrixSerialized, ...rest } = data;
  let thicknessMatrix: number[][] | undefined = undefined;
  if (thicknessMatrixSerialized) {
    try {
      thicknessMatrix = JSON.parse(thicknessMatrixSerialized);
    } catch (e) {
      console.error("Failed to parse thicknessMatrixSerialized", e);
    }
  } else if (data.thicknessMatrix && Array.isArray(data.thicknessMatrix)) {
    if (Array.isArray(data.thicknessMatrix[0])) {
      thicknessMatrix = data.thicknessMatrix;
    }
  }
  return {
    ...rest,
    ...(thicknessMatrix ? { thicknessMatrix } : {})
  } as ControlRecord;
};

export const saveProductToFirebase = async (product: ProductType) => {
  try {
    await setDoc(doc(productsCol, product.id), removeUndefined(product));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "products");
  }
};

export const deleteProductFromFirebase = async (id: string) => {
  try {
    await deleteDoc(doc(productsCol, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
  }
};

export const saveRecordToFirebase = async (record: ControlRecord) => {
  try {
    await setDoc(doc(recordsCol, record.id), toFirestoreRecord(record));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "records");
  }
};

export const deleteRecordFromFirebase = async (id: string) => {
  try {
    await deleteDoc(doc(recordsCol, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `records/${id}`);
  }
};

export function useFirestoreSync() {
  const [products, setProducts] = useState<ProductType[]>([]);
  const [records, setRecords] = useState<ControlRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubProducts = () => {};
    let unsubRecords = () => {};

    // 1. Subscribe to products
    const qProducts = query(productsCol);
    unsubProducts = onSnapshot(qProducts, (snapshot) => {
      const prodList: ProductType[] = [];
      snapshot.forEach((doc) => {
        prodList.push(doc.data() as ProductType);
      });
      
      // If Firestore is empty, seed it with defaults
      if (snapshot.empty) {
        DEFAULT_PRODUCTS.forEach((p) => {
          setDoc(doc(productsCol, p.id), removeUndefined(p)).catch((e) => {
            handleFirestoreError(e, OperationType.WRITE, `products/${p.id}`);
          });
        });
      } else {
        setProducts(prodList);
        // Auto-seed any new default products that don't exist yet
        const existingIds = new Set(prodList.map(p => p.id));
        DEFAULT_PRODUCTS.forEach((p) => {
          if (!existingIds.has(p.id)) {
            setDoc(doc(productsCol, p.id), removeUndefined(p)).catch((e) => {
              console.error("Auto-seeding product failed", e);
            });
          }
        });
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, "products");
    });

    // 2. Subscribe to records
    const qRecords = query(recordsCol);
    unsubRecords = onSnapshot(qRecords, (snapshot) => {
      const recList: ControlRecord[] = [];
      snapshot.forEach((doc) => {
        recList.push(fromFirestoreRecord(doc.data()));
      });

      // Sort by date descending in memory
      recList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      if (snapshot.empty) {
        DEFAULT_RECORDS.forEach((r) => {
          setDoc(doc(recordsCol, r.id), toFirestoreRecord(r)).catch((e) => {
            handleFirestoreError(e, OperationType.WRITE, `records/${r.id}`);
          });
        });
      } else {
        setRecords(recList);
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, "records");
    });

    return () => {
      unsubProducts();
      unsubRecords();
    };
  }, []);

  return { products, records, loading };
}
