import { Router } from 'express';
import { body } from 'express-validator';
import { createAnalysis } from '../controllers/analysis.controller';

export const analysisRouter = Router();

analysisRouter.post(
  '/',
  [
    body('text')
      .optional()
      .isString()
      .isLength({ min: 20, max: 50000 })
      .withMessage('Texto deve ter entre 20 e 50.000 caracteres'),
    body('url')
      .optional()
      .isURL()
      .withMessage('URL inválida'),
  ],
  createAnalysis
);
