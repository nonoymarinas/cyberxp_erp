
import {
  Component,
} from '@angular/core';

import {
  RouterOutlet,
} from '@angular/router';

// ========================================
// Authentication Layout
// ========================================

@Component({

  selector: 'app-auth-layout',

  standalone: true,

  imports: [
    RouterOutlet,
  ],

  templateUrl: './auth-layout.html',

  styleUrl: './auth-layout.css',

})
export class AuthLayout {
}
