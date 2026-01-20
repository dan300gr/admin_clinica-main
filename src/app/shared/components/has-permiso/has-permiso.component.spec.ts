import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HasPermisoComponent } from './has-permiso.component';

describe('HasPermisoComponent', () => {
  let component: HasPermisoComponent;
  let fixture: ComponentFixture<HasPermisoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HasPermisoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HasPermisoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
