import { Injectable, inject } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  authState,
  UserCredential,
  User as FirebaseUser
} from '@angular/fire/auth';
import { Observable, from } from 'rxjs';

/**
 * Firebase Authentication Service
 * Handles all authentication-related operations using Firebase Auth
 */
@Injectable({
  providedIn: 'root'
})
export class FirebaseAuthService {
  private auth: Auth = inject(Auth);

  /**
   * Sign up a new user with email and password
   * @param email - User's email address
   * @param password - User's password
   * @param displayName - Optional display name for the user
   * @returns Observable<UserCredential> - Firebase user credential
   */
  signUpWithEmail(
    email: string,
    password: string,
    displayName?: string
  ): Observable<UserCredential> {
    return new Observable((observer) => {
      createUserWithEmailAndPassword(this.auth, email, password)
        .then((userCredential) => {
          // If displayName is provided, update the user profile
          if (displayName && userCredential.user) {
            updateProfile(userCredential.user, { displayName })
              .then(() => {
                console.log('✅ User profile updated with display name');
                observer.next(userCredential);
                observer.complete();
              })
              .catch((error) => {
                console.error('❌ Error updating profile:', error);
                observer.error(error);
              });
          } else {
            observer.next(userCredential);
            observer.complete();
          }
        })
        .catch((error) => {
          console.error('❌ Sign up error:', error);
          observer.error(error);
        });
    });
  }

  /**
   * Sign in an existing user with email and password
   * @param email - User's email address
   * @param password - User's password
   * @returns Observable<UserCredential> - Firebase user credential
   */
  signInWithEmail(email: string, password: string): Observable<UserCredential> {
    return from(signInWithEmailAndPassword(this.auth, email, password));
  }

  /**
   * Sign out the current user
   * @returns Observable<void>
   */
  signOut(): Observable<void> {
    return from(signOut(this.auth));
  }

  /**
   * Get the current authenticated user as an Observable
   * This will emit whenever the authentication state changes
   * @returns Observable<FirebaseUser | null>
   */
  getCurrentUser(): Observable<FirebaseUser | null> {
    return authState(this.auth);
  }

  /**
   * Get the current user synchronously (snapshot)
   * @returns FirebaseUser | null
   */
  get currentUser(): FirebaseUser | null {
    return this.auth.currentUser;
  }
}
