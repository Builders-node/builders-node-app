// Vercel serverless entry for the NestJS API.
// Vercel routes every request here (see vercel.json) and the cached Express
// instance serves it. The app is built once per warm lambda and reused.
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import express, { json, urlencoded, type Express, type Request, type Response } from 'express';
import { AppModule } from '../src/app.module';
import { applyGlobalConfig, BODY_LIMIT } from '../src/app-setup';

// The promise is cached, not the finished app. With Fluid compute one warm
// instance takes several requests at once, and the admin opens with a burst of
// them; caching only the finished app let every request that arrived during a
// cold start build its own Nest app and Prisma client at the same time.
let booting: Promise<Express> | null = null;

function bootstrap(): Promise<Express> {
  booting ??= build().catch((error) => {
    // A failed boot must not poison the instance: the next request retries.
    booting = null;
    throw error;
  });
  return booting;
}

async function build(): Promise<Express> {
  const expressApp = express();
  // Larger bodies for base64 proof uploads (default is 100 kb).
  expressApp.use(json({ limit: BODY_LIMIT }));
  expressApp.use(urlencoded({ extended: true, limit: BODY_LIMIT }));
  const app = await NestFactory.create(AppModule, new ExpressAdapter(expressApp), { bodyParser: false });

  const config = app.get(ConfigService);
  applyGlobalConfig(app, config);

  await app.init();
  return expressApp;
}

/**
 * Resolves when the response has been sent, not when Express was handed the
 * request — so the platform never treats a request as finished (and freezes or
 * recycles the instance) while a handler is still awaiting the database.
 */
export default async function handler(req: Request, res: Response) {
  const server = await bootstrap();
  await new Promise<void>((resolve) => {
    res.on('finish', resolve);
    res.on('close', resolve);
    server(req, res);
  });
}
