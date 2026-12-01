import { describe, expect, test } from 'bun:test';
import main from './01';
import getInput from '../../utils/getInput';

const input = await getInput('./2026/01/01.input.txt', true);

const exampleInput = await getInput('./2026/01/01.example.txt', true);

describe('2026-01', () => {
  test('program should solve example 1', () => {
    const output = main(exampleInput, 1);
    expect(output).toBe(186276);
  });

  test('program will finish puzzle 1', () => {
    const output = main(input, 1);
    expect(output).toBe(183804900);
  });

  test('program will finish puzzle 2', () => {
    const output = main(input, 2);
    expect(output).toBe(205555632);
  });
});
