import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HealthService } from './services/health.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private healthService = inject(HealthService);
  backendStatus = signal('Checking backend...');

  ngOnInit(): void {
    this.healthService.getHealth().subscribe({
      next: (res: any) => this.backendStatus.set(`Backend Status: ${res.status}`),
      error: () => this.backendStatus.set('Backend Status: OFFLINE'),
    });
  }
}
