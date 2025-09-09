import { Component, inject, ViewChild } from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationComponent } from '../shared/notification';
import { NotFound } from '@angular/core/primitives/di';

@Component({
  selector: 'app-sign-in',
  imports: [FormsModule, ReactiveFormsModule, RouterModule, NotificationComponent],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.css',
})
export class SignIn {
  private router = inject(Router);
  private authService = inject(AuthService);

  @ViewChild(NotificationComponent) notification!: NotificationComponent;

  form = new FormGroup({
    email: new FormControl('', {
      validators: [Validators.required, Validators.email],
    }),

    password: new FormControl('', {
      validators: [Validators.required, Validators.minLength(8)],
    }),
  });

  get emailIsInvalid() {
    return this.form.controls.email.invalid && this.form.controls.email.touched;
  }

  get passwordIsInvalid() {
    return this.form.controls.password.invalid && this.form.controls.password.touched;
  }

  onSubmit() {
    const credentials = {
      email: this.form.value.email!,
      password: this.form.value.password!,
    };

    console.log(credentials);

    this.authService.login(credentials).subscribe({
      next: (res: any) => {
        localStorage.setItem('token', res.token);
        this.router.navigate(['/']);
        console.log(res);
      },

      error: (err) => {
        console.log(err);
        this.notification.trigger('Failed to sign in, please try again later', 'error');
      },
    });
  }
}
