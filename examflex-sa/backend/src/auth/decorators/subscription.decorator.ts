import { SetMetadata } from '@nestjs/common';
import { SubscriptionTier } from '../../users/entities/user.entity';

export const SUBSCRIPTION_KEY = 'subscription';
export const RequireSubscription = (...tiers: SubscriptionTier[]) => 
  SetMetadata(SUBSCRIPTION_KEY, tiers);
