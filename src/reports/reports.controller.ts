// import NestJS modules
import {
  Controller,
  Post,
  Body,
  Patch,
  Param,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';

// import Services
import { ReportsService } from './reports.service';
// import DTOs
import { CreateReportDto } from './dto/create-report.dto';
import { ReportDto } from './dto/report.dto';
import { ApproveReportDto } from './dto/approve-report.dto';
import { GetEstimateDto } from './dto/get-estimate.dto';
// import Guards
import { AuthGuard } from '../guards/auth.guard';
import { AdminGuard } from 'src/guards/admin.guard';
// import Entities
import { User } from 'src/users/user.entity';
// import Decorators
import { CurrentUser } from 'src/users/decorators/current-user.decorator';
// import interceptors
import { Serialize } from 'src/interceptors/serialize.interceptor';

@Serialize(ReportDto)
@Controller('reports')
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  /**
   * POST /reports/create
   * Create a new report
   * @param createReportDto
   * @returns
   */
  @Post('create')
  @UseGuards(AuthGuard)
  createReport(
    @Body() createReportDto: CreateReportDto,
    @CurrentUser() user: User,
  ) {
    return this.reportsService.create(createReportDto, user);
  }

  /**
   * PATCH /reports/:id
   * Approve a report
   * @param id
   * @param body
   * @returns
   */
  @UseGuards(AdminGuard)
  @Patch('/:id')
  approveReport(@Param('id') id: string, @Body() body: ApproveReportDto) {
    return this.reportsService.changeApproval(id, body.approved);
  }

  /**
   * Get /reports/estimate
   * Get estimate for a car price
   * @param query
   * @returns
   */
  @Get('estimate')
  getEstimate(@Query() query: GetEstimateDto) {
    return this.reportsService.createEstimate(query);
  }
}
