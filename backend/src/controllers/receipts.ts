import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Receipt } from '../models/Receipt';
import { parseReceiptImage } from '../utils/llmParser';
import { UpdateReceiptSchema } from '../models/schemas';

export async function uploadReceipt(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No image file provided' });
      return;
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    const imagePath = req.file.path;

    const { parsed, rawOutput, parseError } = await parseReceiptImage(imagePath);

    const receipt = await Receipt.create({
      image_path: imageUrl,
      merchant: parsed?.merchant ?? null,
      date: parsed?.date ?? null,
      line_items: parsed?.line_items ?? [],
      subtotal: parsed?.subtotal ?? null,
      tax: parsed?.tax ?? null,
      tip: parsed?.tip ?? null,
      total: parsed?.total ?? null,
      confidence: parsed?.confidence ?? 'low',
      confidence_notes: parsed?.confidence_notes ?? null,
      raw_llm_output: rawOutput,
      parse_error: parseError,
    });

    res.status(201).json({
      id: receipt._id,
      image_path: receipt.image_path,
      merchant: receipt.merchant,
      date: receipt.date,
      line_items: receipt.line_items,
      subtotal: receipt.subtotal,
      tax: receipt.tax,
      tip: receipt.tip,
      total: receipt.total,
      confidence: receipt.confidence,
      confidence_notes: receipt.confidence_notes,
      parse_error: receipt.parse_error,
      created_at: receipt.createdAt,
      updated_at: receipt.updatedAt,
    });
  } catch (err) {
    next(err);
  }
}

export async function getReceipts(_req: Request, res: Response, next: NextFunction) {
  try {
    const receipts = await Receipt.find().sort({ createdAt: -1 }).lean();
    res.json(
      receipts.map((r) => ({
        id: r._id,
        image_path: r.image_path,
        merchant: r.merchant,
        date: r.date,
        line_items: r.line_items,
        subtotal: r.subtotal,
        tax: r.tax,
        tip: r.tip,
        total: r.total,
        confidence: r.confidence,
        confidence_notes: r.confidence_notes,
        parse_error: r.parse_error,
        created_at: r.createdAt,
        updated_at: r.updatedAt,
      }))
    );
  } catch (err) {
    next(err);
  }
}

export async function getReceipt(req: Request, res: Response, next: NextFunction) {
  try {
    const receipt = await Receipt.findById(req.params.id).lean();
    if (!receipt) {
      res.status(404).json({ error: 'Receipt not found' });
      return;
    }
    res.json({
      id: receipt._id,
      image_path: receipt.image_path,
      merchant: receipt.merchant,
      date: receipt.date,
      line_items: receipt.line_items,
      subtotal: receipt.subtotal,
      tax: receipt.tax,
      tip: receipt.tip,
      total: receipt.total,
      confidence: receipt.confidence,
      confidence_notes: receipt.confidence_notes,
      parse_error: receipt.parse_error,
      created_at: receipt.createdAt,
      updated_at: receipt.updatedAt,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateReceipt(req: Request, res: Response, next: NextFunction) {
  try {
    const result = UpdateReceiptSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: 'Invalid payload', details: result.error.flatten() });
      return;
    }

    const updated = await Receipt.findByIdAndUpdate(
      req.params.id,
      { $set: result.data },
      { new: true, lean: true }
    );

    if (!updated) {
      res.status(404).json({ error: 'Receipt not found' });
      return;
    }

    res.json({
      id: updated._id,
      image_path: updated.image_path,
      merchant: updated.merchant,
      date: updated.date,
      line_items: updated.line_items,
      subtotal: updated.subtotal,
      tax: updated.tax,
      tip: updated.tip,
      total: updated.total,
      confidence: updated.confidence,
      confidence_notes: updated.confidence_notes,
      parse_error: updated.parse_error,
      created_at: updated.createdAt,
      updated_at: updated.updatedAt,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteReceipt(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await Receipt.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Receipt not found' });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
