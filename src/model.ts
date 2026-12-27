export class LogisticRegression {
  private weights: number[] = [];
  private bias = 0;
  private means: number[] = [];
  private stds: number[] = [];

  fit(X: number[][], y: number[], epochs = 3000, lr = 0.05, l2 = 0.001): void {
    const n = X.length;
    const d = X[0].length;

    this.means = Array.from({ length: d }, (_, j) => X.reduce((s, row) => s + row[j], 0) / n);
    this.stds = Array.from({ length: d }, (_, j) => {
      const m = this.means[j];
      return Math.sqrt(X.reduce((s, row) => s + (row[j] - m) ** 2, 0) / n) || 1;
    });

    const Z = X.map(row => row.map((v, j) => (v - this.means[j]) / this.stds[j]));
    this.weights = new Array(d).fill(0);
    this.bias = 0;

    for (let epoch = 0; epoch < epochs; epoch++) {
      const gradW = new Array(d).fill(0);
      let gradB = 0;

      for (let i = 0; i < n; i++) {
        const p = this.sigmoid(this.dot(Z[i]) + this.bias);
        const error = p - y[i];
        for (let j = 0; j < d; j++) gradW[j] += error * Z[i][j];
        gradB += error;
      }

      for (let j = 0; j < d; j++) {
        this.weights[j] -= lr * (gradW[j] / n + l2 * this.weights[j]);
      }
      this.bias -= lr * gradB / n;
    }
  }

  predictProbability(x: number[]): number {
    const z = x.map((v, j) => (v - this.means[j]) / this.stds[j]);
    return this.sigmoid(this.dot(z) + this.bias);
  }

  private dot(x: number[]): number {
    return x.reduce((s, v, j) => s + v * this.weights[j], 0);
  }

  private sigmoid(z: number): number {
    return 1 / (1 + Math.exp(-z));
  }
}
