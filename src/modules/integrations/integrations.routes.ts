import { Router } from 'express';
import { IntegrationsController } from './integrations.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

// OAuth Flows
router.get('/oauth/meta', authenticate, IntegrationsController.redirectToMeta);
router.get('/oauth/meta/callback', IntegrationsController.handleMetaCallback);

router.get('/oauth/google', authenticate, IntegrationsController.redirectToGoogle);
router.get('/oauth/google/callback', IntegrationsController.handleGoogleCallback);

// Multi-Tenant Connect endpoints
router.post('/whatsapp', authenticate, IntegrationsController.connectWhatsapp);

export default router;
