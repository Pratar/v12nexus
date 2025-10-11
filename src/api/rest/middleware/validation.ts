// src/api/rest/middleware/validation.ts
import { Request, Response, NextFunction } from 'express';
import { ValidationError } from '../../../shared/types/common';

/**
 * Middleware для валидации входных данных
 * Проверяет корректность данных перед обработкой
 */
export const validationMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const errors: ValidationError[] = [];

  // Валидация для создания вклада
  if (req.path.includes('/contributions') && req.method === 'POST') {
    const { type, value, description } = req.body;

    if (!type) {
      errors.push({
        field: 'type',
        message: 'Тип вклада обязателен',
        code: 'REQUIRED'
      });
    }

    if (!value || value <= 0) {
      errors.push({
        field: 'value',
        message: 'Значение вклада должно быть положительным',
        code: 'INVALID_VALUE'
      });
    }

    if (!description || description.length < 10) {
      errors.push({
        field: 'description',
        message: 'Описание должно содержать минимум 10 символов',
        code: 'TOO_SHORT'
      });
    }
  }

  // Валидация для расчета репутации
  if (req.path.includes('/reputation/calculate') && req.method === 'POST') {
    const { contributions } = req.body;

    if (!Array.isArray(contributions)) {
      errors.push({
        field: 'contributions',
        message: 'Вклады должны быть массивом',
        code: 'INVALID_TYPE'
      });
    } else {
      contributions.forEach((contribution: any, index: number) => {
        if (!contribution.userId) {
          errors.push({
            field: `contributions[${index}].userId`,
            message: 'ID пользователя обязателен',
            code: 'REQUIRED'
          });
        }

        if (!contribution.type) {
          errors.push({
            field: `contributions[${index}].type`,
            message: 'Тип вклада обязателен',
            code: 'REQUIRED'
          });
        }

        if (contribution.value === undefined || contribution.value < 0) {
          errors.push({
            field: `contributions[${index}].value`,
            message: 'Значение вклада должно быть неотрицательным',
            code: 'INVALID_VALUE'
          });
        }
      });
    }
  }

  // Если есть ошибки валидации, возвращаем их
  if (errors.length > 0) {
    res.status(400).json({
      success: false,
      error: 'Ошибки валидации',
      details: errors,
      timestamp: new Date()
    });
    return;
  }

  next();
};

/**
 * Middleware для обработки ошибок
 */
export const errorHandler = (error: Error, req: Request, res: Response, next: NextFunction): void => {
  console.error('Ошибка API:', error);

  res.status(500).json({
    success: false,
    error: 'Внутренняя ошибка сервера',
    message: process.env.NODE_ENV === 'development' ? error.message : undefined,
    timestamp: new Date()
  });
};

/**
 * Middleware для логирования запросов
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`);
  });

  next();
};
