import { describe, expect, it } from 'bun:test';
import main from './03';

const puzzle = Bun.file('./2019/03/03.input.txt');
const input = await puzzle.text();

const [wire1, wire2] = input.split('\n');

describe('2019-03', () => {
  it('should solve simple example', () => {
    const output = main('R8,U5,L5,D3', 'U7,R6,D4,L4');

    expect(output).toEqual(6);
  });

  it('should solve example 1', () => {
    const output = main(
      'R75,D30,R83,U83,L12,D49,R71,U7,L72',
      'U62,R66,U55,R34,D71,R55,D58,R83'
    );

    expect(output).toEqual(159);
  });

  it('should solve example 2', () => {
    const output = main(
      'R98,U47,R26,D63,R33,U87,L62,D20,R33,U53,R51',
      'U98,R91,D20,R16,D67,R40,U7,R15,U6,R7'
    );

    expect(output).toEqual(135);
  });
});
