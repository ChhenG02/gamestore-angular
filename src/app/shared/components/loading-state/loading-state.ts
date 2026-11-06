import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loading-state',
  imports: [],
  templateUrl: './loading-state.html',
  styleUrl: './loading-state.scss',
})
export class LoadingStateComponent {
  readonly message = input<string>('Loading data...');
  readonly minHeight = input<string>('280px');
}
