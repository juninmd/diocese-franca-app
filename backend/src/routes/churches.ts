import express from 'express';
import { getCatalog } from '../utils/catalog';
import { noCache } from '../middleware/cache';
import { validateId, validateCoords } from '../middleware/validation';
import { distanceInKm } from '../utils/geo';
import { findNextMass } from '../utils/nextMass';
import type { Church } from '../types';

const router = express.Router();

type LocatedChurch = Church & { latitude: number; longitude: number };
const hasCoordinates = (church: Church): church is LocatedChurch =>
  typeof church.latitude === 'number' && typeof church.longitude === 'number';

router.get('/', (req, res) => {
  const { churches } = getCatalog();
  res.json({
    success: true,
    count: churches.length,
    data: churches
  });
});

// Rota registrada antes de "/:id" para não ser capturada por validateId('id').
router.get('/nearby', validateCoords, noCache, (req, res) => {
  // validateCoords sempre preenche req.coords antes de chegar aqui.
  const { latitude, longitude } = req.coords!;
  const { churches, massesByChurch } = getCatalog();
  const now = new Date();

  const churchesWithDistance = churches
    .filter(hasCoordinates)
    .map((church) => {
      return {
        ...church,
        distanceKm: Math.round(distanceInKm(latitude, longitude, church.latitude, church.longitude) * 10) / 10,
        nextMass: findNextMass(massesByChurch.get(church.id) || [], now)
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);

  res.json({
    success: true,
    origin: { latitude, longitude },
    count: churchesWithDistance.length,
    data: churchesWithDistance,
    nearest: churchesWithDistance[0] || null
  });
});

router.get('/:id', validateId('id'), noCache, (req, res) => {
  const churchId = parseInt(String(req.params.id));
  const { churchesById, massesByChurch, priestsByChurch } = getCatalog();
  const church = churchesById.get(churchId);

  if (!church) {
    res.status(404).json({
      error: 'Church not found',
      message: `Igreja com ID ${churchId} não encontrada`,
      churchId
    });
    return;
  }

  const churchMasses = massesByChurch.get(church.id) || [];
  // Equipe da paróquia (sem o bispo, que tem tela própria); o pároco vem primeiro.
  const clergy = (priestsByChurch.get(church.id) || []).filter(p => p.title !== 'Bispo Diocesano');
  const churchPriest = clergy.find(p => p.title === 'Pároco') || clergy[0];

  res.json({
    success: true,
    data: {
      ...church,
      masses: churchMasses,
      priest: churchPriest,
      clergy,
      nextMass: findNextMass(churchMasses)
    }
  });
});

export default router;
