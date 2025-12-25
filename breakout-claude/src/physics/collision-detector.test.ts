import { describe, it, expect } from 'bun:test';
import { CollisionDetector } from './collision-detector';

describe('碰撞檢測測試', () => {
  describe('AABB 碰撞檢測', () => {
    it('應該檢測到重疊的矩形碰撞', () => {
      const box1 = { x: 0, y: 0, width: 10, height: 10 };
      const box2 = { x: 5, y: 5, width: 10, height: 10 };
      expect(CollisionDetector.aabbCollision(box1, box2)).toBe(true);
    });

    it('應該檢測到相鄰但不重疊的矩形無碰撞', () => {
      const box1 = { x: 0, y: 0, width: 10, height: 10 };
      const box2 = { x: 10, y: 0, width: 10, height: 10 };
      expect(CollisionDetector.aabbCollision(box1, box2)).toBe(false);
    });

    it('應該檢測到完全分開的矩形無碰撞', () => {
      const box1 = { x: 0, y: 0, width: 10, height: 10 };
      const box2 = { x: 20, y: 20, width: 10, height: 10 };
      expect(CollisionDetector.aabbCollision(box1, box2)).toBe(false);
    });

    it('應該檢測到完全包含的矩形碰撞', () => {
      const box1 = { x: 0, y: 0, width: 100, height: 100 };
      const box2 = { x: 25, y: 25, width: 50, height: 50 };
      expect(CollisionDetector.aabbCollision(box1, box2)).toBe(true);
    });
  });

  describe('圓形與 AABB 碰撞檢測', () => {
    it('應該檢測到圓形與矩形的碰撞', () => {
      const circle = { x: 50, y: 50, radius: 10 };
      const box = { x: 45, y: 45, width: 10, height: 10 };
      const result = CollisionDetector.circleAABBCollision(circle, box);
      expect(result.collided).toBe(true);
    });

    it('應該檢測到圓形與矩形的無碰撞', () => {
      const circle = { x: 100, y: 100, radius: 5 };
      const box = { x: 0, y: 0, width: 50, height: 50 };
      const result = CollisionDetector.circleAABBCollision(circle, box);
      expect(result.collided).toBe(false);
    });

    it('應該計算碰撞深度', () => {
      const circle = { x: 55, y: 50, radius: 10 };
      const box = { x: 45, y: 45, width: 10, height: 10 };
      const result = CollisionDetector.circleAABBCollision(circle, box);
      expect(result.collided).toBe(true);
      expect(result.depth).toBeGreaterThan(0);
    });
  });

  describe('邊界碰撞檢測', () => {
    it('應該檢測到圓形與左邊界碰撞', () => {
      const circle = { x: 3, y: 50, radius: 5 };
      const result = CollisionDetector.circleBoundaryCollision(circle, 100, 100);
      expect(result.collided).toBe(true);
      expect(result.side).toBe('left');
    });

    it('應該檢測到圓形與右邊界碰撞', () => {
      const circle = { x: 97, y: 50, radius: 5 };
      const result = CollisionDetector.circleBoundaryCollision(circle, 100, 100);
      expect(result.collided).toBe(true);
      expect(result.side).toBe('right');
    });

    it('應該檢測到圓形與頂部邊界碰撞', () => {
      const circle = { x: 50, y: 3, radius: 5 };
      const result = CollisionDetector.circleBoundaryCollision(circle, 100, 100);
      expect(result.collided).toBe(true);
      expect(result.side).toBe('top');
    });

    it('應該檢測到圓形與底部邊界碰撞', () => {
      const circle = { x: 50, y: 97, radius: 5 };
      const result = CollisionDetector.circleBoundaryCollision(circle, 100, 100);
      expect(result.collided).toBe(true);
      expect(result.side).toBe('bottom');
    });

    it('應該檢測到圓形未與邊界碰撞', () => {
      const circle = { x: 50, y: 50, radius: 5 };
      const result = CollisionDetector.circleBoundaryCollision(circle, 100, 100);
      expect(result.collided).toBe(false);
    });
  });

  describe('碰撞面判斷', () => {
    it('應該判斷上方碰撞', () => {
      const circle = { x: 50, y: 40, radius: 5 };
      const box = { x: 40, y: 50, width: 20, height: 20 };
      const side = CollisionDetector.getCollisionSide(circle, box);
      expect(side).toBe('top');
    });

    it('應該判斷下方碰撞', () => {
      const circle = { x: 50, y: 80, radius: 5 };
      const box = { x: 40, y: 50, width: 20, height: 20 };
      const side = CollisionDetector.getCollisionSide(circle, box);
      expect(side).toBe('bottom');
    });

    it('應該判斷左邊碰撞', () => {
      const circle = { x: 35, y: 60, radius: 5 };
      const box = { x: 40, y: 50, width: 20, height: 20 };
      const side = CollisionDetector.getCollisionSide(circle, box);
      expect(side).toBe('left');
    });

    it('應該判斷右邊碰撞', () => {
      const circle = { x: 65, y: 60, radius: 5 };
      const box = { x: 40, y: 50, width: 20, height: 20 };
      const side = CollisionDetector.getCollisionSide(circle, box);
      expect(side).toBe('right');
    });
  });

  describe('圓形與圓形碰撞檢測', () => {
    it('應該檢測到兩個圓形的碰撞', () => {
      const circle1 = { x: 0, y: 0, radius: 10 };
      const circle2 = { x: 15, y: 0, radius: 10 };
      expect(CollisionDetector.circleCircleCollision(circle1, circle2)).toBe(true);
    });

    it('應該檢測到兩個圓形的無碰撞', () => {
      const circle1 = { x: 0, y: 0, radius: 10 };
      const circle2 = { x: 50, y: 50, radius: 10 };
      expect(CollisionDetector.circleCircleCollision(circle1, circle2)).toBe(false);
    });
  });
});
