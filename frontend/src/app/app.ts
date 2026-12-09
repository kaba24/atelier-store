import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { HealthService } from './services/health.service';
import { CartService } from './services/cart.service';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private healthService = inject(HealthService);
  readonly cartService = inject(CartService);
  readonly authService = inject(AuthService);
  backendStatus = signal('Checking backend...');

  ngOnInit(): void {
    this.healthService.getHealth().subscribe({
      next: (res: any) => this.backendStatus.set(`Backend Status: ${res.status}`),
      error: () => this.backendStatus.set('Backend Status: OFFLINE'),
    });
  }
}
