import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/strategies/jwt.strategy';
import { UpdateWeddingProfileDto } from './dto/update-wedding-profile.dto';
import { WeddingProfileService } from './wedding-profile.service';

// Hồ sơ cưới của người đang đăng nhập (1 tài khoản – 1 hồ sơ); trình thiết kế dùng để điền vào thiệp
@ApiTags('wedding profile')
@ApiBearerAuth()
@Controller('me/wedding-profile')
export class WeddingProfileController {
  constructor(private service: WeddingProfileService) {}

  @Get()
  get(@CurrentUser() user: JwtPayload) {
    return this.service.get(user.sub);
  }

  @Put()
  update(@CurrentUser() user: JwtPayload, @Body() dto: UpdateWeddingProfileDto) {
    return this.service.update(user.sub, dto);
  }
}
