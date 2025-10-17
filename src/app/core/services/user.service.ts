import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
  DocumentReference,
  DocumentSnapshot
} from '@angular/fire/firestore';
import { Observable, from, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { User } from '@core/models/user.model';

/**
 * User Service
 * Handles Firestore operations for user data
 * This service manages storing and retrieving user information beyond what Firebase Auth provides
 */
@Injectable({
  providedIn: 'root'
})
export class UserService {
  private firestore: Firestore = inject(Firestore);
  private usersCollection = 'users'; // Firestore collection name

  /**
   * Create a new user document in Firestore after successful sign-up
   * @param uid - Firebase Auth user ID
   * @param email - User's email address
   * @param displayName - Optional display name
   * @param additionalData - Any additional user data
   * @returns Observable<void>
   */
  createUser(
    uid: string,
    email: string,
    displayName?: string,
    additionalData?: Partial<User>
  ): Observable<void> {
    const userRef: DocumentReference = doc(this.firestore, this.usersCollection, uid);
    
    const userData: User = {
      uid,
      email,
      displayName: displayName || '',
      role: 'user', // Default role
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      emailVerified: false,
      ...additionalData
    };

    return from(setDoc(userRef, userData)).pipe(
      map(() => {
        console.log('✅ User document created in Firestore:', uid);
      }),
      catchError((error) => {
        console.error('❌ Error creating user document:', error);
        throw error;
      })
    );
  }

  /**
   * Get user data from Firestore by user ID
   * @param uid - Firebase Auth user ID
   * @returns Observable<User | null>
   */
  getUserById(uid: string): Observable<User | null> {
    const userRef: DocumentReference = doc(this.firestore, this.usersCollection, uid);
    
    return from(getDoc(userRef)).pipe(
      map((docSnap: DocumentSnapshot) => {
        if (docSnap.exists()) {
          console.log('✅ User data retrieved from Firestore');
          return docSnap.data() as User;
        } else {
          console.log('⚠️ No user document found');
          return null;
        }
      }),
      catchError((error) => {
        console.error('❌ Error retrieving user data:', error);
        return of(null);
      })
    );
  }

  /**
   * Update user data in Firestore
   * @param uid - Firebase Auth user ID
   * @param data - Partial user data to update
   * @returns Observable<void>
   */
  updateUser(uid: string, data: Partial<User>): Observable<void> {
    const userRef: DocumentReference = doc(this.firestore, this.usersCollection, uid);
    
    const updateData = {
      ...data,
      updatedAt: serverTimestamp()
    };

    return from(updateDoc(userRef, updateData)).pipe(
      map(() => {
        console.log('✅ User data updated in Firestore:', uid);
      }),
      catchError((error) => {
        console.error('❌ Error updating user data:', error);
        throw error;
      })
    );
  }

  /**
   * Save or update user role
   * @param uid - Firebase Auth user ID
   * @param role - User role (user or admin)
   * @returns Observable<void>
   */
  updateUserRole(uid: string, role: 'user' | 'admin'): Observable<void> {
    return this.updateUser(uid, { role });
  }
}
