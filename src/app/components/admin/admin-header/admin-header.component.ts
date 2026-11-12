import { Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBell, lucideChevronDown, lucideSearch } from '@ng-icons/lucide';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmSidebarTrigger } from '@spartan-ng/helm/sidebar';

@Component({
  imports: [NgIcon, HlmSidebarTrigger, HlmAvatarImports],
  providers: [provideIcons({ lucideBell, lucideChevronDown, lucideSearch })],
  selector: 'app-admin-header',
  styles: ``,
  templateUrl: './admin-header.component.html',
})
export class AdminHeaderComponent {}
