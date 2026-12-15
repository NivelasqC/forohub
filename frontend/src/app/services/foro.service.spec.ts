import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ForoService } from './foro.service';
import { Tema, Comentario } from '../models';

const temas: Tema[] = [
  { id: 1, titulo: 'Tema de prueba', contenido: 'Contenido de prueba suficientemente largo', categoria: 'tecnologia', autorId: 2, autor: 'Camila', fecha: '2026-12-01T10:00:00', oculto: false, destacado: true, vistas: 1 },
  { id: 2, titulo: 'Tema oculto', contenido: 'Contenido oculto', categoria: 'musica', autorId: 3, autor: 'Diego', fecha: '2026-12-02T10:00:00', oculto: true, destacado: false, vistas: 0 }
];
const comentarios: Comentario[] = [
  { id: 1, temaId: 1, autorId: 3, autor: 'Diego', contenido: 'Buen tema', fecha: '2026-12-01T11:00:00', oculto: false },
  { id: 2, temaId: 1, autorId: 2, autor: 'Camila', contenido: 'Comentario oculto', fecha: '2026-12-01T12:00:00', oculto: true }
];

describe('ForoService', () => {
  let service: ForoService;
  let http: HttpTestingController;

  function cargarApi(): void {
    http.expectOne('http://localhost:8082/api/temas?incluirOcultos=true').flush(temas);
    http.expectOne('http://localhost:8082/api/comentarios?incluirOcultos=true').flush(comentarios);
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ForoService);
    http = TestBed.inject(HttpTestingController);
    cargarApi();
  });

  afterEach(() => http.verify());

  it('carga temas y comentarios desde las APIs y calcula totales', () => {
    expect(service.temas().length).toBe(2);
    expect(service.comentarios().length).toBe(2);
    expect(service.totalTemas()).toBe(1);
    expect(service.totalComentarios()).toBe(1);
  });

  it('busca categorías, filtra por texto y categoría, y obtiene tema', () => {
    expect(service.categoria('tecnologia')?.nombre).toBe('Tecnología');
    expect(service.categoria('inexistente')).toBeUndefined();
    expect(service.listado().length).toBe(1);
    expect(service.listado('camila').length).toBe(1);
    expect(service.listado('cine').length).toBe(0);
    expect(service.listado('', 'tecnologia').length).toBe(1);
    expect(service.tema(1)?.titulo).toBe('Tema de prueba');
    expect(service.tema(999)).toBeUndefined();
  });

  it('filtra comentarios ocultos y permite incluirlos', () => {
    expect(service.comentariosTema(1).length).toBe(1);
    expect(service.comentariosTema(1, true).length).toBe(2);
    expect(service.comentariosTema(999).length).toBe(0);
  });

  it('crea un tema y envía la publicación al microservicio', () => {
    const id = service.crearTema(' Nuevo tema ', ' Contenido nuevo y suficientemente extenso ', 'tecnologia', 2, 'Camila');
    expect(id).toBe(3);
    expect(service.tema(id)?.titulo).toBe('Nuevo tema');
    const req = http.expectOne('http://localhost:8082/api/temas');
    expect(req.request.method).toBe('POST');
    req.flush({ id });
  });

  it('edita y elimina temas', () => {
    service.editarTema(1, 'Título editado', 'Contenido editado', 'cine');
    expect(service.tema(1)?.categoria).toBe('cine');
    const put = http.expectOne('http://localhost:8082/api/temas/1');
    expect(put.request.method).toBe('PUT');
    put.flush({ id: 1 });
    service.borrarTema(1);
    expect(service.tema(1)).toBeUndefined();
    expect(service.comentariosTema(1, true).length).toBe(0);
    const del = http.expectOne('http://localhost:8082/api/temas/1');
    expect(del.request.method).toBe('DELETE');
    del.flush(null);
  });

  it('tolera editar o visitar identificadores inexistentes', () => {
    service.editarTema(999, 'Título no usado', 'Contenido de prueba', 'cine');
    service.visitar(999);
    expect(service.tema(999)).toBeUndefined();
    http.expectNone('http://localhost:8082/api/temas/999');
  });

  it('incrementa vistas y persiste el cambio local', () => {
    service.visitar(1);
    expect(service.tema(1)?.vistas).toBe(2);
    expect(localStorage.getItem('fh_temas_v1')).toContain('Tema de prueba');
  });

  it('crea y elimina comentarios mediante la API', () => {
    service.comentar(1, ' Nueva respuesta ', 2, 'Camila');
    expect(service.comentariosTema(1).length).toBe(2);
    const post = http.expectOne('http://localhost:8082/api/comentarios');
    expect(post.request.method).toBe('POST');
    expect(post.request.body.contenido).toBe('Nueva respuesta');
    post.flush({ id: 3 });
    service.borrarComentario(1);
    expect(service.comentarios().some(c => c.id === 1)).toBeFalse();
    const del = http.expectOne('http://localhost:8082/api/comentarios/1');
    expect(del.request.method).toBe('DELETE');
    del.flush(null);
  });

  it('modera y restaura temas y comentarios mediante el microservicio de moderación', () => {
    service.moderarTema(1, true);
    expect(service.tema(1)?.oculto).toBeTrue();
    const hideTopic = http.expectOne('http://localhost:8083/api/moderacion/temas/1/ocultar');
    expect(hideTopic.request.headers.get('X-Rol')).toBe('ADMIN');
    hideTopic.flush({ id: 1 });
    service.moderarTema(1, false);
    http.expectOne('http://localhost:8083/api/moderacion/temas/1/restaurar').flush({ id: 2 });
    service.moderarComentario(1, true);
    expect(service.comentarios()[0].oculto).toBeTrue();
    http.expectOne('http://localhost:8083/api/moderacion/comentarios/1/ocultar').flush({ id: 3 });
    service.moderarComentario(1, false);
    http.expectOne('http://localhost:8083/api/moderacion/comentarios/1/restaurar').flush({ id: 4 });
  });
});
