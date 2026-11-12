import { Component } from '@angular/core';
import { AdminSidebarComponent } from '../../components/admin/admin-sidebar/admin-sidebar.component';
import { RouterOutlet } from '@angular/router';
import { AdminHeaderComponent } from '../../components/admin/admin-header/admin-header.component';

@Component({
  imports: [AdminSidebarComponent, RouterOutlet, AdminHeaderComponent],
  selector: 'app-admin-layout',
  styles: ``,
  templateUrl: './admin-layout.component.html',
})
export class AdminLayoutComponent {}
