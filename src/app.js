const express = require('express');
const { PrismaClient } = require('@prisma/client');
const Redis = require('ioredis');

const prisma = new PrismaClient();
const redis = new Redis(process.env.REDIS_URL || 'redis://redis:6379');

const app = express();
app.use(express.json());

app.get('/health', async (req, res) => {
  // quick health check for Postgres + Redis
  try {
    await prisma.$queryRaw`SELECT 1`;
    const pong = await redis.ping();
    return res.json({ status: 'ok', redis: pong === 'PONG' });
  } catch (err) {
    return res.status(500).json({ status: 'error', detail: err.message });
  }
});

app.get('/ready', (req, res) => res.json({ ready: true }));

module.exports = { app, prisma, redis };
