import { describe, expect, test } from 'bun:test';
import main from './02';
import getInput from '../../utils/getInput';

const input = await getInput('./2026/02/02.input.txt', true);

describe('2026-02', () => {
  test('program should solve example 1', () => {
    const ex1 = main(['obbvb'], 1);
    expect(ex1).toBe(16);

    const ex2 = main(['roygbv'], 1);
    expect(ex2).toBe(11);

    const ex3 = main(['vbgyor'], 1);
    expect(ex3).toBe(30);

    const ex4 = main(['vvvvvv'], 1);
    expect(ex4).toBe(35);
  });

  test('program will finish puzzle 1', () => {
    const output = main(input, 1);
    expect(output).toBe(3963);
  });

  test('program should solve example 2', () => {
    const ex1 = main(['rybryb'], 2);
    expect(ex1).toBe(32);

    const ex2 = main(['vrvbvg'], 2);
    expect(ex2).toBe(33);

    const ex3 = main(['groovyyoyo'], 2);
    expect(ex3).toBe(55);

    const ex4 = main(['roygbvroygbvroygbv'], 2);
    expect(ex4).toBe(103);
  });

  test('program will finish puzzle 2', () => {
    const output = main(input, 2);
    expect(output).toBe(6427);
  });
});
