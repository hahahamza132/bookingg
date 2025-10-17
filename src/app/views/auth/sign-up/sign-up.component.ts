import { credits, currentYear } from '@/app/store'
import { CommonModule } from '@angular/common'
import { Component, inject } from '@angular/core'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  Validators,
  type AbstractControl,
  type UntypedFormGroup,
} from '@angular/forms'
import { Router, RouterModule } from '@angular/router'
import { FirebaseAuthService } from '@core/services/firebase-auth.service'
import { UserService } from '@core/services/user.service'

@Component({
  selector: 'auth-sign-up',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './sign-up.component.html',
  styles: `
    :host(auth-sign-up) {
      display: contents;
    }
  `,
})
export class SignUpComponent {
  creditsBy = credits
  currentYear = currentYear
  fieldTextType!: boolean
  fieldTextType1!: boolean
  signupForm!: UntypedFormGroup
  submitted: boolean = false
  isLoading: boolean = false

  // Inject services
  public fb = inject(UntypedFormBuilder)
  private firebaseAuthService = inject(FirebaseAuthService)
  private userService = inject(UserService)
  private router = inject(Router)

  constructor() {
    this.signupForm = this.fb.group(
      {
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmpwd: ['', [Validators.required]],
      },
      { validators: this.validateAreEqual }
    )
  }

  /**
   * Custom validator to check if password and confirm password match
   */
  public validateAreEqual(c: AbstractControl): { notSame: boolean } | null {
    return c.value.password === c.value.confirmpwd ? null : { notSame: true }
  }

  changetype() {
    this.fieldTextType = !this.fieldTextType
  }

  get form() {
    return this.signupForm.controls
  }

  /**
   * Handle form submission for user sign-up
   * Creates a Firebase Auth user and saves additional data to Firestore
   */
  onSubmit() {
    this.submitted = true

    // Validate form
    if (this.signupForm.invalid) {
      console.log('⚠️ Form is invalid. Please check all fields.');
      return;
    }

    this.isLoading = true;
    const email = this.form['email'].value;
    const password = this.form['password'].value;

    // Sign up with Firebase Authentication
    this.firebaseAuthService.signUpWithEmail(email, password).subscribe({
      next: (userCredential) => {
        console.log('✅ User signed up successfully:', userCredential.user.email);
        
        // Save additional user data to Firestore
        const uid = userCredential.user.uid;
        this.userService.createUser(uid, email).subscribe({
          next: () => {
            console.log('✅ User data saved to Firestore successfully');
            this.isLoading = false;
            
            // Navigate to sign-in page or dashboard
            alert('Sign up successful! Please sign in.');
            this.router.navigate(['/auth/sign-in']);
          },
          error: (firestoreError) => {
            console.error('❌ Error saving user data to Firestore:', firestoreError);
            this.isLoading = false;
            alert('Sign up successful, but there was an error saving your profile. Please contact support.');
          }
        });
      },
      error: (error) => {
        console.error('❌ Sign up error:', error);
        this.isLoading = false;
        
        // Handle specific Firebase Auth errors
        let errorMessage = 'Sign up failed. Please try again.';
        if (error.code === 'auth/email-already-in-use') {
          errorMessage = 'This email is already registered. Please sign in instead.';
        } else if (error.code === 'auth/weak-password') {
          errorMessage = 'Password is too weak. Please use at least 6 characters.';
        } else if (error.code === 'auth/invalid-email') {
          errorMessage = 'Invalid email address.';
        }
        
        alert(errorMessage);
      }
    });
  }
}
