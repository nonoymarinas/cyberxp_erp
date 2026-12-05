import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { CxpIconCyberxpApp } from 'cyberxp-ui';
import { WorkflowSlides } from './workflow-slides';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet, CxpIconCyberxpApp, WorkflowSlides],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly year = new Date().getFullYear();
}
