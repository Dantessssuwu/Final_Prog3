/// <reference types="node" />
import { expect, test } from '@playwright/test';

const API = process.env.API_URL || 'http://localhost:3000';
const USER = { email: `e2e+${Date.now()}@test.com`, password: 'password', role: 'admin' };

test('flujo principal: login, filtrar, reproducir y agregar a playlist', async ({ page, request }) => {
  // Preparar datos via API
  const register = await request.post(`${API}/auth/register`, { data: USER });
  const { access_token } = await register.json();

  const songPayload = { title: 'Test Song', artist: 'Test Artist', duration: 180, genre: 'Pop' };
  await request.post(`${API}/songs`, { data: songPayload, headers: { Authorization: `Bearer ${access_token}` } });
  const playlist = await request.post(`${API}/playlists`, {
    data: { name: 'E2E' },
    headers: { Authorization: `Bearer ${access_token}` },
  });
  const playlistId = (await playlist.json()).id;

  // Login UI
  await page.goto('/auth');
  await page.getByPlaceholder('nombre@email.com').fill(USER.email);
  await page.getByPlaceholder('Minimo 6 caracteres').fill(USER.password);
  await page.getByRole('button', { name: 'Ingresar' }).click();

  // Ver listado y filtrar
  await expect(page.getByRole('heading', { name: 'Test Song' }).first()).toBeVisible();
  await page.getByPlaceholder('Filtrar por artista').fill('Test');
  await expect(page.getByRole('heading', { name: 'Test Song' }).first()).toBeVisible();

  // Reproducir simulado
  await page.getByRole('button', { name: 'Play' }).first().click();
  await expect(page.getByText(/Reproduciendo|En pausa/)).toBeVisible();

  // Agregar a playlist
  const card = page.locator('article:has-text("Test Song")').first();
  const select = card.locator('select').first();
  await expect(select).toBeVisible();
  await select.selectOption(playlistId.toString());
  await card.getByRole('button', { name: /Anadir|Añadir|A.*adir/ }).click();

  // Validar playlist en UI
  await page.reload();
  await expect(page.getByText('E2E')).toBeVisible();

  // Limpieza de playlist creada
  await request.delete(`${API}/playlists/${playlistId}`, {
    headers: { Authorization: `Bearer ${access_token}` },
  });
});
