export type Matrix = number[][];

export function convolve2D(
  input: Matrix,
  kernel: Matrix,
  stride: number = 1
): Matrix {
  const output: Matrix = [];

  const H = input.length;
  const W = input[0].length;
  const kH = kernel.length;
  const kW = kernel[0].length;

  for (let i = 0; i <= H - kH; i += stride) {
    const row: number[] = [];
    for (let j = 0; j <= W - kW; j += stride) {
      let sum = 0;
      for (let ki = 0; ki < kH; ki++) {
        for (let kj = 0; kj < kW; kj++) {
          sum += input[i + ki][j + kj] * kernel[ki][kj];
        }
      }
      row.push(sum);
    }
    output.push(row);
  }

  return output;
}
