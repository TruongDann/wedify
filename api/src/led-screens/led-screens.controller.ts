import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import type { JwtPayload } from '../auth/strategies/jwt.strategy';
import { CreateLedScreenDto, LedScreensQueryDto, SaveLedScreenDto } from './dto/led-screen.dto';
import { LedScreensService } from './led-screens.service';

const uuid = new ParseUUIDPipe({ errorHttpStatusCode: 404 });

@ApiTags('led screens')
@ApiBearerAuth()
@Controller('led-screens')
export class LedScreensController {
  constructor(private service: LedScreensService) {}

  @Get()
  findMine(@CurrentUser() user: JwtPayload, @Query() query: LedScreensQueryDto) {
    return this.service.findMine(user.sub, query.kind);
  }

  // Phai dung truoc @Get(':id')
  @Get('quota')
  quota(@CurrentUser() user: JwtPayload, @Query() query: LedScreensQueryDto) {
    return this.service.quota(user.sub, query.kind);
  }

  @Post()
  create(@CurrentUser() user: JwtPayload, @Body() dto: CreateLedScreenDto) {
    return this.service.create(user.sub, dto);
  }

  // Trang trinh chieu /led/[id]: khong can dang nhap (mo tren may tinh / TV tai tiec)
  @Public()
  @Get(':id/display')
  display(@Param('id', uuid) id: string) {
    return this.service.display(id);
  }

  @Get(':id')
  findOne(@CurrentUser() user: JwtPayload, @Param('id', uuid) id: string) {
    return this.service.findOne(user.sub, id);
  }

  @Put(':id')
  update(@CurrentUser() user: JwtPayload, @Param('id', uuid) id: string, @Body() dto: SaveLedScreenDto) {
    return this.service.update(user.sub, id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: JwtPayload, @Param('id', uuid) id: string) {
    return this.service.remove(user.sub, id);
  }
}
