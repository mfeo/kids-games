import { describe, it, expect } from 'bun:test';
import { Vector, VectorUtils } from './vector2d';

describe('Vector2D 類測試', () => {
  describe('建構和基本操作', () => {
    it('應該建立正確的向量', () => {
      const v = new Vector(3, 4);
      expect(v.x).toBe(3);
      expect(v.y).toBe(4);
    });

    it('應該正確複製向量', () => {
      const v1 = new Vector(2, 3);
      const v2 = v1.clone();
      expect(v2.x).toBe(2);
      expect(v2.y).toBe(3);
      expect(v1).not.toBe(v2);
    });
  });

  describe('向量加法', () => {
    it('應該正確執行向量加法', () => {
      const v1 = new Vector(1, 2);
      const v2 = new Vector(3, 4);
      v1.add(v2);
      expect(v1.x).toBe(4);
      expect(v1.y).toBe(6);
    });
  });

  describe('向量減法', () => {
    it('應該正確執行向量減法', () => {
      const v1 = new Vector(5, 6);
      const v2 = new Vector(2, 3);
      v1.subtract(v2);
      expect(v1.x).toBe(3);
      expect(v1.y).toBe(3);
    });
  });

  describe('向量標量乘法', () => {
    it('應該正確執行標量乘法', () => {
      const v = new Vector(2, 3);
      v.scale(2);
      expect(v.x).toBe(4);
      expect(v.y).toBe(6);
    });
  });

  describe('向量長度', () => {
    it('應該計算 3-4-5 三角形的斜邊長度', () => {
      const v = new Vector(3, 4);
      expect(v.length()).toBe(5);
    });

    it('應該計算零向量的長度', () => {
      const v = new Vector(0, 0);
      expect(v.length()).toBe(0);
    });
  });

  describe('向量正規化', () => {
    it('應該正確正規化向量', () => {
      const v = new Vector(3, 4);
      v.normalize();
      expect(Math.abs(v.length() - 1)).toBeLessThan(0.0001);
      expect(Math.abs(v.x - 0.6)).toBeLessThan(0.0001);
      expect(Math.abs(v.y - 0.8)).toBeLessThan(0.0001);
    });

    it('應該正確處理零向量的正規化', () => {
      const v = new Vector(0, 0);
      v.normalize();
      expect(v.x).toBe(0);
      expect(v.y).toBe(0);
    });
  });

  describe('點積', () => {
    it('應該計算正確的點積', () => {
      const v1 = new Vector(1, 2);
      const v2 = new Vector(3, 4);
      expect(v1.dot(v2)).toBe(11); // 1*3 + 2*4 = 11
    });

    it('應該計算垂直向量的點積為零', () => {
      const v1 = new Vector(1, 0);
      const v2 = new Vector(0, 1);
      expect(v1.dot(v2)).toBe(0);
    });
  });

  describe('距離計算', () => {
    it('應該計算兩點之間的距離', () => {
      const v1 = new Vector(0, 0);
      const v2 = new Vector(3, 4);
      expect(v1.distance(v2)).toBe(5);
    });
  });

  describe('VectorUtils 靜態方法', () => {
    it('應該使用 VectorUtils 建立向量', () => {
      const v = VectorUtils.create(2, 3);
      expect(v.x).toBe(2);
      expect(v.y).toBe(3);
    });

    it('應該使用 VectorUtils 執行加法', () => {
      const v1 = { x: 1, y: 2 };
      const v2 = { x: 3, y: 4 };
      const result = VectorUtils.add(v1, v2);
      expect(result.x).toBe(4);
      expect(result.y).toBe(6);
    });

    it('應該計算正規化向量', () => {
      const v = { x: 3, y: 4 };
      const normalized = VectorUtils.normalize(v);
      expect(Math.abs(normalized.length() - 1)).toBeLessThan(0.0001);
    });
  });
});
