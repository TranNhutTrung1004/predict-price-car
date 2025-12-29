// import NestJS modules
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

// import Entities
import { Report } from './report.entity';
import { User } from 'src/users/user.entity';
// import DTOs
import { CreateReportDto } from './dto/create-report.dto';
import { GetEstimateDto } from './dto/get-estimate.dto';

@Injectable()
export class ReportsService {
  constructor(@InjectRepository(Report) private repo: Repository<Report>) {}

  /**
   * create a new report
   * @param createReportDto
   * @returns
   */
  create(createReportDto: CreateReportDto, user: User) {
    const report = this.repo.create(createReportDto);
    report.userId = user;

    return this.repo.save(report);
  }

  /**
   * Change approval status of a report
   * @param id
   * @param approved
   * @returns
   */
  async changeApproval(id: string, approved: boolean) {
    const report = await this.repo.findOne({
      where: { id: parseInt(id) },
      relations: ['userId'],
    });
    if (!report) {
      throw new NotFoundException('Report not found');
    }

    report.approved = approved;
    return this.repo.save(report);
  }

  /**
   * create estimate for a car price
   * @param query
   * @returns
   */
  createEstimate(query: GetEstimateDto) {
    return this.repo
      .createQueryBuilder()
      .select('AVG(price)', 'price')
      .andWhere('approved IS TRUE')
      .andWhere('make = :make', { make: query.make })
      .andWhere('model = :model', { model: query.model })
      .andWhere('lng - :lng BETWEEN -5 AND 5', { lng: query.lng })
      .andWhere('lat - :lat BETWEEN -5 AND 5', { lat: query.lat })
      .andWhere('year - :year BETWEEN -3 AND 3', { year: query.year })
      .orderBy('ABS(mileage - :mileage)', 'DESC')
      .setParameter('mileage', query.mileage)
      .limit(3)
      .getRawOne();
  }
}
