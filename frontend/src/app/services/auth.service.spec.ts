import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService, CLAVE_SEGURA } from './auth.service';

describe('AuthService',()=>{
 let service:AuthService;let http:HttpTestingController;
 beforeEach(()=>{localStorage.clear();TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting()]});service=TestBed.inject(AuthService);http=TestBed.inject(HttpTestingController);});
 afterEach(()=>http.verify());
 it('inicia sin sesión y no guarda contraseñas locales',()=>{expect(service.actual()).toBeNull();expect(service.admin()).toBeFalse();expect(localStorage.getItem('fh_users_v1')).toBeNull();});
 it('valida contraseñas seguras',()=>{expect(CLAVE_SEGURA.test('Usuario123!')).toBeTrue();expect(CLAVE_SEGURA.test('usuario123!')).toBeFalse();expect(CLAVE_SEGURA.test('Abc123')).toBeFalse();expect(CLAVE_SEGURA.test('Abcdefghijklmnopqrstuvwxyz123!')).toBeFalse();});
 it('autentica contra API y persiste solo datos públicos',()=>{let ok=false;service.login('admin@forohub.cl','Admin123!',()=>ok=true,()=>fail('No debió fallar'));const req=http.expectOne('/api/usuarios/login');expect(req.request.method).toBe('POST');req.flush({id:1,nombre:'Administrador',email:'admin@forohub.cl',rol:'ADMIN',bio:'',fecha:'2026-12-01'});expect(ok).toBeTrue();expect(service.admin()).toBeTrue();expect(localStorage.getItem('fh_session_v2')).not.toContain('password');});
 it('rechaza credenciales si backend responde 401',()=>{let message='';service.login('x@x.cl','bad',()=>fail('No debió autenticar'),m=>message=m);http.expectOne('/api/usuarios/login').flush({},{status:401,statusText:'Unauthorized'});expect(service.actual()).toBeNull();expect(message).toContain('incorrectos');});
 it('registra mediante API',()=>{let ok=false;service.registro('Nuevo Miembro','nuevo@forohub.cl','Usuario123!',()=>ok=true,()=>fail('Registro falló'));const req=http.expectOne('/api/usuarios');expect(req.request.method).toBe('POST');expect(req.request.body.password).toBe('Usuario123!');req.flush({id:4,nombre:'Nuevo Miembro',email:'nuevo@forohub.cl',rol:'USUARIO',bio:'',fecha:'2026-12-01'});expect(ok).toBeTrue();expect(service.actual()?.id).toBe(4);});
 it('informa correo duplicado desde backend',()=>{let message='';service.registro('Nombre','dup@forohub.cl','Usuario123!',()=>fail('No debió registrar'),m=>message=m);http.expectOne('/api/usuarios').flush({},{status:409,statusText:'Conflict'});expect(message).toContain('registrado');});
 it('actualiza perfil mediante API',()=>{service.login('user@forohub.cl','Usuario123!',()=>{},()=>{});http.expectOne('/api/usuarios/login').flush({id:2,nombre:'Usuario',email:'user@forohub.cl',rol:'USUARIO',bio:'',fecha:'2026-12-01'});let ok=false;service.actualizar('Nombre nuevo','Bio',v=>ok=v);const req=http.expectOne('/api/usuarios/2');expect(req.request.method).toBe('PUT');req.flush({id:2,nombre:'Nombre nuevo',email:'user@forohub.cl',rol:'USUARIO',bio:'Bio',fecha:'2026-12-01'});expect(ok).toBeTrue();expect(service.actual()?.nombre).toBe('Nombre nuevo');});
 it('cierra la sesión y limpia el almacenamiento',()=>{service.cerrar();expect(service.actual()).toBeNull();expect(localStorage.getItem('fh_session_v2')).toBeNull();});
});
