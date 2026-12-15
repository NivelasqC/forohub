import { CATEGORIAS } from './models';

describe('Modelos de ForoHub', () => {
  it('define cinco categorías con identificadores únicos', () => {
    expect(CATEGORIAS.length).toBe(5);
    expect(new Set(CATEGORIAS.map(c => c.id)).size).toBe(5);
    expect(CATEGORIAS.map(c => c.id)).toEqual(['tecnologia', 'videojuegos', 'musica', 'deportes', 'cine']);
  });
});
