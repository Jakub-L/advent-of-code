import { readFile } from "@jakub-l/aoc-lib/input-parsing";

// Types
type Connection = [light: number, neighbours: number[]];
type Light = { id: number; neighbours: Light[]; position: [row: number, col: number] | null };

// Input
const parseRow = (row: string): Connection => {
  const [lightStr, connectionsStr] = row.split("-");
  return [Number(lightStr), connectionsStr.split(",").map(Number)];
};

const input: Connection[] = readFile(__dirname + "/input.txt", ["\n"], parseRow);

// Part 1
class LightingSystem {
  _lightsById: Record<number, Light> = {};
  _lightsByPosition: Record<string, Light> = {};
  _size: number;

  constructor(connections: Connection[]) {
    for (const [lightId, neighbours] of connections) {
      const light = this._initializeLightIfNeeded(lightId);
      for (const neighbourId of neighbours) {
        const connection = this._initializeLightIfNeeded(neighbourId);
        light.neighbours.push(connection);
        connection.neighbours.push(light);
      }
    }

    this._size = Math.sqrt(Object.keys(this._lightsById).length);
    this._placeLightsOnGrid();
  }

  private _placeLightsOnGrid() {
    const lightsArr = Object.values(this._lightsById);
    let current = lightsArr.find(l => this._isUnplaced(l) && this._isCorner(l))!;

    // Place first row
    for (let col = 0; col < this._size; col++) {
      current.position = [0, col];
      this._lightsByPosition[`${0},${col}`] = current;
      // Find the unplaced neighbour that is an edge or corner
      current = current.neighbours.find(
        l => this._isUnplaced(l) && (this._isEdge(l) || this._isCorner(l))
      )!;
    }

    for (let row = 1; row < this._size; row++) {
      for (let col = 0; col < this._size; col++) {
        const topNeighbour = this._lightsByPosition[`${row - 1},${col}`];
        const leftNeighbour = this._lightsByPosition[`${row},${col - 1}`];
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

        placedLight.position = [row, col];
        this._lightsByPosition[`${row},${col}`] = placedLight;
      }
    }
  }

  private _initializeLightIfNeeded(id: number): Light {
    if (!(id in this._lightsById))
      this._lightsById[id] = { id, neighbours: [], position: null };
    return this._lightsById[id];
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

  public get lights() {
    return Object.values(this._lightsById).map(({ id, position, neighbours }) => {
      return { id, position, neighbours: neighbours.map(l => l.id) };
    });
  }

  public get grid() {
    let result = [];
    for (let row = 0; row < this._size; row++) {
      let rowStr = "";
      for (let col = 0; col < this._size; col++) {
        rowStr = `${rowStr}\t${this._lightsByPosition[`${row},${col}`].id}`;
      }
      result.push(rowStr);
    }
    return result.join("\n");
  }

  public get midpointLight(): number {
    const midpoint = Math.floor(this._size / 2);
    return this._lightsByPosition[`${midpoint},${midpoint}`].id;
  }
}

// Results
const system = new LightingSystem(input);
console.log(system.midpointLight);
