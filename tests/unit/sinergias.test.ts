import { describe, it, expect } from 'vitest';
import { calcularSinergia } from '../../src/lib/sinergias';
import { Ficha } from '../../src/lib/services/_types';

describe('Recalibración de Sinergias (T-177)', () => {
  it('un perfil exprés (sin fecha de nacimiento) nunca supera el 50% de afinidad', () => {
    const userFicha = {
      userId: 'user-complete',
      datosPersona: {
        nombre: 'Usuario Con Manual',
        fechaNacimiento: '1990-05-15',
        lugar: 'Gran Canaria',
        saberes: 'Permacultura, Bioconstrucción',
      },
      triada: {
        ofrendas: ['Semillas', 'Talleres'],
        necesidades: ['Carpintería'],
        saberes: ['Permacultura'],
      },
    } as unknown as Ficha;

    const targetExpressFicha = {
      userId: 'target-express',
      datosPersona: {
        nombre: 'Yeray Express',
        // Sin fecha de nacimiento
        lugar: 'Gran Canaria', // Misma isla (+ puntos)
        saberes: 'Permacultura, Carpintería',
      },
      triada: {
        ofrendas: ['Carpintería'], // Coincide con necesidad (+ puntos)
        necesidades: ['Semillas'], // Coincide con ofrenda (+ puntos)
        saberes: ['Permacultura'], // Mismo saber (+ puntos)
      },
    } as unknown as Ficha;

    const match = calcularSinergia(userFicha, targetExpressFicha);

    expect(match.isExpress).toBe(true);
    expect(match.score).toBeLessThanOrEqual(50);
    expect(match.score).toBeGreaterThanOrEqual(25);
  });

  it('dos perfiles con fecha de nacimiento sin canales profundos no superan el 70%', () => {
    const userFicha = {
      userId: 'user-complete-1',
      datosPersona: {
        nombre: 'Ana',
        fechaNacimiento: '1985-02-10',
        lugar: 'Tenerife',
      },
    } as unknown as Ficha;

    const targetFicha = {
      userId: 'user-complete-2',
      datosPersona: {
        nombre: 'Carlos',
        fechaNacimiento: '1992-11-20',
        lugar: 'Tenerife',
      },
    } as unknown as Ficha;

    const match = calcularSinergia(userFicha, targetFicha);
    expect(match.isExpress).toBe(false);
    expect(match.score).toBeLessThanOrEqual(70);
  });
});
