import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthPageLayout } from 'cyberxp-iam';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, AuthPageLayout],
  templateUrl: './auth-layout.html',
})
export class AuthLayout {}
