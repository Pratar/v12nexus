// src/api/rest/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import { User } from '../../../shared/types';

/**
 * Middleware для аутентификации
 * Проверяет JWT токены и устанавливает пользователя в request
 */
export const authMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      res.status(401).json({
        success: false,
        error: 'Токен аутентификации не предоставлен',
        timestamp: new Date()
      });
      return;
    }

    // В реальной реализации здесь будет проверка JWT токена
    // Пока что создаем mock пользователя
    const mockUser: User = {
      id: 'user-123',
      email: 'test@v12nexus.com',
      name: 'Test User',
      walletAddress: '0x1234567890123456789012345678901234567890',
      role: 'user',
      isActive: true,
      isVerified: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Добавляем пользователя в request
    (req as any).user = mockUser;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: 'Недействительный токен аутентификации',
      timestamp: new Date()
    });
  }
};

/**
 * Middleware для авторизации
 * Проверяет права доступа пользователя
 */
export const authorizeMiddleware = (requiredRole: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as any).user as User;
    
    if (!user) {
      res.status(401).json({
        success: false,
        error: 'Пользователь не аутентифицирован',
        timestamp: new Date()
      });
      return;
    }

    // Проверка роли пользователя
    const roleHierarchy = ['user', 'moderator', 'admin', 'super_admin'];
    const userRoleIndex = roleHierarchy.indexOf(user.role);
    const requiredRoleIndex = roleHierarchy.indexOf(requiredRole);

    if (userRoleIndex < requiredRoleIndex) {
      res.status(403).json({
        success: false,
        error: 'Недостаточно прав доступа',
        timestamp: new Date()
      });
      return;
    }

    next();
  };
};
