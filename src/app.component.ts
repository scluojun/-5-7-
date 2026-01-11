
import { Component, inject } from '@angular/core';
import { WiscService } from './services/wisc.service';
import { LandingComponent } from './components/landing.component';
import { RegisterComponent } from './components/register.component';
import { TestSessionComponent } from './components/test-session.component';
import { ThankYouComponent } from './components/thank-you.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [LandingComponent, RegisterComponent, TestSessionComponent, ThankYouComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {
  wiscService = inject(WiscService);
}
