import type { Request, Response, NextFunction } from 'express';
import * as settingsService from './service.js';
import { updateSettingsSchema } from '@restaurant-pos/validation';

export async function getSettings(_req: Request, res: Response, next: NextFunction) {
  try {
    const settings = await settingsService.getSettings();
    return res.status(200).json({
      success: true,
      message: 'Settings retrieved successfully.',
      data: settings,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateSettings(req: Request, res: Response, next: NextFunction) {
  try {
    const validatedData = updateSettingsSchema.parse(req.body);
    const userId = (req as any).user?.id || (req as any).user?._id;
    const settings = await settingsService.updateSettings(validatedData, userId);
    return res.status(200).json({
      success: true,
      message: 'Settings updated successfully.',
      data: settings,
    });
  } catch (error) {
    return next(error);
  }
}

export async function uploadLogo(req: Request, res: Response, next: NextFunction) {
  try {
    const { logo } = req.body;
    if (!logo) {
      return res.status(400).json({
        success: false,
        message: 'Logo data URL or image string is required.',
      });
    }
    const userId = (req as any).user?.id || (req as any).user?._id;
    const settings = await settingsService.uploadLogo(logo, userId);
    return res.status(200).json({
      success: true,
      message: 'Logo uploaded successfully.',
      data: settings,
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteLogo(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    const settings = await settingsService.deleteLogo(userId);
    return res.status(200).json({
      success: true,
      message: 'Logo deleted successfully.',
      data: settings,
    });
  } catch (error) {
    return next(error);
  }
}
