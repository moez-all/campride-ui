import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet></router-outlet>`,
})
export class App {
  private readonly route = inject(ActivatedRoute);
  readonly sortieId = this.route.snapshot.paramMap.get('id') ?? '';
  readonly userId = '';
}