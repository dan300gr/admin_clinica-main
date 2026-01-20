import { Component } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-sala',
  templateUrl: './sala.component.html',
  styleUrls: ['./sala.component.scss']
})
export class SalaComponent {
  breadcrumbTitle = '';
  
    constructor(private router: Router, private route: ActivatedRoute) { }
  
    ngOnInit() {
      this.router.events
        .pipe(filter(e => e.constructor.name === 'NavigationEnd'))
        .subscribe(() => {
          this.breadcrumbTitle = this.getDeepestBreadcrumb(this.route);
        });
    }
  
    private getDeepestBreadcrumb(route: ActivatedRoute): string {
      let current = route;
      let label = '';
  
      while (current.firstChild) {
        current = current.firstChild;
        const data = current.snapshot.data;
        if (data && data['breadcrumb']) {
          label = data['breadcrumb'];
        }
      }
  
      console.log(`Current breadcrumb label: ${label??'o'}`);
      
  
      return label;
    }

}
