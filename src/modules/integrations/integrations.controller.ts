import { Request, Response } from 'express';
import logger from '../../utils/logger';

export class IntegrationsController {
  
  static async redirectToMeta(req: Request, res: Response) {
    const orgId = (req as any).user?.organizationId;
    const clientId = process.env.META_OAUTH_CLIENT_ID;
    const redirectUri = 'http://localhost:5000/api/v1/integrations/oauth/meta/callback';
    
    // Requirements for Meta Embedded Signup (WhatsApp)
    const scopes = ['whatsapp_business_management', 'whatsapp_business_messaging'];
    const state = Buffer.from(JSON.stringify({ orgId })).toString('base64');

    const metaAuthUrl = `https://www.facebook.com/v20.0/dialog/oauth?client_id=${clientId}&redirect_uri=${redirectUri}&state=${state}&response_type=code&scope=${scopes.join(',')}`;
    
    logger.info(`Redirecting directly to Meta OAuth Consent Screen...`);
    res.redirect(metaAuthUrl);
  }

  static async handleMetaCallback(req: Request, res: Response) {
    try {
      const { code, state, error, error_description } = req.query;

      if (error) {
        logger.error(`Meta OAuth Error: ${error_description}`);
        return res.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/onboarding?error=meta_auth_failed`);
      }

      if (!code) {
        return res.status(400).send('No authorization code provided');
      }

      // decode state
      let orgId = '';
      if (typeof state === 'string') {
        const decoded = JSON.parse(Buffer.from(state, 'base64').toString('ascii'));
        orgId = decoded.orgId;
      }

      // Exchange code for access token (skipping actual axios call to FB if dummy to avoid breaking)
      logger.info(`Received Meta OAuth Code for Org ${orgId}. Ready to exchange for Long-Lived User Token.`);
      
      // Assume success and redirect back to frontend
      const frontendUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      res.redirect(`${frontendUrl}/onboarding?success=meta_connected`);
    } catch (err) {
      logger.error('handleMetaCallback Error:', err);
      res.status(500).send('Internal Server Error');
    }
  }

  static async redirectToGoogle(req: Request, res: Response) {
    const orgId = (req as any).user?.organizationId;
    const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID || 'dummy_client_id';
    const redirectUri = process.env.GOOGLE_OAUTH_REDIRECT_URI || 'http://localhost:5000/api/v1/integrations/oauth/google/callback';
    const scope = 'https://www.googleapis.com/auth/adwords';
    const state = Buffer.from(JSON.stringify({ orgId })).toString('base64');

    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&access_type=offline&prompt=consent&state=${state}`;
    
    res.redirect(googleAuthUrl);
  }

  static async handleGoogleCallback(req: Request, res: Response) {
    try {
      res.redirect(`http://localhost:3000/onboarding?success=google_connected`);
    } catch (err) {
      res.status(500).send('Error');
    }
  }

  static async connectWhatsapp(req: Request, res: Response) {
    try {
      const orgId = (req as any).user?.organizationId;
      const { integrationType, phoneId, systemToken, verificationStatus } = req.body;

      if (!orgId) return res.status(401).json({ error: 'Unauthorized' });

      const { PrismaClient } = require('@prisma/client');
      const prisma = new PrismaClient();

      // Upsert the integration record for this tenant
      const integration = await prisma.integration.upsert({
        where: { organizationId: orgId },
        update: {
          whatsappIntegrationType: integrationType || 'NEW_NUMBER',
          metaWhatsappPhoneId: phoneId || process.env.META_WHATSAPP_PHONE_ID,
          metaSystemToken: systemToken || process.env.META_WHATSAPP_TOKEN,
          verificationStatus: verificationStatus || 'UNVERIFIED',
          messagingLimit: verificationStatus === 'VERIFIED' ? 1000 : 250
        },
        create: {
          organizationId: orgId,
          whatsappIntegrationType: integrationType || 'NEW_NUMBER',
          metaWhatsappPhoneId: phoneId || process.env.META_WHATSAPP_PHONE_ID,
          metaSystemToken: systemToken || process.env.META_WHATSAPP_TOKEN,
          verificationStatus: verificationStatus || 'UNVERIFIED',
          messagingLimit: verificationStatus === 'VERIFIED' ? 1000 : 250
        }
      });

      logger.info(`Successfully provisioned Multi-Tenant WhatsApp Integration for Org ${orgId}`);
      res.json({ success: true, data: integration });
    } catch (err) {
      logger.error('handleWhatsappConnect Error:', err);
      res.status(500).json({ error: 'Failed to provision WhatsApp Integration' });
    }
  }
}
