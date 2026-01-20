import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EncuestaUsuarioComponent } from './encuesta-usuario.component';

describe('EncuestaUsuarioComponent', () => {
  let component: EncuestaUsuarioComponent;
  let fixture: ComponentFixture<EncuestaUsuarioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EncuestaUsuarioComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EncuestaUsuarioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
