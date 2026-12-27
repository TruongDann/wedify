import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AddonsModule } from './addons/addons.module';
import { AffiliatesModule } from './affiliates/affiliates.module';
import { AuthModule } from './auth/auth.module';
import { ComponentsModule } from './components/components.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RateLimitGuard } from './common/security/rate-limit.guard';
import { SecurityModule } from './common/security/security.module';
import { GiftsModule } from './gifts/gifts.module';
import { HeartsModule } from './hearts/hearts.module';
import { GuestsModule } from './guests/guests.module';
import { InvitationsModule } from './invitations/invitations.module';
import { LikesModule } from './likes/likes.module';
import { PlansModule } from './plans/plans.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { PaymentsModule } from './payments/payments.module';
import { PrismaModule } from './prisma/prisma.module';
import { RsvpModule } from './rsvp/rsvp.module';
import { TemplatesModule } from './templates/templates.module';
import { UsersModule } from './users/users.module';
import { WalletsModule } from './wallets/wallets.module';
import { WishesModule } from './wishes/wishes.module';
import { AdminModule } from './admin/admin.module';
import { UploadsModule } from './uploads/uploads.module';
import { FeedbackModule } from './feedback/feedback.module';
import { TemplateFavoritesModule } from './template-favorites/template-favorites.module';
import { TemplateStatsModule } from './template-stats/template-stats.module';
import { WeddingProfileModule } from './wedding-profile/wedding-profile.module';
import { NotificationsModule } from './notifications/notifications.module';
import { SupportModule } from './support/support.module';
import { LedScreensModule } from './led-screens/led-screens.module';
import { MusicModule } from './music/music.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    SecurityModule,
    PrismaModule,
    NotificationsModule,
    AuthModule,
    UsersModule,
    PlansModule,
    SubscriptionsModule,
    AddonsModule,
    PaymentsModule,
    TemplatesModule,
    ComponentsModule,
    InvitationsModule,
    GuestsModule,
    RsvpModule,
    WishesModule,
    LikesModule,
    GiftsModule,
    HeartsModule,
    WalletsModule,
    AffiliatesModule,
    AdminModule,
    UploadsModule,
    FeedbackModule,
    TemplateFavoritesModule,
    TemplateStatsModule,
    WeddingProfileModule,
    SupportModule,
    LedScreensModule,
    MusicModule,
  ],
  providers: [
    // Chay truoc JwtAuthGuard: chan goi don dap truoc khi dung toi DB
    { provide: APP_GUARD, useClass: RateLimitGuard },
    // JwtAuthGuard gan GLOBAL - MOI route mac dinh yeu cau Bearer token hop le, tru route nao
    // gan @Public() (xem auth/decorators/public.decorator.ts). An toan hon de tung controller
    // tu quyet dinh co check hay khong - them route moi ma quen gan guard la lo du lieu ngay.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}
