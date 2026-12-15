import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService, CLAVE_SEGURA } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('inicia con usuarios de demostración y sin sesión', () => {
    expect(service.users().length).toBe(3);
    expect(service.actual()).toBeNull();
    expect(service.admin()).toBeFalse();
  });

  it('valida contraseñas con mayúscula, minúscula, número, símbolo y longitud', () => {
    expect(CLAVE_SEGURA.test('Usuario123!')).toBeTrue();
    expect(CLAVE_SEGURA.test('usuario123!')).toBeFalse();
    expect(CLAVE_SEGURA.test('Abc123')).toBeFalse();
    expect(CLAVE_SEGURA.test('Abcdefghijklmnopqrstuvwxyz123!')).toBeFalse();
  });

  it('reconoce el rol administrador al iniciar sesión', () => {
    expect(service.login('admin@forohub.cl', 'Admin123!')).toBeNull();
    expect(service.admin()).toBeTrue();
    http.expectOne('http://localhost:8081/api/usuarios/login').flush({ id: 1, rol: 'ADMIN' });
  });

  it('no actualiza perfil cuando no existe una sesión', () => {
    service.actualizar('Nombre', 'Bio');
    expect(service.actual()).toBeNull();
    http.expectNone('http://localhost:8081/api/usuarios/1');
  });

  it('rechaza credenciales incorrectas', () => {
    expect(service.login('noexiste@forohub.cl', 'mala')).toContain('incorrectos');
    http.expectNone('http://localhost:8081/api/usuarios/login');
  });

  it('inicia sesión y comunica las credenciales al microservicio', () => {
    expect(service.login('camila@forohub.cl', 'Usuario123!')).toBeNull();
    expect(service.actual()?.nombre).toBe('Camila Torres');
    const req = http.expectOne('http://localhost:8081/api/usuarios/login');
    expect(req.request.method).toBe('POST');
    req.flush({ id: 2, rol: 'USUARIO' });
  });

  it('registra usuarios nuevos y rechaza correos duplicados', () => {
    expect(service.registro('Camila', 'camila@forohub.cl', 'Usuario123!')).toContain('registrado');
    expect(service.registro('Nuevo Miembro', 'nuevo@forohub.cl', 'Usuario123!')).toBeNull();
    expect(service.actual()?.email).toBe('nuevo@forohub.cl');
    const req = http.expectOne('http://localhost:8081/api/usuarios');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.password).toBe('Usuario123!');
    req.flush({ id: 4 });
  });

  it('simula recuperación de contraseña', () => {
    expect(service.recuperar('camila@forohub.cl')).toBeTrue();
    expect(service.recuperar('otro@forohub.cl')).toBeFalse();
    const reqs = http.match('http://localhost:8081/api/usuarios/recuperar');
    expect(reqs.length).toBe(2);
    reqs.forEach(req => { expect(req.request.method).toBe('POST'); req.flush({ mensaje: 'ok' }); });
  });

  it('actualiza perfil, persiste datos y cierra la sesión', () => {
    service.login('camila@forohub.cl', 'Usuario123!');
    http.expectOne('http://localhost:8081/api/usuarios/login').flush({ id: 2 });
    service.actualizar('Camila Nueva', 'Mi biografía');
    expect(service.actual()?.nombre).toBe('Camila Nueva');
    const req = http.expectOne('http://localhost:8081/api/usuarios/2');
    expect(req.request.method).toBe('PUT');
    req.flush({ id: 2 });
    service.cerrar();
    expect(service.actual()).toBeNull();
    expect(localStorage.getItem('fh_session_v1')).toBeNull();
  });

  it('recupera datos alternativos si el almacenamiento contiene JSON inválido', () => {
    localStorage.clear();
    localStorage.setItem('fh_users_v1', '{no-json');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const recovered = TestBed.inject(AuthService);
    expect(recovered.users().length).toBe(3);
    TestBed.inject(HttpTestingController).verify();
  });
});
