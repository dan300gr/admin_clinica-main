import { Component, Input } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

interface Breadcrumb {
   label: string;
   url: string;
}

@Component({
   selector: 'app-breadcrumb-header',
   templateUrl: './breadcrumb-header.component.html',
   styleUrls: ['./breadcrumb-header.component.scss']
})
export class BreadcrumbHeaderComponent {
   @Input() rootLabel: string = "";
   childLabel = '';

   constructor(private router: Router, private route: ActivatedRoute) { }

   ngOnInit() {
      this.router.events.pipe(filter((e) => e instanceof NavigationEnd))
         .subscribe(() => {
            this.childLabel = this.buildBreadcrumbs(this.route);
         });
   }

   private buildBreadcrumbs(route: ActivatedRoute, url: string = '', crumbs: Breadcrumb[] = []) {
      let current = route;
      let label = '';
      while (current.firstChild) {
         current = current.firstChild;
         const data = current.snapshot.data;
         if (data && data['breadcrumb']) label = data['breadcrumb'];
      }
      return label;
   }
} 