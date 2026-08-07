import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { HttpError } from '../utils/HttpError';
import { AuthedRequest } from '../middleware/auth';
import { serializeUser } from '../utils/serialize';
import { parseJsonImport, parseAppleHealthXml } from '../services/appleHealth.service';

const connectSchema = z.object({ connected: z.boolean() });

export async function setConnection(req: AuthedRequest, res: Response) {
  const { connected } = connectSchema.parse(req.body);
  const user = await prisma.user.update({
    where: { id: req.userId! },
    data: { appleHealthConnected: connected },
  });
  res.json({ user: serializeUser(user) });
}

export async function getStatus(req: AuthedRequest, res: Response) {
  const user = await prisma.user.findUnique({ where: { id: req.userId! } });
  if (!user) throw new HttpError(404, 'User not found');

  const lastImport = await prisma.burnedCalorieEntry.findFirst({
    where: { userId: req.userId!, source: 'APPLE_HEALTH' },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ connected: user.appleHealthConnected, lastImportAt: lastImport?.createdAt ?? null });
}

export async function importData(req: AuthedRequest & { file?: Express.Multer.File }, res: Response) {
  if (!req.file) throw new HttpError(400, 'No file uploaded. Attach the file as "file".');

  const content = req.file.buffer.toString('utf-8');
  const isXml = req.file.originalname.toLowerCase().endsWith('.xml') || content.trim().startsWith('<');

  let parsed;
  try {
    parsed = isXml ? parseAppleHealthXml(content) : parseJsonImport(content);
  } catch (err) {
    throw new HttpError(400, `Could not parse file: ${(err as Error).message}`);
  }

  if (!parsed.length) {
    throw new HttpError(400, 'No usable workout/energy data found in that file');
  }

  const created = await prisma.$transaction(
    parsed.map((row) =>
      prisma.burnedCalorieEntry.create({
        data: {
          userId: req.userId!,
          date: new Date(row.date),
          activityType: row.activityType,
          calories: row.calories,
          durationMinutes: row.durationMinutes,
          source: 'APPLE_HEALTH',
        },
      }),
    ),
  );

  await prisma.user.update({ where: { id: req.userId! }, data: { appleHealthConnected: true } });

  res.status(201).json({ imported: created.length, entries: created });
}
