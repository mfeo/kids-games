import type { Vector2D } from '../types/vector';

/**
 * Vector2D 類 - 二維向量運算
 * 用於處理位置、速度、加速度等向量計算
 */
export class Vector {
  /**
   * 建立新的向量實例
   * @param x X 分量
   * @param y Y 分量
   */
  constructor(public x: number = 0, public y: number = 0) {}

  /**
   * 複製向量
   */
  clone(): Vector {
    return new Vector(this.x, this.y);
  }

  /**
   * 向量加法
   * @param other 另一個向量
   */
  add(other: Vector | Vector2D): Vector {
    this.x += other.x;
    this.y += other.y;
    return this;
  }

  /**
   * 向量減法
   * @param other 另一個向量
   */
  subtract(other: Vector | Vector2D): Vector {
    this.x -= other.x;
    this.y -= other.y;
    return this;
  }

  /**
   * 向量標量乘法（縮放）
   * @param scalar 標量值
   */
  scale(scalar: number): Vector {
    this.x *= scalar;
    this.y *= scalar;
    return this;
  }

  /**
   * 計算向量的長度（模）
   */
  length(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  /**
   * 向量正規化（轉換為單位向量）
   */
  normalize(): Vector {
    const len = this.length();
    if (len > 0) {
      this.x /= len;
      this.y /= len;
    }
    return this;
  }

  /**
   * 計算與另一個向量的點積
   * @param other 另一個向量
   */
  dot(other: Vector | Vector2D): number {
    return this.x * other.x + this.y * other.y;
  }

  /**
   * 計算與另一個向量的距離
   * @param other 另一個向量
   */
  distance(other: Vector | Vector2D): number {
    const dx = this.x - other.x;
    const dy = this.y - other.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * 反轉向量（乘以 -1）
   */
  negate(): Vector {
    this.x = -this.x;
    this.y = -this.y;
    return this;
  }

  /**
   * 設定向量的值
   * @param x X 分量
   * @param y Y 分量
   */
  set(x: number, y: number): Vector {
    this.x = x;
    this.y = y;
    return this;
  }

  /**
   * 轉換為簡單物件
   */
  toObject(): Vector2D {
    return { x: this.x, y: this.y };
  }

  /**
   * 轉換為字符串表示
   */
  toString(): string {
    return `Vector(${this.x.toFixed(2)}, ${this.y.toFixed(2)})`;
  }
}

/**
 * 靜態向量運算工具函數
 */
export const VectorUtils = {
  /**
   * 建立向量
   */
  create(x: number = 0, y: number = 0): Vector {
    return new Vector(x, y);
  },

  /**
   * 向量加法（不修改原向量）
   */
  add(a: Vector2D, b: Vector2D): Vector {
    return new Vector(a.x + b.x, a.y + b.y);
  },

  /**
   * 向量減法（不修改原向量）
   */
  subtract(a: Vector2D, b: Vector2D): Vector {
    return new Vector(a.x - b.x, a.y - b.y);
  },

  /**
   * 標量乘法（不修改原向量）
   */
  scale(v: Vector2D, scalar: number): Vector {
    return new Vector(v.x * scalar, v.y * scalar);
  },

  /**
   * 計算向量長度
   */
  length(v: Vector2D): number {
    return Math.sqrt(v.x * v.x + v.y * v.y);
  },

  /**
   * 計算向量的單位向量
   */
  normalize(v: Vector2D): Vector {
    const len = VectorUtils.length(v);
    if (len === 0) return new Vector(0, 0);
    return new Vector(v.x / len, v.y / len);
  },

  /**
   * 計算點積
   */
  dot(a: Vector2D, b: Vector2D): number {
    return a.x * b.x + a.y * b.y;
  },

  /**
   * 計算距離
   */
  distance(a: Vector2D, b: Vector2D): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  },

  /**
   * 反轉向量
   */
  negate(v: Vector2D): Vector {
    return new Vector(-v.x, -v.y);
  },
};
