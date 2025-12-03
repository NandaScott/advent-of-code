type Coordinates = [x: number, y: number];

interface Wire {
  input: string[];
  coordinates: Coordinates;
}

function deriveCoordinates(
  current: Coordinates,
  direction: string,
  distance: number
): Coordinates {
  const [x, y] = current;
  if (direction === 'R') return [x + distance, y];
  if (direction === 'L') return [x - distance, y];
  if (direction === 'U') return [x, y + distance];
  if (direction === 'D') return [x, y - distance];
  return [x, y];
}

function intersectionCoordinates(
  A1: Coordinates,
  A2: Coordinates,
  B1: Coordinates,
  B2: Coordinates
): Coordinates | null {
  const [x1, y1] = A1;
  const [x2, y2] = A2;
  const [x3, y3] = B1;
  const [x4, y4] = B2;

  const denominator = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);

  if (denominator === 0) {
    return null; // The lines are parallel or coincident
  }

  const tNumerator = (x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4);
  const uNumerator = (x1 - x3) * (y1 - y2) - (y1 - y3) * (x1 - x2);

  const t = tNumerator / denominator;
  const u = uNumerator / denominator;

  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    const intersectionX = x1 + t * (x2 - x1);
    const intersectionY = y1 + t * (y2 - y1);
    return [intersectionX, intersectionY];
  }

  return null; // No valid intersection
}

const manhattan = (point: Coordinates) =>
  Math.abs(point[0]) + Math.abs(point[1]);

function findIntersections(wires: [Wire, Wire], index: number, score: number) {
  const [wire1, wire2] = wires;

  if (wire1.input.length === index || wire2.input.length === index)
    return score;

  const wire1Next = wire1.input[index];
  const wire1NextCoordinates = deriveCoordinates(
    wire1.coordinates,
    wire1Next.slice(0, 1),
    parseInt(wire1Next.slice(1))
  );

  const wire2Next = wire2.input[index];
  const wire2NextCoordinates = deriveCoordinates(
    wire2.coordinates,
    wire2Next.slice(0, 1),
    parseInt(wire2Next.slice(1))
  );

  const intersect = intersectionCoordinates(
    wire1.coordinates,
    wire1NextCoordinates,
    wire2.coordinates,
    wire2NextCoordinates
  );

  const distance = manhattan(intersect ?? [0, 0]);

  console.log(
    `Line A: ${wire1Next}: (${wire1.coordinates} => ${wire1NextCoordinates})`,
    '     \t',
    `Line B: ${wire2Next}: (${wire2.coordinates} => ${wire2NextCoordinates})`,
    `    \t(${intersect})`,
    `  \t${distance}`
  );

  wire1.coordinates = wire1NextCoordinates;
  wire2.coordinates = wire2NextCoordinates;

  if (intersect) {
    if (distance !== 0 && distance < score) {
      return findIntersections(wires, index + 1, distance);
    }
  }

  return findIntersections(wires, index + 1, score);
}

// Can't do this at runtime, gotta generate lines and then compare lines
// probably generate each line as a list of objects with { points: [[x1, y1], [x2, y2]], direction: 'vertical' }
// for each line take the direction and filter out other lines that are the same direction (two parallel lines will never cross)
// run the intersection calculator on each and run manhattan on any that cross
// save lowest manhattan
export default function main(w1: string, w2: string): number {
  const wire1: Wire = {
    input: w1.split(','),
    coordinates: [0, 0],
  };
  const wire2: Wire = {
    input: w2.split(','),
    coordinates: [0, 0],
  };
  console.log('Wire Lengths', wire1.input.length, wire2.input.length);
  return findIntersections([wire1, wire2], 0, Infinity);
}
