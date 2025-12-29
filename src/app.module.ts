import { Module, ValidationPipe, MiddlewareConsumer } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { APP_PIPE } from '@nestjs/core';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ReportsModule } from './reports/reports.module';
import { UsersModule } from './users/users.module';
import { User } from './users/user.entity';
import { Report } from './reports/report.entity';

import cookieSession from 'cookie-session';

// Main application module
@Module({
  // import configure database connection with TypeORM and application modules
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // make ConfigModule global
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`, // load environment variables based on NODE_ENV
    }),
    // TypeOrmModule.forRoot(),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'sqlite', // using SQLite as the database
        database: configService.get<string>('DB_NAME'), // name of the SQLite database file from environment variable
        entities: [User, Report], // register the User and Report entities
        synchronize: true, // auto-sync database schema, disable in production
      }),
    }),
    // Configure TypeORM to connect to a SQLite database
    // TypeOrmModule.forRoot({
    //   type: 'sqlite', // using SQLite as the database
    //   database: process.env.DB_NAME, // name of the SQLite database file from environment variable
    //   entities: [User, Report], // register the User and Report entities
    //   synchronize: true,
    // }),
    ReportsModule,
    UsersModule,
  ],
  // import application controller and service
  controllers: [AppController],
  providers: [
    AppService,
    // import global libraries
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        // strip properties that do not have any decorators
        whitelist: true,
      }),
    },
  ],
})
export class AppModule {
  constructor(private configService: ConfigService) {}

  configure(consumer: MiddlewareConsumer) {
    // Apply middlewares to all routes
    const cookieSecret = this.configService.get<string>('COOKIE_SECRET');

    if (!cookieSecret) {
      throw new Error(
        'COOKIE_SECRET is not defined in environment variables. Please set it in your .env file.',
      );
    }

    consumer
      .apply(
        // configure middlewares
        cookieSession({
          keys: [cookieSecret],
        }),
      )
      .forRoutes('*'); // apply to all routes
  }
}
