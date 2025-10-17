/**
 * User model for Firebase Authentication and Firestore
 * This model represents the user data stored in Firestore
 */
export interface User {
  uid: string;                    // Firebase Auth UID
  email: string;                  // User's email address
  displayName?: string;           // User's display name
  photoURL?: string;              // User's profile photo URL
  role?: 'user' | 'admin';        // User's role in the system
  createdAt?: Date | any;         // Account creation timestamp
  updatedAt?: Date | any;         // Last update timestamp
  emailVerified?: boolean;        // Email verification status
  phoneNumber?: string;           // User's phone number (optional)
}
