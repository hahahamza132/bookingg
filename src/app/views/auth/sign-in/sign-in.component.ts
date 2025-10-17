import { credits, currentYear } from '@/app/store'
import { login } from '@/app/store/authentication/authentication.actions'
import { CommonModule } from '@angular/common'
import { Component, inject } from '@angular/core'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  Validators,
  type UntypedFormGroup,
} from '@angular/forms'
import { Router, RouterModule } from '@angular/router'
import { Store } from '@ngrx/store'
import { FirebaseAuthService } from '@core/services/firebase-auth.service'
import { UserService } from '@core/services/user.service'

@Component({
  selector: 'auth-sign-in',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule, RouterModule],
  templateUrl: './sign-in.component.html',
  styles: `
    :host(auth-sign-in) {
      display: contents;
    }
  `,
})
export class SignInComponent {
  creditsBy = credits
  currentYear = currentYear
  signinForm!: UntypedFormGroup
  submitted: boolean = false
  passwordType: boolean = true
  isLoading: boolean = false

  // Inject services
  public fb = inject(UntypedFormBuilder)
  store = inject(Store)
  private firebaseAuthService = inject(FirebaseAuthService)
  private userService = inject(UserService)
  private router = inject(Router)

  constructor() {
    this.signinForm = this.fb.group({
      email: ['user@gmail.com', [Validators.required, Validators.email]],
      password: ['123456', [Validators.required]],
    })
  }

  get form() {
    return this.signinForm.controls
  }

  /**
   * Handle user login with Firebase Authentication
   */
  onLogin() {
    this.submitted = true

    // Validate form
    if (this.signinForm.invalid) {
      console.log('⚠️ Form is invalid. Please check all fields.');
      return;
    }

    this.isLoading = true;
    const email = this.form['email'].value;
    const password = this.form['password'].value;

    // Sign in with Firebase Authentication
    this.firebaseAuthService.signInWithEmail(email, password).subscribe({
      next: (userCredential) => {
        console.log('✅ User signed in successfully:', userCredential.user.email);
        
        // Retrieve user data from Firestore
        const uid = userCredential.user.uid;
        this.userService.getUserById(uid).subscribe({
          next: (userData) => {
            if (userData) {
              console.log('✅ User data retrieved:', userData);
            } else {
              console.log('⚠️ No user data found in Firestore');
            }
            
            this.isLoading = false;
            
            // Navigate to home page or dashboard
            alert(`Welcome back, ${userCredential.user.email}!`);
            this.router.navigate(['/']);
          },
          error: (firestoreError) => {
            console.error('❌ Error retrieving user data:', firestoreError);
            this.isLoading = false;
            
            // Still allow login even if Firestore data retrieval fails
            this.router.navigate(['/']);
          }
        });
      },
      error: (error) => {
        console.error('❌ Sign in error:', error);
        this.isLoading = false;
        
        // Handle specific Firebase Auth errors
        let errorMessage = 'Sign in failed. Please try again.';
        if (error.code === 'auth/user-not-found') {
          errorMessage = 'No account found with this email. Please sign up first.';
        } else if (error.code === 'auth/wrong-password') {
          errorMessage = 'Incorrect password. Please try again.';
        } else if (error.code === 'auth/invalid-email') {
          errorMessage = 'Invalid email address.';
        } else if (error.code === 'auth/too-many-requests') {
          errorMessage = 'Too many failed login attempts. Please try again later.';
        } else if (error.code === 'auth/invalid-credential') {
          errorMessage = 'Invalid email or password. Please check your credentials.';
        }
        
        alert(errorMessage);
      }
    });

    // Note: The original NgRx store dispatch is commented out to use Firebase instead
    // If you want to integrate with NgRx, you can dispatch actions after Firebase authentication
    // this.store.dispatch(login({ email: email, password: password }))
  }

  changeType() {
    this.passwordType = !this.passwordType
  }

  /**
   * Handle user logout
   */
  onLogout() {
    this.firebaseAuthService.signOut().subscribe({
      next: () => {
        console.log('✅ User signed out successfully');
        alert('You have been signed out.');
        this.router.navigate(['/auth/sign-in']);
      },
      error: (error) => {
        console.error('❌ Sign out error:', error);
        alert('Error signing out. Please try again.');
      }
    });
  }
}
