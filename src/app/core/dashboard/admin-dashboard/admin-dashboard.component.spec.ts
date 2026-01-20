import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { AdminDashboardComponent } from './admin-dashboard.component';
import { of } from 'rxjs';

class MockIncidenciasService {
  authservice = { user: { id: 1 } };
  listIncidenciaCommon(id: any) { return of({ incidencias: { data: [{ id: 1, estado_incidencia: 'Pendiente' }] } }); }
}

class MockPermisosService {
  authservice = { user: { id: 1 } };
  listPermisoCommon(id: any) { return of({ reporte: { data: [{ id: 1, estado_reporte: [] }, { id: 2, estado_reporte: [{ estado_reporte: 'Aprobado' }] }] } }); }
}

class MockReclutamientoService {
  authservice = { user: { id: 1 } };
  listReclutamientoCommon(id: any) { return of({ reporte: { data: [{ id: 1, estado_rol_reporte: '1' }, { id: 2, estado_rol_reporte: '2' }] } }); }
}

class MockViaticosService {
  authservice = { user: { id: 1 } };
  listViaticoCommon(id: any) { return of({ gastos: { data: [{ id: 1, estado_reporte: [{ estado_reporte: 'Informe' }] }] } }); }
}

describe('AdminDashboardComponent', () => {
  let component: AdminDashboardComponent;
  let fixture: ComponentFixture<AdminDashboardComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [AdminDashboardComponent],
      providers: [
        { provide: (window as any).IncidenciasService, useClass: MockIncidenciasService },
        { provide: (window as any).PermisosService, useClass: MockPermisosService },
        { provide: (window as any).ReclutamientoService, useClass: MockReclutamientoService },
        { provide: (window as any).ViaticosService, useClass: MockViaticosService }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminDashboardComponent);
    component = fixture.componentInstance;
    // inject mocks manually since providers above use window keys
    component.IncidenciasServices = new MockIncidenciasService() as any;
    component.PermisosServices = new MockPermisosService() as any;
    component.ReclutamientoServices = new MockReclutamientoService() as any;
    component.ViaticosServices = new MockViaticosService() as any;
    localStorage.setItem('user', JSON.stringify({ id: 1, name: 'Test' }));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load metrics and compute counts', (done) => {
    // Allow async forkJoin to complete
    setTimeout(() => {
      expect(component.incidenciasCount).toBeGreaterThanOrEqual(0);
      expect(component.permisosCount).toBeGreaterThanOrEqual(0);
      expect(component.reclutamientoCount).toBeGreaterThanOrEqual(0);
      expect(component.viaticosCount).toBeGreaterThanOrEqual(0);
      expect(component.loadingMetrics).toBeFalse();
      done();
    }, 10);
  });
});
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminDashboardComponent } from './admin-dashboard.component';

describe('AdminDashboardComponent', () => {
  let component: AdminDashboardComponent;
  let fixture: ComponentFixture<AdminDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminDashboardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
