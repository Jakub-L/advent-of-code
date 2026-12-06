import { readFile } from "@jakub-l/aoc-lib/input-parsing";

// Types
type Connection = [light: number, neighbours: number[]];
type Light = { id: number; neighbours: Light[]; position: [row: number, col: number] | null };

// Constants
const L1_POS = [47, 30];
const L2_POS = [29, 59];
const L3_POS = [56, 35];

// Input
const parseRow = (row: string): Connection => {
  const [lightStr, connectionsStr] = row.split("-");
  return [Number(lightStr), connectionsStr.split(",").map(Number)];
};

const input: Connection[] = readFile(__dirname + "/input.txt", ["\n"], parseRow);

// Part 1 & 2
class LightingSystem {
  public lightsById: Record<number, Light> = {};
  private _lightsByPosition: Record<string, Light> = {};
  private _size: number;

  constructor(connections: Connection[]) {
    for (const [lightId, neighbours] of connections) {
      const light = this._initializeLightIfNeeded(lightId);
      for (const neighbourId of neighbours) {
        const connection = this._initializeLightIfNeeded(neighbourId);
        light.neighbours.push(connection);
        connection.neighbours.push(light);
      }
    }

    this._size = Math.sqrt(Object.keys(this.lightsById).length);
    this._placeLightsOnGrid();
  }

  private _placeLightsOnGrid() {
    const lightsArr = Object.values(this.lightsById);
    let current = lightsArr.find(l => this._isUnplaced(l) && this._isCorner(l))!;

    // Place first row
    for (let col = 0; col < this._size; col++) {
      current.position = [col, 0];
      this._lightsByPosition[`${col},${0}`] = current;
      // Find the unplaced neighbour that is an edge or corner
      current = current.neighbours.find(
        l => this._isUnplaced(l) && (this._isEdge(l) || this._isCorner(l))
      )!;
    }

    for (let row = 1; row < this._size; row++) {
      for (let col = 0; col < this._size; col++) {
        const topNeighbour = this._lightsByPosition[`${col},${row - 1}`];
        const leftNeighbour = this._lightsByPosition[`${col - 1},${row}`];
        let placedLight: Light;

        // If there is no left neighbour, we just find the top neighbour's
        // unplaced edge or corner neighbour
        if (!leftNeighbour) {
          placedLight = topNeighbour.neighbours.find(
            l => this._isUnplaced(l) && (this._isEdge(l) || this._isCorner(l))
          )!;
        } else {
          // Otherwise we just find the unplaced shared neighbour
          placedLight = topNeighbour.neighbours.find(
            l => leftNeighbour.neighbours.includes(l) && this._isUnplaced(l)
          )!;
        }

        placedLight.position = [col, row];
        this._lightsByPosition[`${col},${row}`] = placedLight;
      }
    }
  }

  public alignGrid() {
    this._translateGrid();
    this._rotateGrid();
    this._affinelyTransformGrid();

    this._lightsByPosition = {};
    for (const light of Object.values(this.lightsById)) {
      if (light.position === null) throw Error("Unplaced point");
      this._lightsByPosition[light.position.join(",")] = light;
    }
  }

  private _initializeLightIfNeeded(id: number): Light {
    if (!(id in this.lightsById)) {
      this.lightsById[id] = { id, neighbours: [], position: null };
    }
    return this.lightsById[id];
  }

  /**
   * Translates the grid to place Light #1 at L1_POS
   */
  private _translateGrid() {
    const l1 = this.lightsById[1];
    if (l1.position === null) throw Error("Unpositioned light");

    const dx = L1_POS[0] - l1.position[0];
    const dy = L1_POS[1] - l1.position[1];
    for (const light of Object.values(this.lightsById)) {
      if (light.position === null) throw Error();
      const [x, y] = light.position;
      light.position = [x + dx, y + dy];
    }
  }

  /**
   * Rotates the grid around Light #1 to place Light #2 at L2_POS. Rounds coordinates
   * to integer numbers.
   *
   * For points (x1, y1), (x2, y2) and (x3, y3) where:
   * - (x1, y1) stays fixed (Light #1)
   * - (x2, y2) is the current position of a point of interest (Light #2)
   * - (x3, y3) is the target position of the point of interest (L2_POS)
   *
   * If we set the origin at (x1, y1) then the positions become:
   * - (x2 - x1, y2 - y1) for Light #2 (Actual)
   * - (x3 - x1, y3 - y1) for L2_POS (Target)
   *
   * We can use the atan2 function to find the angle between a given position vector
   * and the positive x-axis:
   *   θA = atan2(y2 - y1, x2 - x1)
   *   θT = atan2(y3 - y1, x3 - x1)
   * The required rotation angle is therefore the difference:
   *   θ = θT - θA
   *   θ = atan2(y3 - y1, x3 - x1) - atan2(y2 - y1, x2 - x1)
   *
   * Knowing the rotation functions:
   *   x' = xcosθ - ysinθ
   *   y' = xsinθ + ycosθ
   * We need to make an adjustment for the origin not being at (0,0):
   *   x' = x1 + (x - x1)cosθ - (y - y1)sinθ
   *   y' = y1 + (x - x1)sinθ + (y - y1)cosθ
   */
  private _rotateGrid() {
    const l1 = this.lightsById[1];
    const l2 = this.lightsById[2];
    if (l1.position === null || l2.position === null) throw Error("Unpositioned light");

    const [x1, y1] = l1.position;
    const [x2, y2] = l2.position;
    const [x3, y3] = L2_POS;
    const angle = Math.atan2(y3 - y1, x3 - x1) - Math.atan2(y2 - y1, x2 - x1);
    for (const light of Object.values(this.lightsById)) {
      if (light.position === null) throw Error();
      const [x, y] = light.position;
      light.position = [
        x1 + (x - x1) * Math.cos(angle) - (y - y1) * Math.sin(angle),
        y1 + (x - x1) * Math.sin(angle) + (y - y1) * Math.cos(angle)
      ];
    }
  }

  /**
   * Affinely transforms the grid in such a way as to keep Light #1 and Light #2 fixed
   * and place Light #3 at L3_POS.
   *
   * This is something called change of basis, which I think only just about get. My
   * understanding is as follows:
   *
   * First, instead of using x, y vectors to define positions, we can think of using:
   *   u = L2 - L1
   *   v = L3 - L1
   * Where L1, L2 and L3 are the position vectors of Lights #1, #2 and #3 respectively.
   *
   * Therefore, the position of any point P = (x, y) can be defined as:
   *   P - L1 = αu + βv
   *   (x - x1, y - y1) = α(ux, uy) + β(vx, vy)
   * Which is a pair of simultaneous equations
   *   x - x1 = αux + βvx
   *   y - y1 = αuy + βvy
   * This can be solved to yield:
   *   α = ((x - x1) * vy - (y - y1) * vx) / (ux * vy - uy * vx)
   *   β = ((y - y1) * ux - (x - x1) * uy) / (ux * vy - uy * vx)
   *
   * We can find α and β for all the light positions and then deliberately
   * replace v with a w vector, where:
   *   w = L3_POS - L1
   * This allows us to move Light #3 to the target location. Note how the original v vector
   * was the _actual_ position of Light #3 and the new one is the desired position.
   * We then recalculate the positions of all other points to account for this transformation.
   */
  private _affinelyTransformGrid() {
    const l1 = this.lightsById[1];
    const l2 = this.lightsById[2];
    const l3 = this.lightsById[3];
    if (l1.position === null || l2.position === null || l3.position === null) {
      throw Error("Unpositioned light");
    }

    const [x1, y1] = l1.position;
    const [x2, y2] = l2.position;
    const [x3, y3] = l3.position;
    const [x4, y4] = L3_POS;

    const [ux, uy] = [x2 - x1, y2 - y1];
    const [vx, vy] = [x3 - x1, y3 - y1];
    const [wx, wy] = [x4 - x1, y4 - y1];

    for (const light of Object.values(this.lightsById)) {
      if (light.position === null) throw Error();

      const [x, y] = light.position;

      const alpha = ((x - x1) * vy - (y - y1) * vx) / (ux * vy - uy * vx);
      const beta = ((y - y1) * ux - (x - x1) * uy) / (ux * vy - uy * vx);

      light.position = [x1 + alpha * ux + beta * wx, y1 + alpha * uy + beta * wy];
    }
  }

  private _isUnplaced(light: Light): boolean {
    return light.position === null;
  }

  private _isCorner(light: Light): boolean {
    return light.neighbours.length === 2;
  }

  private _isEdge(light: Light): boolean {
    return light.neighbours.length === 3;
  }

  public get midpointLight(): number {
    const midpoint = Math.floor(this._size / 2);
    return this._lightsByPosition[`${midpoint},${midpoint}`].id;
  }
}

// Results
const system = new LightingSystem(input);
const midpoint = system.midpointLight;
system.alignGrid();
const light2026 = system.lightsById[2026].position;

console.log(`Part 1: ${midpoint}`);
console.log(`Part 1: ${light2026}`);
