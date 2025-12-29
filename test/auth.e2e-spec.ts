import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/auth/signUp (GET)', () => {
    const email = 'trung123@gmail.com';

    // test user registration
    /**
     * app.getHttpServer is used to get request server instance
     * send is used to send request body
     * expect is used to assert response status code and body
     * .then is used to handle asynchronous response with response data
     */
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: '12345' })
      .expect(201)
      .then((res) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const { id, email } = res.body;
        expect(id).toBeDefined();
        expect(email).toEqual(email);
      });
  });
});
